'use strict';
// ---------- NPC / 장비 ----------
const at = (x, y) => ({x:x * TS + 8, y:y * TS + 8});
const rest = () => { const S = stat(); P.hp = S.mhp; P.mp = S.mmp; save(); };
function inn() { rest(); say('여관주인', '푹 쉬셨나요? HP와 MP가 모두 회복되었어요! 진행 상황도 저장해 두었답니다.'); }
function warpNpc() {
  if (P.hubs.length < 2) return say('이동술사', '가 본 거점이라면 어디든 보내 드리지요. 먼저 새로운 땅을 밟고 오십시오.');
  mode = 'warp'; st.nmL = 0; st.cur = P.hubs.indexOf(P.map); sfx('sel');
}
const NPCS = {
  village:[{n:'촌장', ...at(12, 10), s:'folk_m', talk:() => talkQ('촌장')},
           {n:'여관주인', ...at(24, 7), s:'folk_f', talk:inn},
           {n:'이동술사', ...at(19, 10), s:'healer_f', talk:warpNpc}],
  oasis:  [{n:'장로', ...at(12, 10), s:'healer_m', talk:() => talkQ('장로')},
           {n:'여관주인', ...at(24, 7), s:'folk_f', talk:inn},
           {n:'이동술사', ...at(19, 10), s:'healer_f', talk:warpNpc}],
};
function campNpc(t) {  // 테마 입구 야영지: 안내인(퀘스트+회복)과 이동술사
  const y = MAPS[t.id].ey;
  NPCS[t.id] = [{n:'안내인', ...at(5, y - 2), s:'ranger_f', talk:() => { rest(); talkQ('안내인'); }}, {n:'이동술사', ...at(8, y - 2), s:'healer_f', talk:warpNpc}];
}
THEMES.forEach(campNpc);
function talkQ(who) {  // 퀘스트는 어느 거점에서나 받고 보고할 수 있음
  const q = QUESTS[P.q];
  if (!q) return say(who, `그대는 이 세상의 영웅이오! 두 대륙 모두 그대를 기억할 것이오.`);
  if (P.qa && prog() >= q.need) { const nx = QUESTS[P.q + 1]; say(who, `[${q.n}] 완료! 보상: ${q.rs || ''}. ${nx ? `다음 의뢰는 [${nx.n}]이오!` : ''}`); P.q++; P.qa = nx ? 1 : 0; P.qn = 0; q.rw(); }  // 다음 의뢰는 바로 받음
  else if (!P.qa) { P.qa = 1; P.qn = 0; say(who, `[${q.n}] ${q.d}${q.rs ? ` 보상: ${q.rs}` : ''}`); }
  else say(who, `[${q.n}] ${q.d} (${prog()}/${q.need})`);
  save();
}
const npcs = () => (NPCS[P.map] || []).filter(n => !n.on || n.on());  // on: 조건이 맞을 때만 있는 사람
const nearNpc = () => npcs().find(n => hyp(n.x - P.x, n.y - P.y) < 20);
function equip(i) {
  if (!canWear(P.bag[i])) return msg(`Lv${wearLv(P.bag[i])}부터 낄 수 있다`);
  const it = P.bag.splice(i, 1)[0], old = P.eq[it.slot];
  P.eq[it.slot] = it; if (old) P.bag.push(old);
}
function unequip(s) {
  if (!P.eq[s]) return;
  if (P.bag.length >= BAGMAX) return msg('가방이 가득 찼다!');
  P.bag.push(P.eq[s]); P.eq[s] = null;
}
// ---------- 업데이트 ----------
const linkAt = (px, py) => MAPS[P.map].links.find(l => { const m = MAPS[P.map], x = Math.abs(l.x * TS + 8 - px), y = Math.abs(l.y * TS + 8 - py); return l.y === 0 || l.y === m.h - 1 ? y < 11 && x < 15 : x < 11 && y < 15; });  // 포탈은 길 폭만큼 넉넉하게
// 떠 있는 동안(비행 모드·무중력)은 벽과 물 위로 지나감. 맵 바깥 테두리는 못 넘음
const air = (s = st, p = P) => s.fly > 0 || s.awT > 0 && p.cls === 8 && p.jb === 1 && p.jt > 2;
const over = (x, y) => { const m = MAPS[P.map]; return x > TS + 4 && y > TS + 4 && x < (m.w - 1) * TS - 4 && y < (m.h - 1) * TS - 4; };
function reach() {  // 지금 자리에서 걸어서 갈 수 있는 칸들
  const w = MAPS[P.map].w, q = [(P.y / TS | 0) * w + (P.x / TS | 0)], s = new Set(q);
  for (const i of q) for (const d of [1, -1, w, -w]) { const j = i + d; if (!s.has(j) && !solid(j % w * TS + 8, (j / w | 0) * TS + 8)) { s.add(j); q.push(j); } }
  return s;
}
const onWay = s => free(P.x, P.y, 4) && s.has((P.y / TS | 0) * MAPS[P.map].w + (P.x / TS | 0));
function land() {  // 벽 속이나 갇힌 곳에서 끝나면 걸어 나올 수 있는 가장 가까운 칸에 내림
  const m = MAPS[P.map], a = st.air; if (air()) { if (a?.m !== mapN) st.air = {m:mapN, s:reach()}; return; }
  st.air = null; if (!a || a.m !== mapN || onWay(a.s)) return;
  let b, B = 1e9; for (const i of a.s) { const x = i % m.w * TS + 8, y = (i / m.w | 0) * TS + 8, d = hyp(x - P.x, y - P.y); if (d < B && !linkAt(x, y)) { B = d; b = [x, y]; } }
  if (b) { [P.x, P.y] = b; FX.push({k:'poof', x:P.x, y:P.y, t:.3, max:.3}); }
}
function leapBy(dx, dy, n) {  // 뛰어넘기: 벽과 물을 넘되 내려설 수 있는 마지막 자리에 섬
  const s = air() ? 0 : reach(); let x = P.x, y = P.y, X = x, Y = y;
  for (let k = 0; k < n && (over(X + dx, Y + dy) || free(X + dx, Y + dy, 4)) && !linkAt(X + dx, Y + dy); k++) { P.x = X += dx; P.y = Y += dy; if (!s || onWay(s)) { x = X; y = Y; } }
  P.x = x; P.y = y;
}
function tickSt(dt) {  // 재사용 대기·지속시간·예약된 동작
  const m = MAPS[P.map];
  for (const k of ['cd','sw','inv','buff','guard','focus','swift','shT','hitT','ciT','dark','flash','aimT','fade','atk','dust','roll','rollCd','fly','after','edge','prCd','rwCd','awT','jCd','jB']) st[k] = Math.max(0, st[k] - dt);
  st.scd = st.scd.map(v => Math.max(0, v - dt));
  if (st.hitT <= 0) st.hits = 0;
  if (st.shT <= 0) st.shield = 0;
  const held = p => halt > 0 && p.who === 'foe';  // 시간 정지: 예고된 적의 공격도 그대로 멈춤
  for (const p of st.pend) if (!held(p)) p.t -= dt;
  const due = st.pend.filter(p => p.t <= 0 && !held(p)); st.pend = st.pend.filter(p => !due.includes(p));
  for (const p of due) { owned(p.who, () => posed(p, p.f)); if (MAPS[P.map] !== m || mode !== 'play') return true; }  // 실행 중 쓰러져 맵이 바뀌면 중단
  owned('bot', () => tickBots(dt));
}
function update(dt) {
  const S = stat(), m = MAPS[P.map];
  if (halt > 0 && (halt -= dt) <= 0) { halt = 0; haltEnd(); if (MAPS[P.map] !== m || mode !== 'play') return; }
  if (tickSt(dt)) return;
  if (st.toast && (st.toast.t -= dt) <= 0) st.toast = null;

  land(); const go = (x, y) => free(x, y, 4) || air() && over(x, y);
  let dx = (keys.R ? 1 : 0) - (keys.L ? 1 : 0), dy = (keys.D ? 1 : 0) - (keys.U ? 1 : 0);
  if (st.roll > 0) { dx = st.rx; dy = st.ry; }
  if (st.down > 0) dx = dy = 0;
  st.walk = !!(dx || dy);
  if (st.walk && !st.dust && !air() && FX.length < 200) { st.dust = st.roll > 0 ? .05 : .13; FX.push({k:'dust', x:P.x - st.fx * 5 + rnd(5) - 2, y:P.y + 4 - st.fy * 3, vx:-st.fx * 10, t:.4, max:.4}); }  // 발밑 흙먼지
  if (st.walk) {
    const L = hyp(dx, dy), sp = (st.roll > 0 ? ROLL.v : S.spd * (st.sw > 0 ? .5 : 1)) * dt; dx /= L; dy /= L; st.fx = dx; st.fy = dy;
    if (go(P.x + dx * sp, P.y)) P.x += dx * sp;
    if (go(P.x, P.y + dy * sp)) P.y += dy * sp;
  }
  const lk = linkAt(P.x, P.y); if (lk && netLink(lk)) return;
  if (lk && st.roll > 0 && En.some(e => e.boss && e.seen)) { P.x -= st.fx * 6; P.y -= st.fy * 6; }  // 보스전 중 구르다 방 밖으로 나가지 않게
  else if (lk) {
    if (!lk.gate || P.bosses[lk.gate]) return lk.go ? enterFloor(P.fl + 1) : goMap(lk.to, lk.tx, lk.ty);
    P.x -= st.fx * 6; P.y -= st.fy * 6; if (!st.toast) msg(`${lk.go ? '이 층의 보스' : lk.gate === 'nm' ? '악몽' : lk.gate === 'job' ? '그림자' : MON[lk.gate].n}을(를) 쓰러뜨려야 지나갈 수 있다!`);  // 막힌 출구: 살짝 밀어냄
  }
  if (st.ult && (st.ult.t -= dt) <= 0) st.ult = null;
  if (st.banner && (st.banner.t -= dt) <= 0) st.banner = null;
  st.leeB = Math.min(.15, st.leeB + dt * .06);
  P.hp = Math.min(S.mhp, P.hp + dt * ((m.safe ? 8 : .4) + S.mhp * eng('regen') / 100));
  P.mp = Math.min(S.mmp, P.mp + dt * (m.safe ? 8 + S.mmp * .1 : 1 + S.mmp * .008));
  if (keys.A && !nearNpc()) attack();  // 누르고 있으면 연속 공격 (키보드·마우스·폰 모두)
  if (merc) mercAI(dt);
  if (st.hb) tickHunt(dt);
  tickHist(dt);

  const n0 = mapN;
  for (const s of Sh) {
    if (halt > 0 && !s.mine) continue;
    s.x += s.vx * dt; s.y += s.vy * dt; s.l -= dt; if (s.f) by(s, () => s.f(s, dt));
    if (solid(s.x, s.y)) s.l = 0;
    if (s.mine) {
      for (const e of En) if (e.hp > 0 && s.l > 0 && !s.hs.includes(e) && hyp(e.x - s.x, e.y - s.y) < e.r + 4) {
        s.hs.push(e);
        by(s, () => { if (s.sw) gainMp(s.sw); if (s.boom) s.l = 0; else { hit(e, s.d, s.vx / 140, s.vy / 140); if (s.on) s.on(e); if (!s.pierce) s.l = 0; } });
      }
    } else if (st.inv <= 0) { if (hyp(P.x - s.x, P.y - s.y) < 7) { s.l = 0; hurtPlayer(s.d); if (mapN !== n0) return; } }
    else if (st.roll > 0 && (hyp(P.x - s.x, P.y - s.y) < 7 || hyp(st.r0[0] - s.x, st.r0[1] - s.y) < 8)) parry();
    if (s.l <= 0 && s.boom && !s.done) { s.done = 1; by(s, () => explode(s.x, s.y, s.boom, s.d)); }
  }
  Sh = Sh.filter(s => s.l > 0);

  for (const e of En) {
    if (e.ghost || e.hp <= 0) continue;
    e.t -= dt; if (halt > 0) continue;
    e.cd -= dt;
    const T = foeT(e), ex = T.x - e.x, ey = T.y - e.y, d = hyp(ex, ey) || 1, me = T === P ? d : hyp(P.x - e.x, P.y - e.y), sp = e.sp * (e.slow > 0 ? .55 : 1) * dt;
    e.slow -= dt; e.open -= dt; e.oCd -= dt; e.serT -= dt; e.rx -= dt; e.corr -= dt; if (e.el && (e.el.t -= dt) <= 0) e.el = null;
    if (e.dot && e.hp > 0) {
      e.dot.t -= dt;
      if ((e.dot.n -= dt) <= 0) { e.dot.n = .5; e.hp -= e.dot.d; float(e.x + 8, e.y - 4, `${e.dot.d}`, e.dot.c, 8); if (e.hp <= 0) { kill(e); continue; } }
      if (e.dot.t <= 0) e.dot = null;
    }
    if (!e.boss && d < 70 && !e.ag) { e.ag = 1; e.agAt = performance.now(); } else if (d > 120) e.ag = 0;  // 알아챔
    if (e.boss) { const busy = owned('foe', () => bossAI(e, d, dt, me)); if (mapN !== n0) return; if (busy) { if (e.nid && guest()) netPos(e, dt); continue; } }
    else { const busy = owned('foe', () => mobAI(e, T, d, dt)); if (mapN !== n0) return; if (busy) continue; }
    if (e.nid && guest()) netPos(e, dt); else if (d < (e.boss ? 120 : 70)) moveE(e, ex / d * sp, ey / d * sp);
    else {
      if ((e.wt -= dt) <= 0) { e.wt = 1 + Math.random() * 2; const a = Math.random() * 7, go = Math.random() < .6; e.wx = go ? Math.cos(a) : 0; e.wy = go ? Math.sin(a) : 0; }
      moveE(e, e.wx * sp * .4, e.wy * sp * .4);
    }
    if (me < e.r + 6 && e.cd <= 0 && st.inv <= 0) { e.cd = .9; hurtPlayer(e.atk * (e.boss ? .65 : e.act && !e.sum ? .75 : 1)); if (mapN !== n0) return; }  // 보스는 예고 있는 기술이 진짜, 스친 건 약하게
  }
  En = En.filter(e => e.hp > 0);
  if (m.mobs && !(st.hb && En.some(e => e.hb)) && !(st.hb && st.hb.n >= HUNTN) && (st.spawn -= dt) <= 0) { st.spawn = 2; if (En.length < m.mobs.n) spawnMob(); }

  tickLoot(dt);
  for (const f of FX) { if (halt > 0 && f.who === 'foe') continue; if (!f.px && PIX[f.k]) { f.px = 1; owned(f.who, () => PIX[f.k](f)); } if (!LOOT[f.k]) f.t -= dt; if (f.u) { owned(f.who, () => by(f, () => posed(f, () => f.u(f, dt)))); if (MAPS[P.map] !== m) return; } } FX = FX.filter(f => f.t > 0);
  for (const x of Tx) { x.t -= dt; x.y -= (x.max && x.max - x.t < .3 ? 0 : 18) * dt; } Tx = Tx.filter(x => x.t > 0);
}

// ---------- 입력 ----------
// 창(메뉴·대화·타이틀)에서는 늘 UIK, 게임 중에는 설정에서 바꾼 binds. ALT는 덤으로 되는 키라 다른 동작에 쓰면 그쪽이 우선
const UIK = {ArrowUp:'U', KeyW:'U', ArrowDown:'D', KeyS:'D', ArrowLeft:'L', KeyA:'L', ArrowRight:'R', KeyD:'R',
  KeyJ:'A', Space:'A', KeyK:'K', Digit1:'1', Digit2:'2', Digit3:'3', Digit4:'4', Numpad1:'1', Numpad2:'2', Numpad3:'3', Numpad4:'4', KeyQ:'Q', Enter:'M', Escape:'M'};  // e.code 기준이라 한글 입력 상태여도 동작
const ALT = {ArrowUp:'U', ArrowDown:'D', ArrowLeft:'L', ArrowRight:'R', Space:'A', KeyK:'E', Mouse2:'E', Numpad1:'1', Numpad2:'2', Numpad3:'3', Numpad4:'4', Enter:'M', Escape:'M'};
const ACTS = [['1', '스킬 1', 'Digit1'], ['2', '스킬 2', 'Digit2'], ['3', '스킬 3', 'Digit3'], ['4', '스킬 4', 'Digit4'], ['E', '구르기', 'KeyE'], ['A', '공격', 'KeyJ'], ['U', '위로', 'KeyW'], ['D', '아래로', 'KeyS'], ['L', '왼쪽', 'KeyA'], ['R', '오른쪽', 'KeyD'], ['N', '지도', 'KeyM']];
const binds = {}, resetBinds = () => ACTS.forEach(([k, , c]) => { binds[k] = c; });
resetBinds(); try { const d = JSON.parse(localStorage.getItem('xion-keys')); d['4'] ??= ['Digit4', 'KeyR', 'KeyF', 'KeyT', 'KeyG', 'KeyC', 'KeyV', 'KeyB', 'Digit5', 'Digit6', 'Digit7'].find(c => !Object.values(d).includes(c)); if (ACTS.every(([k]) => typeof d[k] === 'string') && new Set(ACTS.map(([k]) => d[k])).size === ACTS.length) for (const [k] of ACTS) binds[k] = d[k]; } catch (e) {}
const gameKey = c => (ACTS.find(([k]) => binds[k] === c) || [ALT[c]])[0];
const KEYN = {ArrowUp:'↑', ArrowDown:'↓', ArrowLeft:'←', ArrowRight:'→', ShiftLeft:'Shift', ShiftRight:'Shift', Mouse1:'휠클릭', Mouse2:'우클릭', Mouse3:'옆버튼1', Mouse4:'옆버튼2', Semicolon:';', Quote:"'", Comma:',', Period:'.', Slash:'/', Backslash:'\\', BracketLeft:'[', BracketRight:']', Minus:'-', Equal:'=', Backquote:'`'};
const keyName = k => KEYN[binds[k]] || binds[k].replace(/^(Key|Digit)/, '').replace('Numpad', 'Num');
function setBind(c) {
  const k = st.bind, nm = q => ACTS.find(a => a[0] === q)[1]; st.bind = null; sfx('sel');
  if (c === 'Escape' || c === 'Enter') return msg('바꾸지 않았다');
  if (!c || /^(Control|Alt|Meta|F\d|Caps|Lang|Context|Unid)/.test(c)) return msg('그 키는 쓸 수 없다');
  const o = ACTS.find(([q]) => q !== k && binds[q] === c); if (o) binds[o[0]] = binds[k];  // 이미 쓰던 키면 서로 맞바꿔 빈 동작이 없게
  binds[k] = c; store('xion-keys', JSON.stringify(binds)); msg(`${nm(k)}: ${keyName(k)}${o ? ` · ${o[1]}: ${keyName(o[0])}` : ''}`);
}
const heldKey = {};  // 누를 때의 동작을 기억했다가 뗄 때 그 동작을 놓음 (중간에 창이 열리거나 키를 바꿔도 안전)
function keyDown(c, repeat) {  // 쓰는 키면 true
  if (st.bind) { if (!repeat) setBind(c); return true; }
  if (mode === 'net' && st.code != null && /^(Digit|Numpad)\d$|^Backspace$/.test(c)) { netDigit(c === 'Backspace' ? '<' : c.at(-1)); return true; }
  const k = mode === 'play' ? gameKey(c) : UIK[c] || gameKey(c); if (!k) return false;
  if (repeat) return true;
  heldKey[c] = k; keys[k] = 1; if (k === 'A' && !c.startsWith('Mouse')) mouse = null; press(k); return true;
}
const keyUp = c => { if (heldKey[c]) keys[heldKey[c]] = 0; delete heldKey[c]; };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey || e.altKey) && !st.bind) return; if (keyDown(e.code, e.repeat)) e.preventDefault(); });
addEventListener('keyup', e => keyUp(e.code));
addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });

function loadGame(i) {
  slot = i; P = SAVES[i]; st = newSt(); mode = 'play'; oneWeapon();
  if (P.v !== 3) {  // 예전 등급제 장비 → 레벨대에 맞는 테마 세트로 변환
    const T = clamp((P.lv - 1) / 6 | 0, 0, 6), cv = it => it && {slot:it.slot, t:Math.max(-1, T - 2 + (it.gr || 0))};
    for (const s of SLOTS) P.eq[s] = cv(P.eq[s]); P.bag = P.bag.map(cv); P.gold = 0;
  }
  gearFix(P); if (P.gf) { delete P.gf; later(0, () => msg('장비가 바뀌었다! 강화는 이제 부위에 붙는다')); }
  if (!P.qr) { P.qr = 1; const n = Math.min(P.q, 24), s = (n / 3 | 0) * 2; if (n) { P.sp = (P.sp || 0) + n; P.pts += s; later(.1, () => msg(`퀘스트 보상이 늘었다! 지난 몫: 스킬P +${n}, 스탯P +${s}`)); } }
  if (P.rs == null) { P.rs = 0; if (P.lv > 1) later(0, () => msg('스탯 효과가 바뀌었다! 메뉴 → 스탯에서 1회 무료 초기화')); }
  P.eng ||= {}; if (P.rune == null && (P.rune = runeOwed())) later(0, () => msg(`각인이 생겼다! 지난 몫 각인석 ${P.rune}개 · 메뉴 → 장비`));
  P.tw = P.tw || 0; if (P.tw >= TOP) P.bosses.ab9 = 1; P.shard = P.shard || 0; if (P.bossDead && !P.tw) later(0, () => msg('이동술사에게 말하면 심연의 탑에 오를 수 있다!'));
  if (P.tw >= TOP && !P.hubs.includes('sky')) later(0, () => msg('새 대륙 아스테라가 열렸다! 이동술사에게 말해 보자'));
  const old = P.v; P.v = 3; P.jt ||= 0; P.jb ||= 0; if (!P.sk) initSkills(P); fixSk(P); if (!P.tr) {  // 스킬을 차수마다 나누기 전의 저장: 모두 돌려받고 새로 고름 (스탯으로 바꿨던 몫도 돌려받고 스탯은 그대로)
    P.tr = 1; initSkills(P); P.sp = spAll(P); later(.1, () => msg(`스킬이 1·2·3차로 새로 나뉘었다! 스킬P ${P.sp}점을 돌려받았으니 메뉴 → 스킬에서 찍자`));
  }
  jobHint();
  if (!P.lab) { P.lab = 1; if (P.q === 22) P.q = 21; }  // 연구소가 생기기 전에 다 깬 세이브: 새 퀘스트부터 이어서
  const pd = st.pend;  // 안내 문구는 맵에 들어간 뒤에
  if (old >= 2 && (MAPS[P.map].nm || MAPS[P.map].job)) goHome(P.home); else if (old >= 2 && MAPS[P.map].tower) enterFloor(P.fl + (P.bosses.tw ? 1 : 0));  // 깬 층에서 저장했으면 다음 층 입구부터
  else if (old >= 2) { enterMap(P.map); if (!free(P.x, P.y, 4)) goHome(MAPS[P.map].spawn ? P.map : P.home); } else { Object.assign(P, {q:0, qa:0, qn:0, bosses:{}, bossDead:0, hubs:[], home:'village'}); goHome('village'); msg('세계가 새로워졌다! 레벨과 장비는 그대로'); }  // 이전 세이브: 지도·퀘스트만 처음부터
  st.pend.push(...pd);
}
function titleKey(k) {
  const n = st.pick ? CLS.length : SAVES.length, del = st.del; st.del = null; sfx('sel');
  if (k === 'U' || k === 'D') st.tc = (st.tc + (k === 'D' ? 1 : n - 1)) % n;
  if (st.pick) {
    if (k === 'L' || k === 'R') st.hc = (st.hc + (k === 'R' ? 1 : HAIR.length - 1)) % HAIR.length;
    if (k === 'A' || k === 'M') { if (SAVES[slot]) slot = Math.max(0, SAVES.indexOf(null)); newGame(st.tc, HAIR[st.hc]); }
    if (k === 'T') { if (SAVES[slot]) slot = Math.max(0, SAVES.indexOf(null)); trialGame(st.tc, HAIR[st.hc]); }
    if (k === 'Y' && JOBS[st.tc]) { if (SAVES[slot]) slot = Math.max(0, SAVES.indexOf(null)); trialGame(st.tc, HAIR[st.hc], 1); }
    if (k === 'Q' && SAVES.some(d => d)) st = titleSt();
  } else if (k === 'A' || k === 'M') { if (SAVES[st.tc]) loadGame(st.tc); else { slot = st.tc; st = {pick:1, tc:0, hc:0}; } }
  else if (k === 'Q' && SAVES[st.tc]) { if (del !== st.tc) st.del = st.tc; else { SAVES[st.tc] = null; store(SLOTK[st.tc], null); if (!SAVES.some(d => d)) { slot = 0; st = titleSt(); } } }  // 두 번 눌러야 지워짐
}
function toTitle() { netEnd(); save(); for (const k in keys) keys[k] = 0; mode = 'title'; st = titleSt(); }

function press(k) {
  if (mode === 'title') return titleKey(k);
  if (mode === 'talk') { if (k === 'A' && st.talk.more) { st.talk.p += 3; st.talk.more = 0; sfx('sel'); } else if (k === 'A' || k === 'M') mode = 'play'; return; }
  if (mode === 'clear') { if (k === 'A') mode = 'play'; return; }
  if (mode === 'menu') return menuKey(k);
  if (mode === 'job') return jobKey(k);
  if (mode === 'net') return netKey(k);
  if (mode === 'warp') {
    const n = warpList().length; sfx('sel');
    if (k === 'U' || k === 'D') st.cur = (st.cur + (k === 'D' ? 1 : n - 1)) % n;
    if (k === 'M' || k === 'Q') mode = 'play';
    if (k === 'A') { mode = 'play'; warpList()[st.cur].f(); }
    return;
  }
  if (k === 'A') { const n = nearNpc(); if (n) n.talk(); else attack(); }
  else if ('1234'.includes(k)) { if (P.sl.length >= k) useSkill(+k - 1); }
  else if (k === 'E') roll();
  else if (k === 'M' && net && net.on && nBoss().length) msg('같이 싸우는 동안에는 메뉴를 열 수 없다');
  else if (k === 'M') { mode = 'menu'; st.cur = 0; st.eng = null; }
  else if (k === 'N') st.mini = !st.mini;
}

// ---------- 메뉴 ----------
const TABS = ['스탯', '장비', '스킬', '퀘스트', '설정'];

function rows() {
  const t = st.tab;
  if (t === 0) return [['str','공격력'], ['def','방어력'], ['spi','정신력']].map(([k, n]) => ({s:`${n}  ${P[k]}${CLS[P.cls].main === k ? ' ★' : ''}`, d:statD(k), plus:P.pts > 0, act:() => { if (P.pts > 0) { P[k]++; P.pts--; } }}))
    .concat({s:`스탯 초기화 (${resetCost() ? resetCost() + '골드' : '1회 무료'})`, c:'#ffe080', d:'찍은 포인트를 모두 돌려받는다', go:1, act:resetStats}, {s:`스킬 초기화 (${P.lv * 20}골드)`, c:'#ffe080', d:'찍은 스킬 포인트를 모두 돌려받는다', go:1, act:resetSkills});
  if (t === 1 && st.eng) return engRows(st.eng);
  if (t === 1) return SLOTS.map(s => ({slot:s, q:() => { st.eng = s; st.cur = 0; }, e:P.eng[s] ? '◆ ' + ENG[s][P.eng[s][0]][0] + ' ' + engS(ENG[s][P.eng[s][0]], P.eng[s][1]) : '', s:P.eq[s] ? nm(P.eq[s]) : `${SLOTN[s]}: -`, c:P.eq[s] && icol(P.eq[s]), it:P.eq[s], act:() => unequip(s), k:() => enhance(s)}))
    .concat(junk().length ? {s:`레어 이하 모두 팔기 (${junk().length}개)`, c:'#ffe080', d:'지금 낀 것보다 좋은 레어 이하는 남긴다', go:1, act:sellJunk} : [])
    .concat(P.bag.map((it, i) => ({s:`  ${nm(it)}`, c:icol(it), it, e:!canWear(it) ? `Lv${wearLv(it)}` : better(it) ? '▲ 더 좋음' : '', act:() => equip(i), q:() => sell(i)})));
  if (t === 2) return mySkills().map((k, i) => ({act:() => upSkill(i), n:x => setSlot(i, x)}));  // 그림은 drawTree
  if (t === 4) return [{s:'저장하고 타이틀로 (캐릭터 바꾸기)', c:'#ffe080', act:toTitle}, netRow()].concat(TOUCH ? [] : ACTS.map(([k, n]) => ({s:n, v:st.bind === k ? '키 입력…' : keyName(k), act:() => { st.bind = k; }})), TOUCH ? [] : [{s:'키 설정 처음으로', act:() => { resetBinds(); store('xion-keys', null); msg('처음 키로 되돌렸다'); }}]);
  const J = JOBS[P.cls] ? [{s:P.jt > 2 ? `전직 완료: ${jobN(P)}` : `${P.jt + 1}차 전직  Lv${JLV[P.jt]}${jobReady() ? ' · 시험 가능!' : ''}`, c:'#c0a0ff', d:P.jt ? JOBS[P.cls][P.jb].d : '르네 마을의 전직관에게 시험을 본다'}] : [];
  const q = QUESTS[P.q]; if (!q) return [...J, {s:'모든 퀘스트 완료!'}, {s:`심연의 탑  최고 ${P.tw}층`, c:'#d8a0ff', d:'이동술사에게 말을 걸면 오를 수 있다'}, {s:`심연의 파편  ${P.shard}개`, c:'#d8a0ff', d:'장비를 +11부터 강화하는 재료. 에픽 이상을 분해해도 나온다'}, ...huntRows()];
  return [...J, P.qa ? {s:`${q.n}  ${prog()}/${q.need}`, d:q.d} : {s:`촌장·장로·안내인에게 말을 걸어보자`}, ...q.rs ? q.rs.split(', ').map((s, i) => ({s:`${i ? '      ' : '보상: '}${s}`, c:'#ffe080'})) : [], {s:prog() >= q.need && P.qa ? '완료! 촌장·장로·안내인에게 보고하자' : '', c:'#9f9'}, ...huntRows()];
}
// 스킬트리 칸의 가운데 위치 (216x236 나무 그림 안)와, 방향마다 커서가 옮겨 갈 가장 가까운 칸
const TPOS = (() => {  // 차수마다 높이 104짜리 한 층. 아래 세 칸 [왼·가운데·오른쪽], 위 네 칸
  const X = [[50, 60], [108, 64], [166, 60], [22, 34], [79, 31], [137, 31], [194, 34]], F = [[1, 0, 2, 7, 3, 6, 8], [4, 18, 5, 19, 9, 10, 20], [21, 12, 11, 13, 22, 23, 14], [24, 15, 27, 16, 25, 26, 17]], o = [];
  F.forEach((l, t) => l.forEach((i, k) => { o[i] = [X[k][0], X[k][1] - t * 104]; })); return o;
})();
const treeUp = () => 312, tierY = t => (3 - t) * 104, tierGo = t => { const i = [0, 18, 12, 15][t]; st.toast = null; sfx('sel'); if (i < P.sk.length) st.cur = i; else if (t < 3) st.cur = [0, 4, 11][t]; else msg('전직하면 열린다'); };
const treeNav = (k, i) => { const [X, Y] = {U:[0, -1], D:[0, 1], L:[-1, 0], R:[1, 0]}[k], [x, y] = TPOS[i]; return TPOS.slice(0, P.sk.length).reduce((b, [u, v], j) => {
  const f = (u - x) * X + (v - y) * Y, s = Math.abs((u - x) * Y) + Math.abs((v - y) * X), c = f + s * 2; return j !== i && f > 4 && s < f * 1.6 && c < b[1] ? [j, c] : b; }, [-1, 1e9])[0]; };
function wheelMenu(d) {  // 목록이나 나무를 굴림
  if (st.tab === 2) { st.tyT = clamp((Math.round(st.tyT / 104) + d) * 104, 0, 312); return; }
  if (st.tab < 3) return;
  st.top = clamp((st.top || 0) + d, 0, Math.max(0, rows().length - LISTN)); st.cur = clamp(st.cur, st.top, st.top + LISTN - 1);
}
function menuKey(k) {
  if (st.cur !== 3 && st.cur !== 4 || k !== 'A') st.rsOk = 0;  // 초기화 확인은 바로 이어서 눌렀을 때만
  sfx('sel'); st.toast = st.bind = null;
  if (k === 'M') { mode = 'play'; save(); return; }
  if (st.tab === 2 && 'UDLR'.includes(k)) { const n = treeNav(k, st.cur); if (n >= 0) { st.cur = n; return; } if (k === 'U' || k === 'D') return; }  // 트리 끝에서 좌우로 더 가면 탭 이동
  if (st.tab === 1 && !st.eng && 'UDLR'.includes(k)) { const n = gearNav(k); if (n >= 0) { st.cur = n; return; } if (k === 'U' || k === 'D') return; }
  if (k === 'L' || k === 'R') { st.tab = (st.tab + (k === 'R' ? 1 : TABS.length - 1)) % TABS.length; st.cur = 0; st.eng = null; return; }
  const R = rows();
  if (k === 'U') st.cur = Math.max(0, st.cur - 1);
  if (k === 'D') st.cur = Math.min(R.length - 1, st.cur + 1);
  const r = R[st.cur];
  if (r && k === 'A' && r.act) r.act();
  if (r && k === 'K' && r.k) r.k();
  if (r && k === 'Q' && r.q) r.q();
  if (r && '1234'.includes(k) && P.sl.length >= k && r.n) r.n(+k - 1);
  st.cur = clamp(st.cur, 0, Math.max(0, rows().length - 1));
}
