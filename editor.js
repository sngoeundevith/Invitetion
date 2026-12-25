import * as F from './fb.js';
import { S, app, $, $$, go, toast, shell } from './ctx.js';
import { EVENTS, TEMPLATES, PALETTES, HEAD_FONTS, BODY_FONTS, FRAMES, ANIMS, FXS, PSTYLES, LAYOUTS, tpl, sampleInvite } from './templates.js';
import { renderInvite, designOf } from './render.js';
import { esc, compressImage, debounce } from './util.js';
import { mini } from './views1.js';

const MIN = 10, MAX = 20;
const setPath = (o, path, v) => { const k = path.split('.'); let t = o; k.slice(0, -1).forEach(p => t = t[p] = t[p] || {}); t[k.at(-1)] = v; };
const getPath = (o, path) => path.split('.').reduce((a, p) => a?.[p], o);

export async function editor(slug) {
  if (!S.user) return go('/login');
  shell('<p>កំពុងផ្ទុក...</p>');
  let snap;
  try { snap = await F.getDoc(F.doc(F.db, 'invites', slug)); } catch { snap = null; }
  if (!snap?.exists() || (snap.data().owner !== S.user.uid && !S.admin)) { shell('<div class="card wait"><h2>រកមិនឃើញធៀប</h2><a class="btn" data-link href="/app">ត្រឡប់ក្រោយ</a></div>'); return; }
  const inv = { slug, ...snap.data() };
  inv.content ||= {}; inv.design ||= {}; inv.media ||= {}; inv.features ||= { rsvp: true, wishes: true, countdown: true };
  const ps = await F.getDocs(F.collection(F.db, 'invites', slug, 'photos'));
  let photos = ps.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => a.order - b.order);
  const ref = F.doc(F.db, 'invites', slug);

  const build = () => {
    const ev = EVENTS[inv.event], c = inv.content, ds = designOf(inv), th = tpl(inv.template);
    const T = (label, path, o = {}) => {
      const v = getPath(inv, path) ?? '';
      const tag = o.area ? `<textarea class="i" rows="${o.rows || 3}" data-p="${path}" ${o.max ? `maxlength="${o.max}"` : ''}>${esc(v)}</textarea>`
        : `<input class="i" type="${o.type || 'text'}" data-p="${path}" value="${esc(v)}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''}>`;
      return `<label class="f">${label}</label>${tag}`;
    };
    const chips = (path, arr, cur) => `<div class="chips" data-chip="${path}">${arr.map(([v, l]) => `<button type="button" class="chip ${cur === v ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>`;
    const sel = (path, arr, cur) => `<select class="i" data-p="${path}"><option value="">តាមម៉ូត (${esc(cur)})</option>${arr.map(f => `<option ${inv.design[path.split('.')[1]] === f ? 'selected' : ''} style="font-family:'${f}'">${f}</option>`).join('')}</select>`;
    const sched = (c.schedule || []).map((s, i) => `<div class="row2" style="grid-template-columns:110px 1fr auto;align-items:center;margin-top:6px"><input class="i" type="time" data-s="${i}.t" value="${esc(s.t)}"><input class="i" data-s="${i}.x" value="${esc(s.x)}" placeholder="កម្មវិធី"><button class="btn danger sm" data-delsched="${i}">✕</button></div>`).join('');
    $('.form').innerHTML = `
    <details class="sec" open><summary>១. ពិធី និងម៉ូត</summary><div class="in">
      <label class="f">ប្រភេទពិធី</label><div class="tabs" id="evtabs">${Object.entries(EVENTS).map(([k, v]) => `<button type="button" class="tab ${k === inv.event ? 'on' : ''}" data-e="${k}">${v.icon} ${v.label}</button>`).join('')}</div>
      <label class="f">ម៉ូត</label><div class="gal">${TEMPLATES.filter(t => t.event === inv.event).map(t => `<div class="tcard ${t.id === inv.template ? 'on' : ''}" data-t="${t.id}">${mini(t)}<div class="nm">${esc(t.name)}</div></div>`).join('')}</div>
    </div></details>
    <details class="sec" open><summary>២. ព័ត៌មានធៀប</summary><div class="in">
      ${T('ចំណងជើងតូច', 'content.title')}
      <div class="row2">${T(ev.n1, 'content.name1')}${ev.n2 ? T(ev.n2, 'content.name2') : ''}</div>
      ${T('សារអញ្ជើញ', 'content.message', { area: 1, rows: 4, max: 500 })}
      <div class="row2">${ev.f1 ? T(ev.f1, 'content.family1', { area: 1 }) : ''}${ev.f2 ? T(ev.f2, 'content.family2', { area: 1 }) : ''}</div>
      <div class="row2">${T('កាលបរិច្ឆេទ', 'content.date', { type: 'date' })}${T('ម៉ោង', 'content.time', { type: 'time' })}</div>
      ${T('ឈ្មោះទីកន្លែង', 'content.venue')}${T('អាសយដ្ឋាន', 'content.address', { area: 1, rows: 2 })}
      ${T('Link ផែនទី (Google Maps)', 'content.mapUrl', { ph: 'https://maps.app.goo.gl/...' })}
      <label class="f">កម្មវិធីប្រចាំថ្ងៃ</label>${sched}<button type="button" class="btn alt sm" id="addsched" style="margin-top:6px">＋ បន្ថែមកម្មវិធី</button>
      ${T('ពាក្យអរគុណខាងក្រោម', 'content.footer')}
    </div></details>
    <details class="sec"><summary>៣. រូបថត (<span id="pcnt">${photos.length}</span>/${MAX} · យ៉ាងតិច ${MIN})</summary><div class="in">
      <p class="mut">រូបទី ១ ជារូបគម្របធៀប។ ប្រព័ន្ធបង្រួមរូបដោយស្វ័យប្រវត្តិ។</p>
      <input type="file" id="pfile" accept="image/*" multiple hidden><button type="button" class="btn alt" id="padd">＋ ជ្រើសរូបថត</button> <span id="pst" class="mut"></span>
      <div class="photos">${photos.map((p, i) => `<div class="pt"><img src="${p.data}" alt=""><span class="no">${i + 1}</span><div class="tb"><button data-pm="${i}:-1">◀</button><button data-pd="${i}">🗑</button><button data-pm="${i}:1">▶</button></div></div>`).join('')}</div>
    </div></details>
    <details class="sec"><summary>៤. រចនា (ស៊ុំ ចលនា ពណ៌ ស្ទីលរូប)</summary><div class="in">
      <label class="f">ពណ៌</label><div class="chips"><button type="button" class="chip ${!inv.design.palette ? 'on' : ''}" data-pal="">តាមម៉ូត</button>${PALETTES.map(p => `<div class="swatch ${inv.design.palette === p.id ? 'on' : ''}" data-pal="${p.id}" title="${p.label}" style="background:linear-gradient(135deg,${p.v.accent} 50%,${p.v.bg2} 50%)"></div>`).join('')}</div>
      <div class="row2"><div><label class="f">ពុម្ពអក្សរចំណងជើង</label>${sel('design.fh', HEAD_FONTS, th.theme.fh)}</div><div><label class="f">ពុម្ពអក្សរអត្ថបទ</label>${sel('design.fb', BODY_FONTS, th.theme.fb)}</div></div>
      <label class="f">ស៊ុំ</label>${chips('design.frame', FRAMES, ds.frame)}
      <label class="f">ចលនាពេលរមូរ</label>${chips('design.anim', ANIMS, ds.anim)}
      <label class="f">ម៉ូតលម្អ (ធ្លាក់ចុះ)</label>${chips('design.fx', FXS, ds.fx)}
      <label class="f">ម៉ូតរូបថត</label>${chips('design.pstyle', PSTYLES, ds.pstyle)}
      <label class="f">ការតម្រៀបរូប</label>${chips('design.layout', LAYOUTS, ds.layout)}
    </div></details>
    <details class="sec"><summary>៥. តន្ត្រី និងវីដេអូបើកឆាក</summary><div class="in">
      ${T('តន្ត្រីផ្ទៃខាងក្រោយ (Link YouTube ឬ .mp3)', 'media.music', { ph: 'https://www.youtube.com/watch?v=...' })}
      ${T('វីដេអូបើកឆាក (Link YouTube ឬ .mp4) — លេងពេលភ្ញៀវចុចបើកធៀប មុនវាំងនននឹងបើក', 'media.intro', { ph: 'https://www.youtube.com/watch?v=...' })}
      <p class="mut">ទុកទទេ = មានតែវាំងននបើក។ ភ្ញៀវអាចចុចរំលងវីដេអូបាន។ វីដេអូ YouTube ត្រូវអនុញ្ញាតឱ្យ Embed។</p>
    </div></details>
    <details class="sec"><summary>៦. មុខងារ</summary><div class="in">
      ${[['rsvp', 'ឆ្លើយតបការអញ្ជើញ (RSVP)'], ['wishes', 'សៀវភៅជូនពរ'], ['countdown', 'រាប់ថយក្រោយ']].map(([k, l]) => `<label style="display:block"><input type="checkbox" data-chk="features.${k}" ${inv.features[k] !== false ? 'checked' : ''}> ${l}</label>`).join('')}
    </div></details>`;
    wire();
  };

  const status = () => $('#sv') || {};
  let dirty = false;
  const save = async () => {
    status().textContent = 'កំពុងរក្សាទុក...';
    try {
      await F.updateDoc(ref, { event: inv.event, template: inv.template, content: inv.content, design: inv.design, media: inv.media, features: inv.features, photoCount: photos.length, updatedAt: F.serverTimestamp() });
      dirty = false; status().textContent = 'បានរក្សាទុក ✓';
    } catch (e) { console.error(e); status().textContent = '⚠ រក្សាទុកមិនបាន'; }
  };
  const autosave = debounce(save, 1400);
  const pv = () => $('.phone');
  let gateMode = false;
  const preview = () => {
    const el = pv(); if (!el) return;
    const top = el.querySelector('.scroller')?.scrollTop || 0;
    const r = renderInvite(el, inv, photos, { noGate: !gateMode, noMusic: !gateMode, guest: '' });
    if (!gateMode) r.scroller.scrollTop = top;
  };
  const prevDeb = debounce(preview, 250);
  const changed = () => { dirty = true; status().textContent = 'មានការកែ...'; prevDeb(); autosave(); };

  function wire() {
    const f = $('.form');
    $$('[data-p]', f).forEach(el => el.addEventListener('input', () => { setPath(inv, el.dataset.p, el.value); changed(); }));
    $$('[data-chk]', f).forEach(el => el.addEventListener('change', () => { setPath(inv, el.dataset.chk, el.checked); changed(); }));
    $$('[data-s]', f).forEach(el => el.addEventListener('input', () => { const [i, k] = el.dataset.s.split('.'); inv.content.schedule[i][k] = el.value; changed(); }));
    $$('[data-delsched]', f).forEach(b => b.onclick = () => { inv.content.schedule.splice(+b.dataset.delsched, 1); changed(); build(); });
    $('#addsched').onclick = () => { (inv.content.schedule ||= []).push({ t: '', x: '' }); changed(); build(); };
    $$('.chips[data-chip]', f).forEach(g => $$('.chip', g).forEach(b => b.onclick = () => {
      setPath(inv, g.dataset.chip, b.dataset.v); $$('.chip', g).forEach(x => x.classList.toggle('on', x === b)); changed();
    }));
    $$('[data-pal]', f).forEach(b => b.onclick = () => { inv.design.palette = b.dataset.pal; $$('[data-pal]', f).forEach(x => x.classList.toggle('on', x === b)); changed(); });
    $$('#evtabs .tab', f).forEach(b => b.onclick = () => {
      if (b.dataset.e === inv.event) return;
      if (!confirm('ប្តូរប្រភេទពិធី? ខ្លឹមសារ (ឈ្មោះ សារ) នឹងត្រូវកំណត់ឡើងវិញជាឧទាហរណ៍។')) return;
      const s = sampleInvite(b.dataset.e); inv.event = b.dataset.e; inv.template = s.template; inv.content = { ...s.content, date: inv.content.date, time: inv.content.time, venue: inv.content.venue, address: inv.content.address, mapUrl: inv.content.mapUrl };
      inv.design = {}; changed(); build();
    });
    $$('.tcard', f).forEach(t => t.onclick = () => { inv.template = t.dataset.t; inv.design.palette = ''; inv.design.fh = ''; inv.design.fb = ''; ['frame', 'anim', 'fx', 'pstyle', 'layout'].forEach(k => inv.design[k] = ''); changed(); build(); });
    // photos
    $('#padd').onclick = () => $('#pfile').click();
    $('#pfile').onchange = async e => {
      const files = [...e.target.files]; const st = $('#pst');
      for (let n = 0; n < files.length; n++) {
        if (photos.length >= MAX) { toast(`អតិបរមា ${MAX} សន្លឹក`); break; }
        st.textContent = `កំពុងបង្ហោះ ${n + 1}/${files.length}...`;
        try {
          const data = await compressImage(files[n]);
          const used = new Set(photos.map(p => p.id)); let k = 0; while (used.has('p' + k)) k++;
          const order = (photos.at(-1)?.order ?? -1) + 1;
          await F.setDoc(F.doc(F.db, 'invites', slug, 'photos', 'p' + k), { data, order });
          photos.push({ id: 'p' + k, data, order });
        } catch (x) { console.error(x); toast('បង្ហោះរូបមិនបាន'); }
      }
      st.textContent = ''; await save(); build(); preview();
    };
    $$('[data-pd]', f).forEach(b => b.onclick = async () => {
      const p = photos[+b.dataset.pd]; if (!confirm('លុបរូបនេះ?')) return;
      await F.deleteDoc(F.doc(F.db, 'invites', slug, 'photos', p.id)); photos.splice(+b.dataset.pd, 1); await save(); build(); preview();
    });
    $$('[data-pm]', f).forEach(b => b.onclick = async () => {
      const [i, d] = b.dataset.pm.split(':').map(Number), j = i + d; if (j < 0 || j >= photos.length) return;
      const a = photos[i], c = photos[j], t = a.order; a.order = c.order; c.order = t;
      await Promise.all([F.updateDoc(F.doc(F.db, 'invites', slug, 'photos', a.id), { order: a.order }), F.updateDoc(F.doc(F.db, 'invites', slug, 'photos', c.id), { order: c.order })]);
      photos.sort((x, y) => x.order - y.order); build(); preview();
    });
  }

  shell(`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:14px"><h2>កែធៀប <small class="mut" style="font-family:Battambang">/i/${esc(slug)}</small></h2>
    <a class="btn alt sm" data-link href="/app/manage/${slug}">⚙ គ្រប់គ្រង / ស្នើសុំ Link</a></div>
    <div class="ed" id="ed"><div class="form"></div>
    <div class="pv"><div class="phone"></div><div style="text-align:center;margin-top:10px"><button class="btn gold sm" id="replay">▶ មើលការបើកធៀបពេញលេញ</button> <button class="btn gray sm" id="plain">មើលធម្មតា</button></div></div></div>
    <div class="savebar"><span id="sv" class="mut">បានរក្សាទុក ✓</span><span><button class="btn gray sm" id="now">💾 រក្សាទុក</button> <a class="btn sm" data-link href="/app/manage/${slug}">បញ្ចប់ ▶</a></span></div>
    <button class="btn gold pvtoggle" id="pvt">👁 មើលជាមុន</button>`, {});
  build(); preview();
  $('#now').onclick = save;
  $('#replay').onclick = () => { gateMode = true; preview(); };
  $('#plain').onclick = () => { gateMode = false; preview(); };
  $('#pvt').onclick = () => { const e = $('#ed'); e.classList.toggle('showpv'); $('#pvt').textContent = e.classList.contains('showpv') ? '✏ ត្រឡប់ទៅកែ' : '👁 មើលជាមុន'; preview(); };
}
