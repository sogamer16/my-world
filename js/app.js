// Page behaviour: renders the CV from data.js, then lays it out as a wallet that fits one screen (no page scrolling).
import * as D from './data.js?v=97';
import { renderApp, slug } from './render.js?v=97';
import { initSentinel } from './sentinel.js?v=97';
import { Slab, clamp, hold, makeDepth, reduce, slabs, wake } from './wallet.js?v=97';

const app = document.getElementById('app');
app.innerHTML = renderApp(D);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
initSentinel($('#sentinel-demo'));

/* ---------- which cards belong to which tab ---------- */
const tabs = $$('.bar nav a'), hello = $('#contact'), pass = $('.idpass');
const views = { wallet: $$('#experience .proj, #wallet .proj'), 'more-work': $$('#more-work .proj'), about: $$('#about .proj'), contact: [] };
const cards = $$('.proj').map((el) => Object.assign(new Slab(el, $('summary', el)), { el, view: Object.keys(views).find((k) => views[k].includes(el)) }));
const cardOf = (el) => cards.find((c) => c.el === el);
const me = new Slab(pass, $('.id-slab'));
[...cards, me].forEach((c) => slabs.add(c));
const depth = reduce ? null : makeDepth();
let view = 'wallet', out = null;

// how tall the open sheet would like to be
function need() {
  if (!out) return 0;
  const body = $('.p-body', out.el), p = $('.p-page:not([hidden])', body);
  if (p.matches('.p-media')) return Math.min(app.clientHeight * 0.55, 330);
  return body.offsetHeight - p.clientHeight + p.scrollHeight + 1;
}
/* ---------- the layout: every place is worked out from the height of the screen ---------- */
function layout(jump) {
  const H = app.clientHeight, wide = matchMedia('(min-width: 1040px)').matches;
  const width = cards[0].el.offsetWidth, face = width / 1.586;
  const mine = cards.filter((c) => c.view === view), n = mine.length;
  const openFace = Math.round(clamp(H - 12 - 48 - need(), 62, Math.min(face, H * 0.42))); // a long page gets more room, the picture less
  const idFull = pass.offsetWidth * 1.19, room = H - 18 - 54 * 4 - 40;
  const idH = wide ? Math.min(600, H - 28) : room >= idFull ? idFull : clamp(H * 0.36, 176, 230);
  app.style.setProperty('--open-face', `${openFace}px`);
  app.style.setProperty('--sheet', `${H - openFace - 12 - 42}px`);
  pass.style.height = `${idH}px`;
  const idHere = wide || (view === 'wallet' && !out);
  me.to.y = idHere ? (wide ? 14 : 0) : -idH - 60;
  pass.classList.toggle('away', !idHere);

  const top = !wide && view === 'wallet' ? idH + 26 : 16;
  const peek = clamp((H - top - face - 14) / Math.max(n - 1, 1), n > 6 ? 44 : 55, 84);
  mine.forEach((c, j) => c.el.classList.toggle('tight', !out && peek < 53 && j < n - 1));
  out?.el.classList.toggle('slim', openFace < 150);
  let i = 0;
  cards.forEach((c, k) => {
    const here = c.view === view, isOut = c === out;
    c.el.style.zIndex = isOut ? 1 : 10 + k;
    c.el.classList.toggle('away', !here);
    c.el.classList.toggle('tucked', here && !!out && !isOut);
    c.turner.tabIndex = !here || (out && !isOut) ? -1 : 0;
    if (!here) { c.to = { ...c.to, y: H + 60, z: 0, s: 1, rx: -20, ry: 0 }; return; }
    if (isOut) c.to = { ...c.to, y: 6, z: 0, s: 1, rx: 0 };
    else if (out) c.to = { y: H - 34 + Math.min(i, 5) * 5, z: 0, s: 0.9 + Math.min(i, 5) * 0.012, rx: -24, ry: 0 };
    else c.to = { y: top + i * peek, z: 0, s: 0.94 + (0.06 * (i + 1)) / n, rx: -13, ry: 0 };
    i++;
  });
  if (jump) [...cards, me].forEach((c) => c.jump());
  wake();
}
new ResizeObserver(() => layout(true)).observe(app);

/* ---------- taking a card out and putting it back ---------- */
function takeOut(el) {
  const c = cardOf(el);
  if (out && out !== c) { out.el.open = false; out.to.ry = 0; }
  if (c.view !== view) setView(c.view, true);
  out = c; el.open = true; page(el, 0);
  if (!reduce) { c.at.ry -= 360; c.v.rx = -160; } // it spins once as it comes out of the holder
  c.to.ry = 0;
  depth?.on(c, $('img.p-thumb', el));
  history.replaceState(null, '', `#${el.id}`);
  layout();
}
function putBack(keepHash = false) {
  if (!out) return;
  const c = out; out = null;
  c.el.open = false; c.at.ry = c.angle.y; c.to.ry = 0;
  depth?.off();
  if (!keepHash) history.replaceState(null, '', location.pathname + location.search);
  layout();
}
function setView(id, quiet) {
  if (out && !quiet) putBack(true);
  view = id;
  tabs.forEach((a) => (a.hash === `#${id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  hello.classList.toggle('here', id === 'contact'); hello.inert = id !== 'contact';
  if (!quiet) {
    // new cards rise from below one after another
    cards.filter((c) => c.view === id).forEach((c, i) => { c.at.y = app.clientHeight + 40 + i * 70; c.at.rx = -40; });
    history.replaceState(null, '', id === 'wallet' ? location.pathname + location.search : `#${id}`);
    layout();
  }
}
function step(by) {
  const mine = cards.filter((c) => c.view === view), next = mine[mine.indexOf(out) + by];
  if (next) { takeOut(next.el); next.turner.focus({ preventScroll: true }); }
}

cards.forEach((c) => hold(c, { can: () => c === out, down: putBack }));
document.addEventListener('click', (e) => {
  const tab = e.target.closest('.bar nav a, .brand, .skip');
  if (tab) { e.preventDefault(); setView(tab.closest('nav') ? tab.hash.slice(1) : 'wallet'); return; }
  const s = e.target.closest('.proj > summary');
  if (!s) return;
  e.preventDefault();
  if (s.dataset.dragged) return;
  if (out) putBack(); else takeOut(s.parentElement); // the bunch at the bottom puts the card back, as in Wallet
});
document.addEventListener('keydown', (e) => {
  if ($('#big').open) return;
  const tab = e.target.closest?.('[role="tab"]');
  const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (tab && by) { const all = $$('[role="tab"]', tab.parentElement), i = (all.indexOf(tab) + by + all.length) % all.length; page(tab.closest('.proj'), i); layout(); all[i].focus(); return; }
  if (by && out && e.target.closest?.('.proj > summary')) { e.preventDefault(); step(by); }
  if (e.key === 'Escape' && out) { const s = out.turner; putBack(); s.focus({ preventScroll: true }); }
});

/* ---------- the sheet shows one page at a time ---------- */
function page(el, n) {
  $$('.p-page', el).forEach((p, i) => { p.hidden = i !== n; });
  $$('[role="tab"]', el).forEach((t, i) => { t.setAttribute('aria-selected', String(i === n)); t.tabIndex = i === n ? 0 : -1; });
}
$$('.p-tabs').forEach((t) => { t.hidden = false; });
cards.forEach((c) => page(c.el, 0));
document.addEventListener('click', (e) => {
  const t = e.target.closest('[role="tab"]');
  if (t) { page(t.closest('.proj'), $$('[role="tab"]', t.parentElement).indexOf(t)); layout(); }
});

/* ---------- games and the demo get the whole screen ---------- */
const big = $('#big'), slot = $('.big-slot', big), demo = $('#sentinel-demo');
function enlarge(title, content) { $('#big-title').textContent = title; slot.replaceChildren(content); big.showModal(); }
big.addEventListener('close', () => { $('.demo-home').append(demo); slot.replaceChildren(); });
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) big.close();
  if (e.target.closest('[data-demo]')) enlarge('Sentinel: send this pretend transformer a command', demo);
  const play = e.target.closest('[data-play]');
  if (play) {
    const f = document.createElement('iframe');
    Object.assign(f, { src: play.dataset.play, title: `Play ${play.dataset.title}`, allow: 'fullscreen; autoplay; gamepad', allowFullscreen: true });
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-pointer-lock allow-popups allow-forms');
    enlarge(play.dataset.title, f);
  }
});
$$('[data-demo]').forEach((b) => { b.hidden = false; });

/* ---------- the ID pass turns over like the others ---------- */
const faces = $$('.id-face', pass);
const turned = (back) => { faces[0].inert = back; faces[1].inert = !back; };
$$('.id-flip', pass).forEach((b, i) => {
  b.hidden = false;
  b.addEventListener('click', () => { me.to.ry += 180; turned(i === 0); wake(); $('.id-flip', faces[i === 0 ? 1 : 0]).focus({ preventScroll: true }); });
});
turned(false);
hold(me, { turned });

/* ---------- on phones that allow it, the cards lean as the phone does ---------- */
let level = null;
if (!reduce) addEventListener('deviceorientation', (e) => {
  if (e.beta === null || e.gamma === null) return;
  level ??= { b: e.beta, g: e.gamma };
  level.b += (e.beta - level.b) * 0.02; level.g += (e.gamma - level.g) * 0.02; // however you hold it slowly becomes level
  const lean = { x: clamp((level.b - e.beta) * 0.5, -10, 10), y: clamp((e.gamma - level.g) * 0.7, -14, 14) };
  const c = out || me;
  if (Math.hypot(lean.x - c.lean.x, lean.y - c.lean.y) > 0.4) { c.lean = lean; wake(); }
});

/* ---------- save my details to your contacts ---------- */
const vcard = $('[data-vcard]');
vcard.hidden = false;
vcard.addEventListener('click', () => {
  const [first, ...rest] = D.hero.name.split(' ');
  const card = ['BEGIN:VCARD', 'VERSION:3.0', `N:${rest.join(' ')};${first};;;`, `FN:${D.hero.name}`, `TITLE:${D.hero.klass} student`, `ORG:${D.hero.guild}`,
    `EMAIL:${D.email.join('@')}`, ...D.portals.map((p) => `URL:${p.href}`), `URL:${location.origin}${location.pathname}`, 'END:VCARD'].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([card], { type: 'text/vcard' }));
  link.download = `${D.hero.name.replace(/\s+/g, '-').toLowerCase()}.vcf`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

/* ---------- "tell me about a problem": opens the visitor's own email app, nothing is sent from here ---------- */
const form = $('#note'), text = $('#note-text'), send = $('#note-send'), mail = D.email.join('@');
form.hidden = false;
const upd = () => { send.href = `mailto:${mail}?subject=${encodeURIComponent('Saw your site')}&body=${encodeURIComponent(text.value)}`; };
text.addEventListener('input', upd); upd();

/* ---------- links such as #sentinel (or the old #quests/sentinel) open that card ---------- */
function fromHash() {
  const id = slug(decodeURIComponent(location.hash.slice(1)).replace(/^quests\//, ''));
  const to = { demo: 'sentinel', projects: 'wallet', games: 'more-work', hardware: 'wallet', software: 'wallet' }[id] || id; // links from earlier versions
  if (views[to]) { if (to !== view) setView(to); return; }
  const el = document.getElementById(to);
  if (el?.matches('.proj') && out?.el !== el) takeOut(el);
}
addEventListener('hashchange', fromHash);
document.documentElement.classList.add('deck');
setView('wallet', true); layout(true);
if (!reduce && !location.hash) { cards.filter((c) => c.view === view).forEach((c, i) => { c.at.y += 160 + i * 60; c.at.rx = -45; }); me.at.ry = -50; wake(); }
fromHash();

/* ---------- printing gives the CV: every card open, restored afterwards ---------- */
let before = [];
addEventListener('beforeprint', () => { before = $$('details').map((d) => d.open); $$('details').forEach((d) => { d.open = true; }); });
addEventListener('afterprint', () => { $$('details').forEach((d, i) => { d.open = before[i]; }); });
