// Regenerates what is copied from js/data.js:
//   node tools/build.mjs        rewrites the <noscript> project list in index.html
//   node tools/build.mjs --pdf  also prints the plain CV (#summary) to cv.pdf (A4) with Playwright
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(fileURLToPath(import.meta.url), '..', '..');
const D = await import(pathToFileURL(join(root, 'js/data.js')).href);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const item = (q) => `<li><strong>${esc(q.name)}</strong> — ${esc(q.role)}</li>`;
const list = (h, qs) => `<h2>${h}</h2><ul>${qs.map(item).join('')}</ul>`;
const html = list('Experience', D.quests.filter((q) => q.experience)) + list('Projects', D.quests.filter((q) => !q.experience));

const file = join(root, 'index.html');
const src = readFileSync(file, 'utf8');
const out = src.replace(/(<!-- generated:start[^>]*-->\n)[\s\S]*?(<!-- generated:end -->)/, `$1${html}\n$2`);
if (out === src) console.log('index.html: noscript list already up to date');
else { writeFileSync(file, out); console.log('index.html: noscript list updated'); }

if (process.argv.includes('--pdf')) {
  // ES imports ignore NODE_PATH; require() honours it, so a global Playwright install works
  const { chromium } = (await import('node:module')).createRequire(import.meta.url)('playwright');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.pdf': 'application/pdf' };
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
  await page.goto(`http://localhost:${server.address().port}/#summary`);
  await page.waitForSelector('#summary article');
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: join(root, 'cv.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
  await browser.close(); server.close();
  console.log('cv.pdf written');
}
