// What makes each card its own: how it comes out of the wallet, how it sits in the hand, and what is alive in its picture.
// Every one of them comes from what the project is about; `why` says how.
//   feel   how heavy or springy it is (see FEEL in wallet.js)
//   come   a push as it leaves the stack;  beats   more pushes, [milliseconds, what]
//   idle   how it moves in the hand while you look at it, in degrees
//   light  its sun or moon: from, colour, strength, and the light all around (see DAY in scene.js)
//   live   drawn over the picture on every frame; x and y are percentages of the picture.
//          A glow is also a lamp that lights the model near it, and a beam is a spotlight
//   spin   a round part that turns: [x, y, radius x, radius y];  flow  makes coloured ribbons run
const { sin, cos, PI, floor, max, min, abs } = Math;
const sway = (t) => ({ x: 4 * sin(t * 0.8), y: 11 * sin(t * 0.55) });
const rnd = (i) => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
const beatOf = (t, every) => (t % every) / every;
const flick = (t, i) => 0.72 + 0.16 * sin(t * 9 + i * 7) + 0.12 * sin(t * 23 + i * 3);

const WARM = '255,190,90', GREEN = '90,255,140', BLUE = '120,210,255', WHITE = '255,255,255', GOLD = '255,225,150';

const moves = {
  'totex-energy': {
    why: 'A heat pump being switched on: it shudders, then the fan gets up to speed.',
    feel: { ry: [60, 12] }, come: (c) => { c.v.ry = -260; },
    beats: [[650, (c) => { c.v.x = 160; }], [730, (c) => { c.v.x = -190; }], [810, (c) => { c.v.x = 120; }], [890, (c) => { c.v.x = -70; }]],
    spin: [48.5, 44.9, 7.9, 6.7, (t) => max(0, t - 0.7) ** 1.5 * 1.6 / (1 + max(0, t - 0.7) * 0.32)],
    live: (g, t) => { const on = min(1, max(0, t - 1) / 2); g.glow(66.5, 54, 7, '255,140,70', on * (0.32 + 0.14 * sin(t * 1.6))); for (let i = 0; i < 5; i++) { const p = beatOf(t * 0.35 + i / 5, 1); g.puff(48.5 + sin(t + i * 2) * 2.5, 42 - p * 26, 3 + p * 6, 0.13 * sin(p * PI) * on); } },
  },
  aquaflow: {
    why: 'Water and a signal: the card rolls in like a wave, the buried line drips, and the sensor calls home.',
    feel: { rx: [60, 5.5], ry: [40, 8] }, come: (c) => { c.v.rx = 260; c.at.ry = -70; },
    idle: (t) => ({ x: 6 * sin(t * 1.1), y: 11 * sin(t * 0.55 + 1) }),
    live: (g, t) => {
      [[36.3, 72], [40.6, 75.5], [45.3, 78.5]].forEach(([x, y], i) => {
        const p = beatOf(t + i * 0.55, 1.7);
        g.glow(x, y + 4, 4, BLUE, 0.2 * min(1, t / 5) + 0.08 * sin(t + i));
        if (p < 0.55) g.dot(x, y + (p / 0.55) ** 2 * 9, 0.36, BLUE, 0.95); else g.ring(x, y + 9.5, (p - 0.55) * 6, BLUE, 1 - (p - 0.55) / 0.45);
      });
      for (let i = 0; i < 3; i++) { const p = beatOf(t * 0.45 + i / 3, 1); g.ring(58, 43, 1 + p * 13, BLUE, 0.7 * (1 - p)); }
      g.glow(55.3, 53, 2.4, BLUE, 0.5 + 0.4 * sin(t * 2.8));
    },
  },
  sentinel: {
    light: { from: [-0.7, -0.5], sun: '235,232,255', power: 0.58, sky: '220,212,255', fill: 0.5 }, // dusk
    why: 'A guard: it snaps to attention and barely moves. The signals run through it, and a red spark is stopped at the dome.',
    feel: { y: [340, 34], ry: [190, 26], rx: [260, 30] }, come: (c) => { c.at.ry = -180; },
    idle: (t) => ({ x: 3, y: 13 * max(-1, min(1, 1.6 * sin(t * 0.6))) }),
    live: (g, t) => {
      [[[29, 58], [33, 51.5], [35.5, 60], [39, 45], [42, 56], [44.5, 45]], [[52, 71.5], [56, 65], [58.5, 74], [61.5, 57.5], [64.5, 70], [67.5, 56.5], [71, 59]]].forEach((w, j) => {
        const p = beatOf(t * 0.38 + j * 0.5, 1) * (w.length - 1), i = min(w.length - 2, floor(p)), f = p - i, a = w[i], b = w[i + 1];
        g.glow(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 5, GOLD, 0.95);
      });
      const p = beatOf(t, 4.2) / 4.2 * 4.2 * 1.6;
      if (p < 1) { const e = p * p; g.glow(100 - 31 * e, 20 + 27 * e, 3.4, '255,60,50', 1); g.line(100 - 31 * e, 20 + 27 * e, 103 - 31 * e, 17.4 + 27 * e, '255,90,70', 0.8, 0.3); }
      else { const f = (p - 1) / 0.6; g.ring(69, 47, 1 + f * 10, GREEN, 1 - f); g.glow(50, 58, 26, GREEN, 0.3 * (1 - f)); }
    },
  },
  sirius: {
    light: { from: [0.55, -0.7], sun: '205,220,255', power: 0.72, sky: '185,200,255', fill: 0.52 }, // moonlight
    why: 'Starlight takes its time: the card drifts in slowly on a long orbit while the constellation draws itself.',
    feel: { y: [80, 16], ry: [22, 7.5], z: [30, 9], x: [40, 10] }, come: (c) => { c.at.x = 120; c.at.z = -260; c.at.ry = -200; },
    idle: (t) => ({ x: 5 * sin(t * 0.33), y: 13 * sin(t * 0.36) }),
    live: (g, t) => {
      const s = [[58.3, 53], [62.7, 46.5], [67, 47], [71.7, 47], [79.2, 40], [80.8, 48], [74.5, 52.5], [71.7, 47]];
      const n = min(7, max(0, (t - 0.8) * 1.6));
      for (let i = 0; i < n; i++) { const f = min(1, n - i), a = s[i], b = s[i + 1]; g.line(a[0], a[1], a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, GOLD, 0.75, 0.22); }
      s.slice(0, 7).forEach(([x, y], i) => g.glow(x, y, 3.4, GOLD, 0.45 + 0.45 * sin(t * 1.7 + i * 2.1)));
      for (let i = 0; i < 34; i++) g.dot(rnd(i) * 110 - 5, 34 - rnd(i + 50) * 105, 0.1 + rnd(i + 9) * 0.16, WHITE, 0.35 + 0.35 * sin(t * (1 + rnd(i)) + i), true);
      const p = beatOf(t, 6); if (p < 0.12) { const f = p / 0.12; g.line(8 + f * 34, -30 + f * 34, 14 + f * 34, -24 + f * 34, WHITE, 1 - f, 0.25); }
    },
  },
  'chimera-ants': {
    light: { from: [-0.4, -0.8], sun: '255,225,205', power: 0.46, sky: '255,190,180', fill: 0.42 }, // underground
    why: 'An ant on the march: it scuttles in with little steps, and the eggs in the nest beat like a heart.',
    feel: { ry: [120, 9], x: [300, 20] }, come: (c) => { c.at.ry = -40; },
    beats: [0, 1, 2, 3, 4, 5].map((i) => [90 + i * 95, (c) => { c.v.x = (i % 2 ? -1 : 1) * 240; c.v.ry += (i % 2 ? -1 : 1) * 130; }]),
    live: (g, t) => {
      const b = beatOf(t, 1.25), beat = max(0, sin(b * PI * 4)) * (b < 0.5 ? 1 : 0) * (b < 0.25 ? 1 : 0.6);
      [[30, 60], [71.5, 53], [57, 72], [70, 82]].forEach(([x, y]) => g.glow(x, y, 7, WARM, 0.25 + 0.55 * beat));
      g.glint(48.5, 42.5, 2.6, GOLD, max(0, sin(t * 1.3)) ** 6);
    },
  },
  'abaad-robotics': {
    why: 'A friendly little robot: it drives in, brakes, tips forward and has a look around.',
    feel: { x: [70, 13], rx: [90, 7], ry: [90, 12] }, come: (c) => { c.at.x = -340; c.at.ry = 26; c.to.ry = 14; },
    beats: [[520, (c) => { c.v.rx = -210; }], [1100, (c) => { c.to.ry = -14; }], [1800, (c) => { c.to.ry = 0; }]],
    live: (g, t) => {
      const wink = beatOf(t, 3.6) > 0.05 ? 1 : 0;
      g.glow(50.6, 45.6, 3.2, BLUE, 0.6 * wink); g.glow(54.6, 43.4, 3.2, BLUE, 0.6 * wink);
      g.glow(53.7, 28.8, 3.4, WHITE, beatOf(t, 1.4) < 0.3 ? 0.9 : 0.15); g.glow(56, 59.5, 3, '255,150,70', 0.3 + 0.25 * sin(t * 2.2));
    },
  },
  'the-flow-trials': {
    why: 'Fluid in a pipe: the card bends into place as if carried by the stream, and the ribbons keep running.',
    feel: { ry: [34, 5], rx: [30, 5], x: [50, 8] }, come: (c) => { c.at.x = -190; c.v.x = 420; c.at.ry = 95; c.at.rx = 25; },
    idle: (t) => ({ x: 5 * sin(t * 0.9 + 1), y: 11 * sin(t * 0.9) }),
    flow: true,
  },
  'creep-crawlers': {
    light: { from: [0.5, -0.75], sun: '215,235,190', power: 0.5, sky: '170,200,190', fill: 0.42 }, // under the trees
    why: 'Something in the undergrowth: it creeps up, stops dead, then darts.',
    feel: { y: [60, 15], x: [90, 15], ry: [120, 14] }, come: (c) => { c.hold = { y: c.at.y - 60 }; c.at.ry = -28; c.to.ry = -28; },
    beats: [[620, (c) => { c.hold = null; c.v.y = -2600; c.v.ry = 420; c.to.ry = 0; }]],
    live: (g, t) => {
      [[35.2, 66, GREEN], [54.5, 72, WARM], [79.5, 70.5, WARM]].forEach(([x, y, k], i) => g.glow(x, y, 8, k, 0.25 + 0.6 * max(0, sin(t * 1.8 - i * 1.3))));
      for (let i = 0; i < 9; i++) g.glow(50 + 48 * sin(t * (0.11 + rnd(i) * 0.12) + i * 2), 30 + 24 * sin(t * 0.17 + i * 1.7), 1.5, '215,255,120', max(0, sin(t * 1.4 + i * 2)));
    },
  },
  riyma: {
    light: { from: [0.6, -0.6], sun: '175,195,255', power: 0.5, sky: '215,205,240', fill: 0.5 }, // moonlight, so the fire can do the rest
    why: 'A camp in the desert: it slides over the dune, settles, and the fire is lit.',
    feel: { x: [46, 12], ry: [50, 11] }, come: (c) => { c.at.x = 260; c.at.ry = 60; c.v.rx = 120; },
    live: (g, t) => {
      const lit = min(1, max(0, t - 0.7));
      g.glow(48.8, 69, 15, '255,130,40', 0.5 * flick(t, 1) * lit); g.glow(48.8, 68.5, 4, '255,215,120', 0.9 * flick(t, 2) * lit);
      [[39.4, 61.5], [44.7, 53.5], [58.7, 52]].forEach(([x, y], i) => g.glow(x, y, 4, WARM, 0.55 * flick(t * 0.6, i) * lit));
      for (let i = 0; i < 12; i++) { const p = beatOf(t * 0.5 + rnd(i), 1); g.dot(48.8 + sin(t * 2 + i) * 1.4 + p * 5 * (rnd(i + 3) - 0.3), 67 - p * 32, 0.18, '255,170,70', (1 - p) * lit); }
      for (let i = 0; i < 16; i++) { const p = beatOf(t * (0.05 + rnd(i) * 0.05) + rnd(i + 20), 1); g.dot(p * 120 - 10, 40 + rnd(i + 5) * 50 + sin(t + i), 0.13, '255,225,190', 0.5); }
    },
  },
  jarbound: {
    why: 'A little world in water: it bobs up like something floating, and bubbles rise through the jar.',
    feel: { y: [60, 5.2], rx: [34, 3.6], ry: [40, 7] }, come: (c) => { c.v.y = -700; c.v.rx = 170; c.at.ry = -60; },
    idle: (t) => ({ x: 6 * sin(t * 1.3), y: 9 * sin(t * 0.65) }),
    live: (g, t) => {
      for (let i = 0; i < 13; i++) { const p = beatOf(t * (0.16 + rnd(i) * 0.14) + rnd(i + 4), 1); g.ring(33.5 + rnd(i + 8) * 19 + sin(t * 3 + i) * 0.6, 81 - p * 24, 0.35 + rnd(i) * 0.4, WHITE, 0.8 * sin(p * PI)); }
      g.glow(41 + 3 * sin(t * 0.8), 62, 9, '190,255,230', 0.16 + 0.08 * sin(t * 1.4));
    },
  },
  'nuclear-robot': {
    light: { from: [0.65, -0.55], sun: '255,225,175', power: 0.55, sky: '225,215,190', fill: 0.44 }, // late sun
    why: 'A robot carrying a heavy battery: two weighty stomps, then the reactor breathes steam.',
    feel: { y: [300, 26], ry: [150, 16], rx: [240, 14] }, come: (c) => { c.at.ry = -24; c.to.ry = -14; c.at.z = 120; },
    beats: [[330, (c) => { c.v.rx = -190; c.v.y = 420; c.to.ry = 12; }], [720, (c) => { c.v.rx = -230; c.v.y = 520; c.to.ry = 0; }]],
    live: (g, t) => {
      const p = 0.5 + 0.5 * sin(t * 2.6);
      g.glow(39.5, 61, 11, GREEN, 0.2 + 0.4 * p); g.glow(34, 50, 2.6, GREEN, beatOf(t, 3.7) < 0.04 ? 0 : 0.7); g.glow(37.4, 49.5, 2.6, GREEN, beatOf(t, 3.7) < 0.04 ? 0 : 0.7);
      [[63, 42, 1], [71.5, 47, 0.7]].forEach(([x, y, k], j) => { for (let i = 0; i < 7; i++) { const q = beatOf(t * 0.16 + i / 7 + j * 0.3, 1); g.puff(x + q * 9 + sin(t + i * 2) * 1.6, y - q * 44, (3 + q * 9) * k, 0.3 * sin(q * PI)); } });
    },
  },
  'much-ado-about-nothing': {
    light: { from: [-0.6, -0.6], sun: '170,190,255', power: 0.6, sky: '215,195,255', fill: 0.5 }, // a night on stage
    why: "Someone is hiding in the garden: it peeks out from the stack, ducks back, and only then comes out.",
    feel: { y: [150, 17], ry: [90, 13] }, come: (c) => { c.hold = { y: c.at.y - 70 }; c.at.ry = 0; c.to.ry = 22; },
    beats: [[480, (c) => { c.hold = { y: (c.hold?.y ?? c.at.y) + 130 }; c.to.ry = -8; }], [900, (c) => { c.hold = null; c.to.ry = 0; c.v.ry = 240; }]],
    live: (g, t) => {
      [[39.8, 53], [45.3, 49.5], [54.8, 49.5], [59.6, 53], [59.6, 62], [55, 66], [44.4, 66], [39.8, 62]].forEach(([x, y], i) => g.glow(x, y, 4, WARM, t > 1 + i * 0.18 ? 0.7 * flick(t, i) : 0));
      for (let i = 0; i < 12; i++) { const p = beatOf(t * 0.8 + rnd(i), 1); g.dot(50 + (rnd(i + 2) - 0.5) * 7 * p, 48 - 4 * sin(p * PI) + p * 11, 0.16, '215,235,255', 0.85); }
      g.glow(58.7, 71, 4, WHITE, 0.55 * max(0, sin(t * 0.9)) ** 4);
    },
  },
  'saudi-national-day-vr-museum': {
    light: { from: [-0.45, -0.7], sun: '255,240,215', power: 0.52, sky: '215,235,220', fill: 0.44 },
    why: 'Putting on a headset: it comes right up to your face, then opens out into the room.',
    feel: { z: [55, 11], y: [260, 28], ry: [80, 14] }, come: (c) => { c.at.z = 520; c.at.y = 60; c.at.ry = 0; },
    idle: (t) => ({ x: 5 * sin(t * 0.7), y: 15 * sin(t * 0.45) }),
    live: (g, t) => {
      const on = min(1, max(0, t - 0.6)), s = beatOf(t, 4.5) * 2.2;
      g.beam(50, 28, PI / 2 + 0.12 * sin(t * 0.5), 60, 0.3, GOLD, 0.17 * on);
      g.glow(50, 42, 13, GOLD, 0.28 * on); g.glow(28.5, 60, 9, GOLD, 0.2 * on); g.glow(71.5, 60, 9, GOLD, 0.2 * on);
      if (s < 1) g.glow(52 + s * 15, 63 + s * 7, 5, '210,255,235', 0.7 * sin(s * PI));
      for (let i = 0; i < 16; i++) { const p = beatOf(t * 0.07 + rnd(i), 1); g.dot(22 + rnd(i + 7) * 56 + sin(t * 0.6 + i), 90 - p * 62, 0.15, GOLD, 0.9 * sin(p * PI) * on); }
    },
  },
  skills: {
    why: 'Opening a toolbox: it swings up on a hinge at the bottom, and the iron gets hot.',
    feel: { rx: [70, 9], ry: [90, 13] }, come: (c) => { c.at.rx = -82; c.at.ry = 0; },
    live: (g, t) => {
      g.glow(72.5, 62, 10, '215,240,255', 0.26 + 0.05 * sin(t * 6)); g.glow(40.5, 69.5, 2.6, '255,140,60', 0.6 + 0.4 * sin(t * 2));
      for (let i = 0; i < 7; i++) { const p = beatOf(t * 1.3 + rnd(i), 1); if (beatOf(t, 3) < 0.4) g.dot(40.5 + (rnd(i + 3) - 0.3) * 8 * p, 69.5 - 5 * sin(p * PI) + p * 5, 0.18, GOLD, 1 - p); }
    },
  },
  education: {
    why: 'Opening a book: the cover turns from its spine, slowly at first.',
    feel: { ry: [30, 8.5] }, come: (c) => { c.at.ry = -172; },
    live: (g, t) => {
      for (let i = 0; i < 16; i++) { const p = beatOf(t * (0.09 + rnd(i) * 0.05) + rnd(i + 2), 1); g.dot(58 + rnd(i + 6) * 15 + p * 12 + sin(t * 1.4 + i) * 1.4, 44 + p * 46, 0.36, '190,150,255', 0.9 * sin(p * PI), false, true); }
      [[38, 49], [45, 50.5], [55.5, 51]].forEach(([x, y], i) => g.glow(x, y, 2.6, WARM, 0.4 * flick(t * 0.3, i)));
    },
  },
  leadership: {
    light: { from: [-0.3, -0.7], sun: '255,205,165', power: 0.46, sky: '220,190,215', fill: 0.42 }, // evening, before the show
    why: 'Setting up an event: it takes a small bow, and the string lights come on one by one.',
    feel: { rx: [90, 9] }, come: (c) => { c.at.ry = 0; }, beats: [[420, (c) => { c.v.rx = 520; }]],
    live: (g, t) => { g.beam(36, 36, PI / 2 + 0.16 * sin(t * 0.7), 42, 0.26, '255,240,205', 0.32 * min(1, max(0, t - 2.2))); [[3.2, 51], [9.9, 53], [16.2, 51], [22.3, 47], [51.7, 43], [58.3, 45], [65, 45.5], [71.2, 42], [76.2, 41.5], [81, 46.5], [86.4, 48], [92.6, 48.5], [99, 45]].forEach(([x, y], i) => g.glow(x, y, 5, WARM, t > 0.7 + i * 0.13 ? 0.5 + 0.4 * sin(t * 2.2 - i * 0.7) : 0)); },
  },
  awards: {
    light: { from: [-0.5, -0.7], sun: '225,230,255', power: 0.46, sky: '195,205,255', fill: 0.42 },
    why: 'A coin toss: it flips head over heels, lands flat and catches the light.',
    feel: { rx: [58, 11], ry: [90, 14] }, come: (c) => { c.at.rx = -720; c.at.ry = 0; c.v.z = 900; },
    live: (g, t) => {
      g.beam(58, 8, PI / 2 + 0.66 + 0.08 * sin(t * 0.6), 72, 0.2, '255,244,214', 0.42 * min(1, max(0, t - 0.8)));
      [[36, 43], [35.2, 83], [42.5, 82], [50.3, 81], [30.4, 47]].forEach(([x, y], i) => g.glint(x, y, 5, GOLD, max(0, sin(t * 1.5 - i * 0.9)) ** 8));
      for (let i = 0; i < 16; i++) { const p = beatOf(t * 0.12 + rnd(i), 1); g.dot(8 + rnd(i + 4) * 84 + sin(t * 2 + i) * 1.5, -40 + p * 130, 0.3, [GOLD, '255,120,120', BLUE][i % 3], 0.75 * sin(p * PI) * abs(sin(t * 3 + i)), false, true); }
    },
  },
  more: {
    why: 'An arrow: it flies in from the side, hits and quivers.',
    feel: { x: [420, 30], ry: [420, 9], z: [120, 18] }, come: (c) => { c.at.x = 520; c.at.ry = 52; c.at.rx = 0; c.at.z = -160; },
    beats: [[300, (c) => { c.v.ry = -520; }]],
    live: (g, t) => {
      const p = beatOf(t, 3.4) * 3.4;
      if (p < 0.35) { const f = p / 0.35, x = 104 - f * 75, y = 44 + f * 13; g.line(x, y, x + 9, y - 1.6, WHITE, 0.9, 0.35); }
      else if (p < 1.2) g.ring(27.3, 57, (p - 0.35) * 14, GOLD, 1 - (p - 0.35) / 0.85);
    },
  },
  me: {
    light: { from: [-0.7, -0.55], sun: '255,225,190', power: 0.62, sky: '205,215,255', fill: 0.5 }, // golden hour
    idle: (t) => ({ x: 3.5 * sin(t * 0.7), y: 9 * sin(t * 0.5) }),
    live: (g, t) => {
      const a = t * 0.7, k = cos(a); g.glow(49.9, 59.4, 3.4, GOLD, 0.8); g.beam(49.9, 59.4, k > 0 ? -0.06 : PI + 0.06, 42 * abs(k), 0.1, GOLD, 0.42 * abs(k));
      [[66.5, 70.5], [75, 71.5], [79, 71.8], [83.5, 68]].forEach(([x, y], i) => g.glow(x, y, 3, WARM, 0.4 * flick(t * 0.4, i)));
    },
  },
};

export { moves, sway };
