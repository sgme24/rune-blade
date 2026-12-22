'use strict';
// ---------- 2부: 새 대륙 아스테라 ----------
// 심연의 탑 50층을 깨면 열림. 세 테마(천공섬 → 산호 심해 → 별의 묘지)와 마지막 보스. 맵 짜임새는 1부와 같음 (maps.js의 buildTheme·linkTheme)
SETS.push(
  {n:'천공', c:'#ffe070', s3:{atk:45, spd:12}, d3:'공격 +45 · 속도 +12', d6:'25% 확률로 빛기둥 추가 피해'},
  {n:'해왕', c:'#40f0d0', s3:{hp:300, def:30}, d3:'HP +300 · 방어 +30', d6:'받는 피해 -25%, 피해의 2% 흡혈'},
  {n:'성운', c:'#b890ff', s3:{atk:70, hp:200}, d3:'공격 +70 · HP +200', d6:'30% 확률로 별 폭발 추가 피해'},
);
const foe2 = (n, c, i, h, a, sp, o) => ({n, c, hp:Math.round((210 + i * 75) * h), atk:Math.round((165 + i * 55) * a), xp:20 + i * 10, sp, ...o});  // 레벨 배율(mkMon) 전의 값
Object.assign(MON, {
  griff: foe2('구름 그리핀', '#d8c090', 0, 1, 1, 34), shrike:foe2('번개깃 까치', '#90a8d0', 0, .75, .9, 42, {fly:1}), angel:foe2('타락한 천공병', '#f0e8e0', 0, 1.5, 1.2, 26, {fly:1}),
  jelly: foe2('등불 해파리', '#40d8e0', 1, .8, .95, 22, {fly:1}), shark:foe2('칼지느러미 상어', '#7088a0', 1, 1, 1.1, 44, {fly:1}), mer:foe2('산호 근위병', '#60b0c0', 1, 1.5, 1.2, 28),
  nebula:foe2('성운 덩어리', '#8080d0', 2, 1.1, 1, 22), wstar:foe2('추락한 별', '#e040c0', 2, .8, 1.1, 40, {fly:1}), shade:foe2('별 잃은 망령', '#4060ff', 2, 1.4, 1.2, 32),
  n0: V('golem',  {n:'황금비늘 드레이크', c:'#f0a040', sp:36, bs:1.15, scol:'#ffe070', pats:['charge', 'gust', 'breath', 'jump']}),
  n1: V('golem',  {n:'산호 갑주룡', c:'#40a0a0', sp:30, bs:1.2, scol:'#60f0e0', pats:['bubble', 'quake', 'charge', 'tide']}),
  n2: V('golem',  {n:'별뿔 투사', c:'#8070e0', sp:36, bs:1.6, scol:'#fff0b0', aura:'#4838a0', pats:['charge', 'stars', 'quake', 'charge', 'lance']}),
  aurel: V('golem', {n:'천공룡 아우렐', c:'#f0c860', sp:30, minion:'shrike', mL:98, scol:'#fff0a0', aura:'#c09030', rage:'하늘에서 떨어져라!', pats:['beams', 'gust', 'charge', 'breath', 'beams', 'summon']}),
  kraken:V('golem', {n:'심해의 왕 크라켄', c:'#40c0b0', sp:20, minion:'jelly', mL:103, scol:'#60ffe0', aura:'#107080', rage:'바다가 너를 삼킨다', pats:['tide', 'tents', 'bubble', 'whirl', 'tide', 'summon']}),
  nebdr: V('golem', {n:'성운룡 노바', c:'#8060f0', sp:30, scol:'#e0a0ff', aura:'#5030c0', rage:'별이 되어 흩어져라', pats:['stars', 'breath', 'orbit', 'charge', 'nova', 'stars']}),
  void:  V('eye',   {n:'별을 삼킨 자', c:'#a088ff', fly:0, scale:3, sp:26, final:1, next:'아스테라에 별빛이 돌아온다', scol:'#ffd0ff', aura:'#6030c0', rage:'궤도가... 무너진다!',
    forms:[['orbit', 'stars', 'lance', 'gaps'], ['beams', 'orbit', 'bubble', 'nova', 'gaze'], ['nova', 'tide', 'stars', 'tents', 'orbit', 'quake']], fn:['', '제2막: 네 개의 팔', '최종막: 풀려난 궤도'], pats:['orbit', 'stars', 'lance', 'gaps']}),
});
const THEMES2 = [
  {id:'sky',  name:'천공섬',     mob:['griff', 'shrike', 'angel'], sub:['구름 다리', '바람의 갈림길', '천공병 주둔지'], mn:'드레이크의 둥지', bn:'천공룡의 옥좌', boss:'aurel', intro:'탑 너머는 별이 사라져 가는 대륙, 아스테라입니다. 별을 삼키는 자를 막아 주십시오. 먼저 하늘을 되찾아야 합니다.'},
  {id:'sea',  name:'산호 심해',  mob:['jelly', 'shark', 'mer'],    sub:['산호 회랑', '해류 갈림길', '근위병 초소'],     mn:'갑주룡의 해구',   bn:'크라켄의 심연',  boss:'kraken', intro:'떨어진 별들이 가라앉은 바다입니다. 신기하게도 숨은 쉴 수 있습니다. 크라켄이 별을 품고 놓아주지 않습니다.'},
  {id:'star', name:'별의 묘지',  mob:['nebula', 'wstar', 'shade'], sub:['꺼진 별길', '성좌 갈림길', '망령의 관측소'],   mn:'별무리 투기장',   bn:'성운룡의 알집',  boss:'nebdr', intro:'삼켜진 별들이 버려지는 곳입니다. 이 끝에 별을 삼킨 자가 있습니다. 부디 조심하십시오.'},
];
const BOSS2 = {n0:[480, 420], aurel:[700, 450], n1:[640, 480], kraken:[980, 510], n2:[780, 610], nebdr:[1150, 650], void:[2100, 700]};  // [체력(천), 공격력]
for (const k in BOSS2) Object.assign(MON[k], {hp:BOSS2[k][0] * 1000, atk:BOSS2[k][1], xp:BOSS2[k][0] * 7});
THEMES2.forEach((t, i) => { t.mid = 'n' + i; t.L = [96 + i * 5, 101 + i * 5]; buildTheme(t, 9 + i); MAPS[t.id].intro = t.intro; });
MAPS.void = {...arena('star', '별을 삼킨 자리', 7777, 46, 34, 14, 'void', 'n'), tier:11};
THEMES2.forEach((t, i) => linkTheme(t, i < 2 ? THEMES2[i + 1].id : 'void'));
MAPS.void.links.push({x:MAPS.void.m[0].length - 1, y:MAPS.void.ey, to:'village', tx:15, ty:13, gate:'void'});
for (const k in MAPS) if (!MAPS[k].w) sealMap(MAPS[k]);
THEMES2.forEach(campNpc);

QUESTS.push({n:'탑의 끝', mon:'ab9', need:1, d:'심연의 탑 50층에 있는 탑의 주인을 쓰러뜨려라. 그 너머에 새 대륙이 있다.', rs:'20000골드, 스킬P+1 스탯P+3', rw:() => { P.gold += 2e4; P.sp++; P.pts += 3; }},
  ...THEMES2.flatMap((t, i) => {
    const gift = k => ({rs:`${SETS[9 + i].n} 장비, ${4000 * (i + 1) * k}골드, 파편 ${4 * k}, 스킬P+1${k > 2 ? ' 스탯P+3' : ''}`,
      rw:() => { P.gold += 4000 * (i + 1) * k; P.shard += 4 * k; P.sp++; if (k > 2) P.pts += 3; addBag(dropItem(9 + i)); }});
    return [{n:`${MON[t.mob[0]].n} 사냥`, mon:t.mob[0], need:6, d:`${t.name}의 ${MON[t.mob[0]].n} 6마리를 처치하라.`, ...gift(1)},
      {n:MON[t.mid].n, mon:t.mid, need:1, d:`${t.name} 동쪽 '${t.mn}'의 ${MON[t.mid].n} 토벌.`, ...gift(2)},
      {n:MON[t.boss].n, mon:t.boss, need:1, d:`'${t.bn}'의 ${MON[t.boss].n} 토벌.`, ...gift(3)}];
  }), {n:'별을 삼킨 자', mon:'void', need:1, d:'별의 묘지 끝에서 별을 삼킨 자를 쓰러뜨려라.', rs:'100000골드, 스탯P+10', rw:() => { P.gold += 1e5; P.pts += 10; mode = 'clear'; }});

// ---------- 새 보스 기술 ----------
function morph(e, f) {  // 체력이 줄면 다음 모습으로 변신하며 기술이 바뀜
  e.form = f; e.pats = e.forms[f]; e.pi = 0; e.jt = e.dash = 0; e.cast = 1.6; e.sc = .5; Sh = Sh.filter(s => s.mine);
  st.banner = {s:e.fn[f], t:2.4}; st.flash = .3; st.shake = .5; sfx('boss');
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
    mathFx({x:e.x, y:e.y, t:T + .4, c:'#ffc0ff', u:f => { if (e.hp <= 0) return f.t = 0; if (f.t < .4 && !f.go) { f.go = 1; st.flash = .25; st.shake = .5; sfx('boom'); if (!safe.some(([x, y]) => hyp(P.x - x, P.y - y) < 26)) zap(e.atk * 1.4); } },
      dr:(f, now) => { const p = Math.min(1, (f.max - f.t) / T), a = Math.min(1, f.t * 3); line2(arc2(e.x, e.y, 8 + p * 200, 0, 6.283), '#ff4080', 3 + p * 5, a * .7); dot2(e.x, e.y, 30 + p * 60, '#ff60d0', p * .6);
        for (const [x, y] of safe) { line2(arc2(x, y, 26, 0, 6.283), '#80ffd0', 4, a); line2(arc2(x, y, 26 * (1 - p), 0, 6.283), '#ffffff', 2, a * .8); dot2(x, y, 24, '#40ffb0', a * (.45 + .15 * Math.sin(now / 90))); } }}); },
});
