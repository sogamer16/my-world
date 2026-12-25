// Checks that would otherwise only be noticed by a visitor. Run with:  node --test tools/check.mjs
// (GitHub runs it on every change: .github/workflows/check.yml)
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(fileURLToPath(import.meta.url), '..', '..');
const D = await import(pathToFileURL(join(root, 'js/data.js')).href);
const { renderApp, slug } = await import(pathToFileURL(join(root, 'js/render.js')).href);
const read = (f) => readFileSync(join(root, f), 'utf8');
const names = D.quests.map((q) => q.name);

test('every project has what its card needs', () => {
  for (const q of D.quests) {
    for (const k of ['name', 'plain', 'role', 'summary']) assert.ok(q[k], `${q.name}: no ${k}`);
    assert.ok(q.objectives?.length, `${q.name}: no objectives`);
    assert.ok(Array.isArray(q.loot), `${q.name}: no loot`);
    assert.match(q.colour || '#2d2d35', /^#[0-9a-f]{6}$/i, `${q.name}: colour`);
  }
  assert.equal(new Set(names.map(slug)).size, names.length, 'two projects share an address');
});

test('every picture, logo and clip named in data.js is in assets/', () => {
  const files = [
    ...D.quests.flatMap((q) => [q.picture, q.logo && `logos/${q.logo}`, ...(q.media || []).map((m) => m.src)]),
    ...Object.values(D.aboutCards).map((a) => a.picture),
  ].filter(Boolean);
  for (const f of files) assert.ok(existsSync(join(root, 'assets', f)), `assets/${f} is missing`);
});

test('every real picture says what it shows', () => {
  for (const q of D.quests) for (const m of q.media || []) assert.ok(m.alt?.length > 10, `${q.name}: ${m.src} needs an alt`);
});

test('wallets and the tour only name cards that exist', () => {
  const lists = [D.tour, Object.keys(D.tourLines), ...Object.values(D.wallets).flatMap((w) => [w.cards, w.tour])];
  for (const n of lists.flat()) assert.ok(names.includes(n), `no project called "${n}"`);
});

test('links are complete addresses', () => {
  const hrefs = [...D.portals.map((p) => p.href), ...D.quests.flatMap((q) => [q.play, ...(q.links || []).map((l) => l.href), ...q.objectives.map((o) => o.play)])].filter(Boolean);
  for (const h of hrefs) assert.match(h, /^https:\/\/\S+$/, h);
});

test('the page renders every card once', () => {
  const html = renderApp(D);
  for (const id of [...names.map(slug), ...Object.keys(D.aboutCards)]) assert.equal(html.split(`id="${id}"`).length - 1, 1, id);
  assert.ok(html.includes(D.hero.pitch), 'the pitch is on the page');
});

test('index.html, the card pages and the sitemap match js/data.js (run node tools/build.mjs)', () => {
  const made = ['index.html', 'sitemap.xml', ...['card', 'for'].flatMap((d) => readdirSync(join(root, d)).map((n) => `${d}/${n}/index.html`))];
  const before = made.map(read);
  execFileSync(process.execPath, [join(root, 'tools/build.mjs')], { stdio: 'pipe' });
  made.forEach((f, i) => assert.equal(read(f) === before[i], true, `${f} was out of date`));
});

test('every file asks for the same version of the site\'s own files (run ./bump.sh)', () => {
  const files = ['index.html', ...['js', 'css'].flatMap((d) => readdirSync(join(root, d)).map((n) => `${d}/${n}`))];
  const seen = new Set(files.flatMap((f) => read(f).match(/\?v=\d+/g) || []));
  assert.equal(seen.size, 1, [...seen].join(' '));
  for (const f of files.filter((n) => n.endsWith('.js'))) for (const m of read(f).matchAll(/from '\.\/([\w-]+\.js)([^']*)'/g)) assert.ok(m[2], `${f} imports ${m[1]} without ?v=`);
  for (const n of readdirSync(join(root, 'js')).filter((x) => !['app.js', 'shapes.js'].includes(x))) assert.ok(read('index.html').includes(`js/${n}?v=`), `index.html does not preload js/${n}`);
});
