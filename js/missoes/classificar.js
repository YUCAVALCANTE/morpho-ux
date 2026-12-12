// Tipo "classificar": cada frase recebe uma categoria (grupo de botões por frase, funciona por teclado).
import { t, tx, L } from '../i18n.js';
import { h, som } from '../ui.js';
import { avaliarClassificacao } from '../logica.js';

export function etapa(ctx, def) {
  const respostas = def.itens.map(() => null);
  const linhas = def.itens.map((it, i) => {
    const grupo = h('div', { class: 'cls-opcoes', role: 'group', 'aria-labelledby': `cls-${i}` });
    const botoes = def.categorias.map(c => {
      const b = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', onclick: () => {
        respostas[i] = c.id;
        botoes.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        linha.classList.remove('errado', 'certo');
        fb.textContent = '';
        som('clique');
      } }, tx(c.nome));
      return b;
    });
    grupo.append(...botoes);
    const fb = h('p', { class: 'cls-fb', 'aria-live': 'polite' });
    const linha = h('li', { class: 'cls-item' }, h('p', { class: 'cls-frase', id: `cls-${i}` }, tx(it.texto)), grupo, fb);
    linha._fb = fb;
    return linha;
  });
  const verificar = h('button', { class: 'btn', onclick: () => {
    const r = avaliarClassificacao(def.itens, respostas);
    linhas.forEach((li, i) => {
      li.classList.toggle('errado', r.erros.includes(i));
      li.classList.toggle('certo', !r.erros.includes(i) && !r.vazios.includes(i));
      li._fb.textContent = r.erros.includes(i) || r.vazios.includes(i) ? '' : tx(def.itens[i].fb);
    });
    if (r.ok) {
      verificar.disabled = true;
      linhas.forEach(li => li.querySelectorAll('button').forEach(b => { b.disabled = true; }));
      ctx.concluir(tx(def.concluido));
      return;
    }
    if (r.vazios.length) {
      ctx.retorno('info', t('quase'), L(`Falta escolher ${r.vazios.length} ${r.vazios.length > 1 ? 'frases' : 'frase'}.`, `${r.vazios.length} ${r.vazios.length > 1 ? 'sentences' : 'sentence'} still to classify.`));
      return;
    }
    r.erros.forEach(i => ctx.erro(tx(def.itens[i].texto)));
    ctx.log(L(`Classificação: ${r.certos} de ${r.total}`, `Classification: ${r.certos} of ${r.total}`));
    ctx.retorno(r.certos >= r.total - 1 ? 'quase' : 'nao', r.certos >= r.total - 1 ? t('quase') : t('aindaNao'),
      L(`${r.certos} de ${r.total} certas. Revise as frases marcadas.`, `${r.certos} of ${r.total} right. Review the highlighted sentences.`));
  } }, t('verificar'));
  ctx.palco.append(h('ol', { class: 'cls-lista' }, linhas), h('div', { class: 'acoes' }, verificar));
  ctx.pistas(def.pistas, () => {
    def.itens.forEach((it, i) => {
      respostas[i] = it.certo;
      linhas[i].querySelectorAll('.chip').forEach((b, k) => b.setAttribute('aria-pressed', String(def.categorias[k].id === it.certo)));
    });
  });
}
