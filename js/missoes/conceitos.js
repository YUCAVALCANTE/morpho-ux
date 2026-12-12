// Tipo "conceitos": "Antes de começar". Apresenta, um por vez, os termos que a missão usa,
// em linguagem simples, com um exemplo do dia a dia e um exemplo da própria missão.
// Não tem resposta certa nem errada: serve para ninguém começar sem saber o que é cada coisa.
// Os cartões ficam guardados em ctx.memoria.conceitos para as etapas seguintes mostrarem
// "Rever os termos".
import { tx, L } from '../i18n.js';
import { h, ic, som, limpar, anunciar } from '../ui.js';

export function etapa(ctx, def) {
  const cartoes = def.cartoes;
  let i = 0;
  const vistos = new Set();
  ctx.memoria.conceitos = cartoes;

  const palco = h('div', { class: 'conc-cartao', 'aria-live': 'polite' });
  const pontos = h('ol', { class: 'conc-pontos', 'aria-label': L('Termos', 'Terms') });
  const voltar = h('button', { type: 'button', class: 'btn alt mini', onclick: () => ir(i - 1) }, ic('voltar'), L('Anterior', 'Previous'));
  const seguir = h('button', { type: 'button', class: 'btn mini', onclick: () => (i < cartoes.length - 1 ? ir(i + 1) : terminar()) });

  function desenhar() {
    const c = cartoes[i];
    vistos.add(i);
    limpar(palco).append(
      h('p', { class: 'conc-conta' }, L(`Termo ${i + 1} de ${cartoes.length}`, `Term ${i + 1} of ${cartoes.length}`)),
      h('h3', { class: 'conc-termo', tabindex: '-1' }, tx(c.termo)),
      h('p', { class: 'conc-simples' }, tx(c.simples)),
      h('div', { class: 'conc-exemplos' },
        h('div', { class: 'conc-ex' }, h('p', { class: 'kicker' }, L('No dia a dia', 'In everyday life')), h('p', {}, tx(c.diaADia))),
        c.naMissao ? h('div', { class: 'conc-ex conc-ex-missao' }, h('p', { class: 'kicker' }, L('Nesta missão', 'In this mission')), h('p', {}, tx(c.naMissao))) : null));
    limpar(pontos).append(...cartoes.map((x, k) => h('li', {},
      h('button', { type: 'button', class: `conc-ponto${k === i ? ' atual' : ''}${vistos.has(k) ? ' visto' : ''}`, 'aria-current': k === i ? 'true' : null, 'aria-label': tx(x.termo), onclick: () => ir(k) }))));
    voltar.disabled = i === 0;
    limpar(seguir).append(i < cartoes.length - 1 ? L('Próximo termo', 'Next term') : L('Entendi, vamos praticar', 'Got it, let\'s practise'), ic('seta'));
  }
  function ir(k) {
    if (k < 0 || k >= cartoes.length) return;
    i = k;
    som('clique');
    desenhar();
    palco.querySelector('.conc-termo')?.focus({ preventScroll: true });
    anunciar(tx(cartoes[i].termo));
  }
  function terminar() {
    seguir.disabled = true;
    voltar.disabled = true;
    pontos.querySelectorAll('button').forEach(b => { b.disabled = true; });
    ctx.log(L(`Leu ${vistos.size} termos`, `Read ${vistos.size} terms`));
    ctx.concluir(tx(def.concluido));
  }

  desenhar();
  ctx.palco.append(palco, h('div', { class: 'conc-nav' }, voltar, pontos, seguir));
  ctx.pistas([], null);
}

// Caixa "Rever os termos" para as etapas que vêm depois (fechada por padrão).
export function reverTermos(ctx) {
  const cartoes = ctx.memoria.conceitos;
  if (!cartoes?.length) return null;
  return h('details', { class: 'conc-rever' },
    h('summary', {}, L('Rever os termos', 'Review the terms')),
    h('dl', {}, cartoes.map(c => [h('dt', {}, tx(c.termo)), h('dd', {}, tx(c.simples))])));
}
