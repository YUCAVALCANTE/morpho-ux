// Tipo "sinais": acrescentar ao status algo além da cor, conferindo em tons de cinza.
import { t, tx, L } from '../i18n.js';
import { h, som, limpar } from '../ui.js';
import { MAQUETES } from '../maquetes.js';
import { avaliarSinais } from '../logica.js';

export function etapa(ctx, def) {
  const ligados = new Set();
  let cinza = false;
  const corTexto = ctx.memoria.corTexto || '#5F6B7A';
  const caixaPainel = h('div', { class: 'painel-vivo' });
  const desenhar = () => limpar(caixaPainel).append(MAQUETES.painel({ corTexto, sinais: ligados, cinza }));
  const chave = (rotulo, ativo, aoMudar) => {
    const b = h('button', { type: 'button', class: 'alternar', role: 'switch', 'aria-checked': String(ativo), onclick: () => {
      const novo = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', String(novo));
      b.querySelector('.estado').textContent = novo ? t('ligado') : t('desligado');
      aoMudar(novo);
      som('clique');
      limpar(ctx.area);
      desenhar();
    } }, h('span', {}, rotulo), h('span', { class: 'estado' }, ativo ? t('ligado') : t('desligado')));
    return b;
  };
  const chaves = def.opcoes.map(o => chave(tx(o.nome), false, v => {
    if (v) ligados.add(o.id); else ligados.delete(o.id);
    ctx.log(`${v ? '+' : '−'} ${tx(o.nome)}`);
  }));
  const chaveCinza = chave(L('Ver em tons de cinza', 'View in greyscale'), false, v => { cinza = v; });
  chaveCinza.classList.add('alternar-ver');
  const verificar = h('button', { class: 'btn', onclick: () => {
    const r = avaliarSinais(def, [...ligados]);
    if (r.ok) {
      verificar.disabled = true;
      chaves.forEach(b => { b.disabled = true; });
      ctx.concluir(tx(def.concluido));
      return;
    }
    const txt = tx(def.fbs[r.motivo]);
    ctx.erro(txt);
    ctx.retorno(r.motivo === 'piscar' ? 'nao' : 'quase', r.motivo === 'piscar' ? t('aindaNao') : t('quase'), txt);
  } }, t('verificar'));
  desenhar();
  ctx.palco.append(caixaPainel,
    h('div', { class: 'controle' }, h('h3', {}, L('O que acrescentar ao status', 'What to add to the status')), h('div', { class: 'chaves' }, chaves), chaveCinza),
    h('div', { class: 'acoes' }, verificar));
  ctx.pistas(def.pistas, () => {
    def.opcoes.forEach((o, i) => {
      const deve = (def.exige || []).includes(o.id) || o.id === 'icone';
      if (deve !== ligados.has(o.id)) chaves[i].click();
    });
  });
}
