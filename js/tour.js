// The 30-second tour: three cards, one after another, each with a line about it, then the ways to get in touch.
// It moves on by itself (not with reduced motion), and can be paused, skipped or closed. Touching the card pauses it too.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

class Tour {
  constructor({ names, lines, reduce, mail, linkedin, show, changed }) {
    Object.assign(this, { names, lines, reduce, show, changed, on: false, at: 0, moving: false });
    const el = this.el = document.createElement('section');
    el.className = 'tour'; el.hidden = true; el.tabIndex = -1; el.setAttribute('aria-label', '30-second tour');
    el.innerHTML = `
      <div class="t-bars" aria-hidden="true">${names.map(() => '<i><b></b></i>').join('')}</div>
      <p class="t-line" aria-live="polite"></p>
      <p class="t-end" hidden><a class="btn small primary" href="cv.pdf" download>Get my CV</a><a class="btn small" href="mailto:${esc(mail)}">Email me</a>${linkedin ? `<a class="btn small" href="${esc(linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>` : ''}</p>
      <p class="t-keys"><button type="button" class="btn small" data-t="close">Close</button><button type="button" class="btn small" data-t="pause">Pause</button><button type="button" class="btn small primary" data-t="next">Next</button></p>`;
    this.bars = [...el.querySelectorAll('.t-bars i')]; this.line = el.querySelector('.t-line'); this.end = el.querySelector('.t-end');
    this.key = (k) => el.querySelector(`[data-t="${k}"]`);
    el.addEventListener('click', (e) => {
      const k = e.target.closest('[data-t]')?.dataset.t;
      if (k === 'close') this.close(); else if (k === 'pause') this.pause(!this.paused); else if (k === 'next') this.step(this.at + 1);
    });
    el.addEventListener('animationend', (e) => { if (e.animationName === 'fill') this.step(this.at + 1); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.on) { e.stopImmediatePropagation(); this.close(); } }, true);
  }
  start() { this.on = true; this.el.hidden = false; this.step(0); this.el.focus({ preventScroll: true }); }
  step(n) {
    const name = this.names[n], last = !name; this.at = n;
    this.moving = true; this.show(name); this.moving = false;
    this.pause(this.reduce);
    this.bars.forEach((b, i) => { b.className = i < n ? 'full' : i === n ? 'now' : ''; });
    this.line.textContent = last ? "That's a little of what I do. I'd love to hear from you, or have a look around." : this.lines[name] || '';
    this.end.hidden = !last; this.key('next').hidden = last; this.key('pause').hidden = last || this.reduce;
    this.key('close').textContent = last ? 'Look around' : 'Close';
    if (last && !this.el.contains(document.activeElement)) this.el.focus({ preventScroll: true });
  }
  pause(stop = true) {
    if (!this.on || this.moving) return;
    this.paused = stop; this.el.classList.toggle('paused', stop); this.key('pause').textContent = stop ? 'Carry on' : 'Pause';
  }
  // you went somewhere yourself, so it steps aside
  leave() { if (!this.on || this.moving) return; this.on = false; this.el.hidden = true; }
  close() { const { from } = this; this.moving = true; this.show(); this.moving = false; this.leave(); this.changed(); from?.focus({ preventScroll: true }); }
}

export { Tour };
