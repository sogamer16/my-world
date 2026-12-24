// Turns js/data.js into the page. A pure function (no DOM), so the browser renders it at load and
// tools/build.mjs runs the very same code to prerender index.html for crawlers and visitors without JavaScript.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const objText = (o) => (typeof o === 'string' ? o : o.text);
const objective = (o) => (typeof o === 'string' ? esc(o)
  : `<a class="inline-play" href="${esc(o.play)}" target="_blank" rel="noopener" title="Play ${esc(o.game)} in your browser">▶ ${esc(o.game)}</a> ${esc(o.text)}`);

// Card colour comes from `colour` in data.js (dark enough for white text); this one is for a project without it.
const COLOUR = '#2d2d35';

// The small mark in the corner of each card, chosen by what kind of project it is.
const ICONS = {
  hardware: '<path d="M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  software: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>',
  games: '<path d="M7 8h10a5 5 0 0 1 4.6 7c-.8 2-3 2.2-4.300.700L15.500 14h-7l-1.800 1.700c-1.3 1.500-3.500 1.300-4.300-.700A5 5 0 0 1 7 8zM8 10v3M6.500 11.500h3M16 11h.01M18 12h.01"/>',
  experience: '<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>',
};
const icon = (area) => `<span class="p-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${ICONS[area] || ICONS.software}</svg></span>`;

function project(q, D) {
  const colour = q.colour || COLOUR;
  const year = String(q.when || '').match(/\d{4}/)?.[0];
  const areas = q.experience ? ['experience'] : (q.areas || []);
  const badges = [q.featured ? '<span class="badge star">★ Good first look</span>' : '', q.award ? `<span class="badge award">♛ ${esc(q.award)}</span>` : '', q.play ? '<span class="badge play">▶ Playable</span>' : ''].join('');
  const links = (q.links || []).map((l) => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${q.play && /itch\.io\//.test(l.href) ? 'Play on itch.io' : esc(l.label)} ↗</a>`).join('');
  return `
    <details class="proj" id="${slug(q.name)}" style="--c:${colour}" data-areas="${areas.join(' ')}"${q.play ? ' data-playable="1"' : ''}>
      <summary>
        ${q.picture ? `<img class="p-thumb" src="assets/${esc(q.picture)}" alt="" decoding="async">` : icon(areas[0])}
        <span class="p-top"><span class="p-name">${esc(q.name)}</span>${badges ? `<span class="badges">${badges}</span>` : ''}</span>
        ${q.proof ? `<span class="p-proof">${esc(q.proof)}</span>` : ''}
        <span class="p-meta">${esc(q.plain)}${q.when ? `<span class="p-when"> · ${esc(q.when)}</span>` : ''}</span>
        ${year ? `<span class="p-field" aria-hidden="true"><small>${/present/i.test(q.when) ? 'Since' : 'Year'}</small>${year}</span>` : ''}
        <span class="p-role">${esc(q.role)}</span>
        <span class="p-result">${esc(objText(q.objectives[0]))}</span>
        <span class="p-toggle" aria-hidden="true"></span>
      </summary>
      <div class="p-body">
        ${(q.media || []).length ? `<div class="p-media">${q.media.map((m) => (/\.(mp4|webm)$/.test(m) ? `<video src="assets/${esc(m)}" controls muted playsinline preload="metadata"></video>` : `<img src="assets/${esc(m)}" alt="${esc(q.name)}" loading="lazy">`)).join('')}</div>` : ''}
        ${q.proof ? `<p class="p-outcome">${esc(q.proof)}${q.itch ? ` · ${q.itch.ratings} ratings on itch.io` : ''}</p>` : ''}
        ${q.name === 'Sentinel' ? `<div class="p-demo"><h4>Try it</h4><p class="fine">Send this pretend transformer a command and see whether Sentinel lets it through.</p><div id="sentinel-demo" class="sentinel"><noscript><p>The demo needs JavaScript.</p></noscript></div><p class="fine">Simulated for this page; the detector is a real isolation forest.</p></div>` : ''}
        <div class="p-main">
          <h4>About it</h4><p class="p-about">${esc(q.summary)}</p>
          <h4>What I did</h4><ul>${q.objectives.map((o) => `<li>${objective(o)}</li>`).join('')}</ul>
        </div>
        <aside class="p-side">
          ${q.flow ? `<h4>How it works</h4><ol class="flow">${q.flow.map((f) => `<li>${esc(f)}</li>`).join('')}</ol>` : ''}
          <h4>Built with</h4><p class="chips">${q.loot.map((l) => `<span>${esc(l)}</span>`).join('')}</p>
          ${q.logo ? `<img class="p-logo" src="assets/logos/${esc(q.logo)}" alt="${esc(q.name)} logo" loading="lazy">` : ''}
        </aside>
        <p class="p-actions">${q.play ? `<button type="button" class="btn small primary" data-play="${esc(q.play)}" data-title="${esc(q.name)}">▶ Play here</button><a class="btn small" href="${esc(q.play)}" target="_blank" rel="noopener">Open in a new tab ↗</a>` : ''}${links}</p>
        <div class="p-stage" hidden></div>
      </div>
    </details>`;
}

// The first card is a person: who, what they're after, and (on the back) how to reach them.
function idPass(D, mail) {
  const out = D.portals.map((p) => `<a class="btn small" href="${esc(p.href)}" target="_blank" rel="noopener">${esc(p.name)} ↗</a>`).join('');
  return `
  <div class="idpass" id="top">
    <div class="id-face id-front">
      <p class="id-kind"><span lang="ar">أهلاً</span> · Hello · <span lang="cy">Shwmae</span></p>
      <h1>${esc(D.hero.name)} <span lang="ar" dir="rtl">${esc(D.hero.nameAr)}</span></h1>
      <p class="id-role">${esc(D.hero.klass)} · ${esc(D.hero.guild)}</p>
      <p class="id-pitch">${esc(D.hero.pitch)}</p>
      <dl class="id-fields"><div><dt>Looking for</dt><dd>Internships &amp; part-time</dd></div><div><dt>Based in</dt><dd>${esc(D.hero.realm)}</dd></div></dl>
      <button type="button" class="id-flip" hidden>Contact me</button>
    </div>
    <div class="id-face id-back">
      <p class="id-kind">Get in touch</p>
      <p class="id-links"><a class="btn small primary" href="mailto:${esc(mail)}">Email me</a>${out}<a class="btn small" href="cv.pdf" download>CV (PDF)</a><button type="button" class="btn small" data-vcard hidden>Save contact</button></p>
      <p class="id-rights">${esc(D.hero.rights)}</p>
      <button type="button" class="id-flip" hidden>Back</button>
    </div>
  </div>`;
}

function renderApp(D) {
  const mail = D.email.join('@');
  const projects = D.quests.filter((q) => !q.experience), jobs = D.quests.filter((q) => q.experience);
  const more = projects.filter((q) => !q.main), games = (q) => (q.areas || []).join() === 'games';
  const portalLinks = D.portals.map((p) => `<a href="${esc(p.href)}" target="_blank" rel="noopener">${esc(p.href.replace(/^https?:\/\/(www\.)?/, ''))}</a>`).join(' · ');
  const familiar = D.skillTree.flatMap((b) => b.skills.filter((s) => s.rank === 1));
  const seekingTag = D.hero.seeking.split(':')[0];

  return `
  <div class="print-head">
    <h1>${esc(D.hero.name)}</h1>
    <p class="ph-role">${esc(D.hero.klass)} student · ${esc(D.hero.guild)} · ${esc(D.hero.realm)}</p>
    <p class="ph-links"><a href="mailto:${esc(mail)}">${esc(mail)}</a> · ${portalLinks}</p>
    <p>${esc(D.hero.summary)}</p>
    <p class="ph-seeking"><strong>${esc(D.hero.seeking)}</strong><br>${esc(D.hero.rights)}</p>
  </div>

  <div class="wallet-top" id="wallet">
    ${idPass(D, mail)}
    <div class="wallet-head no-print"><h2>Best work</h2><p class="sec-lede">Tap a card to take it out.</p></div>
  </div>

  <section id="experience" aria-labelledby="exp-h">
    <h2 id="exp-h">Experience</h2>
    ${jobs.map((q) => project(q, D)).join('')}
  </section>

  <section id="projects" aria-labelledby="proj-h">
    <h2 id="proj-h">Projects</h2>
    <div class="proj-list" id="proj-list">${projects.filter((q) => q.main).map((q) => project(q, D)).join('')}</div>
    <h3 class="more-h no-print" id="more-work">More</h3>
    <div class="proj-list" id="more-list">${more.map((q, i) => (games(q) && !more.slice(0, i).some(games) ? '<p class="print-only print-label">Games</p>' : '') + project(q, D)).join('')}</div>
  </section>

  <section id="skills" aria-labelledby="skills-h">
    <h2 id="skills-h">Skills</h2>
    <div class="skill-grid">${D.skillTree.map((b) => `
      <div class="skill-card"><h3>${esc(b.sub)}</h3><p class="chips">${b.skills.filter((s) => s.rank > 1).map((s) => `<span class="r${s.rank}">${esc(s.name)}</span>`).join('')}</p></div>`).join('')}
    </div>
    ${familiar.length ? `<p class="familiar"><strong>Familiar with:</strong> ${familiar.map((s) => esc(s.name)).join(', ')}</p>` : ''}
  </section>

  <section id="education" aria-labelledby="edu-h">
    <h2 id="edu-h">Education</h2>
    ${D.academies.map((a) => `<p class="row"><strong>${esc(a.name)}</strong> <span>${esc(a.what)}</span> <time>${esc(a.when)}</time></p>`).join('')}
  </section>

  <section id="leadership" aria-labelledby="lead-h">
    <h2 id="lead-h">Leadership and clubs</h2>
    ${D.guilds.filter((g) => g.cv !== false).map((g) => `<div class="row-block"><p class="row"><strong>${esc(g.role)}, ${esc(g.name)}</strong> <time>${esc(g.when)}</time></p><p class="detail">${esc(g.detail)}</p></div>`).join('')}
  </section>

  <section id="awards" aria-labelledby="aw-h">
    <h2 id="aw-h">Achievements and certificates</h2>
    <ul class="plain">${D.trophies.filter((t) => t.cv !== false).map((t) => `<li><strong>${esc(t.plain || t.name)}</strong> — ${esc(t.detail)}${t.when ? ` <time>(${esc(t.when)})</time>` : ''}</li>`).join('')}</ul>
    <p class="certs"><strong>Certificates:</strong> ${D.scrolls.map(esc).join(' · ')}</p>
  </section>

  <section id="more" aria-labelledby="more-h">
    <h2 id="more-h">Languages and interests</h2>
    <p>${D.hero.tongues.map((t) => `${esc(t.name)} (${esc(t.rank)})`).join(', ')}</p>
    <p class="interests">${D.pursuits.map((p) => esc(p.name)).join(', ')}</p>
  </section>

  <section class="hello" id="contact" aria-labelledby="hello-h">
    <h2 id="hello-h">Say hello</h2>
    <p class="sec-lede">${esc(D.hero.seeking)} ${esc(D.hero.rights)}</p>
    <p class="cta">
      <a class="btn primary" href="mailto:${esc(mail)}">Email me</a>
      ${D.portals.map((p) => `<a class="btn" href="${esc(p.href)}" target="_blank" rel="noopener">${esc(p.name)} ↗</a>`).join('')}
    </p>
    <form class="note" id="note" hidden>
      <label for="note-text"><strong>Got a problem you're working on?</strong> Tell me a little about it and I'll have a think about how I could help.</label>
      <textarea id="note-text" rows="3" placeholder="For example: we log sensor data from our site and want to catch faults earlier…"></textarea>
      <a class="btn small" id="note-send" href="mailto:${esc(mail)}">Open in my email app</a>
    </form>
  </section>

  <footer class="foot"><p>Updated ${esc(D.hero.updated)} · <a href="cv.pdf" download>Download CV (PDF)</a> · <a href="#top">Back to top ↑</a></p></footer>`;
}

export { esc, renderApp, slug };
