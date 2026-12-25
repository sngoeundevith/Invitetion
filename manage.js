import * as F from './fb.js';
import { S, app, $, $$, go, toast, shell, contactButtons, payBox, badge, linkOf, qrCanvas, copy, rerender } from './ctx.js';
import { EVENTS } from './templates.js';
import { esc, download } from './util.js';

const MIN = 10, MAX = 20;
const fmtT = ts => ts?.toDate ? ts.toDate().toLocaleString('km-KH') : '';

export async function manage(slug) {
  if (!S.user) return go('/login');
  shell('<p>កំពុងផ្ទុក...</p>');
  let snap; try { snap = await F.getDoc(F.doc(F.db, 'invites', slug)); } catch { snap = null; }
  if (!snap?.exists()) { shell('<div class="card wait"><h2>រកមិនឃើញធៀប</h2><a class="btn" data-link href="/app">ត្រឡប់ក្រោយ</a></div>'); return; }
  const i = { slug, ...snap.data() }, link = linkOf(slug), c = i.content || {};
  const head = `<div style="margin-top:18px"><a data-link href="/app">← ធៀបរបស់ខ្ញុំ</a><h2>${esc(c.name1 || slug)}${c.name2 ? ' & ' + esc(c.name2) : ''} ${badge(i)}</h2></div>`;
  const prevBtn = `<a class="btn alt" data-link href="/app/edit/${slug}">✏ កែធៀប</a> <a class="btn gold" href="/i/${slug}" target="_blank">👁 មើលជាមុន</a>`;

  if (i.status === 'draft' || i.status === 'rejected') {
    const n = i.photoCount || 0, ok = n >= MIN && n <= MAX && c.name1 && c.date;
    shell(`${head}<div class="card">
      ${i.status === 'rejected' ? `<p class="err">Admin ស្នើឱ្យកែសម្រួល៖ ${esc(i.adminNote || '—')}</p>` : ''}
      <p>ពេលអ្នករៀបចំធៀបរួចរាល់ សូមស្នើសុំ Link/QR។ ត្រូវរង់ចាំ Admin ពិនិត្យ និងអនុម័តសិន ទើបអាចទាញយក Link/QR ផ្ញើទៅមិត្តភក្តិបាន។</p>
      <ul><li>${n >= MIN && n <= MAX ? '✅' : '❌'} រូបថត ${n} សន្លឹក (ត្រូវការ ${MIN}-${MAX})</li><li>${c.name1 ? '✅' : '❌'} បានបំពេញឈ្មោះ</li><li>${c.date ? '✅' : '❌'} បានកំណត់កាលបរិច្ឆេទ</li></ul>
      ${prevBtn} <button class="btn" id="req" ${ok ? '' : 'disabled'}>📨 ស្នើសុំ Link / QR</button></div>`);
    $('#req').onclick = async () => {
      $('#req').disabled = true;
      try { await F.updateDoc(F.doc(F.db, 'invites', slug), { status: 'pending', requestedAt: F.serverTimestamp(), photoCount: n }); toast('បានផ្ញើសំណើ ✓'); rerender(); }
      catch (e) { console.error(e); toast('ផ្ញើមិនបាន'); $('#req').disabled = false; }
    };
    return;
  }
  if (i.status === 'pending') {
    shell(`${head}<div class="card wait"><div class="big">⏳</div><h2>កំពុងរង់ចាំការអនុម័តពី Admin</h2>
      <p>សំណើរបស់អ្នកត្រូវបានផ្ញើហើយ។ Link និង QR Code នឹងអាចទាញយកបាន ពេល Admin យល់ព្រម។<br>ដើម្បីឱ្យលឿន សូមទំនាក់ទំនងម្ចាស់ប្រព័ន្ធ៖</p>
      ${contactButtons()}<p class="mut">ស្នើសុំនៅ ${fmtT(i.requestedAt)}</p></div>${payBox()}
      <div style="text-align:center">${prevBtn}</div>`);
    return;
  }
  // approved
  shell(`${head}
    ${i.paid ? '' : `<div class="card" style="background:#fff7e0"><b>ចំណាំ៖</b> ធៀបនេះមិនទាន់ត្រូវបានទូទាត់ទេ។ អ្នកអាចបង្កើតធៀបថ្មីបាន បន្ទាប់ពី Admin បញ្ជាក់ការទូទាត់។${contactButtons()}</div>`}
    <div class="card"><h3>Link និង QR Code</h3><div class="qrbox"><div id="qr"></div><div style="flex:1;min-width:220px">
      <input class="i" readonly value="${esc(link)}" id="lk"><div class="acts" style="margin-top:8px">
      <button class="btn sm" id="cp">📋 ចម្លង Link</button><button class="btn alt sm" id="dq">⬇ ទាញយក QR</button>
      <a class="btn alt sm" target="_blank" href="https://t.me/share/url?url=${encodeURIComponent(link)}">✈ ចែករំលែក Telegram</a></div></div></div>
      <div style="margin-top:10px">${prevBtn}</div></div>
    <div class="card"><h3>Link ផ្ទាល់ខ្លួនសម្រាប់ភ្ញៀវ</h3><p class="mut">វាយឈ្មោះភ្ញៀវម្នាក់មួយបន្ទាត់ ប្រព័ន្ធបង្កើត Link ដែលបង្ហាញ «ជូនចំពោះ ឈ្មោះ»។</p>
      <textarea class="i" id="gn" rows="4" placeholder="លោក សុខ&#10;អ្នកស្រី ចាន់"></textarea>
      <div class="acts" style="margin-top:8px"><button class="btn sm" id="gg">បង្កើត Link</button><button class="btn alt sm" id="gc" hidden>📋 ចម្លងទាំងអស់</button><button class="btn alt sm" id="gx" hidden>⬇ CSV</button></div><div id="gl"></div></div>
    <div class="card"><h3>ការឆ្លើយតប (RSVP)</h3><div id="rs">កំពុងផ្ទុក...</div></div>
    <div class="card"><h3>ពាក្យជូនពរ</h3><div id="ws">កំពុងផ្ទុក...</div></div>`);
  qrCanvas(link).then(cv => { $('#qr').appendChild(cv); $('#dq').onclick = () => { const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = `qr-${slug}.png`; a.click(); }; }).catch(() => { $('#qr').textContent = 'QR ផ្ទុកមិនបាន'; });
  $('#cp').onclick = () => copy(link);
  let rows = [];
  $('#gg').onclick = () => {
    const names = $('#gn').value.split('\n').map(s => s.trim()).filter(Boolean);
    rows = names.map(n => [n, `${link}?to=${encodeURIComponent(n)}`]);
    $('#gl').innerHTML = `<table class="t">${rows.map((r, k) => `<tr><td>${esc(r[0])}</td><td style="word-break:break-all">${esc(r[1])}</td><td><button class="btn sm" data-k="${k}">ចម្លង</button></td></tr>`).join('')}</table>`;
    $$('#gl [data-k]').forEach(b => b.onclick = () => copy(rows[+b.dataset.k][1]));
    $('#gc').hidden = $('#gx').hidden = !rows.length;
  };
  $('#gc').onclick = () => copy(rows.map(r => `${r[0]} - ${r[1]}`).join('\n'));
  $('#gx').onclick = () => download('guest-links.csv', '\ufeff' + 'ឈ្មោះ,Link\n' + rows.map(r => `"${r[0].replace(/"/g, '""')}",${r[1]}`).join('\n'), 'text/csv');
  try {
    const rs = await F.getDocs(F.collection(F.db, 'invites', slug, 'rsvps'));
    const list = rs.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (b.at?.seconds || 0) - (a.at?.seconds || 0));
    const yes = list.filter(x => x.attending).reduce((s, x) => s + (x.count || 1), 0), no = list.filter(x => !x.attending).length;
    $('#rs').innerHTML = `<div class="stats"><div><b>${list.length}</b>ការឆ្លើយតប</div><div><b>${yes}</b>នាក់មកបាន</div><div><b>${no}</b>មកមិនបាន</div></div>
      ${list.length ? `<div style="overflow:auto;margin-top:10px"><table class="t"><tr><th>ឈ្មោះ</th><th>ស្ថានភាព</th><th>ចំនួន</th><th>សារ</th><th>ពេល</th></tr>${list.map(x => `<tr><td>${esc(x.name)}</td><td>${x.attending ? '🎉 មក' : '🙏 មិនមក'}</td><td>${x.attending ? x.count : '-'}</td><td>${esc(x.note)}</td><td>${fmtT(x.at)}</td></tr>`).join('')}</table></div>
      <button class="btn alt sm" id="ex" style="margin-top:8px">⬇ ទាញយក CSV (Excel)</button>` : '<p class="mut">មិនទាន់មានការឆ្លើយតប</p>'}`;
    $('#ex')?.addEventListener('click', () => download(`rsvp-${slug}.csv`, '\ufeff' + 'ឈ្មោះ,ស្ថានភាព,ចំនួន,សារ\n' + list.map(x => [x.name, x.attending ? 'មក' : 'មិនមក', x.attending ? x.count : 0, x.note].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv'));
  } catch { $('#rs').textContent = 'ផ្ទុកមិនបាន'; }
  try {
    const ws = await F.getDocs(F.query(F.collection(F.db, 'invites', slug, 'wishes'), F.orderBy('at', 'desc'), F.limit(100)));
    $('#ws').innerHTML = ws.docs.length ? ws.docs.map(d => `<div style="border-bottom:1px solid var(--line);padding:4px 0"><b>${esc(d.data().name)}</b>: ${esc(d.data().text)}</div>`).join('') : '<p class="mut">មិនទាន់មានពាក្យជូនពរ</p>';
  } catch { $('#ws').textContent = 'ផ្ទុកមិនបាន'; }
}
