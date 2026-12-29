// Morpho.ux: o Atelier Iris como lugar. As salas do prédio ilustrado (img/atelier-iris.svg),
// os módulos como estações dentro de cada sala e a Morpho voando pela página.
//
// As salas recortam a mesma ilustração (coordenadas no viewBox 1500 x 784 do SVG), então o prédio
// do mapa, a sala por dentro e a janela da sala na missão são sempre a mesma arte.
import { t, tx, L } from './i18n.js';
import { h, ic } from './ui.js';

const ARTE = 'img/atelier-iris.svg';
const ARTE_L = 1500, ARTE_A = 784;

export const SALAS = [
  { id: 'recepcao', x: 112, y: 445, modulos: [1],
    nome: { pt: 'Recepção', en: 'Reception' },
    tx: { pt: 'Onde os briefs chegam e acontece o primeiro olhar.', en: 'Where briefs arrive and the first look happens.' } },
  { id: 'pesquisa', x: 112, y: 129, modulos: [2, 3],
    nome: { pt: 'Sala de pesquisa', en: 'Research room' },
    tx: { pt: 'Entrevistas, observação e o mural de post-its.', en: 'Interviews, observation and the sticky-note wall.' } },
  { id: 'arquitetura', x: 541, y: 129, modulos: [4],
    nome: { pt: 'Sala de arquitetura', en: 'Architecture room' },
    tx: { pt: 'Árvores de navegação, rótulos e o mapa do conteúdo.', en: 'Navigation trees, labels and the content map.' } },
  { id: 'prototipos', x: 541, y: 445, modulos: [5, 12],
    nome: { pt: 'Oficina de protótipos', en: 'Prototype workshop' },
    tx: { pt: 'Rascunhos, versões v1, v2, v3 e a entrega.', en: 'Sketches, versions v1, v2, v3 and the handoff.' } },
  { id: 'interface', x: 971, y: 129, modulos: [6, 7, 8],
    nome: { pt: 'Sala de interface', en: 'Interface room' },
    tx: { pt: 'Cor, tipografia, componentes e interações.', en: 'Colour, type, components and interactions.' } },
  { id: 'testes', x: 971, y: 445, modulos: [9, 10, 11],
    nome: { pt: 'Laboratório de testes', en: 'Testing lab' },
    tx: { pt: 'Acessibilidade, crítica e testes com pessoas.', en: 'Accessibility, critique and testing with people.' } },
];
const SALA_L = 418, SALA_A = 262;
// Embaixo de cada sala o piso tem uma faixa lisa: é nela que ficam o nome e os números, sem cobrir o desenho.
const FAIXA = 45;

export const salaDoModulo = n => SALAS.find(s => s.modulos.includes(Number(n)));
const dois = n => String(n).padStart(2, '0');

// Recorte de uma sala da ilustração, como uma janela.
// altura: quanto da sala aparece (em unidades do SVG); a faixa das outras telas mostra só uma tira.
// base: onde o corte fica (0 = teto, 1 = piso).
export function janelaSala(sala, cls = '', altura = SALA_A, base = 0.55) {
  const el = h('div', { class: `janela-sala sala-${sala.id} ${cls}`, 'aria-hidden': 'true' });
  const y = sala.y + (SALA_A - altura) * base;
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

// O prédio é o mapa: cada sala é um botão. Ao escolher uma, o desenho se aproxima até a sala ocupar o quadro,
// com as missões presas na parede ao lado. O endereço guarda a sala (#/estudio/<sala>), então o "voltar" do
// navegador também sai dela.
export function predio(C, st, proxima, cartaoModulo, abrirEm = null) {
  const mods = sala => sala.modulos.map(n => C.modulos.find(x => x.n === n)).filter(Boolean);
  const conta = sala => {
    const lista = mods(sala).map(w => estadoModulo(w, C, st));
    return { feitas: lista.filter(e => e.estado === 'feito').length, total: lista.filter(e => e.m).length };
  };
  const temAqui = sala => !!proxima && mods(sala).some(w => w.missoes.includes(proxima.id));
  const contaTx = c => L(`${c.feitas} de ${c.total} ${c.total === 1 ? 'missão concluída' : 'missões concluídas'}`, `${c.feitas} of ${c.total} ${c.total === 1 ? 'mission' : 'missions'} completed`);

  const dentro = h('div', { class: 'predio-in' }, h('img', { src: ARTE, alt: '', width: ARTE_L, height: ARTE_A, class: 'predio-arte' }));
  const interior = h('section', { class: 'interior', 'aria-labelledby': 'interior-t', hidden: true });
  const el = h('div', { class: 'predio', role: 'group', 'aria-label': t('salasTitulo') }, dentro, interior);

  const botoes = Object.fromEntries(SALAS.map(sala => {
    const c = conta(sala), aqui = temAqui(sala);
    const b = h('button', { class: `predio-sala ps-${sala.id}${aqui ? ' tem-aqui' : ''}${c.total && c.feitas === c.total ? ' pronta' : ''}`, type: 'button', onclick: () => entrar(sala, { gravar: true }) },
      janelaSala(sala),
      h('span', { class: 'rodape-sala' },
        h('span', { class: 'placa' }, tx(sala.nome)),
        aqui ? h('span', { class: 'voce-aqui' }, L('Você está aqui', 'You are here')) : null,
        h('span', { class: 'sr' }, `. ${contaTx(c)}`),
        h('span', { class: 'pinos', 'aria-hidden': 'true' }, mods(sala).map(w => {
          const { m, estado } = estadoModulo(w, C, st);
          return h('span', { class: `pino pino-${estado}${m && proxima?.id === m.id ? ' aqui' : ''}` }, estado === 'feito' ? ic('ok') : dois(w.n));
        }))));
    Object.assign(b.style, { left: `${(sala.x / ARTE_L) * 100}%`, top: `${(sala.y / ARTE_A) * 100}%`, width: `${(SALA_L / ARTE_L) * 100}%`, height: `${((SALA_A + FAIXA) / ARTE_A) * 100}%` });
    dentro.append(b);
    return [sala.id, b];
  }));

  function entrar(sala, { gravar = false, foco = true } = {}) {
    const de = dentro.hidden ? null : botoes[sala.id].getBoundingClientRect();
    const i = SALAS.indexOf(sala), seguinte = SALAS[(i + 1) % SALAS.length];
    const vista = h('div', { class: 'interior-vista' }, janelaSala(sala, '', 214, 1));
    interior.className = `interior in-${sala.id}`;
    interior.replaceChildren(vista,
      h('div', { class: 'interior-parede' },
        h('h2', { id: 'interior-t', tabindex: '-1' }, tx(sala.nome)),
        h('p', {}, tx(sala.tx)),
        h('p', { class: 'sala-conta' }, contaTx(conta(sala))),
        h('ol', { class: 'modulos estacoes' }, mods(sala).map(w => cartaoModulo(w, st)))),
      h('div', { class: 'interior-portas' },
        h('button', { class: 'btn fantasma mini', type: 'button', onclick: () => sair(sala, { gravar: true }) }, ic('voltar'), L('Ver o prédio', 'See the building')),
        h('button', { class: 'btn fantasma mini', type: 'button', onclick: () => entrar(seguinte, { gravar: true }) }, L(`Próxima sala: ${tx(seguinte.nome)}`, `Next room: ${tx(seguinte.nome)}`), ic('seta'))));
    dentro.hidden = true; interior.hidden = false; el.classList.add('aberto');
    if (gravar) history.pushState(null, '', `#/estudio/${sala.id}`);
    let zoom = null;
    // a sala cresce a partir do lugar dela no prédio
    if (de && !calmo() && vista.animate) {
      const ate = vista.getBoundingClientRect();
      zoom = vista.animate([{ transformOrigin: '0 0', transform: `translate(${de.left - ate.left}px, ${de.top - ate.top}px) scale(${de.width / ate.width}, ${de.height / ate.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.3, .8, .3, 1)' });
      interior.querySelector('.interior-parede').animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 220, fill: 'backwards', easing: 'ease-out' });
    }
    if (foco) {
      interior.querySelector('h2').focus({ preventScroll: true });
      const topo = el.getBoundingClientRect().top;
      if (topo < 0 || topo > innerHeight * 0.4) el.scrollIntoView({ behavior: calmo() ? 'auto' : 'smooth', block: 'start' });
    }
    // a Morpho só mede o lugar dela depois que a sala parou de crescer
    const pouso = () => vista.isConnected && !interior.hidden && pousar(vista, { dentro: true, semVoo: !foco });
    if (zoom) zoom.finished.then(pouso, () => {}); else pouso();
  }
  function sair(sala, { gravar = false } = {}) {
    interior.hidden = true; dentro.hidden = false; el.classList.remove('aberto');
    if (gravar) history.pushState(null, '', '#/estudio');
    botoes[sala.id].focus({ preventScroll: true });
    pousar(el.querySelector('.tem-aqui') || botoes[sala.id], { semVoo: false });
  }
  interior.addEventListener('keydown', e => { if (e.key === 'Escape') { const s = SALAS.find(x => interior.classList.contains(`in-${x.id}`)); if (s) sair(s, { gravar: true }); } });

  const inicial = SALAS.find(s => s.id === abrirEm);
  if (inicial) entrar(inicial, { foco: false });
  return el;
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
  addEventListener('resize', () => alvoAtual && pousar(alvoAtual, { semVoo: true, dentro: alvoAtual.classList.contains('interior-vista') }));
  document.addEventListener('morpho:reagir', e => reagir(e.detail));
  return voo;
}

// Pousa no canto superior direito de um elemento (ou volta para o canto da tela, sem alvo).
export function pousar(el, { semVoo = false, lado = 'dir', dentro = false } = {}) {
  const v = morphoVoo();
  alvoAtual = el || null;
  if (!el || !el.isConnected) {
    v.classList.add('descansando');
    v.style.removeProperty('--x'); v.style.removeProperty('--y');
    return;
  }
  const r = el.getBoundingClientRect();
  if (el.classList.contains('predio-sala')) { // no prédio, ela pousa no alto da parede, no canto da sala
    // (na torre do celular, pousa no telhado, para não tapar a sala)
    const torre = el.querySelector('.janela-sala').getClientRects().length ? el.parentElement.getBoundingClientRect() : null;
    if (torre) por(v, torre.right + scrollX - 66, torre.top + scrollY - 2, semVoo);
    else por(v, r.left + scrollX + 4, r.top + scrollY + 2, semVoo);
    return;
  }
  const x = (dentro ? r.right - 116 : lado === 'esq' ? r.left - 60 : r.right - 8) + scrollX;
  const y = r.top + scrollY - (dentro ? -14 : 50);
  por(v, x, y, semVoo);
}
function por(v, x, y, semVoo) {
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
