import * as F from './fb.js';
import { S, app, $ } from './ctx.js';
import { renderInvite } from './render.js';
import { EVENTS } from './templates.js';
import { packAssets } from './packs.js';

export async function viewer(slug) {
  const guest = (new URLSearchParams(location.search).get('to') || '').slice(0, 60);
  app.innerHTML = '<p style="text-align:center;padding:40px;font-family:sans-serif">កំពុងផ្ទុក...</p>';
  let inv, photos = [], extra = {}, assets = {};
  try {
    const s = await F.getDoc(F.doc(F.db, 'invites', slug));
    if (!s.exists()) throw new Error('nf');
    inv = { slug, ...s.data() };
    const ps = await F.getDocs(F.collection(F.db, 'invites', slug, 'photos'));
    const all = ps.docs.map(d => ({ id: d.id, ...d.data() }));
    photos = all.filter(p => /^p\d+$/.test(p.id)); extra = Object.fromEntries(all.filter(p => !/^p\d+$/.test(p.id)).map(p => [p.id, p.data]));
    assets = await packAssets(inv.template);
  } catch {
    app.innerHTML = `<div style="text-align:center;padding:60px 20px;font-family:Battambang,sans-serif"><h2>រកមិនឃើញធៀបនេះ</h2><p>ធៀបអាចមិនទាន់ត្រូវបានអនុម័ត ឬ Link មិនត្រឹមត្រូវ។</p></div>`; return;
  }
  const c = inv.content || {};
  document.title = `${c.name1 || ''}${c.name2 ? ' & ' + c.name2 : ''} - ${EVENTS[inv.event]?.label || 'ធៀបអញ្ជើញ'}`;
  const notApproved = inv.status !== 'approved';
  app.innerHTML = `${notApproved ? '<div class="pbanner">👁 ការមើលជាមុន — ធៀបនេះមិនទាន់ត្រូវបានអនុម័ត (មានតែអ្នក និង Admin ឃើញ)</div>' : ''}<div class="viewer" id="vw" ${notApproved ? 'style="top:26px"' : ''}></div>`;
  const wref = F.collection(F.db, 'invites', slug, 'wishes');
  renderInvite($('#vw'), inv, photos, {
    guest, brand: S.settings.brand, brandUrl: '/', assets, mapImg: extra.map, qrImg: extra.qr,
    onRsvp: d => F.addDoc(F.collection(F.db, 'invites', slug, 'rsvps'), { ...d, at: F.serverTimestamp() }),
    onWish: d => F.addDoc(wref, { ...d, at: F.serverTimestamp() }),
    loadWishes: async () => (await F.getDocs(F.query(wref, F.orderBy('at', 'desc'), F.limit(40)))).docs.map(d => d.data())
  });
}
