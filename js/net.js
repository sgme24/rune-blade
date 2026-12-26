'use strict';
// ---------- 친구와 같이 하기 ----------
// 방장(host)이 보스의 체력·위치·기술 순서를 정하고, 손님은 같은 기술을 자기 화면에서 실행함 → 피했는지는 각자 기기에서 판정 (지연 때문에 맞는 일이 없음)
// 친구 캐릭터는 용병처럼 P·st를 바꿔 끼워 그리고, 기술도 다시 실행해 이펙트만 보여 줌 (피해는 0. 진짜 피해는 그 친구 기기가 계산해 방장에게 보냄)
// 모두 방장하고만 이어짐. 보스가 부른 졸개도 방장 것을 함께 봄 (nid: 보스 1~4, 졸개 100~)
// 상대가 게임 코드를 고쳐서 들어올 수 있다고 봄: 받은 값은 전부 범위를 자르고, 보스의 공격력·경험치·보상은 각자 자기 게임의 값만 씀. 내 세이브를 바꾸는 메시지는 없음
const NETV = 10, FAST = 8,  // FAST: 같이 싸우면 보스는 이만큼(초)은 버팀. 이보다 빨리 끝났다는 말은 믿지 않음
  NETMAX = 4, DOWN = 12;
let net = null, allies = [];  // net: {host, peer, code, conns:[{c, id, at, got}], on 전투 중, seq 전투 번호, low 보상만 조금}
let invite = (() => { try { const c = new URLSearchParams(location.search).get('room'); return /^\d{6}$/.test(c) ? c : null; } catch (e) { return null; } })();
const num = v => Number.isFinite(v) ? v : 0, guest = () => !!net && !!net.on && !net.host;
const lim = (k, cap, rate) => { const n = performance.now(), b = (net.lim ||= {})[k] ||= {v:cap, t:n}; b.v = Math.min(cap, b.v + (n - b.t) / 1000 * rate); b.t = n; return b.v >= 1 && !!b.v--; };  // 메시지 도배 막기: 한꺼번에 cap개, 초마다 rate개까지
const inX = v => clamp(num(v), 0, MAPS[P.map].w * TS), inY = v => clamp(num(v), 0, MAPS[P.map].h * TS), dir = (a, b) => { a = clamp(num(a), -1, 1); b = clamp(num(b), -1, 1); const L = hyp(a, b); return L > .1 ? [a / L, b / L] : [0, 1]; };
const NKEY = ['cls', 'hair', 'lv', 'str', 'def', 'spi', 'eq', 'up', 'eng', 'sk', 'sl', 'jt', 'jb'];
const sheet = (p = P, s = st) => ({...Object.fromEntries(NKEY.map(k => [k, p[k]])), bots:s.bots.map(b => [b.k, b.t, b.s, b.a, b.bomb ? 1 : 0])});  // 데리고 들어온 로봇도 함께
function mkAlly(id, d) {  // 남이 보낸 값이라 그림이나 계산이 멈출 만한 것은 걸러 냄
  const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  if (!d || !int(d.cls, 0, CLS.length - 1) || !HAIR.includes(d.hair) || !int(d.jt, 0, 3) || !int(d.jb, 0, 1) || !['lv', 'str', 'def', 'spi'].every(k => int(d[k], 0, 1e6)) || !Array.isArray(d.sk) || !Array.isArray(d.sl) || !d.eq || typeof d.eq !== 'object') return null;
  const n = d.jt ? SKN : 12, eq = {}, up = {}; for (const s of SLOTS) { const it = d.eq[s]; eq[s] = it && int(it.t, 0, SETS.length - 1) && int(it.g, 0, 5) && d.lv >= it.t * 10 ? mkItem(s, it.t, it.g, d.cls) : null; up[s] = d.up && int(d.up[s], 0, 25) ? d.up[s] : 0; }
  const eng = {}; for (const s of SLOTS) { const v = d.eng && d.eng[s]; if (Array.isArray(v) && Object.hasOwn(ENG[s], v[0]) && int(v[1], 1, 5)) eng[s] = [v[0], v[1]]; }
  const p = {cls:d.cls, hair:d.hair, lv:d.lv, str:d.str, def:d.def, spi:d.spi, jt:d.jt, jb:d.jb, eq, up, pity:{}, eng, sk:Array.from({length:n}, (_, i) => int(d.sk[i], 0, 10) ? d.sk[i] : 0), sl:d.sl.filter(i => int(i, 0, n - 1)).slice(0, 4), bosses:{}, bag:[], hubs:[], tr:1, hp:1e9, mp:1e9, map:P.map, x:P.x, y:P.y};
  const o = allies.find(a => a.id === id); if (!o && allies.length >= NETMAX - 1) return null;
  const a = {id, P:p, st:newSt(), n:`${jobN(p)} Lv${p.lv}`, lean:0, net:1, tx:P.x, ty:P.y, h:1, seq:-1};
  for (const b of Array.isArray(d.bots) ? d.bots.slice(0, 5) : []) if (Array.isArray(b) && Object.hasOwn(BOTCAP, b[0])) a.st.bots.push({k:b[0], x:p.x, y:p.y, t:clamp(num(b[1]), 0, BOTT), s:clamp(num(b[2]), 1, 2), a:num(b[3]) % 6.3, cd:.3, fx:1, d:() => 1, ...b[4] && {bomb:() => 1}});
  if (o) { Object.assign(a, {tx:o.tx, ty:o.ty, h:o.h, seq:o.seq}); a.P.x = o.P.x; a.P.y = o.P.y; allies[allies.indexOf(o)] = a; } else allies.push(a);
  return a;
}
const here = a => !!net && net.on && a.seq === net.seq;  // 지금 같은 전투 안에 있는 친구
const nFoe = () => En.filter(e => e.nid && e.hp > 0), nBoss = () => nFoe().filter(e => e.boss);
let nidN = 99; const netSum = m => { if (net && net.on && net.host) m.nid = ++nidN; };  // 방장이 부른 졸개에 번호를 붙임
// 보스가 노리는 사람: 가장 가까운, 쓰러지지 않은 사람. 손님 화면에서는 방장이 알려 준 자리
function foeT(e) {
  if (!net || !net.on || !e.nid) return P;
  if (!net.host) return e.tg || P;
  const l = [P, ...allies.filter(a => here(a) && !(a.st.down > 0)).map(a => a.P)].filter(p => p !== P || !(st.down > 0)); if (!l.length) return P;
  return l.reduce((a, b) => hyp(b.x - e.x, b.y - e.y) < hyp(a.x - e.x, a.y - e.y) ? b : a);
}

// ---------- 연결 ----------
function netLib(f) {  // 통신 코드는 멀티를 켤 때만 읽음
  const N = net; N.beat = setInterval(() => { if (net === N && !N.wait) netAll({t:'z'}); }, 3000);  // 화면을 내려도 이어져 있다는 신호
  if (globalThis.Peer) return f();
  const s = document.createElement('script'); s.src = 'js/lib/peerjs.min.js'; s.onload = f; s.onerror = () => netEnd('통신 코드를 읽지 못했다'); document.head.append(s);
}
const PID = c => 'runeblade-room-' + c;
function netHost() {
  const N = net = {host:1, conns:[], seq:0, wait:'방을 만드는 중…'}; allies = [];
  netLib(() => { if (net !== N) return; const code = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000), p = N.peer = new Peer(PID(code));
    p.on('open', () => { N.code = code; N.wait = null; });
    p.on('connection', c => { if (net === N) netGuest(c); });
    p.on('disconnected', () => setTimeout(() => { if (net === N && !p.destroyed && p.disconnected) p.reconnect(); }, 2000));  // 소개 서버와 끊겨도 이미 이어진 친구는 그대로
    p.on('error', e => { if (net !== N) return; if (e.type === 'unavailable-id' && !N.code) { clearInterval(N.beat); p.destroy(); netHost(); } else if (!N.code) netEnd('방을 만들지 못했다. 인터넷 연결을 확인하자'); }); });
}
let gN = 0;
function netGuest(c) {  // 방장 쪽: 손님이 들어옴
  const o = {c, id:'g' + ++gN, at:performance.now(), got:{}};
  c.on('data', d => { o.at = performance.now(); if (!net) return; if (!lim(o.id, 800, 80)) return net.conns.includes(o) ? netDrop(o) : c.close(); try { hostGot(o, d); } catch (e) { console.warn(e); } });
  c.on('close', () => netDrop(o)); c.on('error', () => netDrop(o));
}
function netJoin(code) {
  const N = net = {host:0, code, conns:[], seq:0, wait:'방을 찾는 중…'}; allies = [];
  netLib(() => { if (net !== N) return; const p = N.peer = new Peer();
    p.on('error', e => { if (net === N && N.wait) netEnd(e.type === 'peer-unavailable' ? '그런 방이 없다. 번호를 확인하자' : '연결하지 못했다. 다른 와이파이나 데이터로 해 보자'); });
    p.on('open', () => { if (net !== N || N.conns.length) return; const c = p.connect(PID(code), {reliable:true, serialization:'json'}), o = {c, id:'host', at:performance.now()}; N.conns = [o];
      c.on('open', () => netTo(o, {t:'hi', v:NETV, P:sheet()}));
      c.on('data', d => { o.at = performance.now(); if (net === N && !lim('all', 2400, 240)) return netEnd('방장이 이상한 신호를 너무 많이 보내 방에서 나왔다'); if (net === N) try { guestGot(d); } catch (e) { console.warn(e); } });
      c.on('close', () => { if (net === N) netEnd('방장과 연결이 끊겼다'); }); });
    setTimeout(() => { if (net === N && N.wait) netEnd('연결하지 못했다. 다른 와이파이나 데이터로 해 보자'); }, 20000); });
}
const netTo = (o, d) => { if (o.c.open) o.c.send(d); };
const netAll = (d, but) => { for (const o of net.conns) if (o !== but) netTo(o, d); };
function netDrop(o) {
  if (!net || !net.conns.includes(o)) return; net.conns.splice(net.conns.indexOf(o), 1); const a = allies.find(a => a.id === o.id); allies = allies.filter(q => q !== a);
  try { o.c.close(); } catch (e) {} if (a) { msg(`${a.n}님이 나갔다`); netAll({t:'x', id:o.id}); }
}
function netEnd(s) {  // 방을 나감. 손님이 전투 중이었으면 거점으로
  const N = net; if (!N) return; const out = guest(); net = null; allies = []; clearInterval(N.beat); if (N.peer) N.peer.destroy();
  if (st.down > 0) { st.down = 0; P.hp = stat().mhp * .5; }
  if (out) { goHome(P.home); mode = 'play'; } if (s) msg(s);
}
function hostGot(o, d) {
  if (!d) return;
  if (d.t === 'hi') {
    if (net.conns.includes(o)) return;
    if (d.v !== NETV) { netTo(o, {t:'no', s:'게임 버전이 다르다. 둘 다 새로고침하자'}); return; }
    if (net.conns.length >= NETMAX - 1) { netTo(o, {t:'no', s:'방이 가득 찼다'}); return; }
    const a = mkAlly(o.id, d.P); if (!a) { netTo(o, {t:'no', s:'캐릭터 정보를 읽지 못했다'}); return; }
    net.conns.push(o); msg(`${a.n}님이 들어왔다!`); sfx('item');
    netTo(o, {t:'in', l:[['host', sheet()], ...allies.filter(q => q !== a).map(q => [q.id, sheet(q.P, q.st)])]}); netAll({t:'h', id:o.id, P:d.P}, o);
    if (net.on && nBoss().length) netTo(o, goMsg()); return;
  }
  if (!net.conns.includes(o)) return;
  if (d.t === 'd') {  // 손님이 준 피해의 누적값
    if (d.q !== net.seq || !net.on) return;
    for (const e of nFoe()) { const v = num(d.l && d.l[e.nid]), g = o.got[e.nid] || 0; if (v > g && En.includes(e)) { o.got[e.nid] = v; e.hp -= v - g; e.hAt = performance.now(); if (e.hp <= 0) kill(e); } }
  } else if (relay(o.id, d)) netAll({...d, id:o.id}, o);
}
function relay(id, d) {  // 캐릭터 정보·움직임·기술: 방장과 손님이 똑같이 처리
  const a = allies.find(a => a.id === id);
  if (d.t === 'h') return lim(id + 'h', 8, .5) && !!mkAlly(id, d.P);
  if (!a) return false;
  if (d.t === 'u') { const far = a.seq !== d.q; Object.assign(a, {tx:inX(d.x), ty:inY(d.y), h:clamp(num(d.h), 0, 1), seq:d.q}); if (far) { a.P.x = a.tx; a.P.y = a.ty; for (const b of a.st.bots) { b.x = a.tx; b.y = a.ty; } } Object.assign(a.st, {walk:!!d.w, down:d.n ? 1 : 0}); if (d.l === 1) a.st.fly = Math.max(a.st.fly, .3); if (d.l === 2) a.st.awT = Math.max(a.st.awT, .6);  // 떠 있는 친구: 소식이 이어지는 동안 떠 보임
    if (d.w) [a.st.fx, a.st.fy] = dir(d.a, d.b); if (d.r && !(a.st.roll > 0)) { a.st.roll = ROLL.t; a.st.rx = a.st.fx; a.st.ry = a.st.fy; } return true; }
  if (d.t === 'e') { if (!lim(id + 'e', 24, 12)) return false; if (here(a) && mode === 'play') playAlly(a, d); return true; }
  return false;
}
function playAlly(a, d) {
  asMerc(() => {
    const S = st, i = P.sl.indexOf(d.i); P.x = a.tx = inX(d.x); P.y = a.ty = inY(d.y); S.drag = dir(d.a, d.b); S.roll = 0;
    if (d.k === 'a') { S.cd = 0; S.ciT = 1; S.ci = (d.i + 3) & 3; attack(); } else if (i >= 0 && P.sk[d.i]) { S.scd.fill(0); P.mp = 1e9; useSkill(i); }
    S.drag = null;
  }, a);
}
function guestGot(d) {
  if (!d) return;
  if (d.t === 'no') return netEnd(d.s === '방이 가득 찼다' ? d.s : '들어가지 못했다. 둘 다 새로고침해 보자');
  if (d.t === 'in') { if (!net.wait) return; net.wait = null; for (const [id, p] of d.l) mkAlly(id, p); msg('방에 들어왔다! 방장이 보스전에 들어가면 함께 간다'); sfx('item'); return; }
  if (net.wait) return;
  if (d.t === 'x') { allies = allies.filter(a => a.id !== d.id); return; }
  if (d.t === 'go') return netGo(d);
  if (d.t === 'bye' || d.t === 'f') { if (guest()) { if (d.t === 'f') netFail(); else { goHome(P.home); mode = 'play'; msg('방장이 떠나 거점으로 돌아왔다'); } } return; }
  if ('bpk'.includes(d.t)) {
    if (!guest() || d.q !== net.seq) return;
    if (d.t === 'b') { En = En.filter(e => !e.nid || e.boss || d.l.some(l => l[0] === e.nid)); for (const [i, x, y, hp, seen, tx, ty, ack, k, L] of d.l) { let e = En.find(e => e.nid === i); if (!e) { if (!(e = netMob(i, k, L, inX(x), inY(y)))) continue; En.push(e); } e.nx = inX(x); e.ny = inY(y); e.tg = {x:inX(tx), y:inY(ty)}; if (seen) e.sn = 1; e.hp = e.last = clamp(num(hp) - Math.max(0, e.tot - num(ack)), 1, e.mh); } return; }
    const e = En.find(e => e.nid === d.i); if (!e) return;
    if (d.t === 'p') { if (Object.hasOwn(PAT, d.n) && lim('p' + e.nid, 5, 1.6)) { e.tg = {x:inX(d.x), y:inY(d.y)}; st.pend.push({t:0, who:'foe', f:() => { if (e.hp > 0) foeCast(e, d.n, !!d.r, !!d.o && Object.hasOwn(BIG, d.n)); }}); } return; }
    e.nk = 1; e.hp = 0; netKill(e); return;
  }
  relay(d.id || 'host', d);
}

// ---------- 전투 ----------
function netMob(i, k, L, x, y) {  // 손님 화면에 방장의 졸개를 만듦
  if (!Number.isInteger(i) || i < 100 || !En.some(e => e.boss && e.minion && e.minion === k && e.mL === L) || En.length >= 24 || ++net.mobs > 200) return null;  // 그 보스가 부르는 졸개만
  const m = mkMon(k, L, x, y); FX.push({k:'poof', x, y, t:.3, max:.3}); return Object.assign(m, {sum:1, nid:i, nx:x, ny:y, tot:0, last:m.hp});
}
const goMsg = () => ({t:'go', q:net.seq, map:P.map, fl:P.fl | 0, nl:P.nl | 0, l:nBoss().map(e => ({nid:e.nid, k:e.k, x:e.x, y:e.y, hp:e.hp, mh:e.mh, raged:e.raged ? 1 : 0, form:e.form | 0}))});
function netHold(e) {  // 방장: 피해를 부풀려 보내도 보스가 곧바로 쓰러지지 않게. 사람이 있을 때만
  const v = net && net.on && net.host && net.conns.length && e.nid && e.boss ? e.mh * (1 - (e.t0 ? performance.now() - e.t0 : 0) / 1000 / FAST) : 0; if (v > 0 && e.hp < v) e.hp = v; return v > 0;
}
function netMap(m) {  // enterMap 끝에서
  if (!net || net.join) return;
  st.down = 0; if (P.hp <= 0) P.hp = 1;
  const B = En.filter(e => e.boss);
  if (net.host && !m.job && !m.hb && B.length) {
    const q = 1 + allies.reduce((a, o) => a + .8 * Math.min(1, o.P.lv / P.lv) ** 2, 0); B.forEach((e, i) => { e.nid = i + 1; e.hp = e.mh = Math.round(e.hp * q); });  // 사람 수와 레벨만큼 단단하게
    net.on = 1; net.seq++; for (const o of net.conns) o.got = {}; if (net.conns.length) netAll(goMsg()); netAll({t:'h', P:sheet()}); return;
  }
  if (net.on) { net.on = 0; if (net.host) netAll({t:'bye'}); }
}
// 아직 스스로 못 가는 곳의 보스는 진행으로 치지 않음 (친구 덕에 이야기를 건너뛰지 않게)
function netLow(m) {
  if (m.nm) return !P.bosses[m.nm] || P.nl > (P.nm?.[m.nm] || 0) + 1;
  if (m.tower) return !P.bossDead || P.fl > P.tw + 1;
  const k = m.boss.k, t = [...THEMES, ...THEMES2].find(t => t.mid === k || t.boss === k); if (P.bosses[k]) return false;
  return t ? !P.hubs.includes(t.id) || k === t.boss && !P.bosses[t.mid] : k === 'void' ? !P.bosses.nebdr : !P.bosses[THEMES.at(-1).boss];
}
function netGo(d) {
  const m = Object.hasOwn(MAPS, d.map) ? MAPS[d.map] : null; if (!m || !m.boss || m.job || m.hb || !Array.isArray(d.l) || !d.l.length || !lim('go', 4, .4)) return;
  st.down = 0; P.fl = clamp(d.fl | 0, 0, TOP); P.nl = clamp(d.nl | 0, 1, NMOD.length); if (m.tower && !m.nm && !P.fl) return;
  net.join = 1; try { goMap(d.map, 1, m.ey); } finally { net.join = 0; }
  mode = 'play'; net.on = 1; net.seq = d.q; net.low = netLow(m); net.t0 = performance.now(); net.did = net.mobs = 0; P.hp = stat().mhp; P.mp = stat().mmp;
  const y = P.y + [-14, 14, 28][allies.length % 3]; if (free(P.x + 12, y, 5)) { P.x += 12; P.y = y; }
  let B = En.filter(e => e.boss); if (!B.length) B = [mkMon(m.boss.k, 1, m.boss.x * TS + 8, m.boss.y * TS + 8)];  // 보스는 내 게임에서 만들고, 자리·체력·모습만 방장 것
  En = B.map((e, i) => { const o = d.l.find(o => o && o.nid === i + 1 && o.k === e.k); if (!o) return null;
    const mh = clamp(num(o.mh), 1, e.mh * 8), x = inX(o.x), y = inY(o.y); return Object.assign(e, {nid:i + 1, x, y, nx:x, ny:y, mh, hp:clamp(num(o.hp), 1, mh), tot:0, raged:o.raged ? 1 : 0}, e.forms && {form:clamp(o.form | 0, 0, e.forms.length - 1)}); }).filter(e => e);
  for (const e of En) e.last = e.hp;
  net.conns.forEach(o => netTo(o, {t:'h', P:sheet()})); save();
  st.pend.push({t:.5, f:() => msg(net && net.low ? '아직 못 가는 곳이라 경험치와 골드만 받는다' : `${m.name}! 친구와 함께 싸운다`)});
}
function netKill(e) {  // 손님이 받는 보상. 보스가 쓰러졌다는 말만으로 레벨이나 진행이 오르지 않게, 실제로 싸웠을 때만
  if (!e.boss) { if (!net.low && net.mobs <= 60) return kill(e); corpse(e); return sfx('kill'); }
  const no = performance.now() - net.t0 < FAST * 750 ? '너무 빨리 끝나 보상이 없다' : !net.did ? '보스를 때리지 않아 보상이 없다' : ''; if (!no && !net.low) return kill(e);
  const key = [P.map, P.fl, P.nl, e.nid].join(), paid = net.paid ||= {}; let s = no || '이 방에서 이미 받은 보상이다'; corpse(e); sfx('kill');
  if (!no && !paid[key]) { const n = Math.min(xpOf(e), need()), g = 100 * P.lv; paid[key] = 1; gainXp(n); P.gold += g; dropGold(e, g); s = `경험치 +${n} · ${g}골드`; }
  if (!nBoss().length) { En = En.filter(o => !o.sum); rest(); msg(`${e.n} 격파! ${s}`); }
}
function netFail() { net.on = 0; st.down = 0; rest(); goHome(P.home); mode = 'talk'; say('시스템', '모두 쓰러졌다... (잃은 것은 없다. 방은 그대로이니 다시 도전할 수 있다)'); }
function netDown() {  // 같이 싸울 때는 쓰러져도 잠시 뒤 일어남
  if (!net || !net.on || !nBoss().length) return false;
  st.down = DOWN; P.hp = 1; st.buff = st.guard = st.focus = st.swift = st.roll = 0; msg('쓰러졌다! 친구가 곁에 오면 빨리 일어난다'); return true;
}
function netLink(lk) {  // 손님이 문에 닿았을 때: 앞문은 방장을 기다리고, 들어온 문으로는 나감
  if (!guest()) return false;
  if (lk.x > 0) { P.x -= st.fx * 6; P.y -= st.fy * 6; if (!st.toast) msg('방장이 다음으로 가면 함께 간다. 나가려면 들어온 문으로'); return true; }
  netAll({t:'u', x:P.x, y:P.y, h:1, q:-1}); goHome(P.home); return true;
}
function netPos(e, dt) {  // 손님 화면의 보스를 방장 쪽 자리로 부드럽게
  if (e.jt > 0 || e.dash > 0 || e.psi > 0) return; const x = e.nx - e.x, y = e.ny - e.y, q = hyp(x, y) > 90 ? 1 : Math.min(1, dt * 10); e.x += x * q; e.y += y * q;
}
let netT = 0;
function netTick(dt) {  // 매 프레임 (창이 열려 있어도)
  if (invite && mode === 'play' && !net) { const c = invite; invite = null; netJoin(c); }
  if (!net) return; const now = performance.now();
  for (const o of [...net.conns]) if (!net.wait && now - o.at > 15000) { if (net.host) netDrop(o); else return netEnd('방장과 연결이 끊겼다'); }
  if (net.on && mode === 'play') {
    for (const a of allies) if (here(a)) { const q = Math.min(1, dt * 12); a.P.map = P.map; a.P.x += (a.tx - a.P.x) * q; a.P.y += (a.ty - a.P.y) * q; if (freeze <= 0) asMerc(() => { const n = st.down; tickSt(dt); st.down = n; }, a); }
    if (st.down > 0) {
      const by = allies.some(a => here(a) && !a.st.down && hyp(a.P.x - P.x, a.P.y - P.y) < 34); st.down -= dt * (by ? 4 : 1); P.hp = 1; st.inv = .3; st.sw = st.atk = 0;
      if (st.down <= 0 || !nBoss().length) { st.down = 0; P.hp = stat().mhp * .5; st.inv = 2; ringFx(P.x, P.y, 40, '#80ffb0', .6); msg('다시 일어났다!'); sfx('lvl'); }
      else if (net.host && allies.every(a => !here(a) || a.st.down)) { netAll({t:'f'}); return netFail(); }
    }
    if (!net.host) { for (const e of En) if (e.nid && e.hp > 0) { if (e.hp < e.last) { e.tot += e.last - e.hp; if (e.boss) net.did = 1; } e.last = e.hp; } }
    else for (const e of nBoss()) { if (e.seen) e.t0 ||= performance.now(); netHold(e); }
  }
  if ((netT -= dt) > 0) return; netT = .07;
  if (net.on && mode !== 'title') {
    netAll({t:'u', q:net.seq, x:Math.round(P.x), y:Math.round(P.y), h:+(P.hp / stat().mhp).toFixed(2), w:st.walk ? 1 : 0, a:+st.fx.toFixed(2), b:+st.fy.toFixed(2), r:st.roll > 0 ? 1 : 0, n:st.down > 0 ? 1 : 0, l:st.fly > 0 ? 1 : air() ? 2 : 0});
    const B = nFoe(); if (!nBoss().length) return;
    if (net.host) for (const o of net.conns) netTo(o, {t:'b', q:net.seq, l:B.map(e => { const T = foeT(e); return [e.nid, Math.round(e.x), Math.round(e.y), Math.round(e.hp), e.seen ? 1 : 0, Math.round(T.x), Math.round(T.y), o.got[e.nid] || 0, ...e.boss ? [] : [e.k, e.L]]; })});
    else netAll({t:'d', q:net.seq, l:Object.fromEntries(B.map(e => [e.nid, Math.round(e.tot)]))});
  }
}
const netPat = (e, n, r, o) => { if (net && net.on && net.host && e.nid) { const T = foeT(e); netAll({t:'p', q:net.seq, i:e.nid, n, r:r ? 1 : 0, o:o ? 1 : 0, x:T.x, y:T.y}); } };
const netAct = (k, i, x = P.x, y = P.y) => { if (net && net.on && !ally) netAll({t:'e', k, i, x:Math.round(x), y:Math.round(y), a:+st.ax.toFixed(3), b:+st.ay.toFixed(3)}); };

// ---------- 창 ----------
const netRow = () => ({s:net ? `친구와 같이 하기 (${allies.length + 1}명)` : '친구와 같이 하기', c:'#80e0c0', d:'방 번호로 모여 보스전을 함께', act:() => { mode = 'net'; st.code = null; st.toast = null; }});
function netKey(k) { if (k === 'M' || k === 'Q') { if (st.code != null) st.code = null; else mode = 'play'; sfx('sel'); } else if (k === 'A' && st.code != null) netEnter(); }
function netDigit(c) { if (st.code == null) return; sfx('sel'); if (c === '<') st.code = st.code.slice(0, -1); else if (st.code.length < 6) st.code += c; if (st.code.length === 6 && c !== '<') netEnter(); }
function netEnter() { if (st.code.length !== 6) return msg('방 번호 6자리를 누르자'); const c = st.code; st.code = null; netJoin(c); }
function netShare() {  // 링크를 연 친구는 캐릭터를 고르면 바로 들어옴
  const u = location.protocol === 'file:' ? net.code : location.href.split(/[?#]/)[0] + '?room=' + net.code, old = () => prompt('이 링크를 친구에게 보내세요', u);
  if (TOUCH && navigator.share) navigator.share({url:u}).catch(e => { if (e.name !== 'AbortError') old(); }); else if (navigator.clipboard) navigator.clipboard.writeText(u).then(() => msg('초대 링크를 복사했다!'), old); else old();
}
function drawNet() {
  frame(VW - 240 >> 1, VH - 160 >> 1); panel(20, 6, 200, 148); mbtn('X', 203, 9, 14, () => press('M'), '#7a3030'); tx('친구와 같이 하기', 120, 20, '#8df', 10, 'center');
  if (!net && st.code != null) {
    tx('방 번호 6자리', 120, 34, '#ccc', 8, 'center'); tx((st.code + '······').slice(0, 6).split('').join(' '), 120, 50, '#ffe080', 14, 'center');
    [...'123456789<0'].forEach((c, i) => mbtn(c === '<' ? '지움' : c, 60 + i % 3 * 41, 58 + (i / 3 | 0) * 19, 38, () => netDigit(c), c === '<' ? '#5a3030' : '#80604c', 16)); mbtn('입장', 142, 115, 38, () => press('A'), '#2f7a50', 16);
  } else if (!net) {
    ['2~4명이 보스전, 심연의 탑, 악몽을 함께해요.', '방장이 보스 방에 들어가면 모두 따라가요.', '이야기와 마을은 각자 진행해요.'].forEach((s, i) => tx(s, 120, 40 + i * 13, '#cde', 8, 'center'));
    mbtn('방 만들기', 40, 84, 76, netHost, '#2f7a50', 20); mbtn('방 들어가기', 124, 84, 76, () => { st.code = ''; }, '#80604c', 20);
    tx('같은 방 친구끼리는 서로의 IP 주소를 알 수 있어요.', 120, 122, '#9ab', 7, 'center'); tx('아는 친구하고만 하세요.', 120, 132, '#9ab', 7, 'center');
  } else if (net.wait) { tx(net.wait, 120, 76, '#ffe080', 10, 'center'); mbtn('취소', 90, 100, 60, () => netEnd(), '#5a3030', 16); }
  else {
    tx('방 번호', 120, 34, '#ccc', 8, 'center'); tx(net.code, 120, 52, '#ffe080', 18, 'center');
    [`나: ${jobN(P)} Lv${P.lv}`, ...allies.map(a => (a.id === 'host' ? '방장: ' : '') + a.n)].forEach((s, i) => tx(s, 120, 68 + i * 12, i ? '#9fe8d0' : '#fff', 9, 'center'));
    if (net.host) mbtn('초대 링크 보내기', 32, 120, 104, netShare, '#2f7a50', 17); mbtn('방 나가기', net.host ? 142 : 86, 120, 68, () => netEnd('방에서 나왔다'), '#5a3030', 17);
    tx(net.host ? '이제 보스 방이나 탑으로 들어가면 돼요' : '방장이 보스전에 들어가면 함께 가요', 120, 148, '#ff8', 8, 'center');
  }
  if (st.toast) { rbox(22, 100, 196, 15, 5, '#000d'); tx(st.toast.s, 120, 110, '#9f9', 8, 'center'); }
}
function drawAlly(a, cx, cy, now) { const l = lean; lean = a.lean; asMerc(() => drawPlayer(cx, cy, now), a); a.lean = lean; lean = l; }
function drawAllyName(a, cx, cy) { const x = a.P.x - cx, y = a.P.y - cy - 22 - (air(a.st, a.P) ? a.st.fly > 0 ? 20 : 11 : 0); tx(a.st.down ? `${a.n} (쓰러짐)` : a.n, x, y, a.st.down ? '#ff9a9a' : '#9fe8d0', 7, 'center'); g.fillStyle = '#000a'; g.fillRect(x - 11, y + 2, 22, 3); g.fillStyle = '#60e080'; g.fillRect(x - 10, y + 2.5, 20 * a.h, 2); }
