// Morpho.ux: progresso e ajustes, guardados só no localStorage deste navegador.
// O formato tem número de versão; ao mudar a estrutura, acrescente uma migração em migrar().

const CHAVE = 'morpho-ux:v1';
const VERSAO = 1;

function novo() {
  return {
    versao: VERSAO,
    lang: null,
    viuAbertura: false,
    ajustes: { texto: 'normal', contraste: false, movimento: false, som: true },
    missoes: {}, // id -> {etapas:{}, transf:null, portfolio:null, erros:[], previsoes:[], concluida:false, xp:0}
    notas: {},
    notasEm: {}, // quando cada nota foi escrita
    xp: 0,
    ultima: null,
  };
}

function migrar(e) {
  if (!e || typeof e !== 'object') return novo();
  const base = novo();
  const out = { ...base, ...e, ajustes: { ...base.ajustes, ...(e.ajustes || {}) } };
  out.versao = VERSAO;
  return out;
}

let E = novo();
let disponivel = true;
let aoSalvar = () => {};
// A conta opcional (js/conta.js) registra aqui quem deve ser avisado a cada gravação, para enviar à nuvem.
export function quandoSalvar(fn) { aoSalvar = fn || (() => {}); }

// ---------- o progresso não se perde por causa de outra aba, de outro aparelho ou de outra pessoa ----------
// O que vem do aparelho ou da conta pode estar estragado por dentro: cada campo volta ao tipo certo em vez de travar o jogo.
const objeto = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const lista = x => (Array.isArray(x) ? x : []);
const fichas = o => Object.fromEntries(Object.entries(objeto(o)).filter(([, f]) => f && typeof f === 'object'));
function arrumar(j) {
  const r = migrar({ ...j, ajustes: objeto(j.ajustes) });
  r.missoes = fichas(r.missoes); r.notas = objeto(r.notas); r.notasEm = objeto(r.notasEm); r.xp = Number(r.xp) || 0;
  for (const m of Object.values(r.missoes)) { m.etapas = objeto(m.etapas); m.erros = lista(m.erros); m.previsoes = lista(m.previsoes); m.xp = Number(m.xp) || 0; }
  return r;
}

// Duas abas gravam no mesmo lugar: antes de gravar, o que a outra aba escreveu é lido e juntado.
let gravado = null, aoVirDeFora = () => {};
export function quandoVierDeFora(fn) { aoVirDeFora = fn; }
function doAparelho() {
  const bruto = localStorage.getItem(CHAVE);
  if (!bruto || bruto === gravado) return null;
  gravado = bruto;
  try { const j = JSON.parse(bruto); return j && typeof j === 'object' ? arrumar(j) : null; } catch { return null; }
}
function juntarAparelho(ajustes) {
  const d = doAparelho();
  if (!d) return false;
  if ((d.limpo || 0) > (E.limpo || 0)) { const { lang, ajustes: aj } = E; E = d; if (!ajustes) { E.lang = lang; E.ajustes = aj; } return true; } // a outra aba apagou tudo
  if ((d.limpo || 0) < (E.limpo || 0)) return false; // quem apagou foi esta aba
  juntar(d);
  E.zero = Math.max(E.zero || 0, d.zero || 0);
  for (const k of Object.keys(d)) E[k] ??= d[k];
  if (ajustes) Object.assign(E.ajustes, d.ajustes);
  return true;
}

export function carregar() {
  try { const d = doAparelho(); if (d) E = d; } catch { disponivel = false; }
  globalThis.addEventListener?.('storage', ev => { if (ev.key !== CHAVE || !ev.newValue) return; try { if (juntarAparelho(true)) aoVirDeFora(); } catch { /* sem armazenamento */ } });
  return E;
}
function gravar() {
  try { juntarAparelho(); const x = JSON.stringify(E); localStorage.setItem(CHAVE, x); gravado = x; disponivel = true; } catch { disponivel = false; globalThis.dispatchEvent?.(new Event('sem-guardar')); }
}
export function salvar() { gravar(); aoSalvar?.(); }
export function estado() { return E; }

// ---------- progresso na nuvem (conta opcional) ----------
// Só o progresso vai para a conta: idioma e ajustes ficam neste navegador.
// O banco lê missoes.<id>.concluida para emitir o certificado (docs/certificados.md do hub).
export function progresso() {
  return { versao: VERSAO, missoes: E.missoes, notas: E.notas, notasEm: E.notasEm, xp: E.xp, ultima: E.ultima, viuAbertura: E.viuAbertura, ...(E.zero ? { zero: E.zero } : {}) };
}

const melhorReg = (a, b) => !a ? b : !b ? a : (a.demo && !b.demo) ? b : (b.demo && !a.demo) ? a : (a.em || 0) <= (b.em || 0) ? a : b;
const unir = (a = [], b = [], max) => [...new Set([...a, ...b].map(x => JSON.stringify(x)))].map(x => JSON.parse(x)).slice(-max);

// Junta a mesma missão vinda de dois aparelhos sem perder nada: etapas resolvidas somam,
// concluída vale se valeu em qualquer um, e o XP é recalculado a partir do que ficou.
function juntarMissao(a, b) {
  if (!a) return b; if (!b) return a;
  const etapas = { ...(b.etapas || {}) };
  Object.entries(a.etapas || {}).forEach(([k, v]) => { etapas[k] = melhorReg(v, etapas[k]); });
  const portfolio = !a.portfolio ? b.portfolio : !b.portfolio ? a.portfolio : (b.portfolio.ok && !a.portfolio.ok) ? b.portfolio : a.portfolio;
  const transf = melhorReg(a.transf, b.transf) || null;
  const concluida = !!(a.concluida || b.concluida);
  const out = {
    ...b, ...a, etapas, transf, portfolio, concluida,
    erros: unir(b.erros, a.erros, 40), previsoes: unir(b.previsoes, a.previsoes, 12),
    xp: Object.keys(etapas).length * 10 + (transf ? 20 : 0) + (portfolio ? 10 : 0),
  };
  if (concluida) out.concluidaEm = Math.min(...[a.concluidaEm, b.concluidaEm].filter(Boolean), Date.now());
  const ret = [a.retomada, b.retomada].filter(Boolean).sort((x, y) => (y.em || 0) - (x.em || 0))[0];
  const acabou = Math.max(a.semRetomada || 0, b.semRetomada || 0, concluida ? out.concluidaEm : 0); // recomeçou ou terminou depois de parar ali
  if (acabou && (a.semRetomada || b.semRetomada)) out.semRetomada = Math.max(a.semRetomada || 0, b.semRetomada || 0);
  if (ret && (ret.em || 0) > acabou) out.retomada = ret; else delete out.retomada;
  return out;
}

// Junta com outra cópia do progresso (da conta ou de outra aba). As fichas daqui são atualizadas no lugar: a missão aberta
// na tela continua escrevendo na mesma ficha.
const noLugar = (ficha, nova) => { if (!ficha || ficha === nova) return nova; for (const k of Object.keys(ficha)) if (!(k in nova)) delete ficha[k]; return Object.assign(ficha, nova); };
function juntarNotas(nuvem) { // vale a nota escrita por último; se uma delas é de antes de guardarmos a hora, a mais longa
  for (const [id, n] of Object.entries(nuvem.notas || {})) {
    const minha = E.notas[id], tl = E.notasEm[id] || 0, tn = nuvem.notasEm?.[id] || 0;
    if (minha === undefined || (tl && tn ? tn > tl : String(n || '').length > String(minha || '').length)) E.notas[id] = n;
    E.notasEm[id] = Math.max(tl, tn, 1);
  }
}
function juntar(nuvem) {
  for (const [id, m] of Object.entries(nuvem.missoes || {})) E.missoes[id] = noLugar(E.missoes[id], juntarMissao(E.missoes[id], m));
  juntarNotas(nuvem);
  E.xp = Object.values(E.missoes).reduce((s, m) => s + (m.xp || 0), 0);
  E.ultima = E.ultima || nuvem.ultima || null;
  E.viuAbertura = !!(E.viuAbertura || nuvem.viuAbertura);
}

// Junta o progresso da conta com o deste aparelho sem perder nada dos dois lados. Só um "apagar" pedido na própria conta,
// mais novo que o outro lado, vale por cima. Grava no aparelho sem pedir outro envio.
export function juntarProgresso(nuvem, dono) {
  if (dono && E.dono && E.dono !== dono) trocarDeDono();
  if (nuvem && typeof nuvem === 'object') {
    const n = arrumar(nuvem), mesma = !!dono && E.dono === dono, zn = n.zero || 0, zl = E.zero || 0;
    if (mesma && zn > zl) { const { lang, ajustes, limpo } = E, depois = feitasDepois(zn); E = { ...n, lang, ajustes, limpo, viuAbertura: true }; juntar(depois); }
    else juntar(mesma && zl > zn ? feitasDepois(zl, n) : n); // apagado aqui: da conta, só vale o que veio depois
    E.zero = mesma ? Math.max(zn, zl) : zn;
  }
  if (dono) { E.dono = dono; retomarGuardado(dono); }
  gravar();
}
// Aparelho dividido: quem saiu sem conseguir subir deixou o progresso aqui. Se entra outra pessoa, ele não se mistura com o dela:
// fica guardado à parte e volta quando o dono entrar de novo.
const lugarDe = dono => `${CHAVE}:guardado:${dono}`;
function trocarDeDono() {
  try { localStorage.setItem(lugarDe(E.dono), JSON.stringify(progresso())); } catch { /* sem espaço */ }
  E = { ...novo(), lang: E.lang, viuAbertura: true, ajustes: { ...E.ajustes }, limpo: Math.max(Date.now(), (E.limpo || 0) + 1) };
}
function retomarGuardado(dono) {
  try {
    const g = JSON.parse(localStorage.getItem(lugarDe(dono)) || 'null');
    if (!g) return;
    const n = arrumar(g), z = E.zero || 0;
    juntar(z > (n.zero || 0) ? feitasDepois(z, n) : n); localStorage.removeItem(lugarDe(dono));
  } catch { /* estragado ou sem armazenamento */ }
}
// O progresso foi apagado em outro aparelho. O que é de antes some junto; o que foi feito depois fica.
function feitasDepois(t, de = E) {
  const r = novo(), nova = x => ((x?.em || 0) > t ? x : null), novas = o => Object.fromEntries(Object.entries(objeto(o)).filter(([, x]) => nova(x)));
  r.notasEm = {};
  for (const [id, m] of Object.entries(de.missoes)) {
    if (m.concluida && (m.concluidaEm || 0) > t) { r.missoes[id] = m; continue; }
    const etapas = novas(m.etapas), n = Object.keys(etapas).length, transf = nova(m.transf), portfolio = nova(m.portfolio);
    if (!n && !transf && !portfolio && !nova(m.retomada)) continue;
    r.missoes[id] = { ...m, etapas, transf, portfolio, concluida: false, concluidaEm: undefined, xp: n * 10 + (transf ? 20 : 0) + (portfolio ? 10 : 0) };
  }
  for (const [id, em] of Object.entries(de.notasEm || {})) if (em > t) { r.notas[id] = de.notas[id]; r.notasEm[id] = em; }
  return r;
}

// Esvazia o aparelho; idioma e ajustes ficam. Com dono (quem está na conta), marca também a conta, e o vazio vale por cima do que está lá.
export function limparProgresso(dono) {
  const { lang, ajustes } = E, agora = Math.max(Date.now(), (E.limpo || 0) + 1);
  E = { ...novo(), lang, ajustes, viuAbertura: true, limpo: agora };
  if (dono) { E.zero = agora; E.dono = dono; }
  salvar();
}
export function apagarTudo(dono) { // o botão dos ajustes: volta também os ajustes ao começo
  E.ajustes = novo().ajustes;
  limparProgresso(dono);
  E.viuAbertura = false; salvar();
}

export function missao(id) {
  if (!E.missoes[id]) E.missoes[id] = { etapas: {}, transf: null, portfolio: null, erros: [], previsoes: [], concluida: false, xp: 0 };
  return E.missoes[id];
}

function ganhar(id, n) {
  const m = missao(id);
  m.xp += n;
  E.xp += n;
  return n;
}

// Registra uma etapa resolvida. pistaMax: maior nível de pista aberto (0 a 3). demo: usou a demonstração.
// O XP só é dado na primeira vez; o melhor resultado (sem demonstração) é o que fica.
export function registrarEtapa(id, etapa, { pistaMax = 0, demo = false, transf = false } = {}) {
  const m = missao(id);
  const reg = { ok: true, pistaMax, demo, em: Date.now() };
  let xp = 0;
  if (transf) {
    if (!m.transf) xp = ganhar(id, 20);
    if (!m.transf || (m.transf.demo && !demo)) m.transf = reg;
  } else {
    if (!m.etapas[etapa]) xp = ganhar(id, 10);
    if (!m.etapas[etapa] || (m.etapas[etapa].demo && !demo)) m.etapas[etapa] = reg;
  }
  E.ultima = id;
  salvar();
  return xp;
}

export function registrarErro(id, etapa, texto) {
  const m = missao(id);
  m.erros.push({ etapa, texto, em: Date.now() });
  if (m.erros.length > 40) m.erros.shift();
  salvar();
}

export function registrarPrevisao(id, texto) {
  const m = missao(id);
  if (!m.previsoes.includes(texto)) m.previsoes.push(texto);
  if (m.previsoes.length > 12) m.previsoes.shift();
  salvar();
}

export function registrarPortfolio(id, { escolha, ok, primeira }) {
  const m = missao(id);
  let xp = 0;
  if (!m.portfolio) xp = ganhar(id, 10);
  if (!m.portfolio || (!m.portfolio.ok && ok)) m.portfolio = { escolha, ok, primeira, em: Date.now() };
  salvar();
  return xp;
}

export function concluirMissao(id) {
  const m = missao(id);
  // contagem de visitas da Code Fauna (GoatCounter): conta a primeira conclusão, só com o id da missão
  if (!m.concluida) globalThis.CodeFaunaMedicao?.evento('morpho-ux', 'licao_fim', id);
  m.concluida = true;
  m.concluidaEm = m.concluidaEm || Date.now();
  salvar();
}

export function salvarNota(id, texto) {
  E.notas[id] = texto; E.notasEm[id] = Date.now();
  salvar();
}

// Rubrica do GDD (cap. 09, de 0 a 3): ausente, inicial, adequado, transferível.
export function nivel(id, def) {
  const m = E.missoes[id];
  if (!m || !def) return 0;
  const etapas = def.etapas.map(e => m.etapas[e.id]).filter(Boolean);
  if (etapas.length < def.etapas.length) return 0;
  if (etapas.some(e => e.demo)) return 1;
  if (!m.transf || m.transf.demo || !m.portfolio || !m.portfolio.ok) return 2;
  return 3;
}

// Retomada: em que passo a pessoa parou dentro de uma missão, e o que as etapas guardaram
// (memória da missão, como os wireframes montados). Assim quem sai no meio não recomeça do zero.
export function salvarRetomada(id, passo, memoria) {
  const m = missao(id);
  try { m.retomada = { passo, memoria: JSON.parse(JSON.stringify(memoria || {})), em: Date.now() }; } catch { m.retomada = { passo, memoria: {}, em: Date.now() }; }
  E.ultima = id;
  salvar();
}
export function retomada(id) { return E.missoes[id]?.retomada || null; }
export function limparRetomada(id) {
  if (E.missoes[id]?.retomada) { delete E.missoes[id].retomada; E.missoes[id].semRetomada = Date.now(); salvar(); }
}
