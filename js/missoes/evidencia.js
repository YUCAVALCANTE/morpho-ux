// Tipo "evidencia": registros simulados (tabela), relatos e/ou uma maquete, e uma escolha de diagnóstico.
import { t, tx, L } from '../i18n.js';
import { h, som, escolha, limpar, tabela, retorno } from '../ui.js';
import { MAQUETES } from '../maquetes.js';

export function etapa(ctx, def) {
  const blocos = [];
  if (def.tela) blocos.push(MAQUETES[def.tela]());
  if (def.tabela) {
    blocos.push(h('div', { class: 'evid-tabela' },
      tabela(def.tabela.cabecalho.map(tx), def.tabela.linhas.map(l => l.map(tx)), L('Registros dos testes (dados simulados)', 'Test records (simulated data)'))));
  }
  if (def.relatos?.length) {
    blocos.push(h('section', { class: 'relatos', 'aria-label': t('relatos') },
      h('h3', {}, t('relatos')),
      h('ul', {}, def.relatos.map(r => h('li', { class: `relato relato-${r.tela.toLowerCase()}` }, h('span', { class: 'relato-tela' }, t('relatosDe', { x: r.tela })), h('q', {}, tx(r.texto).replace(/^"|"$/g, '')))))));
  }
  let tentativas = 0;
  const esc = escolha({
    opcoes: def.opcoes, rotulo: tx(def.pergunta),
    aoResponder: (op, i, area) => {
      limpar(area);
      tentativas++;
      if (op.ok) {
        ctx.log(L(`Diagnóstico escolhido na ${tentativas}ª tentativa`, `Diagnosis chosen on attempt ${tentativas}`));
        ctx.concluir(`${tx(op.fb)} ${tx(def.concluido)}`);
        return true;
      }
      ctx.erro(tx(op.texto));
      area.append(retorno(op.parcial ? 'quase' : 'nao', op.parcial ? t('quase') : t('aindaNao'), tx(op.fb)));
      if (!op.parcial) som('erro');
      return false;
    },
  });
  ctx.palco.append(h('div', { class: 'evid' }, blocos), h('section', { class: 'evid-pergunta' }, h('h3', {}, tx(def.pergunta)), esc.el));
  ctx.pistas(def.pistas, () => {
    const i = def.opcoes.findIndex(o => o.ok);
    const b = esc.el.querySelectorAll('.opcao')[i];
    b?.click();
    b?.focus();
  });
}
