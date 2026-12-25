# Sohaib Qutub — a living CV

A CV that works: a friendly one-page site where visitors can try a live (simulated) intrusion detector, open any of the projects, play the games in the page, and download the CV. The same page prints to a clean two-page A4 CV.

## Run

No build step to *view* it. Serve the folder with any static server:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

To publish, enable GitHub Pages for the repository (Settings → Pages → deploy from branch, root).

## Edit

All content lives in `js/data.js`: `hero` (name, `seeking`, `rights`, `updated`), `quests` (every project and the internship), `skillTree`, `academies`, `guilds`, `trophies`, `scrolls`, `pursuits`, `portals`, `email` (stored in two parts).

A project (`quests` entry) uses: `name`, `picture` (a path under `assets/`, shown over its whole card. The set in `assets/art/` is generated (Higgsfield): miniature models, each on a plain backdrop in the card's `colour` with the top third empty for the writing. They are illustrations, and the footer says so. Without a picture, the card shows the `summary` in large type), `plain` (type label), `role`, `when`, `summary` ("About it"), `objectives` ("What I did", strongest first; strongest ones are what the PDF prints), `flow` (steps for "How it works", optional), `loot` ("Built with"), `areas` (`hardware`, `software`, `games`; a project can list two), `award`, `play` (a game's direct address, which shows ▶ Play here and opens over the whole screen), `links`, `logo`, and `experience: true` for paid work (shown under Experience, apart from the projects). An objective can be a game: `{ game, play, text }`.

The introduction is not a card: a name and a little world in 3D. `main: true` puts a project in the Wallet tab, the rest go under More; the About cards take their picture and colour from `aboutCards`. Each picture in `assets/art/` comes with its layers: `.fg.webp` (the model, cut out), `.bg.webp` (the wall behind it) and `.z.webp` (how near each part is, white is near); `js/pictures.js` says where the model sits. A picture without layers simply shows flat. `proof` is the one line on the card face. Add real photos or clips with `media: [{ src: 'work/x.webp', alt: 'What it shows', caption: 'Short note' }]` (paths under `assets/`, images or mp4/webm) and they show under Pictures. Links such as `#sentinel` open that card; the old `#demo`, `#games` and `#quests/sentinel` forms still work.

Every card has its own address with its own title and preview picture, such as `card/sentinel/`; the address bar follows the open card, and the share button on a card's back sends that link. A **job wallet** is the same site with other cards on top: `for/engineering/`, `for/software/` and `for/games/`, set in `wallets` in `js/data.js` (add one there and build). `tour` and `tourLines` are the cards and the words of the 30-second tour (`js/tour.js`).

The files in `card/`, `for/` and `sitemap.xml` are written by the build, so don't edit them by hand. After changing how a card looks, run `node tools/build.mjs --share` to retake the preview pictures in `assets/share`.

After changing `js/data.js`:

```sh
node tools/build.mjs --pdf
```

This prerenders the page into `index.html` (for search engines and visitors without JavaScript) and reprints `cv.pdf` from the page's print layout. The browser always renders from `js/data.js`, so the live page is right even before you run it; the script keeps the prerender and the PDF in step. `--pdf` needs Playwright (`NODE_PATH=$(npm root -g)` works for a global install). Without `--pdf` it only updates the prerender.

After changing any file in `js/` or `css/`, run `./bump.sh` and then `node tools/build.mjs`: the first raises the `?v=` number everywhere so browsers fetch the new version. Every import between the site's own modules must keep its `?v=`, or the browser loads a second copy of that module.

## Colours

The cards share one quiet family of colours: each keeps its own hue, at under half strength and about the same brightness. A new picture's backdrop (its `.webp` and `.bg.webp`) and the card's `colour` should be toned down the same way before they go in, or the card will stand out from the rest.

## Look

The screen styles (`css/wallet.css`) keep to a few rules, set as variables at the top of the file:

- **Type:** one family and six sizes, `--t1` to `--t6`. Use one of them, never a size of your own.
- **Spacing:** padding, margins and gaps are multiples of 4px.
- **Colour:** greys everywhere, and one strong colour, `--accent`, for the main action on a screen (Download CV, Email me, Next) and for focus. The tab you are on is marked in grey.
- **Depth:** panels have a hairline and a faint shadow. Only the cards cast real shadows.
- **Words on buttons** say what happens: "Download CV", "View code", "Close".

## Check

```sh
node --test tools/check.mjs
```

This checks that every picture named in `js/data.js` exists, that wallets and the tour only name real cards, that `index.html` and the card pages were rebuilt, and that every file asks for the same `?v=`. GitHub runs it on every change (`.github/workflows/check.yml`).

## Counting visits

`hero.counter` in `js/data.js` is empty, so nothing is counted. To turn it on, make a free site at goatcounter.com and put its code there (`'sohaib'` for `sohaib.goatcounter.com`). It uses no cookies and stores nothing that identifies a visitor, and it stays off for visitors who ask not to be tracked. Besides visits it counts: a card opened (`open/sentinel`), a game played (`play/…`), the demo, the tour, a card shared, the CV downloaded (`cv`), an email started and links followed (`out/…`). The code is `js/count.js`.

## How it's built

- `js/render.js` turns `data.js` into the page (pure function, also used by `tools/build.mjs`).
- `js/app.js` is the entry point: renders, works out where every card goes from the height of the screen, and handles the tabs, turning cards over, links, games and demo window, contact note.
- `js/sentinel-core.js` and `js/sentinel.js` are the demo: a pretend transformer, and a small isolation forest (the same family of model as the real Sentinel) that judges each command. Every part of the demo is captioned in plain words. It is labelled simulated on the page.
- `css/site.css` is all the styling, including the print rules (all projects open, top three bullets each, games one line each, demo and filters hidden).
- `css/wallet.css` is the Apple Wallet look on screens: one screen with no page scrolling, four tabs (Wallet, More, About, Say hello), each a stack of cards. Printing never uses it.
- `js/wallet.js` makes the cards behave like objects: springs for place, lean and turn, and dragging (sideways turns a card over, down puts it back). A tap turns the open card over, a tap beside it puts it away, and pulling anywhere up or down stretches the whole wallet like elastic (`band` in `js/app.js`). The picture is on the front; the writing, the Play and demo buttons and the links are on the back. Under an open card, one line says that a tap turns it over, then that a tap beside it puts it back; each goes for good once the visitor has done it (`tell` in `js/app.js`). A picture under Pictures opens large when tapped.
- To keep it smooth: moving parts are only moved, never repainted or resized, and `js/shapes.js` works out each picture's light on a separate thread, before the card is opened where possible.
- `js/scene.js` draws the live pictures in WebGL from their layers: the model stands in front of the wall and stays inside the card. Only one is live at a time (the card in your hand, or the front card of the stack), and they rest after 90 seconds without a touch. The lighting works like a game's: a directional sun or moon per card (`light` in `js/moves.js`) with a shadow on the wall, a point light for every glow, a spotlight for every beam, and bloom around bright parts near a lamp.
- `js/moves.js` gives every card what is alive in its picture and how it is lit. A new project without an entry still works. All cards move the same way: one feel (`FEEL` in `js/wallet.js`) and one slight turn as they come out (`TURN` in `js/app.js`).
- Every card has the shape of a credit card (85.6 × 53.98 mm): in the stack and in the hand alike. Nothing is drawn past its edge. Corners, thickness (two coloured sheets on a pale core), gloss and shadow follow a real card too. Every card has its own piece of one map (`assets/lines.svg`), behind its model and on its back. On the back, the writing is made as large as fits, and a longer page scrolls inside the card.
- `js/world.js` is the little world beside the wallet: Makkah, Swansea and Melbourne as one 3D model (`assets/world/world.glb`, made with Meshy from the illustration in `assets/art/me.webp`). Drag to turn it, tap for night. It uses three.js (`vendor/three.js`, version 0.188, only the parts it needs, bundled with esbuild) for physically based materials, environment light and shadow maps, and its own passes for ambient occlusion, bloom (at night only) and ACES film tone. It loads after the page, draws fewer pixels on a slow phone, and rests after 90 seconds. Until then, without WebGL, or with data saving on, a still picture shows; after changing the model, its light or its size on the page, retake it with `node tools/build.mjs --world`.
- `front` in `js/data.js` names the card at the front of the wallet. The robot arm on the ABAAD card is rendered from the official SO-101 model (TheRobotStudio/SO-ARM100, Apache-2.0).
- With reduced motion on, cards move at once and the pictures keep still.
- Fonts: Cinzel (headings), Spectral (body), Aref Ruqaa (Arabic), from Google Fonts.

The earlier 3D "world" version (three.js, Meshy models, sky and island code) was retired in favour of this page; it is in the git history.

## Credits

Logos in `assets/logos` belong to their organisations and are shown only to identify where I study and take part: University of Melbourne (Wikimedia), Trinity College, Olchfa School and CISSA (their own websites). The Saudi Students Association in Melbourne (SSAM) logo is the club's official logo, supplied by me. The Duke of Edinburgh's Award badge (`dofe.webp`) was supplied by me and is shown only to mark the Bronze Award I hold.
