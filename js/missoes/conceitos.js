// Tipo "conceitos": "Antes de começar". Apresenta, um por vez, os termos que a missão usa,
// em linguagem simples, com um exemplo do dia a dia e um exemplo da própria missão.
// Não tem resposta certa nem errada: serve para ninguém começar sem saber o que é cada coisa.
// Os cartões ficam guardados em ctx.memoria.conceitos para as etapas seguintes mostrarem
// "Rever os termos".
import { tx, L } from '../i18n.js';
import { h, ic, som, limpar, anunciar } from '../ui.js';

export function etapa(ctx, def) {
  // Cartões com "naEtapa" não aparecem aqui: o motor os mostra na etapa em que o termo é usado.
  const cartoes = def.cartoes.filter(c => !c.naEtapa);
  let i = 0;
  const vistos = new Set();
  ctx.memoria.conceitos = cartoes.slice();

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

// "Termo novo": um termo apresentado na hora em que a etapa vai usá-lo (campo naEtapa do cartão).
export function termosDaEtapa(ctx, missao, idEtapa) {
  const primeira = missao.etapas?.[0];
  if (primeira?.tipo !== 'conceitos') return null;
  const novos = primeira.cartoes.filter(c => c.naEtapa === idEtapa);
  if (!novos.length) return null;
  ctx.memoria.conceitos = ctx.memoria.conceitos || primeira.cartoes.filter(c => !c.naEtapa);
  for (const c of novos) if (!ctx.memoria.conceitos.includes(c) && !ctx.memoria.conceitos.some(x => tx(x.termo) === tx(c.termo))) ctx.memoria.conceitos.push(c);
  return novos.map(c => h('aside', { class: 'termo-novo', 'aria-label': L(`Termo novo: ${tx(c.termo)}`, `New term: ${tx(c.termo)}`) },
    h('p', { class: 'kicker' }, L('Termo novo', 'New term')),
    h('h3', {}, tx(c.termo)),
    h('p', {}, tx(c.simples)),
    h('p', { class: 'small termo-novo-ex' }, h('span', {}, L('No dia a dia: ', 'In everyday life: ')), tx(c.diaADia))));
}
