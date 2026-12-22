// Tipo "wireframe": montar a tela inicial em baixa fidelidade para um objetivo.
// Cada bloco pode entrar ou sair da tela, subir ou descer e ter tamanho P, M ou G.
// A prévia é um celular com caixas cinzentas: sem cor nem imagem, só estrutura e prioridade.
import { t, tx, L } from '../i18n.js';
import { h, ic, som, limpar, anunciar } from '../ui.js';
import { avaliarWireframe, mover } from '../logica.js';
import { MAQUETES } from '../maquetes.js';

const TAMANHOS = [
  { id: 'pequeno', curto: { pt: 'P', en: 'S' }, nome: { pt: 'pequeno', en: 'small' } },
  { id: 'medio', curto: { pt: 'M', en: 'M' }, nome: { pt: 'médio', en: 'medium' } },
  { id: 'grande', curto: { pt: 'G', en: 'L' }, nome: { pt: 'grande', en: 'large' } },
];

// Celular de wireframe, também usado pela etapa que compara as duas versões.
export function celularWire(blocos, catalogo, rotulo) {
  const nome = id => tx(catalogo.find(b => b.id === id)?.nome);
  const lista = h('ol', { class: 'wf-tela' }, blocos.map(b =>
    h('li', { class: `wf-bloco wf-${b.tamanho}`, 'data-id': b.id },
      h('span', { class: 'wf-rotulo' }, nome(b.id)),
      h('span', { class: 'wf-linhas', 'aria-hidden': 'true' }, h('i'), h('i'), b.tamanho !== 'pequeno' ? h('i') : null))));
  const desc = blocos.map((b, i) => L(`${i + 1}. ${nome(b.id)} (${tx(TAMANHOS.find(x => x.id === b.tamanho).nome)})`, `${i + 1}. ${nome(b.id)} (${tx(TAMANHOS.find(x => x.id === b.tamanho).nome)})`)).join('; ');
  return h('figure', { class: 'wf-celular' },
    h('div', { class: 'wf-moldura', role: 'img', 'aria-label': `${rotulo}: ${desc || L('tela vazia', 'empty screen')}` }, h('span', { class: 'wf-status' }), lista),
    h('figcaption', {}, rotulo));
}

export function etapa(ctx, def) {
  let blocos = def.inicial.map(b => ({ ...b }));
  const nome = id => tx(def.blocos.find(b => b.id === id)?.nome);
  const caixaCel = h('div', { class: 'wf-previa' });
  const desenharCel = () => limpar(caixaCel).append(celularWire(blocos, def.blocos, def.rotuloTela ? tx(def.rotuloTela) : L(`Tela inicial para ${tx(def.persona.nome)}`, `Home screen for ${tx(def.persona.nome)}`)));
  const lista = h('ol', { class: 'ordem-lista wf-lista' });
  const fora = h('ul', { class: 'wf-fora' });

  function mudou(msg, foco) {
    som('clique');
    limpar(ctx.area);
    if (msg) { ctx.log(msg); anunciar(msg); }
    desenharControles(foco);
    desenharCel();
  }

  function desenharControles(foco) {
    limpar(lista);
    blocos.forEach((b, i) => {
      const n = nome(b.id);
      const cima = h('button', { type: 'button', class: 'icbtn mini', 'data-acao': 'cima', 'aria-label': L(`Subir ${n}`, `Move ${n} up`), disabled: i === 0, onclick: () => { blocos = mover(blocos, i, -1); mudou(L(`${n} → posição ${i}`, `${n} → position ${i}`), [b.id, 'cima']); } }, ic('cima'));
      const baixo = h('button', { type: 'button', class: 'icbtn mini', 'data-acao': 'baixo', 'aria-label': L(`Descer ${n}`, `Move ${n} down`), disabled: i === blocos.length - 1, onclick: () => { blocos = mover(blocos, i, 1); mudou(L(`${n} → posição ${i + 2}`, `${n} → position ${i + 2}`), [b.id, 'baixo']); } }, ic('baixo'));
      const tirar = h('button', { type: 'button', class: 'icbtn mini', 'data-acao': 'tirar', 'aria-label': L(`Tirar ${n} da tela`, `Remove ${n} from the screen`), onclick: () => { blocos = blocos.filter(x => x.id !== b.id); mudou(L(`${n} saiu da tela`, `${n} removed from the screen`), [null, 'fora']); } }, ic('x'));
      const tam = h('div', { class: 'wf-tam', role: 'radiogroup', 'aria-label': L(`Tamanho de ${n}`, `Size of ${n}`) },
        TAMANHOS.map(tm => h('button', { type: 'button', role: 'radio', class: 'wf-tam-bt', 'data-tam': tm.id, 'aria-checked': String(b.tamanho === tm.id), 'aria-label': `${tx(tm.nome)}`, onclick: () => {
          if (b.tamanho === tm.id) return;
          b.tamanho = tm.id;
          mudou(L(`${n}: tamanho ${tx(tm.nome)}`, `${n}: ${tx(tm.nome)} size`), [b.id, `tam-${tm.id}`]);
        } }, tx(tm.curto))));
      lista.append(h('li', { 'data-id': b.id }, h('span', { class: 'ordem-n', 'aria-hidden': 'true' }, i + 1), h('span', { class: 'ordem-nome' }, n), tam, h('span', { class: 'ordem-bts' }, cima, baixo, tirar)));
    });
    limpar(fora);
    const ocultos = def.blocos.filter(b => !blocos.some(x => x.id === b.id));
    if (!ocultos.length) fora.append(h('li', { class: 'small wf-fora-vazio' }, L('Todos os blocos estão na tela.', 'Every block is on the screen.')));
    ocultos.forEach(b => fora.append(h('li', {}, h('button', { type: 'button', class: 'chip', 'data-id': b.id, onclick: () => {
      blocos.push({ id: b.id, tamanho: 'medio' });
      mudou(L(`${tx(b.nome)} entrou na tela`, `${tx(b.nome)} added to the screen`), [b.id, 'baixo']);
    } }, ic('mais'), tx(b.nome)))));
    if (foco) {
      const [id, acao] = foco;
      let alvo = null;
      if (acao === 'fora') alvo = fora.querySelector('button') || lista.querySelector('button:not([disabled])');
      else {
        const li = lista.querySelector(`[data-id="${id}"]`);
        alvo = acao.startsWith('tam-') ? li?.querySelector(`[data-tam="${acao.slice(4)}"]`) : li?.querySelector(`[data-acao="${acao}"]`);
        if (!alvo || alvo.disabled) alvo = li?.querySelector('button:not([disabled])');
      }
      alvo?.focus();
    }
  }

  const verificar = h('button', { class: 'btn', onclick: () => {
    const r = avaliarWireframe(blocos, def.regras);
    if (r.ok) {
      verificar.disabled = true;
      ctx.palco.querySelectorAll('.wf-controles button').forEach(b => { b.disabled = true; });
      ctx.memoria[def.guardarComo || def.id] = { blocos: blocos.map(b => ({ ...b })), catalogo: def.blocos, persona: def.persona };
      ctx.log(L(`Wireframe: ${blocos.map(b => nome(b.id)).join(', ')}`, `Wireframe: ${blocos.map(b => nome(b.id)).join(', ')}`));
      ctx.concluir(tx(def.concluido));
      return;
    }
    const textos = r.falhas.map(f => tx(def.fbs[f])).filter(Boolean);
    textos.slice(0, 2).forEach(x => ctx.erro(x));
    const resto = textos.length > 2 ? L(` E mais ${textos.length - 2} ${textos.length - 2 > 1 ? 'ajustes' : 'ajuste'}.`, ` And ${textos.length - 2} more ${textos.length - 2 > 1 ? 'fixes' : 'fix'}.`) : '';
    ctx.retorno(r.falhas.length <= 1 ? 'quase' : 'nao', r.falhas.length <= 1 ? t('quase') : t('aindaNao'), textos.slice(0, 2).join(' ') + resto);
  } }, t('verificar'));

  desenharControles();
  desenharCel();
  // "tela": a interface de partida (por exemplo, a versão de computador que vai virar celular).
  if (def.tela) ctx.palco.append(MAQUETES[def.tela]());
  ctx.palco.append(
    h('div', { class: 'wf-persona' },
      h('p', { class: 'kicker' }, L('Para quem', 'For whom')),
      h('p', { class: 'wf-persona-nome' }, tx(def.persona.nome)),
      h('p', {}, tx(def.persona.objetivo))),
    h('div', { class: 'wf-bancada' }, caixaCel,
      h('div', { class: 'controle wf-controles' },
        h('h3', {}, L('Blocos na tela, de cima para baixo', 'Blocks on screen, top to bottom')),
        h('p', { class: 'small' }, L('P, M e G mudam o tamanho. As setas mudam a posição. O X tira o bloco da tela.', 'S, M and L change the size. Arrows change the position. X removes the block.')),
        lista,
        h('h3', {}, L('Fora da tela', 'Off screen')), fora)),
    h('div', { class: 'acoes' }, verificar));

  ctx.pistas(def.pistas, () => {
    blocos = def.solucao.map(b => ({ ...b }));
    desenharControles();
    desenharCel();
  });
}
