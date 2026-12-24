// Page behaviour: renders the CV from data.js, then lays it out as a wallet that fits one screen (no page scrolling).
import * as D from './data.js?v=107';
import { renderApp, slug } from './render.js?v=107';
import { initSentinel } from './sentinel.js?v=107';
import { Slab, after, before, clamp, hold, reduce, slabs, wake, watching } from './wallet.js?v=107';
import { moves, sway } from './moves.js?v=107';
import { Scene, layersOf } from './scene.js?v=107';

const app = document.getElementById('app');
app.innerHTML = renderApp(D);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
initSentinel($('#sentinel-demo'));

/* ---------- which cards belong to which tab ---------- */
const tabs = $$('.bar nav a'), hello = $('#contact'), pass = $('.idpass');
const views = { wallet: $$('#experience .proj, #wallet .proj'), 'more-work': $$('#more-work .proj'), about: $$('#about .proj'), contact: [] };
const cards = $$('.proj').map((el) => {
  const img = $('.p-thumb', el);
  return Object.assign(new Slab(el, $('.p-slab', el)), {
    front: $('.p-face', el), rear: $('.p-back', el), opener: $('.p-open', el), move: moves[el.id] || {}, art: img?.getAttribute('src').match(/art\/([\w-]+)\.webp/)?.[1],
    view: Object.keys(views).find((k) => views[k].includes(el)), w: 0, wTo: 0, h: 0, hTo: 0, begin: 0, beats: [],
  });
});
const cardOf = (el) => cards.find((c) => c.el === el);
const me = Object.assign(new Slab(pass, $('.id-slab')), { move: moves.me, begin: performance.now(), beats: [], h: 0 });
[...cards, me].forEach((c) => slabs.add(c));
const CARD = 85.6 / 53.98; // the shape of a real credit card
let view = 'wallet', out = null, tilt = null, W = 0, idW = 0, idHere = true;

/* ---------- live pictures: one for the ID pass, one for the card in your hand (or the front card of the stack) ---------- */
const scenes = [0, 1].map(() => new Scene({ still: reduce, ready: wake }));
const frontCard = () => out || cards.filter((c) => c.view === view).pop();
function stage() {
  if (idHere) scenes[0].on({ slab: me, host: $('.id-front', pass), name: 'me', move: me.move, size: () => [idW, me.h], up: false, begin: me.begin }); else scenes[0].off();
  const c = frontCard();
  if (c?.art) scenes[1].on({ slab: c, host: c.front, name: c.art, move: c.move, size: () => [c.w, c.h], up: c === out, begin: c.begin }); else scenes[1].off();
}
after.add((now) => scenes.forEach((s) => s.paint(now)));

/* ---------- on every frame: play the card's own moves, grow or shrink it, and let it sway while you look ---------- */
before.add((now, dt) => {
  let busy = false;
  for (const c of cards) {
    while (c.beats.length && now >= c.beats[0].at) c.beats.shift().go(c);
    if (c.beats.length) busy = true;
    if (c.h !== c.hTo || c.w !== c.wTo) {
      const k = 1 - Math.exp(-dt * 13), there = reduce || Math.abs(c.hTo - c.h) + Math.abs(c.wTo - c.w) < 0.8;
      sized(c, there ? c.wTo : c.w + (c.wTo - c.w) * k, there ? c.hTo : c.h + (c.hTo - c.h) * k); busy = true;
      if (c === out && c.h === c.hTo) long(); // it has stopped growing: fit the writing
    }
  }
  const live = frontCard(), look = watching() && !reduce;
  for (const c of [me, ...cards]) {
    const here = c === live || (c === me && idHere);
    if (!here || c.back) { c.lean = c === out && c.mouse ? c.mouse : { x: 0, y: 0 }; continue; } // words stay still
    const t = (now - c.begin) / 1000, ease = clamp((t - 0.9) / 1.6, 0, 1), i = (c.move.idle || sway)(t);
    c.lean = c.mouse || tilt || (look ? { x: i.x * ease, y: i.y * ease * (c === out || c === me ? 1 : 0.45) } : c.lean);
    if (look) busy = true;
  }
  return busy;
});
function sized(c, w, h) { c.w = w; c.h = h; Object.assign(c.turner.style, { width: `${w}px`, height: `${h}px`, marginLeft: `${(W - w) / 2}px` }); }
// stop whatever the card was doing on its own, because you took over
function settle(c) { c.beats = []; c.hold = null; c.to.ry = Math.round(c.to.ry / 180) * 180; }
function sides(c) { c.front.inert = c.back; c.rear.inert = !(c === out && c.back); }

/* ---------- the layout: every place is worked out from the height of the screen ---------- */
function layout(jump) {
  const H = app.clientHeight, wide = matchMedia('(min-width: 1040px)').matches;
  W = cards[0].el.offsetWidth;
  const face = W / CARD, mine = cards.filter((c) => c.view === view), n = mine.length;
  // the ID is the same card: upright beside the wallet on a wide screen, lying down on top of it on a phone
  me.h = wide ? Math.min(400 * CARD, H - 28) : W / CARD; idW = wide ? me.h / CARD : W;
  Object.assign(pass.style, { width: `${idW}px`, height: `${me.h}px`, marginLeft: wide ? `${400 - idW}px` : '' });
  idHere = wide || (view === 'wallet' && !out);
  me.to.y = idHere ? (wide ? 14 : 0) : -me.h - 60;
  pass.classList.toggle('away', !idHere); pass.inert = !idHere;

  const top = !wide && view === 'wallet' ? me.h + 26 : 16;
  const peek = clamp((H - top - face - 14) / Math.max(n - 1, 1), n > 6 ? 44 : 55, 84);
  mine.forEach((c, j) => c.el.classList.toggle('tight', !out && peek < 53 && j < n - 1));
  let i = 0;
  cards.forEach((c, k) => {
    const here = c.view === view, isOut = c === out;
    c.el.style.zIndex = isOut ? 1 : 10 + k;
    c.el.classList.toggle('away', !here); c.el.inert = !here;
    c.el.classList.toggle('tucked', here && !!out && !isOut);
    c.el.classList.toggle('out', isOut);
    c.opener.tabIndex = out && !isOut ? -1 : 0;
    c.opener.textContent = isOut ? `Turn over ${c.el.getAttribute('aria-label')}` : `Open ${c.el.getAttribute('aria-label')}`;
    c.hTo = isOut ? Math.min(H - 48, W * CARD) : face; // in the hand it stands up, so there is room for everything
    c.wTo = isOut ? Math.max(c.hTo / CARD, Math.min(W, 290)) : W; // (a very small screen keeps enough width to read)
    sides(c);
    if (!here) { c.to = { ...c.to, x: 0, y: H + 60, z: 0, s: 1, rx: -20, ry: 0 }; return; }
    if (isOut) c.to = { ...c.to, x: 0, y: 6, z: 0, s: 1, rx: 0 };
    else if (out) c.to = { x: 0, y: H - 34 + Math.min(i, 5) * 5, z: 0, s: 0.9 + Math.min(i, 5) * 0.012, rx: -24, ry: 0 };
    else c.to = { x: 0, y: top + i * peek, z: 0, s: 0.94 + (0.06 * (i + 1)) / n, rx: -13, ry: 0 };
    i++;
  });
  if (jump) [...cards, me].forEach((c) => { settle(c); c.jump(); if (c.hTo) sized(c, c.wTo, c.hTo); });
  stage(); long();
  wake();
}
// the writing is as large as the card has room for; only a page too long for its card scrolls, so elsewhere a swipe turns the card
function long() {
  if (!out) return;
  const p = $('.p-page:not([hidden])', out.el), box = p.parentElement;
  box.style.setProperty('--room', `${box.clientHeight}px`);
  p.classList.remove('long'); p.style.fontSize = '';
  if (p.matches('.p-media')) return;
  const fits = () => box.scrollHeight <= box.clientHeight + 1;
  for (let size = 1.35; size > 0.89; size -= 0.05) { p.style.fontSize = `${size}rem`; if (fits()) return; }
  p.style.fontSize = '';
  p.classList.toggle('long', !fits());
}
new ResizeObserver(() => layout(true)).observe(app);

/* ---------- taking a card out, turning it over and putting it back ---------- */
function takeOut(el) {
  const c = cardOf(el), now = performance.now();
  if (out && out !== c) { settle(out); out.feel = null; out.to.ry = 0; }
  if (c.view !== view) setView(c.view, true);
  out = c; page(el, 0); settle(c);
  c.to.ry = 0; c.begin = now; c.feel = c.move.feel || null; c.lean = { x: 0, y: 0 }; c.mouse = null;
  history.replaceState(null, '', `#${el.id}`);
  layout();
  if (!reduce) { // its own way out of the holder: see js/moves.js
    c.at.ry = -360; c.v.rx = -160;
    c.move.come?.(c);
    c.beats = (c.move.beats || []).map(([ms, go]) => ({ at: now + ms, go }));
  }
}
function flip(c, focus) {
  settle(c); c.feel = null; c.to.ry += 180; c.mouse = null; sides(c); long(); wake();
  if (focus) (c.back ? $('.p-flip', c.el) : c.opener).focus({ preventScroll: true });
}
function putBack(keepHash = false) {
  if (!out) return;
  const c = out; out = null; settle(c);
  c.feel = null; c.mouse = null; c.at.ry = c.angle.y; c.at.rx = c.angle.x; c.to.ry = 0; c.begin = performance.now();
  if (keepHash !== true) history.replaceState(null, '', location.pathname + location.search);
  layout();
}
function setView(id, quiet) {
  if (out && !quiet) putBack(true);
  view = id;
  tabs.forEach((a) => (a.hash === `#${id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  hello.classList.toggle('here', id === 'contact'); hello.inert = id !== 'contact';
  if (!quiet) {
    // new cards rise from below one after another
    cards.filter((c) => c.view === id).forEach((c, i) => { c.at.y = app.clientHeight + 40 + i * 70; c.at.rx = -40; c.begin = performance.now(); });
    history.replaceState(null, '', id === 'wallet' ? location.pathname + location.search : `#${id}`);
    layout();
  }
}
function step(by) {
  const mine = cards.filter((c) => c.view === view), next = mine[mine.indexOf(out) + by];
  if (next) { takeOut(next.el); next.opener.focus({ preventScroll: true }); }
}

cards.forEach((c) => hold(c, { can: () => c === out, grab: () => { settle(c); c.feel = null; }, down: putBack, turned: () => { sides(c); long(); } }));
document.addEventListener('click', (e) => {
  const tab = e.target.closest('.bar nav a, .brand, .skip');
  if (tab) { e.preventDefault(); setView(tab.closest('nav') ? tab.hash.slice(1) : 'wallet'); return; }
  const el = e.target.closest('.proj'), c = el && cardOf(el);
  if (!c || c.turner.dataset.dragged) return;
  if (e.target.closest('[data-done]')) { putBack(); c.opener.focus({ preventScroll: true }); return; }
  if (e.target.closest('.p-flip')) { flip(c, true); return; }
  if (!e.target.closest('.p-open')) return;
  if (c === out) flip(c, e.detail === 0); // e.detail is 0 when it was the keyboard
  else if (out) putBack(); // the bunch at the bottom puts the card back, as in Wallet
  else takeOut(el);
});
document.addEventListener('keydown', (e) => {
  if ($('#big').open) return;
  const tab = e.target.closest?.('[role="tab"]');
  const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (tab && by) { const all = $$('[role="tab"]', tab.parentElement), i = (all.indexOf(tab) + by + all.length) % all.length; page(tab.closest('.proj'), i); long(); all[i].focus(); return; }
  if (by && out && e.target.closest?.('.p-open')) { e.preventDefault(); step(by); }
  if (e.key === 'Escape' && out) { const s = out.opener; putBack(); s.focus({ preventScroll: true }); }
});

/* ---------- the back shows one page at a time ---------- */
function page(el, n) {
  $$('.p-page', el).forEach((p, i) => { p.hidden = i !== n; });
  $$('[role="tab"]', el).forEach((t, i) => { t.setAttribute('aria-selected', String(i === n)); t.tabIndex = i === n ? 0 : -1; });
}
$$('.p-tabs, .p-open, .p-done, .p-flip').forEach((t) => { t.hidden = false; });
cards.forEach((c) => page(c.el, 0));
document.addEventListener('click', (e) => {
  const t = e.target.closest('[role="tab"]');
  if (t) { page(t.closest('.proj'), $$('[role="tab"]', t.parentElement).indexOf(t)); long(); }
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
const turned = () => { const { back } = me; faces[0].inert = back; faces[1].inert = !back; };
$$('.id-flip', pass).forEach((b, i) => {
  b.hidden = false;
  b.addEventListener('click', () => { me.to.ry += 180; turned(); me.mouse = null; wake(); $('.id-flip', faces[i === 0 ? 1 : 0]).focus({ preventScroll: true }); });
});
turned();
hold(me, { turned });

/* ---------- on phones that allow it, the cards lean as the phone does ---------- */
let level = null;
if (!reduce) addEventListener('deviceorientation', (e) => {
  if (e.beta === null || e.gamma === null) return;
  level ??= { b: e.beta, g: e.gamma };
  level.b += (e.beta - level.b) * 0.02; level.g += (e.gamma - level.g) * 0.02; // however you hold it slowly becomes level
  const x = clamp((level.b - e.beta) * 0.6, -14, 14), y = clamp((e.gamma - level.g) * 0.9, -20, 20);
  if (Math.hypot(x, y) > 1.5) tilt = { x, y }; else tilt = null; // lying still, it sways on its own
});
const ask = $('[data-tilt]'); // iPhones want to be asked first
if (!reduce && typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) {
  ask.hidden = false;
  ask.addEventListener('click', () => DeviceOrientationEvent.requestPermission().then(() => { ask.hidden = true; }, () => { ask.hidden = true; }));
}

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

/* ---------- have the layers of the cards in view ready before they are asked for ---------- */
if (!navigator.connection?.saveData) addEventListener('load', () => setTimeout(async () => {
  for (const c of cards.filter((x) => x.view === 'wallet' && x.art)) await layersOf(c.art).catch(() => {});
}, 1200));
document.addEventListener('pointerdown', (e) => { const c = cardOf(e.target.closest?.('.proj')); if (c?.art) layersOf(c.art).catch(() => {}); }, { passive: true });
