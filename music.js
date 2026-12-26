import { safeUrl, ytId, isDirectMedia, loadYT } from './util.js';

// តន្ត្រីផ្ទៃខាងក្រោយ (YouTube ឬ mp3) + ប៊ូតុង 🎵
export function createMusic(host, url, btn, cleanups) {
  url = safeUrl(url);
  let yt = null, audio = null, playing = false;
  const paint = () => { btn.textContent = playing ? '🎵' : '🔇'; btn.classList.toggle('spin', playing); };
  async function start() {
    if (!url) return; btn.hidden = false;
    const id = ytId(url);
    if (id) {
      try {
        const YT = await loadYT(); const holder = document.createElement('div'); host.appendChild(holder);
        yt = new YT.Player(holder, { videoId: id, width: 200, height: 200, playerVars: { autoplay: 1, loop: 1, playlist: id, controls: 0, playsinline: 1, rel: 0 },
          events: { onReady: e => e.target.playVideo(), onStateChange: e => { playing = e.data === 1; paint(); if (e.data === 0) e.target.playVideo(); } } });
      } catch { /* ignore */ }
    } else if (isDirectMedia(url, 'mp3|m4a|ogg|wav|aac')) {
      audio = new Audio(url); audio.loop = true;
      audio.play().then(() => { playing = true; paint(); }).catch(() => { playing = false; paint(); });
    }
  }
  btn.addEventListener('click', () => {
    if (yt?.getPlayerState) playing ? yt.pauseVideo() : yt.playVideo();
    else if (audio) { playing ? audio.pause() : audio.play(); playing = !playing; paint(); }
  });
  cleanups.push(() => { try { yt?.destroy(); } catch { } audio?.pause(); });
  return { start };
}

// សំឡេងសំយោគ (គ្មានឯកសារ) សម្រាប់ទ្វារបើក និង pop
let AC;
const ctx = () => AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
export function doorSfx() {
  try {
    const A = ctx(), t = A.currentTime;
    const o = A.createOscillator(), g = A.createGain(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(80, t); o.frequency.linearRampToValueAtTime(130, t + 1.2); o.frequency.linearRampToValueAtTime(70, t + 2.4);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .25); g.gain.linearRampToValueAtTime(0, t + 2.6);
    o.connect(g).connect(A.destination); o.start(t); o.stop(t + 2.7);
    [784, 1175, 1568].forEach((f, i) => { const o2 = A.createOscillator(), g2 = A.createGain(), s = t + 1.6 + i * .18; o2.type = 'sine'; o2.frequency.value = f;
      g2.gain.setValueAtTime(0, s); g2.gain.linearRampToValueAtTime(.12, s + .04); g2.gain.exponentialRampToValueAtTime(.001, s + 1.6); o2.connect(g2).connect(A.destination); o2.start(s); o2.stop(s + 1.7); });
  } catch { /* ignore */ }
}
export function popSfx() {
  try {
    const A = ctx(), t = A.currentTime, o = A.createOscillator(), g = A.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(720, t); o.frequency.exponentialRampToValueAtTime(160, t + .14);
    g.gain.setValueAtTime(.2, t); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(g).connect(A.destination); o.start(t); o.stop(t + .18);
  } catch { /* ignore */ }
}
export function playUrl(url) { url = safeUrl(url); if (!url) return false; try { new Audio(url).play().catch(() => { }); return true; } catch { return false; } }
