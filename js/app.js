// Morpho.ux: entrada do jogo. Carrega o conteúdo, aplica os ajustes e troca de tela pelo endereço (#/...).
import './cuidados.js';
import { t, tx, setLang, getLang, langInicial, L } from './i18n.js';
import { h, ic, anunciar, limpar, fala, cliqueSeparado } from './ui.js';
import * as E from './estado.js';
import { telaMissao } from './motor.js';
import * as Conta from './conta.js';
import { vozDoBicho, ligarVoz } from './voz.js';
import { telaCertificado, situacaoCurso } from './certificado.js';
import { predio, pousar, faixaSala, salaDoModulo, janelaSala } from './atelier.js';

const C = { modulos: [], atos: [], ordem: [], missoes: {}, personagens: {}, biblioteca: [] };
const app = document.getElementById('app');
const REPO = 'https://github.com/YUCAVALCANTE/morpho-ux';

async function json(caminho) {
  const r = await fetch(caminho, { cache: 'no-cache' });
  if (!r.ok) throw new Error(caminho);
  return r.json();
}

async function carregarConteudo() {
  const [m, p, b] = await Promise.all([json('conteudo/modulos.json'), json('conteudo/personagens.json'), json('conteudo/biblioteca.json')]);
  C.modulos = m.modulos; C.atos = m.atos; C.ordem = m.ordemSugerida;
  C.personagens = p; C.biblioteca = b.conceitos;
  const ids = [...new Set(m.modulos.flatMap(w => w.missoes))];
  const lista = await Promise.all(ids.map(id => json(`conteudo/missoes/${id}.json`)));
  lista.forEach(d => { C.missoes[d.id] = d; });
}

const dois = n => String(n).padStart(2, '0');

// ---------- ajustes visuais ----------
// clicar no bicho, em qualquer tela, faz ele falar
document.addEventListener('click', e => { if (e.target.closest?.('.morpho-voo, .fala-morpho .retrato')) vozDoBicho(); });
function aplicarAjustes() {
  const a = E.estado().ajustes;
  ligarVoz(a.somBicho ?? a.som); // quem já jogava sem som continua sem som
  const r = document.documentElement;
  r.classList.toggle('texto-maior', a.texto === 'maior');
  r.classList.toggle('texto-grande', a.texto === 'grande');
  r.classList.toggle('contraste', !!a.contraste);
  r.classList.toggle('calmo', !!a.movimento);
}

// ---------- topo e rodapé ----------
function topo(ativa) {
  const st = E.estado();
  const link = (rota, nome, icone) => h('a', { href: `#/${rota}`, class: 'nav-link', 'aria-current': ativa === rota ? 'page' : null }, ic(icone), h('span', {}, nome));
  return h('header', { class: 'topo' },
    h('div', { class: 'topo-in' },
      h('a', { class: 'voltar-cf', href: '/code-fauna/', 'aria-label': t('voltarCF') }, h('span', { 'aria-hidden': 'true' }, '<'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
      h('a', { class: 'marca', href: '#/estudio', 'aria-label': 'Morpho.ux' },
        h('img', { src: 'img/icone.svg', alt: '', width: 36, height: 36 }),
        h('span', {}, 'Morpho', h('b', {}, '.ux'))),
      h('nav', { 'aria-label': t('principal') }, link('estudio', t('estudio'), 'estudio'), link('portfolio', t('portfolio'), 'portfolio'), link('biblioteca', t('biblioteca'), 'biblioteca')),
      h('span', { class: 'xp', title: t('xpNota') }, `${st.xp} ${t('xp')}`),
      h('div', { class: 'idioma', role: 'group', 'aria-label': t('idioma') },
        ['pt', 'en'].map(l => h('button', { 'aria-pressed': String(getLang() === l), lang: l === 'pt' ? 'pt-BR' : 'en', onclick: () => trocarLang(l) }, l.toUpperCase()))),
      Conta.botaoConta(),
      h('button', { class: 'icbtn', 'aria-label': t('ajustes'), onclick: abrirAjustes }, ic('ajustes'))));
}

function trocarLang(l) {
  E.estado().lang = l;
  E.salvar();
  setLang(l);
  rotear();
}

function rodape() {
  return h('footer', { class: 'rodape' },
    h('p', {}, h('a', { href: '#/sobre' }, t('sobre')), ' · ', h('a', { href: REPO }, t('codigo')), ' · ', h('a', { href: '/code-fauna/' }, t('colecao'))),
    h('p', { class: 'small' }, h('a', { href: '/code-fauna/privacidade/' + (getLang() === 'en' ? '#en' : '') }, L('Privacidade', 'Privacy')), ' · ', h('a', { href: '/code-fauna/termos/' + (getLang() === 'en' ? '#en' : '') }, L('Termos de uso', 'Terms of use'))),
    h('p', { class: 'small' }, 'Code Fauna Studio Experiences · Different worlds. Different languages. One journey.'));
}

function pagina(ativa, ...conteudo) {
  limpar(app).append(topo(ativa), h('main', { id: 'conteudo', tabindex: '-1' }, ...conteudo), rodape());
  // A Morpho pousa na faixa ilustrada da sala (o estúdio e a missão escolhem outro lugar).
  requestAnimationFrame(() => pousar(app.querySelector('.faixa-sala')));
}

// ---------- telas ----------
function telaAbertura() {
  const entrar = () => { E.estado().viuAbertura = true; E.salvar(); };
  limpar(app).append(h('main', { id: 'conteudo', class: 'abertura', tabindex: '-1' },
    h('div', { class: 'abertura-texto' },
      h('a', { class: 'voltar-cf abertura-voltar', href: '/code-fauna/', 'aria-label': t('voltarCF') }, h('span', { 'aria-hidden': 'true' }, '<'), h('span', { class: 'vt', 'aria-hidden': 'true' }, ' Code Fauna')),
      h('div', { class: 'idioma claro', role: 'group', 'aria-label': t('idioma') },
        ['pt', 'en'].map(l => h('button', { 'aria-pressed': String(getLang() === l), onclick: () => trocarLang(l) }, l === 'pt' ? 'Português' : 'English'))),
      h('p', { class: 'kicker' }, t('welKicker')),
      h('h1', {}, 'Morpho', h('span', {}, '.ux')),
      h('p', { class: 'slogan', lang: 'en' }, t('welSlogan')),
      h('p', { class: 'lead' }, t('welTitulo')),
      h('p', {}, t('welTexto')),
      h('div', { class: 'acoes esq' },
        h('a', { class: 'btn grande', href: `#/missao/${C.ordem[0]}`, onclick: entrar }, t('welComecar'), ic('seta')),
        h('a', { class: 'btn alt grande', href: '#/estudio', onclick: entrar }, t('welEstudio'))),
      h('p', { class: 'small' }, t('welSemConta')),
      h('p', { class: 'small aviso' }, ic('info'), t('welAviso'))),
    h('div', { class: 'abertura-arte reservado', role: 'img', 'aria-label': t('welArte') },
      h('span', { class: 'reservado-txt', 'aria-hidden': 'true' }, t('welArte')))));
}

function proximaMissao() {
  return C.ordem.map(id => C.missoes[id]).find(m => !E.estado().missoes[m.id]?.concluida);
}

function telaEstudio(sala) {
  const st = E.estado();
  const prox = proximaMissao();
  const jogaveis = C.ordem.map(id => C.missoes[id]).filter(Boolean);
  const feitas = jogaveis.filter(m => st.missoes[m.id]?.concluida);
  const destaque = prox
    ? h('a', { class: 'btn grande', href: `#/missao/${prox.id}` }, t('continuar', { m: tx(prox.titulo) }), ic('seta'))
    : h('div', {}, h('p', { class: 'tudo-feito' }, t('tudoFeito')), h('a', { class: 'btn grande', href: '#/certificado' }, t('meuCertificado'), ic('seta')));
  // A mesa do designer: o brief da Morpho num post-it e o progresso como amostras de cor.
  const amostras = h('div', { class: 'paleta' },
    h('p', { class: 'paleta-rot' }, t('swatchTx', { a: feitas.length, b: jogaveis.length })),
    h('ol', { class: 'paleta-lista' }, jogaveis.map((m, i) => {
      const final = i > 0 && jogaveis[i - 1].modulo === m.modulo; // o projeto final divide o módulo 12
      const ok = !!st.missoes[m.id]?.concluida;
      return h('li', { class: `paleta-chip${ok ? ' cheia' : ''}` },
        h('span', { class: 'paleta-cor', 'aria-hidden': 'true' }),
        h('span', { class: 'paleta-nome' }, final ? L('Final', 'Final') : dois(m.modulo), h('span', { class: 'sr' }, ` · ${tx(m.titulo)}${ok ? ` (${t('concluida')})` : ''}`)));
    })));
  pagina('estudio',
    h('section', { class: 'fachada', 'aria-labelledby': 'estudio-t' },
      h('h1', { class: 'sr', id: 'estudio-t', tabindex: '-1' }, t('estudioTitulo')),
      h('div', { class: 'fachada-in' }, predio(C, st, prox, cartaoModulo, sala))),
    h('div', { class: 'atelier largura' },
      h('div', { class: 'mesa', 'aria-label': t('mesaTitulo'), role: 'group' },
        h('div', { class: 'mesa-brief' },
          h('div', { class: 'postit' }, fala('morpho', prox
            ? { pt: `Tem um brief esperando por você: "${prox.titulo.pt}". Antes de decidir, o que você precisaria saber?`, en: `There's a brief waiting for you: "${prox.titulo.en}". Before deciding, what would you need to know?` }
            : { pt: 'Você concluiu os briefs do protótipo. Os próximos módulos estão em construção.', en: 'You have completed the prototype briefs. The next modules are under construction.' }, C.personagens)),
          destaque),
        h('div', { class: 'mesa-lado' }, amostras, h('p', { class: 'mesa-tx' }, t('salasIntro')))),
      h('p', { class: 'atelier-sobre' }, t('estudioIntro'))));
  requestAnimationFrame(() => {
    const vista = app.querySelector('.interior:not([hidden]) .interior-vista');
    pousar(vista || [app.querySelector('.predio-sala.tem-aqui'), app.querySelector('.mesa .postit')].find(el => el && el.getClientRects().length), { dentro: !!vista });
  });
}

function cartaoModulo(w, st) {
  const m = w.missoes.map(id => C.missoes[id]).find(Boolean);
  const jogavel = !!m;
  const niv = m ? E.nivel(m.id, m) : 0;
  const concl = m && st.missoes[m.id]?.concluida;
  const estadoTxt = concl ? t('concluida') : jogavel ? t('jogavel') : t('planejado');
  return h('li', { class: `modulo ${jogavel ? 'jogavel' : 'planejado'} ${concl ? 'concluido' : ''}` },
    h('a', { href: jogavel ? `#/missao/${m.id}` : `#/modulo/${w.n}`, class: 'modulo-link' },
      h('span', { class: 'mod-num', 'aria-hidden': 'true' }, dois(w.n)),
      h('span', { class: 'mod-corpo' },
        h('span', { class: 'mod-nome', lang: 'en' }, h('span', { class: 'sr' }, `${t('modulo')} ${w.n}: `), w.nome),
        h('span', { class: `mod-ato ato-${w.ato}` }, tx(C.atos.find(a => a.id === w.ato)?.nome || '')),
        h('span', { class: 'mod-comp' }, tx(w.competencia)),
        m ? h('span', { class: 'mod-missao' }, `${tx(m.titulo)} · ${t('minutos', { n: m.duracao })}`) : null),
      h('span', { class: 'mod-estado' }, estadoTxt,
        jogavel && niv ? h('span', { class: 'pips', role: 'img', 'aria-label': t('nivel', { n: niv }) }, [1, 2, 3].map(k => h('i', { class: k <= niv ? 'on' : '' }))) : null)));
}

function telaModulo(n) {
  const w = C.modulos.find(x => String(x.n) === String(n));
  if (!w) return navegar('estudio');
  const jogavel = w.missoes.map(id => C.missoes[id]).find(Boolean);
  if (jogavel) { location.replace(`#/missao/${jogavel.id}`); return; } // módulo jogável: a ficha "em construção" não se aplica
  const ato = C.atos.find(a => a.id === w.ato);
  pagina('estudio', h('article', { class: 'largura estreita ficha-modulo' },
    h('a', { href: '#/estudio', class: 'btn fantasma mini' }, ic('voltar'), t('voltarEstudio')),
    salaDoModulo(w.n) ? faixaSala(salaDoModulo(w.n).id, L(`${tx(salaDoModulo(w.n).nome)} · estação em obras`, `${tx(salaDoModulo(w.n).nome)} · workstation under construction`)) : null,
    h('p', { class: 'kicker' }, `${tx(ato.nome)} · ${t('modulo')} ${dois(w.n)}`),
    h('h1', { tabindex: '-1', lang: 'en' }, w.nome),
    h('p', { class: 'status-planejado' }, t('planejado')),
    h('p', {}, t('emConstrucaoTx')),
    h('dl', { class: 'ficha' },
      h('dt', {}, t('competencia')), h('dd', {}, tx(w.competencia)),
      h('dt', {}, t('missaoPlan')), h('dd', {}, tx(w.missao)),
      h('dt', {}, t('criterio')), h('dd', {}, tx(w.dominio)))));
}

function telaPortfolio() {
  const st = E.estado();
  const feitas = C.ordem.map(id => C.missoes[id]).filter(m => st.missoes[m.id]?.concluida || st.missoes[m.id]?.previsoes?.length);
  const entradas = feitas.map(m => {
    const p = st.missoes[m.id];
    const n = E.nivel(m.id, m);
    const dec = p.portfolio?.ok ? tx(m.portfolio.opcoes[p.portfolio.escolha].texto) : '—';
    return h('article', { class: 'entrada-portfolio' },
      h('p', { class: 'kicker' }, `${t('modulo')} ${dois(m.modulo)} · ${t('niveis')[n]}`),
      h('h2', {}, tx(m.titulo)),
      h('p', { class: 'pergunta-portfolio' }, tx(m.pergunta)),
      p.previsoes.length ? h('div', {}, h('h3', {}, t('seusPalpites')), h('ul', {}, p.previsoes.map(x => h('li', {}, x)))) : null,
      h('h3', {}, t('decisao')), h('p', {}, dec),
      h('h3', {}, t('limites')), h('p', {}, tx(m.portfolio.limites)),
      h('h3', {}, t('suasNotas')), h('p', { class: 'notas' }, st.notas[m.id] || t('semNotas')));
  });
  pagina('portfolio', h('div', { class: 'largura estreita portfolio-geral' },
    faixaSala('prototipos', L('Arquivo de projetos · Oficina de protótipos', 'Project archive · Prototype workshop')),
    h('h1', { tabindex: '-1' }, t('portfolioTitulo')),
    h('p', {}, t('portfolioGeralIntro')),
    h('aside', { class: 'cert-convite' },
      h('p', {}, situacaoCurso(C).completo ? t('certCardTx') : t('certProgresso', { a: situacaoCurso(C).feitas.length, b: situacaoCurso(C).missoes.length }) + '. ' + t('certCardTx')),
      h('a', { class: 'btn alt mini', href: '#/certificado' }, t('meuCertificado'))),
    feitas.length ? h('div', { class: 'acoes esq' }, h('button', { class: 'btn alt mini', onclick: () => exportarPortfolio(feitas) }, ic('baixar'), t('exportar'))) : null,
    entradas.length ? entradas : h('p', { class: 'vazio' }, t('portfolioVazio'))));
}

function exportarPortfolio(feitas) {
  const st = E.estado();
  const linhas = [`# Morpho.ux · ${t('portfolioTitulo')}`, ''];
  feitas.forEach(m => {
    const p = st.missoes[m.id];
    linhas.push(`## ${tx(m.titulo)}`, '', `**${t('pergunta')}:** ${tx(m.pergunta)}`, '');
    if (p.previsoes.length) { linhas.push(`**${t('seusPalpites')}:**`); p.previsoes.forEach(x => linhas.push(`- ${x}`)); linhas.push(''); }
    if (p.portfolio?.ok) linhas.push(`**${t('decisao')}:** ${tx(m.portfolio.opcoes[p.portfolio.escolha].texto)}`, '');
    linhas.push(`**${t('limites')}:** ${tx(m.portfolio.limites)}`, '');
    if (st.notas[m.id]) linhas.push(`**${t('suasNotas')}:** ${st.notas[m.id]}`, '');
  });
  const a = h('a', { href: URL.createObjectURL(new Blob([linhas.join('\n')], { type: 'text/markdown' })), download: 'morpho-ux-portfolio.md' });
  document.body.append(a); a.click(); a.remove();
}

function telaBiblioteca(foco) {
  const busca = h('input', { type: 'search', id: 'busca', placeholder: t('buscar'), 'aria-label': t('buscar') });
  const lista = h('div', { class: 'conceitos' });
  function render() {
    const q = busca.value.trim().toLowerCase();
    limpar(lista);
    let total = 0;
    for (const ato of C.atos) {
      const ns = C.modulos.filter(w => w.ato === ato.id).map(w => w.n);
      const cs = C.biblioteca.filter(c => ns.includes(c.modulo) && (!q || `${tx(c.nome)} ${tx(c.def)}`.toLowerCase().includes(q)));
      if (!cs.length) continue;
      total += cs.length;
      lista.append(h('h2', {}, tx(ato.nome)), h('div', { class: 'grade-conceitos' }, cs.map(c => h('article', { class: 'conceito', id: `c-${c.id}`, tabindex: '-1' },
        h('p', { class: 'kicker' }, `${t('modulo')} ${dois(c.modulo)} · ${C.modulos.find(w => w.n === c.modulo)?.nome || ''}`),
        h('h3', {}, tx(c.nome)), h('p', {}, tx(c.def)), h('p', { class: 'exemplo' }, h('strong', {}, `${t('exemplo')}: `), tx(c.ex))))));
    }
    if (!total) lista.append(h('p', { class: 'vazio' }, t('nenhum')));
  }
  busca.addEventListener('input', render);
  render();
  pagina('biblioteca', h('div', { class: 'largura biblioteca' }, faixaSala('recepcao', L('A estante de conceitos · Recepção', 'The concept shelf · Reception')), h('h1', { tabindex: '-1' }, t('bibTitulo')), h('p', {}, t('bibIntro')), busca, lista));
  if (foco) setTimeout(() => { const el = document.getElementById(`c-${foco}`); if (el) { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); el.classList.add('destacado'); } }, 50);
}

function telaSobre() {
  pagina('sobre', h('article', { class: 'largura estreita sobre' },
    faixaSala('pesquisa', L('A equipe do Atelier Iris', 'The Atelier Iris team')),
    h('h1', { tabindex: '-1' }, t('sobreTitulo')),
    h('p', {}, t('sobre1')), h('p', {}, t('sobre2')), h('p', {}, t('sobre3')), h('p', {}, t('sobre4')),
    h('h2', {}, t('personagens')),
    h('ul', { class: 'personagens' }, Object.entries(C.personagens).map(([k, p]) => h('li', {}, fala(k, p.descricao, C.personagens))))));
}

// ---------- ajustes ----------
function abrirAjustes() {
  const a = E.estado().ajustes;
  const voltarFoco = document.activeElement;
  const fechar = () => { dlg.close(); dlg.remove(); voltarFoco?.focus?.(); };
  a.somBicho ??= a.som;
  const alternar = (chave, rotulo, depois) => {
    const b = h('button', { class: 'alternar', role: 'switch', 'aria-checked': String(!!a[chave]), onclick: () => {
      a[chave] = !a[chave];
      b.setAttribute('aria-checked', String(a[chave]));
      b.querySelector('.estado').textContent = a[chave] ? t('ligado') : t('desligado');
      E.salvar(); aplicarAjustes(); depois?.();
    } }, h('span', {}, rotulo), h('span', { class: 'estado' }, a[chave] ? t('ligado') : t('desligado')));
    return b;
  };
  const tamanhos = h('div', { class: 'seg', role: 'group', 'aria-label': t('ajTexto') }, ['normal', 'maior', 'grande'].map(k => h('button', { 'aria-pressed': String(a.texto === k), onclick: e => {
    a.texto = k; E.salvar(); aplicarAjustes();
    tamanhos.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
  } }, t(k))));
  let confirmar = false; const separado = cliqueSeparado();
  const apagar = h('button', { class: 'btn perigo mini', onclick: e => {
    if (!separado(e)) return;
    if (!confirmar) { confirmar = true; apagar.textContent = t('ajApagarQ'); return; }
    E.apagarTudo(Conta.usuario()?.id); aplicarAjustes(); anunciar(t('ajApagado')); fechar(); rotear();
  } }, Conta.usuario() ? L('Apagar todo o progresso, neste aparelho e na conta', 'Erase all progress, on this device and in the account') : t('ajApagar'));
  const dlg = h('dialog', { class: 'ajustes', 'aria-labelledby': 'aj-t' },
    h('div', { class: 'aj-cab' }, h('h2', { id: 'aj-t' }, t('ajTitulo')), h('button', { class: 'icbtn', 'aria-label': t('fechar'), onclick: fechar }, ic('x'))),
    h('div', { class: 'aj-linha' }, h('span', {}, t('ajTexto')), tamanhos),
    alternar('contraste', t('ajContraste')),
    alternar('movimento', t('ajMovimento')),
    alternar('som', L('Sons do jogo', 'Game sounds')),
    alternar('somBicho', L('Som do bicho', 'Animal sounds'), vozDoBicho),
    h('p', { class: 'small' }, t('ajSalvo')),
    apagar);
  dlg.addEventListener('cancel', e => { e.preventDefault(); fechar(); });
  document.body.append(dlg);
  dlg.showModal();
}

// ---------- rotas ----------
function navegar(r) { location.hash = `#/${r}`; }

function rotear() {
  const [rota, arg, extra] = location.hash.replace(/^#\/?/, '').split('/');
  document.querySelectorAll('dialog').forEach(d => d.remove());
  pousar(null);
  document.body.classList.toggle('na-abertura', !rota && !E.estado().viuAbertura || rota === 'inicio');
  document.title = L('Curso de UI e UX grátis, sem programar · Morpho.ux', 'Free UI and UX course, no coding · Morpho.ux');
  if (!rota) return E.estado().viuAbertura ? telaEstudio() : telaAbertura();
  if (rota === 'inicio') return telaAbertura();
  if (rota === 'estudio') return telaEstudio(arg);
  if (rota === 'modulo') return telaModulo(arg);
  if (rota === 'portfolio') return telaPortfolio();
  if (rota === 'biblioteca') return telaBiblioteca(arg);
  if (rota === 'sobre') return telaSobre();
  if (rota === 'certificado') {
    document.title = `${t('certificado')} · Morpho.ux`;
    pagina('portfolio');
    return telaCertificado(app.querySelector('main'), C, { aoMudarConta: rotear });
  }
  if (rota === 'missao' && C.missoes[arg]) {
    E.estado().viuAbertura = true; E.salvar();
    globalThis.CodeFaunaMedicao?.evento('morpho-ux', 'licao_inicio', arg); // contagem de visitas da Code Fauna
    const i = C.ordem.indexOf(arg);
    const prox = C.ordem.slice(i + 1).map(id => C.missoes[id]).find(m => m && !E.estado().missoes[m.id]?.concluida);
    limpar(app).append(topo('missao'), h('main', { id: 'conteudo', tabindex: '-1' }));
    document.title = `${tx(C.missoes[arg].titulo)} · Morpho.ux`;
    return telaMissao(app.querySelector('main'), C.missoes[arg], {
      personagens: C.personagens, biblioteca: C.biblioteca, proxima: prox,
      apenasTransferencia: extra === 'transferencia' && !!E.estado().missoes[arg]?.concluida,
      aoSair: () => navegar('estudio'),
    });
  }
  return telaEstudio();
}

function depoisDeRotear() {
  const sala = app.querySelector('.interior:not([hidden]) h2');
  if (sala) { sala.focus({ preventScroll: true }); sala.closest('.predio').scrollIntoView({ block: 'start' }); return; }
  const alvo = app.querySelector('h1[tabindex]') || app.querySelector('main');
  if (alvo && !location.hash.startsWith('#/biblioteca/')) alvo.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

async function iniciar() {
  E.carregar();
  setLang(E.estado().lang || langInicial());
  aplicarAjustes();
  try {
    await carregarConteudo();
  } catch {
    limpar(app).append(h('p', { class: 'erro-carga' }, t('erroCarga')));
    return;
  }
  window.addEventListener('hashchange', () => { rotear(); depoisDeRotear(); });
  document.querySelector('.pular')?.addEventListener('click', e => { e.preventDefault(); document.getElementById('conteudo')?.focus(); });
  rotear();
  // Conta: só conecta se já houver sessão. Ao entrar ou sair, redesenha a tela,
  // menos no meio de uma missão (ali só troca o botão da conta, para não perder a etapa).
  // Progresso que chega da conta ou de outra aba não refaz a tela por baixo de quem está respondendo, escrevendo ou navegando nela.
  let quem = Conta.usuario()?.id;
  const semAtrapalhar = () => {
    const trocou = quem !== Conta.usuario()?.id, foco = document.activeElement, main = app.querySelector('main'), campos = 'input, textarea, select';
    quem = Conta.usuario()?.id;
    const ocupada = main?.contains(foco) && (trocou ? foco.matches(campos) : foco !== main && !foco.matches('h1'));
    if (/^#\/missao\//.test(location.hash) || ocupada || (!trocou && (!Conta.telaDeConsulta() || main?.querySelector('input[type="text"], textarea')))) {
      app.querySelector('.conta-btn')?.replaceWith(Conta.botaoConta());
      app.querySelector('.topo .xp')?.replaceChildren(`${E.estado().xp} ${t('xp')}`);
      return;
    }
    const y = scrollY; rotear(); if (!trocou) scrollTo(0, y);
  };
  E.quandoVierDeFora(() => { aplicarAjustes(); semAtrapalhar(); });
  Conta.iniciarConta(semAtrapalhar);
}

iniciar();
