'use strict';
let last = performance.now();
(function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000);
  if (mode === 'play') { if (freeze > 0) freeze -= dt; else update(dt); } else st.fade = Math.max(0, st.fade - dt);  // 대화·메뉴 중에도 맵 전환 암전은 걷힘
  netTick(dt); last = now; draw(now); requestAnimationFrame(loop);
})(last);
