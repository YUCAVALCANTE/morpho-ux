// Morpho.ux: o Atelier Iris como lugar. As salas do prédio ilustrado (img/atelier-iris.svg),
// os módulos como estações de cada sala e a Morpho voando pela página.
//
// As salas recortam a mesma ilustração (coordenadas no viewBox 1500 x 660 do SVG), então o prédio
// do mapa, a janela da sala na missão e os cartões das salas são sempre a mesma arte.
import { t, tx, L } from './i18n.js';
import { h, ic } from './ui.js';

const ARTE = 'img/atelier-iris.svg';
const ARTE_L = 1500, ARTE_A = 660;

export const SALAS = [
  { id: 'recepcao', x: 112, y: 365, modulos: [1],
    nome: { pt: 'Recepção', en: 'Reception' },
    tx: { pt: 'Onde os briefs chegam e acontece o primeiro olhar.', en: 'Where briefs arrive and the first look happens.' } },
  { id: 'pesquisa', x: 112, y: 90, modulos: [2, 3],
    nome: { pt: 'Sala de pesquisa', en: 'Research room' },
    tx: { pt: 'Entrevistas, observação e o mural de post-its.', en: 'Interviews, observation and the sticky-note wall.' } },
  { id: 'arquitetura', x: 541, y: 90, modulos: [4],
    nome: { pt: 'Sala de arquitetura', en: 'Architecture room' },
    tx: { pt: 'Árvores de navegação, rótulos e o mapa do conteúdo.', en: 'Navigation trees, labels and the content map.' } },
  { id: 'prototipos', x: 541, y: 365, modulos: [5, 12],
    nome: { pt: 'Oficina de protótipos', en: 'Prototype workshop' },
    tx: { pt: 'Rascunhos, versões v1, v2, v3 e a entrega.', en: 'Sketches, versions v1, v2, v3 and the handoff.' } },
  { id: 'interface', x: 971, y: 90, modulos: [6, 7, 8],
    nome: { pt: 'Sala de interface', en: 'Interface room' },
    tx: { pt: 'Cor, tipografia, componentes e interações.', en: 'Colour, type, components and interactions.' } },
  { id: 'testes', x: 971, y: 365, modulos: [9, 10, 11],
    nome: { pt: 'Laboratório de testes', en: 'Testing lab' },
    tx: { pt: 'Acessibilidade, crítica e testes com pessoas.', en: 'Accessibility, critique and testing with people.' } },
];
const SALA_L = 418, SALA_A = 265;

export const salaDoModulo = n => SALAS.find(s => s.modulos.includes(Number(n)));
const dois = n => String(n).padStart(2, '0');

// Recorte de uma sala da ilustração, como uma janela.
// altura: quanto da sala aparece (em unidades do SVG); a faixa das outras telas mostra só uma tira.
export function janelaSala(sala, cls = '', altura = SALA_A) {
  const el = h('div', { class: `janela-sala sala-${sala.id} ${cls}`, 'aria-hidden': 'true' });
  const y = sala.y + (SALA_A - altura) * 0.55;
  el.style.backgroundImage = `url("${ARTE}")`;
  el.style.backgroundSize = `${(ARTE_L / SALA_L) * 100}% auto`;
  el.style.backgroundPosition = `${(sala.x / (ARTE_L - SALA_L)) * 100}% ${(y / (ARTE_A - altura)) * 100}%`;
  el.style.aspectRatio = `${SALA_L} / ${altura}`;
  return el;
}

// Estado de um módulo para o mapa.
function estadoModulo(w, C, st) {
  const m = w.missoes.map(id => C.missoes[id]).find(Boolean);
  if (!m) return { m: null, estado: 'obras' };
  return { m, estado: st.missoes[m.id]?.concluida ? 'feito' : 'aberto' };
}

// O prédio inteiro, com as estações de cada sala marcadas. A lista completa (com textos) vem logo abaixo,
// então os marcadores do prédio são atalhos: os jogáveis são links, os em obras são só desenho.
export function predio(C, st, proxima) {
  const dentro = h('div', { class: 'predio-in' },
    h('img', { src: ARTE, alt: '', width: ARTE_L, height: ARTE_A, class: 'predio-arte' }));
  const fig = h('figure', { class: 'predio' }, dentro);
  SALAS.forEach(sala => {
    const caixa = h('div', { class: `predio-sala ps-${sala.id}` });
    Object.assign(caixa.style, {
      left: `${(sala.x / ARTE_L) * 100}%`, top: `${(sala.y / ARTE_A) * 100}%`,
      width: `${(SALA_L / ARTE_L) * 100}%`, height: `${(SALA_A / ARTE_A) * 100}%`,
    });
    caixa.append(h('span', { class: 'placa', 'aria-hidden': 'true' }, tx(sala.nome)));
    const pinos = h('span', { class: 'pinos' });
    sala.modulos.forEach(n => {
      const w = C.modulos.find(x => x.n === n);
      if (!w) return;
      const { m, estado } = estadoModulo(w, C, st);
      const aqui = proxima && m && proxima.id === m.id;
      const rot = `${t('modulo')} ${dois(n)} · ${w.nome}${m ? `: ${tx(m.titulo)}` : ` (${t('planejado')})`}`;
      pinos.append(m
        ? h('a', { class: `pino pino-${estado}${aqui ? ' aqui' : ''}`, href: `#/missao/${m.id}`, 'aria-label': rot, title: rot, 'data-modulo': n },
          estado === 'feito' ? ic('ok') : dois(n))
        : h('span', { class: 'pino pino-obras', title: rot, 'aria-hidden': 'true' }, dois(n)));
    });
    caixa.append(pinos);
    dentro.append(caixa);
  });
  fig.append(h('figcaption', { class: 'sr' }, L('Mapa do Atelier Iris: seis salas, cada uma com os seus módulos. A lista completa vem a seguir.', 'Atelier Iris map: six rooms, each with its modules. The full list follows.')));
  return fig;
}

// Uma sala do mapa: janela ilustrada, placa com o nome e as estações (módulos).
export function cartaoSala(sala, C, st, proxima, cartaoModulo) {
  const mods = sala.modulos.map(n => C.modulos.find(x => x.n === n)).filter(Boolean);
  const feitos = mods.filter(w => estadoModulo(w, C, st).estado === 'feito').length;
  const jogaveis = mods.filter(w => estadoModulo(w, C, st).m).length;
  const temAqui = proxima && mods.some(w => w.missoes.includes(proxima.id));
  return h('section', { class: `sala sala-cartao sc-${sala.id}${temAqui ? ' tem-aqui' : ''}`, 'aria-labelledby': `sala-${sala.id}` },
    h('div', { class: 'sala-vista' }, janelaSala(sala),
      temAqui ? h('span', { class: 'voce-aqui' }, L('Você está aqui', 'You are here')) : null),
    h('div', { class: 'sala-placa' },
      h('h2', { id: `sala-${sala.id}` }, tx(sala.nome)),
      h('p', {}, tx(sala.tx)),
      jogaveis ? h('p', { class: 'sala-conta' }, L(`${feitos} de ${jogaveis} ${jogaveis === 1 ? 'missão concluída' : 'missões concluídas'}`, `${feitos} of ${jogaveis} ${jogaveis === 1 ? 'mission' : 'missions'} completed`)) : h('p', { class: 'sala-conta' }, L('Em obras', 'Under construction'))),
    h('ol', { class: 'modulos estacoes' }, mods.map(w => cartaoModulo(w, st))));
}

// ---------- a Morpho voando pela página ----------
// Decorativa (aria-hidden): o que ela "diz" já está no texto da tela. Pousa num elemento,
// bate as asas mais rápido quando a pessoa acerta e inclina a cabeça quando erra.
// Com "reduzir movimento" (sistema ou ajustes), fica parada no canto, sem voo.
let voo = null, timerReacao = null, alvoAtual = null;

function calmo() {
  return document.documentElement.classList.contains('calmo') || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function morphoVoo() {
  if (voo?.isConnected) return voo;
  voo = h('div', { class: 'morpho-voo descansando', 'aria-hidden': 'true' },
    h('div', { class: 'mv-corpo' }, h('img', { src: 'img/morpho.svg', alt: '', width: 96, height: 76 })),
    h('span', { class: 'mv-brilho' }));
  document.body.append(voo);
  addEventListener('resize', () => alvoAtual && pousar(alvoAtual, { semVoo: true }));
  document.addEventListener('morpho:reagir', e => reagir(e.detail));
  return voo;
}

// Pousa no canto superior direito de um elemento (ou volta para o canto da tela, sem alvo).
export function pousar(el, { semVoo = false, lado = 'dir' } = {}) {
  const v = morphoVoo();
  alvoAtual = el || null;
  if (!el || !el.isConnected) {
    v.classList.add('descansando');
    v.style.removeProperty('--x'); v.style.removeProperty('--y');
    return;
  }
  const r = el.getBoundingClientRect();
  const x = (lado === 'esq' ? r.left - 60 : r.right - 8) + scrollX;
  const y = r.top + scrollY - 50;
  v.classList.toggle('sem-voo', semVoo || calmo());
  v.classList.remove('descansando');
  v.style.setProperty('--x', `${Math.max(4, Math.min(x, document.documentElement.clientWidth - 92))}px`);
  v.style.setProperty('--y', `${Math.max(4, y)}px`);
}

export function reagir(tipo) {
  const v = morphoVoo();
  const cls = tipo === 'ok' ? 'feliz' : tipo === 'fim' ? 'festa' : (tipo === 'nao' || tipo === 'quase') ? 'pensa' : null;
  if (!cls) return;
  v.classList.remove('feliz', 'festa', 'pensa');
  void v.offsetWidth; // reinicia a animação
  v.classList.add(cls);
  clearTimeout(timerReacao);
  timerReacao = setTimeout(() => v.classList.remove(cls), cls === 'festa' ? 3200 : 1600);
}

// Faixa ilustrada no topo das outras telas: mostra em que sala do atelier a pessoa está.
export function faixaSala(id, legenda) {
  const sala = SALAS.find(s => s.id === id);
  if (!sala) return null;
  return h('div', { class: `faixa-sala fs-${id}` }, janelaSala(sala, '', 130),
    h('p', { class: 'faixa-legenda' }, legenda || tx(sala.nome)));
}
