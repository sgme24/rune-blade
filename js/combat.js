'use strict';
// ---------- 전투 ----------
// 몬스터보다 4레벨 이상 높아지면 경험치가 줄어 한 곳에서 끝없이 오르지 않음 (보스는 그대로)
const xpOf = e => e.boss ? e.xp : Math.max(1, Math.round(e.xp * clamp(1 - (P.lv - e.L - 3) * .15, .05, 1)));
function gainXp(n) {
  P.xp += n;
  while (P.xp >= need()) {
    P.xp -= need(); P.lv++; P.pts += 2; P.lv > SPLV ? P.pts++ : P.sp++;
    const S = stat(); P.hp = S.mhp; P.mp = S.mmp;
    float(P.x, P.y - 26, 'LEVEL UP!', '#0ff');
    const ni = mySkills().findIndex(k => k.lv === P.lv), nk = mySkills()[ni]; if (nk && !skLock(ni)) msg(`스킬트리에 ${nk.n} 개방! (메뉴 → 스킬)`); if (JLV.includes(P.lv)) jobHint(); sfx('lvl'); FX.push({k:'ring', x:P.x, y:P.y, r:40, c:'#40ffff', t:.6, max:.6}, {k:'pillar', x:P.x, y:P.y, c:'#ffe070', t:.7, max:.7}); burst(P.x, P.y, '#ffe070', 16, 60, -40);
  }
}
const SWC = ['#dce6f2', '#96e058', '#b868ff', '#5a9cff', '#ffe050', '#8f98ff', '#ffac20', '#ff6838', '#50f0ff', '#ff60d0', '#ffe070', '#40f0d0', '#b890ff'];  // 칼 그림의 날 색 (낡은 검 + 세트 순서)
const wcol = () => { const w = P.eq.weapon, t = w ? w.t : -1; return near1(P.cls) ? SWC[t + 1] : t < 0 ? '#80b8ff' : icol(w); };  // 기본 공격 이펙트 색 = 들고 있는 무기 색
let mouse = null; const view = [0, 0];  // 마우스 위치(화면 속 세계 좌표)와 카메라. 키보드로 공격하면 mouse를 비워 자동 조준으로 돌아감
function mouseAim() {  // 마우스가 가리키는 적과 방향
  if (!mouse) return null;
  const at = (x, y) => W3.on ? proj3(x, y) : [x - view[0], y - view[1], 1], [mx, my] = mouse, [gx, gy] = W3.on ? ground3(mx, my, 8) : [mx + view[0], my + view[1] + 8];
  // 몬스터 그림 위를 가리키면 그 몬스터를 노림 (판정은 발밑이라, 큰 보스의 머리를 가리켜도 맞게)
  const e = En.filter(e => { const [, , w, h] = AT[(e.boss ? 'b_' : 'm_') + e.k], [X, Y, z] = at(e.x, e.y), s = z * (e.boss ? bossS(e) : 1); return e.hp > 0 && Math.abs(mx - X) < w * s / 2 && my < Y + 8 && my > Y + 8 - h * s; }).sort((a, b) => b.y - a.y)[0];
  const x = (e ? e.x : gx) - P.x, y = (e ? e.y : gy) - P.y, L = hyp(x, y);  // 땅을 가리킬 땐 주인공 몸 가운데가 기준
  return {e, d:L > 1 ? [x / L, y / L] : null};
}
const mouseDir = () => mouseAim()?.d;
// 공격 방향은 이동 방향과 따로: 공격 버튼을 끈 쪽 > 마우스 > 가까운 적 > 보고 있는 쪽
function aim(r) {
  let d = st.drag || mouseDir();
  if (!d) {
    let best = r;
    for (const e of En) { const x = e.x - P.x, y = e.y - P.y, L = hyp(x, y) || 1; if (e.hp > 0 && L - e.r < best) { best = L - e.r; d = [x / L, y / L]; } }
  }
  [st.ax, st.ay] = d || [st.fx, st.fy]; st.aimT = .35;
  return Math.atan2(st.ay, st.ax);
}
function burst(x, y, c, n, v, gy = 60) {  // 튀는 불티 (폰이 버벅이지 않게 총량 제한)
  for (let i = 0; i < n && FX.length < 220; i++) { const a = Math.random() * 6.283, s = v * (.3 + Math.random() * .7), t = .25 + Math.random() * .35; FX.push({k:'bit', x, y, vx:Math.cos(a) * s, vy:Math.sin(a) * s, gy, r:2 + Math.random() * 3, c, t, max:t}); }
}
function moveE(e, dx, dy) { if (free(e.x + dx, e.y, e.r)) e.x += dx; if (free(e.x, e.y + dy, e.r)) e.y += dy; }
const setDot = (e, t, d, c) => { if (!(ally && ally.net) && (!e.dot || e.dot.d <= d)) e.dot = {t, n:e.dot ? e.dot.n : .5, d, c}; };  // 중독·화상: 계속 때려도 틱 간격은 이어지고, 약한 것이 센 것을 덮지 않음
// 시간 정지: halt초 동안 적의 움직임·기술·예고·탄이 모두 멈추고, 나는 아무 피해도 받지 않음. haltAt = 멈춘 시각 (적 그림을 그 순간에 고정)
let halt = 0, haltAt = 0, haltX = 1, waveAt = -1e9;  // waveAt = 화면이 일렁이기 시작한 시각
function haltEnd() {  // 시간이 다시 흐름: 멈춘 동안 쌓인 피해(e.held)가 한 번에
  const n = mapN; waveAt = performance.now(); sfx('boom');
  for (const e of [...En]) {
    const d = Math.round((e.held || 0) * haltX); e.held = 0; if (!d || e.hp <= 0) continue;
    e.hp -= d; e.hAt = waveAt; float(e.x, e.y - (e.boss ? 34 : 16), d, '#ffe070', e.boss ? 20 : 14); burst(e.x, e.y - 8, '#ffffff', 16, 130); ringFx(e.x, e.y, e.r + 26, '#ffffff', .45); pix('plasma', e.x, e.y - 6, {s:e.boss ? .9 : .5, t:.6, c:'#e0d0ff'});
    if (e.hp <= 0) { kill(e); if (mapN !== n) return; }
  }
}
let few = 0;  // 켜 두면 피해 숫자를 띄우지 않음 (빠른 연타가 숫자에 묻히지 않게)
function hit(e, d, kx, ky) {
  if (e.hp <= 0 || ally && ally.net) return;  // 친구의 피해는 그 친구 기기가 계산
  if (e.ghost || e.psi > 0) { if (ally) return; e = observe(e); if (!e) return; }
  if (ally) d = Math.max(1, Math.round(d * MERC));
  const S = stat(), crit = Math.random() < S.crit; d = Math.max(1, Math.round(d * (1 - .2 * gearLack()) * (guarded(e) ? .15 : 1) * (e.corr > 0 ? 1.2 : 1) * engMul(e) * jobMul(e) * (wide && !e.boss ? WIDE : 1) * (st.edge > 0 ? PARRY.x : 1) * (e.open > 0 ? OPEN.x : 1) * guardHit(e)));
  if (crit) d = Math.round(d * S.critD);
  if (S.six === 1 || S.six === 6) setDot(e, 3, Math.max(1, Math.round(S.atk * .2)), S.six === 1 ? '#b0f040' : '#ff9040');  // 중독 / 화상
  if (S.six === 2) e.slow = 2;
  if (S.six === 7 && Math.random() < .25) { d += Math.round(S.atk * .4); FX.push({k:'bolt', x:e.x + rnd(30) - 15, y:e.y - 60, x2:e.x, y2:e.y - 6, c:'#80f0ff', t:.22, max:.22}); }  // 감전
  if (S.six === 8 && Math.random() < .25) { d += Math.round(S.atk * 1.5); P.mp = Math.min(S.mmp, P.mp + S.mmp * .02); if (FX.length < 200) tent(e.x + rnd(16) - 8, e.y + 4); }  // 심연의 촉수
  if (S.six === 9 && Math.random() < .25) { d += Math.round(S.atk * 1.9); if (FX.length < 200) FX.push({k:'pillar', x:e.x, y:e.y, c:'#ffe070', t:.4, max:.4}); }  // 천공의 빛기둥
  if (S.six === 11 && Math.random() < .3) { d += Math.round(S.atk * 2.4); if (FX.length < 200) FX.push({k:'boom', x:e.x + rnd(16) - 8, y:e.y - 14, r:13, t:.3, max:.3}); }  // 별의 폭발
  const lee = Math.min(st.leeB * S.mhp, d * ((S.six === 4 ? .03 : S.six === 10 ? .02 : 0) + (pas('leech') + eng('leech')) / 100)); st.leeB -= lee / S.mhp; P.hp = Math.min(S.mhp, P.hp + lee);  // 흡혈은 초당 최대 HP의 6%까지 (한 번에 15%)
  const hue = P.cls === 8 && P.jt && P.jb ? myHot() : '';  // 특이점은 치명타 불꽃도 보랏빛
  if (halt > 0) { e.held = (e.held || 0) + d; st.tgt = e; st.tgtT = performance.now() + 4000; FX.push({k:'spark', x:e.x, y:e.y - 8, a:Math.random() * 3, crit, c:hue, t:.18, max:.18}); sfx('hit'); return; }  // 시간 정지: 숫자도 체력도 그대로, 쌓이기만 함
  e.hp -= d; if (!e.boss) e.t = .12; e.hAt = performance.now(); e.kx = kx; e.ky = ky; e.kd = e.boss ? 0 : crit ? 9 : 5;  // 맞은 반동 (그림만)
  st.hits++; st.hitT = 1.5;
  if (!few) float(e.x + rnd(13) - 6, e.y - (e.boss ? 20 : 10) - rnd(6), d, ally ? '#9fe8d0' : '#fd4', crit ? 12 : 9);  // 연타 숫자가 겹치지 않게 살짝 흩뿌림
  if (crit && !few) { float(e.x, e.y - (e.boss ? 50 : 40), 'Critical', '#ff9a2a', 12); }
  burst(e.x, e.y - 8, crit ? hue || '#ffb040' : '#60b0ff', crit ? 10 : 4, crit ? 110 : 70);
  FX.push({k:'spark', x:e.x, y:e.y - 8, a:Math.random() * 3, crit, c:hue, t:.18, max:.18});
  st.tgt = e; st.tgtT = performance.now() + 4000;
  if (!(performance.now() - st.stopAt < 300)) { st.stopAt = performance.now(); if (e.boss) e.t = .06; freeze = Math.max(freeze, crit ? .06 : .03); }  // 히트스톱과 보스의 흰 번쩍임. 연타마다 하면 화면이 떨리고 보스가 안 보여 0.3초에 한 번만
  sfx(crit ? 'crit' : 'hit');
  if (!e.boss && !(e.cast > 0)) moveE(e, kx * (crit ? 9 : 5), ky * (crit ? 9 : 5));
  if (e.hp <= 0) kill(e);
}
// 쓰러지는 연출: 잡몹은 맞은 쪽으로 날아가고, 보스는 번쩍이며 주저앉음. 동전은 튀었다가 주인공에게 빨려 옴
function corpse(e) {
  const t = e.boss ? 1.3 : .5, L = hyp(e.kx || 0, e.ky || 0) || 1, v = e.boss ? 0 : 75; if (e.boss) st.punch = 1;
  FX.push({k:'corpse', e, x:e.x, y:e.y, vx:(e.kx || 0) / L * v, vy:(e.ky || 0) / L * v, t, max:t});
  if (!e.boss) later(.42, () => FX.push({k:'poof', x:e.x + (e.kx || 0) / L * 32, y:e.y + (e.ky || 0) / L * 32, t:.3, max:.3}));
  if (!e.sum) for (let i = 0, n = e.boss ? 14 : 3; i < n; i++) { const a = Math.random() * 6.283, r = 10 + Math.random() * (e.boss ? 40 : 14), q = .6 + Math.random() * .35; FX.push({k:'coin', x:e.x, y:e.y, dx:Math.cos(a) * r, dy:Math.sin(a) * r, t:q, max:q}); }
}
function kill(e) {
  if (ally) return asPlayer(() => kill(e));
  if (guest() && e.nid && !e.nk) { e.tot += e.last + 1; if (e.boss) net.did = 1; e.hp = e.last = 1; return; }  // 쓰러졌는지는 방장이 정함
  if (netHold(e)) return;
  if (net && net.host && e.nid) netAll({t:'k', q:net.seq, i:e.nid});
  freeze = Math.max(freeze, .07); sfx('kill');
  gainXp(xpOf(e)); corpse(e);
  if (QUESTS[P.q] && QUESTS[P.q].mon === e.k) {  // 안 받았어도 잡기 시작하면 저절로 받아짐
    if (!P.qa) { P.qa = 1; P.qn = 0; msg(`퀘스트 시작: ${QUESTS[P.q].n}`); }
    P.qn++; if (P.qn === QUESTS[P.q].need && !e.boss) msg('퀘스트 완료! 안내인에게 보상을 받자');
  }
  if (st.hb && !e.boss) huntKill();
  if (e.hb && En.some(o => o.hb && o !== e && o.hp > 0)) return msg('하나 남았다!');
  if (e.boss && MAPS[P.map].tower) return clearFloor(e);
  const t = MAPS[P.map].tier;
  if (!e.sum) { const gd = e.boss ? 150 * (t + 1) * (/^[hmn]\d/.test(e.k) ? 1 : 2) : e.L * 2 + 3 + rnd(5), ge = Math.round(gd * (1 + eng('gold') / 100)); P.gold += ge; float(e.x, e.y + 6, `+${ge} 골드`, '#ffe066', 8); }  // 소환수는 골드 없음 (무한 벌이 방지)
  if (e.boss) addBag(dropItem(t)); else if (!e.sum && Math.random() < .1) addBag(dropItem(t, SLOTS[rnd(6)]));

  if (e.boss) {
    P.bosses[e.k] = 1; if (e.final) P.bossDead = 1;
    for (let k = 0; k < 5; k++) st.pend.push({t:k * .12, f:() => { FX.push({k:'boom', x:e.x + rnd(40) - 20, y:e.y - rnd(30), r:16, t:.35, max:.35}); sfx('boom'); }});
    freeze = .25; En = En.filter(m => !m.sum);  // 우두머리가 쓰러지면 소환수도 흩어짐
    const q = QUESTS[P.q]; msg(`${e.n} 격파!` + (e.next ? ' ' + e.next : q && q.mon === e.k ? ' 안내인에게 보고하자' : '')); if (e.hb) huntDone(e); save();
  }
}
function explode(x, y, r, d) {
  burst(x, y, '#ff9030', Math.min(18, r / 3 | 0), r * 3);
  FX.push({k:'boom', x, y, r, t:.35, max:.35}); sfx('boom');
  for (const e of En) { const L = hyp(e.x - x, e.y - y) || 1; if (L < r + e.r) hit(e, d, (e.x - x) / L, (e.y - y) / L); }
}
function hurtPlayer(a) {
  if (halt > 0) return;
  if (st.down > 0) return;
  let d = Math.max(1, Math.round((a - stat().def * .5) * (st.guard > 0 ? .6 : 1) * (isJob(0, 1) ? .85 : 1) * (stat().six === 10 ? .75 : 1) * (1 + .3 * gearLack()) * (1 + eng('cut') / 100)));
  if (st.shield > 0) { const b = Math.min(st.shield, d); st.shield -= b; d -= b; if (!d) { st.inv = .5; float(P.x, P.y - 14, '막음', '#80c0ff'); return; } }
  P.hp -= d; st.inv = .7; st.punch = .6; st.hAt = performance.now(); float(P.x, P.y - 14, d, '#f44'); sfx('hurt'); freeze = Math.max(freeze, .05);
  jobHurt(); if (P.hp <= 0 && !rewind() && !netDown()) {
    const tw = MAPS[P.map].tower; if (!tw) P.xp = Math.floor(P.xp * .8); const S = stat(); P.hp = S.mhp; P.mp = S.mmp;
    const nm = MAPS[P.map].nm, jb = MAPS[P.map].job; goHome(P.home); say('시스템', jb ? '전직 시험에 실패했다... (잃은 것은 없다. 전직관에게 말하면 다시 볼 수 있다)' : nm ? '악몽에서 깨어났다... (잃은 것은 없다. 이동술사에게 말하면 다시 도전할 수 있다)' : tw ? `심연의 탑 ${P.fl}층에서 쓰러졌다... (잃은 것은 없다. 이동술사에게 말하면 다시 도전할 수 있다)` : '쓰러지고 말았다... 가까운 거점에서 눈을 떴다. (경험치 일부 손실)');
  }
}
// 구르기: 가던 쪽(서 있으면 보는 쪽)으로 짧게 굴러 그동안 무적. 휘두르던 중에도 끊고 구를 수 있음
const ROLL = {t:.32, v:215, cd:.95};
function roll() {
  if (st.rollCd > 0 || st.down > 0) return;
  const dx = (keys.R ? 1 : 0) - (keys.L ? 1 : 0), dy = (keys.D ? 1 : 0) - (keys.U ? 1 : 0), L = hyp(dx, dy);
  [st.rx, st.ry] = L ? [dx / L, dy / L] : [st.fx, st.fy];
  st.r0 = [P.x, P.y]; st.roll = ROLL.t; st.rollCd = ROLL.cd * (1 + eng('roll') / 100); st.after = 2 + ROLL.t; st.inv = Math.max(st.inv, ROLL.t + .03); st.sw = st.atk = st.aimT = 0; sfx('roll');
}
const gainMp = w => { if (w.on) return; w.on = 1; const m = stat().mmp; P.mp = Math.min(m, P.mp + m * .012 * (1 + eng('mpr') / 100)); };  // 평타가 맞으면 MP 회복 (한 번 휘두를 때 한 번만)
function attack() {
  if (st.cd > 0 || st.roll > 0 || st.down > 0) return;
  st.ci = st.ciT > 0 ? (st.ci + 1) % 4 : 0; st.ciT = .7;
  const mo = MOT[CLS[P.cls].mode][st.ci], S = stat();
  st.cd = mo.cd; st.sw = .15; st.atk = .24; st.mo = mo; sfx(near1(P.cls) ? 'swing' : 'shot');
  const R = mo.r * (P.cls ? 1 : 1.25), a = aim(range()), far = P.cls === 3 ? 1.75 : 1; netAct('a', st.ci);  // 궁수는 화살이 빠르고 멀리 감
  const sw = {}, dmg = () => Math.max(1, Math.round(S.atk * mo.m * (.9 + Math.random() * .2)));
  if (near1(P.cls)) {
    if (P.cls === 8) { const L = R - 6; stand(.16, .7, 0, Math.atan2(st.ay, st.ax), 6); flyFist(P.x - st.ay * 9, P.y + st.ax * 9, P.x + st.ax * L, P.y + st.ay * L, .09, mo.kb ? .95 : .62, 16); }
    FX.push({k:'slash', x:P.x, y:P.y - 3, fx:st.ax, fy:st.ay, r:R, arc:mo.arc, big:!!mo.kb, c:wcol(), t:.2, max:.2});
    for (const e of En) {
      const dx = e.x - P.x, dy = e.y - P.y, L = hyp(dx, dy) || 1, kb = mo.kb || 1;
      if (L < R + e.r && (L < e.r || dx / L * st.ax + dy / L * st.ay >= mo.arc)) { gainMp(sw); hit(e, dmg(), dx / L * kb, dy / L * kb); }
    }
  } else {
    const v = mo.v || 140, eu = P.cls === 4, one = mo.shots.length < 2 && !mo.boom;
    if (eu && one) for (const s of [1, -1]) Sh.push({x:P.x, y:P.y - 3, vx:st.ax * v, vy:st.ay * v, d:Math.max(1, Math.round(dmg() / 2)), l:.8, mine:1, hs:[], sw, col:wcol(), dg:digit(), f:sinePath(9 * s, .09)});  // sin과 -sin 한 쌍
    else for (const o of mo.shots) Sh.push({x:P.x, y:P.y - 3, vx:Math.cos(a + o) * v * far, vy:Math.sin(a + o) * v * far, d:dmg(), l:.8, mine:1, hs:[], sw,
      boom:mo.boom, fl:P.cls === 7, arrow:P.cls === 3, f:P.cls === 5 && one ? sinePath(4, .25) : null, dg:eu && !mo.boom ? digit() : null, col:wcol()});
  }
}
function segD(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay, t = clamp(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
  return hyp(px - ax - vx * t, py - ay - vy * t);
}

// ---------- 보스 패턴 ----------
const bshot = (e, a, v, d = .6) => Sh.push({x:e.x, y:e.y - 10, vx:Math.cos(a) * v, vy:Math.sin(a) * v, d:Math.round(e.atk * d), l:2.6, big:1, col:e.scol || '#f50'});
const warn = (x, y, r, t, f) => { FX.push({k:'warn', x, y, r, t, max:t}); st.pend.push({t, f}); };  // 빨간 원 예고 → t초 뒤 발동
function aoe(x, y, r, d) {
  FX.push({k:'boom', x, y, r, t:.35, max:.35}); sfx('boom');
  foeHit((X, Y) => hyp(X - x, Y - y) < r + 4, d);
}
const PAT = {
  ring:   (e, R) => { const n = R ? 16 : 10, o = Math.random(); for (let i = 0; i < n; i++) bshot(e, o + i * 6.283 / n, 70); },
  breath: (e, R) => {
    const wave = () => { if (e.hp <= 0) return; const a = Math.atan2(P.y - e.y, P.x - e.x); for (let k = -3; k <= 3; k++) bshot(e, a + k * .13, 120, .5); };
    wave(); if (R) st.pend.push({t:.35, f:wave});
  },
  spiral: (e, R) => { for (let i = 0; i < (R ? 28 : 18); i++) st.pend.push({t:i * .06, f:() => e.hp > 0 && bshot(e, i * .55, 85, .5)}); },
  rain:   (e, R) => {
    for (let i = 0; i < (R ? 6 : 4); i++) {
      const x = P.x + rnd(90) - 45, y = P.y + rnd(60) - 30;
      warn(x, y, 14, .9 + i * .12, () => e.hp > 0 && aoe(x, y, 14, e.atk));
    }
  },
  jump:   (e, R) => {
    const T = foeT(e); if (!free(T.x, T.y, e.r)) return PAT.ring(e, R);
    e.jt = .9; e.jx0 = e.x; e.jy0 = e.y; e.jx = T.x; e.jy = T.y; FX.push({k:'warn', x:T.x, y:T.y, r:28, t:.9, max:.9});
  },
  line:   (e, R) => {  // 주인공 쪽으로 차례로 터지는 폭발 줄
    const a = Math.atan2(P.y - e.y, P.x - e.x);
    for (const o of R ? [-.45, 0, .45] : [0]) for (let i = 1; i < 8; i++) { const x = e.x + Math.cos(a + o) * i * 22, y = e.y + Math.sin(a + o) * i * 22; warn(x, y, 12, .6 + i * .1, () => e.hp > 0 && aoe(x, y, 12, e.atk)); }
  },
  cross:  (e, R) => {  // 십자(분노 시 8방향)로 뻗는 폭발
    const o = Math.random() * 1.57, n = R ? 8 : 4;
    for (let k = 0; k < n; k++) for (let i = 1; i < 6; i++) { const a = o + k * 6.283 / n, x = e.x + Math.cos(a) * i * 24, y = e.y + Math.sin(a) * i * 24; warn(x, y, 11, .7 + i * .12, () => e.hp > 0 && aoe(x, y, 11, e.atk)); }
  },
  charge: (e) => { e.cast = .5; warn(e.x, e.y, 18, .5, () => { if (e.hp <= 0) return; const T = foeT(e), a = Math.atan2(T.y - e.y, T.x - e.x); e.dvx = Math.cos(a) * 220; e.dvy = Math.sin(a) * 220; e.dash = .5; }); },
  summon: (e, R) => {
    if (guest() && e.nid) return;  // 졸개는 방장 것을 받아 봄
    for (let i = 0; i < (R ? 3 : 2); i++) {
      const x = e.x + rnd(70) - 35, y = e.y + rnd(70) - 35;
      if (En.length < 24 && free(x, y, 5)) { const m = mkMon(e.minion, e.mL, x, y); m.sum = 1; netSum(m); En.push(m); FX.push({k:'poof', x, y, t:.3, max:.3}); }
    }
  },
};
// true면 이번 프레임 이동을 보스가 직접 처리 (대기·점프·돌진·시전 중)
function bossAI(e, d, dt, near = d) {  // d 노리는 사람까지, near 나까지의 거리
  if (!e.seen) { if (guest() && e.nid ? !e.sn : d > 130) return true; e.seen = 1; e.sc = 1.2; if (!P.tip) { P.tip = 1; later(1.5, () => msg('공격이 닿는 순간 구르면 간파! 보스가 지쳐 멈추면 빈틈이다')); } st.banner = {s:e.n, t:2.4}; sfx('boss'); }
  if (e.psi > 0) { psiAI(e, dt); return true; }
  if (e.forms) { const f = Math.min(e.forms.length - 1, (1 - e.hp / e.mh) * e.forms.length | 0); if (f > (e.form | 0)) { morph(e, f); return true; } }
  if (e.jt > 0) {
    e.jt -= dt; const p = 1 - Math.max(0, e.jt) / .9;
    e.x = e.jx0 + (e.jx - e.jx0) * p; e.y = e.jy0 + (e.jy - e.jy0) * p;
    if (e.jt <= 0) { const n = mapN; aoe(e.x, e.y, 28, Math.round(e.atk * 1.2)); if (mapN === n && e.hp < e.mh / 2) PAT.ring(e, 1); }
    return true;
  }
  if (e.dash > 0) {
    e.dash -= dt; moveE(e, e.dvx * dt, e.dvy * dt);
    if (e.cd <= 0) { if (near < e.r + 6 && st.inv <= 0) e.cd = .6; foeHit((x, y) => hyp(x - e.x, y - e.y) < e.r + 6, e.atk); }
    return true;
  }
  if (e.cast > 0) { e.cast -= dt; return true; }  // 점프·돌진보다 뒤: 시간 정지가 예고와 실제 공격을 어긋나게 하지 않음
  if (e.open > 0) return true;
  const rage = e.frenzy || e.hp < e.mh / 2;
  if (rage && !e.raged) { e.raged = 1; msg(e.rage ? `${e.n}: "${e.rage}"` : `${e.n}이(가) 분노했다!`); FX.push({k:'ring', x:e.x, y:e.y, r:70, c:'#ff4444', t:.6, max:.6}); sfx('boss'); }
  if (guest() && e.nid) return false;  // 기술은 방장이 고름
  if ((e.sc -= dt) <= 0) { e.sc = (rage ? 1.15 : 1.8) * (e.quick || 1); const n = e.pats[e.pi++ % e.pats.length]; const o = e.oCd <= 0 && !!BIG[n]; if (o) e.oCd = OPEN.cd; netPat(e, n, rage, o); foeCast(e, n, rage, o); }
  return false;
}
