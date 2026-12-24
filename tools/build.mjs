// Regenerates what is copied from js/data.js:
//   node tools/build.mjs        prerenders the page into index.html (for search engines and visitors without JavaScript)
//   node tools/build.mjs --pdf  also prints the page, in its print layout, to cv.pdf (A4) with Playwright
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(fileURLToPath(import.meta.url), '..', '..');
const D = await import(pathToFileURL(join(root, 'js/data.js')).href);
const { renderApp } = await import(pathToFileURL(join(root, 'js/render.js')).href);

const file = join(root, 'index.html');
const src = readFileSync(file, 'utf8');
const out = src.replace(/(<!-- app:start -->\n)[\s\S]*?(<!-- app:end -->)/, (_, a, b) => `${a}${renderApp(D)}\n${b}`);
if (out === src) console.log('index.html: prerendered page already up to date');
else { writeFileSync(file, out); console.log('index.html: prerendered page updated'); }

if (process.argv.includes('--pdf')) {
  // ES imports ignore NODE_PATH; require() honours it, so a global Playwright install works
  const { chromium } = createRequire(import.meta.url)('playwright');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.pdf': 'application/pdf' };
  const server = createServer((req, res) => {
    try {
      const p = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
      const f = p === '/' ? '/index.html' : p;
      res.setHeader('content-type', types[extname(f)] || 'application/octet-stream');
      res.end(readFileSync(join(root, f)));
    } catch { res.statusCode = 404; res.end(); }
  }).listen(0);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.waitForSelector('.proj');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint'))); // opens every project, as printing does
  await page.emulateMedia({ media: 'print' });
  // the CV's own typefaces, or no new PDF at all
  const faces = await page.evaluate(async () => (await Promise.all(['400 12px Spectral', '600 12px Spectral', 'italic 400 12px Spectral', '700 12px Cinzel'].map((f) => document.fonts.load(f).catch(() => [])))).every((f) => f.length));
  if (!faces) { console.error('The CV fonts did not load, so cv.pdf was left as it was. Please run this again.'); process.exit(1); }
  await page.pdf({ path: join(root, 'cv.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
  await browser.close(); server.close();
  console.log('cv.pdf written');
}
