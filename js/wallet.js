// The wallet as physical objects: every card is a slab held by springs. It has a place in the stack, a lean and a turn.
// Nothing here knows about the content; js/app.js says which cards are in view and which one is out, js/moves.js gives each its character.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// stiffness and damping: x, y and z move the card, rx and ry lean and turn it
// one feel for every card and every direction, so a move reads as one move and lands without a wobble
const FEEL = { x: [210, 28], y: [210, 28], z: [210, 28], s: [210, 28], rx: [210, 28], ry: [110, 20] };

class Slab {
  constructor(el, turner) {
    this.el = el; this.turner = turner; // el is moved, turner is rotated
    this.at = { x: 0, y: 0, z: 0, s: 1, rx: 0, ry: 0 }; this.to = { ...this.at }; this.v = { x: 0, y: 0, z: 0, s: 0, rx: 0, ry: 0 };
    this.lean = { x: 0, y: 0 }; // follows the pointer, the phone or the idle sway, on top of `to`
    this.mouse = null; this.held = null;
    this.turn = 0; // the slight turn as it comes out
    this.drawn = {}; this.glints = [...el.querySelectorAll('.p-glint')]; this.glow = el.querySelector('.id-glow');
    this.cast = Object.assign(document.createElement('i'), { className: 'p-cast' }); el.prepend(this.cast);
    this.pull = 0; // how far the stretch of the whole wallet moves it
  }
  step(dt) {
    let busy = false;
    for (const k in this.at) {
      if (this.held === k) { busy = true; continue; }
      const goal = this.to[k] + (k === 'rx' ? this.lean.x : k === 'ry' ? this.lean.y : 0);
      const [stiff, damp] = FEEL[k], rest = k === 's' ? 0.0005 : 0.02;
      this.v[k] += ((goal - this.at[k]) * stiff - this.v[k] * damp) * dt;
      this.at[k] += this.v[k] * dt;
      if (Math.abs(goal - this.at[k]) < rest && Math.abs(this.v[k]) < rest * 10) { this.at[k] = goal; this.v[k] = 0; } else busy = true;
    }
    return busy;
  }
  // Every moving part is its own layer and is only ever moved, never repainted, and nothing is written that has not changed
  put(el, key, value) { if (this.drawn[key] !== value) el.style.transform = this.drawn[key] = value; }
  draw() {
    const { x, y, z: deep, s, rx } = this.at, ry = this.at.ry + this.turn, open = Math.abs(Math.cos((ry * Math.PI) / 180)), z = deep + 46 * (1 - open); // it lifts a little as it turns over
    this.put(this.el, 'el', `perspective(1100px) translate3d(${x.toFixed(2)}px,${(y + this.pull).toFixed(2)}px,${z.toFixed(2)}px) scale(${s.toFixed(4)})`);
    this.put(this.turner, 'turner', `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`);
    if (this.el.classList.contains('away')) return;
    const light = 0.5 + Math.sin((ry * Math.PI) / 180) * 1.6 + rx * 0.02; // the light slides over as it turns
    const glint = `translateX(${((0.594 - 1.8 * light) * 66.67).toFixed(1)}%)`;
    this.glints.forEach((g, i) => this.put(g, `glint${i}`, glint));
    if (this.glow) { // a window of light over the engraved lines: the window moves one way and the lines in it the other, so they stay in place
      const at = 0.8 - 1.8 * light;
      this.put(this.glow, 'glow', `translateX(${(at * 83.333).toFixed(1)}%)`); this.put(this.glow.firstChild, 'lines', `translateX(${(-at * 100).toFixed(1)}%)`);
    }
    // its shadow lies 340 back, further than the card is wide, or a turning card would swing through it. `far` undoes what
    // that distance does to its size and place, so it stays right behind the card and only shows below it
    const far = (1440 - z) / (1100 - z), lift = this.pull + y;
    this.put(this.cast, 'cast', `translate3d(${((x * (far - 1) + (Math.sin((ry * Math.PI) / 180) * 20 * open + 3) * far) / s).toFixed(1)}px, ${((lift * (far - 1) + (13 - rx * 0.3) * far) / s).toFixed(1)}px, -340px) scale(${(Math.max(open, 0.05) * far * 0.98).toFixed(3)}, ${(far * 0.95).toFixed(3)})`);
  }
  jump() { for (const k in this.at) { this.at[k] = this.to[k]; this.v[k] = 0; } }
  get back() { return Math.abs(Math.round(this.to.ry / 180)) % 2 === 1; }
  // how it faces you: measured from its resting lean, between -180 and 180
  get angle() { const fold = (a) => ((((a + 180) % 360) + 360) % 360) - 180; return { x: fold(this.at.rx - this.to.rx), y: fold(this.at.ry + this.turn) }; }
}

/* ---------- the clock: runs while something moves, or while a live picture is being looked at ---------- */
const slabs = new Set(), before = new Set(), after = new Set();
let running = false, last = 0, seen = performance.now();
const watching = () => !document.hidden && performance.now() - seen < 90000; // rests after a minute and a half without a touch
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
  let busy = false;
  before.forEach((f) => { busy = f(now, dt) || busy; });
  for (const s of slabs) {
    if (reduce) s.jump(); else for (let i = 0; i < 4; i++) busy = s.step(dt / 4) || busy;
    s.draw();
  }
  after.forEach((f) => f(now));
  running = busy && !document.hidden;
  if (running) requestAnimationFrame(frame);
}
function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
for (const e of ['pointermove', 'pointerdown', 'keydown', 'visibilitychange']) document.addEventListener(e, () => { seen = performance.now(); wake(); }, { passive: true });

/* ---------- holding a slab: sideways turns it over, down puts it away ---------- */
function hold(slab, { can = () => true, grab, down, turned } = {}) {
  let s = null;
  const el = slab.turner;
  // it leans to where the pointer is, or gives way under a finger (much less on its back, so the words stay still)
  const press = (e) => {
    const r = slab.el.getBoundingClientRect(), k = slab.back ? 0.15 : 1;
    slab.mouse = { x: -((e.clientY - r.top) / el.offsetHeight - 0.5) * 9 * k * (slab.back ? -1 : 1), y: ((e.clientX - r.left) / r.width - 0.5) * 16 * k };
    wake();
  };
  el.addEventListener('pointerdown', (e) => {
    if (e.button || !can() || e.target.closest('a, video, button:not(.p-open)')) return;
    s = { x: e.clientX, y: e.clientY, ry: 0, y0: 0, way: '', t: e.timeStamp, px: e.clientX, v: 0 };
    if (e.pointerType !== 'mouse') press(e);
  });
  addEventListener('pointermove', (e) => {
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!s.way) {
      if (Math.hypot(dx, dy) < 8) return;
      s.way = Math.abs(dx) > Math.abs(dy) ? 'ry' : down ? 'y' : 'no';
      if (s.way !== 'no') { grab?.(); s.ry = slab.at.ry - dx * 0.55; s.y0 = slab.at.y; slab.held = s.way; el.classList.add('gripped'); }
    }
    if (s.way === 'ry') {
      const dt = Math.max(e.timeStamp - s.t, 1);
      s.v = s.v * 0.6 + ((e.clientX - s.px) / dt) * 1000 * 0.55 * 0.4; s.t = e.timeStamp; s.px = e.clientX;
      slab.at.ry = s.ry + dx * 0.55;
    } else if (s.way === 'y') { slab.at.y = s.y0 + (dy > 0 ? dy : elastic(dy, 160)); slab.to.rx = clamp(-dy / 12, -18, 6); }
    wake();
  });
  const end = (e) => {
    if (!s) return;
    if (e.pointerType !== 'mouse') { slab.mouse = null; wake(); }
    const { way, v } = s, dy = e.type === 'pointerup' ? e.clientY - s.y : 0; s = null;
    if (!way) return;
    slab.held = null; el.classList.remove('gripped');
    if (way === 'ry') {
      slab.v.ry = clamp(v, -900, 900);
      slab.to.ry = Math.round((slab.at.ry + slab.v.ry * 0.16) / 180) * 180; // it comes to rest on its front or its back
      turned?.();
    } else if (way === 'y') { slab.to.rx = 0; if (dy > 70) down(); }
    el.dataset.dragged = '1'; setTimeout(() => delete el.dataset.dragged, 60); // so the click that ends a drag does nothing
    wake();
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || s || !can()) return;
    press(e);
  });
  el.addEventListener('pointerleave', () => { slab.mouse = null; wake(); });
}

// like elastic: the further you pull, the less it gives
const elastic = (d, room) => Math.sign(d) * room * (1 - 1 / ((Math.abs(d) * 0.6) / room + 1));

export { Slab, elastic, after, before, clamp, hold, reduce, slabs, wake, watching };
