// The wallet as physical objects: every card is a slab held by springs. It has a place in the stack, a lean and a turn.
// Nothing here knows about the content; js/app.js says which cards are in view and which one is out.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// stiffness and damping: y moves the card, r leans and turns it
const FEEL = { y: [230, 24], z: [200, 24], s: [230, 24], rx: [130, 15], ry: [75, 11.5] };

class Slab {
  constructor(el, turner) {
    this.el = el; this.turner = turner; // el is moved, turner is rotated
    this.at = { y: 0, z: 0, s: 1, rx: 0, ry: 0 }; this.to = { ...this.at }; this.v = { y: 0, z: 0, s: 0, rx: 0, ry: 0 };
    this.lean = { x: 0, y: 0 }; // follows the pointer, on top of `to`
    this.held = null;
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
  draw() {
    const { y, z, s, rx, ry } = this.at;
    this.el.style.transform = `perspective(1200px) translate3d(0,${y.toFixed(2)}px,${z.toFixed(2)}px) scale(${s.toFixed(4)})`;
    this.turner.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    this.turner.style.setProperty('--shine', `${(50 + Math.sin((ry * Math.PI) / 180) * 90 + rx * 2).toFixed(1)}%`); // the light slides over as it turns
  }
  jump() { for (const k in this.at) { this.at[k] = this.to[k]; this.v[k] = 0; } }
  get angle() { const a = ((this.at.ry % 360) + 540) % 360 - 180; return { x: this.at.rx, y: a }; }
}

/* ---------- the clock: runs only while something is moving ---------- */
const slabs = new Set(), after = new Set();
let running = false, last = 0;
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  let busy = false;
  for (const s of slabs) {
    if (reduce) s.jump(); else for (let i = 0; i < 4; i++) busy = s.step(dt / 4) || busy;
    s.draw();
  }
  after.forEach((f) => f());
  running = busy;
  if (busy) requestAnimationFrame(frame);
}
function wake() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

/* ---------- holding a slab: sideways turns it over, down puts it away ---------- */
function hold(slab, { can = () => true, down, turned } = {}) {
  let s = null;
  const el = slab.turner;
  el.addEventListener('pointerdown', (e) => {
    if (e.button || !can() || e.target.closest('a, button')) return;
    s = { x: e.clientX, y: e.clientY, ry: slab.at.ry, y0: slab.at.y, way: '', t: e.timeStamp, px: e.clientX, v: 0 };
  });
  addEventListener('pointermove', (e) => {
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!s.way) {
      if (Math.hypot(dx, dy) < 8) return;
      s.way = Math.abs(dx) > Math.abs(dy) ? 'ry' : down && dy > 0 ? 'y' : 'no';
      if (s.way !== 'no') { slab.held = s.way; el.classList.add('gripped'); }
    }
    if (s.way === 'ry') {
      const dt = Math.max(e.timeStamp - s.t, 1);
      s.v = s.v * 0.6 + ((e.clientX - s.px) / dt) * 1000 * 0.55 * 0.4; s.t = e.timeStamp; s.px = e.clientX;
      slab.at.ry = s.ry + dx * 0.55;
    } else if (s.way === 'y') { slab.at.y = s.y0 + Math.max(0, dy); slab.to.rx = clamp(-dy / 12, -18, 0); }
    wake();
  });
  const end = (e) => {
    if (!s) return;
    const { way, v } = s, dy = e.clientY - s.y; s = null;
    if (!way) return;
    slab.held = null; el.classList.remove('gripped');
    if (way === 'ry') {
      slab.v.ry = clamp(v, -900, 900);
      slab.to.ry = Math.round((slab.at.ry + slab.v.ry * 0.16) / 180) * 180; // it comes to rest on its front or its back
      turned?.(Math.abs(slab.to.ry / 180) % 2 === 1);
    } else if (way === 'y') { slab.to.rx = 0; if (dy > 70) down(); }
    el.dataset.dragged = '1'; setTimeout(() => delete el.dataset.dragged, 60); // so the click that ends a drag does nothing
    wake();
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  // with a mouse, a slab leans towards the pointer
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || s || !can()) return;
    const r = el.parentElement.getBoundingClientRect();
    const back = Math.abs(slab.to.ry / 180) % 2 === 1 ? -1 : 1;
    slab.lean = { x: -((e.clientY - r.top) / Math.min(r.height, el.offsetHeight) - 0.5) * 12 * back, y: ((e.clientX - r.left) / r.width - 0.5) * 18 };
    wake();
  });
  el.addEventListener('pointerleave', () => { slab.lean = { x: 0, y: 0 }; wake(); });
}

/* ---------- depth: the picture on the open card is redrawn from its depth map, so the model shifts as the card turns ---------- */
const VERT = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x,-p.y)*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision mediump float;varying vec2 u;uniform sampler2D c,d;uniform vec2 t;
void main(){vec2 q=u;for(int i=0;i<5;i++){q=u+t*(texture2D(d,q).r-.35);}gl_FragColor=texture2D(c,clamp(q,.002,.998));}`;
function makeDepth() {
  const canvas = document.createElement('canvas');
  canvas.className = 'p-thumb p-depth'; canvas.width = 1040; canvas.height = 656;
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  const tex = [0, 1].map((i) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  });
  gl.uniform1i(gl.getUniformLocation(prog, 'c'), 0); gl.uniform1i(gl.getUniformLocation(prog, 'd'), 1);
  const uT = gl.getUniformLocation(prog, 't');
  let slab = null, ticket = 0;
  canvas.addEventListener('webglcontextlost', () => { slab = null; canvas.remove(); });
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const paint = () => {
    if (!slab) return;
    const a = slab.angle, y = Math.abs(a.y) > 90 ? 0 : a.y;
    gl.uniform2f(uT, clamp(y / 30, -1, 1) * 0.045, clamp(-a.x / 30, -1, 1) * 0.045);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  after.add(paint);
  return {
    async on(next, img) {
      const mine = ++ticket; slab = null; canvas.remove();
      if (!img) return;
      try {
        const both = await Promise.all([load(img.src), load(img.src.replace('.webp', '.depth.webp'))]);
        if (mine !== ticket) return;
        both.forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); });
        slab = next; paint(); img.after(canvas);
      } catch { /* no depth map: the flat picture stays */ }
    },
    off() { ticket++; slab = null; canvas.remove(); },
  };
}

export { Slab, clamp, hold, makeDepth, reduce, slabs, wake };
