import { EVENTS, PALETTES, tpl } from './templates.js';
import { renderBook } from './book.js';
import { esc, khNum, khDate, parseISO, safeUrl, ytId, isDirectMedia, loadYT, makeICS, download } from './util.js';

export function themeOf(inv) {
  const t = tpl(inv.template), d = inv.design || {};
  const pal = d.palette && PALETTES.find(p => p.id === d.palette);
  const th = { ...t.theme, ...(pal ? pal.v : {}) };
  if (d.fh) th.fh = d.fh; if (d.fb) th.fb = d.fb;
  return th;
}
export function designOf(inv) {
  const clean = Object.fromEntries(Object.entries(inv.design || {}).filter(([, v]) => v));
  return { ...tpl(inv.template).defaults, ...clean };
}

const FX = { petals: ['🌸', '🌺', '🌷'], hearts: ['❤', '💗', '💕'], sparkles: ['✦', '✧', '✨'], confetti: ['■', '●', '▲'], lotus: ['🪷', '🌸'] };
const CONF = ['#e8b84a', '#d9566c', '#4aa3d9', '#6bbf7a', '#a077d6'];

export function renderInvite(root, inv, photos, o = {}) {
  root._destroy && root._destroy();
  root.classList.remove('bk'); root.innerHTML = '';
  if (tpl(inv.template).layout === 'book') return renderBook(root, inv, photos, o);
  const ev = EVENTS[inv.event] || EVENTS.wedding, c = inv.content || {}, m = inv.media || {};
  const f = { rsvp: true, wishes: true, countdown: true, ...(inv.features || {}) };
  const th = themeOf(inv), ds = designOf(inv);
  photos = (photos || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  const hero = photos[0]?.data;
  const timers = [], cleanups = [];
  root.classList.add('inv');
  root.dataset.frame = ds.frame; root.dataset.anim = ds.anim; root.dataset.ps = ds.pstyle;
  root.style.cssText = `--bg:${th.bg};--bg2:${th.bg2};--ink:${th.ink};--accent:${th.accent};--accent2:${th.accent2};--card:${th.card};--fh:'${th.fh}',serif;--fb:'${th.fb}',sans-serif`;
  const names = c.name2 && ev.n2 ? `${esc(c.name1)}<i class="amp">${esc(ev.joiner)}</i>${esc(c.name2)}` : esc(c.name1);
  const title = c.title || ev.title;
  const dp = parseISO(c.date);
  const guest = o.guest ? `<div class="guest">ជូនចំពោះ <b>${esc(o.guest)}</b></div>` : '';
  const mapUrl = safeUrl(c.mapUrl);
  const sched = (c.schedule || []).filter(s => s && (s.t || s.x));
  const fam = [[ev.f1, c.family1], [ev.f2, c.family2]].filter(x => x[1]);

  const photoHTML = p => `<figure class="ph"><img loading="lazy" src="${p.data}" alt=""></figure>`;
  const gallery = photos.length ? `
    <section class="sec"><h2 class="rv">ទិដ្ឋភាពអនុស្សាវរីយ៍</h2>
    ${ds.layout === 'grid'
      ? `<div class="grid">${photos.map(p => `<div class="rv">${photoHTML(p)}</div>`).join('')}</div>`
      : `<div class="car rv"><div class="track">${photos.map(p => `<div class="slide">${photoHTML(p)}</div>`).join('')}</div></div>`}
    </section>` : '';

  root.innerHTML = `
  <div class="scroller">
    <section class="hero ${hero ? '' : 'nophoto'}" ${hero ? `style="--hero:url('${hero}')"` : ''}>
      <div class="hero-in">
        <div class="h-title rv">${esc(title)}</div>
        <h1 class="h-names rv">${names}</h1>
        ${c.date ? `<div class="h-date rv">${khDate(c.date)}</div>` : ''}
        ${guest}
        <div class="hint">⌄</div>
      </div>
    </section>
    <section class="sec"><div class="card rv">
      <div class="orn">❖</div>
      <p class="msg">${esc(c.message || ev.msg).replace(/\n/g, '<br>')}</p>
      ${fam.length ? `<div class="fams">${fam.map(([l, t]) => `<div class="fam"><h4>${esc(l)}</h4><p>${esc(t).replace(/\n/g, '<br>')}</p></div>`).join('')}</div>` : ''}
    </div></section>
    ${dp ? `<section class="sec"><div class="card rv">
      <h2>កាលបរិច្ឆេទ</h2>
      <div class="bigdate"><span class="dd">${khNum(dp.d)}</span><span class="mm">${khDate(c.date).split(' ទី')[0].replace('ថ្ងៃ', '')}</span></div>
      <div class="dline">${khDate(c.date)}${c.time ? `<br>វេលាម៉ោង ${khNum(c.time)}` : ''}</div>
      ${f.countdown ? `<div class="cd"><div><b data-k="d">០</b><span>ថ្ងៃ</span></div><div><b data-k="h">០</b><span>ម៉ោង</span></div><div><b data-k="m">០</b><span>នាទី</span></div><div><b data-k="s">០</b><span>វិនាទី</span></div></div>` : ''}
    </div></section>` : ''}
    ${sched.length ? `<section class="sec"><div class="card rv"><h2>កម្មវិធី</h2><ul class="tl">${sched.map(s => `<li><b>${esc(khNum(s.t || ''))}</b><span>${esc(s.x || '')}</span></li>`).join('')}</ul></div></section>` : ''}
    ${(c.venue || c.address) ? `<section class="sec"><div class="card rv"><h2>ទីកន្លែង</h2>
      <div class="venue">${esc(c.venue)}</div><p class="addr">${esc(c.address).replace(/\n/g, '<br>')}</p>
      <div class="btns">${mapUrl ? `<a class="btn" target="_blank" rel="noopener" href="${esc(mapUrl)}">📍 មើលផែនទី</a>` : ''}${dp ? `<button class="btn ghost" data-act="ics">📅 ដាក់ក្នុងប្រតិទិន</button>` : ''}</div>
    </div></section>` : ''}
    ${gallery}
    ${f.rsvp ? `<section class="sec"><div class="card rv"><h2>ឆ្លើយតបការអញ្ជើញ</h2>
      <form class="frm" data-f="rsvp">
        <input name="name" placeholder="ឈ្មោះរបស់អ្នក" maxlength="80" required value="${esc(o.guest || '')}">
        <div class="seg"><label><input type="radio" name="att" value="1" checked><span>🎉 មកបាន</span></label><label><input type="radio" name="att" value="0"><span>🙏 មកមិនបាន</span></label></div>
        <input name="count" type="number" min="1" max="20" value="1" placeholder="ចំនួនអ្នកមក">
        <input name="note" placeholder="សារ (ជម្រើស)" maxlength="300">
        <button class="btn" type="submit">ផ្ញើការឆ្លើយតប</button><div class="ok" hidden></div>
      </form></div></section>` : ''}
    ${f.wishes ? `<section class="sec"><div class="card rv"><h2>សៀវភៅជូនពរ</h2>
      <form class="frm" data-f="wish"><input name="name" placeholder="ឈ្មោះរបស់អ្នក" maxlength="80" required value="${esc(o.guest || '')}">
      <textarea name="text" rows="3" placeholder="សរសេរពាក្យជូនពរ..." maxlength="300" required></textarea>
      <button class="btn" type="submit">ផ្ញើពាក្យជូនពរ 💌</button><div class="ok" hidden></div></form>
      <div class="wishes"></div></div></section>` : ''}
    <footer class="foot"><div class="orn">❖</div><p>${esc(c.footer || ev.footer)}</p>
      ${o.brand ? `<small>បង្កើតដោយ <a href="${esc(o.brandUrl || '/')}" target="_blank" rel="noopener">${esc(o.brand)}</a></small>` : ''}</footer>
  </div>
  <div class="fx"></div>
  <button class="mbtn" hidden title="តន្ត្រី">🎵</button>
  <div class="yt-hide"><div id="ytm-${Math.random().toString(36).slice(2, 7)}"></div></div>
  ${o.noGate ? '' : `<div class="gate">
    <div class="curtain l"></div><div class="curtain r"></div>
    <div class="gate-in"><div class="g-title">${esc(title)}</div><div class="g-names">${names}</div>${guest}
      <button class="open">✉ ចុចបើកធៀប</button></div>
    <div class="intro" hidden><div class="intro-box"></div><button class="skip">រំលង ⏭</button></div>
  </div>`}`;

  const scroller = root.querySelector('.scroller');
  const $ = s => root.querySelector(s);

  // ----- reveal -----
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root: scroller, threshold: .12 });
  root.querySelectorAll('.rv').forEach(el => io.observe(el));
  cleanups.push(() => io.disconnect());

  // ----- fx particles -----
  if (ds.fx && ds.fx !== 'none' && FX[ds.fx]) {
    const layer = $('.fx'), set = FX[ds.fx];
    for (let i = 0; i < 16; i++) {
      const s = document.createElement('span');
      s.textContent = set[i % set.length];
      s.style.cssText = `left:${Math.random() * 100}%;font-size:${12 + Math.random() * 16}px;animation-duration:${8 + Math.random() * 9}s;animation-delay:${-Math.random() * 14}s;` + (ds.fx === 'confetti' ? `color:${CONF[i % 5]}` : '');
      layer.appendChild(s);
    }
  }

  // ----- countdown -----
  if (f.countdown && dp) {
    const [hh, mm] = (c.time || '00:00').split(':').map(Number);
    const target = new Date(dp.y, dp.m - 1, dp.d, hh || 0, mm || 0).getTime();
    const set = (k, v) => { const el = root.querySelector(`[data-k="${k}"]`); if (el) el.textContent = khNum(v); };
    const tick = () => {
      let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      set('d', Math.floor(s / 86400)); set('h', Math.floor(s % 86400 / 3600)); set('m', Math.floor(s % 3600 / 60)); set('s', s % 60);
    };
    tick(); timers.push(setInterval(tick, 1000));
  }

  // ----- carousel -----
  const car = $('.car');
  if (car) {
    let i = 0; const n = photos.length;
    const go = () => { i = (i + 1) % n; car.scrollTo({ left: car.clientWidth * i, behavior: 'smooth' }); };
    timers.push(setInterval(go, 3600));
  }
  // ----- lightbox -----
  root.addEventListener('click', e => {
    const img = e.target.closest('.ph img'); if (!img) return;
    const lb = document.createElement('div'); lb.className = 'lb'; lb.innerHTML = `<img src="${img.src}" alt="">`;
    lb.onclick = () => lb.remove(); root.appendChild(lb);
  });

  // ----- ics -----
  root.querySelector('[data-act="ics"]')?.addEventListener('click', () => {
    download('invitation.ics', makeICS(`${c.name1 || ''} ${c.name2 ? '& ' + c.name2 : ''} - ${ev.label}`, c.date, c.time, `${c.venue || ''} ${c.address || ''}`), 'text/calendar');
  });

  // ----- forms -----
  const flash = (form, msg, bad) => { const ok = form.querySelector('.ok'); ok.hidden = false; ok.textContent = msg; ok.className = 'ok' + (bad ? ' bad' : ''); };
  const rsvpForm = root.querySelector('[data-f="rsvp"]');
  rsvpForm?.addEventListener('submit', async e => {
    e.preventDefault(); const fd = new FormData(rsvpForm), btn = rsvpForm.querySelector('button');
    if (!o.onRsvp) return flash(rsvpForm, 'នេះជាការមើលជាមុន (មិនរក្សាទុកទេ)', true);
    btn.disabled = true;
    try {
      await o.onRsvp({ name: fd.get('name').trim(), attending: fd.get('att') === '1', count: Math.max(1, Math.min(20, parseInt(fd.get('count')) || 1)), note: (fd.get('note') || '').trim() });
      flash(rsvpForm, 'សូមអរគុណ! យើងបានទទួលការឆ្លើយតបរបស់អ្នកហើយ 💐');
    } catch (err) { flash(rsvpForm, 'ផ្ញើមិនបាន សូមព្យាយាមម្តងទៀត', true); btn.disabled = false; }
  });
  const wishForm = root.querySelector('[data-f="wish"]'), wishBox = $('.wishes');
  const drawWishes = list => { wishBox.innerHTML = list.map(w => `<div class="wish"><b>${esc(w.name)}</b><p>${esc(w.text)}</p></div>`).join(''); };
  if (wishForm) {
    const sample = o.sampleWishes || [];
    if (o.loadWishes) o.loadWishes().then(drawWishes).catch(() => { }); else drawWishes(sample);
    wishForm.addEventListener('submit', async e => {
      e.preventDefault(); const fd = new FormData(wishForm), btn = wishForm.querySelector('button');
      const w = { name: fd.get('name').trim(), text: fd.get('text').trim() };
      if (!o.onWish) return flash(wishForm, 'នេះជាការមើលជាមុន (មិនរក្សាទុកទេ)', true);
      btn.disabled = true;
      try { await o.onWish(w); flash(wishForm, 'សូមអរគុណចំពោះពាក្យជូនពរ 💌'); wishBox.insertAdjacentHTML('afterbegin', `<div class="wish"><b>${esc(w.name)}</b><p>${esc(w.text)}</p></div>`); wishForm.reset(); }
      catch { flash(wishForm, 'ផ្ញើមិនបាន សូមព្យាយាមម្តងទៀត', true); }
      btn.disabled = false;
    });
  }

  // ----- music + intro video -----
  const musicUrl = safeUrl(m.music), introUrl = safeUrl(m.intro);
  let ytPlayer = null, audio = null, playing = false;
  const mbtn = $('.mbtn');
  const setMBtn = () => { mbtn.textContent = playing ? '🎵' : '🔇'; mbtn.classList.toggle('spin', playing); };
  async function startMusic() {
    if (!musicUrl || o.noMusic) return;
    mbtn.hidden = false;
    const id = ytId(musicUrl);
    if (id) {
      try {
        const YT = await loadYT();
        ytPlayer = new YT.Player(root.querySelector('.yt-hide div'), {
          videoId: id, width: 200, height: 200,
          playerVars: { autoplay: 1, loop: 1, playlist: id, controls: 0, playsinline: 1, rel: 0 },
          events: {
            onReady: e => { e.target.playVideo(); },
            onStateChange: e => { playing = e.data === 1; setMBtn(); if (e.data === 0) e.target.playVideo(); }
          }
        });
      } catch { /* ignore */ }
    } else if (isDirectMedia(musicUrl, 'mp3|m4a|ogg|wav|aac')) {
      audio = new Audio(musicUrl); audio.loop = true;
      audio.play().then(() => { playing = true; setMBtn(); }).catch(() => { playing = false; setMBtn(); });
    }
  }
  mbtn.addEventListener('click', () => {
    if (ytPlayer?.getPlayerState) { playing ? ytPlayer.pauseVideo() : ytPlayer.playVideo(); }
    else if (audio) { playing ? audio.pause() : audio.play(); playing = !playing; setMBtn(); }
  });
  cleanups.push(() => { try { ytPlayer?.destroy(); } catch { } audio?.pause(); });

  function playIntro() {
    return new Promise(done => {
      const box = $('.intro-box'), wrap = $('.intro'); let finished = false, yp = null;
      const end = () => { if (finished) return; finished = true; try { yp?.destroy(); } catch { } wrap.classList.add('out'); setTimeout(() => { wrap.hidden = true; box.innerHTML = ''; done(); }, 500); };
      wrap.hidden = false; $('.skip').onclick = end;
      const id = ytId(introUrl);
      if (id) {
        const holder = document.createElement('div'); box.appendChild(holder);
        loadYT().then(YT => {
          yp = new YT.Player(holder, { videoId: id, width: '100%', height: '100%', playerVars: { autoplay: 1, controls: 0, playsinline: 1, rel: 0, modestbranding: 1 },
            events: { onReady: e => e.target.playVideo(), onStateChange: e => { if (e.data === 0) end(); }, onError: end } });
        }).catch(end);
        timers.push(setTimeout(() => { if (!finished && !yp?.getPlayerState) end(); }, 9000));
      } else if (isDirectMedia(introUrl, 'mp4|webm|mov|m4v')) {
        const v = document.createElement('video'); v.src = introUrl; v.autoplay = true; v.playsInline = true; v.onended = end; v.onerror = end;
        box.appendChild(v); v.play().catch(end);
      } else end();
    });
  }

  // ----- gate -----
  const gate = $('.gate');
  if (gate) {
    scroller.style.overflow = 'hidden';
    $('.open').addEventListener('click', async () => {
      gate.querySelector('.gate-in').classList.add('fade');
      if (introUrl) await playIntro();
      gate.classList.add('opened'); scroller.style.overflow = ''; scroller.scrollTop = 0;
      startMusic();
      setTimeout(() => gate.remove(), 2200);
    });
  } else if (!o.noMusic && musicUrl) { mbtn.hidden = false; playing = false; setMBtn(); mbtn.onclick = startMusic; }

  root._destroy = () => { timers.forEach(t => { clearInterval(t); clearTimeout(t); }); cleanups.forEach(fn => fn()); };
  return { scroller, destroy: root._destroy };
}
