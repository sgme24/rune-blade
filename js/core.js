'use strict';
const g2 = document.getElementById('c').getContext('2d');
let g = g2;  // 3D 맵에서는 캐릭터를 그리는 동안만 pen3(world3d.js)로 바뀜
const TS = 16;
// 글자·창은 VW×VH 도트에 HS배, 게임 세계는 WW×WH 도트에 WS배로 그림. 둘 다 화면 실제 픽셀의 정수배라 도트가 또렷함
let VW = 330, VH = 220, HS = 1, WW = 240, WH = 160, WS = 1, TOUCH = 0;  // TOUCH: 1 세로, 2 가로
function fit() {  // PC는 창 전체, 폰 세로는 위 화면 + 아래 버튼, 폰 가로는 전체 화면 + 버튼 겹침
  const c = g.canvas; if (!c || typeof innerWidth !== 'number') return;
  const d = devicePixelRatio || 1, W = innerWidth, H = innerHeight; let w, h;
  TOUCH = !document.body.classList.contains('touch') ? 0 : H > W ? 1 : 2;
  if (TOUCH === 1) { w = Math.round(W * d); HS = Math.max(1, Math.floor(w / 250)); h = Math.round(clamp((H - W * .013 * 50) * d, HS * 190, w * 1.3)); }
  else if (TOUCH === 2) { w = Math.round(W * d); h = Math.round(H * d); HS = Math.max(1, Math.floor(h / 180)); }
  else { w = Math.round(W * d); h = Math.round(H * d); HS = Math.max(1, Math.floor(Math.min(w / 330, h / 210))); }
  WS = Math.max(1, Math.round(TOUCH ? HS * 1.35 : h / 165)); VW = Math.ceil(w / HS); VH = Math.ceil(h / HS); WW = Math.ceil(w / WS); WH = Math.ceil(h / WS);
  c.width = w; c.height = h; c.style.width = w / d + 'px'; c.style.height = h / d + 'px';
  g.imageSmoothingEnabled = false;  // 크기를 바꾸면 초기화되므로 매번 (도트가 뭉개지지 않게)
}
fit(); addEventListener('resize', fit);
const fullTgl = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); };
const rnd = n => Math.random() * n | 0, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;

// ---------- 효과음 (WebAudio 8비트 합성) ----------
let actx = null, freeze = 0;
const lastSfx = {};
function tone(f0, f1, dur, wave, vol, at = 0) {
  const t = actx.currentTime + at, o = actx.createOscillator(), v = actx.createGain();
  o.type = wave; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(v).connect(actx.destination); o.start(t); o.stop(t + dur);
}
function noise(dur, vol, freq) {
  const b = actx.createBuffer(1, actx.sampleRate * dur | 0, actx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = actx.createBufferSource(), f = actx.createBiquadFilter(), v = actx.createGain();
  s.buffer = b; f.frequency.value = freq; v.gain.value = vol;
  s.connect(f).connect(v).connect(actx.destination); s.start();
}
const SFX = {
  roll:() => { noise(.16, .12, 900); tone(320, 140, .14, 'triangle', .06); },
  parry: () => { tone(1200, 2400, .12, 'triangle', .14); tone(1800, 3200, .16, 'triangle', .08, .05); noise(.05, .12, 5000); },
  swing: () => noise(.06, .15, 3000),
  shot:  () => tone(900, 450, .06, 'triangle', .1),
  hit:   () => { const p = .9 + Math.random() * .25; tone(210 * p, 60, .09, 'triangle', .22); tone(420 * p, 120, .04, 'square', .05); noise(.045, .16, 2600); },
  crit:  () => { tone(260, 45, .16, 'triangle', .28); tone(900, 200, .09, 'square', .07); noise(.11, .24, 3600); },
  coin:  () => { const f = 1180 * 2 ** (coinN / 12); tone(f, f, .05, 'square', .04); tone(f * 1.5, f * 1.5, .13, 'triangle', .08, .04); },
  kill:  () => { tone(500, 1000, .07, 'square', .08); tone(1000, 1500, .07, 'square', .06, .06); },
  hurt:  () => tone(220, 55, .2, 'sawtooth', .13),
  skill: () => tone(200, 900, .25, 'sawtooth', .09),
  boom:  () => noise(.4, .35, 700),
  lvl:   () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .1, 'square', .08, i * .08)),
  item:  () => { tone(880, 880, .06, 'square', .07); tone(1320, 1320, .1, 'square', .07, .06); },
  sel:   () => tone(1000, 1000, .03, 'square', .05),
  boss:  () => { tone(110, 55, .7, 'sawtooth', .16); tone(165, 82, .7, 'square', .08, .25); },
};
function sfx(k) { if (ally) return;
  try {
    actx = actx || new AudioContext(); if (actx.state === 'suspended') actx.resume();
    const now = performance.now(); if (now - (lastSfx[k] || 0) < 35) return;  // 한 프레임 다중타격이 소리를 뭉개지 않게
    lastSfx[k] = now; SFX[k]();
  } catch (e) {}
}
