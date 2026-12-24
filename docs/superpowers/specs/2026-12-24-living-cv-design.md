# Living CV — design (replaces the 3D world)

**Intent.** The site exists to get Sohaib an internship or graduate role. Visitors (recruiters, engineers) should be able to understand what he does in seconds, try something that really works, and find a proper CV, without wading through a fantasy world.

**Premise (0 to 1).** Portfolios make claims; a running thing is believed. The page is a *real CV* whose centrepiece is a small working instrument (a simulated Sentinel), and whose every project line opens into a showcase.

**Goals.** (1) Friendly: warm, plain words, nothing that reads as a challenge. (2) Everything explained: captions on each part of the demo, a 3-step strip, a fixed card layout for projects. (3) All projects (12 + the experience entry, games included) showable and filterable. (4) The same page prints to a clean 2-page A4 CV; the CV, the page and the PDF come from one data file.

**Non-goals / anti-goals.** No fake claims: the demo is labelled simulated and uses a real (small) isolation forest. No backend. No 3D world, no framework. Nothing hidden behind a gimmick; it must work without JavaScript as a plain CV.

**Approaches considered.** A. Living CV: a CV page with expandable project lines (chosen). B. Gallery plus separate CV: two things to keep in sync. C. Searchable table: feels like a spreadsheet.

**Design.**
- `js/render.js` turns `js/data.js` into the page (pure function, also run by `tools/build.mjs` to prerender `index.html` for crawlers and no-JS visitors).
- Sections: hero (greeting, one line, status, three buttons), "Something I built — have a play" (Sentinel), Experience, Projects (filter chips, one `<details>` per project: About it / What I did / How it works / Built with / links / Play here), Skills, Education, Leadership, Awards, Languages, "Say hello" (contact plus an optional "tell me about a problem" note that opens the visitor's email app).
- `js/sentinel-core.js`: plant simulation plus a small isolation forest; `js/sentinel.js`: UI with plain-language captions and verdict explanations.
- Print stylesheet shows the CV only: all entries open, top three bullets per project, games as one line each.
- Removed: three.js world, models, sky/props/islets/loader/panels/sound code (kept in git history).
