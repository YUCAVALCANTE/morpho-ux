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

// ---------- Módulo 04: arquitetura da informação ----------

// Caminho (lista de ids) da raiz até um nó da árvore de navegação, ou null.
export function caminhoAte(arvore, alvo, trilha = []) {
  for (const no of arvore) {
    const aqui = [...trilha, no.id];
    if (no.id === alvo) return aqui;
    if (no.filhos) {
      const r = caminhoAte(no.filhos, alvo, aqui);
      if (r) return r;
    }
  }
  return null;
}

// Uma estrutura proposta: cada item vai para um grupo. itens: [{id, aceitos:[ids de grupo]}].
// Devolve os itens sem grupo e os que estão num grupo que a pesquisa não sustenta.
export function avaliarEstrutura(itens, atribuicao) {
  const vazios = itens.filter(it => !atribuicao[it.id]).map(it => it.id);
  const errados = itens.filter(it => atribuicao[it.id] && !it.aceitos.includes(atribuicao[it.id])).map(it => it.id);
  return { ok: !vazios.length && !errados.length, vazios, errados, certos: itens.length - vazios.length - errados.length, total: itens.length };
}

// ---------- Módulo 05: wireframes ----------

// blocos: [{id, tamanho: 'grande'|'medio'|'pequeno'}] na ordem da tela (os ocultos não entram).
// regras: { noTopo: {ids, n}, visiveis: [ids], ocultos: [ids], maxGrandes, grande: [ids] }
// Devolve a lista de regras que falharam (chaves), na ordem em que o feedback deve aparecer.
export function avaliarWireframe(blocos, regras) {
  const ids = blocos.map(b => b.id);
  const falhas = [];
  for (const id of regras.visiveis || []) if (!ids.includes(id)) { falhas.push(`visivel:${id}`); }
  for (const id of regras.ocultos || []) if (ids.includes(id)) { falhas.push(`oculto:${id}`); }
  if (regras.noTopo) {
    const topo = ids.slice(0, regras.noTopo.n);
    for (const id of regras.noTopo.ids) if (ids.includes(id) && !topo.includes(id)) falhas.push(`topo:${id}`);
  }
  for (const id of regras.grande || []) {
    const b = blocos.find(x => x.id === id);
    if (b && b.tamanho !== 'grande') falhas.push(`grande:${id}`);
  }
  if (regras.maxGrandes != null && blocos.filter(b => b.tamanho === 'grande').length > regras.maxGrandes) falhas.push('maxGrandes');
  return { ok: !falhas.length, falhas };
}

// ---------- Módulos 03, 08, 10 e 12: ordenar ----------

// itens: [{id, nivel}]. Uma ordem está certa quando o nível nunca diminui de cima para baixo
// (itens com o mesmo nível podem ficar em qualquer ordem entre si: há mais de uma resposta válida).
// Devolve os itens que estão acima de algum item que deveria vir antes deles.
export function avaliarOrdem(itens, ordem) {
  const nivel = Object.fromEntries(itens.map(i => [i.id, i.nivel]));
  const foraDoLugar = ordem.filter((id, i) => ordem.slice(i + 1).some(o => nivel[o] < nivel[id]));
  const completa = ordem.length === itens.length && itens.every(i => ordem.includes(i.id));
  return { ok: completa && !foraDoLugar.length, foraDoLugar, certos: ordem.length - foraDoLugar.length, total: itens.length };
}

// ---------- Módulo 07: estados dos componentes ----------

// componentes: [{id, estados: {estado: 'exige' | 'opcional' | 'nao'}}]; marcados: {idComponente: [estados]}.
// Faltam os estados exigidos não marcados; sobram os marcados que não se aplicam ao componente.
export function avaliarEstados(componentes, marcados) {
  const faltam = [];
  const sobram = [];
  for (const c of componentes) {
    const sel = new Set(marcados[c.id] || []);
    for (const [estado, regra] of Object.entries(c.estados)) {
      if (regra === 'exige' && !sel.has(estado)) faltam.push(`${c.id}:${estado}`);
      if (regra === 'nao' && sel.has(estado)) sobram.push(`${c.id}:${estado}`);
    }
  }
  return { ok: !faltam.length && !sobram.length, faltam, sobram };
}

// ---------- Módulo 11: métricas de teste ----------

// Lê um número escrito por uma pessoa: "80", "80%", "0,8" ou "4,5".
export function lerNumero(texto) {
  const s = String(texto ?? '').trim().replace('%', '').replace(/\s/g, '').replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

// campos: [{id, certo, tolerancia}]; respostas: {id: texto}.
export function avaliarMetricas(campos, respostas) {
  const vazios = [];
  const erros = [];
  for (const c of campos) {
    const v = lerNumero(respostas[c.id]);
    if (v === null) vazios.push(c.id);
    else if (Math.abs(v - c.certo) > (c.tolerancia ?? 0)) erros.push(c.id);
  }
  return { ok: !vazios.length && !erros.length, vazios, erros };
}

// ---------- Projeto final: rubrica ----------

// dimensoes: [{peso}] (somam 100); notas: 0 a 3 por dimensão. Devolve a porcentagem ponderada.
export function pontuacaoRubrica(dimensoes, notas) {
  const total = dimensoes.reduce((a, d, i) => a + d.peso * ((notas[i] ?? 0) / 3), 0);
  return Math.round(total * 10) / 10;
}

// Calibrar a leitura da rubrica: cada nota pode ficar a até `tolerancia` níveis da referência.
export function avaliarRubrica(dimensoes, notas, tolerancia = 1) {
  const vazios = dimensoes.map((_, i) => i).filter(i => notas[i] == null);
  const longe = dimensoes.map((d, i) => i).filter(i => notas[i] != null && Math.abs(notas[i] - dimensoes[i].referencia) > tolerancia);
  return { ok: !vazios.length && !longe.length, vazios, longe, porcentagem: pontuacaoRubrica(dimensoes, notas) };
}
