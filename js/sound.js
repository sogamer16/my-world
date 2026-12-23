// Optional ambient sound, synthesised in the browser (no audio files): a soft drone that changes key with the
// place you are in, and a little wind. Silent until the visitor turns it on with the header button.
let ctx = null, master = null, droneOsc = [], windFilter = null, wanted = 'neutral', on = false;
const ROOTS = { hejaz: 110, gower: 98, melbourne: 82.41, neutral: 73.42 }; // A2, G2, E2, D2
const PARTS = [[1, 'sine', 0.5], [1.5, 'sine', 0.26], [2, 'triangle', 0.12]];

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 800; lp.connect(master);
  PARTS.forEach(([mult, type, level], i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = type; o.frequency.value = ROOTS[wanted] * mult; o.detune.value = (i - 1) * 7;
    g.gain.value = level; lfo.frequency.value = 0.04 + i * 0.03; lg.gain.value = level * 0.5;
    lfo.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(lp);
    o.start(); lfo.start(); droneOsc.push([o, mult]);
  });
  // wind: looped noise through a slowly sweeping band-pass filter
  const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  windFilter = ctx.createBiquadFilter(); windFilter.type = 'bandpass'; windFilter.frequency.value = 420; windFilter.Q.value = 0.7;
  const sweep = ctx.createOscillator(), sg = ctx.createGain(); sweep.frequency.value = 0.07; sg.gain.value = 180;
  sweep.connect(sg); sg.connect(windFilter.frequency);
  const wg = ctx.createGain(); wg.gain.value = 0.05;
  src.connect(windFilter); windFilter.connect(wg); wg.connect(master);
  src.start(); sweep.start();
}
// the drone glides to the key of the place you travel to
function setLand(key) {
  wanted = ROOTS[key] ? key : 'neutral';
  if (ctx) droneOsc.forEach(([o, mult]) => o.frequency.setTargetAtTime(ROOTS[wanted] * mult, ctx.currentTime, 2.5));
}
// returns whether sound is now on
function toggleSound() {
  if (!(window.AudioContext || window.webkitAudioContext)) return false;
  on = !on;
  if (on && !ctx) build();
  if (ctx) { if (on) ctx.resume(); master.gain.setTargetAtTime(on ? 0.1 : 0, ctx.currentTime, 0.5); }
  return on;
}
export { setLand, toggleSound };
