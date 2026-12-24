# World improvements — design

**Intent.** The site exists to get Sohaib an internship or graduate role. Recruiters give it seconds; the 3D world should be the reward for a quick look, not a toll before it.

**Goals.** (1) A "Start here" strip on the title screen that opens the three featured projects directly. (2) Do not download the whole 4.4 MB model set before the visitor chooses to explore. (3) One source of truth: the `<noscript>` list and `cv.pdf` generated from `js/data.js`. (4) Fix what a real run-through in a browser turns up.

**Non-goals / anti-goals.** No change to theme, art, copy or realms. Nothing that makes the world slower or less reachable. No build step needed to *run* the site.

**Approaches considered.** Start strip: title-screen strip (chosen) vs. reordering realms (rejected: breaks the story). Loading: gate far models until "Explore" (chosen) vs. lazy-load per island only (rejected: pop-in while travelling). Generation: Node script using the existing data module, with Playwright for the PDF (chosen) vs. templating in the browser only (rejected: the PDF would stay manual).

**Design.**
- `panels.js` renders `.start-strip` from quests with `featured: true`; clicking one starts the world and opens that quest (`data-quest`).
- `loader.js` only fetches models within one hop of the current island until `unlock()` (called by `start()`); the progress bar counts only eligible models.
- `tools/build.mjs` rewrites the `<noscript>` block between markers in `index.html`; `--pdf` prints `#summary` to A4 `cv.pdf`.
- Polish fixes come from screenshots at desktop and phone sizes.
