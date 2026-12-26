import * as F from './fb.js';
import { S, app, $, $$, go, toast, shell, loadProfile, refreshProfile, contactButtons, payBox, badge, STATUS } from './ctx.js';
import { EVENTS, TEMPLATES, templatesFor, tpl, sampleInvite, samplePhotos, PALETTES } from './templates.js';
import { packAssets } from './packs.js';
import { renderInvite } from './render.js';
import { esc, slugify } from './util.js';

const AUTH_ERR = {
  'auth/invalid-email': 'អ៊ីមែលមិនត្រឹមត្រូវ', 'auth/missing-password': 'សូមបញ្ចូលពាក្យសម្ងាត់',
  'auth/weak-password': 'ពាក្យសម្ងាត់ខ្លីពេក (យ៉ាងតិច ៦ តួ)', 'auth/email-already-in-use': 'អ៊ីមែលនេះមានគណនីរួចហើយ',
  'auth/invalid-credential': 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ', 'auth/user-not-found': 'រកមិនឃើញគណនី',
  'auth/wrong-password': 'ពាក្យសម្ងាត់មិនត្រឹមត្រូវ', 'auth/too-many-requests': 'ព្យាយាមច្រើនពេក សូមរង់ចាំបន្តិច',
  'auth/popup-closed-by-user': 'បានបិទផ្ទាំង Google', 'auth/network-request-failed': 'បណ្តាញមានបញ្ហា'
};

export function mini(t, big) {
  const th = { ...t.theme };
  return `<div class="sw" style="background:linear-gradient(160deg,${th.bg2},${th.bg});color:${th.accent2};font-family:'${th.fh}'">
    <span style="font-size:${big ? 26 : 20}px">${(EVENTS[t.event]||EVENTS.wedding).icon}</span><span style="font-size:15px">${esc((EVENTS[t.event]||EVENTS.wedding).n2 ? 'សុខា & ចន្ទ្រា' : (EVENTS[t.event]||EVENTS.wedding).label)}</span>
    <small style="color:${th.accent};font-family:Battambang">${esc(t.name)}</small></div>`;
}

export async function showDemo(templateId) {
  const t = tpl(templateId);
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box"><div class="phone"></div><div style="text-align:center;margin-top:8px"><button class="btn gray sm" id="cl">បិទ</button></div></div>`;
  m.onclick = e => { if (e.target === m || e.target.id === 'cl') { m.querySelector('.phone')._destroy?.(); m.remove(); } };
  document.body.appendChild(m);
  const assets = await packAssets(t.id);
  renderInvite(m.querySelector('.phone'), sampleInvite(t.event === 'all' ? 'wedding' : t.event, t.id), samplePhotos(8, 20 + TEMPLATES.indexOf(t) * 29), { assets, guest: 'ភ្ញៀវកិត្តិយស', sampleWishes: [{ name: 'សុខ', text: 'សូមជូនពរឱ្យមានសុភមង្គល!' }] });
}

export function landing() {
  const s = S.settings; let ev = 'wedding';
  shell(`
  <section class="hero-l"><h1>ធៀបអញ្ជើញឌីជីថល<br>ស្អាត ទំនើប ផ្ញើបានភ្លាមៗ</h1>
    <p>បង្កើតធៀបមង្គលការ ភ្ជាប់ពាក្យ ឡើងផ្ទះថ្មី ខួបកំណើត និងបុណ្យទាន ជាមួយតន្ត្រី វីដេអូបើកឆាក វាំងនន ផ្កាធ្លាក់ និងការឆ្លើយតបពីភ្ញៀវ។</p>
    <a class="btn" href="${S.user ? '/app/new' : '/signup'}" data-link>✨ ចាប់ផ្តើមបង្កើតធៀប</a></section>
  <h2>ជ្រើសរើសម៉ូតតាមពិធី</h2>
  <div class="tabs" id="tabs">${Object.entries(EVENTS).map(([k, v]) => `<button class="tab ${k === ev ? 'on' : ''}" data-e="${k}">${v.icon} ${v.label}</button>`).join('')}</div>
  <div class="gal" id="gal"></div>
  <h2 style="margin-top:34px">មុខងារ</h2>
  <div class="feat">
    <div>🎬 វីដេអូបើកឆាក និងវាំងននបើក</div><div>🎵 តន្ត្រីពី YouTube</div><div>🖼 រូបថត ១០-២០ សន្លឹក</div>
    <div>🖌 ប្តូរស៊ុំ ចលនា ពណ៌ ពុម្ពអក្សរ ស្ទីលរូប</div><div>📝 RSVP និងសៀវភៅជូនពរ</div><div>⏳ រាប់ថយក្រោយ ផែនទី ប្រតិទិន</div>
    <div>🔗 Link និង QR Code</div><div>👤 Link ដាក់ឈ្មោះភ្ញៀវផ្ទាល់ខ្លួន</div><div>📱 ស័ក្តិសមទូរស័ព្ទ</div></div>
  <h2 style="margin-top:34px">តម្លៃ</h2>
  <div class="card" style="text-align:center"><div class="price">${esc(s.price)}$ <small class="mut" style="font-family:Battambang;font-size:14px">/ ធៀប</small></div>
    <p>បង្កើត និងសាកល្បងកែបានដោយឥតគិតថ្លៃ។ ពេលចង់បាន Link/QR សូមស្នើសុំ ហើយ Admin នឹងអនុម័តបន្ទាប់ពីទូទាត់។</p>${contactButtons()}</div>
  <p class="mut" style="text-align:center;padding:30px 0">© ${esc(s.brand)}</p>`);
  const draw = () => {
    $('#gal').innerHTML = templatesFor(ev).map(t => `<div class="tcard" data-t="${t.id}">${mini(t)}<div class="nm">${esc(t.name)}<br><button class="btn sm">មើលគំរូ</button></div></div>`).join('');
    $$('#gal .tcard').forEach(c => c.onclick = () => showDemo(c.dataset.t));
    $$('#tabs .tab').forEach(b => b.classList.toggle('on', b.dataset.e === ev));
  };
  $$('#tabs .tab').forEach(b => b.onclick = () => { ev = b.dataset.e; draw(); });
  draw();
}

export function authView(mode) {
  const signup = mode === 'signup';
  shell(`<div class="card auth"><h2>${signup ? 'ចុះឈ្មោះគណនី' : 'ចូលគណនី'}</h2>
    <form id="f">
      ${signup ? '<label class="f">ឈ្មោះ</label><input class="i" name="name" required maxlength="60">' : ''}
      <label class="f">អ៊ីមែល</label><input class="i" type="email" name="email" required autocomplete="email">
      <label class="f">ពាក្យសម្ងាត់</label><input class="i" type="password" name="pw" required minlength="6" autocomplete="${signup ? 'new-password' : 'current-password'}">
      <div class="err" id="err"></div>
      <button class="btn" style="width:100%;margin-top:8px">${signup ? 'ចុះឈ្មោះ' : 'ចូល'}</button>
    </form>
    <button class="btn alt" id="g" style="width:100%;margin-top:10px">ចូលតាម Google</button>
    <p class="mut" style="text-align:center;margin:12px 0 0">${signup ? 'មានគណនីហើយ? <a href="/login" data-link>ចូលគណនី</a>' : 'មិនទាន់មានគណនី? <a href="/signup" data-link>ចុះឈ្មោះ</a><br><a href="#" id="rs">ភ្លេចពាក្យសម្ងាត់?</a>'}</p></div>`);
  const err = m => { $('#err').textContent = m; };
  $('#f').onsubmit = async e => {
    e.preventDefault(); err(''); const fd = new FormData(e.target), btn = e.target.querySelector('button'); btn.disabled = true;
    try {
      if (signup) {
        const cr = await F.createUserWithEmailAndPassword(F.auth, fd.get('email').trim(), fd.get('pw'));
        await F.updateProfile(cr.user, { displayName: fd.get('name').trim() });
      } else await F.signInWithEmailAndPassword(F.auth, fd.get('email').trim(), fd.get('pw'));
      await loadProfile(F.auth.currentUser); go('/app');
    } catch (x) { err(AUTH_ERR[x.code] || 'មានបញ្ហា៖ ' + (x.code || x.message)); btn.disabled = false; }
  };
  $('#g').onclick = async () => {
    try { await F.signInWithPopup(F.auth, new F.GoogleAuthProvider()); await loadProfile(F.auth.currentUser); go('/app'); }
    catch (x) { err(AUTH_ERR[x.code] || 'មានបញ្ហា៖ ' + (x.code || x.message)); }
  };
  const rs = $('#rs');
  if (rs) rs.onclick = async e => {
    e.preventDefault(); const em = $('[name=email]').value.trim(); if (!em) return err('សូមបញ្ចូលអ៊ីមែលជាមុន');
    try { await F.sendPasswordResetEmail(F.auth, em); toast('បានផ្ញើតំណកំណត់ពាក្យសម្ងាត់ទៅអ៊ីមែល'); } catch (x) { err(AUTH_ERR[x.code] || 'ផ្ញើមិនបាន'); }
  };
}

export async function dash() {
  if (!S.user) return go('/login');
  shell('<p>កំពុងផ្ទុក...</p>');
  await refreshProfile();
  const snap = await F.getDocs(F.query(F.collection(F.db, 'invites'), F.where('owner', '==', S.user.uid)));
  const list = snap.docs.map(d => ({ slug: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  const can = (S.profile.used || 0) < (S.profile.slots || 1);
  shell(`<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:18px"><h2>ធៀបរបស់ខ្ញុំ</h2>
    <a class="btn" href="/app/new" data-link id="nw">＋ បង្កើតធៀបថ្មី</a></div>
    ${!can && list.length ? `<div class="card" style="background:#fff7e0">អ្នកអាចមានធៀបថ្មីបានលុះត្រាតែធៀបចាស់ត្រូវបានទូទាត់ប្រាក់ និង Admin បញ្ជាក់។ សូមទំនាក់ទំនង៖${contactButtons()}</div>` : ''}
    <div class="list">${list.map(i => `<div class="card"><div><b>${esc(i.content?.name1 || '')}${i.content?.name2 ? ' & ' + esc(i.content.name2) : ''}</b> · ${EVENTS[i.event]?.label || ''}<br>
      <span class="mut">/i/${esc(i.slug)}</span> ${badge(i)}</div>
      <div class="acts"><a class="btn sm" data-link href="/app/edit/${i.slug}">✏ កែ</a><a class="btn alt sm" data-link href="/app/manage/${i.slug}">⚙ គ្រប់គ្រង</a></div></div>`).join('') || '<div class="card mut" style="text-align:center">មិនទាន់មានធៀបទេ។ ចុច «បង្កើតធៀបថ្មី» ដើម្បីចាប់ផ្តើម។</div>'}</div>`);
  $('#nw').onclick = e => { if (!can) { e.preventDefault(); e.stopPropagation(); toast('សូមទូទាត់ធៀបចាស់ជាមុន ទើបបង្កើតថ្មីបាន'); } };
}

export async function newView() {
  if (!S.user) return go('/login');
  await refreshProfile();
  if ((S.profile.used || 0) >= (S.profile.slots || 1)) {
    shell(`<div class="card wait"><div class="big">🔒</div><h2>មិនទាន់អាចបង្កើតធៀបថ្មីបានទេ</h2><p>ធៀបមុនរបស់អ្នកត្រូវតែទូទាត់ប្រាក់ជាមុនសិន។ សូមទំនាក់ទំនងដើម្បីបញ្ជាក់៖</p>${contactButtons()}${payBox()}</div>`); return;
  }
  let ev = 'wedding', tid = templatesFor(ev)[0].id;
  shell(`<h2 style="margin-top:18px">បង្កើតធៀបថ្មី</h2>
    <div class="card"><label class="f">១. ជ្រើសប្រភេទពិធី</label><div class="tabs" id="tabs"></div>
    <label class="f">២. ជ្រើសម៉ូត (ប្តូរបានពេលក្រោយ)</label><div class="gal" id="gal"></div>
    <label class="f">៣. ឈ្មោះ Link (អក្សរអង់គ្លេស/លេខ/សញ្ញា - ពី ៣ ដល់ ៤០ តួ)</label>
    <div style="display:flex;align-items:center;gap:6px"><span class="mut">${esc(location.host)}/i/</span><input class="i" id="slug" placeholder="sokha-chantra" maxlength="40"></div>
    <div class="err" id="err"></div><button class="btn" id="ok" style="margin-top:12px">បង្កើត ហើយចាប់ផ្តើមកែ ▶</button></div>`);
  const draw = () => {
    $('#tabs').innerHTML = Object.entries(EVENTS).map(([k, v]) => `<button class="tab ${k === ev ? 'on' : ''}" data-e="${k}">${v.icon} ${v.label}</button>`).join('');
    $$('#tabs .tab').forEach(b => b.onclick = () => { ev = b.dataset.e; tid = templatesFor(ev)[0].id; draw(); });
    $('#gal').innerHTML = templatesFor(ev).map(t => `<div class="tcard ${t.id === tid ? 'on' : ''}" data-t="${t.id}">${mini(t)}<div class="nm">${esc(t.name)}</div></div>`).join('');
    $$('#gal .tcard').forEach(c => c.onclick = () => { tid = c.dataset.t; draw(); });
  };
  draw();
  $('#ok').onclick = async () => {
    const slug = slugify($('#slug').value), err = m => { $('#err').textContent = m; };
    if (!/^[a-z0-9][a-z0-9-]{2,39}$/.test(slug)) return err('ឈ្មោះ Link មិនត្រឹមត្រូវ (ត្រូវមានយ៉ាងតិច ៣ តួ ជាអក្សរអង់គ្លេស/លេខ)');
    $('#ok').disabled = true;
    const base = sampleInvite(ev, tid);
    try {
      const b = F.writeBatch(F.db);
      b.set(F.doc(F.db, 'invites', slug), {
        owner: S.user.uid, ownerEmail: S.user.email || '', event: ev, template: tid, status: 'draft', paid: false,
        content: base.content, design: {}, media: { music: '', intro: '' }, features: { rsvp: true, wishes: true, countdown: true },
        photoCount: 0, createdAt: F.serverTimestamp(), updatedAt: F.serverTimestamp()
      });
      b.update(F.doc(F.db, 'users', S.user.uid), { used: F.increment(1) });
      await b.commit(); toast('បានបង្កើតធៀប ✓'); go('/app/edit/' + slug);
    } catch (x) { console.error(x); err('បង្កើតមិនបាន៖ ឈ្មោះ Link នេះប្រហែលមានគេប្រើហើយ ឬអ្នកមិនទាន់មានសិទ្ធិបង្កើតថ្មី។'); $('#ok').disabled = false; }
  };
}
