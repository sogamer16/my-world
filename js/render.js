// Turns js/data.js into the page. A pure function (no DOM), so the browser renders it at load and
// tools/build.mjs runs the very same code to prerender index.html for crawlers and visitors without JavaScript.

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const objective = (o) => (typeof o === 'string' ? esc(o)
  : `<a class="inline-play" href="${esc(o.play)}" target="_blank" rel="noopener" title="Play ${esc(o.game)} in your browser">▶ ${esc(o.game)}</a> ${esc(o.text)}`);

// Card colour comes from `colour` in data.js (dark enough for white text); this one is for a project without it.
const COLOUR = '#2d2d35';

// A card is a real slab (css/wallet.css and js/wallet.js turn it in 3D): the picture is on the front and everything else is on
// the back, on one or more pages with the buttons under them. Without JavaScript the two sides simply follow each other.
// every card is engraved with its own piece of the same map
const piece = (id) => { let n = 7; for (const c of id) n = (n * 31 + c.charCodeAt(0)) % 10007; return [n % 101, Math.floor(n / 101) % 101]; };

function card({ later = false, id, name, cls = '', colour, picture, front, attrs = '', pages, actions = '' }) {
  const tabs = pages.filter((p) => p.html);
  return `
    <article class="proj ${cls}" id="${id}" style="--c:${colour};--map:${piece(id).map((n) => `${n}%`).join(' ')}"${attrs} aria-label="${esc(name)}">
      <div class="p-slab">
        <span class="p-edge" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <div class="p-face">
          ${picture ? `<img class="p-thumb" src="assets/${esc(picture)}" alt="" decoding="async"${later ? ' loading="lazy"' : ''}>` : ''}
          <span class="p-lines" aria-hidden="true"></span>
          ${front}
          <span class="p-shine" aria-hidden="true"><i class="p-glint"></i></span>
          <button type="button" class="p-open" hidden>Open ${esc(name)}</button>
          <button type="button" class="p-done" data-done aria-label="Done" hidden>✕</button>
        </div>
        <div class="p-back">
          <span class="p-lines" aria-hidden="true"></span>
          <div class="p-head${tabs.length > 1 ? ' tabbed' : ''}"><b>${esc(name)}</b>${tabs.length > 1 ? `<div class="p-tabs" role="tablist" aria-label="${esc(name)}" hidden>${tabs.map((p, i) => `<button type="button" role="tab" id="${id}-t${i}" aria-controls="${id}-p${i}">${p.label}</button>`).join('')}</div>` : ''}<button type="button" class="p-flip" aria-label="Turn back to the picture" hidden>↻</button><button type="button" class="p-done" data-done aria-label="Done" hidden>✕</button></div>
          <div class="p-body">${tabs.map((p, i) => `<div class="p-page ${p.cls || ''}" id="${id}-p${i}"${tabs.length > 1 ? ` role="tabpanel" aria-labelledby="${id}-t${i}"` : ''}>${p.html}</div>`).join('')}</div>
          ${actions ? `<p class="p-actions">${actions}</p>` : ''}
          <span class="p-shine" aria-hidden="true"><i class="p-glint"></i></span>
        </div>
      </div>
    </article>`;
}

const media = (m) => `<figure>${/\.(mp4|webm)$/.test(m.src) ? `<video src="assets/${esc(m.src)}" aria-label="${esc(m.alt)}" controls muted playsinline preload="metadata"></video>` : `<button type="button" class="p-zoom" data-zoom="${esc(m.caption || m.alt)}" aria-label="Make this picture bigger"><img src="assets/${esc(m.src)}" alt="${esc(m.alt)}" loading="lazy"></button>`}${m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ''}</figure>`;

function project(q) {
  const year = String(q.when || '').match(/\d{4}/)?.[0];
  const since = year ? `${/present/i.test(q.when) ? 'Since ' : ''}${year}` : '';
  const links = (q.links || []).map((l) => `<a class="btn small" href="${esc(l.href)}" target="_blank" rel="noopener">${q.play && /itch\.io\//.test(l.href) ? 'itch.io' : esc(l.label)} ↗</a>`).join('');
  const demo = q.name === 'Sentinel';
  // a real link to the card's own page, so it can be copied or followed; js/app.js opens the phone's share sheet instead
  const send = `<a class="btn small p-send" href="card/${slug(q.name)}/" aria-label="Share ${esc(q.name)}" title="Share this card"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M7.5 7.5 12 3l4.5 4.5M7 11H5.5v9.5h13V11H17"/></svg></a>`;
  const actions = `${demo ? '<button type="button" class="btn small primary" data-demo hidden>▶ Try the demo</button>' : ''}${q.play ? `<button type="button" class="btn small primary" data-play="${esc(q.play)}" data-title="${esc(q.name)}">▶ Play here</button>` : ''}${links}${send}`;
  const chips = q.loot.map((l) => `<span>${esc(l)}</span>`).join('');
  return card({
    later: !q.main && !q.experience, id: slug(q.name), name: q.name, actions, cls: q.picture ? '' : 'plain', colour: q.colour || COLOUR, picture: q.picture,
    attrs: ` data-areas="${(q.experience ? ['experience'] : (q.areas || [])).join(' ')}"`,
    front: `
        <span class="p-top"><span class="p-name">${esc(q.name)}</span></span>
        <span class="p-proof">${esc(q.proof || q.plain)}</span>
        <span class="p-meta">${esc(q.plain)}${q.when ? `<span class="p-when"> · ${esc(q.when)}</span>` : ''}</span>
        ${since ? `<span class="p-field" aria-hidden="true">${since}</span>` : ''}
        ${q.picture ? '' : `<span class="p-line">${esc(q.summary)}</span>`}
        <span class="p-role">${esc(q.role)}</span>`,
    pages: [
      { label: 'About', html: `<p class="p-kind">${esc(q.role)}${q.itch ? ` · ${q.itch.ratings} ratings on itch.io` : ''}</p><p class="p-about">${esc(q.summary)}</p>` },
      { label: 'What I did', html: `<ul>${q.objectives.map((o) => `<li>${objective(o)}</li>`).join('')}</ul>` },
      { label: 'Details', cls: 'p-side', html: `${q.flow ? `<h4>How it works</h4><ol class="flow">${q.flow.map((f) => `<li>${esc(f)}</li>`).join('')}</ol>` : ''}<h4>Built with</h4><p class="chips">${chips}</p>${q.logo ? `<img class="p-logo" src="assets/logos/${esc(q.logo)}" alt="${esc(q.name)} logo" loading="lazy">` : ''}` },
      { label: 'Pictures', cls: 'p-media', html: (q.media || []).map(media).join('') },
    ],
  });
}

function aboutCard(D, id, pages) {
  const a = D.aboutCards[id];
  return card({
    later: true, id, name: a.title, cls: 'info', colour: a.colour, picture: a.picture, pages,
    front: `<span class="p-top"><h2 class="p-name">${esc(a.title)}</h2></span><span class="p-proof">${esc(a.line)}</span>`,
  });
}

// The first card is a person: who, what they're after, and (on the back) how to reach them.
function idPass(D, mail) {
  const out = D.portals.map((p) => `<a href="${esc(p.href)}" target="_blank" rel="noopener">${esc(p.name)} ↗</a>`).join('');
  return `
  <div class="idpass" id="top">
    <div class="id-slab">
      <span class="p-edge" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      <div class="id-face id-front">
        <h1>${esc(D.hero.name)} <span lang="ar" dir="rtl">${esc(D.hero.nameAr)}</span></h1>
        <span class="id-lines" aria-hidden="true"><i class="id-glow"><i></i></i></span>
        <p class="id-says">${esc(D.hero.pitch)}</p>
        <p class="id-role">${esc(D.hero.klass)}</p>
        <p class="id-open">Open to internships &amp; part-time work</p>
        <button type="button" class="id-flip" aria-label="Turn over to contact me" hidden>↻</button>
        <span class="p-shine" aria-hidden="true"><i class="p-glint"></i></span>
      </div>
      <div class="id-face id-back">
        <p class="id-kind">Get in touch</p>
        <p class="id-pitch">${esc(D.hero.seeking)}</p>
        <p class="id-links"><a href="mailto:${esc(mail)}">Email me</a>${out}<a href="cv.pdf" download>CV (PDF)</a><button type="button" data-tilt hidden>Tilt with my phone</button></p>
        <p class="id-rights">${esc(D.hero.rights)}</p>
        <button type="button" class="id-flip" aria-label="Turn back to the front" hidden>↻</button>
        <span class="p-shine" aria-hidden="true"><i class="p-glint"></i></span>
      </div>
    </div>
  </div>`;
}

function renderApp(D) {
  const mail = D.email.join('@');
  const projects = D.quests.filter((q) => !q.experience), jobs = D.quests.filter((q) => q.experience);
  const more = projects.filter((q) => !q.main), games = (q) => (q.areas || []).join() === 'games';
  const portalLinks = D.portals.map((p) => `<a href="${esc(p.href)}" target="_blank" rel="noopener">${esc(p.href.replace(/^https?:\/\/(www\.)?/, ''))}</a>`).join(' · ');
  const familiar = D.skillTree.flatMap((b) => b.skills.filter((s) => s.rank === 1));

  return `
  <div class="print-head">
    <h1>${esc(D.hero.name)}</h1>
    <p class="ph-role">${esc(D.hero.klass)} student · ${esc(D.hero.guild)} · ${esc(D.hero.realm)}</p>
    <p class="ph-links"><a href="mailto:${esc(mail)}">${esc(mail)}</a> · ${portalLinks}</p>
    <p>${esc(D.hero.summary)}</p>
    <p class="ph-seeking"><strong>${esc(D.hero.seeking)}</strong><br>${esc(D.hero.rights)}</p>
  </div>

  ${idPass(D, mail)}

  <section id="experience" aria-labelledby="exp-h">
    <h2 id="exp-h">Experience</h2>
    ${jobs.map(project).join('')}
  </section>

  <section id="projects" aria-labelledby="proj-h">
    <h2 id="proj-h">Projects</h2>
    <div id="wallet">${projects.filter((q) => q.main).map(project).join('')}</div>
    <div id="more-work">${more.map((q, i) => (games(q) && !more.slice(0, i).some(games) ? '<p class="print-only print-label">Games</p>' : '') + project(q)).join('')}</div>
  </section>

  <div id="about">
    ${aboutCard(D, 'skills', [
      ...D.skillTree.map((b) => ({ label: esc(b.sub.split(' ')[0]), html: `<div class="skill-card"><h3>${esc(b.sub)}</h3><p class="chips">${b.skills.filter((s) => s.rank > 1).map((s) => `<span class="r${s.rank}">${esc(s.name)}</span>`).join('')}</p></div>` })),
      { label: 'Familiar', html: familiar.length ? `<p class="familiar"><strong>Familiar with:</strong> ${familiar.map((s) => esc(s.name)).join(', ')}</p>` : '' }])}
    ${aboutCard(D, 'education', [{ label: 'Education', html: D.academies.map((a) => `<p class="row"><strong>${esc(a.name)}</strong> <span>${esc(a.what)}</span> <time>${esc(a.when)}</time></p>`).join('') }])}
    ${aboutCard(D, 'leadership', [{ label: 'Leadership', html: D.guilds.filter((g) => g.cv !== false).map((g) => `<div class="row-block"><p class="row"><strong>${esc(g.role)}, ${esc(g.name)}</strong> <time>${esc(g.when)}</time></p><p class="detail">${esc(g.detail)}</p></div>`).join('') }])}
    ${aboutCard(D, 'awards', [
      { label: 'Achievements', html: `<ul class="plain-list">${D.trophies.filter((t) => t.cv !== false).map((t) => `<li><strong>${esc(t.plain || t.name)}</strong>: ${esc(t.detail)}${t.when ? ` <time>(${esc(t.when)})</time>` : ''}</li>`).join('')}</ul>` },
      { label: 'Certificates', html: `<p class="certs"><strong class="print-only">Certificates: </strong>${D.scrolls.map((c) => `<span>${esc(c)}</span>`).join('<i> · </i>')}</p>` }])}
    ${aboutCard(D, 'more', [{ label: 'Languages', html: `
      <p>${D.hero.tongues.map((t) => `${esc(t.name)} (${esc(t.rank)})`).join(', ')}</p>
      <p class="interests">${D.pursuits.map((p) => esc(p.name)).join(', ')}</p>` }])}
  </div>

  <section class="hello" id="contact" aria-labelledby="hello-h">
    <h2 id="hello-h">Say hello</h2>
    <p class="sec-lede">${esc(D.hero.seeking)} ${esc(D.hero.rights)}</p>
    <p class="cta">
      <a class="btn small primary" href="mailto:${esc(mail)}">Email me</a>
      ${D.portals.map((p) => `<a class="btn small" href="${esc(p.href)}" target="_blank" rel="noopener">${esc(p.name)} ↗</a>`).join('')}
      <button type="button" class="btn small" data-vcard hidden>Save contact</button>
    </p>
    <form class="note" id="note" hidden>
      <label for="note-text"><strong>Got a problem you're working on?</strong> Tell me a little about it.</label>
      <textarea id="note-text" rows="2" placeholder="For example: we want to catch faults in our sensors earlier…"></textarea>
      <a class="btn small" id="note-send" href="mailto:${esc(mail)}">Open in my email app</a>
    </form>
    <p class="foot">Updated ${esc(D.hero.updated)}. The little models on the cards are illustrations; screenshots and game covers inside them are real.</p>
  </section>

  <dialog id="big" aria-labelledby="big-title"><div class="big-bar"><b id="big-title"></b><button type="button" class="btn small" data-close>Done</button></div><div class="big-slot"></div></dialog>
  <div class="demo-home"><div id="sentinel-demo" class="sentinel"><noscript><p>The demo needs JavaScript.</p></noscript></div></div>`;
}

export { esc, renderApp, slug };
