// Tipo "foco": reordenar a sequência de Tab para seguir a leitura e ligar o contorno de foco.
// "Simular Tab" percorre o painel na ordem escolhida, mostrando (ou não) onde o foco está.
import { t, tx, L } from '../i18n.js';
import { h, ic, som, limpar, anunciar } from '../ui.js';
import { MAQUETES } from '../maquetes.js';
import { avaliarFoco, mover } from '../logica.js';

export function etapa(ctx, def) {
  let ordem = def.inicial.slice();
  let visivel = false;
  let atual = null;
  let passo = -1;
  const nome = id => tx(def.elementos.find(e => e.id === id)?.nome);
  const corTexto = ctx.memoria.corTexto || '#5F6B7A';
  const caixaPainel = h('div', { class: 'painel-vivo' });
  const desenhar = () => limpar(caixaPainel).append(MAQUETES.painel({ corTexto, sinais: new Set(['rotulo', 'icone']), foco: { ordem, visivel, atual } }));
  const lista = h('ol', { class: 'ordem-lista' });
  function desenharLista(focar) {
    limpar(lista);
    ordem.forEach((id, i) => {
      const cima = h('button', { type: 'button', class: 'icbtn mini', 'aria-label': L(`Mover ${nome(id)} para cima`, `Move ${nome(id)} up`), disabled: i === 0, onclick: () => trocar(i, -1, 'cima') }, ic('cima'));
      const baixo = h('button', { type: 'button', class: 'icbtn mini', 'aria-label': L(`Mover ${nome(id)} para baixo`, `Move ${nome(id)} down`), disabled: i === ordem.length - 1, onclick: () => trocar(i, 1, 'baixo') }, ic('baixo'));
      lista.append(h('li', { 'data-id': id }, h('span', { class: 'ordem-n', 'aria-hidden': 'true' }, i + 1), h('span', { class: 'ordem-nome' }, nome(id)), h('span', { class: 'ordem-bts' }, cima, baixo)));
    });
    if (focar) {
      const [id, dir] = focar;
      const li = lista.querySelector(`[data-id="${id}"]`);
      const alvo = li?.querySelector(dir === 'cima' ? 'button:first-child' : 'button:last-child');
      (alvo && !alvo.disabled ? alvo : li?.querySelector('button:not([disabled])'))?.focus();
    }
  }
  function trocar(i, d, dir) {
    const id = ordem[i];
    ordem = mover(ordem, i, d);
    atual = null; passo = -1;
    ctx.log(L(`${nome(id)} → posição ${ordem.indexOf(id) + 1}`, `${nome(id)} → position ${ordem.indexOf(id) + 1}`));
    anunciar(L(`${nome(id)} agora é o ${ordem.indexOf(id) + 1}º`, `${nome(id)} is now number ${ordem.indexOf(id) + 1}`));
    som('clique');
    limpar(ctx.area);
    desenharLista([id, dir]);
    desenhar();
  }
  const chaveVis = h('button', { type: 'button', class: 'alternar', role: 'switch', 'aria-checked': 'false', onclick: () => {
    visivel = !visivel;
    chaveVis.setAttribute('aria-checked', String(visivel));
    chaveVis.querySelector('.estado').textContent = visivel ? t('ligado') : t('desligado');
    ctx.log(L(`Contorno de foco ${visivel ? 'ligado' : 'desligado'}`, `Focus outline ${visivel ? 'on' : 'off'}`));
    som('clique');
    limpar(ctx.area);
    desenhar();
  } }, h('span', {}, L('Contorno de foco visível', 'Visible focus outline')), h('span', { class: 'estado' }, t('desligado')));
  const onde = h('p', { class: 'small onde-foco', 'aria-live': 'polite' }, L('Use "Simular Tab" para andar pelo painel.', 'Use "Simulate Tab" to move through the dashboard.'));
  const simular = h('button', { type: 'button', class: 'btn alt mini', onclick: () => {
    passo = (passo + 1) % ordem.length;
    atual = ordem[passo];
    desenhar();
    onde.textContent = visivel
      ? L(`Tab ${passo + 1}: foco em "${nome(atual)}".`, `Tab ${passo + 1}: focus on "${nome(atual)}".`)
      : L(`Tab ${passo + 1}: o foco está em algum lugar, mas nada na tela mostra onde.`, `Tab ${passo + 1}: focus is somewhere, but nothing on screen shows where.`);
  } }, ic('tab'), L('Simular Tab', 'Simulate Tab'));
  const verificar = h('button', { class: 'btn', onclick: () => {
    const r = avaliarFoco(ordem, def.certa, visivel);
    if (r.ok) {
      verificar.disabled = true;
      lista.querySelectorAll('button').forEach(b => { b.disabled = true; });
      chaveVis.disabled = true;
      ctx.concluir(tx(def.concluido));
      return;
    }
    const partes = [];
    if (!r.ordemOk) partes.push(L(`${r.posCertas} de ${r.total} controles estão na posição da leitura.`, `${r.posCertas} of ${r.total} controls are in reading position.`));
    if (!r.visivel) partes.push(L('O contorno de foco ainda está desligado: quem usa teclado não sabe onde está.', 'The focus outline is still off: keyboard users can\'t tell where they are.'));
    ctx.erro(partes.join(' '));
    ctx.retorno(r.ordemOk || r.posCertas >= r.total - 2 ? 'quase' : 'nao', r.ordemOk ? t('quase') : t('aindaNao'), partes.join(' '));
  } }, t('verificar'));
  desenhar();
  desenharLista();
  ctx.palco.append(caixaPainel,
    h('div', { class: 'controle' },
      h('h3', {}, L('Ordem do Tab', 'Tab order')), lista, chaveVis,
      h('div', { class: 'acoes esq' }, simular), onde),
    h('div', { class: 'acoes' }, verificar));
  ctx.pistas(def.pistas, () => {
    ordem = def.certa.slice();
    if (!visivel) chaveVis.click();
    desenharLista();
    desenhar();
  });
}
