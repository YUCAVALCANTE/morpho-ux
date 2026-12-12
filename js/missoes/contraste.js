// Tipo "contraste": escolher a cor do texto do painel até alcançar a razão mínima da WCAG.
// A razão é calculada de verdade (js/logica.js), não vem pronta do conteúdo.
import { t, tx, L, num } from '../i18n.js';
import { h, som, limpar } from '../ui.js';
import { MAQUETES } from '../maquetes.js';
import { contraste, razaoExibida } from '../logica.js';

export function etapa(ctx, def) {
  let cor = def.inicial;
  const caixaPainel = h('div', { class: 'painel-vivo' });
  const leitura = h('p', { class: 'razao', 'aria-live': 'polite' });
  function desenhar() {
    limpar(caixaPainel).append(MAQUETES.painel({ corTexto: cor }));
    const r = contraste(cor, def.fundo);
    const passa = r >= def.alvo;
    limpar(leitura).append(
      h('span', { class: 'razao-num' }, `${num(razaoExibida(r))}:1`),
      h('span', { class: `razao-selo ${passa ? 'passa' : 'falha'}` }, passa ? L('Passa em 4,5:1', 'Meets 4.5:1') : L('Abaixo de 4,5:1', 'Below 4.5:1')));
  }
  const grupo = h('div', { class: 'amostras', role: 'radiogroup', 'aria-label': L('Cor do texto das linhas', 'Row text colour') });
  const botoes = def.cores.map(c => {
    const r = razaoExibida(contraste(c.hex, def.fundo));
    const b = h('button', { type: 'button', class: 'amostra', role: 'radio', 'aria-checked': String(c.hex === cor), onclick: () => {
      cor = c.hex;
      botoes.forEach(x => x.setAttribute('aria-checked', String(x === b)));
      ctx.log(L(`Texto em ${tx(c.nome)} (${num(r)}:1)`, `Text in ${tx(c.nome)} (${num(r)}:1)`));
      som('clique');
      limpar(ctx.area);
      desenhar();
    } },
      h('span', { class: 'amostra-cor', style: { background: c.hex }, 'aria-hidden': 'true' }),
      h('span', { class: 'amostra-nome' }, tx(c.nome)),
      h('span', { class: 'amostra-hex' }, c.hex, ' · ', `${num(r)}:1`));
    return b;
  });
  // setas do teclado no grupo de rádio
  grupo.addEventListener('keydown', e => {
    const i = botoes.indexOf(document.activeElement);
    if (i < 0) return;
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const b = botoes[(i + d + botoes.length) % botoes.length];
    b.focus(); b.click();
  });
  grupo.append(...botoes);
  const verificar = h('button', { class: 'btn', onclick: () => {
    const r = contraste(cor, def.fundo);
    if (r >= def.alvo) {
      ctx.memoria.corTexto = cor;
      verificar.disabled = true;
      botoes.forEach(b => { b.disabled = true; });
      ctx.concluir(tx(def.concluido));
      return;
    }
    const nome = tx(def.cores.find(c => c.hex === cor)?.nome);
    ctx.erro(L(`Texto em ${nome}: ${num(razaoExibida(r))}:1`, `Text in ${nome}: ${num(razaoExibida(r))}:1`));
    ctx.retorno(r >= 3 ? 'quase' : 'nao', r >= 3 ? t('quase') : t('aindaNao'),
      r >= 3 ? L('Essa cor passaria para texto grande (3:1), mas o texto das linhas é normal. Precisa de 4,5:1.', 'This colour would pass for large text (3:1), but the row text is normal size. It needs 4.5:1.')
        : L('Ainda falta contraste: muita gente teria dificuldade para ler, especialmente no celular, sob o sol.', 'Still not enough contrast: many people would struggle to read it, especially on a phone in sunlight.'));
  } }, t('verificar'));
  desenhar();
  ctx.palco.append(caixaPainel,
    h('div', { class: 'controle' }, h('h3', {}, L('Cor do texto sobre fundo branco', 'Text colour on white background')), grupo, leitura),
    h('div', { class: 'acoes' }, verificar));
  ctx.pistas(def.pistas, () => { botoes[def.cores.findIndex(c => contraste(c.hex, def.fundo) >= def.alvo)]?.click(); });
}
