// Cuidados de todas as telas: duplo clique em Verificar não pula a explicação, o recado de progresso que não está sendo
// guardado aparece na hora e quem abre uma parte fechada fica sabendo por que voltou ao mapa.
// Uso: node testes/cuidados.mjs http://localhost:8000/   (servidor na raiz do repositório)
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = (process.argv[2] || 'http://localhost:8000/').replace(/\/?$/, '/');
let falhas = 0, oks = 0;
const ok = (cond, msg) => { if (cond) oks++; else { falhas++; console.log('  FALHOU:', msg); } };
const b = await chromium.launch();
async function abrir(cheio, celular) {
  const ctx = await b.newContext({ viewport: celular ? { width: 390, height: 844 } : { width: 1280, height: 900 }, hasTouch: !!celular, locale: 'pt-BR', serviceWorkers: 'block' });
  await ctx.route(u => !u.href.startsWith(BASE), r => r.abort());
  if (cheio) await ctx.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('cheio', 'QuotaExceededError'); }; });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => ok(false, `erro na página: ${e.message}`));
  await p.goto(BASE, { waitUntil: 'load' }); await p.waitForFunction(() => window.Cuidados && document.body.innerText.length > 80); await p.waitForTimeout(400);
  return p;
}
// Dois botões de teste no mesmo lugar: o primeiro dá lugar ao segundo, como Verificar e Continuar.
const trocar = p => p.evaluate(() => {
  document.getElementById('prova')?.remove(); window.cliques = [];
  const caixa = document.createElement('div'); caixa.id = 'prova'; caixa.style.cssText = 'position:fixed;left:40%;top:40%;z-index:99999'; document.body.append(caixa);
  const por = (nome, depois) => { const x = document.createElement('button'); x.textContent = nome; x.style.cssText = 'width:120px;height:60px'; x.onclick = () => { window.cliques.push(nome); depois?.(); }; caixa.replaceChildren(x); x.focus(); };
  por('Verificar', () => por('Seguir'));
});
const cliques = p => p.evaluate(() => window.cliques.join('>'));
{
  const p = await abrir();
  ok(!await p.locator('.recado-geral').count(), 'sem recado quando está tudo certo');
  await trocar(p); await p.locator('#prova button').dblclick(); ok(await cliques(p) === 'Verificar', `duplo clique em Verificar não aciona o Seguir (${await cliques(p)})`);
  await p.waitForTimeout(600); await p.locator('#prova button').click(); ok(await cliques(p) === 'Verificar>Seguir', 'um clique separado aciona o Seguir');
  await trocar(p); await p.keyboard.down('Enter'); for (let i = 0; i < 5; i++) await p.keyboard.down('Enter'); await p.keyboard.up('Enter');
  ok(await cliques(p) === 'Verificar', `Enter segurado vale uma vez só (${await cliques(p)})`);
  await p.evaluate(() => { const c = document.getElementById('prova'); window.cliques = []; const x = document.createElement('button'); x.textContent = '+'; x.onclick = () => window.cliques.push('+'); c.replaceChildren(x); });
  await p.locator('#prova button').dblclick(); ok(await cliques(p) === '+>+', 'dois cliques rápidos no mesmo botão continuam valendo dois');
  await p.context().close();
}
{
  const p = await abrir(false, true);
  await p.evaluate(() => { window.cliques = []; const c = document.createElement('div'); c.id = 'prova'; c.style.cssText = 'position:fixed;left:10%;top:40%;z-index:99999;display:flex'; for (const n of ['a', 'b']) { const x = document.createElement('button'); x.textContent = n; x.style.cssText = 'width:90px;height:60px'; x.onclick = () => window.cliques.push(n); c.append(x); } document.body.append(c); });
  const q = await p.locator('#prova').boundingBox(); await p.touchscreen.tap(q.x + 45, q.y + 30); await p.touchscreen.tap(q.x + 135, q.y + 30); await p.waitForTimeout(200);
  ok(await cliques(p) === 'a>b', `no celular, tocar rápido em dois botões vizinhos vale os dois (${await cliques(p)})`);
  await p.context().close();
}
{
  const p = await abrir(true), r = p.locator('.recado-geral'); await r.waitFor().catch(() => {});
  ok(/não está guardando/.test(await r.innerText().catch(() => '')), 'armazenamento cheio: o recado aparece na hora');
  await r.locator('button').click().catch(() => {}); ok(!await r.count(), 'o recado fecha'); await p.context().close();
}
await b.close();
console.log(`cuidados: ${oks} verificações certas, ${falhas} falhas`);
process.exit(falhas ? 1 : 0);
