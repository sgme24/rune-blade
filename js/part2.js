'use strict';
// ---------- 2부: 새 대륙 아스테라 ----------
// 마왕성 동쪽 문 너머. 세 테마(천공섬 → 산호 심해 → 별의 묘지)와 별을 삼킨 자리. 맵은 maps.js의 LAY 모양대로 (buildTheme·linkTheme)
const foe2 = (n, c, i, h, a, sp, o) => ({n, c, hp:Math.round((108 + i * 14) * h), atk:Math.round((112 + i * 30) * a), xp:20 + i * 8, sp, ...o});  // 레벨 배율(mkMon) 전의 값
Object.assign(MON, {
  griff: foe2('구름 그리핀', '#d8c090', 0, 1, 1, 34), shrike:foe2('번개깃 까치', '#90a8d0', 0, .75, .9, 42, {fly:1}), angel:foe2('타락한 천공병', '#f0e8e0', 0, 1.5, 1.2, 26, {fly:1}),
  jelly: foe2('등불 해파리', '#40d8e0', 1, .8, .95, 22, {fly:1}), shark:foe2('칼지느러미 상어', '#7088a0', 1, 1, 1.1, 44, {fly:1}), mer:foe2('산호 근위병', '#60b0c0', 1, 1.5, 1.2, 28),
  nebula:foe2('성운 덩어리', '#8080d0', 2, 1.1, 1, 22), wstar:foe2('추락한 별', '#e040c0', 2, .8, 1.1, 40, {fly:1}), shade:foe2('별 잃은 망령', '#4060ff', 2, 1.4, 1.2, 32),
  cdog:  foe2('태엽 사냥개', '#d8a048', 3, .95, 1.3, 44), cdoll:foe2('무쇠 인형', '#8898a8', 3, 1.5, 1.55, 24), cblade:foe2('초침 검사', '#50c0b0', 3, 1.3, 1.45, 34),
  n0: V('golem',  {n:'황금비늘 드레이크', c:'#f0a040', sp:36, bs:1.15, scol:'#ffe070', pats:['charge', 'gust', 'breath', 'jump']}),
  n1: V('golem',  {n:'산호 갑주룡', c:'#40a0a0', sp:30, bs:1.2, scol:'#60f0e0', pats:['bubble', 'quake', 'charge', 'tide']}),
  n2: V('golem',  {n:'별뿔 투사', c:'#8070e0', sp:36, bs:1.6, scol:'#fff0b0', aura:'#4838a0', pats:['charge', 'stars', 'quake', 'charge', 'lance']}),
  n3: V('golem',  {n:'초침 집행관', c:'#50b0a0', sp:34, bs:1.5, scol:'#a0ffe8', aura:'#206860', pats:['charge', 'echo', 'lance', 'charge', 'quake']}),
  aurel: V('golem', {n:'천공룡 아우렐', c:'#f0c860', sp:30, minion:'shrike', mL:57, scol:'#fff0a0', aura:'#c09030', rage:'하늘에서 떨어져라!', pats:['beams', 'gust', 'charge', 'breath', 'beams', 'summon']}),
  kraken:V('golem', {n:'심해의 왕 크라켄', c:'#40c0b0', sp:20, minion:'jelly', mL:65, scol:'#60ffe0', aura:'#107080', rage:'바다가 너를 삼킨다', pats:['tide', 'tents', 'bubble', 'whirl', 'tide', 'summon']}),
  nebdr: V('golem', {n:'성운룡 노바', c:'#8060f0', sp:30, scol:'#e0a0ff', aura:'#5030c0', rage:'별이 되어 흩어져라', pats:['stars', 'breath', 'orbit', 'charge', 'nova', 'stars']}),
  count: V('golem', {n:'별 세는 기계 셈틀', c:'#e0b050', sp:22, minion:'cdog', mL:87, scol:'#ffe0a0', aura:'#a06820', rage:'셈이... 맞지... 않는다...', pats:['dial', 'gears', 'echo', 'beams', 'dial', 'summon']}),
  void:  V('eye',   {n:'별을 삼킨 자', c:'#a088ff', fly:0, scale:3, sp:26, final:1, next:'삼켜졌던 별들이 하늘로 돌아간다', scol:'#ffd0ff', aura:'#6030c0', rage:'궤도가... 무너진다!',
    forms:[['orbit', 'stars', 'lance', 'gaps'], ['beams', 'orbit', 'bubble', 'nova', 'gaze'], ['nova', 'tide', 'stars', 'tents', 'orbit', 'quake']], fn:['', '제2막: 네 개의 팔', '최종막: 풀려난 궤도'], pats:['orbit', 'stars', 'lance', 'gaps']}),
});
// 테마 한 줄 = 테마 하나. L 레벨 구간, mb·bb = 중간보스·보스 [체력(천), 공격력, 체력 1당 경험치(없으면 16)]. 별의 묘지 다음은 void, 그 뒤로 붙이는 테마는 void에서 이어짐
const THEMES2 = [
  {id:'sky',  name:'천공섬',     L:[51, 58], mob:['griff', 'shrike', 'angel'], sub:['구름 다리', '바람의 갈림길', '천공병 주둔지'], more:{_3:'부러진 날개섬'}, mn:'드레이크의 둥지', bn:'천공룡의 옥좌', boss:'aurel', mb:[130, 225], bb:[215, 270]},
  {id:'sea',  name:'산호 심해',  L:[59, 66], mob:['jelly', 'shark', 'mer'],    sub:['산호 회랑', '해류 갈림길', '근위병 초소'],     more:{_3:'가라앉는 계단'}, mn:'갑주룡의 해구',   bn:'크라켄의 심연',  boss:'kraken', mb:[190, 260], bb:[290, 305]},
  {id:'star', name:'별의 묘지',  L:[67, 74], mob:['nebula', 'wstar', 'shade'], sub:['꺼진 별길', '성좌 갈림길', '망령의 관측소'],   more:{_3:'여왕별 자리', _4:'이름 없는 자리'}, mn:'별무리 투기장',   bn:'성운룡의 알집',  boss:'nebdr', mb:[360, 360], bb:[570, 415]},
  {id:'clock', name:'태엽 도시', L:[82, 89], mob:['cdog', 'cdoll', 'cblade'], sub:['오늘의 거리', '시계판 광장', '톱니 창고'],     more:{_3:'어제의 거리'}, mn:'집행관의 종탑', bn:'셈의 방',        boss:'count', mb:[740, 480, 7], bb:[1250, 510, 7]},
];
const bstat = (k, [hp, atk, x = 16]) => Object.assign(MON[k], {hp:hp * 1000, atk, xp:Math.round(hp * x)}), ROAD2 = [...THEMES2.slice(0, 3).map(t => t.id), 'void', ...THEMES2.slice(3).map(t => t.id)];
THEMES2.forEach((t, i) => { t.mid = 'n' + i; bstat(t.mid, t.mb); bstat(t.boss, t.bb); buildTheme(t, 9 + i); }); bstat('void', [920, 440]);
MAPS.void = {...arena('star', '별을 삼킨 자리', 7777, 46, 34, 14, 'void', 'n'), tier:11};
for (const t of THEMES2) { const n = ROAD2[ROAD2.indexOf(t.id) + 1]; if (n) linkTheme(t, n); else join(t.id + '_m', MAPS[t.id + '_m'].ey, t.id + '_b', MAPS[t.id + '_b'].ey, t.mid); }
join('castle', MAPS.castle.ey, 'sky', MAPS.sky.ey, 'demon');
if (ROAD2[4]) join('void', MAPS.void.ey, ROAD2[4], MAPS[ROAD2[4]].ey, 'void');
{ const m = MAPS[ROAD2[4] ? ROAD2.at(-1) + '_b' : 'void']; m.links.push({x:m.m[0].length - 1, y:m.ey, to:'village', tx:15, ty:13, gate:m.boss.k}); }  // 마지막 보스 방에서는 마을로
sealMap(MAPS.castle); for (const k in MAPS) if (!MAPS[k].w) sealMap(MAPS[k]);
THEMES2.forEach(campNpc);

for (const [a, b] of [['m_cdog', 'm_swolf'], ['m_cdoll', 'm_knight'], ['m_cblade', 'm_skel'], ['b_n3', 'b_lich'], ['b_count', 'b_gazer']]) AT[a] = AT[b];  // 3D로만 만든 적. 2D로 돌아갈 때는 비슷한 그림을 씀

// ---------- 새 보스 기술 ----------
function morph(e, f) {  // 체력이 줄면 다음 모습으로 변신하며 기술이 바뀜
  e.form = f; e.pats = e.forms[f]; e.pi = 0; e.jt = e.dash = e.open = 0; e.cast = 1.6; e.sc = .5; Sh = Sh.filter(s => s.mine);
  st.banner = {s:e.fn[f], t:2.4}; st.flash = .3; sfx('boss');
  for (const r of [120, 80, 45]) FX.push({k:'ring', x:e.x, y:e.y, r, c:e.scol, t:.7, max:.7});
}
const push2 = (x, y) => { if (st.roll > 0 || linkAt(P.x + x, P.y + y)) return; if (free(P.x + x, P.y, 4)) P.x += x; if (free(P.x, P.y + y, 4)) P.y += y; };
Object.assign(PAT, {
  beams: (e, R) => { const X = P.x, Y = P.y, d = Math.random() < .5 ? 1 : -1;  // 하늘에서 내리는 빛기둥 줄: 차례로 떨어지는 사이로 피함
    for (let i = -3; i <= 3; i++) gazeBeam(e, Math.PI / 2, .8 + (i * d + 3) * .13, .25, 0, 340, {x:X + i * 42, y:Y - 170});
    if (R) later(1.5, () => { if (e.hp > 0) { const q = P.y, p = P.x; for (let i = -2; i <= 2; i++) gazeBeam(e, 0, .8 + (i + 2) * .13, .25, 0, 420, {x:p - 210, y:q + i * 42}); } });
  },
  gust: (e, R) => { const a = Math.atan2(P.y - e.y, P.x - e.x), c = Math.cos(a), s = Math.sin(a), v = R ? 62 : 46; let n = 0; e.cast = .6;  // 돌풍: 밀려나는 동안 깃털이 바람을 타고 날아옴
    mathFx({x:e.x, y:e.y, t:3, c:'#fff0c0', u:(f, dt) => { if (e.hp <= 0) return f.t = 0; if (f.max - f.t < .6) return; push2(c * v * dt, s * v * dt);
      if ((n -= dt) <= 0) { n = R ? .16 : .24; const o = Math.random() * 180 - 90; Sh.push({x:P.x - c * 120 - s * o, y:P.y - s * 120 + c * o, vx:c * 150, vy:s * 150, d:Math.round(e.atk * .5), l:1.8, big:1, col:e.scol}); } },
      dr:(f, now) => { for (let i = 0; i < 9; i++) { const o = (i - 4) * 24, q = (now / 3 + i * 97) % 260 - 130, x = P.x + c * q - s * o, y = P.y + s * q + c * o; line2([[x, y], [x + c * 34, y + s * 34]], '#ffffff', 2, .4 * Math.min(1, f.t)); } }});
  },
  tide: (e, R) => { for (let i = 0; i < (R ? 3 : 2); i++) later(i * 1.5, () => {  // 해일: 한쪽에서 밀려오는 물벽, 밝은 틈이나 구르기로 통과
    if (e.hp <= 0) return; const d = i % 2 ? -1 : 1, X = P.x - d * 170, gy = P.y + (Math.random() * 90 - 45), at = f => X + d * Math.max(0, f.max - f.t - .7) * 125, H = 24;
    mathFx({x:X, y:P.y, t:3.6, c:'#40d0ff', u:f => { if (e.hp <= 0) return f.t = 0; if (f.max - f.t > .7 && Math.abs(P.x - at(f)) < 8 && Math.abs(P.y - gy) > H) zap(e.atk); },
      dr:(f, now) => { const x = at(f), a = Math.min(1, f.t * 3) * (f.max - f.t > .7 ? 1 : .4), wv = (y0, y1) => Array.from({length:12}, (_, k) => { const y = y0 + (y1 - y0) * k / 11; return [x + Math.sin(y * .09 + now / 120) * 4, y, 4]; });
        for (const [p, q] of [[gy - 230, gy - H], [gy + H, gy + 230]]) { const l = wv(p, q); line2(l, '#1880e0', 18, a * .7); line2(l, '#a0f0ff', 5, a); } for (const y of [gy - H, gy + H]) dot2(x, y, 9, '#ffffff', a); }});
  }); },
  bubble: (e, R) => { const n = R ? 6 : 4, o = Math.random() * 6.283; for (let i = 0; i < n; i++) mathFx({x:e.x + Math.cos(o + i * 6.283 / n) * 30, y:e.y + Math.sin(o + i * 6.283 / n) * 30, t:4 + i * .25, c:'#80f0ff',  // 천천히 쫓아오다 터지는 방울
    u:(f, dt) => { if (e.hp <= 0) return f.t = 0; const x = P.x - f.x, y = P.y - f.y, d = hyp(x, y) || 1, v = 30 + i * 5; f.x += x / d * v * dt; f.y += y / d * v * dt; if (d < 12 && st.inv <= 0) { f.t = 0; ringFx(f.x, f.y, 18, '#a0f8ff'); zap(e.atk * .8); } },
    dr:(f, now) => { const r = 11 + Math.sin(now / 150 + i), a = Math.min(1, f.t * 2); line2(arc2(f.x, f.y, r, 0, 6.283, 18), '#80f0ff', 3, a); dot2(f.x, f.y, 13, '#40b0ff', a * .5); dot2(f.x - 4, f.y - 4, 4, '#ffffff', a); }}); },
  // 태엽 도시
  dial: (e, R) => { const {x, y} = e, L = 210, o = Math.random() < .5 ? 0 : 1; for (let k = 0; k < (R ? 3 : 2); k++) later(k * .95, () => {  // 똑딱: 시계판 열두 칸 중 여섯 칸씩 번갈아 내려침. 한 칸 옆으로 옮기면 안전
    if (e.hp <= 0) return; const s = (o + k) % 2, W = k ? .95 : 1.15, on = (X, Y) => hyp(X - x, Y - y) < L && ((Math.atan2(Y - y, X - x) + 6.2832) / .5236 | 0) % 2 === s; sfx('swing');
    mathFx({x, y, t:W + .25, c:'#ffd070', u:f => { if (e.hp <= 0) return f.t = 0; if (f.t < .25 && !f.go) { f.go = 1; sfx('boom'); foeHit(on, e.atk); } },
      dr:f => { const p = Math.min(1, (f.max - f.t) / W), hot = f.t < .25, c = hot ? '#fff0b0' : '#ff4040', a = hot ? f.t * 4 : .35 + p * .5; for (let i = s; i < 12; i += 2) { const a0 = i * .5236 + .02, a1 = a0 + .48, Z = []; for (let r = 22, z = 0; r < L; r += 21, z ^= 1) Z.push(...arc2(x, y, r, z ? a1 : a0, z ? a0 : a1, 4)); line2(Z, hot ? '#ffd060' : '#ff3030', 19, hot ? a * .5 : .1 + p * .16); for (const q of [a0, a1]) line2([[x + Math.cos(q) * 14, y + Math.sin(q) * 14], [x + Math.cos(q) * L, y + Math.sin(q) * L]], c, 3, a); for (const r of hot ? [50, 90, 130, 170, L] : [L, 20 + (L - 20) * p]) line2(arc2(x, y, r, a0, a1, 8), c, hot ? 8 : 4, a); } }}); }); },
  echo: (e, R) => { for (const D of R ? [1, 1.9] : [1.2]) { const H = []; mathFx({x:P.x, y:P.y, t:5 + D, c:'#80ffe0', u:(f, dt) => {  // 어제의 나: 방금 지나온 길을 그대로 뒤따라 옴. 멈추거나 되돌아가면 부딪힘
    if (e.hp <= 0) return f.t = 0; const t = f.max - f.t; H.push([t, P.x, P.y]); while (H.length > 1 && H[1][0] <= t - D) H.shift(); if (t < D) return; f.x = H[0][1]; f.y = H[0][2]; if (hyp(P.x - f.x, P.y - f.y) < 11) { if (st.inv <= 0) ringFx(f.x, f.y, 18, '#80ffe0'); zap(e.atk * .65); } },
    dr:(f, now) => { const on = f.max - f.t >= D, a = Math.min(1, f.t * 2); line2(H.filter((_, i) => i % 3 === 0).map(q => [q[1], q[2]]).concat([[P.x, P.y]]), '#30c0a8', 4, a * .5); if (!on) return line2(arc2(f.x, f.y, 14, 0, 6.283 * (f.max - f.t) / D, 18), '#80ffe0', 4, a); line2(arc2(f.x, f.y, 11, 0, 6.283, 18), '#80ffe0', 4, a); for (const [q, r] of [[now / 200, 9], [now / 1400, 6]]) line2([[f.x, f.y], [f.x + Math.cos(q) * r, f.y + Math.sin(q) * r]], '#ffffff', 3, a); dot2(f.x, f.y, 14, '#20a890', a * .6); }}); } },
  gears: (e, R) => { e.cast = .8; for (let i = 0; i < (R ? 5 : 3); i++) later(i * .55, () => {  // 톱니 굴리기: 붉은 길을 따라 큰 톱니바퀴가 굴러옴
    if (e.hp <= 0) return; const v = i % 2, d = Math.random() < .5 ? 1 : -1, X = v ? P.x : P.x - d * 190, Y = v ? P.y - d * 170 : P.y, cx = v ? 0 : d, cy = v ? d : 0, W = .9, S = 250, at = f => Math.max(0, f.max - f.t - W) * S;
    mathFx({x:X, y:Y, t:W + 1.6, c:'#e0a850', u:f => { if (e.hp <= 0) return f.t = 0; const q = at(f); if (q > 0 && hyp(P.x - X - cx * q, P.y - Y - cy * q) < 18) zap(e.atk); },
      dr:f => { const q = at(f), a = Math.min(1, f.t * 4), x = X + cx * q, y = Y + cy * q; for (const o of [-14, 14]) line2([[X - cy * o + cx * q, Y + cx * o + cy * q], [X - cy * o + cx * 400, Y + cx * o + cy * 400]], '#ff4040', 3, a * .7); if (!q) return; const w = q / 15 * d; line2(Array.from({length:41}, (_, k) => { const u = k * 6.2832 / 40 + w, r = k % 4 < 2 ? 19 : 14; return [x + Math.cos(u) * r, y + Math.sin(u) * r, 6]; }), '#ffc860', 6, a); line2(arc2(x, y, 6, 0, 6.283, 12).map(p => [...p, 6]), '#fff0c0', 5, a); dot2(x, y, 20, '#d08830', a * .6); }}); }); },
  whirl: (e, R) => { e.cast = 1; for (let i = 0; i < (R ? 2 : 1); i++) later(i * 2.2, () => vortex(e, P.x + (i ? -50 : 50), P.y + (i ? 20 : -20), i ? -1 : 1)); },
  stars: (e, R) => { const draw = () => { if (e.hp <= 0) return; const {x, y} = P, o = Math.random() * 6.283, at = k => ({x:x + Math.cos(o + k * 1.2566) * 82, y:y + Math.sin(o + k * 1.2566) * 82});  // 별자리: 다섯 점이 오각별로 이어짐, 한가운데와 바깥이 안전
    for (let k = 0; k < 5; k++) { const p = at(k), q = at(k + 2); FX.push({k:'ring', x:p.x, y:p.y, r:10, c:'#fff0b0', t:1, max:1}); gazeBeam(e, Math.atan2(q.y - p.y, q.x - p.x), 1, .35, 0, hyp(q.x - p.x, q.y - p.y), p); } };
    draw(); if (R) later(1.2, draw); },
  orbit: (e, R) => { const n = R ? 5 : 3, o = Math.random() * 6.283, d = Math.random() < .5 ? 1 : -1; eq(e, 'z = R·e^iωt + r·e^3iωt');  // 주전원 궤도를 도는 별들
    for (let i = 0; i < n; i++) { const at = u => { const w = o + i * 6.283 / n + d * u * 1.1, r = 24 + (1 - Math.cos(u * 1.7)) * 32, v = w * 3 + u * .8; return [e.x + Math.cos(w) * r + Math.cos(v) * 24, e.y + Math.sin(w) * r + Math.sin(v) * 24]; };  // 안팎으로 드나들어 붙어 있어도 멀리 있어도 피해야 함
      mathFx({x:e.x, y:e.y, t:5.5, c:'#ffd0ff', u:f => { if (e.hp <= 0) return f.t = 0; const u = f.max - f.t, [x, y] = at(u); if (u > .8 && hyp(P.x - x, P.y - y) < 11) zap(e.atk * .8); },
        dr:f => { const u = f.max - f.t, a = Math.min(1, f.t * 2) * Math.min(1, u * 1.2); line2(Array.from({length:12}, (_, k) => at(Math.max(0, u - k * .05))), '#b080ff', 3, a * .5); const [x, y] = at(u); dot2(x, y, 15, i % 2 ? '#ff80d0' : '#80a0ff', a); dot2(x, y, 6, '#ffffff', a); }}); } },
  nova: (e, R) => { e.cast = 2.4; const T = 2.1, safe = []; for (let k = 0; k < 60 && safe.length < (R ? 1 : 2); k++) { const a = Math.random() * 6.283, r = 40 + Math.random() * 45, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; if (free(x, y, 6)) safe.push([x, y]); }
    if (!safe.length) safe.push([P.x, P.y]); msg('별빛 원 안으로 피해라!'); sfx('boss');  // 초신성: 별빛 원 안만 안전
    mathFx({x:e.x, y:e.y, t:T + .4, c:'#ffc0ff', u:f => { if (e.hp <= 0) return f.t = 0; if (f.t < .4 && !f.go) { f.go = 1; st.flash = .25; sfx('boom'); if (!safe.some(([x, y]) => hyp(P.x - x, P.y - y) < 26)) zap(e.atk * 1.4); } },
      dr:(f, now) => { const p = Math.min(1, (f.max - f.t) / T), a = Math.min(1, f.t * 3); line2(arc2(e.x, e.y, 8 + p * 200, 0, 6.283), '#ff4080', 3 + p * 5, a * .7); dot2(e.x, e.y, 30 + p * 60, '#ff60d0', p * .6);
        for (const [x, y] of safe) { line2(arc2(x, y, 26, 0, 6.283), '#80ffd0', 4, a); line2(arc2(x, y, 26 * (1 - p), 0, 6.283), '#ffffff', 2, a * .8); dot2(x, y, 24, '#40ffb0', a * (.45 + .15 * Math.sin(now / 90))); } }}); },
});
