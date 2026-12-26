export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KD = '០១២៣៤៥៦៧៨៩';
export const khNum = n => String(n).replace(/\d/g, d => KD[d]);
export const MONTHS = ['មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា', 'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'];
export const DAYS = ['អាទិត្យ', 'ច័ន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍'];

export function parseISO(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
}
export function khDate(iso) {
  const p = parseISO(iso); if (!p) return '';
  const dt = new Date(p.y, p.m - 1, p.d);
  return `ថ្ងៃ${DAYS[dt.getDay()]} ទី${khNum(p.d)} ខែ${MONTHS[p.m - 1]} ឆ្នាំ${khNum(p.y)}`;
}
export function safeUrl(u) {
  try { const x = new URL(String(u || '').trim()); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch { return ''; }
}
export function ytId(u) {
  const m = String(u || '').match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : '';
}
export const isDirectMedia = (u, kinds) => new RegExp('\\.(' + kinds + ')(\\?.*)?$', 'i').test(String(u || ''));

let ytPromise;
export function loadYT() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytPromise) return ytPromise;
  ytPromise = new Promise((res, rej) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev && prev(); res(window.YT); };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api'; s.onerror = rej;
    document.head.appendChild(s);
    setTimeout(() => rej(new Error('yt timeout')), 8000);
  });
  return ytPromise;
}

export function makeICS(title, iso, time, place) {
  const p = parseISO(iso); if (!p) return '';
  const [hh, mm] = (time || '09:00').split(':').map(Number);
  const pad = n => String(n).padStart(2, '0');
  const start = `${p.y}${pad(p.m)}${pad(p.d)}T${pad(hh || 9)}${pad(mm || 0)}00`;
  const endH = Math.min((hh || 9) + 3, 23);
  const end = `${p.y}${pad(p.m)}${pad(p.d)}T${pad(endH)}${pad(mm || 0)}00`;
  const t = s => String(s || '').replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Digital Invitation//KH', 'BEGIN:VEVENT',
    `UID:${Date.now()}@invite`, `DTSTART:${start}`, `DTEND:${end}`, `SUMMARY:${t(title)}`, `LOCATION:${t(place)}`,
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
export function download(name, text, type = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' }));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
export function slugify(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
}
export function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

// បង្រួមរូបថតមុនរក្សាទុក (ដើម្បីដាក់ក្នុង Firestore ឥតគិតថ្លៃ)
export async function compressImage(file, maxSide = 1000, q0 = 0.74) {
  const bmp = await new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { URL.revokeObjectURL(url); res(img); }; img.onerror = rej; img.src = url;
  });
  let scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  let q = q0, out = '';
  for (let i = 0; i < 6; i++) {
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    out = c.toDataURL('image/jpeg', q);
    if (out.length < 190000) break;
    q = Math.max(0.5, q - 0.08); scale *= 0.88;
  }
  return out;
}

export function khTime(t) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '').trim()); if (!m) return String(t || '');
  const h = +m[1], mi = m[2]; const h12 = h % 12 === 0 ? 12 : h % 12;
  const per = h < 12 ? 'ព្រឹក' : h === 12 ? 'ថ្ងៃត្រង់' : h < 17 ? 'រសៀល' : h < 20 ? 'ល្ងាច' : 'យប់';
  return `${khNum(h12)}:${khNum(mi)} ${per}`;
}
// បង្រួមរូប PNG/WebP ដែលមានតម្លាប់ថ្លា (ស៊ុំផ្កា) ឱ្យតូចជាង limit (តួអក្សរ)
export async function compressAlpha(file, maxW = 860, limit = 880000) {
  const img = await new Promise((res, rej) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => { URL.revokeObjectURL(u); res(i); }; i.onerror = rej; i.src = u; });
  let scale = Math.min(1, maxW / img.width), out = '';
  for (let k = 0; k < 8; k++) {
    const c = document.createElement('canvas'); c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    out = c.toDataURL('image/webp', 0.85); if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/png');
    if (out.length < limit) return out; scale *= 0.85;
  }
  throw new Error('image too large');
}
