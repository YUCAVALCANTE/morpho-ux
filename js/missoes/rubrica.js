// Tipo "rubrica": avaliar um projeto com a rubrica do projeto final (0 a 3 por dimensão, com pesos).
// A pessoa lê a evidência de cada dimensão e escolhe o nível; a porcentagem ponderada aparece ao vivo.
// O jogo aceita notas a até um nível da referência: rubrica é julgamento, não um avaliador infalível.
// Com "kit", oferece o roteiro do projeto final para baixar e fazer fora do jogo.
import { t, tx, L } from '../i18n.js';
import { h, ic, som, limpar, anunciar } from '../ui.js';
import { avaliarRubrica, pontuacaoRubrica } from '../logica.js';

export function etapa(ctx, def) {
  const notas = def.dimensoes.map(() => null);
  const niveis = def.niveis.map(tx);
  const medidor = h('div', { class: 'rb-medidor' });
  function desenharMedidor() {
    const p = pontuacaoRubrica(def.dimensoes, notas);
    const faltam = notas.filter(n => n == null).length;
    limpar(medidor).append(
      h('p', { class: 'kicker' }, L('Pontuação ponderada', 'Weighted score')),
      h('p', { class: 'rb-num' }, `${String(p).replace('.', ',')}%`),
      h('div', { class: 'rb-barra', role: 'img', 'aria-label': L(`${p}% de 100; meta ${def.meta}%`, `${p}% of 100; target ${def.meta}%`) },
        h('span', { class: 'rb-enchido', style: { width: `${p}%` } }), h('span', { class: 'rb-meta', style: { left: `${def.meta}%` } })),
      h('p', { class: 'small' }, faltam ? L(`Faltam ${faltam} ${faltam > 1 ? 'dimensões' : 'dimensão'}.`, `${faltam} ${faltam > 1 ? 'dimensions' : 'dimension'} to go.`)
        : p >= def.meta ? L(`Acima da meta de ${def.meta}%.`, `Above the ${def.meta}% target.`) : L(`Abaixo da meta de ${def.meta}%.`, `Below the ${def.meta}% target.`)));
  }
  const cartoes = def.dimensoes.map((d, i) => {
    const fb = h('p', { class: 'cls-fb', 'aria-live': 'polite' });
    const grupo = h('div', { class: 'rb-niveis', role: 'radiogroup', 'aria-label': L(`Nível em ${tx(d.nome)}`, `Level for ${tx(d.nome)}`) });
    const bts = niveis.map((nome, n) => h('button', { type: 'button', role: 'radio', class: 'chip rb-nivel', 'aria-checked': 'false', onclick: () => {
      notas[i] = n;
      bts.forEach((b, k) => b.setAttribute('aria-checked', String(k === n)));
      art.classList.remove('errado', 'certo');
      fb.textContent = '';
      som('clique');
      desenharMedidor();
    } }, h('span', { class: 'rb-n' }, String(n)), nome));
    grupo.append(...bts);
    const art = h('li', { class: 'rb-dim' },
      h('p', { class: 'rb-cab' }, h('span', { class: 'rb-nome' }, tx(d.nome)), h('span', { class: 'rb-peso' }, L(`peso ${d.peso}%`, `weight ${d.peso}%`))),
      h('p', { class: 'small rb-criterio' }, tx(d.criterio)),
      h('blockquote', { class: 'rb-evid' }, tx(d.evidencia)),
      grupo, fb);
    return { art, bts, fb };
  });
  const verificar = h('button', { class: 'btn', onclick: () => {
    const r = avaliarRubrica(def.dimensoes, notas);
    cartoes.forEach(({ art, fb }, i) => {
      const longe = r.longe.includes(i);
      art.classList.toggle('errado', longe);
      art.classList.toggle('certo', !longe && notas[i] != null);
      fb.textContent = notas[i] != null ? tx(def.dimensoes[i].fb) : '';
      fb.classList.toggle('cls-fb-erro', longe);
    });
    if (r.ok) {
      verificar.disabled = true;
      cartoes.forEach(c => c.bts.forEach(b => { b.disabled = true; }));
      ctx.log(L(`Rubrica: ${r.porcentagem}%`, `Rubric: ${r.porcentagem}%`));
      ctx.concluir(tx(def.concluido));
      return;
    }
    if (r.vazios.length) {
      ctx.retorno('info', t('quase'), L(`Falta${r.vazios.length > 1 ? 'm' : ''} ${r.vazios.length} ${r.vazios.length > 1 ? 'dimensões' : 'dimensão'}.`, `${r.vazios.length} ${r.vazios.length > 1 ? 'dimensions' : 'dimension'} still to score.`));
      return;
    }
    r.longe.forEach(i => ctx.erro(`${tx(def.dimensoes[i].nome)}: ${notas[i]}`));
    ctx.retorno(r.longe.length <= 1 ? 'quase' : 'nao', r.longe.length <= 1 ? t('quase') : t('aindaNao'),
      L(`Em ${r.longe.length} ${r.longe.length > 1 ? 'dimensões' : 'dimensão'}, a nota ficou a mais de um nível do que a evidência mostra. Releia a evidência marcada.`, `In ${r.longe.length} ${r.longe.length > 1 ? 'dimensions' : 'dimension'}, the score is more than one level away from what the evidence shows. Reread the highlighted evidence.`));
    anunciar(L('Revise as dimensões marcadas.', 'Review the highlighted dimensions.'));
  } }, t('verificar'));

  const extras = [];
  if (def.kit) {
    const baixar = h('button', { type: 'button', class: 'btn alt', onclick: () => {
      const linhas = [`# ${tx(def.kit.titulo)}`, '', tx(def.kit.intro), '', `## ${L('Entregáveis', 'Deliverables')}`, '',
        ...def.kit.entregaveis.map((e, i) => `${i + 1}. ${tx(e)}`), '', `## ${L('Rubrica', 'Rubric')} (0 = ${niveis[0]}, 1 = ${niveis[1]}, 2 = ${niveis[2]}, 3 = ${niveis[3]})`, '',
        ...def.dimensoes.map(d => `- ${tx(d.nome)} (${d.peso}%): ${tx(d.criterio)} ${L('Nota', 'Score')}: __`), '',
        L(`Meta: ${def.meta}% ponderado e nenhuma barreira crítica no cenário.`, `Target: ${def.meta}% weighted and no critical barrier in the scenario.`), '', tx(def.kit.fim)];
      const a = h('a', { href: URL.createObjectURL(new Blob([linhas.join('\n')], { type: 'text/markdown' })), download: 'morpho-ux-projeto-final.md' });
      document.body.append(a); a.click(); a.remove();
      ctx.log(L('Roteiro do projeto final baixado', 'Final project guide downloaded'));
    } }, ic('baixar'), tx(def.kit.botao));
    extras.push(h('div', { class: 'acoes esq rb-kit' }, baixar));
  }
  desenharMedidor();
  ctx.palco.append(
    h('div', { class: 'rb-bancada' }, h('ol', { class: 'rb-lista' }, cartoes.map(c => c.art)), medidor),
    ...extras,
    h('div', { class: 'acoes' }, verificar));
  ctx.pistas(def.pistas, () => {
    def.dimensoes.forEach((d, i) => { notas[i] = d.referencia; cartoes[i].bts.forEach((b, k) => b.setAttribute('aria-checked', String(k === d.referencia))); });
    desenharMedidor();
  });
}
