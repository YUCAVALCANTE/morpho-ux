// Tipo "metricas": calcular indicadores a partir de registros simulados de teste.
// A pessoa digita cada número (aceita "80", "80%" ou "0,8" conforme o campo) e o jogo confere
// com tolerância. O objetivo é saber de onde o número vem, não decorar fórmula.
import { t, tx, L } from '../i18n.js';
import { h, som, limpar, tabela } from '../ui.js';
import { avaliarMetricas } from '../logica.js';

export function etapa(ctx, def) {
  const respostas = {};
  const blocos = [];
  if (def.tabela) {
    blocos.push(h('div', { class: 'evid-tabela', tabindex: '0', role: 'region', 'aria-label': L('Tabela (role para o lado se precisar)', 'Table (scroll sideways if needed)') },
      tabela(def.tabela.cabecalho.map(tx), def.tabela.linhas.map(l => l.map(tx)), tx(def.tabela.legenda || { pt: 'Registros dos testes (dados simulados)', en: 'Test records (simulated data)' }))));
  }
  const linhas = def.campos.map(c => {
    const id = `met-${c.id}`;
    const fb = h('p', { class: 'cls-fb', id: `${id}-fb`, 'aria-live': 'polite' });
    const inp = h('input', { id, type: 'text', inputmode: 'decimal', autocomplete: 'off', class: 'met-input', 'aria-describedby': `${id}-dica ${id}-fb`,
      oninput: () => { respostas[c.id] = inp.value; li.classList.remove('errado', 'certo'); fb.textContent = ''; } });
    const li = h('li', { class: 'met-item' },
      h('label', { for: id, class: 'met-rot' }, tx(c.rotulo)),
      h('span', { class: 'met-campo' }, inp, c.sufixo ? h('span', { class: 'met-suf', 'aria-hidden': 'true' }, c.sufixo) : null),
      h('p', { class: 'small', id: `${id}-dica` }, tx(c.dica)), fb);
    return { li, inp, fb, c };
  });
  const verificar = h('button', { class: 'btn', onclick: () => {
    const r = avaliarMetricas(def.campos, respostas);
    linhas.forEach(({ li, fb, c }) => {
      const errado = r.erros.includes(c.id);
      const vazio = r.vazios.includes(c.id);
      li.classList.toggle('errado', errado);
      li.classList.toggle('certo', !errado && !vazio);
      fb.textContent = errado ? tx(c.fb) : vazio && respostas[c.id] ? L('Escreva só o número, por exemplo 80.', 'Write just the number, e.g. 80.') : '';
      fb.classList.toggle('cls-fb-erro', errado);
    });
    if (r.ok) {
      verificar.disabled = true;
      linhas.forEach(l => { l.inp.readOnly = true; });
      ctx.log(L(`Métricas: ${def.campos.map(c => `${tx(c.rotulo)} ${respostas[c.id]}`).join('; ')}`, `Metrics: ${def.campos.map(c => `${tx(c.rotulo)} ${respostas[c.id]}`).join('; ')}`));
      ctx.concluir(tx(def.concluido));
      return;
    }
    if (r.vazios.length) {
      ctx.retorno('info', t('quase'), L(`Falta${r.vazios.length > 1 ? 'm' : ''} ${r.vazios.length} ${r.vazios.length > 1 ? 'números' : 'número'}.`, `${r.vazios.length} ${r.vazios.length > 1 ? 'numbers' : 'number'} still missing.`));
      return;
    }
    r.erros.forEach(id => ctx.erro(`${tx(def.campos.find(c => c.id === id).rotulo)}: ${respostas[id]}`));
    som('erro');
    ctx.retorno(r.erros.length <= 1 ? 'quase' : 'nao', r.erros.length <= 1 ? t('quase') : t('aindaNao'),
      L(`${def.campos.length - r.erros.length} de ${def.campos.length} números conferem. Veja a dica do campo marcado.`, `${def.campos.length - r.erros.length} of ${def.campos.length} numbers check out. See the hint on the highlighted field.`));
  } }, t('verificar'));
  ctx.palco.append(h('div', { class: 'evid' }, blocos),
    h('section', { class: 'met' }, h('h3', {}, tx(def.pergunta)), h('ol', { class: 'met-lista' }, linhas.map(l => l.li))),
    h('div', { class: 'acoes' }, verificar));
  ctx.pistas(def.pistas, () => {
    linhas.forEach(({ inp, c }) => { inp.value = String(c.certo).replace('.', ','); respostas[c.id] = inp.value; });
  });
  limpar(ctx.area);
}
