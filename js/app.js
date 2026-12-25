// Page behaviour: renders the CV from data.js, then lays it out as a wallet that fits one screen (no page scrolling).
import * as D from './data.js?v=135';
import { renderApp, slug } from './render.js?v=135';
import { initSentinel } from './sentinel.js?v=135';
import { Slab, elastic, after, before, clamp, hold, reduce, slabs, wake, watching } from './wallet.js?v=135';
import { moves, sway } from './moves.js?v=135';
import { Scene } from './scene.js?v=135';
import { Tour } from './tour.js?v=135';
import { count, startCount } from './count.js?v=135';

/* ---------- addresses: every card and every job wallet has its own page (tools/build.mjs writes them) ---------- */
const ROOT = new URL('../', import.meta.url).href;
const base = document.querySelector('base') || document.head.appendChild(document.createElement('base'));
base.href = ROOT; // the address bar changes as cards open, and links and pictures must not follow it
const { wallet: job, card: asked } = document.documentElement.dataset; // set on those pages
const mix = D.wallets[job], HOME = mix ? `${ROOT}for/${job}/` : ROOT;
const visit = (path = '') => history.replaceState(null, '', path && !path.startsWith('#') ? ROOT + path : HOME + (path || location.search));

const app = document.getElementById('app');
const hint = Object.assign(document.createElement('p'), { className: 'hint' }); hint.setAttribute('aria-hidden', 'true'); // the buttons a screen reader meets already say this
app.innerHTML = renderApp(D);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
initSentinel($('#sentinel-demo'));

/* ---------- which cards belong to which tab ---------- */
const tabs = $$('.bar nav a'), hello = $('#contact'), pass = $('.idpass');
// a job wallet puts other cards on top. Printing puts them all back first, so the CV on paper is always the same
const spots = $$('#experience .proj, #wallet .proj, #more-work > *').map((el) => [el, el.parentElement]);
const sort = (print) => {
  if (!mix) return;
  spots.forEach(([el, home]) => home.append(el));
  if (!print) { $('#more-work').prepend(...$$('#experience .proj, #wallet .proj')); $('#wallet').append(...mix.cards.map((n) => document.getElementById(slug(n)))); }
};
sort(); addEventListener('beforeprint', () => sort(true)); addEventListener('afterprint', () => sort());
const views = { wallet: $$('#experience .proj, #wallet .proj'), 'more-work': $$('#more-work .proj'), about: $$('#about .proj'), contact: [] };
const cards = Object.values(views).flat().map((el) => {
  const img = $('.p-thumb', el);
  return Object.assign(new Slab(el, $('.p-slab', el)), {
    front: $('.p-face', el), rear: $('.p-back', el), opener: $('.p-open', el), move: moves[el.id] || {}, art: img?.getAttribute('src').match(/art\/([\w-]+)\.webp/)?.[1],
    view: Object.keys(views).find((k) => views[k].includes(el)), begin: 0,
  });
});
const cardOf = (el) => cards.find((c) => c.el === el);
const me = Object.assign(new Slab(pass, $('.id-slab')), { move: {}, begin: performance.now(), h: 0 });
[...cards, me].forEach((c) => slabs.add(c));
const CARD = 85.6 / 53.98; // the shape of a real credit card
let view = 'wallet', out = null, tilt = null, W = 0, idW = 0, idHere = true;

/* ---------- the live picture is on the card in your hand, or on the front card of the stack ---------- */
const scene = new Scene({ still: reduce, ready: wake });
let leaving = null; // the card going back keeps its live picture until it has landed
const frontCard = () => out || leaving || cards.filter((c) => c.view === view).pop();
function stage() {
  const c = frontCard();
  if (c?.art) scene.on({ slab: c, host: c.front, name: c.art, move: c.move, size: () => [W, W / CARD], up: c === out, begin: c.begin, map: c.el.style.getPropertyValue('--map').split(' ').map((n) => parseFloat(n) / 100) }); else scene.off();
}
after.add((now) => scene.paint(now));

/* ---------- on every frame: the slight turn of a card coming out, and a slow breath while you look ---------- */
const TURN = -24; // degrees: enough to see its edge, and so that it has another side
before.add((now, dt) => {
  let busy = false;
  for (const c of cards) {
    if (c.outFor === undefined) continue;
    c.outFor += dt / 0.62; const k = c.outFor; // counted in drawn time, so a slow frame can't make it jump
    if (k < 1 && !reduce) { c.turn = TURN * Math.sin(Math.PI * k * (2 - k)); busy = true; } else { c.turn = 0; c.outFor = undefined; }
  }
  const live = frontCard(), look = watching() && !reduce;
  for (const c of [me, ...cards]) {
    const here = c === live || (c === me && idHere);
    if (!here || c.back) { c.lean = c === out && c.mouse ? c.mouse : { x: 0, y: 0 }; continue; } // words stay still
    const t = (now - c.begin) / 1000, ease = clamp((t - 0.9) / 1.6, 0, 1), i = sway(t);
    c.lean = c.mouse || tilt || (look ? { x: i.x * ease, y: i.y * ease * (c === out || c === me ? 1 : 0.45) } : c.lean);
    if (look) busy = true;
  }
  return busy;
});
// stop whatever the card was doing on its own, because you took over
function settle(c) { c.to.ry = Math.round(c.to.ry / 180) * 180; }
function sides(c) { c.front.inert = c.back; c.rear.inert = !(c === out && c.back); }

/* ---------- the layout: every place is worked out from the height of the screen ---------- */
function layout(jump) {
  const H = app.clientHeight, wide = matchMedia('(min-width: 1040px)').matches;
  W = cards[0].el.offsetWidth;
  const face = W / CARD, mine = cards.filter((c) => c.view === view), n = mine.length;
  // the ID is the same card: upright beside the wallet on a wide screen, lying down on top of it on a phone
  me.h = wide ? Math.min(400 * CARD, H - 28) : W / CARD; idW = wide ? me.h / CARD : W;
  Object.assign(pass.style, { width: `${idW}px`, height: `${me.h}px`, marginLeft: wide ? `${400 - idW}px` : '' }); pass.style.setProperty('--long', `${Math.max(idW, me.h)}px`);
  idHere = wide || (view === 'wallet' && !out);
  me.to.y = idHere ? (wide ? 14 : 0) : -me.h - 60;
  pass.classList.toggle('away', !idHere); pass.inert = !idHere;

  const top = !wide && view === 'wallet' ? me.h + 26 : 16;
  const peek = clamp((H - top - face - 14) / Math.max(n - 1, 1), n > 6 ? 44 : 55, 84);
  mine.forEach((c, j) => c.el.classList.toggle('tight', !out && peek < 53 && j < n - 1));
  let i = 0;
  cards.forEach((c, k) => {
    const here = c.view === view && c.dealt !== false, isOut = c === out;
    c.el.style.zIndex = isOut ? 1 : 10 + k;
    c.el.classList.toggle('away', !here); c.el.inert = !here;
    c.el.classList.toggle('tucked', here && !!out && !isOut);
    c.el.classList.toggle('out', isOut);
    c.opener.tabIndex = out && !isOut ? -1 : 0;
    c.opener.textContent = isOut ? `Turn over ${c.el.getAttribute('aria-label')}` : `Open ${c.el.getAttribute('aria-label')}`;
    sides(c);
    if (!here) { c.to = { ...c.to, x: 0, y: H + 60, z: 0, s: 1, rx: -20, ry: 0 }; return; }
    if (isOut) { c.to = { ...c.to, x: 0, y: tour.on ? 14 : Math.max(26, (H - 48 - face) * 0.46), z: 0, s: 1, rx: 0 }; hint.style.top = `${c.to.y + face + 18}px`; }
    else if (out) c.to = { x: 0, y: H - 34 + Math.min(i, 5) * 5, z: 0, s: 0.9 + Math.min(i, 5) * 0.012, rx: -24, ry: 0 };
    else c.to = { x: 0, y: top + i * peek, z: 0, s: 0.94 + (0.06 * (i + 1)) / n, rx: -13, ry: 0 };
    i++;
  });
  tell();
  if (jump) [...cards, me].forEach((c) => { settle(c); c.jump(); });
  stage(); if (jump) long();
  wake();
}
// the writing is as large as the card has room for; only a page too long for its card scrolls, so elsewhere a swipe turns the card
function long() {
  if (!out) return;
  const p = $('.p-page:not([hidden])', out.el), box = p.parentElement;
  box.style.setProperty('--room', `${box.clientHeight}px`);
  if (p.matches('.p-media')) return;
  const room = `${box.clientWidth} ${box.clientHeight} ${document.fonts.status}`;
  if (p.room === room) return; // measured before
  p.room = room; p.classList.remove('long'); p.style.fontSize = '';
  const fits = () => box.scrollHeight <= box.clientHeight + 1;
  for (let size = 1.25; size > 0.79; size -= 0.05) { p.style.fontSize = `${size}rem`; if (fits()) return; }
  p.style.fontSize = '0.85rem';
  p.classList.toggle('long', !fits());
}
let was = '';
new ResizeObserver(() => { const now = `${app.clientWidth} ${app.clientHeight}`; if (was && now !== was) layout(true); was = now; }).observe(app);

/* ---------- taking a card out, turning it over and putting it back ---------- */
function takeOut(el) {
  tour.leave(); dealAll();
  const c = cardOf(el), now = performance.now();
  if (out && out !== c) { settle(out); out.to.ry = 0; }
  if (c.view !== view) setView(c.view, true);
  out = c; leaving = null; page(el, 0); settle(c);
  scene.rest(); setTimeout(() => { if (out === c) long(); }, 660); // its back is measured once it has landed
  c.el.classList.remove('going'); c.to.ry = 0; c.begin = now; c.lean = { x: 0, y: 0 }; c.mouse = null;
  visit(`card/${el.id}/`); count('open', el.id);
  layout();
  c.outFor = 0; // it turns a little as it slides out and is square again when it lands: see TURN
}
function flip(c, focus) {
  tour.pause(); // you want a closer look
  settle(c); c.to.ry += 180; c.mouse = null; sides(c); long(); wake(); learnt(1);
  if (focus) (c.back ? $('.p-flip', c.el) : c.opener).focus({ preventScroll: true });
}
function putBack(keepHash = false) {
  tour.leave();
  if (!out) return;
  if (learntSoFar() === 1) learnt(2);
  const c = out; out = null; settle(c);
  scene.rest(); c.el.classList.add('going'); clearTimeout(c.going); c.going = setTimeout(() => c.el.classList.remove('going'), 700);
  leaving = reduce ? null : c; setTimeout(() => { if (leaving === c) { leaving = null; stage(); } }, 480);
  c.mouse = null; c.at.ry = c.angle.y; c.at.rx = c.angle.x; c.turn = 0; c.outFor = undefined; c.to.ry = 0; c.begin = performance.now();
  if (keepHash !== true) visit(view === 'wallet' ? '' : `#${view}`);
  layout();
}
function setView(id, quiet) {
  tour.leave(); dealAll(); if (id !== 'wallet') app.classList.add('all');
  if (out && !quiet) putBack(true);
  view = id;
  tabs.forEach((a) => (a.hash === `#${id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  hello.classList.toggle('here', id === 'contact'); hello.inert = id !== 'contact';
  scene.rest(700); scene.readyFor(cards.filter((c) => c.view === id && c.art).map((c) => c.art)).then(() => app.classList.add('all'));
  if (!quiet) {
    // new cards rise from below one after another
    cards.filter((c) => c.view === id).forEach((c, i) => { c.at.y = app.clientHeight + 40 + i * 70; c.at.rx = -22; c.begin = performance.now(); });
    visit(id === 'wallet' ? '' : `#${id}`);
    layout();
  }
}
function step(by) {
  const mine = cards.filter((c) => c.view === view), next = mine[mine.indexOf(out) + by];
  if (next) { takeOut(next.el); next.opener.focus({ preventScroll: true }); }
}

cards.forEach((c) => hold(c, { can: () => c === out, grab: () => { tour.pause(); settle(c); long(); }, down: putBack, turned: () => { sides(c); long(); } }));
document.addEventListener('click', (e) => {
  const tab = e.target.closest('.bar nav a, .brand, .skip');
  if (tab) { e.preventDefault(); setView(tab.closest('nav') ? tab.hash.slice(1) : 'wallet'); return; }
  const el = e.target.closest('.proj'), c = el && cardOf(el);
  if (!c && out && app.contains(e.target) && !pass.contains(e.target) && !e.target.closest('dialog, .tour')) { putBack(); return; } // a tap beside the card puts it away
  if (!c || c.turner.dataset.dragged) return;
  if (e.target.closest('[data-done]')) { putBack(); c.opener.focus({ preventScroll: true }); return; }
  if (e.target.closest('.p-flip')) { flip(c, true); return; }
  if (c === out && c.back && !e.target.closest('a, button, video')) { flip(c); return; } // a tap turns it over, from either side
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

/* ---------- two things nobody can guess: a tap turns the card over, and a tap beside it puts it back.
   Each is said under the card until the visitor has done it once, and never again. ---------- */
function learntSoFar() { try { return +localStorage.getItem('learnt') || 0; } catch { return 0; } }
function learnt(n) { if (n > learntSoFar()) { try { localStorage.setItem('learnt', n); } catch { /* private window */ } } tell(); }
function tell() {
  const n = learntSoFar(), coarse = matchMedia('(pointer: coarse)').matches;
  hint.textContent = !out || tour.on || n > 1 ? '' : n ? `${coarse ? 'Tap' : 'Click'} beside the card to put it back` : `${coarse ? 'Tap' : 'Click'} the card to turn it over`;
}

/* ---------- games and the demo get the whole screen ---------- */
const big = $('#big'), slot = $('.big-slot', big), demo = $('#sentinel-demo');
function enlarge(title, content) { $('#big-title').textContent = title; slot.replaceChildren(content); big.showModal(); }
big.addEventListener('close', () => { $('.demo-home').append(demo); slot.replaceChildren(); });
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) big.close();
  const zoom = e.target.closest('[data-zoom]');
  if (zoom) { const img = zoom.firstElementChild.cloneNode(); img.loading = 'eager'; enlarge(zoom.dataset.zoom, img); count('picture', zoom.closest('.proj').id); }
  if (e.target.closest('[data-demo]')) count('demo');
  if (e.target.closest('[data-demo]')) enlarge('Sentinel: send this pretend transformer a command', demo);
  const play = e.target.closest('[data-play]');
  if (play) {
    count('play', slug(play.dataset.title));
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
  b.addEventListener('click', () => $('.id-flip', faces[1 - i]).focus({ preventScroll: true }));
});
pass.addEventListener('click', (e) => {
  if (me.turner.dataset.dragged || e.target.closest('a, button:not(.id-flip)')) return;
  me.to.ry += 180; turned(); me.mouse = null; wake();
});
turned();
hold(me, { turned });

/* ---------- pull anywhere, up or down, and the wallet stretches like elastic; let go and it springs back ---------- */
const band = { at: 0, v: 0, raw: 0, held: false };
let grip = null, calm = 0;
const loose = () => !matchMedia('(max-height: 460px)').matches; // there the page scrolls instead
const pullTo = (raw) => { scene.rest(); band.raw = raw; band.at = elastic(raw, app.clientHeight * 0.55); band.v = 0; band.held = true; wake(); };
const letGo = () => { band.held = false; if (reduce) band.at = 0; wake(); };
before.add((now, dt) => {
  if (!band.held) {
    for (let i = 0; i < 4; i++) { band.v += (-band.at * 190 - band.v * 21) * (dt / 4); band.at += band.v * (dt / 4); }
    if (Math.abs(band.at) < 0.1 && Math.abs(band.v) < 2) { band.at = 0; band.v = 0; }
  }
  const d = band.at, mine = cards.filter((c) => c.view === view), wide = matchMedia('(min-width: 1040px)').matches, n = mine.length + (wide || view !== 'wallet' ? 0 : 1);
  cards.forEach((c) => { c.pull = 0; });
  me.pull = wide ? 0 : d * (d > 0 ? 0.1 : 0.3);
  if (out) { // the card in your hand comes along, and the bunch below fans out
    const rest = mine.filter((c) => c !== out);
    out.pull = d * 0.5; rest.forEach((c, i) => { c.pull = d * (d > 0 ? 0.25 : 0.12 + (0.5 * (rest.length - 1 - i)) / rest.length); });
  } else mine.forEach((c, i) => { // the top card hardly moves, each one below it a little more, so the gaps open up or close
    const k = (i + n - mine.length) / Math.max(n - 1, 1); c.pull = d > 0 ? d * (0.1 + 0.9 * k) : Math.max(d, -150) * (0.3 + 0.7 * k);
  });
  if (view === 'contact') hello.style.translate = `0 ${(d * 0.6).toFixed(1)}px`;
  return d !== 0 && !band.held;
});
app.addEventListener('pointerdown', (e) => {
  if (e.button || !loose() || (out && out.turner.contains(e.target)) || e.target.closest('dialog, input, textarea, select, .tour')) return;
  if (hello.contains(e.target) && hello.scrollHeight > hello.clientHeight + 1) return; // that one scrolls
  grip = { id: e.pointerId, x: e.clientX, y: e.clientY, way: '', from: 0 };
});
addEventListener('pointermove', (e) => {
  if (!grip || e.pointerId !== grip.id) return;
  const dx = e.clientX - grip.x, dy = e.clientY - grip.y;
  if (!grip.way) { if (Math.hypot(dx, dy) < 8) return; grip.way = Math.abs(dy) > Math.abs(dx) ? 'y' : 'no'; grip.from = dy; }
  if (grip.way === 'y') pullTo(dy - grip.from);
});
const release = (e) => {
  if (!grip || e.pointerId !== grip.id) return;
  if (grip.way === 'y') { calm = performance.now() + 80; letGo(); } // the click that ends a pull does nothing
  grip = null;
};
addEventListener('pointerup', release); addEventListener('pointercancel', release);
document.addEventListener('click', (e) => { if (performance.now() < calm && e.detail) { e.preventDefault(); e.stopPropagation(); } }, true);
app.addEventListener('dragstart', (e) => e.preventDefault());
let wheel = 0;
app.addEventListener('wheel', (e) => { // a trackpad or a mouse wheel pulls too
  if (e.ctrlKey || !loose() || e.target.closest('dialog, .long') || (hello.contains(e.target) && hello.scrollHeight > hello.clientHeight + 1)) return;
  if (!band.held) band.raw = 0;
  pullTo(clamp(band.raw - e.deltaY * 0.7, -260, 260)); clearTimeout(wheel); wheel = setTimeout(letGo, 90);
}, { passive: true });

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
    `EMAIL:${D.email.join('@')}`, ...D.portals.map((p) => `URL:${p.href}`), `URL:${ROOT}`, 'END:VCARD'].join('\r\n');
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

/* ---------- the 30-second tour ---------- */
const tour = new Tour({
  names: mix?.tour || D.tour, lines: D.tourLines, reduce, mail, linkedin: D.portals.find((p) => /linkedin/.test(p.href))?.href,
  show: (name) => (name ? takeOut(document.getElementById(slug(name))) : out ? putBack() : setView('wallet')),
  changed: () => { if (tour.on || out) layout(); },
});
app.append(tour.el);
const go = $('.tour-go'); go.hidden = false; go.addEventListener('click', () => { tour.from = go; tour.start(); count('tour'); });

/* ---------- send someone a card ---------- */
document.addEventListener('click', async (e) => {
  const link = e.target.closest('.p-send');
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault(); count('share', link.closest('.proj').id);
  const url = link.href, title = `${link.closest('.proj').getAttribute('aria-label')} by ${D.hero.name}`;
  if (navigator.share) { navigator.share({ title, url }).catch(() => {}); return; }
  try { await navigator.clipboard.writeText(url); } catch { prompt('Copy this link', url); return; }
  link.classList.add('copied'); said.textContent = 'Link copied'; setTimeout(() => { link.classList.remove('copied'); said.textContent = ''; }, 1800);
});
const said = Object.assign(document.createElement('p'), { className: 'said' }); said.setAttribute('role', 'status'); app.append(said, hint); tell();

/* ---------- the opening: the ID card is there first, then the others are dealt, each as soon as its picture is ready.
   One that has not arrived can't be tapped, so nobody taps too early. On a second visit it takes half a second. ---------- */
function dealAll() { if (cards.some((c) => c.dealt === false)) cards.forEach((c) => { c.dealt = true; }); }
async function deal() {
  const mine = cards.filter((c) => c.view === view), pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const latest = performance.now() + 2200; // a very slow picture doesn't hold up the rest for longer than this
  mine.forEach((c) => { c.dealt = false; c.el.classList.add('soon'); const img = $('.p-thumb', c.el); if (img) img.loading = 'eager'; });
  layout(true); me.v.ry = 150; wake(); // it catches the light as it settles
  await pause(260);
  for (const c of mine) {
    const img = $('.p-thumb', c.el);
    await Promise.race([img?.decode?.().catch(() => {}), pause(Math.max(0, latest - performance.now()))]);
    if (c.dealt !== false) return; // you went somewhere yourself, and that dealt them all
    scene.rest(); c.dealt = true; c.at.y = app.clientHeight + 40; c.at.rx = -22; c.begin = performance.now(); layout();
    await pause(130);
  }
}

/* ---------- links such as #sentinel (or the old #quests/sentinel) open that card ---------- */
function fromHash() {
  const id = slug(decodeURIComponent(location.hash.slice(1)).replace(/^quests\//, ''));
  const to = { demo: 'sentinel', projects: 'wallet', games: 'more-work', hardware: 'wallet', software: 'wallet' }[id] || id; // links from earlier versions
  if (views[to]) { if (to !== view) setView(to); return; }
  const el = document.getElementById(to);
  if (el?.matches('.proj') && out?.el !== el) takeOut(el);
}
addEventListener('hashchange', fromHash);
const first = asked && !location.hash && document.getElementById(asked);
document.documentElement.classList.add('js', 'deck');
app.classList.add('fresh'); setTimeout(() => app.classList.remove('fresh'), 400);
setView('wallet', true); layout(true);
if (!reduce && !location.hash && !asked) deal();
fromHash();
if (first) takeOut(first);

/* ---------- how many people come, and what they do (no cookies; off until `counter` is set in js/data.js) ---------- */
startCount(D.hero.counter);
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a) return;
  const href = a.getAttribute('href');
  if (/cv\.pdf$/.test(href)) count('cv');
  else if (href.startsWith('mailto:')) count('email');
  else if (/^https?:/.test(href) && a.host !== location.host) count('out', a.hostname.replace(/^www\./, ''));
});
