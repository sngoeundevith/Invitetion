import * as F from './fb.js';
import { DEFAULTS } from './config.js';
import { esc } from './util.js';

export const S = { user: null, profile: null, admin: false, settings: { ...DEFAULTS } };
export const app = document.getElementById('app');
let routeFn = () => { };
export const setRoute = f => { routeFn = f; };
export function go(path) { history.pushState({}, '', path); routeFn(); }
export const rerender = () => routeFn();

let tt;
export function toast(msg) {
  const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600);
}
export const $ = (s, r = app) => r.querySelector(s);
export const $$ = (s, r = app) => [...r.querySelectorAll(s)];

export async function loadSettings() {
  try { const s = await F.getDoc(F.doc(F.db, 'settings', 'app')); if (s.exists()) S.settings = { ...DEFAULTS, ...s.data() }; } catch { /* ignore */ }
}
export async function loadProfile(u) {
  try {
    const ref = F.doc(F.db, 'users', u.uid);
    let s = await F.getDoc(ref);
    if (!s.exists()) {
      await F.setDoc(ref, { email: u.email || '', name: u.displayName || '', slots: 1, used: 0, createdAt: F.serverTimestamp() });
      s = await F.getDoc(ref);
    }
    S.profile = s.data();
  } catch (e) { console.error(e); S.profile = { slots: 1, used: 0 }; }
  try { S.admin = (await F.getDoc(F.doc(F.db, 'admins', u.uid))).exists(); } catch { S.admin = false; }
}
export async function refreshProfile() { if (S.user) { const s = await F.getDoc(F.doc(F.db, 'users', S.user.uid)); if (s.exists()) S.profile = s.data(); } }

export function shell(inner, opts = {}) {
  const b = esc(S.settings.brand);
  app.innerHTML = `<header class="top"><div class="wrap">
    <a class="brand" href="/" data-link>🪷 ${b}</a>
    <nav class="nav">${S.user
      ? `<a class="btn alt sm" href="/app" data-link>ធៀបរបស់ខ្ញុំ</a>${S.admin ? '<a class="btn gold sm" href="/admin" data-link>Admin</a>' : ''}<button class="btn gray sm" id="logout">ចាកចេញ</button>`
      : `<a class="btn alt sm" href="/login" data-link>ចូលគណនី</a><a class="btn sm" href="/signup" data-link>ចុះឈ្មោះ</a>`}</nav>
  </div></header><main class="${opts.wide ? '' : 'wrap'}">${inner}</main>`;
  const lo = document.getElementById('logout');
  if (lo) lo.onclick = async () => { await F.signOut(F.auth); go('/'); };
}

export function contactButtons() {
  const s = S.settings;
  return `<div class="acts" style="justify-content:center">
    <a class="btn" target="_blank" rel="noopener" href="${esc(s.telegram)}">✈ Telegram</a>
    <a class="btn alt" target="_blank" rel="noopener" href="${esc(s.messenger)}">💬 Messenger</a></div>`;
}
export function payBox() {
  const s = S.settings;
  return `<div class="card" style="background:#fffaf0"><h3>ការទូទាត់</h3>
    <div class="price">${esc(s.price)}$ <small class="mut" style="font-family:Battambang;font-size:14px">/ ធៀប</small></div>
    <p>${esc(s.payInfo)}</p>${s.qr ? `<img src="${esc(s.qr)}" alt="QR" style="max-width:220px;border-radius:10px">` : ''}</div>`;
}

export const STATUS = { draft: 'ព្រាង', pending: 'រង់ចាំអនុម័ត', approved: 'អនុម័តរួច', rejected: 'ត្រូវកែសម្រួល' };
export const badge = i => `<span class="badge ${i.status}">${STATUS[i.status] || i.status}</span> ${i.paid ? '<span class="badge paid">បានបង់ប្រាក់</span>' : ''}`;
export const origin = () => location.origin;
export const linkOf = slug => `${location.origin}/i/${slug}`;

// ---- QR (qrcode-generator ពី CDN) ----
let qrP;
function loadQR() {
  if (window.qrcode) return Promise.resolve();
  return qrP || (qrP = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
    s.onload = res; s.onerror = rej; document.head.appendChild(s);
  }));
}
export async function qrCanvas(text, size = 240) {
  await loadQR();
  const q = window.qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(), cell = Math.floor(size / (n + 2)), px = cell * (n + 2);
  const c = document.createElement('canvas'); c.width = c.height = px;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, px, px); g.fillStyle = '#000';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + 1) * cell, (r + 1) * cell, cell, cell);
  return c;
}
export async function copy(text) { try { await navigator.clipboard.writeText(text); toast('បានចម្លង ✓'); } catch { prompt('ចម្លង:', text); } }
