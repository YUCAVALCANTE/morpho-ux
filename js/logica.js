// Morpho.ux: regras de avaliação puras (sem nada de tela), testadas no Node em testes/logica.test.mjs.
// O feedback distingue regras verificáveis (contraste, cor, foco) de julgamentos contextuais;
// estas funções cuidam só das verificáveis e das respostas fechadas das missões.

// Luminância relativa de uma cor #RRGGBB, como definida na WCAG 2.2.
export function luminancia(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) throw new Error(`cor inválida: ${hex}`);
  const n = parseInt(m[1], 16);
  const canais = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * canais[0] + 0.7152 * canais[1] + 0.0722 * canais[2];
}

// Razão de contraste entre duas cores, de 1 a 21.
export function contraste(a, b) {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// Arredonda para baixo com 2 casas, como as ferramentas de verificação: 4,499 não vira 4,5.
export function razaoExibida(r) {
  return Math.floor(r * 100) / 100;
}

export function passaContraste(texto, fundo, alvo = 4.5) {
  return contraste(texto, fundo) >= alvo;
}

// Classificar frases em categorias. respostas: array com o id da categoria escolhida (ou null) por item.
export function avaliarClassificacao(itens, respostas) {
  const erros = [];
  const vazios = [];
  itens.forEach((it, i) => {
    if (!respostas[i]) vazios.push(i);
    else if (respostas[i] !== it.certo) erros.push(i);
  });
  return { ok: !erros.length && !vazios.length, erros, vazios, certos: itens.length - erros.length - vazios.length, total: itens.length };
}

// Marcar problemas numa tela. marcadas: lista de ids de zonas.
// Aceita a partir de `minimo` problemas reais, desde que nenhuma marcação seja questão só de gosto.
export function avaliarMarcacao(zonas, marcadas, minimo) {
  const sel = new Set(marcadas);
  const reais = zonas.filter(z => z.problema);
  const achados = reais.filter(z => sel.has(z.id)).map(z => z.id);
  const falsos = zonas.filter(z => !z.problema && sel.has(z.id)).map(z => z.id);
  const meta = Math.min(minimo ?? reais.length, reais.length);
  return { ok: achados.length >= meta && !falsos.length, achados, falsos, faltam: Math.max(0, meta - achados.length), total: reais.length, meta };
}

// Sinais além da cor. ligados: lista de ids de opções ligadas.
// motivo: 'ok' | 'piscar' | 'soVibrante' | 'semRotulo'
export function avaliarSinais(def, ligados) {
  const sel = new Set(ligados);
  const proibido = (def.proibe || []).find(id => sel.has(id));
  if (proibido) return { ok: false, motivo: proibido };
  const falta = (def.exige || []).filter(id => !sel.has(id));
  if (!falta.length) return { ok: true, motivo: 'ok' };
  if (sel.size === 1 && sel.has('vibrante')) return { ok: false, motivo: 'soVibrante' };
  return { ok: false, motivo: 'semRotulo' };
}

// Ordem de foco: compara com a ordem de leitura e exige o contorno visível.
export function avaliarFoco(ordem, certa, visivel) {
  const posCertas = ordem.filter((id, i) => certa[i] === id).length;
  const ordemOk = posCertas === certa.length && ordem.length === certa.length;
  return { ok: ordemOk && !!visivel, ordemOk, visivel: !!visivel, posCertas, total: certa.length };
}

// Move um item de uma lista (para cima: -1, para baixo: +1), devolvendo uma lista nova.
export function mover(lista, i, delta) {
  const j = i + delta;
  if (j < 0 || j >= lista.length) return lista.slice();
  const nova = lista.slice();
  [nova[i], nova[j]] = [nova[j], nova[i]];
  return nova;
}
