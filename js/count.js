// Counts visits and a few actions (a card opened, a game played, the CV downloaded) without cookies and without
// anything that identifies a visitor, through GoatCounter. `counter` in js/data.js holds the site code; while it is
// empty this file does nothing and nothing is sent anywhere.
let code = '';
const waiting = [];
function send(name) {
  const g = window.goatcounter;
  if (g && g.count) g.count({ path: name, title: name, event: true }); else waiting.push(name);
}
export function startCount(site) {
  if (!/^[a-z0-9-]+$/i.test(site || '') || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  code = site;
  const s = document.createElement('script');
  s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.dataset.goatcounter = `https://${site}.goatcounter.com/count`;
  s.onload = () => { waiting.splice(0).forEach(send); };
  document.head.append(s);
}
// count('open', 'sentinel') is recorded as "open/sentinel"
export function count(what, which) {
  if (code) send(which ? `${what}/${which}` : what);
}
