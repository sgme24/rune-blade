'use strict';
// ---------- 궁수 기술과 Lv10 진화 ----------
const range = () => near1(P.cls) ? 55 : P.cls === 3 ? 200 : 120;  // 자동 조준 거리. 궁수가 가장 멂
const beam = (x, y, a, L, w, d, c) => {  // 곧게 뻗는 빛줄기: 닿은 적을 앞에서부터 모두 꿰뚫음
  const X = x + Math.cos(a) * L, Y = y + Math.sin(a) * L; let n = 0;
  for (const e of En.filter(e => e.hp > 0 && segD(e.x, e.y, x, y, X, Y) < w + e.r).sort((p, q) => hyp(p.x - x, p.y - y) - hyp(q.x - x, q.y - y))) hit(e, d(n++), Math.cos(a) * 2, Math.sin(a) * 2);
  mathFx({x:X, y:Y, t:.4, c, dr:f => { const q = f.t / f.max, l = [[x, y, 8], [X, Y, 8]]; line2(l, c, w * 2.4 * q, q * .5); line2(l, c, w * q, q); line2(l, '#ffffff', w * .4 * q + .5, q); for (let i = 1; i < 6; i++) line2(arc2(x + (X - x) * i / 6, y + (Y - y) * i / 6, w * (2.2 - q * 1.4), 0, 6.283, 14).map(v => [...v, 8]), c, 1, q * .7); }});
};
const pin = (es, t) => { const at = es.filter(e => !e.boss).map(e => [e, e.x, e.y]); mathFx({x:P.x, y:P.y, t, c:'#80ff80', u:() => { for (const [e, x, y] of at) if (e.hp > 0) { e.x = x; e.y = y; e.cd = Math.max(e.cd, .1); } }, dr() {}}); };  // 제자리에 묶음 (보스는 안 묶임)
const boomAt = (c, t, x, y, r, m) => later(t, () => explode(x, y, r, c.d(m)));
const wood = (x, y, r, a, k) => Array.from({length:14}, (_, i) => { const u = i / 13, q = a + k * u * 2.2; return [x + Math.cos(q) * r * u, y + Math.sin(q) * r * u, 9 * Math.abs(Math.sin(u * 7 + a))]; });
const near2 = i => { const t = foes(P.x, P.y, 220).sort((a, b) => hyp(a.x - P.x, a.y - P.y) - hyp(b.x - P.x, b.y - P.y)); return t[i % (t.length || 1)]; };
const seek = (i, pick = near2) => { let q = 0, tg = null; return (s, dt) => {  // 유도탄: 갈수록 급하게 휘며 빨라짐
  if (!tg || tg.hp <= 0) tg = pick(i); if (!tg) return;
  q += dt; const h = Math.atan2(s.vy, s.vx), w = Math.atan2(tg.y - s.y, tg.x - s.x) - h, k = clamp(Math.atan2(Math.sin(w), Math.cos(w)), -dt * (3 + q * 14), dt * (3 + q * 14)), v = 170 + q * 120; s.vx = Math.cos(h + k) * v; s.vy = Math.sin(h + k) * v;
}; };
const ARCHER = {
  pierce(c, a = c.a) { sfx('crit'); pix('thrust', P.x, P.y - 8, {s:1, t:.4, rot:a, c:'#80ffd0'}); beam(P.x, P.y, a, 250, 6, n => c.d(2.4 * (1 + .15 * n)), '#80ffd0'); },
  homing(c) {  // 등 뒤로 흩어졌다가 저마다 다른 적을 쫓아 휘어짐
    for (let i = 0; i < 6; i++) later(i * .05, () => { sfx('shot'); shotAt(c.a + (i & 1 ? 1 : -1) * (1 + i * .22), 170, c.d(.8), {l:1.7, arrow:1, col:'#ffe066', on:e => { pix('firew', e.x, e.y - 8, {s:.3, t:.7, c:'#ffe066'}); if (c.evo) explode(e.x, e.y, 24, c.d(.5)); }, f:seek(i)}); });
  },
  hawk(c) {  // 매가 머리 위를 돌다가 1초마다 내리꽂힘
    st.focus = st.swift = 8 * c.t; pix('leaf', P.x, P.y, {s:.8, t:2.4, lp:1.6, at:P}); ringFx(P.x, P.y, 22, '#80ff80', .5);
    for (let k = 0; k < (c.evo ? 2 : 1); k++) mathFx({x:P.x, y:P.y, t:8 * c.t, n:.5 + k * .5, dive:0, c:'#c0ff90', u:(f, dt) => {
      const o = performance.now() / 500 + k * 3.14; let X = P.x + Math.cos(o) * 30, Y = P.y + Math.sin(o) * 20, h = 44;
      if ((f.n -= dt) <= 0) { f.n = 1; f.tg = foes(P.x, P.y, 170).sort((a, b) => hyp(a.x - f.x, a.y - f.y) - hyp(b.x - f.x, b.y - f.y))[0]; f.dive = f.tg ? .4 : 0; f.hit = 0; }
      if (f.dive > 0 && f.tg) { f.dive -= dt; X = f.tg.x; Y = f.tg.y; h = f.hit ? 40 : 8; if (!f.hit && f.dive < .2 && f.tg.hp > 0) { f.hit = 1; hit(f.tg, c.d(.9), 0, 0); FX.push({k:'slash', x:X, y:Y - 6, fx:.7, fy:.7, r:18, arc:.3, c:'#c0ff90', t:.15, max:.15}); } }
      const e = 1 - Math.exp(-dt * 14); f.dx = X - f.x; f.x += (X - f.x) * e; f.y += (Y - f.y) * e; f.h = (f.h ?? 44) + (h - (f.h ?? 44)) * e;
    }, dr:(f, now) => {
      const [X, Y, s] = S2(f.x, f.y, f.h ?? 44), w = Math.sin(now / 70 + k) * 6 * s, d = f.dx < 0 ? -1 : 1; glow(X, Y, 14 * s, '#c0ff90', .4);
      const tri = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([a, b]) => g.lineTo(X + a * d * s, Y + b)); g.fill(); };
      tri('#3a2414', [-4, -2], [0, -2], [-6, -8 - w]); tri('#5a3a20', [-8, 1], [6, -3], [8, 0], [4, 3]); tri('#8a5c30', [-3, 0], [3, 0], [-5, -9 - w], [-9, -7 - w]); tri('#f4ecd8', [4, -3], [8, -1], [5, 1]); tri('#ffc040', [8, -1], [11, 1], [8, 1]);
    }});
  },
  leap(c) {  // 뒤로 뛰며 있던 자리 앞에 폭발 화살을 꽂음
    const x = P.x + Math.cos(c.a) * 34, y = P.y + Math.sin(c.a) * 34, X = P.x, Y = P.y, dx = -Math.cos(c.a) * 2, dy = -Math.sin(c.a) * 2;
    for (let k = 0; k < 28 && free(P.x + dx, P.y + dy, 4) && !linkAt(P.x + dx, P.y + dy); k++) { P.x += dx; P.y += dy; } st.inv = Math.max(st.inv, .5); pix('leaf', X, Y + 4, {s:.6, t:.8, lp:.8}); FX.push({k:'trail', x:X, y:Y, x2:P.x, y2:P.y, t:.3, max:.3}, {k:'pillar', x, y, c:'#ffa040', drop:'arrow', t:.4, max:.4});
    later(.2, () => { pix('firew', x, y - 10, {s:.55, t:1, c:'#ffb050'}); explode(x, y, 42, c.d(3.4)); for (const e of foes(x, y, 42)) e.slow = 3; });
  },
  vines(c) {  // 땅에서 가시덩굴이 솟아 묶고 찌름
    const [x, y] = aimSpot(60, 150), R = 48; let n = 0; pin(foes(x, y, R), 3); sfx('boom'); for (let i = 0; i < 3; i++) pix('roots', x + Math.cos(i * 2.1 + .5) * 24, y + 4 + Math.sin(i * 2.1 + .5) * 20, {s:.9, t:3.2});
    mathFx({x, y, t:3.4, c:'#50d040', u:(f, dt) => { if ((n -= dt) <= 0 && f.t > .3) { n = .4; area(x, y, R, () => c.d(.7), 0, e => { e.slow = 1; }); } }, dr:f => {
      const a = Math.min(1, f.t * 2), q = Math.min(1, (f.max - f.t) * 4); g.save(); for (let i = 0; i < 9; i++) { const p = wood(x, y, R * q, i * .698, i & 1 ? 1 : -1).map(v => S2(...v)); for (const [col, w] of [['#12300c', 5], ['#3c9a2c', 3], ['#a0f060', 1]]) { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); p.forEach(v => g.lineTo(v[0], v[1])); g.stroke(); } g.fillStyle = '#e8ffc0'; for (const j of [4, 7, 10, 13]) g.fillRect(p[j][0] - 1, p[j][1] - 4, 2, 4); } g.restore();
    }});
  },
  sky(c) {  // 별을 이어 만든 큰 활이 빛의 화살 한 대를 쏨
    const {x, y} = P, T = 1.25, u = Math.cos(c.a), v = Math.sin(c.a); pix('column', x, y + 3, {s:.8, t:1.3, c:'#80ffc0'}); pix('stars', x + u * 60, y + v * 60 + 6, {s:1, t:1.7, c:'#a0ffc0'});
    for (let i = 0; i < 8; i++) later(.15 + i * .12, () => { const t = foes(P.x, P.y, 170); if (t.length) strike(t[i % t.length], c.d(1), '#a0ffb0', 'arrow'); });
    later(T, () => { st.flash = .35; st.shake = .7; freeze = .1; sfx('boom'); pix('thrust', x, y - 8, {s:2, t:.5, rot:c.a, c:'#80ffd0'}); pix('mana', x, y + 6, {s:.9, t:1, c:'#80ffc0'}); beam(x, y, c.a, 330, 26, () => c.d(12), '#80ffc0'); for (let i = 1; i < 5; i++) ringFx(x + u * i * 60, y + v * i * 60, 44, '#c0ffe0', .5); });
    mathFx({x, y, t:T, c:'#80ffc0', dr:(f, now) => {
      const p = 1 - f.t / f.max, a = Math.min(1, p * 4), at = (l, w, h = 14) => [x + u * l - v * w, y + v * l + u * w, h], bow = Array.from({length:13}, (_, i) => { const w = i / 6 - 1; return at(34 - 46 * w * w, w * 78); }), pull = -18 - 40 * p;
      line2(bow, '#40ffa0', 7, a * .5); line2(bow, '#ffffff', 2, a); line2([bow[0], at(pull, 0), bow[12]], '#c0ffe0', 1.5, a); line2([at(pull, 0), at(60, 0)], '#ffffff', 3 + p * 4, a); line2([at(48, -9), at(62, 0), at(48, 9)], '#ffffff', 3, a);
      for (const [i, q] of bow.entries()) if (i % 2 === 0) { const [X, Y, s] = S2(...q); star(X, Y, (5 + 2 * Math.sin(now / 90 + i)) * s, i, a); }
      for (let i = 0; i < 16; i++) { const r = 90 * (1 - (p * 1.6 + i * .13) % 1), o = i * 2.4; dot2(x + Math.cos(o) * r, y + Math.sin(o) * r, 5, '#a0ffd0', a); }
    }});
  },
};
// 직업마다 액티브 6개의 진화: [새 이름, 설명, 원래 기술에 이어서 나가는 추가 효과]
const EVO = [
  [
    ['천지 가르기', '두 배 멀리 두 번째 충격파', c => later(.22, () => { FX.push({k:'wave', x:P.x, y:P.y, fx:Math.cos(c.a), fy:Math.sin(c.a), n:8, t:.5, max:.5}); for (const e of foes(P.x, P.y, 105)) { const a = Math.atan2(e.y - P.y, e.x - P.x) - c.a; if (Math.cos(a) > .5) hit(e, c.d(1.6), Math.cos(c.a) * 3, Math.sin(c.a) * 3); } })],
    ['폭풍 회오리', '적을 빨아들인 뒤 크게 터뜨림', c => { mathFx({x:P.x, y:P.y, t:.75, G:3000, R:95, dir:1, c:'#ffb060', u:(f, dt) => { f.x = P.x; f.y = P.y; for (const e of foes(P.x, P.y, 95)) if (!e.boss) { const X = P.x - e.x, Y = P.y - e.y, r = hyp(X, Y) || 1; if (r > 18) moveE(e, X / r * 130 * dt, Y / r * 130 * dt); } }, dr:drawSwirl('#ffb060')}); later(.8, () => { FX.push({k:'slash', x:P.x, y:P.y - 3, fx:1, fy:0, r:62, c:wcol(), arc:-1, big:1, t:.3, max:.3}); explode(P.x, P.y, 55, c.d(2)); }); }],
    ['불굴의 요새', 'HP 25% 회복, 둘레의 적을 날려 버림', c => { const S = stat(); P.hp = Math.min(S.mhp, P.hp + S.mhp * .25); float(P.x, P.y - 20, `+${S.mhp * .25 | 0}`, '#80ff90', 12); ringFx(P.x, P.y, 75, '#ffe080', .6); area(P.x, P.y, 65, () => c.d(1.5), 4); }],
    ['유성 강타', '떨어진 자리 둘레에 운석 6개', c => { for (let i = 0; i < 6; i++) later(.1 + i * .07, () => meteor(P.x + Math.cos(i * 1.047) * 36, P.y + Math.sin(i * 1.047) * 36, 26, c.d(.9))); }],
    ['종말의 지진', '더 넓은 네 번째 지진, 잠시 묶음', c => { const {x, y} = P; later(.85, () => { st.flash = .15; for (const r of [115, 90, 60]) ringFx(x, y, r, '#ff5020', .7); for (let k = 0; k < 14; k++) FX.push({k:'wave', x:x + Math.cos(k * .449) * 70, y:y + Math.sin(k * .449) * 70, fx:Math.cos(k * .449), fy:Math.sin(k * .449), n:3, t:.5, max:.5}); sfx('boom'); area(x, y, 112, () => c.d(2.5), 1); pin(foes(x, y, 112), 1.5); }); }],
    ['신의 심판', '하늘을 덮는 마지막 큰 칼(7배)', c => later(1.75, () => { const {x, y} = P; st.flash = .5; st.shake = .9; for (let k = 0; k < 12; k++) FX.push({k:'pillar', x:x + Math.cos(k * .524) * 70, y:y + Math.sin(k * .524) * 70, c:'#ffe070', drop:'sword', t:.6, max:.6}); ringFx(x, y, 150, '#fff0a0', .8); explode(x, y, 125, c.d(7)); })],
  ],
  [
    ['쌍그림자 질주', '그림자가 같은 길을 되돌아가며 또 벰', c => { const X = P.x, Y = P.y; later(.25, () => { FX.push({k:'trail', x:X, y:Y, x2:c.x, y2:c.y, t:.4, max:.4}); for (const e of En.slice()) if (e.hp > 0 && segD(e.x, e.y, c.x, c.y, X, Y) < 16 + e.r) { cutFx(e, .75, '#ff80c0'); hit(e, c.d(1.9), 0, 0); } }); }],
    ['맹독 폭발', '중독된 적이 잠시 뒤 독으로 터짐', c => later(.9, () => { for (const e of foes(P.x, P.y, 190).filter(e => e.dot)) { pix('acid', e.x, e.y + 4, {s:.8, t:1.3}); ringFx(e.x, e.y, 34, '#a0ff50', .5); burst(e.x, e.y, '#b0f040', 14, 90); area(e.x, e.y, 28, () => c.d(1.6), 0); } })],
    ['암살자의 밤', '숨는 순간 그림자 다섯이 습격', c => { for (let i = 0; i < 5; i++) later(.1 + i * .1, () => { const t = foes(P.x, P.y, 140); if (!t.length) return; const e = t[i % t.length], a = i * 2.4; FX.push({k:'trail', x:e.x - Math.cos(a) * 28, y:e.y - 6 - Math.sin(a) * 28, x2:e.x + Math.cos(a) * 28, y2:e.y - 6 + Math.sin(a) * 28, up:6, t:.3, max:.3}); cutFx(e, .7); hit(e, c.d(1.3), 0, 0); }); }],
    ['백화난무', '마지막에 사방을 베는 일격(4배)', c => later(.62, () => { pix('cut', P.x, P.y - 8, {s:1.5, t:.6, c:'#ff80c0'}); pix('flurry', P.x, P.y - 8, {s:1.3, t:.7}); for (let i = 0; i < 6; i++) FX.push({k:'slash', x:P.x, y:P.y - 3, fx:Math.cos(i * 1.05), fy:Math.sin(i * 1.05), r:54, arc:.2, big:1, c:i & 1 ? '#ff80c0' : wcol(), t:.25, max:.25}); burst(P.x, P.y, '#ffa0d0', 24, 130); area(P.x, P.y, 60, () => c.d(4), 1); })],
    ['독안개', '터진 자리에 3초간 독안개', c => { const x = P.x + Math.cos(c.a) * 52, y = P.y + Math.sin(c.a) * 52; let n = .5; pix('acid', x, y + 6, {s:1, t:3.4}); mathFx({x, y, t:3.4, c:'#90e040', u:(f, dt) => { if ((n -= dt) <= 0) { n = .35; area(x, y, 52, () => c.d(.45), 0, e => { e.slow = 1; }); } }, dr:(f, now) => { for (let i = 0; i < 12; i++) dot2(x + Math.cos(i * 2.4 + now / 1500) * (12 + i * 3.4), y + Math.sin(i * 2.4 + now / 1500) * (12 + i * 3.4), 24, i & 1 ? '#70c030' : '#a060d0', Math.min(.5, f.t * .5)); }}); }],
    ['만월의 암살', '화면의 모든 적을 동시에 벰(6배)', c => { const {x, y} = P; mathFx({x, y, t:1.9, c:'#c0a0ff', dr:f => { const [X, Y, k] = S2(P.x, P.y, 95), a = Math.min(1, (f.max - f.t) * 2, f.t * 3); glow(X, Y, 60 * k, '#a080ff', a); g.globalAlpha = a; disc(g, Math.round(X), Math.round(Y), Math.round(20 * k), '#f4f0ff'); g.globalAlpha = 1; }}); later(1.45, () => { st.flash = .3; st.shake = .6; sfx('crit'); pix('dark', P.x, P.y + 4, {s:1.1, t:1.6}); for (const e of foes(P.x, P.y, 170)) { cutFx(e, 1); FX.push({k:'trail', x:e.x - 36, y:e.y - 30, x2:e.x + 36, y2:e.y + 18, up:6, t:.4, max:.4}); hit(e, c.d(6), 0, 0); } }); }],
  ],
  [
    ['세쌍둥이 운석', '작은 운석 두 개가 이어서 떨어짐', c => { for (const k of [-1, 1]) later(.2 + k * .06, () => meteor(c.x + Math.cos(c.a + k * .6) * 48, c.y + Math.sin(c.a + k * .6) * 48, 30, c.d(1.5))); }],
    ['빙결 폭발', '느려진 적마다 얼음이 터짐', c => later(.5, () => { for (const e of foes(P.x, P.y, 180).filter(e => e.slow > 0)) { pix('flake', e.x, e.y + 4, {s:.7, t:1}); for (let k = 0; k < 4; k++) FX.push({k:'pillar', x:e.x + Math.cos(k * 1.57) * 13, y:e.y + Math.sin(k * 1.57) * 13, c:'#c0ecff', t:.35, max:.35}); ringFx(e.x, e.y, 30, '#a0e8ff'); area(e.x, e.y, 24, () => c.d(1.4), 0); } })],
    ['거울 보호막', '깨지거나 끝날 때 크게 폭발(5배)', c => { for (const f of FX) if (f.mir) f.t = 0; mathFx({mir:1, x:P.x, y:P.y, t:12.5, c:'#60b0ff', u:f => { f.x = P.x; f.y = P.y; if (st.shield <= 0) { f.t = 0; st.flash = .2; sfx('boom'); pix('mana', P.x, P.y + 6, {s:1.2, t:1.1, c:'#80c8ff'}); for (const r of [90, 65, 40]) ringFx(P.x, P.y, r, '#80c0ff', .6); area(P.x, P.y, 85, () => c.d(5), 2); } }, dr:(f, now) => { for (let i = 0; i < 6; i++) { const q = i * 1.047 + now / 700; dot2(f.x + Math.cos(q) * 22, f.y + Math.sin(q) * 22, 7, '#a0d8ff', .8); } }}); }],
    ['뇌신의 사슬', '끝나면 보이는 적마다 벼락', c => later(.5, () => { st.flash = .15; for (const e of foes(P.x, P.y, 160)) { FX.push({k:'bolt', x:e.x + rnd(30) - 15, y:e.y - 110, x2:e.x, y2:e.y - 4, c:'#ffffa0', t:.35, max:.35}); pix('strike', e.x, e.y + 2, {s:.6, t:.9}); hit(e, c.d(2.2), 0, 0); } })],
    ['절대영도', '마지막에 모두 얼려 터뜨림(4배)', c => later(3.1, () => { st.flash = .2; const {x, y} = P; pix('flake', x, y + 40, {s:1.9, t:1.5}); for (let k = 0; k < 16; k++) FX.push({k:'pillar', x:x + Math.cos(k * 2.4) * (12 + k * 5), y:y + Math.sin(k * 2.4) * (12 + k * 5), c:'#c0ecff', t:.5, max:.5}); ringFx(x, y, 115, '#e0f8ff', .6); area(x, y, 100, () => c.d(4), 0); pin(foes(x, y, 100), 2); })],
    ['혜성 충돌', '마지막에 거대한 혜성(8배)', c => later(1.7, () => { const [x, y] = [P.x, P.y]; FX.push({k:'meteor', x, y, r:95, t:.6, max:.6}); for (let i = 0; i < 4; i++) FX.push({k:'meteor', x:x + rnd(50) - 25, y:y + rnd(40) - 20, r:40, t:.6, max:.6}); later(.6, () => { st.flash = .5; st.shake = .9; explode(x, y, 120, c.d(8)); pix('fpillar', x, y + 4, {s:1, t:1.8}); pix('mete', x, y + 6, {s:1.6, t:1.7}); ringFx(x, y, 160, '#ffb060', .8); }); })],
  ],
  [
    ['삼연 관통', '좌우로 두 줄기 더', c => { for (const k of [-1, 1]) later(.12, () => ARCHER.pierce({...c, d:m => c.d(m * .6)}, c.a + k * .17)); }],
    ['별똥 화살', '맞을 때마다 폭발', () => {}],
    ['쌍매', '매 두 마리가 함께 사냥', () => {}],
    ['연쇄 폭격', '앞으로 세 번 더 이어지는 폭발', c => { for (let i = 1; i < 4; i++) boomAt(c, .2 + i * .14, c.x + Math.cos(c.a) * (34 + i * 38), c.y + Math.sin(c.a) * (34 + i * 38), 36, 1.6); }],
    ['가시 정원', '덩굴이 질 때 가시가 터짐(4배)', c => { const f = FX.findLast(f => f.c === '#50d040'); later(3.2, () => { const {x, y} = f; for (let k = 0; k < 12; k++) FX.push({k:'wave', x, y, fx:Math.cos(k * .524), fy:Math.sin(k * .524), n:5, t:.4, max:.4}); ringFx(x, y, 78, '#a0ff60', .6); pix('mana', x, y + 6, {s:1.1, t:1.1, c:'#a0ff60'}); area(x, y, 72, () => c.d(4), 1); }); }],
    ['은하의 화살', '화살이 지난 길에 별이 쏟아짐', c => { for (let i = 0; i < 10; i++) later(1.4 + i * .07, () => { const l = 30 + i * 26, x = c.x + Math.cos(c.a) * l, y = c.y + Math.sin(c.a) * l; FX.push({k:'pillar', x, y, c:i & 1 ? '#ffe080' : '#80ffd0', t:.5, max:.5}); explode(x, y, 38, c.d(1.8)); if (i % 3 === 0) pix('firew', x, y - 20, {s:.6, t:1.1, c:'#ffe080'}); }); }],
  ],
  [
    ['쌍둥이 단위원', '반대로 도는 더 큰 원이 하나 더', c => EULER.spin({...c, R:92, w:-5})],
    ['무한급수', '파동이 한 번 더', c => later(.28, () => EULER.fourier(c))],
    ['폭발적 성장', '처음부터 절반 자란 채 시작', () => { st.expo += 5; ringFx(P.x, P.y, 50, '#c0fff0', .6); }],
    ['황금 나선', '거꾸로 감기는 나선이 겹침', c => later(.2, () => EULER.spiral({...c, dir:-1}))],
    ['특이점', '사라질 때 모은 것을 터뜨림(4배)', c => { const f = FX.findLast(f => f.G); later(3, () => { for (const r of [90, 60]) ringFx(f.x, f.y, r, '#40ffd0', .6); explode(f.x, f.y, 82, c.d(4)); pix('plasma', f.x, f.y - 6, {s:1.1, t:.9, c:'#40ffd0'}); }); }],
    ['세상의 항등식', '= 0 뒤로 두 번 더 지워짐', c => { for (const i of [1, 2]) later(1.35 + i * .35, () => { st.shake = .5; st.flash = .2; pix('plasma', P.x, P.y - 6, {s:1.7, t:.9, c:'#40ffd0'}); for (let k = 0; k < 4; k++) ringFx(P.x, P.y, 160 - k * 30, k & 1 ? '#ffffff' : '#40e8d0', .6); area(P.x, P.y, 150, () => c.d(3.5), .5); float(P.x, P.y - 44, '0', '#80ffe0', 28); }); }],
  ],
  [
    ['광전자 증폭', '빛알 다발이 한 번 더', c => later(.22, () => EINSTEIN.photo({...c, a:c.a + .06}))],
    ['확산', '적 한가운데서도 입자가 퍼짐', c => { const [x, y] = aimSpot(60, 130); for (let i = 0; i < 10; i++) { shotAt(i * .628, 45, c.d(.6), {x, y, pierce:1, l:1.5, col:'#ffe0a0', f:(s, dt) => { const q = Math.sqrt(1400 * dt); s.x += gauss() * q; s.y += gauss() * q; }}); } }],
    ['시간 정지', '2초간 주변이 멈춤 (보스 1초)', () => { const t = foes(P.x, P.y, 95); st.flash = .2; for (const r of [100, 70, 40]) ringFx(P.x, P.y, r, '#ffe0a0', .8); pin(t, 2); for (const e of t) if (e.boss) e.cast = Math.max(e.cast || 0, 1); }],
    ['연쇄 반응', '둘레에서 다섯 번 더 폭발', c => { const f = FX.findLast(f => f.k === 'math'); for (let i = 0; i < 5; i++) boomAt(c, .75 + i * .09, f.x + Math.cos(i * 1.257) * 34, f.y + Math.sin(i * 1.257) * 34, 34, 1.1); }],
    ['화이트홀', '닫힐 때 양쪽 입구가 터짐', c => { const {x, y} = P; for (const [X, Y] of [[c.x, c.y], [x, y]]) later(1.5, () => { ringFx(X, Y, 64, '#e0d0ff', .6); pix('mana', X, Y + 6, {s:.8, t:1, c:'#c0a0ff'}); explode(X, Y, 52, c.d(2.5)); }); }],
    ['블랙홀 병합', '더 넓은 중력파가 두 번 더', c => { const f = FX.findLast(f => 'M' in f); for (const i of [1, 2]) later(2.7 + i * .35, () => { st.flash = .25; st.shake = .7; sfx('boom'); pix('plasma', f.x, f.y - 6, {s:1.9, t:.9, c:i & 1 ? '#ffb060' : '#80c0ff'}); for (let k = 0; k < 4; k++) ringFx(f.x, f.y, 215 - k * 35, k & 1 ? '#ffffff' : '#ffa050', .7); area(f.x, f.y, 210, () => c.d(3.5), .5); }); }],
  ],
  [
    ['동력로 전개', '가슴에서 한 발 더, 로봇도 함께 쏨', c => { later(.18, () => ENGINEER.palm(c, .55)); const e = botFoe(); if (e) for (const b of st.bots) laser(b, e, c.d(.6), 5); }],
    ['드론 편대', '3대로 늘고, 멈출 때 자폭함', c => { addBot('drone', c, .32); for (const b of st.bots) if (b.k === 'drone') b.bomb = () => c.d(1.2); }],
    ['비행 모드', '1.6초 동안 날아올라 무적', () => { st.fly = 1.6; st.inv = Math.max(st.inv, 1.6); }],
    ['거대 로봇', '두 배로 커지고 더 세게 내려찍음', c => { const b = st.bots.findLast(b => b.k === 'guard'); if (b) { b.s = 1.9; b.d = (d => () => d() * 1.7)(b.d); ringFx(b.x, b.y, 50, '#ffb060', .5); pix('thunder', b.x, b.y + 4, {s:.6, t:.8, c:'#ffa040'}); } }],
    ['미사일 폭풍', '4발 더, 로봇도 두 발씩 쏨', c => { later(.4, () => ENGINEER.missiles(c, 4)); for (const b of st.bots) ENGINEER.missiles(c, 2, b.x, b.y - 10); }],
    ['합체! 거신병', '합체한 거대 로봇의 마무리(7배)', c => { let e = botFoe(); const [x, y] = aimSpot(50, 150), b = {k:'titan', T:0, t:9, x, y, fx:1}, p = {x, y};
      const dust = n => { for (let i = 0; i < n; i++) FX.push({k:'poof', x:b.x + Math.cos(i * 6.28 / n) * 34, y:b.y + Math.sin(i * 6.28 / n) * 14, t:.4, max:.4}); };
      later(2.85, () => { if (!botOk(e)) e = botFoe(); b.fx = (e ? e.x : x) < P.x ? -1 : 1; mathFx({x, y, t:2.4, bots:[b], c:'#ff9a30', u:(f, dt) => {
        b.T += dt; if (e && b.T < .63) { p.x = e.x; p.y = e.y + e.r * .6; } b.x = p.x - b.fx * 28; b.y = p.y; f.x = p.x; f.y = p.y;  // 주먹이 표적에 닿는 자리에 섬
      }, dr() {}}); });
      later(3.2, () => { sfx('crit'); st.flash = .15; pix('thunder', p.x, p.y + 4, {s:.9, t:.8, c:'#ffa040'}); });  // 합체
      later(3.6, () => { st.flash = .35; st.shake = .9; ringFx(p.x, p.y, 80, '#ffc070', .6); pix('slam', p.x, p.y + 4, {s:.85, t:1.3}); explode(p.x, p.y, 46, c.d(7)); });
      later(4.93, () => dust(6));
    }],
  ],
  [
    ['왕수', '산 웅덩이가 4초 동안 남아 녹임', c => { const [x, y] = aimSpot(60, 130); let n = .5; mathFx({x, y, t:4.3, c:'#a0f040', u:(f, dt) => { if (f.max - f.t > .3 && (n -= dt) <= 0) { n = .5; if (rnd(2)) pix('acid', x + rnd(30) - 15, y + rnd(16) - 4, {s:.4, t:1}); area(x, y, 36, () => c.d(.4), 0, e => dope(e, 'acid', c)); } }, dr:(f, now) => { if (f.max - f.t < .3) return; const a = Math.min(1, f.t * 2); for (let i = 0; i < 26; i++) { const r = 34 * Math.sqrt(hs(i, 1, 6)), q = i * 2.4; tile2(x + Math.cos(q) * r, y + Math.sin(q) * r, 13, i % 4 ? '#5cb820' : '#d0ff70', a * (.28 + .12 * Math.sin(now / 200 + i))); } }}); }],
    ['초강염기', '잠시 뒤 세 병을 더 던짐', c => later(.3, () => CHEM.base(c))],
    ['백금 촉매', '켜는 순간 둘레의 적이 모두 반응', c => { for (const e of foes(P.x, P.y, 110)) { e.el = null; e.rx = .6; REACT['acid-base'](e, c, 1); } }],
    ['테르밋', '남은 분말에 불이 붙어 폭발(3배)', c => { const x = P.x + Math.cos(c.a) * 46, y = P.y + Math.sin(c.a) * 46; later(.75, () => { pix('fpillar', x, y + 6, {s:.6, t:1.1}); explode(x, y, 48, c.d(3)); }); }],
    ['방탄 섬유', '끝날 때 사슬이 조여 터짐(4배)', c => { const [x, y] = aimSpot(60, 130); later(3.3, () => { pix('plasma', x, y - 6, {s:.9, t:.9, c:'#60ffd0'}); ringFx(x, y, 62, '#60ffd0', .5); area(x, y, 66, () => c.d(4), .4); }); }],
    ['초우라늄 원소', '무거운 원소가 붕괴해 한 번 더(8배)', c => { const [x, y] = aimSpot(60, 130); for (let i = 0; i < 4; i++) later(3 + i * .15, () => ringFx(x, y, 30 + i * 16, '#80ff60', .4)); later(3.7, () => { st.flash = .3; st.shake = .4; sfx('boom'); pix('dark', x, y + 20, {s:.8, t:1.4}); pix('plasma', x, y - 6, {s:1.6, t:1, c:'#80ff60'}); area(x, y, 115, () => c.d(8), .5); }); }],
  ],
  [
    ['무너지는 별', '마지막에 두 주먹을 함께 내려침(3배)', c => later(.95, () => { const x = P.x + Math.cos(c.a) * 34, y = P.y + Math.sin(c.a) * 34; for (const s of [-1, 1]) flyFist(x + s * 34, y - 14, x + s * 7, y, .16, 1.3, 74); later(.16, () => { st.shake = .25; pix('slam', x, y + 4, {s:.5, t:1}); explode(x, y, 44, c.d(3)); }); })],
    ['조석 파괴', '끌려온 자리에서 짓눌러 터뜨림(3배)', c => later(.55, () => { const x = P.x + Math.cos(c.a) * 26, y = P.y + Math.sin(c.a) * 26; ringFx(x, y, 56, '#ffb060', .5); pix('implode', x, y - 6, {s:.9, t:.5, c:'#ff7a30'}); area(x, y, 52, () => c.d(3), 0); })],
    ['개기일식', '켜는 순간 둘레를 태움(4배)', c => { st.flash = .2; for (const r of [100, 76, 52]) ringFx(P.x, P.y, r, '#ffb060', .7); for (let i = 0; i < 6; i++) pix('fpillar', P.x + Math.cos(i * 1.047) * 46, P.y + Math.sin(i * 1.047) * 46 + 5, {s:.5, t:.9}); area(P.x, P.y, 95, () => c.d(4), 1); }],
    ['쌍성 충돌', '엇갈린 방향에서 한 쌍이 더', c => later(.34, () => SUN.clap(c, 1.57, 2.8))],
    ['태양 폭풍', '바람이 그칠 때 크게 밀어냄(3배)', c => later(3.1, () => { st.shake = .3; pix('nova', P.x, P.y, {s:.9, t:.7, c:'#ff9c4a'}); for (const r of [98, 70]) ringFx(P.x, P.y, r, '#ffcf90', .6); area(P.x, P.y, 92, () => c.d(3), 3); })],
    ['별의 무덤', '무너진 자리가 한 번 더 폭발(8배)', c => { const [x, y] = aimSpot(50, 120); later(2.75, () => { burstStar(x, y, 122, '#ff5a20'); area(x, y, 122, () => c.d(8), .6); }); }],
  ],
];
const evoOf = i => i < 6 ? EVO[P.cls][i] : mySkills()[i].evo;  // [이름, 설명]. 전직 스킬은 기술 안에서 c.evo를 보고 달라짐
const evolved = i => isAct(i) && P.sk[i] >= SKMAX, skName = i => evolved(i) ? evoOf(i)[0] : mySkills()[i].n;
EVO.forEach((l, c) => l.forEach((e, i) => { e[1] = times(e[1], bal(i, c, true)); }));
