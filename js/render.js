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
  const links = (q.links || []).map((l) => `<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('');
  return `
    <details class="proj" id="${slug(q.name)}" style="--c:${colour}" data-areas="${areas.join(' ')}"${q.play ? ' data-playable="1"' : ''}>
      <summary>
        ${q.picture ? `<img class="p-thumb" src="assets/${esc(q.picture)}" alt="" loading="lazy">` : icon(areas[0])}
        <span class="p-top"><span class="p-name">${esc(q.name)}</span>${badges ? `<span class="badges">${badges}</span>` : ''}</span>
        <span class="p-meta">${esc(q.plain)}${q.when ? `<span class="p-when"> · ${esc(q.when)}</span>` : ''}</span>
        ${year ? `<span class="p-field" aria-hidden="true"><small>${/present/i.test(q.when) ? 'Since' : 'Year'}</small>${year}</span>` : ''}
        <span class="p-role">${esc(q.role)}</span>
        <span class="p-result">${esc(objText(q.objectives[0]))}</span>
        <span class="p-toggle" aria-hidden="true"></span>
      </summary>
      <div class="p-body">
        ${q.picture ? `<img class="p-banner" src="assets/${esc(q.picture)}" alt="" loading="lazy">` : ''}
        <div class="p-main">
          <h4>About it</h4><p class="p-about">${esc(q.summary)}</p>
          <h4>What I did</h4><ul>${q.objectives.map((o) => `<li>${objective(o)}</li>`).join('')}</ul>
        </div>
        <aside class="p-side">
          ${q.flow ? `<h4>How it works</h4><ol class="flow">${q.flow.map((f) => `<li>${esc(f)}</li>`).join('')}</ol>` : ''}
          <h4>Built with</h4><p class="chips">${q.loot.map((l) => `<span>${esc(l)}</span>`).join('')}</p>
          ${q.logo ? `<img class="p-logo" src="assets/logos/${esc(q.logo)}" alt="${esc(q.name)} logo" loading="lazy">` : ''}
        </aside>
        <p class="p-actions">${q.play ? `<button type="button" class="btn small primary" data-play="${esc(q.play)}" data-title="${esc(q.name)}">▶ Play here</button><a class="btn small" href="${esc(q.play)}" target="_blank" rel="noopener">Open in a new tab ↗</a>` : ''}${links}${q.name === 'Sentinel' ? '<a class="btn small" href="#demo">Try the live demo ↑</a>' : ''}</p>
        <div class="p-stage" hidden></div>
      </div>
    </details>`;
}

// The shelf of games that live on itch.io: its picture (or a title card if it has none), a pitch, and where to play.
const hue = (t) => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
function gameShelf(D) {
  const games = D.quests.filter((q) => q.play && (q.links || []).some((l) => /itch\.io\//.test(l.href)));
  if (!games.length) return '';
  const page = (q) => q.links.find((l) => /itch\.io\//.test(l.href)).href;
  const profile = (D.portals.find((p) => /itch\.io/.test(p.href)) || {}).href || 'https://itch.io';
  return `
  <section id="games" class="shelf" aria-labelledby="games-h">
    <h2 id="games-h">Games on itch.io</h2>
    <p class="sec-lede">${games.length} games you can play in your browser, made in game jams and on my own. No download needed.</p>
    <div class="game-grid">${games.map((q) => `
      <article class="game">
        <a class="cover${q.picture ? '' : ' drawn'}" href="${esc(page(q))}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true" ${q.picture ? '' : `style="--h:${hue(q.name)}"`}>
          ${q.picture ? `<img src="assets/${esc(q.picture)}" alt="" loading="lazy">` : `<span>${esc(q.name)}</span>`}
        </a>
        <div class="g-body">
          <h3>${esc(q.name)}</h3>
          <p class="g-meta">${esc(q.plain)} · ${esc(q.when)}${q.award ? ` · <span class="g-award">♛ ${esc(q.award)}</span>` : ''}</p>
          ${q.itch ? `<p class="g-rate"><span aria-hidden="true">★</span> ${q.itch.ratings} ratings${q.itch.comments ? ` · ${q.itch.comments} comments` : ''} on itch.io</p>` : ''}
          <p class="g-pitch">${esc(q.tagline || q.summary)}</p>
          <p class="g-actions"><a class="btn small primary" href="${esc(page(q))}" target="_blank" rel="noopener">Play on itch.io ↗</a><a class="btn small" href="#${slug(q.name)}" data-open="${slug(q.name)}">Details</a></p>
        </div>
      </article>`).join('')}
    </div>
    <p class="cta"><a class="btn" href="${esc(profile)}" target="_blank" rel="noopener">See all my games on itch.io ↗</a></p>
  </section>`;
}

function renderApp(D) {
  const mail = D.email.join('@');
  const projects = D.quests.filter((q) => !q.experience), jobs = D.quests.filter((q) => q.experience);
  const counts = { all: projects.length };
  D.areas.forEach((a) => { counts[a.id] = projects.filter((q) => (q.areas || []).includes(a.id)).length; });
  counts.playable = projects.filter((q) => q.play).length;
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

  <section class="hero" id="top">
    <p class="greet"><span lang="ar">أهلاً</span><i>·</i>Hello<i>·</i><span lang="cy">Shwmae</span></p>
    <h1>Hi, I'm ${esc(D.hero.name.split(' ')[0])}. <span class="ar" lang="ar" dir="rtl">${esc(D.hero.nameAr)}</span></h1>
    <p class="lede">${esc(D.hero.klass)} student at the ${esc(D.hero.guild)}. ${esc(D.hero.pitch)}</p>
    <p class="status"><i aria-hidden="true"></i>${esc(seekingTag)} · ${esc(D.hero.realm)}</p>
    <p class="cta">
      <a class="btn primary" href="#demo">Try the demo</a>
      <a class="btn" href="#projects">See all ${projects.length} projects</a>
      <a class="btn ghost" href="cv.pdf" download>Download my CV</a>
    </p>
  </section>

  <section class="demo-sec" id="demo" aria-labelledby="demo-h">
    <p class="eyebrow">Something I built</p>
    <h2 id="demo-h">Have a play with Sentinel</h2>
    <p class="sec-lede">Sentinel is a guard for high-voltage substations. Before a command is allowed to run, it checks whether the command makes sense for what the machine is physically doing. Below is a small pretend substation transformer you can try it on.</p>
    <ol class="how">
      <li><b>Watch</b><span>The three lines are live readings from the pretend machine.</span></li>
      <li><b>Send a command</b><span>Start with an everyday one, then try the pretend attacks.</span></li>
      <li><b>See what Sentinel thinks</b><span>It explains, in plain words, why it let a command through or held it back.</span></li>
    </ol>
    <div id="sentinel-demo" class="sentinel"><noscript><p class="fine">The demo needs JavaScript. You can read about Sentinel in the projects below.</p></noscript></div>
    <p class="fine">This is a small, simulated version made for this page: the machine is pretend, but the detector is a real isolation forest, the same kind of model as in the full project. <a href="#sentinel" data-open="sentinel">Read about the full Sentinel</a>.</p>
  </section>

  <section id="experience" aria-labelledby="exp-h">
    <h2 id="exp-h">Experience</h2>
    ${jobs.map((q) => project(q, D)).join('')}
  </section>

  <section id="projects" aria-labelledby="proj-h">
    <h2 id="proj-h"><span class="no-print">Things I've made</span><span class="print-only">Projects</span></h2>
    <p class="sec-lede">${projects.length} projects, from irrigation sensors to game jams. Tap any one to open it.</p>
    <div class="filters" id="filters" hidden>
      <div class="chips-row" role="group" aria-label="Filter projects">
        <button type="button" data-filter="all" aria-pressed="true">All <small>${counts.all}</small></button>
        ${D.areas.map((a) => `<button type="button" data-filter="${esc(a.id)}" aria-pressed="false">${esc(a.name)} <small>${counts[a.id]}</small></button>`).join('')}
        <button type="button" data-filter="playable" aria-pressed="false">▶ Playable <small>${counts.playable}</small></button>
      </div>
      <button type="button" class="linklike" id="toggle-all">Open all</button>
    </div>
    <div class="proj-list" id="proj-list">${projects.map((q, i) => ((q.areas || []).join() === 'games' && !projects.slice(0, i).some((x) => (x.areas || []).join() === 'games') ? '<p class="print-only print-label">Games</p>' : '') + project(q, D)).join('')}</div>
    <p class="fine" id="filter-note" hidden></p>
  </section>

  ${gameShelf(D)}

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
