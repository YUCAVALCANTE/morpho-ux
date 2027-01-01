// Morpho.ux: o motor de uma missão. Monta a tela (bancada + lateral), conduz as etapas,
// as pistas em três níveis, a transferência, o portfólio e o resultado.
// Cada tipo de missão (js/missoes/*.js) só cuida da interação da sua bancada.
import { oiDaTela } from './espera.js';
import { t, tx } from './i18n.js';
import { h, ic, fala, retorno, escolha, anunciar, som, limpar } from './ui.js';
import * as E from './estado.js';
import { vozDoBicho } from './voz.js';
import { TIPOS } from './missoes/index.js';
import { reverTermos, termosDaEtapa } from './missoes/conceitos.js';
import { salaDoModulo, janelaSala, pousar, reagir } from './atelier.js';

export function telaMissao(raiz, def, { personagens, biblioteca, proxima, aoSair, apenasTransferencia = false }) {
    const passos = [];
  if (!apenasTransferencia) {
    passos.push({ fase: 'abertura' });
    def.etapas.forEach(e => passos.push({ fase: 'etapa', def: e }));
  }
  passos.push({ fase: 'transf', def: def.transferencia });
  passos.push({ fase: 'portfolio' });
  passos.push({ fase: 'resultado' });

  const memoria = {}; // estado compartilhado entre etapas da mesma missão nesta visita
  let atual = 0;
  let pistaMax = 0;
  let demo = false;
  let xpVisita = 0;

  // ---------- estrutura da tela ----------
  const progresso = h('ol', { class: 'trilha', 'aria-label': t('etapa', { a: '', b: '' }).trim() });
  const contagem = passos.filter(p => p.fase === 'etapa' || p.fase === 'transf');
  contagem.forEach((p, i) => progresso.append(h('li', { 'data-i': i }, h('span', { class: 'sr' }, p.fase === 'transf' ? t('transferencia') : tx(p.def.titulo)))));

  // A missão acontece numa sala do Atelier: a janela dela aparece no topo, como a porta por onde se entrou.
  const sala = salaDoModulo(def.modulo);
  const topo = h('header', { class: 'missao-topo' },
    h('button', { class: 'btn fantasma mini', onclick: aoSair }, ic('voltar'), t('voltarEstudio')),
    h('div', { class: 'missao-titulo' },
      sala ? janelaSala(sala, 'mini') : null,
      h('p', { class: 'kicker' }, `${t('modulo')} ${String(def.modulo).padStart(2, '0')}${sala ? ` · ${tx(sala.nome)}` : ''}`),
      h('h1', { id: 'titulo-missao', tabindex: '-1' }, tx(def.titulo))),
    progresso);

  const bancada = h('section', { class: 'bancada', 'aria-labelledby': 'titulo-etapa' });
  const caixaPistas = h('div', { class: 'pistas' });
  const listaRegistro = h('ol', { class: 'registro-lista', tabindex: '0', 'aria-label': t('registro') }, h('li', { class: 'vazio' }, t('registroVazio')));
  const lateral = h('aside', { class: 'lateral', 'aria-label': t('pergunta') },
    h('section', { class: 'cartao-lateral pergunta' }, h('h2', {}, t('pergunta')), h('p', {}, tx(def.pergunta))),
    h('section', { class: 'cartao-lateral' }, h('h2', {}, ic('luz'), t('pistas')), caixaPistas),
    h('section', { class: 'cartao-lateral' }, h('h2', {}, t('registro')), listaRegistro));

  // Barra de ferramentas de designer ao lado da folha: só desenho (as ações estão na própria etapa).
  const ferramentas = h('div', { class: 'ferramentas', 'aria-hidden': 'true' },
    ['M5 3l14 9-6 1.5L9.5 20z', 'M4 4h16v16H4z M4 9h16', 'M6 5h12 M12 5v14', 'M4 20l4-1 11-11-3-3L5 16z', 'M4 5h16v11H9l-5 4z', 'M12 3a9 9 0 1 0 9 9c0-1.5-1.2-2-2.4-2H16a2 2 0 0 1-1.6-3.2c.6-.8.2-2.2-.8-2.6A9 9 0 0 0 12 3z']
      .map(d => h('span', { html: `<svg viewBox="0 0 24 24" class="ic"><path d="${d}"/></svg>` })));
  limpar(raiz).append(h('div', { class: 'missao' }, topo, h('div', { class: 'missao-corpo prancheta' }, ferramentas, h('div', { class: 'folha-presa' }, bancada), lateral)));

  function atualizarXp() {
    const el = document.querySelector('.topo .xp');
    if (el) el.textContent = `${E.estado().xp} ${t('xp')}`;
  }

  function log(texto) {
    const vazio = listaRegistro.querySelector('.vazio');
    if (vazio) vazio.remove();
    listaRegistro.append(h('li', {}, texto));
    while (listaRegistro.children.length > 30) listaRegistro.firstChild.remove();
    listaRegistro.scrollTop = listaRegistro.scrollHeight;
  }

  function marcarTrilha() {
    const idx = contagem.indexOf(passos[atual]);
    [...progresso.children].forEach((li, i) => {
      li.className = i < idx || (idx < 0 && atual > 0 && passos[atual].fase !== 'abertura') ? 'feito' : i === idx ? 'atual' : '';
      if (i === idx) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
  }

  // ---------- pistas em três níveis ----------
  function montarPistas(pistas, aoDemonstrar) {
    limpar(caixaPistas);
    pistaMax = 0; demo = false;
    if (!pistas?.length) { caixaPistas.append(h('p', { class: 'small' }, t('pistasVazio'))); return; }
    const nomes = [t('pista1'), t('pista2'), t('pista3')];
    const lista = h('ol', { class: 'pistas-lista' });
    const botao = h('button', { class: 'btn alt mini' });
    function render() {
      if (pistaMax >= pistas.length) { botao.remove(); return; }
      botao.textContent = '';
      botao.append(ic('luz'), `${t('verPista', { n: pistaMax + 1 })} · ${nomes[pistaMax]}`);
    }
    botao.onclick = () => {
      if (pistaMax === 2) {
        // a demonstração pede confirmação
        const aviso = h('div', { class: 'aviso-demo', role: 'alertdialog', 'aria-label': nomes[2] },
          h('p', {}, t('pistaAviso')),
          h('div', { class: 'acoes' },
            h('button', { class: 'btn mini', onclick: () => { aviso.remove(); revelar(); } }, t('usarDemo')),
            h('button', { class: 'btn alt mini', onclick: () => { aviso.remove(); botao.hidden = false; botao.focus(); } }, t('cancelar'))));
        botao.hidden = true;
        caixaPistas.append(aviso);
        aviso.querySelector('button').focus();
        return;
      }
      revelar();
    };
    function revelar() {
      const n = pistaMax;
      pistaMax++;
      lista.append(h('li', {}, h('strong', {}, nomes[n]), h('p', {}, tx(pistas[n]))));
      log(`${t('pistas')}: ${nomes[n]}`);
      anunciar(tx(pistas[n]));
      if (n === 2) { demo = true; aoDemonstrar?.(); }
      botao.hidden = false;
      render();
    }
    caixaPistas.append(lista, botao);
    render();
  }

  // ---------- contexto entregue a cada tipo de missão ----------
  function ctxPara(passo) {
    const idEtapa = passo.fase === 'transf' ? 'transferencia' : passo.def.id;
    const area = h('div', { class: 'area-retorno', 'aria-live': 'polite' });
    const ctx = {
      def, personagens, memoria, log, anunciar, som,
      area,
      transf: passo.fase === 'transf',
      pistas: (p, aoDemonstrar) => montarPistas(p, aoDemonstrar),
      previsao: texto => E.registrarPrevisao(def.id, texto),
      erro: texto => E.registrarErro(def.id, idEtapa, texto),
      retorno: (tipoR, titulo, texto) => { limpar(area).append(retorno(tipoR, titulo, texto)); if (tipoR === 'nao') som('erro'); },
      concluir: (texto) => {
        const xp = E.registrarEtapa(def.id, idEtapa, { pistaMax, demo, transf: passo.fase === 'transf' });
        xpVisita += xp;
        atualizarXp();
        som('ok');
        const ultimo = passos[atual + 1]?.fase === 'portfolio';
        const prox = h('button', { class: 'btn', onclick: avancar }, ultimo ? t('irPortfolio') : passos[atual + 1]?.fase === 'transf' ? t('comecarTransf') : t('proximaEtapa'), ic('seta'));
        limpar(area).append(retorno('ok', t('certo'), texto), h('div', { class: 'acoes' }, prox));
        log(`✓ ${passo.fase === 'transf' ? t('transferencia') : tx(passo.def.titulo)}`);
        anunciar(`${t('certo')} ${texto || ''}`);
        prox.focus({ preventScroll: true });
        area.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      },
    };
    return ctx;
  }

  function cabecalhoEtapa(titulo, instrucao, rotulo, modo) {
    return h('div', { class: 'etapa-cab' },
      rotulo || modo ? h('p', { class: 'kicker' }, rotulo || '', modo ? h('span', { class: `modo modo-${modo}`, title: t('modosTx')[modo] }, t('modos')[modo], h('span', { class: 'sr' }, ` · ${t('modosTx')[modo]}`)) : null) : null,
      h('h2', { id: 'titulo-etapa', tabindex: '-1' }, titulo),
      instrucao ? h('p', { class: 'instrucao' }, instrucao) : null);
  }

  // ---------- fases ----------
  function mostrar() {
    const passo = passos[atual];
    limpar(bancada);
    marcarTrilha();
    requestAnimationFrame(() => pousar(bancada.querySelector('#titulo-etapa') || bancada));
    if (passo.fase === 'abertura') return faseAbertura();
    if (passo.fase === 'etapa' || passo.fase === 'transf') return faseEtapa(passo);
    if (passo.fase === 'portfolio') return fasePortfolio();
    setTimeout(() => reagir('fim'), 900);
    return faseResultado();
  }

  function avancar() {
    atual++;
    const f = passos[atual]?.fase;
    if (!apenasTransferencia && (f === 'etapa' || f === 'transf' || f === 'portfolio')) E.salvarRetomada(def.id, atual, memoria);
    mostrar();
    const alvo = bancada.querySelector('#titulo-etapa');
    alvo?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function faseAbertura() {
    montarPistas(null);
    bancada.append(cabecalhoEtapa(tx(def.titulo), tx(def.resumo), def.simulado ? t('simulado') : null));
    const ret = !apenasTransferencia && E.retomada(def.id);
    if (ret && ret.passo > 0 && ret.passo < passos.length - 1) {
      const p = passos[ret.passo];
      const nome = p.fase === 'portfolio' ? t('portfolio') : p.fase === 'transf' ? t('transferencia') : tx(p.def.titulo);
      const n = contagem.indexOf(p) + 1;
      const onde = n > 0 ? t('retomarOnde', { x: nome, a: n, b: contagem.length }) : t('retomarOndeSimples', { x: nome });
      const seguir = h('button', { class: 'btn', onclick: () => {
        Object.assign(memoria, ret.memoria || {});
        atual = ret.passo - 1;
        avancar();
      } }, t('retomar'), ic('seta'));
      const recomecar = h('button', { class: 'btn alt', onclick: () => { E.limparRetomada(def.id); limpar(bancada); faseAbertura(); } }, t('recomecar'));
      bancada.append(h('div', { class: 'retomada' }, fala('morpho', onde, personagens)),
        h('p', { class: 'small' }, t('retomarNota')),
        h('div', { class: 'acoes' }, seguir, recomecar));
      setTimeout(() => seguir.focus({ preventScroll: true }), 0);
      return;
    }
    const falas = h('div', { class: 'dialogo' });
    let i = 0;
    const btn = h('button', { class: 'btn' }, t('continuarBtn'), ic('seta'));
    function proximaFala() {
      if (i < def.abertura.length) {
        const f = def.abertura[i++];
        falas.append(fala(f.quem, f.texto, personagens));
        anunciar(tx(f.texto));
      }
      if (i >= def.abertura.length) {
        btn.onclick = avancar;
      }
    }
    btn.onclick = proximaFala;
    proximaFala();
    bancada.append(falas, h('div', { class: 'acoes' }, btn));
  }

  function faseEtapa(passo) {
    const ehTransf = passo.fase === 'transf';
    const ctx = ctxPara(passo);
    const n = contagem.indexOf(passo) + 1;
    const rotulo = ehTransf ? t('transferencia') : t('etapa', { a: n, b: contagem.length });
    bancada.append(cabecalhoEtapa(tx(passo.def.titulo), tx(passo.def.instrucao), rotulo, passo.def.modo));
    if (passo.def.fala) { const cab = bancada.querySelector('.etapa-cab'); cab.insertBefore(fala(passo.def.fala.quem, passo.def.fala.texto, personagens), cab.querySelector('.instrucao')); }
    const palco = h('div', { class: 'palco' });
    bancada.append(palco, ctx.area);
    ctx.palco = palco;
    if (passo.def.tipo !== 'conceitos') {
      const novos = ehTransf ? null : termosDaEtapa(ctx, def, passo.def.id);
      const rever = reverTermos(ctx);
      const cab = bancada.querySelector('.etapa-cab');
      if (novos) cab.append(...novos);
      if (rever) cab.append(rever);
    }
    montarPistas(passo.def.pistas);
    const tipo = TIPOS[passo.def.tipo || def.tipo];
    if (!tipo) throw new Error(`tipo de etapa desconhecido: ${passo.def.tipo}`);
    tipo.etapa(ctx, passo.def);
  }

  function fasePortfolio() {
    montarPistas(null);
    const c = def.portfolio;
    const m = E.missao(def.id);
    bancada.append(cabecalhoEtapa(t('portfolioMissao'), t('portfolioIntro'), null, 'portfolio'));
    if (m.previsoes.length) {
      bancada.append(h('section', { class: 'nota-portfolio' }, h('h3', {}, t('seusPalpites')), h('ul', {}, m.previsoes.slice(-4).map(p => h('li', {}, p)))));
    }
    let primeira = true;
    const esc = escolha({
      opcoes: c.opcoes, rotulo: tx(c.pergunta),
      aoResponder: (op, i, area) => {
        limpar(area);
        if (op.ok) {
          xpVisita += E.registrarPortfolio(def.id, { escolha: i, ok: true, primeira });
          atualizarXp();
          area.append(retorno('ok', t('certo'), tx(op.fb)));
          som('ok');
          fim.hidden = false;
          fim.querySelector('button').focus();
          return true;
        }
        primeira = false;
        E.registrarErro(def.id, 'portfolio', tx(op.texto));
        area.append(retorno('nao', t('aindaNao'), tx(op.fb)));
        som('erro');
        return false;
      },
    });
    const notas = h('textarea', { id: 'notas-missao', rows: 3, placeholder: t('notasPh') }, E.estado().notas[def.id] || '');
    notas.addEventListener('input', () => E.salvarNota(def.id, notas.value));
    const fim = h('div', { class: 'acoes', hidden: true }, h('button', { class: 'btn', onclick: () => { E.concluirMissao(def.id); E.limparRetomada(def.id); som('fim'); avancar(); } }, t('concluirMissao'), ic('ok')));
    bancada.append(
      h('section', { class: 'nota-portfolio' }, h('h3', {}, tx(c.pergunta)), esc.el),
      h('section', { class: 'nota-portfolio limites' }, h('h3', {}, t('limites')), h('p', {}, tx(c.limites))),
      h('section', { class: 'nota-portfolio' }, h('label', { for: 'notas-missao' }, h('h3', {}, t('suasNotas'))), notas),
      fim);
  }

  function faseResultado() {
    setTimeout(() => { if (bancada.isConnected && bancada.querySelector('.resultado')) vozDoBicho(); }, 1600); // depois da música, a Morpho comemora
    montarPistas(null);
    const n = E.nivel(def.id, def);
    const m = E.missao(def.id);
    const conceitos = def.conceitos.map(id => biblioteca.find(c => c.id === id)).filter(Boolean);
    const erro = m.erros.find(e => e.etapa !== 'portfolio') || m.erros[0];
    const usouDemo = Object.values(m.etapas).some(e => e.demo) || m.transf?.demo;
    const niveis = t('niveis'), niveisTx = t('niveisTx');
    const medidor = h('div', { class: 'medidor', role: 'img', 'aria-label': `${t('nivel', { n })}: ${niveis[n]}` },
      [1, 2, 3].map(k => h('span', { class: k <= n ? 'on' : '' }, niveis[k])));
    bancada.append(
      cabecalhoEtapa(t('resultado'), null, tx(def.titulo)),
      fala(def.fecho.quem, def.fecho.texto, personagens),
      h('section', { class: 'resultado' },
        h('div', { class: 'res-nivel' }, h('p', { class: 'kicker' }, t('nivel', { n })), h('p', { class: 'nivel-nome' }, niveis[n]), h('p', {}, niveisTx[n]), medidor),
        h('div', { class: 'res-xp' }, h('p', { class: 'xp-grande' }, t('xpGanho', { n: xpVisita })), h('p', { class: 'small' }, t('xpNota')))),
      h('section', { class: 'nota-portfolio' }, h('h3', {}, t('aprendido')),
        h('ul', { class: 'conceitos-res' }, conceitos.map(c => h('li', {}, h('a', { href: `#/biblioteca/${c.id}` }, tx(c.nome)))))),
      h('section', { class: 'nota-portfolio' }, h('h3', {}, t('erroRelevante')), h('p', {}, erro ? `“${erro.texto}”` : t('semErro'))),
      h('section', { class: 'nota-portfolio' }, h('h3', {}, t('revisao')), h('p', {}, usouDemo ? t('revisaoDemo') : t('revisaoOk'))),
      h('div', { class: 'acoes' },
        proxima ? h('a', { class: 'btn', href: `#/missao/${proxima.id}` }, t('proxima', { m: tx(proxima.titulo) }), ic('seta')) : null,
        h('a', { class: 'btn alt', href: `#/missao/${def.id}/transferencia` }, t('refazerTransf')),
        h('button', { class: 'btn fantasma', onclick: aoSair }, t('voltarEstudio'))));
  }

  mostrar();
  raiz.querySelector('#titulo-missao')?.focus({ preventScroll: true });
  oiDaTela(raiz.querySelector('.missao'), () => [document.querySelector('.morpho-voo'), ...raiz.querySelectorAll('.fala .retrato')], () => reagir('ok'));
}
