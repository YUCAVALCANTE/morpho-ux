// Tipo "estrutura": montar uma estrutura a partir de um card sorting.
// Cada cartão recebe uma seção (select nativo, funciona por teclado e leitor de tela);
// ao lado, a prévia da navegação mostra o resultado enquanto a pessoa decide.
import { t, tx, L } from '../i18n.js';
import { h, som, limpar } from '../ui.js';
import { avaliarEstrutura } from '../logica.js';

export function etapa(ctx, def) {
  const atrib = {};
  const nomeGrupo = id => tx(def.grupos.find(g => g.id === id)?.nome);
  const previa = h('div', { class: 'est-previa', 'aria-live': 'polite' });

  function desenharPrevia() {
    limpar(previa).append(
      h('p', { class: 'kicker' }, def.rotuloPrevia ? tx(def.rotuloPrevia) : L('Prévia da navegação', 'Navigation preview')),
      h('ul', { class: 'est-grupos' }, def.grupos.map(g => {
        const itens = def.itens.filter(it => atrib[it.id] === g.id);
        return h('li', { class: 'est-grupo' },
          h('p', { class: 'est-grupo-nome' }, tx(g.nome), h('span', { class: 'est-conta' }, String(itens.length))),
          itens.length
            ? h('ul', { class: 'est-cartoes' }, itens.map(it => h('li', {}, tx(it.nome))))
            : h('p', { class: 'small est-vazio' }, L('Nenhum cartão ainda', 'No cards yet')));
      })));
  }

  const linhas = def.itens.map(it => {
    const id = `est-${it.id}`;
    const sel = h('select', { id, onchange: () => {
      atrib[it.id] = sel.value || undefined;
      linha.classList.remove('errado', 'certo');
      fb.textContent = '';
      if (sel.value) ctx.log(L(`${tx(it.nome)} → ${nomeGrupo(sel.value)}`, `${tx(it.nome)} → ${nomeGrupo(sel.value)}`));
      som('clique');
      desenharPrevia();
    } },
      h('option', { value: '' }, def.rotuloEscolha ? tx(def.rotuloEscolha) : L('Escolha a seção…', 'Choose a section…')),
      def.grupos.map(g => h('option', { value: g.id }, tx(g.nome))));
    const fb = h('p', { class: 'cls-fb', 'aria-live': 'polite' });
    // Sem "votos" (ex.: agrupar relatos por afinidade), o cartão mostra só a descrição, se houver.
    const total = def.participantes || 12;
    const votos = it.votos ? h('p', { class: 'small est-votos' },
      h('span', { class: 'est-barra', 'aria-hidden': 'true', style: { '--v': it.votos / total } }),
      L(`${it.votos} de ${total} colocaram em "${nomeGrupo(it.grupoVotado)}"`, `${it.votos} of ${total} put it in "${nomeGrupo(it.grupoVotado)}"`))
      : it.desc ? h('p', { class: 'small est-votos' }, tx(it.desc)) : null;
    const linha = h('li', { class: 'est-item' }, h('label', { for: id, class: 'est-nome' }, tx(it.nome)), votos, sel, fb);
    linha._sel = sel; linha._fb = fb;
    return linha;
  });

  const verificar = h('button', { class: 'btn', onclick: () => {
    const r = avaliarEstrutura(def.itens, atrib);
    linhas.forEach((li, i) => {
      const it = def.itens[i];
      const errado = r.errados.includes(it.id);
      li.classList.toggle('errado', errado);
      li.classList.toggle('certo', !errado && !!atrib[it.id]);
      li._fb.textContent = errado ? tx(def.fbItem) : '';
      li._fb.classList.toggle('cls-fb-erro', errado);
    });
    if (r.ok) {
      verificar.disabled = true;
      linhas.forEach(li => { li._sel.disabled = true; });
      ctx.concluir(tx(def.concluido));
      return;
    }
    if (r.vazios.length) {
      ctx.retorno('info', t('quase'), L(`Falta${r.vazios.length > 1 ? 'm' : ''} ${r.vazios.length} ${r.vazios.length > 1 ? 'cartões' : 'cartão'} sem seção.`, `${r.vazios.length} ${r.vazios.length > 1 ? 'cards' : 'card'} still without a section.`));
      return;
    }
    r.errados.forEach(id => ctx.erro(tx(def.itens.find(i => i.id === id).nome)));
    ctx.log(L(`Estrutura: ${r.certos} de ${r.total}`, `Structure: ${r.certos} of ${r.total}`));
    ctx.retorno(r.certos >= r.total - 1 ? 'quase' : 'nao', r.certos >= r.total - 1 ? t('quase') : t('aindaNao'),
      L(`${r.certos} de ${r.total} cartões estão onde a pesquisa sustenta. Revise os marcados.`, `${r.certos} of ${r.total} cards are where the research supports. Review the highlighted ones.`));
  } }, t('verificar'));

  desenharPrevia();
  ctx.palco.append(
    h('div', { class: 'est-bancada' },
      h('ol', { class: 'est-lista', 'aria-label': def.rotuloLista ? tx(def.rotuloLista) : L('Cartões do card sorting', 'Card sort cards') }, linhas),
      previa),
    h('div', { class: 'acoes' }, verificar));

  ctx.pistas(def.pistas, () => {
    def.itens.forEach((it, i) => { atrib[it.id] = it.grupoVotado; linhas[i]._sel.value = it.grupoVotado; });
    desenharPrevia();
  });
}
