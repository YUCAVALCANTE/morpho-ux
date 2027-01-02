// Morpho.ux: peças de interface reutilizadas por todas as telas e missões.
import { t, tx } from './i18n.js';
import { estado } from './estado.js';
import { ordemNaTela } from './ordem.js';

// Cria elementos: h('button', {class:'btn', onclick}, 'Texto', filho...)
export function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') for (const [p, val] of Object.entries(v)) { if (p.startsWith('--')) el.style.setProperty(p, val); else el.style[p] = val; }
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const f of filhos.flat(Infinity)) {
    if (f == null || f === false) continue;
    el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  }
  return el;
}

const NS = 'http://www.w3.org/2000/svg';
export function s(tag, attrs = {}, ...filhos) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) el.setAttribute(k, v);
  for (const f of filhos.flat(Infinity)) {
    if (f == null || f === false) continue;
    el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  }
  return el;
}

// Região viva para leitores de tela
let viva;
export function anunciar(msg) {
  if (!viva) viva = document.getElementById('anuncio');
  if (!viva) return;
  viva.textContent = '';
  setTimeout(() => { viva.textContent = msg; }, 30);
}

// Ação sem volta: o primeiro clique só pergunta e quem confirma é outro clique, separado.
// Duplo clique, toque duplo e tecla segurada contam como um clique só.
export function cliqueSeparado() {
  let ultimo = -1e9;
  return e => { const colado = e.detail > 1 || e.timeStamp - ultimo < 600; ultimo = e.timeStamp; return !colado; };
}

export function calmo() {
  return estado().ajustes.movimento || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Sons curtos sintetizados (nada de arquivos). Desligam nos ajustes; nada essencial depende deles.
let ctxAudio;
export function som(tipo) {
  if (!estado().ajustes.som) return;
  try {
    ctxAudio = ctxAudio || new (window.AudioContext || window.webkitAudioContext)();
    const notas = { ok: [660, 880], erro: [330, 262], clique: [520], fim: [523, 659, 784] }[tipo] || [440];
    notas.forEach((f, i) => {
      const o = ctxAudio.createOscillator();
      const g = ctxAudio.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      const t0 = ctxAudio.currentTime + i * 0.09;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.08, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
      o.connect(g).connect(ctxAudio.destination);
      o.start(t0);
      o.stop(t0 + 0.25);
    });
  } catch { /* sem áudio, sem problema */ }
}

// Ícones simples em linha
const IC = {
  mapa: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
  caderno: 'M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2z M5 17a2 2 0 0 1 2-2h12 M9 7h6 M9 10h4',
  biblioteca: 'M4 4h4v16H4z M10 4h4v16h-4z M16 5l3.5-1 3 15.5-3.5 1z',
  ajustes: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  voltar: 'M15 18l-6-6 6-6',
  seta: 'M9 18l6-6-6-6',
  cima: 'M18 15l-6-6-6 6',
  baixo: 'M6 9l6 6 6-6',
  x: 'M18 6L6 18 M6 6l12 12',
  ok: 'M20 6L9 17l-5-5',
  luz: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z',
  play: 'M7 4l13 8-13 8z',
  baixar: 'M12 3v12 M7 10l5 5 5-5 M5 21h14',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 16v-4 M12 8h.01',
  mais: 'M12 5v14 M5 12h14',
  lupa: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M21 21l-4.3-4.3',
  onda: 'M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0',
  estudio: 'M3 21h18 M5 21V8l7-5 7 5v13 M9 21v-6h6v6',
  portfolio: 'M3 7h18v13H3z M8 7V4h8v3 M3 12h18',
  olho: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  tab: 'M3 12h14 M13 8l4 4-4 4 M21 6v12',
  pessoa: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
};
export function ic(nome, cls = 'ic') {
  return s('svg', { class: cls, viewBox: '0 0 24 24', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s('path', { d: IC[nome] || '' }));
}

// Retratos dos personagens: ilustrações do estudo visual aprovado; se um arquivo faltar, monograma na paleta.
const CORES_RETRATO = { morpho: '#5145A8', luma: '#0E6F86', nilo: '#18304E', vera: '#7A3E8E' };
const IMG_RETRATO = { morpho: 'img/morpho-rosto.svg', luma: 'img/luma.svg', nilo: 'img/nilo.svg', vera: 'img/vera.svg' };
function monograma(quem, personagens) {
  const nome = personagens?.[quem]?.nome || quem;
  return h('span', { class: `retrato retrato-${quem}`, 'aria-hidden': 'true', style: { '--cor': CORES_RETRATO[quem] || '#18304E' } }, nome.charAt(0).toUpperCase());
}
// Usa a ilustração do personagem quando existe; se o arquivo faltar, cai no monograma.
export function retrato(quem, personagens) {
  if (!IMG_RETRATO[quem]) return monograma(quem, personagens);
  const img = h('img', { class: `retrato retrato-img retrato-${quem}`, src: IMG_RETRATO[quem], alt: '', width: 56, height: 56 });
  img.addEventListener('error', () => img.replaceWith(monograma(quem, personagens)), { once: true });
  return img;
}

export function fala(quem, texto, personagens) {
  const p = personagens?.[quem];
  return h('div', { class: `fala fala-${quem}` },
    retrato(quem, personagens),
    h('div', { class: 'balao' },
      h('p', { class: 'quem' }, p ? `${p.nome} · ${tx(p.papel)}` : quem),
      h('p', {}, tx(texto))));
}

// Caixa de retorno (feedback) com estado: ok, quase, nao, info
export function retorno(tipo, titulo, texto) {
  const cls = { ok: 'ret-ok', quase: 'ret-quase', nao: 'ret-nao', info: 'ret-info' }[tipo] || 'ret-info';
  const box = h('div', { class: `retorno ${cls}`, role: tipo === 'info' ? 'status' : 'alert' },
    titulo ? h('strong', {}, titulo) : null,
    texto ? h('p', {}, texto) : null);
  // A Morpho (js/atelier.js) reage ao retorno: comemora o acerto, inclina a cabeça no erro.
  document.dispatchEvent(new CustomEvent('morpho:reagir', { detail: tipo }));
  return box;
}

// Componente de múltipla escolha acessível: grupo de botões com aria-pressed + Verificar.
// aoResponder(opcao, indice) devolve true para encerrar (resposta aceita).
// As alternativas aparecem embaralhadas (ordem.js); `indice` é sempre a posição original. fixa: true mantém a ordem do conteúdo.
export function escolha({ opcoes, rotulo, aoResponder, fixa = false, botao }) {
  let sel = -1;
  const ordem = fixa ? opcoes.map((_, i) => i) : ordemNaTela(opcoes);
  const lista = h('div', { class: 'opcoes', role: 'group', 'aria-label': rotulo || t('escolhaUma') });
  const botoes = [];
  const area = h('div', { class: 'area-retorno' });
  const verificar = h('button', { class: 'btn', disabled: true, onclick: () => {
    if (sel < 0) return;
    const fim = aoResponder(opcoes[sel], sel, area);
    if (fim) { botoes.forEach(b => { b.disabled = true; }); verificar.disabled = true; }
  } }, botao || t('verificar'));
  ordem.forEach(i => {
    const b = h('button', { class: 'opcao', 'data-op': i, 'aria-pressed': 'false', onclick: () => {
      sel = i;
      botoes.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      verificar.disabled = false;
      som('clique');
    } }, h('span', { class: 'marca', 'aria-hidden': 'true' }), h('span', {}, tx(opcoes[i].texto)));
    botoes.push(b);
    lista.append(b);
  });
  return { el: h('div', { class: 'escolha' }, lista, h('div', { class: 'acoes' }, verificar), area), area };
}

// Figura com alternativa em tabela (o gráfico nunca é o único jeito de ler os dados)
export function figura({ grafico, tabela, legenda }) {
  const id = 'tab-' + Math.random().toString(36).slice(2, 8);
  const caixaTab = h('div', { class: 'tabela-alt', id, hidden: true }, tabela);
  const btn = h('button', { class: 'link mini', 'aria-expanded': 'false', 'aria-controls': id, onclick: () => {
    const aberto = caixaTab.hidden;
    caixaTab.hidden = !aberto;
    btn.setAttribute('aria-expanded', String(aberto));
    btn.textContent = aberto ? t('verGrafico') : t('verTabela');
  } }, t('verTabela'));
  return h('figure', { class: 'figura' }, h('div', { class: 'grafico' }, grafico), caixaTab,
    h('figcaption', {}, legenda ? h('span', {}, legenda) : null, btn));
}

export function tabela(cabecalho, linhas, legenda) {
  return h('table', {},
    legenda ? h('caption', {}, legenda) : null,
    h('thead', {}, h('tr', {}, cabecalho.map(c => h('th', { scope: 'col' }, c)))),
    h('tbody', {}, linhas.map(l => h('tr', {}, l.map((c, i) => i === 0 ? h('th', { scope: 'row' }, c) : h('td', {}, c))))));
}

export function limpar(el) { while (el.firstChild) el.firstChild.remove(); return el; }
