import * as F from './fb.js';
import { S, app, go, setRoute, loadSettings, loadProfile } from './ctx.js';
import { landing, authView, dash, newView } from './views1.js';
import { editor } from './editor.js';
import { manage } from './manage.js';
import { admin } from './admin.js';
import { viewer } from './viewer.js';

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

let first = true;
F.onAuthStateChanged(F.auth, async u => {
  S.user = u; S.profile = null; S.admin = false;
  if (u) await loadProfile(u);
  if (first) { first = false; await loadSettings(); ready = true; }
  route();
});
