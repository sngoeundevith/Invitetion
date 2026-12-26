import { EVENTS, tpl } from './templates.js';
import { esc, khNum, khDate, khTime, parseISO, safeUrl, isDirectMedia, makeICS, download, DAYS, MONTHS } from './util.js';
import { createMusic, doorSfx, popSfx, playUrl } from './music.js';

const GUESTS = 'ឯកឧត្តម លោកជំទាវ លោក លោកស្រី អ្នកនាងកញ្ញា';
const PAL = [['#ff4500', '#ff8c00', '#ffd700', '#8b0000'], ['#00bfff', '#1e90ff', '#8a2be2', '#4b0082'], ['#00ff7f', '#3cb371', '#ffd700', '#006400'], ['#ff1493', '#ff69b4', '#da70d6', '#800080'], ['#ffe57f', '#ffc107', '#ff8f00', '#b71c1c']];
const pad2 = n => String(n).padStart(2, '0');

export function renderBook(root, inv, photos, o = {}) {
  root._destroy && root._destroy();
  const ev = EVENTS[inv.event] || EVENTS.wedding, c = inv.content || {}, m = inv.media || {}, d = inv.design || {};
  const f = { rsvp: true, wishes: true, countdown: true, butterflies: true, ...(inv.features || {}) };
  const T = tpl(inv.template), th = { ...T.theme }; if (d.fh) th.fh = d.fh; if (d.fb) th.fb = d.fb;
  const A = o.assets || {}, fx = d.fx === undefined || d.fx === '' ? 'petals' : d.fx;
  photos = (photos || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  const timers = [], cleanups = [], dp = parseISO(c.date);
  root.classList.add('inv', 'bk');
  root.dataset.anim = ''; root.dataset.frame = ''; root.dataset.ps = '';
  root.style.cssText = `--gold:${th.gold};--dark:${th.dark};--cream:${th.cream};--ink:${th.ink};--hi:${th.hi};--sub:${th.sub};--link:${th.link};--fh:'${th.fh}',serif;--fb:'${th.fb}',sans-serif`;
  const names = c.name2 && ev.n2 ? `${c.name1 || ''} ♥ ${c.name2}` : (c.name1 || '');
  const coverVid = safeUrl(m.coverVideo), hero = photos[0]?.data;
  const guestTxt = o.guest || c.guests || GUESTS;
  const dayObj = dp ? new Date(dp.y, dp.m - 1, dp.d) : null;
  const where = [c.venue, c.address].filter(Boolean).join(' ');
  const para = c.invText ? esc(c.invText).replace(/\n/g, '<br>') :
    `${esc(c.message || ev.msg).replace(/\n/g, '<br>')}${(c.lunar || dp || where) ? '<br><br>ប្រព្រឹត្តទៅ' : ''}${c.lunar ? ` <span class="hl">${esc(c.lunar)}</span> ដែលត្រូវនឹង` : ''}${dp ? ` <span class="hl">${khDate(c.date)}${c.time ? ' វេលាម៉ោង ' + khTime(c.time) : ''}</span>` : ''}${where ? ` នៅ <b>${esc(where)}</b>` : ''} ដោយមេត្រីភាព។`;
  const fam = [[ev.f1, c.family1], [ev.f2, c.family2]].filter(x => x[1]);
  const days = (c.days || []).filter(x => x && ((x.items || []).length || x.title));
  const gal = photos;
  const mapUrl = safeUrl(c.mapUrl), contacts = (c.contacts || []).filter(x => x && (x.name || x.fb || x.tg || x.phone));
  const doorStyle = (side) => {
    if (d.bookDoor === 'css') return '';
    if (side === 'l' && A.doorL) return `background-image:url('${A.doorL}');background-position:left center`;
    if (side === 'r' && A.doorR) return `background-image:url('${A.doorR}');background-position:right center`;
    if (A.doorFull) return `background-image:url('${A.doorFull}');background-size:200% 100%;background-position:${side === 'l' ? 'left' : 'right'} center`;
    return '';
  };
  const hasDoorImg = d.bookDoor !== 'css' && (A.doorL || A.doorR || A.doorFull);
  const frameImg = d.bookFrame === 'none' ? '' : d.bookFrame === 'css' ? '' : (A.frame || '');
  const cssFrame = d.bookFrame !== 'none' && !frameImg;

  root.innerHTML = `
  <div class="bk-card">
    ${frameImg ? `<img class="bk-frame" src="${frameImg}" alt="" hidden>` : cssFrame ? '<div class="bk-cssframe" hidden><i class="tl">❖</i><i class="tr">❖</i><i class="bl">❖</i><i class="br">❖</i></div>' : ''}
    ${o.noGate ? '' : `<div class="bk-door ${hasDoorImg ? '' : 'cssdoor'}"><div class="d dl" style="${doorStyle('l')}"></div><div class="d dr" style="${doorStyle('r')}"></div><div class="bk-tap">✉ ចុចដើម្បីបើកធៀប</div></div>`}
    <section class="bk-p bk-p1 active">
      ${coverVid && isDirectMedia(coverVid, 'mp4|webm|mov|m4v') ? `<video class="bk-bg" autoplay loop muted playsinline src="${esc(coverVid)}"></video>` : `<div class="bk-bg ${hero ? '' : 'nophoto'}" ${hero ? `style="background-image:url('${hero}')"` : ''}></div>`}
      <div class="bk-shade"></div>
      <div class="bk-top"><h1 class="bk-h">${esc(c.title || ev.title)}</h1><p class="bk-sub">${esc(c.sub || '')}</p><div class="bk-names"></div>${o.guest ? `<div class="bk-guest">ជូនចំពោះ <b>${esc(o.guest)}</b></div>` : ''}</div>
      ${dp ? `<div class="bk-date"><div class="mo">${MONTHS[dp.m - 1]}</div><div class="mid"><div class="cell"><span>ថ្ងៃ ${DAYS[dayObj.getDay()]}</span><i></i></div><b class="big">${khNum(pad2(dp.d))}</b><div class="cell"><span>${c.time ? khTime(c.time) : ''}</span><i></i></div></div><div class="yr">${khNum(dp.y)}</div></div>` : '<div></div>'}
      <div class="bk-navc"><button type="button" class="bk-btn" data-go="2">ទំព័របន្ទាប់ ➔</button></div>
    </section>
    <section class="bk-p bk-p2">
      <div class="bk-scroll">
        ${fam.length ? `<div class="bk-rv bk-fam">${fam.map(([l, t]) => `<div><div class="it dk">${esc(l)}</div>${esc(t).split('\n').map(x => `<div class="it dk">${esc(x)}</div>`).join('')}</div>`).join('')}</div>` : ''}
        <div class="bk-rv bk-inv"><h2>សូមគោរពអញ្ជើញ</h2><p class="bk-guestn">${esc(guestTxt)}</p><div class="bk-div">❖ ✤ ♥ ❖ ✤ ♥ ❖ ✤ ♥ ❖ ✤ ♥ ❖ ✤ ♥ ❖</div><p class="bk-para">${para}</p></div>
        ${days.length ? `<div class="bk-box bk-rv"><h3>របៀបវារៈ</h3>${days.map(x => `${x.title ? `<p class="bk-dayt">${esc(x.title)}</p>` : ''}<div class="bk-list">${(x.items || []).map(i => `<div class="bk-si"><span class="t">ម៉ោង ${esc(khTime(i.t))}</span><span class="x">${esc(i.x)}</span></div>`).join('')}</div>`).join('')}</div>` : ''}
        ${f.countdown && dp ? `<div class="bk-rv"><p class="bk-cdt">កម្មវិធីនឹងចាប់ផ្តើមក្នុងរយៈពេល</p><div class="bk-cd"><div><b data-k="d">០</b><span>ថ្ងៃ</span></div><div><b data-k="h">០</b><span>ម៉ោង</span></div><div><b data-k="m">០</b><span>នាទី</span></div><div><b data-k="s">០</b><span>វិនាទី</span></div></div></div>` : ''}
        ${gal.length ? `<div class="bk-rv"><h3>រូបថតកម្រងអនុស្សាវរីយ៍</h3><div class="bk-gal">${gal.slice(0, 4).map((p, i) => `<div class="gi" data-i="${i}"><img loading="lazy" src="${p.data}" alt="">${i === 3 && gal.length > 4 ? `<div class="more">+${gal.length - 4}</div>` : ''}</div>`).join('')}</div></div>` : ''}
        ${(c.venue || c.address || A.map || mapUrl) ? `<div class="bk-rv" style="text-align:center"><h3>ទីតាំងប្រារព្ធពិធី</h3>${o.mapImg ? `<div class="bk-map"><img src="${o.mapImg}" alt="" data-single="${'map'}"></div>` : ''}<div class="bk-btns">${mapUrl ? `<a class="bk-link" target="_blank" rel="noopener" href="${esc(mapUrl)}">📍 បើកមើលទីតាំងក្នុង Google Maps</a>` : ''}${dp ? `<button type="button" class="bk-link ghost" data-act="ics">📅 ដាក់ក្នុងប្រតិទិន</button>` : ''}</div></div>` : ''}
        ${(o.qrImg || c.acct) ? `<div class="bk-box bk-rv" style="text-align:center"><h3>អំណោយចងដៃ</h3><p class="mutl">សូមអរគុណសម្រាប់ទឹកចិត្ត និងពរជ័យ</p>${o.qrImg ? `<img class="bk-qr" src="${o.qrImg}" alt="QR" data-single="qr">` : ''}${c.acct ? `<p class="acct">${esc(c.acct)}</p>` : ''}</div>` : ''}
        <div class="bk-box bk-rv" style="text-align:center"><h3>សូមអរគុណ</h3><p class="bk-thx">${esc(c.thanks || c.footer || ev.footer).replace(/\n/g, '<br>')}</p></div>
        ${contacts.length ? `<div class="bk-box bk-rv" style="text-align:center"><h3>ទំនាក់ទំនង</h3>${contacts.map(x => `<div class="ct"><b>${esc(x.role || '')}${x.name ? ' (' + esc(x.name) + ')' : ''}</b><br>${safeUrl(x.fb) ? `<a class="fb" target="_blank" rel="noopener" href="${esc(safeUrl(x.fb))}">📘 Facebook</a>` : ''}${(safeUrl(x.tg) || x.phone) ? `<a class="tg" target="_blank" rel="noopener" href="${esc(safeUrl(x.tg) || 'tel:' + String(x.phone).replace(/[^\d+]/g, ''))}">✈ ${esc(x.phone || 'Telegram')}</a>` : ''}</div>`).join('')}</div>` : ''}
        ${f.rsvp ? `<div class="bk-box bk-rv"><h3>ឆ្លើយតបការអញ្ជើញ</h3><form class="bk-frm" data-f="rsvp"><input name="name" placeholder="ឈ្មោះរបស់អ្នក" maxlength="80" required value="${esc(o.guest || '')}"><div class="seg"><label><input type="radio" name="att" value="1" checked><span>🎉 មកបាន</span></label><label><input type="radio" name="att" value="0"><span>🙏 មកមិនបាន</span></label></div><input name="count" type="number" min="1" max="20" value="1"><input name="note" placeholder="សារ (ជម្រើស)" maxlength="300"><button class="bk-sub-btn">ផ្ញើការឆ្លើយតប</button><div class="ok" hidden></div></form></div>` : ''}
        <div class="bk-navc bk-rv"><button type="button" class="bk-btn" data-go="1">➔ ទំព័រមុន</button></div>
        ${f.wishes ? `<div class="bk-box bk-rv"><h3>សៀវភៅសារជូនពរ</h3><form class="bk-frm" data-f="wish"><input name="name" placeholder="ឈ្មោះរបស់អ្នក..." maxlength="80" required value="${esc(o.guest || '')}"><textarea name="text" rows="3" placeholder="សរសេរពាក្យពេជ្រជូនពរ..." maxlength="300" required></textarea><button class="bk-sub-btn">ផ្ញើសារជូនពរ</button><div class="ok" hidden></div></form><div class="bk-wishes"></div></div>` : ''}
        ${o.brand ? `<p class="bk-brand">បង្កើតដោយ <a href="${esc(o.brandUrl || '/')}" target="_blank" rel="noopener">${esc(o.brand)}</a></p>` : ''}
      </div>
    </section>
    <div class="bk-fx"></div><div class="bk-bf"></div>
    <button class="mbtn" hidden title="តន្ត្រី">🎵</button><div class="yt-hide"></div>
  </div>
  <div class="bk-lb"><span class="x">&times;</span><span class="pv">‹</span><span class="nx">›</span><img alt="" draggable="false"></div>`;

  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const page1 = $('.bk-p1'), page2 = $('.bk-p2'), scroll = $('.bk-scroll'), frameEl = $('.bk-frame') || $('.bk-cssframe');

  // ----- pages -----
  let cur = 1;
  const show = n => { cur = n; page1.classList.toggle('active', n === 1); page2.classList.toggle('active', n === 2); if (frameEl) frameEl.hidden = n !== 2; if (n === 2) scroll.scrollTop = 0; };
  $$('[data-go]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); show(+b.dataset.go); }));
  show(1);

  // ----- reveal -----
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root: scroll, threshold: .12 });
  $$('.bk-rv').forEach(el => io.observe(el)); cleanups.push(() => io.disconnect());

  // ----- typewriter -----
  const nameEl = $('.bk-names');
  const typeNames = instant => {
    if (instant) { nameEl.textContent = names; return; }
    let i = 0; const chars = [...names]; nameEl.textContent = '';
    const t = setInterval(() => { nameEl.textContent += chars[i++] || ''; if (i >= chars.length) clearInterval(t); }, 120); timers.push(t);
  };

  // ----- petals -----
  const petals = () => {
    if (fx === 'none') return; const layer = $('.bk-fx'); if (layer.childElementCount) return;
    const glyph = { hearts: '❤', sparkles: '✦', lotus: '🪷', confetti: '●' }[fx];
    for (let i = 0; i < 25; i++) {
      const p = document.createElement('div');
      if (glyph) { p.className = 'bk-glyph'; p.textContent = glyph; p.style.fontSize = 10 + Math.random() * 12 + 'px'; if (fx === 'confetti') p.style.color = ['#e8b84a', '#d9566c', '#4aa3d9', '#6bbf7a'][i % 4]; }
      else { p.className = 'petal'; p.style.width = Math.random() * 8 + 8 + 'px'; p.style.height = Math.random() * 8 + 12 + 'px'; }
      p.style.left = Math.random() * 100 + '%'; p.style.animationDuration = Math.random() * 3 + 4 + 's'; p.style.animationDelay = Math.random() * 3 + 's';
      layer.appendChild(p);
    }
  };

  // ----- countdown -----
  if (f.countdown && dp) {
    const [hh, mm] = (c.time || '00:00').split(':').map(Number), target = new Date(dp.y, dp.m - 1, dp.d, hh || 0, mm || 0).getTime();
    const set = (k, v) => { const e = root.querySelector(`[data-k="${k}"]`); if (e) e.textContent = khNum(v); };
    const tick = () => { const s = Math.max(0, Math.floor((target - Date.now()) / 1000)); set('d', Math.floor(s / 86400)); set('h', Math.floor(s % 86400 / 3600)); set('m', Math.floor(s % 3600 / 60)); set('s', s % 60); };
    tick(); timers.push(setInterval(tick, 1000));
  }
  root.querySelector('[data-act="ics"]')?.addEventListener('click', () => download('invitation.ics', makeICS(`${names} - ${ev.label}`, c.date, c.time, where), 'text/calendar'));

  // ----- lightbox (អូស ពង្រីកម្រាមដៃពីរ ចុចពីរដង) -----
  const lb = $('.bk-lb'), li = lb.querySelector('img');
  let idx = 0, single = false, sc = 1, px = 0, py = 0, sx = 0, sy = 0, d0 = null, drag = false, pan = false, tx0 = 0, tx1 = 0, lastTap = 0;
  const tf = () => { li.style.transform = `translate3d(${px}px,${py}px,0) scale(${sc})`; };
  const reset = () => { sc = 1; px = py = 0; li.style.transition = 'none'; tf(); };
  const openLb = (src, i, one) => { single = !!one; idx = i || 0; li.src = src; reset(); lb.classList.add('on'); lb.classList.toggle('one', single); };
  const go = dir => { idx = (idx + dir + gal.length) % gal.length; li.style.transition = 'opacity .2s'; li.style.opacity = 0; setTimeout(() => { li.src = gal[idx].data; reset(); li.style.opacity = 1; }, 180); };
  $$('.bk-gal .gi').forEach(g => g.addEventListener('click', () => openLb(gal[+g.dataset.i].data, +g.dataset.i)));
  $$('[data-single]').forEach(im => im.addEventListener('click', () => openLb(im.src, 0, true)));
  lb.querySelector('.x').onclick = () => lb.classList.remove('on');
  lb.querySelector('.pv').onclick = () => go(-1); lb.querySelector('.nx').onclick = () => go(1);
  lb.addEventListener('touchstart', e => {
    if (e.touches.length === 2) { drag = false; d0 = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); }
    else if (e.touches.length === 1) { if (sc === 1) { drag = true; tx0 = tx1 = e.touches[0].clientX; li.style.transition = 'none'; } else { pan = true; sx = e.touches[0].clientX - px; sy = e.touches[0].clientY - py; } }
  }, { passive: true });
  lb.addEventListener('touchmove', e => {
    if (e.touches.length === 2 && d0) { const dd = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); sc = Math.min(Math.max(1, sc * dd / d0), 4); d0 = dd; tf(); }
    else if (e.touches.length === 1 && drag && sc === 1 && !single) { tx1 = e.touches[0].clientX; li.style.transform = `translate3d(${tx1 - tx0}px,0,0)`; }
    else if (e.touches.length === 1 && pan && sc > 1) { px = e.touches[0].clientX - sx; py = e.touches[0].clientY - sy; tf(); }
  }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (e.touches.length < 2) d0 = null;
    if (drag && sc === 1 && !single) { drag = false; const dx = tx1 - tx0; if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1); else { li.style.transition = 'transform .3s'; tf(); } }
    if (!e.touches.length) pan = false;
  });
  li.addEventListener('click', () => { const t = Date.now(); if (t - lastTap < 300) { sc = sc > 1 ? 1 : 2.5; if (sc === 1) px = py = 0; li.style.transition = 'transform .2s'; tf(); } lastTap = t; });

  // ----- forms -----
  const flash = (form, msg, bad) => { const ok = form.querySelector('.ok'); ok.hidden = false; ok.textContent = msg; ok.className = 'ok' + (bad ? ' bad' : ''); };
  const rf = $('[data-f="rsvp"]');
  rf?.addEventListener('submit', async e => {
    e.preventDefault(); const fd = new FormData(rf), b = rf.querySelector('button');
    if (!o.onRsvp) return flash(rf, 'នេះជាការមើលជាមុន (មិនរក្សាទុកទេ)', true);
    b.disabled = true;
    try { await o.onRsvp({ name: fd.get('name').trim(), attending: fd.get('att') === '1', count: Math.max(1, Math.min(20, parseInt(fd.get('count')) || 1)), note: (fd.get('note') || '').trim() }); flash(rf, 'សូមអរគុណ! យើងបានទទួលការឆ្លើយតបរបស់អ្នកហើយ 💐'); }
    catch { flash(rf, 'ផ្ញើមិនបាន សូមព្យាយាមម្តងទៀត', true); b.disabled = false; }
  });
  const wf = $('[data-f="wish"]'), wb = $('.bk-wishes');
  const draw = l => { wb.innerHTML = l.map(w => `<div class="wc"><div class="wn">✨ ${esc(w.name)}</div><div class="wt">${esc(w.text)}</div></div>`).join(''); };
  if (wf) {
    if (o.loadWishes) o.loadWishes().then(draw).catch(() => { }); else draw(o.sampleWishes || []);
    wf.addEventListener('submit', async e => {
      e.preventDefault(); const fd = new FormData(wf), b = wf.querySelector('button'), w = { name: fd.get('name').trim(), text: fd.get('text').trim() };
      if (!o.onWish) return flash(wf, 'នេះជាការមើលជាមុន (មិនរក្សាទុកទេ)', true);
      b.disabled = true;
      try { await o.onWish(w); wb.insertAdjacentHTML('afterbegin', `<div class="wc"><div class="wn">✨ ${esc(w.name)}</div><div class="wt">${esc(w.text)}</div></div>`); wf.reset(); flash(wf, 'សូមអរគុណចំពោះពាក្យជូនពរ 💌'); }
      catch { flash(wf, 'ផ្ញើមិនបាន', true); }
      b.disabled = false;
    });
  }

  // ----- butterflies -----
  if (f.butterflies && !o.noFx) {
    const layer = $('.bk-bf'), bfs = [];
    const svg = (id, p) => `<svg viewBox="0 0 60 60"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset=".4" stop-color="${p[1]}"/><stop offset=".7" stop-color="${p[2]}"/><stop offset="1" stop-color="${p[3]}"/></linearGradient></defs><path d="M30 30C15 5 0 10 5 30 0 45 15 55 30 40Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><path d="M30 30C45 5 60 10 55 30 60 45 45 55 30 40Z" fill="url(#${id})" stroke="#111" stroke-width="1.5"/><circle cx="15" cy="25" r="2.5" fill="#fff"/><circle cx="45" cy="25" r="2.5" fill="#fff"/><ellipse cx="30" cy="32" rx="2" ry="10" fill="#1f1100"/><circle cx="30" cy="20" r="2.5" fill="#1f1100"/></svg>`;
    for (let i = 0; i < 2; i++) {
      const el = document.createElement('div'); el.className = 'bf'; layer.appendChild(el);
      const w = () => layer.clientWidth || 360, h = () => layer.clientHeight || 640;
      const b = { el, x: Math.random() * (w() - 60), y: Math.random() * (h() - 60), vx: (Math.random() - .5) * 1.5, vy: (Math.random() - .5) * 1.5, a: 0, busy: false, p: PAL[Math.floor(Math.random() * PAL.length)] };
      el.innerHTML = svg('g' + i, b.p); bfs.push(b);
      el.addEventListener('click', e => {
        e.stopPropagation(); if (b.busy) return; b.busy = true; popSfx();
        const cx = b.x + 25, cy = b.y + 25, t0 = performance.now();
        const spin = now => { const p = Math.min((now - t0) / 1200, 1); el.style.transform = `translate3d(${b.x}px,${b.y}px,0) rotate(${b.a + p * 1080}deg)`; if (p < 1) requestAnimationFrame(spin); else { el.style.opacity = 0; burst(cx, cy, b.p[1]); } };
        requestAnimationFrame(spin);
      });
      function burst(x, y, col) {
        for (let k = 0; k < 40; k++) {
          const t = k / 40 * Math.PI * 2, hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const p = document.createElement('div'); p.className = 'bfp'; p.style.cssText = `left:${x - 7}px;top:${y - 7}px;color:${col}`; p.textContent = '♥'; layer.appendChild(p);
          const a = p.animate([{ transform: 'translate(0,0) scale(1)', opacity: .8 }, { transform: `translate(${hx * 7}px,${hy * 7}px) scale(.4)`, opacity: 0 }], { duration: 1500, easing: 'ease-out' });
          a.onfinish = () => p.remove();
        }
        setTimeout(() => { b.x = Math.random() * (w() - 60); b.y = Math.random() * (h() - 60); b.p = PAL[Math.floor(Math.random() * PAL.length)]; el.innerHTML = svg('g' + i + Date.now(), b.p); el.style.transition = 'opacity 1.2s'; el.style.opacity = 1; setTimeout(() => { el.style.transition = ''; b.busy = false; }, 1200); }, 1300);
      }
    }
    let raf; const loop = () => {
      const W = layer.clientWidth || 360, H = layer.clientHeight || 640;
      bfs.forEach(b => { if (b.busy) return; b.vx = Math.max(-1.5, Math.min(1.5, b.vx + (Math.random() - .5) * .2)); b.vy = Math.max(-1.5, Math.min(1.5, b.vy + (Math.random() - .5) * .2)); b.x += b.vx; b.y += b.vy;
        if (b.x < -30) { b.x = -30; b.vx *= -1; } if (b.x > W - 20) { b.x = W - 20; b.vx *= -1; } if (b.y < -30) { b.y = -30; b.vy *= -1; } if (b.y > H - 20) { b.y = H - 20; b.vy *= -1; }
        b.a += ((Math.atan2(b.vy, b.vx) * 180 / Math.PI + 90) - b.a) * .1; b.el.style.transform = `translate3d(${b.x}px,${b.y}px,0) rotate(${b.a}deg)`; });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop); cleanups.push(() => cancelAnimationFrame(raf));
  }

  // ----- door + music -----
  const music = createMusic($('.yt-hide'), m.music, $('.mbtn'), cleanups);
  const door = $('.bk-door');
  if (door) {
    let opened = false;
    door.addEventListener('click', () => {
      if (opened) return; opened = true;
      if (!(A.doorSound && playUrl(A.doorSound))) doorSfx();
      door.classList.add('opened');
      setTimeout(() => music.start(), 700);
      petals(); setTimeout(() => typeNames(false), 1400);
      setTimeout(() => door.remove(), 3600);
    });
  } else { petals(); typeNames(true); if (!o.noMusic && m.music) { const mb = $('.mbtn'); mb.hidden = false; mb.textContent = '🔇'; mb.onclick = () => music.start(); } }

  root._destroy = () => { timers.forEach(t => { clearInterval(t); clearTimeout(t); }); cleanups.forEach(fn => fn()); };
  return { scroller: scroll, destroy: root._destroy };
}
