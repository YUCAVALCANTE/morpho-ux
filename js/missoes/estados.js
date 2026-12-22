// Tipo "estados": documentar os estados de cada componente (normal, foco, erro, desabilitado, carregando).
// Uma tabela de botões alternáveis (funciona por teclado); ao lado, a prévia mostra o componente
// no estado escolhido, para a pessoa ver o que está especificando.
import { t, tx, L } from '../i18n.js';
import { h, som, limpar, anunciar } from '../ui.js';
import { avaliarEstados } from '../logica.js';

// Desenho de cada componente em cada estado (só para a prévia; não é interativo).
function desenho(comp, estado) {
  const cls = `cp cp-${comp} cp-${estado}`;
  if (comp === 'botao') {
    const rot = estado === 'carregando' ? L('Enviando…', 'Sending…') : L('Inscrever-se', 'Sign up');
    return h('span', { class: cls }, estado === 'carregando' ? h('span', { class: 'cp-giro', 'aria-hidden': 'true' }) : null, rot);
  }
  if (comp === 'campo') {
    return h('span', { class: cls },
      h('span', { class: 'cp-rot' }, L('E-mail', 'Email')),
      h('span', { class: 'cp-input' }, estado === 'erro' ? 'ana@' : estado === 'desabilitado' ? '' : 'ana@exemplo.org'),
      estado === 'erro' ? h('span', { class: 'cp-msg' }, h('span', { 'aria-hidden': 'true' }, '✕ '), L('Falta o fim do endereço, por exemplo ana@exemplo.org.', 'The end of the address is missing, e.g. ana@example.org.')) : null,
      estado === 'desabilitado' ? h('span', { class: 'cp-msg cp-msg-neutra' }, L('Disponível depois de escolher a oficina.', 'Available after choosing a workshop.')) : null);
  }
  const textos = {
    normal: L('Inscrições abertas até sexta.', 'Sign-ups open until Friday.'),
    erro: L('Não foi possível salvar. Sua escolha continua aqui; tente de novo.', 'Couldn\'t save. Your choice is still here; try again.'),
    carregando: L('Salvando sua inscrição…', 'Saving your sign-up…'),
  };
  return h('span', { class: cls }, h('span', { class: 'cp-simb', 'aria-hidden': 'true' }, estado === 'erro' ? '!' : 'i'), textos[estado] || textos.normal);
}

export function etapa(ctx, def) {
  const marcados = Object.fromEntries(def.componentes.map(c => [c.id, new Set(def.inicial?.[c.id] || [])]));
  const nomeC = id => tx(def.componentes.find(c => c.id === id).nome);
  const nomeE = id => tx(def.estados.find(e => e.id === id).nome);
  let foco = { comp: def.componentes[0].id, estado: 'normal' };
  const previa = h('div', { class: 'cp-previa', 'aria-live': 'polite' });

  function desenharPrevia() {
    limpar(previa).append(
      h('p', { class: 'kicker' }, L('Prévia', 'Preview')),
      h('p', { class: 'cp-legenda' }, `${nomeC(foco.comp)} · ${nomeE(foco.estado)}`),
      h('div', { class: 'cp-palco' }, desenho(foco.comp, foco.estado)),
      h('p', { class: 'small' }, tx(def.estados.find(e => e.id === foco.estado).desc)));
  }

  const botoes = [];
  const tabela = h('table', { class: 'cp-tabela' },
    h('caption', { class: 'sr' }, L('Estados documentados por componente', 'Documented states per component')),
    h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, L('Componente', 'Component')), def.estados.map(e => h('th', { scope: 'col' }, tx(e.nome))))),
    h('tbody', {}, def.componentes.map(c => h('tr', { 'data-comp': c.id },
      h('th', { scope: 'row' }, tx(c.nome)),
      def.estados.map(e => {
        const b = h('button', { type: 'button', class: 'cp-cel', 'data-chave': `${c.id}:${e.id}`, 'aria-pressed': String(marcados[c.id].has(e.id)),
          'aria-label': L(`${tx(e.nome)} do ${tx(c.nome)}`, `${tx(c.nome)}: ${tx(e.nome)}`),
          onclick: () => {
            const on = !marcados[c.id].has(e.id);
            if (on) marcados[c.id].add(e.id); else marcados[c.id].delete(e.id);
            b.setAttribute('aria-pressed', String(on));
            b.closest('td').classList.remove('errado', 'falta');
            foco = { comp: c.id, estado: e.id };
            desenharPrevia();
            limpar(ctx.area);
            som('clique');
            ctx.log(L(`${tx(c.nome)}: ${tx(e.nome)} ${on ? 'documentado' : 'retirado'}`, `${tx(c.nome)}: ${tx(e.nome)} ${on ? 'documented' : 'removed'}`));
          } }, h('span', { class: 'cp-marca', 'aria-hidden': 'true' }));
        botoes.push(b);
        return h('td', {}, b);
      })))));

  const verificar = h('button', { class: 'btn', onclick: () => {
    const marc = Object.fromEntries(Object.entries(marcados).map(([k, v]) => [k, [...v]]));
    const r = avaliarEstados(def.componentes, marc);
    botoes.forEach(b => {
      const k = b.dataset.chave;
      b.closest('td').classList.toggle('errado', r.sobram.includes(k));
      b.closest('td').classList.toggle('falta', r.faltam.includes(k));
    });
    if (r.ok) {
      verificar.disabled = true;
      botoes.forEach(b => { b.disabled = true; });
      ctx.concluir(tx(def.concluido));
      return;
    }
    const chave = r.sobram[0] || r.faltam[0];
    const [comp, estado] = chave.split(':');
    const c = def.componentes.find(x => x.id === comp);
    const texto = tx(c.fbs?.[estado] || def.fbPadrao);
    foco = { comp, estado };
    desenharPrevia();
    ctx.erro(`${nomeC(comp)} · ${nomeE(estado)}`);
    anunciar(texto);
    const partes = [];
    if (r.faltam.length) partes.push(L(`Faltam ${r.faltam.length} ${r.faltam.length > 1 ? 'estados' : 'estado'}.`, `${r.faltam.length} ${r.faltam.length > 1 ? 'states are' : 'state is'} missing.`));
    if (r.sobram.length) partes.push(L(`${r.sobram.length} ${r.sobram.length > 1 ? 'estados não se aplicam' : 'estado não se aplica'}.`, `${r.sobram.length} ${r.sobram.length > 1 ? 'states don\'t apply' : 'state doesn\'t apply'}.`));
    ctx.retorno(r.faltam.length + r.sobram.length <= 1 ? 'quase' : 'nao', r.faltam.length + r.sobram.length <= 1 ? t('quase') : t('aindaNao'),
      `${partes.join(' ')} ${nomeC(comp)} · ${nomeE(estado)}: ${texto}`);
  } }, t('verificar'));

  desenharPrevia();
  ctx.palco.append(
    h('div', { class: 'cp-bancada' }, h('div', { class: 'controle cp-controle' }, h('h3', {}, L('Marque os estados que a documentação precisa mostrar', 'Mark the states the documentation needs to show')), h('div', { class: 'cp-rolar', tabindex: '0', role: 'region', 'aria-label': L('Tabela de estados (role para o lado se precisar)', 'States table (scroll sideways if needed)') }, tabela)), previa),
    h('div', { class: 'acoes' }, verificar));
  ctx.pistas(def.pistas, () => {
    for (const c of def.componentes) marcados[c.id] = new Set(Object.entries(c.estados).filter(([, r]) => r === 'exige').map(([e]) => e));
    botoes.forEach(b => { const [c, e] = b.dataset.chave.split(':'); b.setAttribute('aria-pressed', String(marcados[c].has(e))); });
  });
}
