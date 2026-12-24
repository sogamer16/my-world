// The engine behind the Sentinel demo on the page: a pretend substation transformer, and a small isolation forest
// (the same family of model as the real Sentinel) that judges each command against what the machine is doing.
// Pure functions only, so it can be tested without a browser.

const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const harmonic = (n) => (n <= 1 ? 0 : n === 2 ? 1 : 2 * (Math.log(n - 1) + 0.5772156649) - (2 * (n - 1)) / n);

/* ---------- the machine ---------- */
const T_MAX = 95;
const tempFor = (load) => 40 + 35 * load;            // °C the machine settles at for a given load (0–1)
const vibFor = (load) => 1 + 1.6 * load;             // mm/s
const loadFromVib = (vib) => (vib - 1) / 1.6;

// What Sentinel looks at when a command arrives. Three questions, each a number:
//  1. how big a change is being asked for,  2. how much room is left before overheating,
//  3. do the temperature and vibration readings agree about how hard the machine is working?
// `expected` is the physics model's temperature: what the vibration says the load is, allowing for the time heat takes to build.
const expectedFrom = ({ expected, vib }) => expected ?? tempFor(loadFromVib(vib));
function features(state, newLoad) {
  const { load, temp } = state;
  return [newLoad - load, (T_MAX - temp) / (T_MAX - 40), (temp - expectedFrom(state)) / 10];
}
const FEATURE_INFO = [
  { name: 'Size of the change', low: 'a small nudge', high: 'a big jump' },
  { name: 'Room before overheating', low: 'running hot', high: 'plenty of room' },
  { name: 'Is the temperature right for this load?', low: 'about right', high: 'off' },
];

/* ---------- isolation forest ---------- */
function buildTree(X, depth, maxDepth, r) {
  if (depth >= maxDepth || X.length <= 1) return { size: X.length };
  const q = Math.floor(r() * X[0].length);
  let lo = Infinity, hi = -Infinity;
  for (const x of X) { if (x[q] < lo) lo = x[q]; if (x[q] > hi) hi = x[q]; }
  if (lo === hi) return { size: X.length };
  const p = lo + r() * (hi - lo);
  return { q, p, l: buildTree(X.filter((x) => x[q] < p), depth + 1, maxDepth, r), r: buildTree(X.filter((x) => x[q] >= p), depth + 1, maxDepth, r) };
}
const pathLength = (t, x, d = 0) => (t.size !== undefined ? d + harmonic(t.size) : pathLength(x[t.q] < t.p ? t.l : t.r, x, d + 1));

function trainForest(X, { trees = 100, sample = 256, seed = 7 } = {}) {
  const r = mulberry(seed), psi = Math.min(sample, X.length), maxDepth = Math.ceil(Math.log2(psi));
  const forest = [];
  for (let i = 0; i < trees; i++) {
    const s = []; for (let k = 0; k < psi; k++) s.push(X[Math.floor(r() * X.length)]);
    forest.push(buildTree(s, 0, maxDepth, r));
  }
  return { forest, psi };
}
// 0..1: higher means "more unusual"; around 0.5 is ordinary, towards 1 is clearly out of the ordinary
const score = (m, x) => 2 ** (-(m.forest.reduce((s, t) => s + pathLength(t, x), 0) / m.forest.length) / harmonic(m.psi));

// "Normal days": small nudges to load while the machine is healthy and its readings agree.
function normalDays(n = 400, seed = 11) {
  const r = mulberry(seed), X = [];
  for (let i = 0; i < n; i++) {
    const load = 0.22 + r() * 0.72, newLoad = load + gauss(r) * 0.08; // operators nudge, they don't leap
    X.push(features({ load, temp: tempFor(load) + gauss(r) * 1.2, vib: vibFor(load) + gauss(r) * 0.08 }, newLoad));
  }
  return X;
}
function makeSentinel() {
  const X = normalDays(), model = trainForest(X);
  const mean = X[0].map((_, j) => X.reduce((s, x) => s + x[j], 0) / X.length);
  const sd = X[0].map((_, j) => Math.sqrt(X.reduce((s, x) => s + (x[j] - mean[j]) ** 2, 0) / X.length));
  const threshold = 0.57;
  return {
    threshold,
    judge(state, newLoad) {
      const x = features(state, newLoad), s = score(model, x);
      const z = x.map((v, j) => (v - mean[j]) / sd[j]);
      // where each reading sits against the usual range (mean ± 2 sd maps onto the 0.2–0.8 part of the bar)
      const pos = z.map((v) => Math.max(0, Math.min(1, 0.5 + v * 0.15)));
      const worst = z.map(Math.abs).indexOf(Math.max(...z.map(Math.abs)));
      return { score: s, flagged: s >= threshold, x, z, pos, worst };
    },
  };
}

/* ---------- the plant: a transformer that follows its load ---------- */
function makePlant(seed = 3) {
  const r = mulberry(seed);
  const p = { load: 0.6, temp: tempFor(0.6), vib: vibFor(0.6), hum: 46, spoof: 0, t: 0, target: 0.6, expected: tempFor(0.6) };
  p.step = (dt) => {
    p.t += dt;
    p.load += (p.target - p.load) * Math.min(1, dt * 0.8);
    p.temp += (tempFor(p.load) - p.temp) * Math.min(1, dt / 6) + gauss(r) * 0.25 * Math.sqrt(dt * 5);
    p.vib = vibFor(p.load) + gauss(r) * 0.07;
    p.expected += (tempFor(loadFromVib(p.vib)) - p.expected) * Math.min(1, dt / 6); // same thermal lag as the machine
    p.hum += (46 - p.hum) * Math.min(1, dt / 20) + gauss(r) * 0.18 * Math.sqrt(dt * 5);
    p.spoof *= Math.exp(-dt / 2); // a faked reading wears off in a few seconds
    return p;
  };
  // what the sensors report (a spoofed temperature sensor reads high)
  p.reading = () => ({ load: p.load, temp: p.temp + p.spoof, vib: p.vib, hum: p.hum, expected: p.expected });
  return p;
}

export { FEATURE_INFO, T_MAX, expectedFrom, makePlant, makeSentinel, score, tempFor, trainForest, vibFor };
