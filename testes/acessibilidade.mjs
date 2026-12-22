// Auditoria automática de acessibilidade do Morpho.ux com axe-core (regras WCAG 2.0, 2.1 e 2.2 A/AA e boas práticas).
// Abre as telas do jogo no Chromium, no computador, num celular emulado e numa tela de 320 px, e confere também
// rolagem horizontal (reflow) e alvos de toque menores que 24 px (links no meio do texto são exceção da WCAG 2.5.8).
// Não substitui teste com leitor de tela nem com pessoas. Detalhes em ACESSIBILIDADE.md.
//
// Uso, com o jogo servido localmente (python -m http.server 8000):
//   npm i --no-save playwright axe-core
//   node testes/acessibilidade.mjs [http://localhost:8000/]
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = process.argv[2] || 'http://localhost:8000/';
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

let problemas = 0;
async function auditar(p, nome) {
  await p.waitForTimeout(300);
  await p.addScriptTag({ content: AXE });
  const v = await p.evaluate(async tags => (await axe.run(document, { runOnly: { type: 'tag', values: tags } })).violations.map(x => `${x.impact} ${x.id}: ${x.nodes.slice(0, 3).map(n => n.target.join(' ')).join(', ')}`), TAGS);
  const sobra = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const pequenos = await p.evaluate(() => [...document.querySelectorAll('button,a,summary,input,select,[role=button],[role=tab]')].filter(e => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && s.visibility !== 'hidden' && (r.width < 24 || r.height < 24) && !e.closest('p, li, td, dd, figcaption') && !(e.tagName === 'INPUT' && e.closest('label')); }).map(e => (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30)));
  // A página corta o que passa da borda (overflow-x: clip), então a rolagem não acusa texto cortado: confere os textos e botões um a um.
  const cortados = await p.evaluate(() => [...document.querySelectorAll('main h1, main h2, main h3, main p, main li, main a, main button')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > document.documentElement.clientWidth + 1 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[aria-hidden=true], .visualmente-oculto') && ![...function* (x) { while ((x = x.parentElement)) yield x; }(e)].some(x => ['auto', 'scroll'].includes(getComputedStyle(x).overflowX)); }).map(e => (e.textContent || e.tagName).trim().slice(0, 40)));
  const erros = [...v, ...(sobra > 0 ? [`rolagem horizontal de ${sobra}px`] : []), ...cortados.map(x => `texto cortado na borda da tela: ${x}`), ...pequenos.map(x => `alvo menor que 24px: ${x}`)];
  problemas += erros.length;
  console.log(`${erros.length ? '✗' : '✓'} ${nome}`); erros.forEach(e => console.log('    ' + e));
}
// O jogo sem rede de terceiros: CDNs (Supabase, fontes) ficam de fora, como quem joga sem conta.
async function novaPagina(b, opts) {
  const ctx = await b.newContext({ ...opts, bypassCSP: true });
  await ctx.route(u => !u.href.startsWith(BASE), r => r.abort());
  const p = await ctx.newPage();
  p.on('pageerror', e => { problemas++; console.log('    erro de JavaScript: ' + e.message); });
  return p;
}
const MODOS = [['computador', { viewport: { width: 1280, height: 900 } }], ['celular', devices['iPhone 13']], ['320 px', { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true }]];
const RAIZ = new URL('..', import.meta.url);
const MODULOS = JSON.parse(readFileSync(new URL('conteudo/modulos.json', RAIZ), 'utf8'));

// Avança pela missão: "Continuar" quando houver; senão marca a primeira opção e verifica.
async function avancar(p, vezes) {
  for (let i = 0; i < vezes; i++) {
    const c = p.locator('main button:has-text("Continuar"):visible:not([disabled])');
    if (await c.count()) { await c.first().click(); await p.waitForTimeout(150); continue; }
    const op = p.locator('main input[type=radio]:visible:not([disabled]), main input[type=checkbox]:visible:not([disabled])');
    if (await op.count()) { await op.first().check().catch(() => {}); }
    const v = p.locator('main button:has-text("Verificar"):visible:not([disabled])');
    if (await v.count()) { await v.first().click(); await p.waitForTimeout(150); continue; }
    break;
  }
}

const b = await chromium.launch();
for (const [modo, opts] of MODOS) {
  console.log(`\n== ${modo}`);
  const p = await novaPagina(b, opts);
  await p.goto(BASE); await p.waitForTimeout(800); await auditar(p, 'abertura (primeira visita)');
  for (const [rota, nome] of [['estudio', 'estúdio'], ['estudio/pesquisa', 'estúdio: por dentro da sala de pesquisa'], ['estudio/testes', 'estúdio: por dentro do laboratório de testes'], ['modulo/2', 'ficha de módulo'], ['portfolio', 'portfólio'], ['biblioteca', 'biblioteca'], ['sobre', 'sobre'], ['certificado', 'certificado']]) {
    await p.goto(BASE + '#/' + rota); await p.waitForTimeout(500); await auditar(p, nome);
  }
  for (const id of MODULOS.ordemSugerida) {
    await p.goto(BASE + '#/missao/' + id); await p.waitForTimeout(500); await auditar(p, `missão ${id}: abertura`);
    await avancar(p, 3); await auditar(p, `missão ${id}: etapa`);
  }
  await p.goto(BASE + '#/estudio'); await p.waitForTimeout(300);
  await p.locator('[data-lang=en], button:has-text("English")').first().click().catch(() => {});
  await p.waitForTimeout(300); await auditar(p, 'estúdio em inglês');
  await p.goto(BASE + 'modulos/wireframe/'); await p.waitForTimeout(400); await auditar(p, 'página de módulo (modulos/wireframe/)');
}
await b.close();
console.log(problemas ? `\n${problemas} problema(s) de acessibilidade.` : '\nNenhum problema encontrado.');
process.exit(problemas ? 1 : 0);
