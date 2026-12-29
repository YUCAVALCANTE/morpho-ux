// Tipo "telas": mostra maquetes de interface lado a lado.
// acao "prever": o jogador registra um palpite (não há palpite errado).
// acao "marcar": o jogador marca as partes de uma tela que atrapalham a tarefa.
import { t, tx, L } from '../i18n.js';
import { h, som, escolha, limpar } from '../ui.js';
import { MAQUETES } from '../maquetes.js';
import { avaliarMarcacao } from '../logica.js';

export function etapa(ctx, def) {
  if (def.acao === 'marcar') return marcar(ctx, def);
  return prever(ctx, def);
}

function prever(ctx, def) {
  const lado = h('div', { class: 'telas-lado' }, def.telas.map(id => MAQUETES[id]()));
  const esc = escolha({
    fixa: true, // tela A e tela B, na mesma ordem das figuras
    opcoes: def.opcoes.map(o => ({ ...o, ok: true })),
    rotulo: L('Seu palpite', 'Your guess'),
    botao: L('Registrar palpite', 'Save guess'),
    aoResponder: (op, i, area) => {
      limpar(area);
      ctx.previsao(tx(op.previsao));
      ctx.log(tx(op.previsao));
      ctx.concluir(tx(def.concluido));
      return true;
    },
  });
  ctx.palco.append(lado, h('div', { class: 'palpite' }, h('h3', {}, L('Seu palpite', 'Your guess')), esc.el));
  ctx.pistas(def.pistas);
}

function marcar(ctx, def) {
  const marcadas = new Set();
  const nomes = Object.fromEntries(def.zonas.map(z => [z.id, tx(z.nome)]));
  const contador = h('p', { class: 'small contador', 'aria-live': 'polite' });
  const atualizar = () => { contador.textContent = L(`${marcadas.size} ${marcadas.size === 1 ? 'parte marcada' : 'partes marcadas'}`, `${marcadas.size} ${marcadas.size === 1 ? 'part' : 'parts'} marked`); };
  let tela;
  function desenhar() {
    const nova = MAQUETES[def.tela]({ marcar: true, marcadas, nomes, aoAlternar: id => {
      if (marcadas.has(id)) marcadas.delete(id); else marcadas.add(id);
      som('clique');
      atualizar();
      limpar(ctx.area);
    } });
    if (tela) tela.replaceWith(nova); else lado.append(nova);
    tela = nova;
  }
  const lado = h('div', { class: 'telas-lado marcar' });
  const legenda = h('div', { class: 'marcar-ajuda' },
    h('p', {}, L('Toque ou use Tab e Enter nas partes da tela para marcar ou desmarcar. Cada parte marcada ganha um selo.', 'Tap, or use Tab and Enter on parts of the screen to mark or unmark them. Each marked part gets a badge.')),
    contador);
  const verificar = h('button', { class: 'btn', onclick: () => {
    const r = avaliarMarcacao(def.zonas, [...marcadas], def.minimo);
    const lista = h('ul', { class: 'marcar-fb' });
    def.zonas.filter(z => marcadas.has(z.id)).forEach(z => lista.append(h('li', { class: z.problema ? 'real' : 'gosto' },
      h('strong', {}, tx(z.nome)), z.natureza ? h('span', { class: `etiqueta etiqueta-${z.natureza}` }, z.natureza === 'regra' ? L('Regra verificável', 'Checkable rule') : L('Julgamento de contexto', 'Contextual judgement')) : null, ' ', tx(z.fb))));
    if (r.ok) {
      verificar.disabled = true;
      tela.querySelectorAll('.zona').forEach(b => { b.disabled = true; });
      ctx.log(L(`Problemas encontrados: ${r.achados.length} de ${r.total}`, `Problems found: ${r.achados.length} of ${r.total}`));
      ctx.concluir(tx(def.concluido));
      ctx.area.insertBefore(lista, ctx.area.querySelector('.acoes'));
      return;
    }
    r.falsos.forEach(id => ctx.erro(L(`Marcou como problema: ${nomes[id]}`, `Marked as a problem: ${nomes[id]}`)));
    const partes = [];
    if (r.falsos.length) partes.push(L(`${r.falsos.length} ${r.falsos.length > 1 ? 'marcações são questões' : 'marcação é questão'} de gosto, não de uso.`, `${r.falsos.length} ${r.falsos.length > 1 ? 'marks are matters' : 'mark is a matter'} of taste, not usability.`));
    if (r.faltam) partes.push(L(`${r.faltam > 1 ? 'Faltam' : 'Falta'} ${r.faltam} ${r.faltam > 1 ? 'problemas' : 'problema'} para chegar a ${r.meta}.`, `${r.faltam} more ${r.faltam > 1 ? 'problems' : 'problem'} to reach ${r.meta}.`));
    ctx.log(L(`Tentativa: ${r.achados.length} problemas reais, ${r.falsos.length} de gosto`, `Attempt: ${r.achados.length} real problems, ${r.falsos.length} of taste`));
    ctx.retorno(r.falsos.length ? 'nao' : 'quase', r.falsos.length ? t('aindaNao') : t('quase'), partes.join(' '));
    ctx.area.append(lista);
  } }, t('verificar'));
  desenhar();
  atualizar();
  ctx.palco.append(lado, legenda, h('div', { class: 'acoes' }, verificar));
  ctx.pistas(def.pistas, () => {
    marcadas.clear();
    def.zonas.filter(z => z.problema).forEach(z => marcadas.add(z.id));
    desenhar();
    atualizar();
  });
}
