// The Sentinel demo on the page. Everything on screen is captioned in plain words; the maths is in sentinel-core.js.
import { FEATURE_INFO, expectedFrom, makePlant, makeSentinel } from './sentinel-core.js?v=68';

const HISTORY = 150; // 30 seconds at 5 readings a second
const SIGNALS = [
  { k: 'temp', name: 'Temperature', unit: '°C', digits: 0, lo: 30, hi: 100, usual: [50, 70], cap: 'How hot the machine is. It warms up when it works harder. The shaded band is its usual range.' },
  { k: 'vib', name: 'Vibration', unit: ' mm/s', digits: 1, lo: 0.8, hi: 3.4, usual: [1.5, 2.4], cap: 'How much it hums. Harder work means a stronger hum.' },
  { k: 'hum', name: 'Humidity', unit: '%', digits: 0, lo: 35, hi: 60, usual: [42, 50], cap: 'Moisture in the air around it. It should hover quietly.' },
];
const pct = (v) => `${Math.round(v * 100)}%`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function initSentinel(root) {
  const sentinel = makeSentinel(), plant = makePlant(), hist = { temp: [], vib: [], hum: [] };
  let paused = false, visible = true, held = 0, timer = 0, trickAt = -Infinity; // plant time of the last pretend attack
  for (let i = 0; i < HISTORY; i++) tick(0.2);

  root.innerHTML = `
    <div class="s-grid">
      <div class="s-left">
        <div class="s-head"><h3>A pretend substation transformer</h3><button type="button" class="linklike dark" id="s-pause" aria-pressed="false">Pause</button></div>
        ${SIGNALS.map((s) => `
        <div class="sig" data-k="${s.k}">
          <div class="sig-top"><span class="sig-name">${s.name}</span><b class="sig-val" id="v-${s.k}"></b></div>
          <canvas height="64" aria-hidden="true"></canvas>
          <p class="sig-cap">${s.cap}</p>
        </div>`).join('')}
        <p class="sig-all">Live readings from the pretend machine: how hot it is, how much it hums, and the moisture around it. Shaded means usual.</p>
        <p class="s-load">The machine is working at <b id="s-load"></b> of its capacity.</p>
      </div>
      <div class="s-right">
        <h3>Send it a command</h3>
        <p class="cap">Everyday commands, the kind an operator sends:</p>
        <div class="s-btns">
          <button type="button" class="btn small" data-cmd="up">Raise the load a little</button>
          <button type="button" class="btn small" data-cmd="down">Lower the load a little</button>
        </div>
        <p class="cap">Want to see it catch something? These pretend to be an attacker. Nothing real is at risk!</p>
        <div class="s-btns">
          <button type="button" class="btn small trick" data-cmd="shutdown">Fake a sudden shutdown</button>
          <button type="button" class="btn small trick" data-cmd="spoof">Fake a temperature reading</button>
          <button type="button" class="btn small trick" data-cmd="push">Push it while it's hot</button>
        </div>
        <div class="verdict" id="verdict" role="status" aria-live="polite">
          <p class="v-title">Nothing sent yet</p>
          <p>Try <b>Raise the load a little</b> first. That's what a normal day looks like, and Sentinel should let it through.</p>
        </div>
        <p class="held" id="held" hidden></p>
      </div>
    </div>`;

  const cv = Object.fromEntries(SIGNALS.map((s) => [s.k, root.querySelector(`.sig[data-k="${s.k}"] canvas`)]));
  const verdict = root.querySelector('#verdict'), heldEl = root.querySelector('#held');

  function tick(dt) {
    const p = plant.step(dt), r = plant.reading();
    for (const s of SIGNALS) { const h = hist[s.k]; h.push(r[s.k]); if (h.length > HISTORY) h.shift(); }
    return p;
  }
  function draw() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    for (const s of SIGNALS) {
      const c = cv[s.k], w = c.clientWidth, h = c.clientHeight || 64;
      if (c.width !== w * dpr) { c.width = w * dpr; c.height = h * dpr; }
      const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      const y = (v) => h - 4 - ((v - s.lo) / (s.hi - s.lo)) * (h - 8);
      g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(0, y(s.usual[1]), w, y(s.usual[0]) - y(s.usual[1]));
      const data = hist[s.k];
      g.beginPath();
      data.forEach((v, i) => { const x = (i / (HISTORY - 1)) * w; i ? g.lineTo(x, y(v)) : g.moveTo(x, y(v)); });
      g.strokeStyle = s.k === 'temp' ? '#ffb27a' : s.k === 'vib' ? '#8fd3c1' : '#9dbbff'; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke();
      const last = data[data.length - 1]; g.beginPath(); g.arc(w - 2, y(last), 3.5, 0, 7); g.fillStyle = g.strokeStyle; g.fill();
      root.querySelector(`#v-${s.k}`).textContent = `${last.toFixed(s.digits)}${s.unit}`;
    }
    root.querySelector('#s-load').textContent = pct(plant.load);
  }
  function loop() { if (paused || !visible || document.hidden) return; tick(0.2); draw(); }

  // judge a command against the machine as the sensors currently report it
  function send(label, state, newLoad, apply, everyday = false) {
    const settling = everyday && plant.t - trickAt < 15;
    if (!everyday) trickAt = plant.t;
    const j = sentinel.judge(state, newLoad);
    verdict.className = `verdict ${j.flagged ? 'held' : 'ok'}`;
    const sentence = [
      `This asks for the load to go ${newLoad > state.load ? 'up' : 'down'} from ${pct(state.load)} to ${pct(Math.max(0, newLoad))} in one go. Operators normally change it in small steps.`,
      `The machine is already running hot (${Math.round(state.temp)} °C), so there is very little room left before it overheats.`,
      `The temperature reads ${Math.round(state.temp)} °C, but the vibration and recent load suggest it should be around ${Math.round(expectedFrom(state))} °C. Both can't be true, so one of the readings may be wrong, or faked.`,
    ];
    const reasons = j.z.map((z, i) => (Math.abs(z) > 2.5 ? i : -1)).filter((i) => i >= 0);
    const rows = FEATURE_INFO.map((f, i) => `
      <li class="${reasons.includes(i) ? 'odd' : ''}"><span class="f-name">${f.name}</span>
        <span class="track" aria-hidden="true"><i class="usual"></i><i class="dot" style="left:${(j.pos[i] * 100).toFixed(0)}%"></i></span>
        <span class="f-note">${reasons.includes(i) ? sentence[i] : 'Looks like a normal day.'}</span></li>`).join('');
    verdict.innerHTML = `
      <p class="v-title">${j.flagged ? 'Sentinel held that one back' : 'Sentinel let that through'}</p>
      <p class="v-sent">You sent: <b>${esc(label)}</b></p>
      <p class="v-meter-label">How unusual it looked <small>(Sentinel holds anything past its limit)</small></p>
      <div class="meter" aria-hidden="true"><i class="fill" style="width:${(j.score * 100).toFixed(0)}%"></i><i class="limit" style="left:${(sentinel.threshold * 100).toFixed(0)}%"></i></div>
      <p class="v-num">${j.score.toFixed(2)} out of 1 · limit ${sentinel.threshold.toFixed(2)}</p>
      <ul class="why">${rows}</ul>
      <p class="v-end">${j.flagged && settling ? 'The machine is still settling after that last pretend attack. Give it a few seconds and try again. ' : ''}${j.flagged ? 'The command was put in a review pile instead of being run. A person would take a look.' : 'The command makes sense for what the machine is doing, so it went ahead.'}</p>`;
    // on a narrow screen the answer sits under the buttons: bring it into view
    if (matchMedia('(max-width: 800px)').matches && verdict.getBoundingClientRect().top > innerHeight * 0.55) {
      scrollBy({ top: verdict.getBoundingClientRect().top - innerHeight * 0.5, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    if (j.flagged) { held++; heldEl.hidden = false; heldEl.textContent = `Commands held for review so far: ${held}`; } else apply?.();
  }

  // everyday commands move the setting the operator last chose, and stop at the ends of the everyday range
  function nudge(step) {
    const r = plant.reading(), from = plant.target;
    const to = Math.max(0.3, Math.min(0.85, from + step));
    if (Math.abs(to - from) < 0.01) {
      verdict.className = 'verdict';
      verdict.innerHTML = `<p class="v-title">That's as ${step > 0 ? 'high' : 'low'} as it goes day to day</p><p>Operators keep this machine between 30% and 85%. Try the other button, or one of the pretend attacks.</p>`;
      return;
    }
    send(`${step > 0 ? 'Raise' : 'Lower'} the load a little (${step > 0 ? '+' : '−'}10%)`, r, r.load + (to - from), () => { plant.target = to; }, true);
  }
  const cmds = {
    up: () => nudge(0.1),
    down: () => nudge(-0.1),
    shutdown: () => { const r = plant.reading(); send('"Open the breaker now" (load to 0%)', r, 0); },
    spoof: () => { plant.spoof = 20; const r = plant.reading(); send('A command, with a temperature sensor that suddenly reads 20 °C too hot', r, r.load + 0.05); },
    push: () => {
      Object.assign(plant, { load: 0.9, target: 0.9, temp: 82, vib: 2.44, expected: 71.5 });
      for (const s of SIGNALS) hist[s.k].push(plant.reading()[s.k]);
      draw(); const r = plant.reading(); send('"Set the load to 100%" while it is already hot', r, 1.0);
      setTimeout(() => { plant.target = 0.6; }, 2500);
    },
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cmd]'); if (b) { cmds[b.dataset.cmd](); draw(); return; }
    if (e.target.closest('#s-pause')) {
      paused = !paused; const pb = root.querySelector('#s-pause'); pb.textContent = paused ? 'Resume' : 'Pause'; pb.setAttribute('aria-pressed', String(paused));
    }
  });
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { threshold: 0.05 }).observe(root);
  addEventListener('resize', draw);
  draw(); timer = setInterval(loop, 200);
  return () => clearInterval(timer);
}
export { initSentinel };
