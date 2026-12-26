import * as F from './fb.js';
import { registerPacks, tpl } from './templates.js';

export async function loadPacks() {
  try { const s = await F.getDocs(F.collection(F.db, 'packs')); registerPacks(s.docs.map(d => ({ id: d.id, ...d.data() }))); } catch (e) { console.warn('packs', e); }
}
const cache = {};
export async function packAssets(templateId) {
  const t = tpl(templateId); if (!t.pack) return {};
  if (cache[t.pack]) return cache[t.pack];
  const out = { doorSound: t.meta?.doorSound || '' };
  await Promise.all(['frame', 'doorL', 'doorR', 'doorFull'].map(async k => {
    if (!t.meta?.has?.[k]) return;
    try { const s = await F.getDoc(F.doc(F.db, 'packs', t.pack, 'assets', k)); if (s.exists()) out[k] = s.data().data; } catch { /* ignore */ }
  }));
  cache[t.pack] = out; return out;
}
export const clearPackCache = () => { for (const k in cache) delete cache[k]; };
