# Pitch, real pictures, visit counts and checks — short design

**Intent.** The site exists to get Sohaib an internship. Four changes that help a recruiter believe it faster and help Sohaib see whether it works. Card motion and lighting are left alone.

**Approaches.** (A) Rework how an opened card reads; (B) these four smaller changes; (C) more motion polish. Sohaib chose B (items 2 to 5 of the plan); A was offered and not taken, C adds little a visitor would notice.

**What changed.**
- The ID card's front carries `hero.pitch`; its back now carries `hero.seeking`.
- Real screenshots, taken from the published games, under Pictures for Chimera Ants, Riyma and Much Ado About Nothing (`assets/work/`). Photos of physical work (Totex, ABAAD, The Flow Trials) can only come from Sohaib.
- `js/count.js`: cookie-free counts through GoatCounter, off until `hero.counter` is set. Calls: no backend of our own, honours Do Not Track.
- `tools/check.mjs` and `.github/workflows/check.yml`: checks on every change. The build is checked, not run and committed by GitHub, because the PDF is not the same byte for byte from one run to the next.
