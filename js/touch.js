'use strict';
// ---------- 모바일 터치 조작 (키보드와 같은 press/keys를 그대로 씀) ----------
if (typeof matchMedia === 'function') (() => {
  const root = document.body, box = document.createElement('div'); box.id = 'pad';
  const enable = () => { if (!root.classList.contains('touch')) { root.classList.add('touch'); fit(); } };
  if (matchMedia('(hover:none) and (pointer:coarse)').matches) enable();
  addEventListener('touchstart', enable, {passive:true});  // 터치 되는 노트북은 화면을 만졌을 때만 켬

  // 메뉴에서 방향을 누르고 있으면 반복 이동 (공격 연타는 play.js의 update)
  const timers = {};
  const down = k => {
    keys[k] = 1; press(k); clearInterval(timers[k]); let n = 0;
    timers[k] = setInterval(() => {
      n++;
      if ('UD'.includes(k) && mode !== 'play' && mode !== 'title' && n > 2) press(k);
    }, 130);
  };
  const up = k => { keys[k] = 0; clearInterval(timers[k]); };

  const btn = (k, cls, html) => {
    const b = document.createElement('button'); b.className = cls; b.innerHTML = html; b.setAttribute('aria-label', b.textContent); box.append(b);
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); down(k); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { b.classList.remove('on'); up(k); });
    return b;
  };
  const atk = btn('A', 'atk', '공격<i>J</i>');
  atk.addEventListener('pointermove', e => {  // 공격 버튼을 누른 채 끌면 그 방향으로 공격 (안 끌면 가까운 적을 자동 조준)
    if (!atk.hasPointerCapture(e.pointerId)) return;
    const r = atk.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, L = hyp(x, y);
    st.drag = L > r.width * .4 && mode === 'play' ? [x / L, y / L] : null;
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) atk.addEventListener(t, () => { st.drag = null; });
  const uiAt = e => { const r = g.canvas.getBoundingClientRect(); return [(e.clientX - r.left) * VW / r.width, (e.clientY - r.top) * VH / r.height]; };
  g.canvas.addEventListener('pointerdown', e => {  // 버튼·줄 누르기 > 스킬 나무 > 공격
    if (e.button) return;
    const [X, Y] = uiAt(e), h = hotAt(X, Y), x = X - (VW - 240 >> 1), y = Y - (VH - 160 >> 1);
    if (h) return h.f();
    if (mode === 'menu') { st.bind = null; if (st.tab === 2 && x > 12 && x < 228 && y > 22 && y < 126) { tap = {x, y, y0:st.tyT, far:0}; g.canvas.setPointerCapture(e.pointerId); } return; }
    if (e.pointerType === 'mouse' && mode === 'play') { point(e); g.canvas.setPointerCapture(e.pointerId); down('A'); }
  });
  g.canvas.addEventListener('wheel', e => { e.preventDefault(); if (mode === 'menu') wheelMenu(Math.sign(e.deltaY)); else if (mode !== 'play' && mode !== 'talk') press(e.deltaY > 0 ? 'D' : 'U'); }, {passive:false});
  let tap = null;  // 나무는 끌어서 오르내리고, 안 끌고 떼면 그 칸을 누른 것
  g.canvas.addEventListener('pointermove', e => {
    if (!tap) return; const r = g.canvas.getBoundingClientRect(), dy = (e.clientY - r.top) * VH / r.height - (VH - 160 >> 1) - tap.y;
    if (Math.abs(dy) > 5) tap.far = 1; if (tap.far) st.tyT = st.ty = clamp(tap.y0 - dy, 0, TH + treeUp() - TV);
  });
  g.canvas.addEventListener('pointercancel', () => { tap = null; });
  g.canvas.addEventListener('pointerup', () => {
    const t = tap; tap = null; if (!t || t.far || mode !== 'menu' || st.tab !== 2) return;
    const i = TPOS.slice(0, P.sk.length).findIndex(([a, b]) => Math.abs(t.x - 12 - a) < 17 && Math.abs(t.y - 22 + st.ty - treeUp() - b) < 19);
    if (i >= 0) { if (i === st.cur) press('A'); else { st.cur = i; st.toast = null; sfx('sel'); } }
  });
  // 조준경 커서: 검은 테두리를 두른 노란 십자 (32px 넘으면 화면 가장자리에서 기본 커서로 바뀜)
  const CROSS = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const q = c.getContext('2d'); for (const [col, o] of [['#000', 2], ['#ffe040', 0]]) { q.fillStyle = col; for (const [x, y, w, h] of [[15, 3, 3, 9], [15, 21, 3, 9], [3, 15, 9, 3], [21, 15, 9, 3], [15, 15, 3, 3]]) q.fillRect(x - o, y - o, w + o * 2, h + o * 2); } return `url(${c.toDataURL()}) 16 16, crosshair`; })();
  // PC 마우스: 포인터 쪽으로 조준, 왼쪽 버튼을 누르고 있으면 연속 공격
  const point = e => { if (e.pointerType !== 'mouse') return; const c = g.canvas, r = c.getBoundingClientRect(), k = c.width / r.width / WS; mouse = [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  addEventListener('pointermove', e => { point(e); if (e.pointerType !== 'mouse') return; ptr = uiAt(e); g.canvas.style.cursor = hotAt(...ptr) ? 'pointer' : mode === 'play' ? CROSS : ''; });
  document.addEventListener('mouseleave', () => { ptr = null; });
  // 왼쪽 말고 다른 버튼은 키처럼 씀 (왼쪽을 누른 채로도 됨). 오른쪽 클릭 = 구르기
  g.canvas.addEventListener('mousedown', e => { if (e.button && (st.bind || mode === 'play') && keyDown('Mouse' + e.button)) e.preventDefault(); });
  addEventListener('mouseup', e => { if (e.button) { keyUp('Mouse' + e.button); if (e.button > 2 && e.target === g.canvas) e.preventDefault(); } });
  g.canvas.addEventListener('contextmenu', e => e.preventDefault());
  g.canvas.addEventListener('lostpointercapture', () => up('A'));
  addEventListener('blur', () => up('A'));
  const sk = ['1', '2', '3', '4'].map(k => btn(k, 's' + k, `<canvas width="24" height="24"></canvas><b></b><i>${k}</i>`));
  btn('Q', 'q', '판매<i>Q</i>'); btn('K', 'k', '강화<i>K</i>'); const rb = btn('E', 'e', '구르기');
  btn('M', 'menu', '메뉴'); btn('N', 'map', '지도');

  // 조이스틱: 이동 중엔 8방향, 메뉴에선 4방향
  const joy = document.createElement('div'), knob = document.createElement('div'); joy.id = 'joy'; joy.append(knob); box.append(joy);
  let held = '';
  const set = d => { for (const k of 'UDLR') { if (held.includes(k) && !d.includes(k)) up(k); if (!held.includes(k) && d.includes(k)) down(k); } held = d; };
  const move = e => {
    const r = joy.getBoundingClientRect(), R = r.width / 2, x = (e.clientX - r.left) / R - 1, y = (e.clientY - r.top) / R - 1, L = hyp(x, y), s = Math.min(1, .6 / (L || 1));
    knob.style.transform = `translate(${x * s * R}px, ${y * s * R}px)`;
    if (L < .22) return set('');
    if (mode !== 'play') return set(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'R' : 'L') : y > 0 ? 'D' : 'U');
    set((y / L < -.38 ? 'U' : y / L > .38 ? 'D' : '') + (x / L < -.38 ? 'L' : x / L > .38 ? 'R' : ''));
  };
  joy.addEventListener('pointerdown', e => { e.preventDefault(); joy.setPointerCapture(e.pointerId); move(e); });
  joy.addEventListener('pointermove', e => { if (joy.hasPointerCapture(e.pointerId)) move(e); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) joy.addEventListener(t, () => { knob.style.transform = ''; set(''); });

  if (document.documentElement.requestFullscreen) {  // 아이폰은 지원하지 않아 버튼을 숨김
    const f = document.createElement('button'); f.className = 'full'; f.textContent = '전체'; box.append(f);
    f.addEventListener('click', fullTgl);
  }
  root.append(box);

  // 스킬 버튼에 장착한 스킬 이름과 남은 대기시간 표시
  setInterval(() => {
    box.classList.toggle('inmenu', mode === 'menu'); rb.classList.toggle('dim', mode === 'play' && st.rollCd > 0);
    sk.forEach((b, i) => {
      b.style.display = i > 2 && !(P && P.sl && P.sl.length > i && mode !== 'title') ? 'none' : ''; const [cv, tx] = b.children, id = P && P.sl && mode !== 'title' ? P.sl[i] : -1, k = id >= 0 ? mySkills()[id] : null, cd = k && mode === 'play' ? st.scd[id] : 0, n = k ? icoOf(id) : -1, s = cd > 0 ? String(Math.ceil(cd)) : '';
      if (ART.complete && b.n !== n) { b.n = n; const c = cv.getContext('2d'); c.clearRect(0, 0, 24, 24); if (k) icon(n, 0, 0, c); }
      if (tx.textContent !== s) tx.textContent = s;
      b.classList.toggle('dim', !!k && (cd > 0 || !P.sk[id] || P.mp < mpCost(id)) && mode === 'play');
    });
  }, 100);

  addEventListener('contextmenu', e => { if (root.classList.contains('touch')) e.preventDefault(); });
  addEventListener('touchend', () => { try { actx = actx || new AudioContext(); if (actx.state === 'suspended') actx.resume(); } catch (e) {} });  // 모바일은 손을 뗄 때 소리 허용
  document.addEventListener('visibilitychange', () => {  // 앱을 내리면 입력을 풀고 저장 (폰이 탭을 꺼도 진행이 남게)
    if (!document.hidden) return;
    set(''); for (const k in keys) up(k);
    if (P && mode !== 'title') save();
  });
})();
