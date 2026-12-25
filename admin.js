import * as F from './fb.js';
import { S, app, $, $$, go, toast, shell, badge, linkOf, rerender, loadSettings } from './ctx.js';
import { EVENTS } from './templates.js';
import { esc } from './util.js';

let tab = 'pending';
const fmt = ts => ts?.toDate ? ts.toDate().toLocaleDateString('km-KH') : '';

export async function admin() {
  if (!S.user) return go('/login');
  if (!S.admin) { shell('<div class="card wait"><h2>គ្មានសិទ្ធិចូល</h2><p>គណនីនេះមិនមែនជា Admin ទេ។</p></div>'); return; }
  shell('<p>កំពុងផ្ទុក...</p>');
  const [is, us] = await Promise.all([F.getDocs(F.collection(F.db, 'invites')), F.getDocs(F.collection(F.db, 'users'))]);
  const inv = is.docs.map(d => ({ slug: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  const users = us.docs.map(d => ({ uid: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  const pend = inv.filter(i => i.status === 'pending');
  const T = [['pending', `រង់ចាំ (${pend.length})`], ['all', 'ធៀបទាំងអស់'], ['users', 'អ្នកប្រើ'], ['settings', 'ការកំណត់']];

  const row = i => `<div class="card"><div style="flex:1;min-width:230px"><b>${esc(i.content?.name1 || '')}${i.content?.name2 ? ' & ' + esc(i.content.name2) : ''}</b> · ${EVENTS[i.event]?.label || ''} · ${i.photoCount || 0} រូប<br>
    <span class="mut">${esc(i.ownerEmail || i.owner)} · /i/${esc(i.slug)} · ${fmt(i.createdAt)}</span><br>${badge(i)}${i.adminNote ? `<br><span class="mut">កំណត់ត្រា៖ ${esc(i.adminNote)}</span>` : ''}</div>
    <div class="acts"><a class="btn alt sm" target="_blank" href="/i/${i.slug}">👁 មើល</a>
    ${i.status !== 'approved' ? `<button class="btn sm" data-ap="${i.slug}">✔ អនុម័ត</button>` : `<button class="btn gray sm" data-rv="${i.slug}">ដកការអនុម័ត</button>`}
    ${i.status !== 'rejected' && i.status !== 'approved' ? `<button class="btn gray sm" data-rj="${i.slug}">✖ ស្នើកែ</button>` : ''}
    <button class="btn ${i.paid ? 'gold' : 'alt'} sm" data-pd="${i.slug}">${i.paid ? '💰 បានបង់ (ដក)' : '💵 កំណត់ថាបានបង់'}</button>
    <button class="btn danger sm" data-del="${i.slug}">🗑</button></div></div>`;

  const body = () => {
    if (tab === 'pending') return pend.length ? pend.map(row).join('') : '<div class="card mut" style="text-align:center">គ្មានសំណើរង់ចាំទេ</div>';
    if (tab === 'all') return `<div class="stats" style="margin-bottom:10px"><div><b>${inv.length}</b>ធៀប</div><div><b>${inv.filter(i => i.status === 'approved').length}</b>អនុម័ត</div><div><b>${inv.filter(i => i.paid).length}</b>បានបង់</div><div><b>${users.length}</b>អ្នកប្រើ</div><div><b>${inv.filter(i => i.paid).length * (+S.settings.price || 0)}$</b>ចំណូលសរុប</div></div>` + inv.map(row).join('');
    if (tab === 'users') return `<div class="card" style="overflow:auto"><table class="t"><tr><th>ឈ្មោះ</th><th>អ៊ីមែល</th><th>បង្កើត/សិទ្ធិ</th><th>ចុះឈ្មោះ</th><th></th></tr>${users.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${u.used || 0} / ${u.slots || 1}</td><td>${fmt(u.createdAt)}</td><td><button class="btn alt sm" data-sl="${u.uid}:1">+1</button> <button class="btn gray sm" data-sl="${u.uid}:-1">-1</button></td></tr>`).join('')}</table><p class="mut">+1 = ផ្តល់សិទ្ធិបង្កើតធៀបបន្ថែមមួយ (ឧ. ឥតគិតថ្លៃ)</p></div>`;
    const s = S.settings;
    return `<div class="card"><form id="sf"><div class="row2"><div><label class="f">ឈ្មោះម៉ាក</label><input class="i" name="brand" value="${esc(s.brand)}"></div><div><label class="f">តម្លៃក្នុងមួយធៀប ($)</label><input class="i" name="price" type="number" min="0" step="0.5" value="${esc(s.price)}"></div></div>
      <label class="f">សេចក្តីណែនាំទូទាត់ប្រាក់</label><textarea class="i" name="payInfo" rows="3">${esc(s.payInfo)}</textarea>
      <label class="f">Link រូប QR ទូទាត់ប្រាក់ (https://...)</label><input class="i" name="qr" value="${esc(s.qr)}">
      <div class="row2"><div><label class="f">Telegram</label><input class="i" name="telegram" value="${esc(s.telegram)}"></div><div><label class="f">Messenger</label><input class="i" name="messenger" value="${esc(s.messenger)}"></div></div>
      <button class="btn" style="margin-top:12px">រក្សាទុកការកំណត់</button></form></div>`;
  };
  shell(`<h2 style="margin-top:18px">Admin</h2><div class="tabs" id="at">${T.map(([k, l]) => `<button class="tab ${k === tab ? 'on' : ''}" data-k="${k}">${l}</button>`).join('')}</div><div class="list">${body()}</div>`);
  $$('#at .tab').forEach(b => b.onclick = () => { tab = b.dataset.k; admin(); });

  const upd = async (slug, data, msg) => { try { await F.updateDoc(F.doc(F.db, 'invites', slug), data); toast(msg || 'រួចរាល់ ✓'); admin(); } catch (e) { console.error(e); toast('មានបញ្ហា'); } };
  $$('[data-ap]').forEach(b => b.onclick = () => upd(b.dataset.ap, { status: 'approved', approvedAt: F.serverTimestamp(), adminNote: '' }, 'បានអនុម័ត ✓'));
  $$('[data-rv]').forEach(b => b.onclick = () => upd(b.dataset.rv, { status: 'pending' }, 'បានដកការអនុម័ត'));
  $$('[data-rj]').forEach(b => b.onclick = () => { const n = prompt('មូលហេតុ / អ្វីដែលត្រូវកែ៖'); if (n !== null) upd(b.dataset.rj, { status: 'rejected', adminNote: n }); });
  $$('[data-pd]').forEach(b => b.onclick = async () => {
    const i = inv.find(x => x.slug === b.dataset.pd), v = !i.paid;
    try {
      const bt = F.writeBatch(F.db);
      bt.update(F.doc(F.db, 'invites', i.slug), { paid: v });
      bt.update(F.doc(F.db, 'users', i.owner), { slots: F.increment(v ? 1 : -1) });
      await bt.commit(); toast(v ? 'បានកំណត់ថាបង់ប្រាក់ ✓ (អ្នកប្រើអាចបង្កើតធៀបថ្មីបាន)' : 'បានដកការបង់ប្រាក់'); admin();
    } catch (e) { console.error(e); toast('មានបញ្ហា'); }
  });
  $$('[data-del]').forEach(b => b.onclick = async () => {
    const i = inv.find(x => x.slug === b.dataset.del); if (!confirm(`លុបធៀប /i/${i.slug} ជាអចិន្ត្រៃយ៍?`)) return;
    try {
      const ph = await F.getDocs(F.collection(F.db, 'invites', i.slug, 'photos'));
      const bt = F.writeBatch(F.db); ph.docs.forEach(d => bt.delete(d.ref)); bt.delete(F.doc(F.db, 'invites', i.slug));
      bt.update(F.doc(F.db, 'users', i.owner), { used: F.increment(-1), ...(i.paid ? { slots: F.increment(-1) } : {}) });
      await bt.commit(); toast('បានលុប'); admin();
    } catch (e) { console.error(e); toast('លុបមិនបាន'); }
  });
  $$('[data-sl]').forEach(b => b.onclick = async () => {
    const [uid, d] = b.dataset.sl.split(':'); try { await F.updateDoc(F.doc(F.db, 'users', uid), { slots: F.increment(+d) }); toast('រួចរាល់ ✓'); admin(); } catch { toast('មានបញ្ហា'); }
  });
  $('#sf')?.addEventListener('submit', async e => {
    e.preventDefault(); const fd = Object.fromEntries(new FormData(e.target)); fd.price = +fd.price || 0;
    try { await F.setDoc(F.doc(F.db, 'settings', 'app'), fd, { merge: true }); await loadSettings(); toast('បានរក្សាទុក ✓'); admin(); } catch { toast('រក្សាទុកមិនបាន'); }
  });
}
