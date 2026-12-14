// Morpho.ux: progresso e ajustes, guardados só no localStorage deste navegador.
// O formato tem número de versão; ao mudar a estrutura, acrescente uma migração em migrar().

const CHAVE = 'morpho-ux:v1';
const VERSAO = 1;

function novo() {
  return {
    versao: VERSAO,
    lang: null,
    viuAbertura: false,
    ajustes: { texto: 'normal', contraste: false, movimento: false, som: false },
    missoes: {}, // id -> {etapas:{}, transf:null, portfolio:null, erros:[], previsoes:[], concluida:false, xp:0}
    notas: {},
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

export function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    E = bruto ? migrar(JSON.parse(bruto)) : novo();
  } catch {
    disponivel = false;
    E = novo();
  }
  return E;
}
export function salvar() {
  if (!disponivel) return;
  try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch { disponivel = false; }
  aoSalvar();
}
export function estado() { return E; }

// ---------- progresso na nuvem (conta opcional) ----------
// Só o progresso vai para a conta: idioma e ajustes ficam neste navegador.
// O banco lê missoes.<id>.concluida para emitir o certificado (docs/certificados.md do hub).
export function progresso() {
  return { versao: VERSAO, missoes: E.missoes, notas: E.notas, xp: E.xp, ultima: E.ultima, viuAbertura: E.viuAbertura };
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
  if (ret && !concluida) out.retomada = ret; else delete out.retomada;
  return out;
}

export function juntarProgresso(nuvem) {
  if (!nuvem || typeof nuvem !== 'object') return false;
  const antes = JSON.stringify(progresso());
  const missoes = { ...(nuvem.missoes || {}) };
  Object.entries(E.missoes).forEach(([id, m]) => { missoes[id] = juntarMissao(m, missoes[id]); });
  const notas = { ...(nuvem.notas || {}) };
  Object.entries(E.notas).forEach(([id, n]) => { if (n && (!notas[id] || n.length >= notas[id].length)) notas[id] = n; });
  E.missoes = missoes; E.notas = notas;
  E.xp = Object.values(missoes).reduce((s, m) => s + (m.xp || 0), 0);
  E.ultima = E.ultima || nuvem.ultima || null;
  E.viuAbertura = !!(E.viuAbertura || nuvem.viuAbertura);
  salvar();
  return JSON.stringify(progresso()) !== antes;
}

// Ao sair da conta, o progresso dela sai deste navegador (fica guardado na nuvem).
export function limparProgresso() {
  const { lang, ajustes } = E;
  E = novo(); E.lang = lang; E.ajustes = ajustes; E.viuAbertura = true;
  salvar();
}
export function apagarTudo() {
  const lang = E.lang;
  E = novo();
  E.lang = lang;
  salvar();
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
  E.notas[id] = texto;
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
  if (E.missoes[id]?.retomada) { delete E.missoes[id].retomada; salvar(); }
}
