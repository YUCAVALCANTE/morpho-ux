// Tipo "fluxo": ligar as ações de cada tela ao destino delas e testar o protótipo clicável.
// As ligações são escolhidas em selects nativos (teclado e leitor de tela); o celular ao lado
// roda o protótipo com as ligações atuais, para a pessoa experimentar antes de verificar.
import { t, tx, L } from '../i18n.js';
import { h, ic, som, limpar, anunciar } from '../ui.js';
import { avaliarEstrutura } from '../logica.js';

export function etapa(ctx, def) {
  const destino = {};
  const tela = id => def.telas.find(x => x.id === id);
  const acoes = def.telas.flatMap(tl => tl.acoes.map(a => ({ ...a, chave: `${tl.id}.${a.id}`, tela: tl.id })));
  for (const a of acoes) if (a.inicial) destino[a.chave] = a.inicial;
  let atual = def.inicio;
  const caminho = [];

  // ---------- celular que roda o protótipo ----------
  const cel = h('div', { class: 'fx-cel-tela' });
  const aviso = h('p', { class: 'small fx-aviso', 'aria-live': 'polite' });
  function desenharCel(focar) {
    const tl = tela(atual);
    limpar(cel).append(
      h('p', { class: 'fx-cel-nome' }, tx(tl.nome)),
      h('p', { class: 'fx-cel-desc' }, tx(tl.desc)),
      tl.acoes.length
        ? h('div', { class: 'fx-cel-acoes' }, tl.acoes.map((a, i) => h('button', { type: 'button', class: `fx-cel-bt${i === 0 ? ' principal' : ''}`, onclick: () => tocar(tl, a) }, tx(a.nome))))
        : h('p', { class: 'fx-cel-fim' }, L('Fim do fluxo', 'End of flow')));
    if (focar) cel.querySelector('button')?.focus();
  }
  function tocar(tl, a) {
    const para = destino[`${tl.id}.${a.id}`];
    som('clique');
    if (!para) {
      aviso.textContent = L(`"${tx(a.nome)}" ainda não leva a lugar nenhum: a pessoa ficaria presa aqui.`, `"${tx(a.nome)}" doesn't lead anywhere yet: the person would be stuck here.`);
      return;
    }
    caminho.push(tx(tela(para).nome));
    atual = para;
    aviso.textContent = L(`Foi para "${tx(tela(para).nome)}".`, `Went to "${tx(tela(para).nome)}".`);
    ctx.log(L(`Protótipo: ${tx(tl.nome)} → ${tx(a.nome)} → ${tx(tela(para).nome)}`, `Prototype: ${tx(tl.nome)} → ${tx(a.nome)} → ${tx(tela(para).nome)}`));
    desenharCel(true);
  }
  const recomecar = h('button', { type: 'button', class: 'btn alt mini', onclick: () => { atual = def.inicio; caminho.length = 0; aviso.textContent = L('De volta ao começo.', 'Back to the start.'); desenharCel(true); } }, ic('voltar'), L('Recomeçar o teste', 'Restart the test'));

  // ---------- ligações ----------
  const linhas = [];
  const grupos = def.telas.filter(tl => tl.acoes.length).map(tl => h('fieldset', { class: 'fx-tela' },
    h('legend', {}, tx(tl.nome)),
    h('p', { class: 'small' }, tx(tl.desc)),
    h('ul', { class: 'fx-acoes' }, tl.acoes.map(a => {
      const chave = `${tl.id}.${a.id}`;
      const idSel = `fx-${tl.id}-${a.id}`;
      const fb = h('p', { class: 'cls-fb', 'aria-live': 'polite' });
      const sel = h('select', { id: idSel, onchange: () => {
        destino[chave] = sel.value || undefined;
        li.classList.remove('errado', 'certo');
        fb.textContent = '';
        som('clique');
        if (sel.value) ctx.log(L(`${tx(tl.nome)} · ${tx(a.nome)} → ${tx(tela(sel.value).nome)}`, `${tx(tl.nome)} · ${tx(a.nome)} → ${tx(tela(sel.value).nome)}`));
        desenharCel();
      } },
        h('option', { value: '' }, L('Leva para…', 'Leads to…')),
        def.telas.map(x => h('option', { value: x.id, selected: destino[chave] === x.id ? true : null }, tx(x.nome))));
      const li = h('li', { class: 'fx-acao' }, h('label', { for: idSel }, h('span', { class: 'fx-bt-nome' }, tx(a.nome))), sel, fb);
      linhas.push({ li, sel, fb, chave, a });
      return li;
    }))));

  const verificar = h('button', { class: 'btn', onclick: () => {
    const r = avaliarEstrutura(acoes.map(a => ({ id: a.chave, aceitos: a.aceitos })), destino);
    linhas.forEach(l => {
      const errado = r.errados.includes(l.chave);
      l.li.classList.toggle('errado', errado);
      l.li.classList.toggle('certo', !errado && !!destino[l.chave]);
      l.fb.textContent = errado ? tx(l.a.fb) : '';
      l.fb.classList.toggle('cls-fb-erro', errado);
    });
    if (r.ok) {
      verificar.disabled = true;
      linhas.forEach(l => { l.sel.disabled = true; });
      ctx.concluir(tx(def.concluido));
      return;
    }
    if (r.vazios.length) {
      ctx.retorno('info', t('quase'), L(`${r.vazios.length} ${r.vazios.length > 1 ? 'ações ainda não levam' : 'ação ainda não leva'} a lugar nenhum. Quem tocar ali fica preso.`, `${r.vazios.length} ${r.vazios.length > 1 ? 'actions still lead' : 'action still leads'} nowhere. Whoever taps there gets stuck.`));
      return;
    }
    r.errados.forEach(k => ctx.erro(tx(acoes.find(a => a.chave === k).nome)));
    ctx.retorno(r.errados.length <= 1 ? 'quase' : 'nao', r.errados.length <= 1 ? t('quase') : t('aindaNao'),
      L(`${r.certos} de ${r.total} ligações fazem sentido. Revise as marcadas e teste de novo no celular.`, `${r.certos} of ${r.total} links make sense. Review the highlighted ones and test again on the phone.`));
    anunciar(L('Algumas ligações precisam de revisão.', 'Some links need revising.'));
  } }, t('verificar'));

  desenharCel();
  ctx.palco.append(
    h('div', { class: 'fx-bancada' },
      h('div', { class: 'controle fx-ligacoes' }, h('h3', {}, L('Para onde cada ação leva', 'Where each action leads')), grupos),
      h('div', { class: 'fx-teste' },
        h('p', { class: 'kicker' }, L('Teste o protótipo', 'Try the prototype')),
        h('div', { class: 'fx-cel', role: 'group', 'aria-label': L('Protótipo clicável', 'Clickable prototype') }, cel),
        aviso, h('div', { class: 'acoes esq' }, recomecar))),
    h('div', { class: 'acoes' }, verificar));
  ctx.pistas(def.pistas, () => {
    linhas.forEach(l => { destino[l.chave] = l.a.aceitos[0]; l.sel.value = l.a.aceitos[0]; });
    desenharCel();
  });
}
