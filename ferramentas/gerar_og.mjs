// Gera img/og.png (1200x630) a partir de ferramentas/og.html. Precisa do Playwright.
// Depois, o PNG foi reduzido para 256 cores com Pillow (quantize + optimize) para ficar leve.
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await p.goto(pathToFileURL(path.join(raiz, 'ferramentas/og.html')).href);
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(300);
await p.screenshot({ path: path.join(raiz, 'img/og.png') });
await b.close();
