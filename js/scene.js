// Draws a card's picture in depth. Each picture comes in layers: the backdrop (.bg), the cut-out model (.fg) and how near
// each part of the model is (.z). The card's own angle decides how far every layer shifts, as it would in a real box,
// so the model stands in front of the wall and can reach past the edge of the card.
import { pictures } from './pictures.js?v=102';

const VERT = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision highp float;
varying vec2 v;
uniform sampler2D fg,bg,dz,fx;
uniform vec2 box,S;uniform vec4 pic,spin;uniform float pad,rad,pop,full,noBg,hz,turn,flow,time;
float corner(vec2 p){vec2 q=abs(p-box*.5)-box*.5+rad;return clamp(.5-(length(max(q,0.))+min(max(q.x,q.y),0.)-rad),0.,1.);}
vec2 inside(vec2 q){return clamp(q,.003,.997);}
void main(){
  vec2 p=v*(box+2.*pad)-pad,uv=(p-pic.xy)/pic.zw,k=S/pic.zw;
  float m=corner(p);
  vec2 b=uv;for(int i=0;i<3;i++){float f=clamp((b.y-hz)/(1.-hz),0.,1.);b=uv+k*mix(-1.,.75,f);}
  vec3 col=texture2D(bg,inside(b)).rgb;
  vec2 q=uv;for(int i=0;i<7;i++){q=uv+k*mix(-.35,1.05,texture2D(dz,inside(q)).r);}
  vec2 r=q;
  if(turn!=0.){vec2 e=(q-spin.xy)/spin.zw;float l=dot(e,e);if(l<1.){float c=cos(turn),s=sin(turn);r=spin.xy+mat2(c,s,-s,c)*e*spin.zw;}}
  vec4 f=texture2D(fg,inside(r));
  if(q.x<0.||q.x>1.)f.a*=full;
  if(q.y>1.)f.a*=full;
  if(flow>0.){float hi=max(f.r,max(f.g,f.b)),sat=hi-min(f.r,min(f.g,f.b));
    float w=sin(q.x*34.+q.y*9.*sin(q.x*6.)-time*5.5);f.rgb*=1.+smoothstep(.18,.45,sat)*(.42*pow(max(w,0.),3.)-.1);}
  vec4 g=texture2D(fx,(p+S*.5+pad)/(box+2.*pad));
  float ground=m*(1.-noBg),a=f.a*mix(m,1.,pop);
  vec3 c=mix(col*ground,f.rgb,a);
  float o=max(ground,a);
  c+=g.rgb*mix(m,1.,pop*a);
  gl_FragColor=vec4(c,max(o,max(g.r,max(g.g,g.b))*m));
}`;

const PAD = 16, FX = 0.5;
const cache = new Map();
const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i)); i.onerror = no; i.src = src; });
const layersOf = (name) => {
  if (!cache.has(name)) cache.set(name, Promise.all(['fg', 'bg', 'z'].map((k) => (k === 'bg' && pictures[name].noBg ? null : image(`assets/art/${name}.${k}.webp`)))));
  return cache.get(name);
};

/* ---------- light, sparks and drops, drawn in percentages of the picture ---------- */
class Lights {
  constructor() { this.canvas = document.createElement('canvas'); this.g = this.canvas.getContext('2d'); }
  begin(w, h, pic) {
    const W = Math.round((w + 2 * PAD) * FX), H = Math.round((h + 2 * PAD) * FX);
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.clearRect(0, 0, W, H);
    this.g.setTransform(FX, 0, 0, FX, FX * PAD, FX * PAD); this.g.globalCompositeOperation = 'lighter';
    this.pic = pic; this.u = pic[2] / 100;
  }
  x(x) { return this.pic[0] + (x / 100) * this.pic[2]; }
  y(y) { return this.pic[1] + (y / 100) * this.pic[3]; }
  glow(x, y, r, c, a) {
    if (a <= 0.01) return;
    const X = this.x(x), Y = this.y(y), R = r * this.u, k = this.g.createRadialGradient(X, Y, 0, X, Y, R);
    k.addColorStop(0, `rgba(${c},${Math.min(a, 1)})`); k.addColorStop(0.35, `rgba(${c},${Math.min(a, 1) * 0.38})`); k.addColorStop(1, `rgba(${c},0)`);
    this.g.fillStyle = k; this.g.fillRect(X - R, Y - R, 2 * R, 2 * R);
  }
  puff(x, y, r, a) { this.glow(x, y, r, '255,246,232', a); }
  dot(x, y, r, c, a, _far, flat) {
    if (a <= 0.01) return;
    this.g.fillStyle = `rgba(${c},${Math.min(a, 1)})`; this.g.beginPath();
    this.g.ellipse(this.x(x), this.y(y), r * this.u * 1.6, r * this.u * (flat ? 0.9 : 1.6), flat ? x : 0, 0, 7); this.g.fill();
  }
  ring(x, y, r, c, a) { if (a <= 0.01 || r <= 0) return; this.g.strokeStyle = `rgba(${c},${a})`; this.g.lineWidth = 0.28 * this.u; this.g.beginPath(); this.g.arc(this.x(x), this.y(y), r * this.u, 0, 7); this.g.stroke(); }
  line(x, y, x2, y2, c, a, w) { this.g.strokeStyle = `rgba(${c},${a})`; this.g.lineWidth = w * this.u; this.g.lineCap = 'round'; this.g.beginPath(); this.g.moveTo(this.x(x), this.y(y)); this.g.lineTo(this.x(x2), this.y(y2)); this.g.stroke(); }
  glint(x, y, r, c, a) { this.glow(x, y, r, c, a); this.line(x - r * a, y, x + r * a, y, '255,255,255', a, 0.22); this.line(x, y - r * 1.5 * a, x, y + r * 1.5 * a, '255,255,255', a, 0.22); }
  beam(x, y, dir, len, wide, c, a) {
    if (a <= 0.01 || len < 1) return;
    const X = this.x(x), Y = this.y(y), R = len * this.u, k = this.g.createRadialGradient(X, Y, 0, X, Y, R);
    k.addColorStop(0, `rgba(${c},${a})`); k.addColorStop(1, `rgba(${c},0)`);
    for (const n of [1, 0.6, 0.3]) { this.g.globalAlpha = 0.45; this.g.fillStyle = k; this.g.beginPath(); this.g.moveTo(X, Y); this.g.arc(X, Y, R, dir - wide * n, dir + wide * n); this.g.fill(); }
    this.g.globalAlpha = 1;
  }
}

/* ---------- where the picture goes: a landscape while the card rests, larger and lower once it stands up ---------- */
function place(name, w, h, up) {
  const m = pictures[name], shape = m.shape;
  if (name === 'me') {
    if (h < w * 0.96) { const pw = w * 0.55; return [w - pw + 12, h + 10 - pw / shape, pw, pw / shape]; }
    return [0, h + 26 - w / shape, w, w / shape];
  }
  if (!up) return [0, h - w / shape, w, w / shape];
  const [x0, x1, y0, y1] = m.box;
  let zoom = m.zoom || Math.min(2.1, 0.98 / (x1 - x0));
  if (!m.full) zoom = Math.min(zoom, ((h - 178) * shape) / (w * (y1 - y0)));
  zoom = Math.max(zoom, 1.02);
  const pw = w * zoom, ph = pw / shape, cx = m.cx ?? (x0 + x1) / 2;
  return [Math.min(0, Math.max(w - pw, w / 2 - cx * pw)), m.full ? h + 12 - ph : h - 66 - y1 * ph, pw, ph];
}

class Scene {
  constructor({ still = false, ready = () => {} } = {}) {
    this.still = still; this.ready = ready;
    const canvas = document.createElement('canvas'); canvas.className = 'p-live'; canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    this.canvas = canvas; this.gl = gl; this.ok = false; this.ticket = 0; this.lights = new Lights();
    if (!gl) return;
    const part = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const prog = gl.createProgram();
    gl.attachShader(prog, part(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, part(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    this.tex = ['fg', 'bg', 'dz', 'fx'].map((n, i) => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
      gl.uniform1i(gl.getUniformLocation(prog, n), i); return t;
    });
    this.u = Object.fromEntries(['box', 'S', 'pic', 'spin', 'pad', 'rad', 'pop', 'full', 'noBg', 'hz', 'turn', 'flow', 'time'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    canvas.addEventListener('webglcontextlost', () => { this.ok = false; this.off(); });
    this.ok = true;
  }
  put(unit, img, premultiply) {
    const { gl } = this; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, this.tex[unit]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  }
  // show `name` on `slab`; `size()` gives the card's size now, `up` says whether it stands in the hand
  async on({ slab, host, name, move, size, up, begin }) {
    if (!this.ok || !pictures[name]) return;
    if (this.now?.slab === slab) { this.now.up = up; this.now.begin = begin; return; }
    const mine = ++this.ticket; this.off(false);
    try {
      const [fg, bg, z] = await layersOf(name);
      if (mine !== this.ticket) return;
      this.put(0, fg, false); if (bg) this.put(1, bg, false); this.put(2, z, false);
      this.now = { slab, host, name, move, size, up, begin, pic: null }; this.pop = 0;
      host.append(this.canvas); host.classList.add('live'); this.ready();
    } catch { /* the flat picture stays */ }
  }
  off(cancel = true) { if (cancel) this.ticket++; if (this.now) this.now.host.classList.remove('live'); this.now = null; this.canvas.remove(); }
  paint(clock) {
    const n = this.now; if (!n) return;
    const { gl, u } = this, a = n.slab.angle;
    if (Math.abs(a.y) > 92) return; // its back is to you
    const [w, h] = n.size(), m = pictures[n.name], dpr = Math.min(devicePixelRatio || 1, 2);
    const cw = Math.round((w + 2 * PAD) * dpr), ch = Math.round((h + 2 * PAD) * dpr);
    if (this.canvas.width !== cw || this.canvas.height !== ch) { this.canvas.width = cw; this.canvas.height = ch; }
    const goal = place(n.name, w, h, n.up);
    n.pic = n.pic && n.up !== undefined ? n.pic.map((x, i) => x + (goal[i] - x) * 0.16) : goal;
    if (n.name === 'me' || this.still) n.pic = goal;
    this.pop += ((n.up && !m.full ? 1 : 0) - this.pop) * (this.still ? 1 : 0.12);
    const t = this.still ? 6 : Math.max(0, clock - n.begin) / 1000, D = 0.24 * w, rad = Math.PI / 180, lim = (x) => Math.sin(Math.max(-40, Math.min(40, x)) * rad);
    this.lights.begin(w, h, n.pic); n.move?.live?.(this.lights, t); this.put(3, this.lights.canvas, true);
    gl.viewport(0, 0, cw, ch);
    gl.uniform2f(u.box, w, h); gl.uniform1f(u.pad, PAD); gl.uniform1f(u.rad, 18); gl.uniform4fv(u.pic, n.pic);
    gl.uniform2f(u.S, -lim(a.y) * D, lim(a.x) * D);
    gl.uniform1f(u.pop, this.pop); gl.uniform1f(u.full, m.full ? 1 : 0); gl.uniform1f(u.noBg, m.noBg ? 1 : 0); gl.uniform1f(u.hz, m.hz ?? 0.6);
    const s = n.move?.spin; gl.uniform4f(u.spin, ...(s ? s.slice(0, 4).map((x) => x / 100) : [0, 0, 1, 1])); gl.uniform1f(u.turn, s ? s[4](t) % (2 * Math.PI) : 0);
    gl.uniform1f(u.flow, n.move?.flow ? 1 : 0); gl.uniform1f(u.time, t % 600);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

export { Scene, layersOf };
