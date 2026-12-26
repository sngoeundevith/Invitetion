import * as F from './fb.js';
import { S, app, $, $$, go, toast, shell, badge, linkOf, rerender, loadSettings } from './ctx.js';
import { EVENTS } from './templates.js';
import { esc, compressImage, compressAlpha } from './util.js';
import { loadPacks, clearPackCache } from './packs.js';
import { HEAD_FONTS } from './templates.js';

let tab = 'pending';
const fmt = ts => ts?.toDate ? ts.toDate().toLocaleDateString('km-KH') : '';

export async function admin() {
  if (!S.user) return go('/login');
  if (!S.admin) { shell('<div class="card wait"><h2>គ្មានសិទ្ធិចូល</h2><p>គណនីនេះមិនមែនជា Admin ទេ។</p></div>'); return; }
  shell('<p>កំពុងផ្ទុក...</p>');
  const errs = [];
  const safe = (n) => F.getDocs(F.collection(F.db, n)).catch(e => { console.error(n, e); errs.push(n + ': ' + (e.code || e.message)); return { docs: [] }; });
  const [is, us, ps] = await Promise.all([safe('invites'), safe('users'), safe('packs')]);
  if (errs.length) toast('⚠ អានទិន្នន័យមិនបាន៖ ' + errs.join(' | ') + ' → សូម Publish firestore.rules ថ្មី');
  const packs = ps.docs.map(d => ({ id: d.id, ...d.data() }));
  const inv = is.docs.map(d => ({ slug: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  const users = us.docs.map(d => ({ uid: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  const pend = inv.filter(i => i.status === 'pending');
  const T = [['pending', `រង់ចាំ (${pend.length})`], ['all', 'ធៀបទាំងអស់'], ['packs', '🖼 ស៊ុំ & ទ្វា'], ['users', 'អ្នកប្រើ'], ['settings', 'ការកំណត់']];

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
    if (tab === 'packs') return `<div class="card"><p>«Pack» = ស៊ុំផ្កា + ទ្វារបើក + ពណ៌ សម្រាប់ម៉ូត «ទំព័រៗ»។ អ្នកប្រើជ្រើស Pack ដូចជាម៉ូតមួយ។ បង្ហោះរូបស៊ុំ (PNG ថ្លា) និងរូបទ្វារ (ពេញ ឬពាក់កណ្តាលខាងឆ្វេង/ស្តាំ)។</p><button class="btn" id="newpack">＋ បង្កើត Pack ថ្មី</button></div>` + packs.map(k => `<div class="card"><div><b>${esc(k.name)}</b> · ${k.event === 'all' || !k.event ? 'គ្រប់ពិធី' : EVENTS[k.event]?.label}<br><span class="mut">ស៊ុំ ${k.has?.frame ? '✅' : '—'} · ទ្វារ ${(k.has?.doorFull || (k.has?.doorL && k.has?.doorR)) ? '✅' : '—'}</span></div><div class="acts"><button class="btn alt sm" data-ep="${k.id}">✏ កែ</button><button class="btn danger sm" data-dp="${k.id}">🗑</button></div></div>`).join('');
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
  $('#newpack')?.addEventListener('click', () => packEditor(null, packs));
  $$('[data-ep]').forEach(b => b.onclick = () => packEditor(packs.find(x => x.id === b.dataset.ep), packs));
  $$('[data-dp]').forEach(b => b.onclick = async () => {
    if (!confirm('លុប Pack នេះ?')) return; const id = b.dataset.dp;
    try { for (const k of ['frame', 'doorL', 'doorR', 'doorFull']) await F.deleteDoc(F.doc(F.db, 'packs', id, 'assets', k)); await F.deleteDoc(F.doc(F.db, 'packs', id)); clearPackCache(); await loadPacks(); toast('បានលុប'); admin(); } catch { toast('លុបមិនបាន'); }
  });
  $$('[data-sl]').forEach(b => b.onclick = async () => {
    const [uid, d] = b.dataset.sl.split(':'); try { await F.updateDoc(F.doc(F.db, 'users', uid), { slots: F.increment(+d) }); toast('រួចរាល់ ✓'); admin(); } catch { toast('មានបញ្ហា'); }
  });
  $('#sf')?.addEventListener('submit', async e => {
    e.preventDefault(); const fd = Object.fromEntries(new FormData(e.target)); fd.price = +fd.price || 0;
    try { await F.setDoc(F.doc(F.db, 'settings', 'app'), fd, { merge: true }); await loadSettings(); toast('បានរក្សាទុក ✓'); admin(); } catch { toast('រក្សាទុកមិនបាន'); }
  });
}

// ---------- Pack editor (ស៊ុំ ទ្វារ ពណ៌) ----------
const SLOTS = [['frame', 'ស៊ុំផ្កា (PNG/WebP ថ្លា ដូច fram.png)'], ['doorFull', 'រូបទ្វារទាំងមូល (កាត់ពាក់កណ្តាលឆ្វេង/ស្តាំដោយស្វ័យប្រវត្តិ)'], ['doorL', 'ទ្វារខាងឆ្វេង (ជម្រើស ជំនួសរូបទាំងមូល)'], ['doorR', 'ទ្វារខាងស្តាំ (ជម្រើស)']];
const COLORS = [['gold', 'ពណ៌មាស/ស៊ុំ', '#d4af37'], ['dark', 'ពណ៌មាសចាស់', '#aa7c11'], ['cream', 'ពណ៌ផ្ទៃទំព័រ', '#fffdfa'], ['ink', 'ពណ៌អក្សរ', '#2c2c2c'], ['hi', 'ពណ៌ចំណងជើងលើរូប', '#ffdf73'], ['sub', 'ពណ៌អក្សររង', '#f5b65d'], ['link', 'ពណ៌អត្ថបទអញ្ជើញ', '#1f3fbf']];
async function packEditor(pack, packs) {
  const isNew = !pack;
  const id = pack?.id || 'pk' + Date.now().toString(36);
  const meta = { name: '', event: 'all', fh: 'Moul', doorSound: '', has: {}, ...(pack || {}) };
  COLORS.forEach(([k, , d]) => { meta[k] = meta[k] || d; });
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box" style="width:560px"><h3>${isNew ? 'បង្កើត' : 'កែ'} Pack</h3>
    <label class="f">ឈ្មោះ Pack</label><input class="i" id="pn" value="${esc(meta.name)}">
    <div class="row2"><div><label class="f">សម្រាប់ពិធី</label><select class="i" id="pe"><option value="all">គ្រប់ពិធី</option>${Object.entries(EVENTS).map(([k, v]) => `<option value="${k}" ${meta.event === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></div>
    <div><label class="f">ពុម្ពអក្សរចំណងជើង</label><select class="i" id="pf">${HEAD_FONTS.map(f => `<option ${meta.fh === f ? 'selected' : ''}>${f}</option>`).join('')}</select></div></div>
    <label class="f">ពណ៌</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">${COLORS.map(([k, l]) => `<label style="font-size:13px">${l}<br><input type="color" data-c="${k}" value="${meta[k]}" style="width:100%;height:34px"></label>`).join('')}</div>
    <label class="f">Link សំឡេងទ្វារបើក (.mp3 ជម្រើស; ទុកទទេ = សំឡេងស្វ័យប្រវត្តិ)</label><input class="i" id="ps" value="${esc(meta.doorSound)}" placeholder="https://.../door.mp3">
    <div id="slots"></div>
    <div style="display:flex;justify-content:space-between;margin-top:12px"><button class="btn gray" id="pc">បិទ</button><button class="btn" id="psave">រក្សាទុក</button></div></div>`;
  document.body.appendChild(m);
  const drawSlots = () => {
    m.querySelector('#slots').innerHTML = SLOTS.map(([k, l]) => `<label class="f">${l}</label><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><img id="im-${k}" style="height:70px;border:1px solid #ddd;border-radius:6px;background:repeating-conic-gradient(#eee 0 25%,#fff 0 50%) 0 0/14px 14px;display:${meta.has[k] ? 'block' : 'none'}"><input type="file" accept="image/*" data-up="${k}" hidden><button class="btn alt sm" data-bt="${k}">${meta.has[k] ? 'ប្តូររូប' : 'បង្ហោះរូប'}</button>${meta.has[k] ? `<button class="btn danger sm" data-rm="${k}">លុប</button>` : ''}</div>`).join('');
    SLOTS.forEach(async ([k]) => { if (!meta.has[k]) return; try { const s = await F.getDoc(F.doc(F.db, 'packs', id, 'assets', k)); const im = m.querySelector('#im-' + k); if (s.exists() && im) im.src = s.data().data; } catch { } });
    m.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => m.querySelector(`[data-up="${b.dataset.bt}"]`).click());
    m.querySelectorAll('[data-up]').forEach(inp => inp.onchange = async e => {
      const f = e.target.files[0]; if (!f) return; const k = inp.dataset.up;
      try {
        toast('កំពុងបង្ហោះ...');
        const data = k === 'frame' ? await compressAlpha(f, 860) : (f.type === 'image/png' ? await compressAlpha(f, 900) : await compressImage(f, 900, .8));
        await F.setDoc(F.doc(F.db, 'packs', id, 'assets', k), { data });
        meta.has[k] = true; await saveMeta(); drawSlots(); toast('បានបង្ហោះ ✓');
      } catch (x) { console.error(x); toast('បង្ហោះមិនបាន (រូបធំពេក ឬមិនមែនរូប)'); }
    });
    m.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => { const k = b.dataset.rm; await F.deleteDoc(F.doc(F.db, 'packs', id, 'assets', k)); meta.has[k] = false; await saveMeta(); drawSlots(); });
  };
  const collect = () => {
    meta.name = m.querySelector('#pn').value.trim() || 'Pack'; meta.event = m.querySelector('#pe').value; meta.fh = m.querySelector('#pf').value; meta.doorSound = m.querySelector('#ps').value.trim();
    m.querySelectorAll('[data-c]').forEach(c => { meta[c.dataset.c] = c.value; });
  };
  const saveMeta = async () => { collect(); await F.setDoc(F.doc(F.db, 'packs', id), { ...meta, updatedAt: F.serverTimestamp() }); };
  drawSlots();
  m.querySelector('#pc').onclick = () => { m.remove(); loadPacks().then(() => { clearPackCache(); admin(); }); };
  m.querySelector('#psave').onclick = async () => { try { await saveMeta(); clearPackCache(); await loadPacks(); toast('បានរក្សាទុក ✓'); m.remove(); admin(); } catch (e) { console.error(e); toast('រក្សាទុកមិនបាន'); } };
}
