// Page behaviour: renders the CV from data.js, then adds the friendly extras (filters, deep links, play-in-page, demo, print).
import * as D from './data.js?v=81';
import { renderApp, slug } from './render.js?v=81';
import { initSentinel } from './sentinel.js?v=81';

const app = document.getElementById('app');
app.innerHTML = renderApp(D);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the demo ---------- */
initSentinel($('#sentinel-demo'));

/* ---------- filters ---------- */
const filters = $('#filters'), list = $('#proj-list'), note = $('#filter-note');
filters.hidden = false;
const allOpen = () => $$('.proj:not([hidden])', list).every((p) => p.open);
const syncToggle = () => { $('#toggle-all').textContent = allOpen() ? 'Close all' : 'Open all'; };
function applyFilter(f) {
  $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === f)));
  let shown = 0;
  $$('.proj', list).forEach((p) => {
    const ok = f === 'all' || (f === 'playable' ? p.dataset.playable : p.dataset.areas.split(' ').includes(f));
    p.hidden = !ok; if (ok) shown++;
  });
  note.hidden = f === 'all'; note.textContent = `Showing ${shown} of ${$$('.proj', list).length} projects.`;
  syncToggle();
}
filters.addEventListener('click', (e) => { const b = e.target.closest('[data-filter]'); if (b) applyFilter(b.dataset.filter); });
$('#toggle-all').addEventListener('click', () => {
  const open = !allOpen();
  $$('.proj:not([hidden])', list).forEach((p) => { p.open = open; });
  syncToggle();
});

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
document.addEventListener('click', (e) => {
  const s = e.target.closest('.proj > summary');
  if (!s) return;
  e.preventDefault();
  (s.parentElement.open ? putBack : takeOut)(s.parentElement);
});
document.addEventListener('keydown', (e) => {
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
  syncToggle();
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
  const open = e.target.closest('[data-open]');
  if (open) { e.preventDefault(); show(open.dataset.open); }
});

/* ---------- links such as #sentinel (or the old #quests/sentinel) open that project ---------- */
function show(id) {
  const el = document.getElementById(id);
  if (!el || !el.matches('details.proj')) return false;
  if (el.hidden) applyFilter('all');
  takeOut(el);
  return true;
}
function fromHash() {
  const id = decodeURIComponent(location.hash.slice(1)).replace(/^quests\//, '');
  if (!id) return;
  if (id !== 'games' && !show(slug(id))) { // #games is the shelf itself: the browser jumps there
    const area = D.areas.find((a) => a.id === id);
    if (area) { applyFilter(area.id); $('#projects').scrollIntoView(); }
  }
}
addEventListener('hashchange', fromHash);
applyFilter('all');
fromHash();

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
  let here = null;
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
