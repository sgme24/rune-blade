'use strict';
// ---------- 각인 ----------
// 장비가 아니라 부위에 새겨서, 장비를 갈아입어도 남음. P.eng = {부위:[옵션, 레벨]}, P.rune = 각인석 (현상수배와 악몽 보상)
const ENGMAX = 5, ENG = {  // 옵션: [이름, 1레벨당 수치, 단위, 설명]
  weapon:{atk:['공격력', 2, '%', '평타와 스킬 모두'], critD:['치명타 피해', 6, '%', '치명타가 났을 때의 피해'], boss:['보스 피해', 3, '%', '보스에게만 주는 피해']},
  helm:  {skd:['스킬 피해', 3, '%', '스킬만 더 아프게'], cd:['스킬 대기', -2, '%', '스킬을 더 자주'], mpc:['MP 소모', -5, '%', '스킬에 드는 MP']},
  armor: {hp:['최대 HP', 4, '%', '오래 버티기'], cut:['받는 피해', -2, '%', '모든 공격'], regen:['초당 회복', .3, '%', '최대 HP의 비율만큼 계속 회복']},
  boots: {spd:['이동속도', 3, '', '피하기와 쫓아가기'], roll:['구르기 대기', -7, '%', '더 자주 구르기'], after:['구른 뒤 피해', 4, '%', '구르고 나서 2초 동안']},
  neck:  {leech:['피해 흡혈', .3, '%', '초당 최대 HP의 6%까지 회복'], mpr:['평타 MP 회복', 25, '%', '평타를 맞혔을 때'], gold:['골드 획득', 10, '%', '몬스터에게서 얻는 골드']},
  ring:  {crit:['치명타 확률', 2, '%', '모든 공격'], combo:['연타 피해', 3, '%', '30 HIT 이상 이어 갈 때'], low:['위기 피해', 5, '%', 'HP가 절반 아래일 때']},
};
const engS = ([, v, u], l) => `${v > 0 ? '+' : ''}${+(v * l).toFixed(1)}${u}`;
const eng = k => { for (const s of SLOTS) { const e = P.eng?.[s]; if (e && e[0] === k) return ENG[s][k][1] * e[1]; } return 0; };
const engMul = e => 1 + ((e.boss ? eng('boss') : 0) + (st.after > 0 ? eng('after') : 0) + (st.hits >= 30 ? eng('combo') : 0) + (eng('low') && P.hp < stat().mhp / 2 ? eng('low') : 0)) / 100;
const engCost = (s, k) => { const e = P.eng[s]; return e && e[0] === k ? e[1] + 1 : 1; };  // 레벨을 올리면 1~5개, 다른 옵션으로 바꾸면 레벨 그대로 1개
function engrave(s, k) {
  const e = P.eng[s], same = e && e[0] === k, c = engCost(s, k), n = ENG[s][k][0]; if (same && e[1] >= ENGMAX) return msg('이미 최대 레벨이다');
  if (P.rune < c) return msg(`각인석이 부족하다! (${c}개 필요 · 현상수배와 악몽)`);
  P.rune -= c; P.eng[s] = [k, same ? e[1] + 1 : e ? e[1] : 1]; msg(`${SLOTN[s]} 각인: ${n} Lv${P.eng[s][1]}!`); sfx('lvl'); save();
}
const engRows = s => Object.entries(ENG[s]).map(([k, o]) => { const e = P.eng[s], on = e && e[0] === k, l = e ? e[1] : 0, to = on ? l + 1 : l || 1; return {s:`${on ? '◆' : '◇'} ${o[0]}${on ? ` ${engS(o, l)} (Lv${l})` : ''}`, c:on ? '#ffb0ff' : '#fff', d:`${o[3]}${on && l >= ENGMAX ? ' · 최대' : ` · ${on ? '다음' : '새기면'} ${engS(o, to)}`}`, eng:on && l >= ENGMAX ? 0 : engCost(s, k), act:() => engrave(s, k)}; }).concat({s:'← 장비 목록으로', c:'#8df', go:1, d:'', act:() => { st.cur = SLOTS.indexOf(s); st.eng = null; }});
// 각인이 생기기 전에 깬 현상수배와 악몽 몫
const runeOwed = () => HUNTS.filter((_, i) => P.bosses['h' + i]).length + Object.values(P.nm || {}).reduce((a, v) => a + v, 0);
