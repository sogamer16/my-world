// Regenerates what is copied from js/data.js:
//   node tools/build.mjs        prerenders the page into index.html (for search engines and visitors without JavaScript)
//                               and writes a page for every card (card/…) and every job wallet (for/…), each with its own title and preview
//   node tools/build.mjs --share  also takes the preview pictures that messages and LinkedIn show (assets/share)
//   node tools/build.mjs --world also retakes the still pictures of the little world, shown until the 3D has loaded (assets/world)
//   node tools/build.mjs --pdf  also prints the page, in its print layout, to cv.pdf (A4) with Playwright
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(fileURLToPath(import.meta.url), '..', '..');
const D = await import(pathToFileURL(join(root, 'js/data.js')).href);
const { renderApp, slug, esc } = await import(pathToFileURL(join(root, 'js/render.js')).href);

const file = join(root, 'index.html');
const src = readFileSync(file, 'utf8');
const out = src.replace(/(<!-- app:start -->\n)[\s\S]*?(<!-- app:end -->)/, (_, a, b) => `${a}${renderApp(D)}\n${b}`);
if (out === src) console.log('index.html: prerendered page already up to date');
else { writeFileSync(file, out); console.log('index.html: prerendered page updated'); }

// ---------- a page for every card and every job wallet: index.html with another head, so a shared link shows the right thing
const SITE = 'https://sogamer16.github.io/my-world/', me = D.hero.name, body = renderApp(D);
const pages = [
  ...D.quests.map((q) => ({ path: `card/${slug(q.name)}`, name: q.name, about: `${q.proof ? `${q.proof}. ` : ''}${q.summary}` })),
  ...Object.entries(D.aboutCards).map(([id, a]) => ({ path: `card/${id}`, name: a.title, about: `${a.line}.` })),
].map((p) => ({ ...p, id: p.path.slice(5), title: `${p.name} · ${me}`, attr: 'data-card' }))
  .concat(Object.entries(D.wallets).map(([id, w]) => ({ path: `for/${id}`, id, title: `${w.title} · ${me}`, about: `${w.line}. My projects as cards you can open, and my CV to download.`, attr: 'data-wallet' })));
const swap = (html, find, to) => { if (!find.test(html)) throw new Error(`index.html has no ${find}`); return html.replace(find, () => to); };
for (const dir of ['card', 'for']) for (const old of (() => { try { return readdirSync(join(root, dir)); } catch { return []; } })()) if (!pages.some((p) => p.path === `${dir}/${old}`)) rmSync(join(root, dir, old), { recursive: true });
for (const p of pages) {
  const url = `${SITE}${p.path}/`, wallet = p.attr === 'data-wallet';
  let html = out;
  html = swap(html, /<html lang="en">/, `<html lang="en" ${p.attr}="${p.id}">`);
  html = swap(html, /<meta charset="utf-8">/, '<meta charset="utf-8">\n<base href="../../">');
  html = swap(html, /<title>.*<\/title>/, `<title>${esc(p.title)}</title>`);
  for (const [k, v] of [['name="description"', p.about], ['property="og:title"', p.title], ['property="og:description"', p.about], ['property="og:url"', url], ['property="og:image"', `${SITE}assets/share/${p.id}.jpg`]]) html = swap(html, new RegExp(`<meta ${k} content="[^"]*">`), `<meta ${k} content="${esc(v)}">`);
  // a job wallet is the same content in another order, so search engines are pointed to the main page
  if (!wallet) {
    html = swap(html, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`);
    const card = body.match(new RegExp(`<article class="proj [^"]*" id="${p.id}"[\\s\\S]*?</article>`))[0], id = body.match(/<div class="intro"[\s\S]*?\n  <\/div>/)[0];
    html = swap(html, /(?<=<!-- app:start -->\n)[\s\S]*?(?=<!-- app:end -->)/, `${id}\n    ${card}\n    <p><a class="btn" href="./">See all my cards</a></p>\n`);
  }
  mkdirSync(join(root, p.path), { recursive: true }); writeFileSync(join(root, p.path, 'index.html'), html);
}
writeFileSync(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', ...pages.filter((p) => p.attr === 'data-card').map((p) => `${p.path}/`)].map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`${pages.length} card and wallet pages written`);

const share = process.argv.includes('--share'), world = process.argv.includes('--world'), pdf = process.argv.includes('--pdf');
if (share || pdf || world) {
  // ES imports ignore NODE_PATH; require() honours it, so a global Playwright install works
  const { chromium } = createRequire(import.meta.url)('playwright');
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.pdf': 'application/pdf' };
  const server = createServer((req, res) => {
    try {
      const p = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
      const f = p.endsWith('/') ? `${p}index.html` : p;
      res.setHeader('content-type', types[extname(f)] || 'application/octet-stream');
      res.end(readFileSync(join(root, f)));
    } catch { res.statusCode = 404; res.end(); }
  }).listen(0);
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const site = `http://localhost:${server.address().port}/`;
  // the little world, standing still and facing you
  const still = async (s) => {
    await s.waitForSelector('.world.live', { state: 'attached', timeout: 60000 });
    await s.evaluate(() => { const w = document.querySelector('.world').world; Object.assign(w, { scale: 1, rested: true, turn: 0, spin: 0, lean: { x: 0, y: 0 }, tip: { x: 0, y: 0 }, pace() {}, step: () => false }); w.resize(); w.paint(5000, true); });
  };
  if (world) {
    await Promise.all([['poster', 1200, 800], ['poster-small', 390, 844]].map(async ([name, width, height]) => {
      const s = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 })).newPage();
      await s.goto(site); await still(s);
      const data = await s.evaluate(() => { const w = document.querySelector('.world').world; w.paint(5000, true); return w.r.domElement.toDataURL('image/webp', 0.86); });
      if (data.length < 30000) throw new Error(`${name}: the picture of the little world came out blank`);
      writeFileSync(join(root, `assets/world/${name}.webp`), Buffer.from(data.split(',')[1], 'base64'));
    }));
    console.log('pictures of the little world taken');
  }
  if (share) {
    mkdirSync(join(root, 'assets/share'), { recursive: true });
    const shots = [...pages, { path: '', id: '../og' }];
    const one = async (p) => {
      const card = p.attr === 'data-card';
      // a card is photographed close up on its own; a wallet as it looks on a laptop
      const own = await browser.newContext({ viewport: card ? { width: 550, height: 560 } : { width: 1200, height: 630 }, deviceScaleFactor: card ? 1200 / 550 : 1, reducedMotion: card ? 'reduce' : 'no-preference' }), s = await own.newPage(); // a window each: tabs behind another one stand still
      await s.goto(`${site}${p.path ? `${p.path}/` : ''}`); await s.evaluate(() => document.fonts.ready);
      if (card) {
        await s.addStyleTag({ content: '.bar,.bar *,.proj:not(.out),.proj:not(.out) *,.intro,.intro *{visibility:hidden!important}:root{--w:400px!important}.deck .out .p-slab{rotate:0 1 0 -9deg}.by{position:absolute;z-index:9;left:0;right:0;margin:0;text-align:center;font:600 13.5px/1 var(--display);color:#3a3a40}' });
        await s.setViewportSize({ width: 550, height: 580 }); // so the cards are laid out again at their new size
        await s.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok)))));
        await s.waitForSelector('.out .p-face.live');
        const top = () => s.evaluate(() => { const r = document.querySelector('.out .p-slab').getBoundingClientRect(); return Math.round(r.top + r.height / 2 - 134); });
        let at = NaN;
        for (let same = 0; same < 4;) { await s.waitForTimeout(200); const now = await top(); same = now === at ? same + 1 : 0; at = now; } // until it lies still
        await s.evaluate(([by, y]) => { const el = document.createElement('p'); el.className = 'by'; el.textContent = by; el.style.top = `${y}px`; document.body.append(el); }, [`${me} · ${D.hero.klass} student`, at + 267]);
        if (await top() !== at) throw new Error(`${p.id} moved while its picture was taken`);
        await s.screenshot({ path: join(root, `assets/share/${p.id}.jpg`), type: 'jpeg', quality: 86, clip: { x: 0, y: at, width: 550, height: 288.75 } });
      } else { await s.waitForTimeout(3500); await still(s); await s.screenshot({ path: join(root, `assets/share/${p.id}.jpg`), type: 'jpeg', quality: 86 }); }
      await own.close();
    };
    for (let i = 0; i < shots.length; i += 4) await Promise.all(shots.slice(i, i + 4).map(one)); // four at a time
    console.log(`${shots.length} preview pictures taken`);
  }
  if (!pdf) { await browser.close(); server.close(); process.exit(0); }
  const page = await browser.newPage();
  await page.goto(site);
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
