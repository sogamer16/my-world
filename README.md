# my-world

An explorable 3D character sheet for Sohaib Qutub — a fantasy-RPG take on a portfolio.
Seven floating realms (Character, Quests, Skills, Trophies, Pursuits, Guilds, Portal) built with three.js.

## Run

No build step. Serve the folder with any static server:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

To publish, enable GitHub Pages for the repository (Settings → Pages → deploy from branch, root).

## Edit

All content lives in `js/data.js`. `hero.seeking` is the line about what I'm looking for (Portal and CV); `hero.updated` is the date shown on the CV; `email` is stored in two parts. Quests with `featured: true` are marked "Start here". A quest can list links to its code, demo or photos: `links: [{ label: 'Code', href: 'https://…' }]`; they show on the Quests panel and in the plain view. The Pillars of Iram has three islets, joined by rope bridges: the Workshop (hardware), the Observatory (software) and the Arcade (games). Picking a tab flies the camera to that islet; clicking an islet picks its tab, and clicking a project's landmark opens its card (hovering names it). Each project's landmark is built in `landmarkOf` in `js/main.js`, keyed by the project's name; a project without one gets a glowing stand-in. The Arcade's places are set by `arcadeOrder`. The landmark models (chimera-tower, chimera-ant, hunter, bedouin-tent, reactor, battery-robot, vr-headset, hvac-unit, anqa-robot, telescope, transformer, solar-panel) were generated with Meshy and reduced to about 10k triangles with `gltf-transform optimize --simplify-ratio … --texture-size 512 --texture-compress webp --compress draco`. Projects sit under three tabs, Hardware, Software and Games, set by `areas` on each quest (`areas` in `js/data.js` names the tabs; a project can list two, as ABAAD does). Experience stays above the tabs. A link such as `#quests/games` opens a tab, and `#quests/chimera-ants` opens that project in its tab. A game with `play` gets a ▶ Play button (itch.io's direct game address, which changes when a new build is uploaded) and `award` adds a badge. The CV groups projects the same way and lists games one line each. A line in a quest's `objectives` can be a game, `{ game, play, text }`: its name becomes a ▶ link that opens the game straight to its menu (`play` is itch.io's direct game address, which changes when a new build is uploaded, so update it after re-uploading). The scene and navigation are in `js/main.js`, styling in `css/style.css`.
Type and colour: the page loads three font families, Cinzel (headings), Spectral (body) and Aref Ruqaa (Arabic). Oswald and Graduate are used only for the CISSA banner and the hoodie print and load after the page (`textureFonts` in `js/main.js`). Panels are 90% opaque and realm colours used as text go through `--accent-ink` (the colour lightened), so text passes WCAG AA contrast even in front of a bright sky. Nothing hides the keyboard focus ring; use `:focus-visible` and leave the outline on.
three.js r170 is vendored in `vendor/three` (MIT).
The 3D props in `assets/models` were generated with Meshy and compressed with gltf-transform (`gltf-transform draco in.glb out.glb`; WebP textures). The Draco decoder is vendored in `vendor/three/addons/libs/draco`. Models load a few at a time, the island in view and its neighbours first, with a progress bar on the title screen.

The islands are grouped by the places I have lived, in order: Makkah (Hejaz courtyard, date palms, roshan house), Swansea (lighthouse, castle ruin, red dragon, drizzle, and the Duke of Edinburgh Bronze Award medal, which carries the award's badge via `medalLogo` on that trophy in `js/data.js`) and Melbourne (tram, sandstone arch, gum trees, laneway lamps, and Wadi Abqar, where the skill tree grows). Each land sets its own sky, fog and light; see `lands` in `js/data.js`.

Plain names come first: each realm in `realms` (`js/data.js`) has `short` (the hotbar label, e.g. Projects) and `heading` (the panel title, e.g. Experience & projects); its fantasy `name` (Quests) stays on the island, in the hotbar tooltip and as a small italic line under the heading. Section titles, trophies (`plain`) and quest types work the same way: plain label, fantasy name after it. The Strengths radar shows the shape and the evidence, no scores.

Controls: scroll, swipe, arrow keys, `1`–`7`, the hotbar, or click an island. On the Archery Range, click the target (or press space) to shoot.
The title screen leads with the plain facts: name, role, a one-line pitch (`hero.pitch`), what I'm open to (the part of `hero.seeking` before the colon), two equal buttons (**Explore the world** and **View CV & projects**) and Email · LinkedIn · GitHub links. The fantasy title and the route sit below. A returning visitor sees **Continue · <realm>** and picks up at the realm they last read (remembered in the browser). The header has **CV** (the plain one-page version, printable to PDF) and **Contact**, a menu with email, LinkedIn, GitHub and a copy-email button, reachable from every realm. A one-time hint explains the Archery Range on first visit.
Each realm has a link, e.g. `#quests`, and so does each quest or pursuit, e.g. `#quests/sentinel` (opening one puts its link in the address bar). Every panel ends with a "Next chapter" button. `#summary` opens the plain one-page version, which also prints cleanly to PDF and is shown automatically when WebGL is unavailable. `cv.pdf` (linked as **CV (PDF)** under the title buttons and in the plain version's top bar) is a saved A4 print of that page: after changing `js/data.js`, open `#summary`, print it to PDF on A4 and replace `cv.pdf`, or it will be out of date. The project list in the `<noscript>` block of `index.html` (for search engines and visitors without JavaScript) is copied from the same quests and needs the same update.

**Generated copies.** After changing `js/data.js`, run `node tools/build.mjs --pdf` (needs Playwright; `NODE_PATH=$(npm root -g)` works for a global install). It rewrites the `<noscript>` project list in `index.html` and reprints `cv.pdf` from `#summary`, so neither goes stale. Without `--pdf` it only updates the noscript list.

**Start here strip and loading.** The title screen lists the quests marked `featured: true` as one-click buttons that start the world and open that project. Until a visitor presses Explore, only the island in view and its neighbours are downloaded (about a third of the models); `unlock()` in `js/loader.js` releases the rest.

**Feel.** Project cards start collapsed, each with its strongest line (the first `objectives` entry) underneath; opening one scrolls it to the top of the panel. Each chapter shows a row of seven pips. One-time hints sit in the bottom-left corner and can be dismissed with ×. On phones the panel is a bottom sheet: drag the handle to peek, half or tall; tap it to open or close. The header's ♪ button turns on optional ambient sound (`js/sound.js`, synthesised in the browser, no audio files, off by default); the drone changes key with the land. The camera sways gently and each island settles into place when you arrive; both stop under `prefers-reduced-motion`.

After changing any file in `js/` or `css/`, run `./bump.sh`: it raises the `?v=` number everywhere (index.html, every import in `js/`, asset URLs) so browsers fetch the new version instead of a cached one. Every import between the site's own modules must keep its `?v=`, or the browser loads a second copy of that module.

Code: `js/main.js` is the entry point (renderer, realms ring, navigation, input, frame loop). It imports `loader.js` (model queue), `props.js` (shared basics and everything placed on the islands), `islets.js` (terrain and the Projects islets), `sky.js` (the scene and its sky) and `panels.js` (panel HTML, hints, contact menu). `summary.js` is the plain CV page and works without the others. The modules import each other, so they load in this order: loader → props → islets → sky → panels → main. Code that runs at load time (outside a function) may only use names from its own file or from a file earlier in that order; anything else throws "Cannot access … before initialization".

Logos in `assets/logos` belong to their organisations and are shown only to identify where I study and take part: University of Melbourne (Wikimedia), Trinity College, Olchfa School and CISSA (their own websites). The Saudi Students Association in Melbourne (SSAM) logo is the club's official logo, supplied by me. The Duke of Edinburgh's Award badge (`dofe.webp`, cropped to the oval) was supplied by me and is shown only to mark the Bronze Award I hold. The leavers-hoodie print is redrawn in code (`hoodiePrint` in `js/main.js`).

The hero figure (`assets/models/me.glb`) was generated with Meshy from a full-length photo of me.

The car at the camp (`assets/models/car.glb`) is my silver 2005 Holden Astra CD hatchback, generated with Meshy; its number plates are left blank.

Saudi touches: the Makkah island has a majlis with dallah and dates (Meshy models); Al Sadu weave is drawn in code for the rugs and the panel trim; the Melbourne camp is a kashta; every place has its Arabic name; a crescent replaces the full moon.

Arab folklore: the Quests stones are the pillars of Iram (إرم ذات العماد); a verse attributed to Antarah ibn Shaddad is carved by the archery range; the skill tree grows in Wadi Abqar (وادي عبقر), the valley of the jinn who inspired poets, where the word for genius comes from, and its jinn drift round the tree as wisps. Content is in `folklore` in `js/data.js`.

The journey is told as one story in seven chapters. Short lines in Arabic and English on the Quests and Guilds panels (`mottos` in `js/data.js`); a Córdoba-style arch and a chess table on the archery island.
