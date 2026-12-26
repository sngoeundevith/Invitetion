import * as F from './fb.js';
import { S, app, go, setRoute, loadSettings, loadProfile } from './ctx.js';
import { landing, authView, dash, newView } from './views1.js';
import { editor } from './editor.js';
import { manage } from './manage.js';
import { admin } from './admin.js';
import { viewer } from './viewer.js';
import { loadPacks } from './packs.js';
import { firebaseConfig } from './config.js';
import { esc } from './util.js';

window.__appStarted = true;
const fatal = (title, detail) => {
  app.innerHTML = `<div style="max-width:520px;margin:40px auto;padding:20px;font-family:Battambang,sans-serif;line-height:1.9">
    <h2 style="color:#9b1c31">⚠ ${esc(title)}</h2><p style="word-break:break-word;background:#fff3f3;padding:10px;border-radius:10px">${esc(detail || '')}</p></div>`;
};
addEventListener('error', e => { if (/កំពុងផ្ទុក/.test(app.textContent)) fatal('មានកំហុសក្នុងកូដ', e.message); });
addEventListener('unhandledrejection', e => { if (/កំពុងផ្ទុក/.test(app.textContent)) fatal('មានកំហុស', String(e.reason?.code || e.reason?.message || e.reason)); });
const tm = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);

const routes = [
  [/^\/$/, () => landing()],
  [/^\/login\/?$/, () => S.user ? go('/app') : authView('login')],
  [/^\/signup\/?$/, () => S.user ? go('/app') : authView('signup')],
  [/^\/app\/?$/, () => dash()],
  [/^\/app\/new\/?$/, () => newView()],
  [/^\/app\/edit\/([a-z0-9-]+)\/?$/, m => editor(m[1])],
  [/^\/app\/manage\/([a-z0-9-]+)\/?$/, m => manage(m[1])],
  [/^\/admin\/?$/, () => admin()],
  [/^\/i\/([a-z0-9-]+)\/?$/, m => viewer(m[1])]
];
let ready = false;
async function route() {
  if (!ready) return;
  window.scrollTo(0, 0);
  const p = location.pathname;
  for (const [re, fn] of routes) { const m = re.exec(p); if (m) { try { await fn(m); } catch (e) { console.error(e); app.innerHTML = '<p style="padding:30px;text-align:center">មានបញ្ហា សូមផ្ទុកទំព័រឡើងវិញ</p>'; } return; } }
  go('/');
}
setRoute(route);
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-link]');
  if (a && !e.defaultPrevented && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(a.getAttribute('href')); }
});
window.addEventListener('popstate', route);

if (/PASTE_/.test(firebaseConfig.apiKey + firebaseConfig.projectId + firebaseConfig.appId)) {
  fatal('មិនទាន់បំពេញ js/config.js', 'សូមដាក់តម្លៃ firebaseConfig (apiKey, authDomain, projectId, appId) ពី Firebase Console ក្នុងឯកសារ js/config.js ហើយ Commit ឡើងវិញ។');
} else {
  let first = true;
  const start = () => { if (first) { first = false; ready = true; route(); } };
  setTimeout(start, 7000); // បើ Firebase មិនឆ្លើយតប នៅតែបង្ហាញទំព័រ
  F.onAuthStateChanged(F.auth, async u => {
    S.user = u; S.profile = null; S.admin = false;
    await Promise.all([tm(loadSettings(), 4000), tm(loadPacks(), 4000), u ? tm(loadProfile(u), 5000) : null]);
    if (first) { first = false; ready = true; }
    route();
  }, err => fatal('Firebase Auth មានបញ្ហា', err.code || err.message));
}
