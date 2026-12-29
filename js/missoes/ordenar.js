// Tipo "ordenar": pôr cartões em sequência (etapas de uma jornada, passos de um fluxo, prioridades).
// Cada cartão sobe ou desce por botões, então tudo funciona por teclado e leitor de tela.
// A prévia desenha a sequência como um caminho; itens com o mesmo nível podem trocar de lugar.
import { t, tx, L } from '../i18n.js';
import { h, ic, som, limpar, anunciar } from '../ui.js';
import { avaliarOrdem, mover } from '../logica.js';

export function etapa(ctx, def) {
  let ordem = def.inicial.slice();
  const item = id => def.itens.find(i => i.id === id);
  const nome = id => tx(item(id)?.nome);
  const lista = h('ol', { class: 'ordem-lista ord-lista' });
  const caminho = h('div', { class: 'ord-caminho', 'aria-hidden': 'true' });

  function desenharCaminho() {
    limpar(caminho).append(
      h('p', { class: 'kicker' }, tx(def.rotuloPrevia || { pt: 'Como fica', en: 'How it looks' })),
      h('ol', { class: `ord-trilha${def.visual ? ` ord-${def.visual}` : ''}` }, ordem.map((id, i) =>
        h('li', {}, h('span', { class: 'ord-ponto' }, String(i + 1)), h('span', { class: 'ord-nome' }, nome(id))))));
  }

  function desenharLista(focar) {
    limpar(lista);
    ordem.forEach((id, i) => {
      const n = nome(id);
      const cima = h('button', { type: 'button', class: 'icbtn mini', 'aria-label': L(`Subir ${n}`, `Move ${n} up`), disabled: i === 0, onclick: () => trocar(i, -1, 'cima') }, ic('cima'));
      const baixo = h('button', { type: 'button', class: 'icbtn mini', 'aria-label': L(`Descer ${n}`, `Move ${n} down`), disabled: i === ordem.length - 1, onclick: () => trocar(i, 1, 'baixo') }, ic('baixo'));
      const desc = item(id)?.desc ? h('span', { class: 'ord-desc small' }, tx(item(id).desc)) : null;
      lista.append(h('li', { 'data-id': id }, h('span', { class: 'ordem-n', 'aria-hidden': 'true' }, i + 1),
        h('span', { class: 'ordem-nome' }, n, desc), h('span', { class: 'ordem-bts' }, cima, baixo)));
    });
    if (focar) {
      const [id, dir] = focar;
      const li = lista.querySelector(`[data-id="${id}"]`);
      const alvo = li?.querySelector(dir === 'cima' ? 'button:first-of-type' : 'button:last-of-type');
      (alvo && !alvo.disabled ? alvo : li?.querySelector('button:not([disabled])'))?.focus();
    }
  }

  function trocar(i, d, dir) {
    const id = ordem[i];
    ordem = mover(ordem, i, d);
    const pos = ordem.indexOf(id) + 1;
    ctx.log(L(`${nome(id)} → posição ${pos}`, `${nome(id)} → position ${pos}`));
    anunciar(L(`${nome(id)} agora é o ${pos}º`, `${nome(id)} is now number ${pos}`));
    som('clique');
    limpar(ctx.area);
    lista.querySelectorAll('li').forEach(li => li.classList.remove('errado'));
    desenharLista([id, dir]);
    desenharCaminho();
  }

  const verificar = h('button', { class: 'btn', onclick: () => {
    const r = avaliarOrdem(def.itens, ordem);
    lista.querySelectorAll('li').forEach(li => li.classList.toggle('errado', r.foraDoLugar.includes(li.dataset.id)));
    if (r.ok) {
      verificar.disabled = true;
      lista.querySelectorAll('button').forEach(b => { b.disabled = true; });
      if (def.guardarComo) ctx.memoria[def.guardarComo] = ordem.slice();
      ctx.log(L(`Ordem: ${ordem.map(nome).join(' → ')}`, `Order: ${ordem.map(nome).join(' → ')}`));
      ctx.concluir(tx(def.concluido));
      return;
    }
    const primeiro = r.foraDoLugar[0];
    const dica = item(primeiro)?.fb ? tx(item(primeiro).fb) : '';
    ctx.erro(`${nome(primeiro)}: ${dica}`);
    ctx.retorno(r.foraDoLugar.length <= 1 ? 'quase' : 'nao', r.foraDoLugar.length <= 1 ? t('quase') : t('aindaNao'),
      L(`${r.foraDoLugar.length} ${r.foraDoLugar.length > 1 ? 'cartões estão' : 'cartão está'} antes da hora. ${dica}`, `${r.foraDoLugar.length} ${r.foraDoLugar.length > 1 ? 'cards come' : 'card comes'} too early. ${dica}`));
  } }, t('verificar'));

  desenharLista();
  desenharCaminho();
  ctx.palco.append(
    h('div', { class: 'ord-bancada' },
      h('div', { class: 'controle' }, h('h3', {}, tx(def.rotuloLista || { pt: 'Sequência, de cima para baixo', en: 'Sequence, top to bottom' })), lista),
      caminho),
    h('div', { class: 'acoes' }, verificar));
  ctx.pistas(def.pistas, () => {
    ordem = def.itens.slice().sort((a, b) => a.nivel - b.nivel).map(i => i.id);
    desenharLista();
    desenharCaminho();
  });
}
