// Page behaviour: renders the CV from data.js, then adds the friendly extras (filters, deep links, play-in-page, demo, print).
import * as D from './data.js?v=89';
import { renderApp, slug } from './render.js?v=89';
import { initSentinel } from './sentinel.js?v=89';

const app = document.getElementById('app');
app.innerHTML = renderApp(D);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the live demo sits inside Sentinel's card ---------- */
initSentinel($('#sentinel-demo'));

/* ---------- the wallet: one card out at a time, and every card springs from where it was to where it goes ---------- */
const SPRING = CSS.supports('animation-timing-function', 'linear(0, 1)')
  ? 'linear(0, 0.2 7%, 0.56 16%, 0.83 26%, 0.97 36%, 1.018 47%, 1.012 60%, 1.002 78%, 1)'
  : 'cubic-bezier(0.2, 0.9, 0.25, 1)';
function shuffle(change, bringUp) {
  const cards = $$('.proj:not([hidden])');
  const from = cards.map((c) => c.getBoundingClientRect().top);
  change();
  bringUp?.scrollIntoView({ block: 'start', behavior: 'instant' }); // jump first; the animation hides the jump
  if (reduce) return;
  cards.forEach((c, i) => {
    const r = c.getBoundingClientRect(), dy = from[i] - r.top;
    const seen = (top) => top < innerHeight && top + r.height > 0;
    if (Math.abs(dy) > 1 && (seen(r.top) || seen(from[i]))) c.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 420, easing: SPRING });
  });
}
const takeOut = (d) => shuffle(() => { $$('.proj[open]').forEach((o) => { o.open = false; }); d.open = true; }, d);
function putBack(d) {
  shuffle(() => { d.open = false; });
  history.replaceState(null, '', location.pathname + location.search);
}
let swiped = false;
document.addEventListener('click', (e) => {
  const s = e.target.closest('.proj > summary');
  if (!s) return;
  e.preventDefault();
  if (swiped && e.detail) { swiped = false; return; } // the click that ends a mouse swipe
  (s.parentElement.open ? putBack : takeOut)(s.parentElement);
});
/* an open card answers to gestures: swipe down to put it back, sideways for the next one */
function step(d, by) {
  const all = $$('.proj'), next = all[all.indexOf(d) + by];
  if (!next) return;
  takeOut(next);
  if (!reduce) $('summary', next).animate([{ transform: `translateX(${by * 60}px)`, opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: SPRING });
  $('summary', next).focus({ preventScroll: true });
}
let start = null;
const begin = (summary, p) => { swiped = false; const d = summary.parentElement; start = d.open ? { d, x: p.clientX, y: p.clientY } : null; };
function finish(p) {
  if (!start) return;
  const dx = p.clientX - start.x, dy = p.clientY - start.y, { d } = start;
  start = null;
  if (dy > 60 && dy > Math.abs(dx)) { swiped = true; putBack(d); }
  else if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) { swiped = true; step(d, dx < 0 ? 1 : -1); }
}
$$('.proj > summary').forEach((s) => {
  s.addEventListener('touchstart', (e) => begin(s, e.touches[0]), { passive: true });
  // only a downward drag is ours; dragging up still scrolls the page
  s.addEventListener('touchmove', (e) => {
    if (!start || !e.cancelable) return;
    const dx = e.touches[0].clientX - start.x, dy = e.touches[0].clientY - start.y;
    if (dy > 0 && dy > Math.abs(dx)) e.preventDefault();
  }, { passive: false });
  s.addEventListener('touchend', (e) => finish(e.changedTouches[0]));
  s.addEventListener('touchcancel', () => { start = null; });
  s.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') begin(s, e); });
});
document.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') finish(e); });
document.addEventListener('keydown', (e) => {
  const card = e.target.closest?.('.proj[open] > summary');
  if (card && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); step(card.parentElement, e.key === 'ArrowRight' ? 1 : -1); return; }
  if (e.key !== 'Escape') return;
  const d = document.activeElement?.closest('.proj[open]') || $('.proj[open]');
  if (d) { putBack(d); $('summary', d).focus({ preventScroll: true }); }
});

/* ---------- opening a project puts its link in the address bar; games can be played right in the card ---------- */
document.addEventListener('toggle', (e) => {
  const d = e.target;
  if (!d.matches?.('details.proj')) return;
  if (d.open) history.replaceState(null, '', `#${d.id}`);
  else { const st = $('.p-stage', d); st.hidden = true; st.innerHTML = ''; const pb = $('[data-play]', d); if (pb) pb.textContent = '▶ Play here'; }
}, true);
document.addEventListener('click', (e) => {
  const play = e.target.closest('[data-play]');
  if (play) {
    const stage = $('.p-stage', play.closest('.p-body'));
    if (!stage.hidden) { stage.hidden = true; stage.innerHTML = ''; play.textContent = '▶ Play here'; return; }
    const src = play.dataset.play.replace(/"/g, ''), title = play.dataset.title.replace(/"/g, '');
    stage.innerHTML = `<div class="frame"><iframe src="${src}" title="Play ${title}" allow="fullscreen; autoplay; gamepad" allowfullscreen sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups allow-forms"></iframe></div><p class="fine">The game runs inside this page. If it doesn't load, use “Open in a new tab”.</p>`;
    stage.hidden = false; play.textContent = '✕ Close game';
    return;
  }
});

/* ---------- links such as #sentinel (or the old #quests/sentinel) open that project ---------- */
function show(id) {
  const el = document.getElementById(id);
  if (!el || !el.matches('details.proj')) return false;
  takeOut(el);
  return true;
}
function fromHash() {
  const id = decodeURIComponent(location.hash.slice(1)).replace(/^quests\//, '');
  if (!id || document.getElementById(id)?.matches(':not(details)')) return; // a section: the browser jumps there
  const old = { demo: 'sentinel', projects: 'wallet', games: 'more-work', hardware: 'wallet', software: 'wallet' }[id]; // links from earlier versions
  if (!show(slug(old || id))) document.getElementById(old)?.scrollIntoView();
}
addEventListener('hashchange', fromHash);
fromHash();

/* ---------- the ID pass turns over, and can put itself in your contacts ---------- */
const pass = $('.idpass'), faces = $$('.id-face', pass);
const turn = (back) => { pass.classList.toggle('turned', back); faces[0].inert = back; faces[1].inert = !back; };
pass.classList.add('flippable');
$$('.id-flip, [data-vcard]', pass).forEach((b) => { b.hidden = false; });
turn(false);
$$('.id-flip', pass).forEach((b, i) => b.addEventListener('click', () => { turn(i === 0); $('.id-flip', faces[i === 0 ? 1 : 0]).focus({ preventScroll: true }); }));
$('[data-vcard]', pass).addEventListener('click', () => {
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

/* ---------- the menu shows which part of the page you are in ---------- */
const links = $$('.bar nav a');
let ticking = false;
function spy() {
  ticking = false;
  const line = $('.bar').offsetHeight + 120;
  let here = links[0];
  for (const a of links) if ($(a.hash).getBoundingClientRect().top <= line) here = a;
  if (innerHeight + scrollY >= document.body.scrollHeight - 4) here = links.at(-1); // the last part is short
  links.forEach((a) => {
    if (a !== here) { a.removeAttribute('aria-current'); return; }
    if (a.hasAttribute('aria-current')) return;
    a.setAttribute('aria-current', 'true');
    const nav = a.parentElement; // keep it visible when the menu scrolls sideways
    nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2 });
  });
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
spy();

/* ---------- printing gives the CV: every project open, restored afterwards ---------- */
let before = [];
addEventListener('beforeprint', () => { before = $$('details').map((d) => d.open); $$('details').forEach((d) => { d.open = true; }); });
addEventListener('afterprint', () => { $$('details').forEach((d, i) => { d.open = before[i]; }); });
