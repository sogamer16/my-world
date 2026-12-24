// What makes each card its own: how it comes out of the wallet, how it sits in the hand, and what is alive in its picture.
// Every one of them comes from what the project is about; `why` says how.
//   feel   how heavy or springy it is (see FEEL in wallet.js)
//   come   a push as it leaves the stack;  beats   more pushes, [milliseconds, what]
//   idle   how it moves in the hand while you look at it, in degrees
//   live   drawn over the picture on every frame; x and y are percentages of the picture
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
    spin: [41.5, 58.7, 8.0, 15.9, (t) => max(0, t - 0.7) ** 1.5 * 1.6 / (1 + max(0, t - 0.7) * 0.32)],
    live: (g, t) => { g.glow(63.4, 47.5, 2.4, GREEN, t > 0.8 && beatOf(t, 1.1) < 0.5 ? 0.9 : 0.1); },
  },
  aquaflow: {
    why: 'Water: the card rolls in like a wave, and the buried line drips so you can see it.',
    feel: { rx: [60, 5.5], ry: [40, 8] }, come: (c) => { c.v.rx = 260; c.at.ry = -70; },
    idle: (t) => ({ x: 6 * sin(t * 1.1), y: 9 * sin(t * 0.55 + 1) }),
    live: (g, t) => [[39.7, 69], [47.7, 68], [57.2, 66], [64.5, 65], [73.5, 62], [78.3, 61]].forEach(([x, y], i) => {
      const p = beatOf(t + i * 0.43, 1.7), wet = min(1, t / 6);
      g.glow(x, y + 5, 5.5, BLUE, 0.16 * wet + 0.12 * sin(t + i));
      if (p < 0.55) g.dot(x, y + 1 + (p / 0.55) ** 2 * 8, 0.42, BLUE, 0.95); else g.ring(x, y + 9, (p - 0.55) * 7, BLUE, 1 - (p - 0.55) / 0.45);
    }),
  },
  sentinel: {
    why: 'A guard: it snaps to attention and barely moves, while its lamp looks around and stops a red spark on the wires.',
    feel: { y: [340, 34], ry: [190, 26], rx: [260, 30] }, come: (c) => { c.at.ry = -180; },
    idle: (t) => ({ x: 2, y: 13 * max(-1, min(1, 1.6 * sin(t * 0.6))) }),
    live: (g, t) => {
      const look = 0.9 * max(-1, min(1, 1.6 * sin(t * 0.6)));
      g.glow(28.5, 50, 9, WARM, 0.55); g.beam(28.5, 50, look > 0 ? 0.12 - look * 0.25 : PI + look * 0.25, 60, 0.13, WARM, 0.34 * min(1, abs(look) * 2));
      const p = beatOf(t, 4.2) * 1.6, way = [[84, 51], [73, 46.5], [60, 44.5], [50, 50]];
      if (p < 1) { const s = p * 3, i = min(2, floor(s)), f = s - i, a = way[i], b = way[i + 1]; g.glow(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 3, '255,60,50', 1); }
      else { const f = (p - 1) / 0.6; g.ring(48, 60, 6 + f * 9, GREEN, 1 - f); g.glow(48, 60, 12, GREEN, 0.45 * (1 - f)); }
    },
  },
  sirius: {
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
    why: 'Building with blocks: it clicks into place in three steps, and the blocks light up in the order you would stack them.',
    feel: { y: [420, 30], ry: [260, 22] }, come: (c) => { c.at.ry = -270; c.to.ry = -180; c.v.y = -300; },
    beats: [[260, (c) => { c.to.ry = -90; c.v.z = 260; }], [520, (c) => { c.to.ry = 0; c.v.z = 260; }]],
    live: (g, t) => {
      const n = floor(beatOf(t, 5.6) * 9);
      [[45.7, 78.5], [51.7, 79], [44.6, 74], [50.8, 74.5], [45.7, 69.5], [52, 69.5], [45.5, 64], [51.5, 64.5]].forEach(([x, y], i) => { if (i <= n) g.glow(x, y, 5, i === n ? WHITE : '255,200,130', i === n ? 0.7 : 0.18); });
      g.glow(71.5, 70, 9, '255,240,210', 0.25 + 0.1 * n / 8);
    },
  },
  'the-flow-trials': {
    why: 'Fluid in a pipe: the card bends into place as if carried by the stream, and the ribbons keep running.',
    feel: { ry: [34, 5], rx: [30, 5], x: [50, 8] }, come: (c) => { c.at.x = -190; c.v.x = 420; c.at.ry = 95; c.at.rx = 25; },
    idle: (t) => ({ x: 5 * sin(t * 0.9 + 1), y: 11 * sin(t * 0.9) }),
    flow: true,
  },
  'creep-crawlers': {
    why: 'Something in the undergrowth: it creeps up, stops dead, then darts.',
    feel: { y: [60, 15], x: [90, 15], ry: [120, 14] }, come: (c) => { c.hold = { y: c.at.y - 60 }; c.at.ry = -28; c.to.ry = -28; },
    beats: [[620, (c) => { c.hold = null; c.v.y = -2600; c.v.ry = 420; c.to.ry = 0; }]],
    live: (g, t) => {
      [[35.2, 66, GREEN], [54.5, 72, WARM], [79.5, 70.5, WARM]].forEach(([x, y, k], i) => g.glow(x, y, 8, k, 0.25 + 0.6 * max(0, sin(t * 1.8 - i * 1.3))));
      for (let i = 0; i < 9; i++) g.glow(50 + 48 * sin(t * (0.11 + rnd(i) * 0.12) + i * 2), 30 + 24 * sin(t * 0.17 + i * 1.7), 1.5, '215,255,120', max(0, sin(t * 1.4 + i * 2)));
    },
  },
  riyma: {
    why: 'A camp in the desert: it slides over the dune, settles, and the fire is lit.',
    feel: { x: [46, 12], ry: [50, 11] }, come: (c) => { c.at.x = 260; c.at.ry = 60; c.v.rx = 120; },
    live: (g, t) => {
      const lit = min(1, max(0, t - 0.7));
      g.glow(48, 76, 17, '255,130,40', 0.5 * flick(t, 1) * lit); g.glow(48, 75.5, 5, '255,215,120', 0.9 * flick(t, 2) * lit);
      for (let i = 0; i < 12; i++) { const p = beatOf(t * 0.5 + rnd(i), 1); g.dot(48 + sin(t * 2 + i) * 2 + p * 6 * (rnd(i + 3) - 0.3), 74 - p * 34, 0.2, '255,170,70', (1 - p) * lit); }
      for (let i = 0; i < 16; i++) { const p = beatOf(t * (0.05 + rnd(i) * 0.05) + rnd(i + 20), 1); g.dot(p * 120 - 10, 54 + rnd(i + 5) * 42 + sin(t + i), 0.13, '255,225,190', 0.5); }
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
    why: "Benedick's hiding: it peeks out from the stack, ducks back, and only then steps on stage.",
    feel: { y: [150, 17], ry: [90, 13] }, come: (c) => { c.hold = { y: c.at.y - 70 }; c.at.ry = 0; c.to.ry = 22; },
    beats: [[480, (c) => { c.hold = { y: c.hold.y + 130 }; c.to.ry = -8; }], [900, (c) => { c.hold = null; c.to.ry = 0; c.v.ry = 240; }]],
    live: (g, t) => {
      [[27.7, 48], [22.8, 56], [45.5, 58], [69.7, 46], [74.2, 49.5], [77.6, 49.5], [77.6, 54]].forEach(([x, y], i) => g.glow(x, y, 6, WARM, t > 1 + i * 0.18 ? 0.55 * flick(t, i) : 0));
      for (let i = 0; i < 10; i++) { const p = beatOf(t * 0.8 + rnd(i), 1); g.dot(38.2 + (rnd(i + 2) - 0.5) * 8 * p, 50 - 4 * sin(p * PI) + p * 14, 0.17, '215,235,255', 0.8); }
      g.glow(71.5, 63, 5, '255,170,240', 0.5 * max(0, sin(t * 0.9)) ** 4);
    },
  },
  'saudi-national-day-vr-museum': {
    why: 'Putting on a headset: it comes right up to your face, then opens out into the room.',
    feel: { z: [55, 11], y: [260, 28], ry: [80, 14] }, come: (c) => { c.at.z = 520; c.at.y = 60; c.at.ry = 0; },
    idle: (t) => ({ x: 5 * sin(t * 0.7), y: 15 * sin(t * 0.45) }),
    live: (g, t) => {
      const on = min(1, max(0, t - 0.6));
      g.beam(50, 50, PI / 2, 26, 0.42, GOLD, 0.45 * on); g.glow(50, 66, 8, WHITE, 0.3 * on);
      for (let i = 0; i < 14; i++) { const p = beatOf(t * 0.07 + rnd(i), 1); g.dot(50 + (rnd(i + 7) - 0.5) * 16 * (0.3 + p) + sin(t * 0.6 + i), 52 + p * 24, 0.14, GOLD, 0.9 * sin(p * PI) * on); }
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
    why: 'Setting up an event: it takes a small bow, and the string lights come on one by one.',
    feel: { rx: [90, 9] }, come: (c) => { c.at.ry = 0; }, beats: [[420, (c) => { c.v.rx = 520; }]],
    live: (g, t) => [[3.2, 51], [9.9, 53], [16.2, 51], [22.3, 47], [51.7, 43], [58.3, 45], [65, 45.5], [71.2, 42], [76.2, 41.5], [81, 46.5], [86.4, 48], [92.6, 48.5], [99, 45]].forEach(([x, y], i) => g.glow(x, y, 5, WARM, t > 0.7 + i * 0.13 ? 0.5 + 0.4 * sin(t * 2.2 - i * 0.7) : 0)),
  },
  awards: {
    why: 'A coin toss: it flips head over heels, lands flat and catches the light.',
    feel: { rx: [58, 11], ry: [90, 14] }, come: (c) => { c.at.rx = -720; c.at.ry = 0; c.v.z = 900; },
    live: (g, t) => {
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
    idle: (t) => ({ x: 3.5 * sin(t * 0.7), y: 9 * sin(t * 0.5) }),
    live: (g, t) => {
      const a = t * 0.7, k = cos(a); g.glow(49.9, 59.4, 3.4, GOLD, 0.8); g.beam(49.9, 59.4, k > 0 ? -0.06 : PI + 0.06, 42 * abs(k), 0.1, GOLD, 0.42 * abs(k));
      [[66.5, 70.5], [75, 71.5], [79, 71.8], [83.5, 68]].forEach(([x, y], i) => g.glow(x, y, 3, WARM, 0.4 * flick(t * 0.4, i)));
    },
  },
};

export { moves, sway };
