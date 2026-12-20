'use strict';

/* ============================================================
   CHARACTER_ASSETS — 캐릭터 그림을 쉽게 바꾸는 설정
   ------------------------------------------------------------
   민호님이 캐릭터 이미지를 이 폴더(예: mini-apps/sian-play-school/assets/)에
   넣고 아래에 상대 경로만 적으면 앱 전체에서 그 이미지로 바뀝니다.
   · null 이면 앱에 내장된 고유 SVG 캐릭터가 그려집니다.
   · 숫자 블록은 numberBlocks 안에 1~30 경로를 하나씩 넣을 수 있어요.
     예: numberBlocks: { 1: "assets/number-1.png", 2: "assets/number-2.png" }
   ============================================================ */
const CHARACTER_ASSETS = {
  pinky: null,   // 예: "assets/pinky.png"   (분홍 돼지 친구 핑키)
  popo: null,    // 예: "assets/popo.png"    (분홍 돼지 친구 포포)
  dino: null,    // 예: "assets/dino.png"    (귀여운 공룡 디노)
  numberBlocks: {
    // 1: "assets/number-1.png", 2: "assets/number-2.png", ... 30: "assets/number-30.png"
  }
};

/* ============================================================
   1. 작은 도우미들
   ============================================================ */
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
/* 마지막 글자의 받침 유무로 을/를, 은/는 을 고릅니다 */
function krObjectParticle(word) {
  const ch = String(word).slice(-1);
  const code = ch.charCodeAt(0);
  if (code >= 0xAC00 && code <= 0xD7A3) return (code - 0xAC00) % 28 > 0 ? '을' : '를';
  return '를';
}
function krTopicParticle(word) {
  const ch = String(word).slice(-1);
  const code = ch.charCodeAt(0);
  if (code >= 0xAC00 && code <= 0xD7A3) return (code - 0xAC00) % 28 > 0 ? '은' : '는';
  return '는';
}
function bumpEl(el) {
  if (!el) return;
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
  later(() => el.classList.remove('bump'), 360);
}

/* ---------- 빠른 탭: pointerdown 즉시 반응 (click 손 떼기 대기 100~250ms 제거) ----------
   터치 기기에서 click 은 손가락을 뗀 뒤에야 발생합니다. 음성·선택 버튼은 pointerdown 에서
   즉시 fn 을 실행하고, 같은 제스처의 뒤따르는 click 은 450ms 안에 오면 중복 무시합니다.
   키보드/접근성 click(pointerdown 이 앞서지 않은 click)은 그대로 정상 동작합니다.
   fn 이 false 를 돌려주면(위임 컨테이너에서 대상이 없음/비활성) 이번 포인터는 처리하지 않음으로 봅니다. */
const FAST_TAP_DEDUPE_MS = 450;
function onFastTap(el, fn) {
  if (!el || typeof el.addEventListener !== 'function') return;
  let downAt = 0;
  let pointerPending = false;
  let clearTimer = 0;
  const nowMs = () => (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  el.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    if (el.disabled) return;
    if (el.getAttribute && el.getAttribute('aria-disabled') === 'true') return;
    const r = fn(ev);
    if (r === false) return;
    downAt = nowMs();
    pointerPending = true;
    if (clearTimer) clearTimeout(clearTimer);
    clearTimer = setTimeout(() => { clearTimer = 0; pointerPending = false; downAt = 0; }, 1200);
  });
  el.addEventListener('click', (ev) => {
    const now = nowMs();
    if (pointerPending || (downAt && now - downAt < FAST_TAP_DEDUPE_MS)) {
      pointerPending = false;
      downAt = 0;
      if (clearTimer) { clearTimeout(clearTimer); clearTimer = 0; }
      if (ev.cancelable) ev.preventDefault();
      return;
    }
    fn(ev);
  });
}

/* 예약된 타이머: 화면을 벗어나면 한 번에 정리한다 */
const pendingTimers = new Set();
function later(fn, ms) {
  const id = setTimeout(() => { pendingTimers.delete(id); fn(); }, ms);
  pendingTimers.add(id);
  return id;
}
function cancelLater(id) {
  if (!id) return;
  clearTimeout(id);
  pendingTimers.delete(id);
}
function clearPendingTimers() {
  pendingTimers.forEach((id) => clearTimeout(id));
  pendingTimers.clear();
}

const ART = {
apple: `
  <path d="M50 32 C36 18 12 26 14 50 C16 72 34 88 50 88 C66 88 84 72 86 50 C88 26 64 18 50 32 Z" fill="#FF5A6E"/>
  <path d="M50 32 C50 22 53 16 60 11" fill="none" stroke="#7A4B2A" stroke-width="4.5"/>
  <path d="M58 20 C66 8 82 8 88 16 C80 28 64 28 58 20 Z" fill="#6CCB7A"/>
  <ellipse cx="31" cy="44" rx="7" ry="11" transform="rotate(25 31 44)" fill="#FF9AA6" stroke="none" opacity=".8"/>
`,
banana: `
  <path d="M16 36 C20 64 44 84 74 84 C82 84 86 78 82 72 C58 72 40 58 32 32 C28 22 15 25 16 36 Z" fill="#FFE066"/>
  <path d="M76 84 C82 84 86 80 86 74 L82 72 L72 82 Z" fill="#8B5E3C"/>
  <path d="M26 38 C30 54 44 68 62 74" fill="none" stroke="#F2C53D" stroke-width="3"/>
`,
cat: `
  <path d="M24 38 L26 12 L48 26 Z" fill="#FFB36B"/>
  <path d="M76 38 L74 12 L52 26 Z" fill="#FFB36B"/>
  <path d="M30 30 L31 20 L40 26 Z" fill="#FF9CB8" stroke="none"/>
  <path d="M70 30 L69 20 L60 26 Z" fill="#FF9CB8" stroke="none"/>
  <ellipse cx="50" cy="56" rx="32" ry="28" fill="#FFB36B"/>
  <path d="M34 34 L36 40 M42 31 L43 38 M58 31 L57 38 M66 34 L64 40" stroke="#E8893A" stroke-width="3" fill="none"/>
  <circle cx="38" cy="54" r="4.6" fill="#40304D" stroke="none"/>
  <circle cx="62" cy="54" r="4.6" fill="#40304D" stroke="none"/>
  <circle cx="39.5" cy="52.5" r="1.6" fill="#fff" stroke="none"/>
  <circle cx="63.5" cy="52.5" r="1.6" fill="#fff" stroke="none"/>
  <path d="M47 62 L53 62 L50 66 Z" fill="#FF7FA8" stroke="none"/>
  <path d="M50 66 Q46 72 41 68 M50 66 Q54 72 59 68" fill="none" stroke-width="2.6"/>
  <circle cx="27" cy="64" r="5" fill="#FF8FB0" stroke="none" opacity=".55"/>
  <circle cx="73" cy="64" r="5" fill="#FF8FB0" stroke="none" opacity=".55"/>
  <path d="M16 58 L26 60 M16 68 L26 66 M84 58 L74 60 M84 68 L74 66" stroke-width="2.2" fill="none"/>
`,
dog: `
  <ellipse cx="20" cy="52" rx="11" ry="22" transform="rotate(14 20 52)" fill="#B87B4C"/>
  <ellipse cx="80" cy="52" rx="11" ry="22" transform="rotate(-14 80 52)" fill="#B87B4C"/>
  <ellipse cx="50" cy="56" rx="30" ry="28" fill="#E9B27C"/>
  <ellipse cx="50" cy="68" rx="17" ry="12" fill="#FFF1DC"/>
  <circle cx="38" cy="48" r="4.6" fill="#40304D" stroke="none"/>
  <circle cx="62" cy="48" r="4.6" fill="#40304D" stroke="none"/>
  <circle cx="39.5" cy="46.5" r="1.6" fill="#fff" stroke="none"/>
  <circle cx="63.5" cy="46.5" r="1.6" fill="#fff" stroke="none"/>
  <ellipse cx="50" cy="61" rx="6" ry="4.5" fill="#40304D" stroke="none"/>
  <path d="M50 65 L50 70 M50 70 Q45 76 40 71 M50 70 Q55 76 60 71" fill="none" stroke-width="2.6"/>
  <path d="M47 73 Q50 86 53 73 Z" fill="#FF7FA8" stroke-width="2.6"/>
  <ellipse cx="62" cy="60" rx="6" ry="4" fill="#D89A62" stroke="none" opacity=".6"/>
`,
ball: `
<circle cx="50" cy="52" r="34" fill="#FFFDF8"/><path d="M 50 40.5 L 60.9 48.4 L 56.8 61.3 L 43.2 61.3 L 39.1 48.4 Z" fill="#40304D"/><path d="M 58.2 40.7 L 54.8 30.1 L 63.8 23.5 L 72.8 30.1 L 69.4 40.7 Z" fill="#40304D" stroke="none"/><path d="M 63.3 56.3 L 72.3 49.8 L 81.4 56.3 L 77.9 66.9 L 66.8 66.9 Z" fill="#40304D" stroke="none"/><path d="M 50 66 L 59 72.6 L 55.6 83.2 L 44.4 83.2 L 41 72.6 Z" fill="#40304D" stroke="none"/><path d="M 36.7 56.3 L 33.2 66.9 L 22.1 66.9 L 18.6 56.3 L 27.7 49.8 Z" fill="#40304D" stroke="none"/><path d="M 41.8 40.7 L 30.6 40.7 L 27.2 30.1 L 36.2 23.5 L 45.2 30.1 Z" fill="#40304D" stroke="none"/><line x1="50" y1="40.5" x2="50" y2="18" stroke="#40304D" stroke-width="2.6"/><line x1="60.9" y1="48.4" x2="82.3" y2="41.5" stroke="#40304D" stroke-width="2.6"/><line x1="56.8" y1="61.3" x2="70" y2="79.5" stroke="#40304D" stroke-width="2.6"/><line x1="43.2" y1="61.3" x2="30" y2="79.5" stroke="#40304D" stroke-width="2.6"/><line x1="39.1" y1="48.4" x2="17.7" y2="41.5" stroke="#40304D" stroke-width="2.6"/><circle cx="50" cy="52" r="34" fill="none" stroke="#40304D" stroke-width="3.4"/><path d="M 24 34 C 30 22 42 17 52 18" fill="none" stroke="#D8D2E4" stroke-width="2.4" stroke-linecap="round"/>
`,
car: `
  <path d="M12 68 L12 56 C12 48 18 44 26 44 L36 44 C42 32 52 28 64 28 C74 28 82 34 87 46 L90 52 C94 54 94 62 90 68 Z" fill="#FF6F7D"/>
  <path d="M43 44 C47 36 54 33 62 33 C69 33 74 37 77 44 Z" fill="#BFE8FF"/>
  <line x1="58" y1="33" x2="58" y2="44" stroke-width="2.6"/>
  <path d="M14 58 L36 58" stroke="#FF9AA6" stroke-width="3" fill="none"/>
  <circle cx="30" cy="68" r="10" fill="#40304D" stroke="none"/>
  <circle cx="72" cy="68" r="10" fill="#40304D" stroke="none"/>
  <circle cx="30" cy="68" r="4.5" fill="#E8E2F0" stroke="none"/>
  <circle cx="72" cy="68" r="4.5" fill="#E8E2F0" stroke="none"/>
  <circle cx="87" cy="57" r="3.5" fill="#FFE066" stroke-width="2"/>
`,
sun: `
  <g fill="#FFC83D">
    <path d="M46 12 Q50 4 54 12 Q54 20 50 23 Q46 20 46 12 Z" transform="rotate(0 50 52)"/>
    <path d="M46 12 Q50 4 54 12 Q54 20 50 23 Q46 20 46 12 Z" transform="rotate(45 50 52)"/>
    <path d="M46 12 Q50 4 54 12 Q54 20 50 23 Q46 20 46 12 Z" transform="rotate(90 50 52)"/>
    <path d="M46 12 Q50 4 54 12 Q54 20 50 23 Q46 20 46 12 Z" transform="rotate(135 50 52)"/>
    <path d="M46 12 Q50 4 54 12 Q54 20 50 23 Q46 20 46 12 Z" transform="rotate(180 50 52)"/>
    <path d="M46 12 Q50 4 54 12 Q54 20 50 23 Q46 20 46 12 Z" transform="rotate(225 50 52)"/>
    <path d="M46 12 Q50 4 54 12 Q54 20 50 23 Q46 20 46 12 Z" transform="rotate(270 50 52)"/>
    <path d="M46 12 Q50 4 54 12 Q54 20 50 23 Q46 20 46 12 Z" transform="rotate(315 50 52)"/>
  </g>
  <circle cx="50" cy="52" r="25" fill="#FFD65A"/>
  <path d="M37 50 Q41 45 45 50 M55 50 Q59 45 63 50" fill="none" stroke-width="3"/>
  <path d="M42 60 Q50 68 58 60" fill="none" stroke-width="3"/>
  <circle cx="34" cy="59" r="4.5" fill="#FF9A6B" stroke="none" opacity=".6"/>
  <circle cx="66" cy="59" r="4.5" fill="#FF9A6B" stroke="none" opacity=".6"/>
`,
moon: `
  <path d="M64 14 C44 22 34 42 42 62 C48 76 64 84 80 82 C68 74 60 62 60 48 C60 34 66 22 76 16 C72 13 68 12 64 14 Z" fill="#FFE98A"/>
  <path d="M48 50 Q52 56 58 52" fill="none" stroke-width="3"/>
  <path d="M50 64 Q54 68 58 64" fill="none" stroke-width="2.6"/>
  <circle cx="46" cy="60" r="4" fill="#FF9A6B" stroke="none" opacity=".6"/>
  <path d="M76 24 L78 30 L84 32 L78 34 L76 40 L74 34 L68 32 L74 30 Z" fill="#FFD65A" stroke="none"/>
  <path d="M86 56 L87.5 60 L91 61.5 L87.5 63 L86 67 L84.5 63 L81 61.5 L84.5 60 Z" fill="#FFD65A" stroke="none"/>
`,
tree: `
  <path d="M44 60 L42 88 L58 88 L56 60 Z" fill="#B6774A"/>
  <path d="M28 54 C14 54 10 38 22 30 C20 16 38 10 46 20 C54 8 76 12 74 28 C90 30 92 50 78 56 C78 70 60 74 52 64 C44 74 26 70 28 54 Z" fill="#6CCB7A"/>
  <circle cx="36" cy="42" r="5" fill="#FF5A6E" stroke="none"/>
  <circle cx="62" cy="48" r="5" fill="#FF5A6E" stroke="none"/>
  <circle cx="50" cy="30" r="4.5" fill="#FF5A6E" stroke="none"/>
  <path d="M39 53 C46 44 58 44 68 52" fill="none" stroke="#4FAE63" stroke-width="3"/>
`,
fish: `
  <ellipse cx="14" cy="26" rx="5" ry="5" fill="#BFE8FF" stroke="none" opacity=".9"/>
  <ellipse cx="22" cy="14" rx="3.5" ry="3.5" fill="#BFE8FF" stroke="none" opacity=".9"/>
  <path d="M20 52 C28 32 54 26 72 40 C80 46 84 50 88 52 C84 54 78 60 70 68 C54 80 28 72 20 52 Z" fill="#FF9F4A"/>
  <path d="M84 52 L97 38 L97 66 Z" fill="#FF7F3F"/>
  <path d="M46 34 C52 22 64 22 68 34" fill="#FFD65A"/>
  <circle cx="33" cy="48" r="5.5" fill="#fff" stroke-width="2.4"/>
  <circle cx="34" cy="48" r="2.6" fill="#40304D" stroke="none"/>
  <path d="M24 58 Q30 62 36 58" fill="none" stroke-width="2.6"/>
  <path d="M52 44 Q58 52 52 60 M62 46 Q67 52 62 58" fill="none" stroke="#FFD1A6" stroke-width="3"/>
`,
butterfly: `
  <ellipse cx="32" cy="40" rx="20" ry="17" transform="rotate(-18 32 40)" fill="#FF8FC7"/>
  <ellipse cx="68" cy="40" rx="20" ry="17" transform="rotate(18 68 40)" fill="#FF8FC7"/>
  <ellipse cx="36" cy="66" rx="14" ry="13" transform="rotate(15 36 66)" fill="#FFD65A"/>
  <ellipse cx="64" cy="66" rx="14" ry="13" transform="rotate(-15 64 66)" fill="#FFD65A"/>
  <circle cx="26" cy="36" r="4.5" fill="#FFF8EF" stroke="none"/>
  <circle cx="74" cy="36" r="4.5" fill="#FFF8EF" stroke="none"/>
  <circle cx="38" cy="67" r="3.5" fill="#FF8FC7" stroke="none"/>
  <circle cx="62" cy="67" r="3.5" fill="#FF8FC7" stroke="none"/>
  <rect x="46" y="40" width="8" height="40" rx="4" fill="#8B6BB0"/>
  <path d="M50 40 C46 30 40 26 34 24 M50 40 C54 30 60 26 66 24" fill="none" stroke-width="3"/>
  <circle cx="34" cy="24" r="3" fill="#40304D" stroke="none"/>
  <circle cx="66" cy="24" r="3" fill="#40304D" stroke="none"/>
`,
cucumber: `
  <g transform="rotate(-28 50 52)">
    <rect x="10" y="40" width="80" height="24" rx="12" fill="#6FBF5E"/>
    <path d="M22 44 C36 41 60 41 78 44" fill="none" stroke="#A7E08F" stroke-width="3"/>
    <circle cx="28" cy="56" r="1.8" fill="#4E9E4E" stroke="none"/>
    <circle cx="42" cy="52" r="1.8" fill="#4E9E4E" stroke="none"/>
    <circle cx="56" cy="57" r="1.8" fill="#4E9E4E" stroke="none"/>
    <circle cx="70" cy="52" r="1.8" fill="#4E9E4E" stroke="none"/>
    <path d="M90 52 L97 52" stroke="#4E9E4E" stroke-width="5"/>
  </g>
`,
milk: `
  <path d="M60 27 L74 8" fill="none" stroke="#FF7FA8" stroke-width="5"/>
  <path d="M28 40 L40 20 L60 20 L72 40 Z" fill="#BFE8FF"/>
  <path d="M30 44 L70 44 L70 88 Q70 92 66 92 L34 92 Q30 92 30 88 Z" fill="#FFFDF7"/>
  <rect x="38" y="56" width="24" height="22" rx="6" fill="#7CC6F2" stroke="none"/>
  <path d="M46 62 C46 58 54 58 54 62 C54 68 50 72 50 72 C50 72 46 68 46 62 Z" fill="#fff" stroke="none"/>
  <path d="M40 40 L60 40" stroke-width="2.6" fill="none"/>
`,
watermelon: `
  <g transform="translate(0 -24)">
    <path d="M10 54 C10 82 30 94 50 94 C70 94 90 82 90 54 Z" fill="#6CCB7A"/>
    <path d="M19 54 C19 76 34 86 50 86 C66 86 81 76 81 54 Z" fill="#FF6F8E"/>
    <path d="M10 54 L90 54" stroke-width="3.2"/>
    <ellipse cx="38" cy="66" rx="2.6" ry="4" fill="#40304D" stroke="none"/>
    <ellipse cx="50" cy="74" rx="2.6" ry="4" fill="#40304D" stroke="none"/>
    <ellipse cx="62" cy="66" rx="2.6" ry="4" fill="#40304D" stroke="none"/>
    <ellipse cx="44" cy="80" rx="2.4" ry="3.4" transform="rotate(-20 44 80)" fill="#40304D" stroke="none"/>
    <ellipse cx="57" cy="80" rx="2.4" ry="3.4" transform="rotate(20 57 80)" fill="#40304D" stroke="none"/>
  </g>
`,
hat: `
  <path d="M20 58 C20 32 38 20 54 20 C70 20 84 34 84 58 Z" fill="#7CC6F2"/>
  <path d="M20 58 C8 58 4 64 6 70 C28 72 72 72 94 66 C94 58 84 58 84 58 C60 62 40 62 20 58 Z" fill="#5CAEE6"/>
  <path d="M52 26 L56.5 34 L65 35.5 L59 41 L60.5 49.5 L52 45.5 L43.5 49.5 L45 41 L39 35.5 L47.5 34 Z" fill="#FFE066" stroke-width="2.4"/>
  <circle cx="54" cy="18" r="4" fill="#5CAEE6"/>
`,
robot: `
  <path d="M50 18 L50 8" fill="none" stroke-width="4"/>
  <circle cx="50" cy="7" r="4.5" fill="#FF7FA8"/>
  <rect x="18" y="30" width="8" height="14" rx="3" fill="#BFD9F2"/>
  <rect x="74" y="30" width="8" height="14" rx="3" fill="#BFD9F2"/>
  <rect x="26" y="20" width="48" height="34" rx="10" fill="#BFD9F2"/>
  <circle cx="40" cy="34" r="5" fill="#40304D" stroke="none"/>
  <circle cx="60" cy="34" r="5" fill="#40304D" stroke="none"/>
  <circle cx="41.5" cy="32.5" r="1.6" fill="#fff" stroke="none"/>
  <circle cx="61.5" cy="32.5" r="1.6" fill="#fff" stroke="none"/>
  <rect x="40" y="43" width="20" height="5" rx="2.5" fill="#40304D" stroke="none"/>
  <rect x="30" y="56" width="40" height="30" rx="9" fill="#FFD65A"/>
  <circle cx="42" cy="68" r="4" fill="#FF7FA8" stroke="none"/>
  <circle cx="58" cy="68" r="4" fill="#7CC6F2" stroke="none"/>
  <rect x="42" y="76" width="16" height="5" rx="2.5" fill="#40304D" stroke="none" opacity=".35"/>
  <rect x="14" y="60" width="9" height="18" rx="4.5" fill="#BFD9F2"/>
  <rect x="77" y="60" width="9" height="18" rx="4.5" fill="#BFD9F2"/>
`,
grapes: `
  <path d="M51 24 Q52 14 60 10" fill="none" stroke="#7A4B2A" stroke-width="4.5"/>
  <path d="M52 22 C60 12 72 14 78 20 C70 30 58 30 52 22 Z" fill="#6CCB7A"/>
  <circle cx="41" cy="34" r="10" fill="#9B6BE0"/>
  <circle cx="59" cy="34" r="10" fill="#9B6BE0"/>
  <circle cx="50" cy="45" r="10" fill="#9B6BE0"/>
  <circle cx="32" cy="50" r="10" fill="#9B6BE0"/>
  <circle cx="68" cy="50" r="10" fill="#9B6BE0"/>
  <circle cx="41" cy="62" r="10" fill="#9B6BE0"/>
  <circle cx="59" cy="62" r="10" fill="#9B6BE0"/>
  <circle cx="50" cy="74" r="10" fill="#9B6BE0"/>
  <circle cx="38" cy="31" r="2.5" fill="#C9A9F5" stroke="none"/>
  <circle cx="30" cy="47" r="2.2" fill="#C9A9F5" stroke="none"/>
`,
carrot: `
  <path d="M50 92 C36 74 28 54 34 38 C40 26 60 26 66 38 C72 54 64 74 50 92 Z" fill="#FF9944"/>
  <path d="M50 32 C42 18 30 14 24 18 C30 28 42 33 50 32 Z" fill="#6CCB7A"/>
  <path d="M50 32 C58 16 70 14 76 18 C70 28 58 33 50 32 Z" fill="#6CCB7A"/>
  <path d="M50 30 L50 16" stroke="#4FAE63" stroke-width="4" fill="none"/>
  <path d="M38 46 L48 48 M36 58 L46 59 M43 72 L50 70" stroke="#E07A2A" stroke-width="3" fill="none"/>
`,
tomato: `
  <circle cx="50" cy="58" r="30" fill="#FF5A5A"/>
  <path d="M50 30 L42 22 L48 30 L38 32 L50 36 L62 32 L52 30 L58 22 Z" fill="#6CCB7A" stroke-width="2.6"/>
  <path d="M50 30 L50 20" stroke="#4FAE63" stroke-width="4" fill="none"/>
  <path d="M32 46 C26 54 28 62 30 66" fill="none" stroke="#FF9A9A" stroke-width="4"/>
  <circle cx="40" cy="58" r="2.6" fill="#40304D" stroke="none"/>
  <circle cx="60" cy="58" r="2.6" fill="#40304D" stroke="none"/>
  <path d="M42 66 Q50 72 58 66" fill="none" stroke-width="3"/>
`,
cheese: `
  <path d="M10 70 L50 30 L90 70 Z" fill="#FFD65A"/>
  <rect x="10" y="70" width="80" height="12" rx="4" fill="#F2B93B"/>
  <circle cx="44" cy="62" r="6" fill="#E0A52B" stroke="none"/>
  <circle cx="66" cy="64" r="4" fill="#E0A52B" stroke="none"/>
  <circle cx="54" cy="50" r="3.5" fill="#E0A52B" stroke="none"/>
`,
kiwi: `
  <circle cx="50" cy="52" r="32" fill="#8FBF4D"/>
  <circle cx="50" cy="52" r="24" fill="#C9E06B" stroke-width="2.6"/>
  <ellipse cx="50" cy="52" rx="9" ry="11" fill="#F4F7D9" stroke-width="2.4"/>
  <g fill="#40304D" stroke="none">
    <ellipse cx="50" cy="37" rx="1.6" ry="2.6"/><ellipse cx="61" cy="41" rx="2.2" ry="1.7" transform="rotate(45 61 41)"/>
    <ellipse cx="65" cy="52" rx="2.6" ry="1.6"/><ellipse cx="61" cy="63" rx="2.2" ry="1.7" transform="rotate(-45 61 63)"/>
    <ellipse cx="50" cy="67" rx="1.6" ry="2.6"/><ellipse cx="39" cy="63" rx="2.2" ry="1.7" transform="rotate(45 39 63)"/>
    <ellipse cx="35" cy="52" rx="2.6" ry="1.6"/><ellipse cx="39" cy="41" rx="2.2" ry="1.7" transform="rotate(-45 39 41)"/>
  </g>
`,
hippo: `
  <circle cx="28" cy="28" r="8" fill="#B49BD6"/>
  <circle cx="72" cy="28" r="8" fill="#B49BD6"/>
  <path d="M16 60 C12 36 30 24 50 24 C70 24 88 36 84 60 C84 82 66 92 50 92 C34 92 16 82 16 60 Z" fill="#B49BD6"/>
  <ellipse cx="50" cy="72" rx="25" ry="16" fill="#D9C6F0"/>
  <ellipse cx="41" cy="68" rx="3" ry="2.4" fill="#40304D" stroke="none"/>
  <ellipse cx="59" cy="68" rx="3" ry="2.4" fill="#40304D" stroke="none"/>
  <circle cx="36" cy="48" r="4.6" fill="#40304D" stroke="none"/>
  <circle cx="64" cy="48" r="4.6" fill="#40304D" stroke="none"/>
  <circle cx="37.5" cy="46.5" r="1.6" fill="#fff" stroke="none"/>
  <circle cx="65.5" cy="46.5" r="1.6" fill="#fff" stroke="none"/>
  <circle cx="26" cy="60" r="4.5" fill="#FF8FB0" stroke="none" opacity=".5"/>
  <circle cx="74" cy="60" r="4.5" fill="#FF8FB0" stroke="none" opacity=".5"/>
  <rect x="40" y="82" width="6" height="6" rx="2" fill="#fff" stroke-width="2"/>
  <rect x="54" y="82" width="6" height="6" rx="2" fill="#fff" stroke-width="2"/>
`,
ribbon: `
  <path d="M44 56 L32 88 L46 82 L54 62 Z" fill="#E85A8E"/>
  <path d="M56 56 L68 88 L54 82 L46 62 Z" fill="#FF7FA8"/>
  <path d="M50 48 C32 26 10 32 12 48 C14 64 34 66 50 54 Z" fill="#FF7FA8"/>
  <path d="M50 48 C68 26 90 32 88 48 C86 64 66 66 50 54 Z" fill="#FF7FA8"/>
  <circle cx="50" cy="51" r="9" fill="#FF9FBD"/>
  <path d="M24 44 C28 38 36 37 42 42" fill="none" stroke="#FFC2D6" stroke-width="3"/>
`,
sheep: `
  <rect x="34" y="68" width="8" height="18" rx="4" fill="#5B4A66"/>
  <rect x="58" y="68" width="8" height="18" rx="4" fill="#5B4A66"/>
  <path d="M28 58 C14 58 12 42 24 36 C22 22 40 16 48 26 C56 12 78 16 76 32 C90 34 92 54 78 60 C76 74 56 78 48 66 C40 76 24 72 28 58 Z" fill="#FFF8EF"/>
  <ellipse cx="34" cy="34" rx="9" ry="5" transform="rotate(-30 34 34)" fill="#C9B8A8"/>
  <ellipse cx="66" cy="34" rx="9" ry="5" transform="rotate(30 66 34)" fill="#C9B8A8"/>
  <ellipse cx="50" cy="44" rx="17" ry="15" fill="#D9C8B8"/>
  <path d="M40 26 C44 18 56 18 60 26 C56 32 44 32 40 26 Z" fill="#FFF8EF"/>
  <circle cx="43" cy="43" r="3.6" fill="#40304D" stroke="none"/>
  <circle cx="57" cy="43" r="3.6" fill="#40304D" stroke="none"/>
  <circle cx="44.2" cy="41.8" r="1.3" fill="#fff" stroke="none"/>
  <circle cx="58.2" cy="41.8" r="1.3" fill="#fff" stroke="none"/>
  <path d="M46 51 Q50 55 54 51" fill="none" stroke-width="2.6"/>
  <circle cx="38" cy="50" r="3.4" fill="#FF8FB0" stroke="none" opacity=".55"/>
  <circle cx="62" cy="50" r="3.4" fill="#FF8FB0" stroke="none" opacity=".55"/>
`,
bus: `
  <rect x="10" y="28" width="80" height="46" rx="12" fill="#FFD65A"/>
  <path d="M10 56 H90" stroke="#FFB03B" stroke-width="5"/>
  <rect x="18" y="35" width="18" height="15" rx="4" fill="#BFE8FF" stroke-width="2.4"/>
  <rect x="41" y="35" width="18" height="15" rx="4" fill="#BFE8FF" stroke-width="2.4"/>
  <rect x="64" y="35" width="18" height="15" rx="4" fill="#BFE8FF" stroke-width="2.4"/>
  <rect x="41" y="55" width="14" height="19" rx="3" fill="#FFF8EF" stroke-width="2.4"/>
  <circle cx="28" cy="74" r="9" fill="#40304D" stroke="none"/>
  <circle cx="72" cy="74" r="9" fill="#40304D" stroke="none"/>
  <circle cx="28" cy="74" r="4" fill="#E8E2F0" stroke="none"/>
  <circle cx="72" cy="74" r="4" fill="#E8E2F0" stroke="none"/>
  <circle cx="86" cy="62" r="3.5" fill="#FFF8EF" stroke-width="2"/>
`,
fox: `
  <path d="M50 86 C30 80 18 60 20 42 L30 16 L44 34 C48 32 52 32 56 34 L70 16 L80 42 C82 60 70 80 50 86 Z" fill="#FF8A4A"/>
  <path d="M30 30 L28 20 L38 29 Z" fill="#7A4B2A" stroke="none"/>
  <path d="M70 30 L72 20 L62 29 Z" fill="#7A4B2A" stroke="none"/>
  <path d="M50 86 C38 80 30 68 30 58 C38 56 46 61 50 69 C54 61 62 56 70 58 C70 68 62 80 50 86 Z" fill="#FFF4E6"/>
  <circle cx="39" cy="52" r="3.8" fill="#40304D" stroke="none"/>
  <circle cx="61" cy="52" r="3.8" fill="#40304D" stroke="none"/>
  <circle cx="40.2" cy="50.8" r="1.4" fill="#fff" stroke="none"/>
  <circle cx="62.2" cy="50.8" r="1.4" fill="#fff" stroke="none"/>
  <ellipse cx="50" cy="70" rx="4.5" ry="3.4" fill="#40304D" stroke="none"/>
  <path d="M50 73 Q46 78 42 75 M50 73 Q54 78 58 75" fill="none" stroke-width="2.4"/>
`,
tulip: `
  <path d="M50 58 L50 90" stroke="#4E9E4E" stroke-width="5" fill="none"/>
  <path d="M50 78 C38 76 28 66 28 56 C40 58 48 66 50 78 Z" fill="#6CCB7A"/>
  <path d="M50 80 C62 78 72 68 72 58 C60 60 52 68 50 80 Z" fill="#6CCB7A"/>
  <path d="M30 44 C28 26 38 18 44 28 L50 36 L56 28 C62 18 72 26 70 44 C68 54 60 58 50 58 C40 58 32 54 30 44 Z" fill="#FF7FA8"/>
  <path d="M44 28 L46 42 M56 28 L54 42" stroke="#E85A8E" stroke-width="3" fill="none"/>
`,
swing: `
  <path d="M18 90 L38 14 M82 90 L62 14" stroke="#B6774A" stroke-width="6" fill="none"/>
  <path d="M32 16 L68 16" stroke="#B6774A" stroke-width="6" fill="none"/>
  <path d="M40 18 L40 58 M60 18 L60 58" stroke="#7A5A3A" stroke-width="3" fill="none"/>
  <rect x="34" y="58" width="32" height="9" rx="4.5" fill="#FF7FA8"/>
`,
egg: `
  <ellipse cx="50" cy="56" rx="27" ry="34" fill="#FFF4E0"/>
  <path d="M30 58 C36 52 42 62 50 56 C58 50 64 60 70 54" fill="none" stroke="#E6C9A0" stroke-width="3" stroke-dasharray="4 5"/>
  <ellipse cx="40" cy="40" rx="6" ry="9" transform="rotate(20 40 40)" fill="#fff" stroke="none" opacity=".7"/>
  <circle cx="60" cy="42" r="3" fill="#F2D9B1" stroke="none"/>
  <circle cx="42" cy="70" r="2.5" fill="#F2D9B1" stroke="none"/>
`,
icecream: `
  <path d="M34 48 L50 94 L66 48 Z" fill="#E8B36B"/>
  <path d="M40 52 L56 82 M60 52 L44 82" stroke="#C9924C" stroke-width="2.4" fill="none"/>
  <circle cx="43" cy="40" r="16" fill="#FF9FC0"/>
  <circle cx="58" cy="40" r="15" fill="#FFE066"/>
  <circle cx="50" cy="22" r="6" fill="#FF5A6E"/>
  <path d="M50 16 Q54 8 62 8" fill="none" stroke="#4E9E4E" stroke-width="3"/>
`,
juice: `
  <path d="M58 26 L72 8" stroke="#FF7FA8" stroke-width="5" fill="none"/>
  <rect x="30" y="28" width="40" height="60" rx="7" fill="#FFD65A"/>
  <path d="M30 40 L50 28 L70 40" fill="#FFF8EF" stroke-width="2.8"/>
  <rect x="36" y="48" width="28" height="28" rx="8" fill="#FFF8EF" stroke-width="2.6"/>
  <circle cx="50" cy="62" r="9" fill="#FFA64A" stroke-width="2.4"/>
  <path d="M50 53 C54 49 59 50 61 52 C58 56 53 56 50 53 Z" fill="#6CCB7A" stroke-width="2"/>
`,
kite: `
  <path d="M50 10 L84 42 L50 88 L16 42 Z" fill="#FF7FA8"/>
  <path d="M50 10 L84 42 L50 42 Z" fill="#FFD65A"/>
  <path d="M50 10 L50 88 M16 42 L84 42" stroke-width="2.6" fill="none"/>
  <path d="M50 88 C58 94 50 96 54 100" stroke-width="2.6" fill="none"/>
  <circle cx="50" cy="14" r="3" fill="#40304D" stroke="none"/>
`,
lion: `
  <circle cx="50" cy="52" r="32" fill="#FFB03B"/>
  <g fill="#FFB03B">
    <circle cx="50" cy="24" r="12"/><circle cx="74" cy="34" r="12"/><circle cx="80" cy="58" r="12"/><circle cx="66" cy="78" r="12"/>
    <circle cx="50" cy="82" r="12"/><circle cx="34" cy="78" r="12"/><circle cx="20" cy="58" r="12"/><circle cx="26" cy="34" r="12"/>
  </g>
  <circle cx="50" cy="52" r="25" fill="#FFD08A"/>
  <circle cx="40" cy="48" r="4.4" fill="#40304D" stroke="none"/>
  <circle cx="60" cy="48" r="4.4" fill="#40304D" stroke="none"/>
  <circle cx="41.3" cy="46.8" r="1.5" fill="#fff" stroke="none"/>
  <circle cx="61.3" cy="46.8" r="1.5" fill="#fff" stroke="none"/>
  <path d="M45 58 L55 58 L50 64 Z" fill="#7A4B2A" stroke="none"/>
  <path d="M50 64 Q46 70 41 66 M50 64 Q54 70 59 66" fill="none" stroke-width="2.6"/>
  <circle cx="34" cy="58" r="3.6" fill="#FF8FB0" stroke="none" opacity=".55"/>
  <circle cx="66" cy="58" r="3.6" fill="#FF8FB0" stroke="none" opacity=".55"/>
`,
nest: `
  <path d="M14 52 C14 76 32 90 50 90 C68 90 86 76 86 52 Z" fill="#B6774A"/>
  <ellipse cx="40" cy="46" rx="11" ry="8.5" fill="#BFE8FF"/>
  <ellipse cx="60" cy="46" rx="11" ry="8.5" fill="#FFF4E0"/>
  <ellipse cx="50" cy="38" rx="10" ry="8" fill="#FFE0E8"/>
  <path d="M22 62 C36 68 64 68 78 62 M26 74 C40 80 60 80 74 74 M30 56 C42 60 58 60 70 56" fill="none" stroke="#8B5A36" stroke-width="3"/>
`,
orange: `
  <circle cx="50" cy="56" r="30" fill="#FFA64A"/>
  <circle cx="50" cy="26" r="3.6" fill="#8B5E3C" stroke="none"/>
  <path d="M52 24 C60 12 76 12 82 20 C74 32 58 32 52 24 Z" fill="#6CCB7A"/>
  <path d="M30 46 C27 54 29 62 32 66" fill="none" stroke="#FFD09A" stroke-width="4"/>
  <circle cx="40" cy="58" r="2.4" fill="#40304D" stroke="none"/>
  <circle cx="60" cy="58" r="2.4" fill="#40304D" stroke="none"/>
  <path d="M42 66 Q50 72 58 66" fill="none" stroke-width="3"/>
`,
pig: `
  <path d="M24 36 L28 14 L46 26 Z" fill="#FFA9C6"/>
  <path d="M76 36 L72 14 L54 26 Z" fill="#FFA9C6"/>
  <ellipse cx="50" cy="54" rx="31" ry="28" fill="#FFA9C6"/>
  <ellipse cx="50" cy="62" rx="15" ry="11" fill="#FF8FB4"/>
  <ellipse cx="44" cy="62" rx="2.6" ry="3.5" fill="#D85A86" stroke="none"/>
  <ellipse cx="56" cy="62" rx="2.6" ry="3.5" fill="#D85A86" stroke="none"/>
  <circle cx="37" cy="46" r="4.4" fill="#40304D" stroke="none"/>
  <circle cx="63" cy="46" r="4.4" fill="#40304D" stroke="none"/>
  <circle cx="38.3" cy="44.8" r="1.5" fill="#fff" stroke="none"/>
  <circle cx="64.3" cy="44.8" r="1.5" fill="#fff" stroke="none"/>
  <circle cx="28" cy="58" r="4.5" fill="#FF7FA8" stroke="none" opacity=".5"/>
  <circle cx="72" cy="58" r="4.5" fill="#FF7FA8" stroke="none" opacity=".5"/>
`,
queen: `
  <path d="M20 72 L12 28 L34 46 L50 18 L66 46 L88 28 L80 72 Z" fill="#FFD65A"/>
  <rect x="18" y="70" width="64" height="12" rx="5" fill="#FFB03B"/>
  <circle cx="50" cy="18" r="4.5" fill="#FF7FA8" stroke-width="2.4"/>
  <circle cx="30" cy="56" r="4" fill="#7CC6F2" stroke="none"/>
  <circle cx="50" cy="60" r="4.5" fill="#FF5A6E" stroke="none"/>
  <circle cx="70" cy="56" r="4" fill="#7ED9C4" stroke="none"/>
`,
rainbow: `
  <path d="M12 78 A38 38 0 0 1 88 78" fill="none" stroke="#FF7FA8" stroke-width="9"/>
  <path d="M21 78 A29 29 0 0 1 79 78" fill="none" stroke="#FFB03B" stroke-width="9"/>
  <path d="M30 78 A20 20 0 0 1 70 78" fill="none" stroke="#FFE066" stroke-width="9"/>
  <path d="M38 78 A12 12 0 0 1 62 78" fill="none" stroke="#6CCB7A" stroke-width="8"/>
  <g fill="#FFF8EF" stroke-width="2.8">
    <circle cx="14" cy="80" r="8"/><circle cx="26" cy="82" r="7"/><circle cx="86" cy="80" r="8"/><circle cx="74" cy="82" r="7"/>
  </g>
`,
umbrella: `
  <path d="M50 54 L50 82 Q50 92 40 92 Q32 92 32 84" fill="none" stroke-width="5"/>
  <path d="M12 54 C14 26 34 12 50 12 C66 12 86 26 88 54 C80 48 72 48 68 54 C62 46 54 46 50 54 C46 46 38 46 32 54 C28 48 20 48 12 54 Z" fill="#FF7FA8"/>
  <path d="M50 12 L50 6" stroke-width="4" fill="none"/>
  <path d="M50 12 C40 24 36 38 36 52 M50 12 C60 24 64 38 64 52" fill="none" stroke="#E85A8E" stroke-width="2.6"/>
`,
van: `
  <path d="M12 68 L12 46 C12 40 16 36 22 36 L46 36 L58 22 L78 22 C84 22 88 28 88 36 L88 68 Z" fill="#7CC6F2"/>
  <path d="M50 38 L60 27 L74 27 L74 38 Z" fill="#E6F6FF" stroke-width="2.6"/>
  <circle cx="32" cy="68" r="10" fill="#40304D" stroke="none"/>
  <circle cx="72" cy="68" r="10" fill="#40304D" stroke="none"/>
  <circle cx="32" cy="68" r="4.5" fill="#E8E2F0" stroke="none"/>
  <circle cx="72" cy="68" r="4.5" fill="#E8E2F0" stroke="none"/>
  <circle cx="85" cy="52" r="3.5" fill="#FFE066" stroke-width="2"/>
  <path d="M14 56 L44 56" stroke="#BFE8FF" stroke-width="4" fill="none"/>
`,
xylophone: `
  <rect x="10" y="58" width="80" height="18" rx="7" fill="#FFD65A"/>
  <rect x="16" y="34" width="11" height="26" rx="5" fill="#FF7FA8"/>
  <rect x="31" y="28" width="11" height="32" rx="5" fill="#FFB03B"/>
  <rect x="46" y="22" width="11" height="38" rx="5" fill="#FFE066"/>
  <rect x="61" y="28" width="11" height="32" rx="5" fill="#7ED9C4"/>
  <rect x="76" y="34" width="11" height="26" rx="5" fill="#7CC6F2"/>
  <path d="M24 18 L42 30" stroke="#8B5E3C" stroke-width="4" fill="none"/>
  <circle cx="44" cy="31" r="5" fill="#FF8FB4"/>
  <path d="M78 10 L62 26" stroke="#8B5E3C" stroke-width="4" fill="none"/>
  <circle cx="60" cy="27" r="5" fill="#FF8FB4"/>
`,
yoyo: `
  <path d="M50 38 C50 22 60 16 68 10" fill="none" stroke-width="3.2"/>
  <circle cx="70" cy="9" r="4" fill="none" stroke-width="3"/>
  <circle cx="50" cy="62" r="24" fill="#FF7FA8"/>
  <circle cx="50" cy="62" r="14" fill="#FFD65A"/>
  <circle cx="50" cy="62" r="4" fill="#40304D" stroke="none"/>
  <path d="M36 50 C40 44 46 42 52 42" fill="none" stroke="#FFC2D6" stroke-width="3"/>
`,
zebra: `
  <path d="M30 18 L20 6 L38 12 Z" fill="#FFF8EF"/>
  <path d="M70 18 L80 6 L62 12 Z" fill="#FFF8EF"/>
  <path d="M50 86 C30 86 20 66 24 44 C28 28 40 22 50 22 C60 22 72 28 76 44 C80 66 70 86 50 86 Z" fill="#FFF8EF"/>
  <path d="M26 40 L36 34 L30 50 Z M34 26 L42 24 L38 34 Z M64 26 L70 42 L58 32 Z M68 44 L76 40 L74 56 Z" fill="#40304D" stroke="none"/>
  <path d="M48 22 L52 22 L50 36 Z" fill="#40304D" stroke="none"/>
  <ellipse cx="50" cy="72" rx="17" ry="12" fill="#E8D8C8"/>
  <circle cx="39" cy="50" r="4.4" fill="#40304D" stroke="none"/>
  <circle cx="61" cy="50" r="4.4" fill="#40304D" stroke="none"/>
  <circle cx="40.3" cy="48.8" r="1.5" fill="#fff" stroke="none"/>
  <circle cx="62.3" cy="48.8" r="1.5" fill="#fff" stroke="none"/>
  <ellipse cx="44" cy="71" rx="2.4" ry="3" fill="#40304D" stroke="none"/>
  <ellipse cx="56" cy="71" rx="2.4" ry="3" fill="#40304D" stroke="none"/>
  <path d="M44 79 Q50 83 56 79" fill="none" stroke-width="2.6"/>
`,
star: `
  <path d="M50 10 L61.5 36.5 L90 39.5 L68.5 58 L75.5 86 L50 70.5 L24.5 86 L31.5 58 L10 39.5 L38.5 36.5 Z" fill="#FFD65A"/>
  <circle cx="43" cy="50" r="3.2" fill="#40304D" stroke="none"/>
  <circle cx="57" cy="50" r="3.2" fill="#40304D" stroke="none"/>
  <path d="M44 58 Q50 63 56 58" fill="none" stroke-width="2.8"/>
  <circle cx="36" cy="54" r="3.4" fill="#FF8FB0" stroke="none" opacity=".6"/>
  <circle cx="64" cy="54" r="3.4" fill="#FF8FB0" stroke="none" opacity=".6"/>
`,
rabbit: `
  <ellipse cx="36" cy="24" rx="8" ry="20" transform="rotate(-8 36 24)" fill="#FFF8EF"/>
  <ellipse cx="64" cy="24" rx="8" ry="20" transform="rotate(8 64 24)" fill="#FFF8EF"/>
  <ellipse cx="36" cy="26" rx="3.5" ry="13" transform="rotate(-8 36 26)" fill="#FFB6C8" stroke="none"/>
  <ellipse cx="64" cy="26" rx="3.5" ry="13" transform="rotate(8 64 26)" fill="#FFB6C8" stroke="none"/>
  <ellipse cx="50" cy="62" rx="30" ry="27" fill="#FFF8EF"/>
  <circle cx="38" cy="56" r="4.5" fill="#40304D" stroke="none"/>
  <circle cx="62" cy="56" r="4.5" fill="#40304D" stroke="none"/>
  <circle cx="39.5" cy="54.5" r="1.6" fill="#fff" stroke="none"/>
  <circle cx="63.5" cy="54.5" r="1.6" fill="#fff" stroke="none"/>
  <path d="M46 66 L54 66 L50 70 Z" fill="#FF7FA8" stroke="none"/>
  <path d="M50 70 Q46 76 41 72 M50 70 Q54 76 59 72" fill="none" stroke-width="2.6"/>
  <circle cx="30" cy="66" r="4.5" fill="#FFB6C8" stroke="none" opacity=".7"/>
  <circle cx="70" cy="66" r="4.5" fill="#FFB6C8" stroke="none" opacity=".7"/>
`,
elephant: `
  <ellipse cx="24" cy="50" rx="16" ry="20" fill="#9BB6E8"/>
  <ellipse cx="76" cy="50" rx="16" ry="20" fill="#9BB6E8"/>
  <ellipse cx="21" cy="52" rx="8" ry="11" fill="#C9D8F5" stroke="none"/>
  <ellipse cx="79" cy="52" rx="8" ry="11" fill="#C9D8F5" stroke="none"/>
  <ellipse cx="50" cy="48" rx="26" ry="25" fill="#9BB6E8"/>
  <path d="M42 62 C42 78 50 92 56 86 C60 82 56 74 52 72" fill="#9BB6E8"/>
  <circle cx="40" cy="44" r="4.4" fill="#40304D" stroke="none"/>
  <circle cx="62" cy="44" r="4.4" fill="#40304D" stroke="none"/>
  <circle cx="41.4" cy="42.6" r="1.5" fill="#fff" stroke="none"/>
  <circle cx="63.4" cy="42.6" r="1.5" fill="#fff" stroke="none"/>
  <path d="M36 58 Q40 63 46 60" fill="none" stroke-width="2.4"/>
  <circle cx="30" cy="54" r="4" fill="#FF8FB0" stroke="none" opacity=".5"/>
  <circle cx="70" cy="54" r="4" fill="#FF8FB0" stroke="none" opacity=".5"/>
`,
monkey: `
  <circle cx="22" cy="46" r="12" fill="#B87B4C"/>
  <circle cx="78" cy="46" r="12" fill="#B87B4C"/>
  <circle cx="22" cy="46" r="6" fill="#E9B27C" stroke="none"/>
  <circle cx="78" cy="46" r="6" fill="#E9B27C" stroke="none"/>
  <circle cx="50" cy="52" r="28" fill="#B87B4C"/>
  <path d="M50 40 C34 40 30 54 36 64 C40 72 60 72 64 64 C70 54 66 40 50 40 Z" fill="#F2D3B0" stroke="none"/>
  <circle cx="40" cy="52" r="4.4" fill="#40304D" stroke="none"/>
  <circle cx="60" cy="52" r="4.4" fill="#40304D" stroke="none"/>
  <circle cx="41.4" cy="50.6" r="1.5" fill="#fff" stroke="none"/>
  <circle cx="61.4" cy="50.6" r="1.5" fill="#fff" stroke="none"/>
  <ellipse cx="50" cy="62" rx="5" ry="3.6" fill="#7A4B2A" stroke="none"/>
  <path d="M42 68 Q50 74 58 68" fill="none" stroke-width="2.6"/>
  <path d="M50 24 C44 16 52 10 56 14" fill="none" stroke-width="3"/>
`,
strawberry: `
  <path d="M50 90 C30 82 16 60 22 42 C26 30 40 26 50 34 C60 26 74 30 78 42 C84 60 70 82 50 90 Z" fill="#FF4F6A"/>
  <path d="M50 34 C44 22 34 20 28 24 C34 34 44 38 50 34 Z" fill="#6CCB7A"/>
  <path d="M50 34 C56 22 66 20 72 24 C66 34 56 38 50 34 Z" fill="#6CCB7A"/>
  <path d="M50 32 L50 20" stroke="#4FAE63" stroke-width="4" fill="none"/>
  <g fill="#FFE066" stroke="none">
    <ellipse cx="38" cy="48" rx="2.4" ry="3"/><ellipse cx="52" cy="44" rx="2.4" ry="3"/><ellipse cx="64" cy="50" rx="2.4" ry="3"/>
    <ellipse cx="44" cy="62" rx="2.4" ry="3"/><ellipse cx="58" cy="64" rx="2.4" ry="3"/><ellipse cx="38" cy="74" rx="2.2" ry="2.8"/><ellipse cx="60" cy="76" rx="2.2" ry="2.8"/>
  </g>
`,
peach: `
  <path d="M50 88 C26 86 12 66 16 46 C20 28 36 20 50 30 C64 20 80 28 84 46 C88 66 74 86 50 88 Z" fill="#FFB3A7"/>
  <path d="M50 30 C48 48 50 70 54 86" fill="none" stroke="#E88A7A" stroke-width="3"/>
  <path d="M50 30 C52 18 60 12 68 12 C66 22 60 28 50 30 Z" fill="#6CCB7A"/>
  <path d="M50 30 C48 20 42 14 36 14 C38 22 44 28 50 30 Z" fill="#6CCB7A"/>
  <ellipse cx="32" cy="48" rx="6" ry="10" transform="rotate(20 32 48)" fill="#FFD9D0" stroke="none" opacity=".9"/>
  <circle cx="40" cy="58" r="2.6" fill="#40304D" stroke="none"/>
  <circle cx="60" cy="58" r="2.6" fill="#40304D" stroke="none"/>
  <path d="M42 66 Q50 72 58 66" fill="none" stroke-width="3"/>
`,
pear: `
  <path d="M50 90 C30 90 20 74 24 58 C27 46 38 42 40 32 C42 22 46 16 50 16 C54 16 58 22 60 32 C62 42 73 46 76 58 C80 74 70 90 50 90 Z" fill="#D8E06B"/>
  <path d="M50 16 L50 8" stroke="#7A4B2A" stroke-width="4" fill="none"/>
  <path d="M52 12 C60 6 70 8 74 14 C66 20 56 18 52 12 Z" fill="#6CCB7A"/>
  <ellipse cx="34" cy="64" rx="6" ry="9" transform="rotate(18 34 64)" fill="#F0F2A8" stroke="none" opacity=".8"/>
  <circle cx="41" cy="62" r="2.6" fill="#40304D" stroke="none"/>
  <circle cx="59" cy="62" r="2.6" fill="#40304D" stroke="none"/>
  <path d="M43 70 Q50 76 57 70" fill="none" stroke-width="3"/>
`,
persimmon: `
  <path d="M50 86 C28 86 14 70 16 52 C18 38 32 32 50 36 C68 32 82 38 84 52 C86 70 72 86 50 86 Z" fill="#FF8A3D"/>
  <path d="M50 38 L34 28 L48 36 L40 22 L50 32 L60 22 L52 36 L66 28 Z" fill="#5FAE5A" stroke-width="2.6"/>
  <path d="M50 34 L50 22" stroke="#4E8E4A" stroke-width="4" fill="none"/>
  <ellipse cx="33" cy="56" rx="6" ry="9" fill="#FFC08A" stroke="none" opacity=".8"/>
  <circle cx="40" cy="58" r="2.6" fill="#40304D" stroke="none"/>
  <circle cx="60" cy="58" r="2.6" fill="#40304D" stroke="none"/>
  <path d="M42 66 Q50 72 58 66" fill="none" stroke-width="3"/>
`,
broccoli: `
  <path d="M40 54 L60 54 L56 88 L44 88 Z" fill="#A9D86B"/>
  <path d="M24 50 C12 50 8 36 18 30 C16 18 32 12 40 22 C46 10 64 12 66 24 C80 22 86 36 76 44 C82 54 72 62 62 58 C56 64 46 62 42 56 C36 64 26 60 24 50 Z" fill="#4FAE63"/>
  <path d="M30 40 Q36 34 42 38 M50 30 Q58 26 64 32 M34 50 Q40 46 46 50 M58 46 Q66 44 70 50" fill="none" stroke="#9BE0A2" stroke-width="3"/>
  <path d="M44 62 L50 58 L56 62" fill="none" stroke="#7EB04E" stroke-width="2.6"/>
`,
pumpkin: `
  <path d="M50 88 C30 88 14 76 14 60 C14 46 26 38 38 38 C42 32 46 30 50 30 C54 30 58 32 62 38 C74 38 86 46 86 60 C86 76 70 88 50 88 Z" fill="#FF9A3D"/>
  <path d="M50 30 C54 18 62 12 70 12 C66 22 60 28 50 32 Z" fill="#6CCB7A"/>
  <path d="M50 30 L48 16 C46 12 48 8 52 10 L54 20" fill="#6B8E3A" stroke-width="2.6"/>
  <path d="M34 42 C26 50 26 72 38 82 M66 42 C74 50 74 72 62 82 M50 32 C46 50 46 70 50 86" fill="none" stroke="#D9742A" stroke-width="3"/>
  <circle cx="36" cy="62" r="2.6" fill="#40304D" stroke="none"/>
  <circle cx="64" cy="62" r="2.6" fill="#40304D" stroke="none"/>
  <path d="M40 72 Q50 80 60 72" fill="none" stroke-width="3"/>
`,
corn: `
  <path d="M50 10 C68 20 76 46 70 72 C66 86 58 92 50 92 C42 92 34 86 30 72 C24 46 32 20 50 10 Z" fill="#FFD65A"/>
  <path d="M20 46 C30 40 40 40 46 44 C42 62 34 78 28 88 C18 78 14 62 20 46 Z" fill="#6CCB7A"/>
  <path d="M80 46 C70 40 60 40 54 44 C58 62 66 78 72 88 C82 78 86 62 80 46 Z" fill="#6CCB7A"/>
  <g fill="#FFB03B" stroke="none">
    <circle cx="42" cy="30" r="3"/><circle cx="50" cy="26" r="3"/><circle cx="58" cy="30" r="3"/>
    <circle cx="38" cy="42" r="3"/><circle cx="46" cy="40" r="3"/><circle cx="54" cy="40" r="3"/><circle cx="62" cy="42" r="3"/>
    <circle cx="38" cy="54" r="3"/><circle cx="46" cy="52" r="3"/><circle cx="54" cy="52" r="3"/><circle cx="62" cy="54" r="3"/>
    <circle cx="41" cy="66" r="3"/><circle cx="50" cy="64" r="3"/><circle cx="59" cy="66" r="3"/>
    <circle cx="50" cy="78" r="3"/>
  </g>
  <path d="M50 10 C58 6 64 4 70 4 C66 12 60 16 52 16" fill="#6CCB7A" stroke-width="2.6"/>
`,
potato: `
  <path d="M22 58 C16 42 28 28 46 24 C66 20 84 30 86 48 C88 66 74 82 54 84 C36 86 26 72 22 58 Z" fill="#D9B77A"/>
  <ellipse cx="38" cy="40" rx="6" ry="4" transform="rotate(-25 38 40)" fill="#EAD2A0" stroke="none"/>
  <circle cx="42" cy="54" r="2.6" fill="#A88A55" stroke="none"/>
  <circle cx="62" cy="42" r="2.4" fill="#A88A55" stroke="none"/>
  <circle cx="70" cy="60" r="2.8" fill="#A88A55" stroke="none"/>
  <circle cx="54" cy="68" r="2.4" fill="#A88A55" stroke="none"/>
  <circle cx="36" cy="70" r="2.2" fill="#A88A55" stroke="none"/>
  <circle cx="46" cy="60" r="3" fill="#40304D" stroke="none"/>
  <circle cx="62" cy="56" r="3" fill="#40304D" stroke="none"/>
  <path d="M50 66 Q54 70 60 66" fill="none" stroke-width="2.6"/>
`,
sweetpotato: `
  <g transform="rotate(-32 50 52)">
    <path d="M12 52 C12 38 28 30 50 30 C70 30 84 36 92 46 C86 56 84 62 86 72 C72 76 56 76 42 74 C24 72 12 64 12 52 Z" fill="#A2557A"/>
    <path d="M22 58 C34 66 58 68 80 64" fill="none" stroke="#C980A2" stroke-width="3"/>
    <path d="M52 34 C60 44 58 62 48 72" fill="none" stroke="#7E3F5F" stroke-width="2.6"/>
  </g>
  <path d="M84 20 C88 16 92 16 94 20 C92 24 88 26 84 20 Z" fill="#6CCB7A"/>
`,
radish: `
  <path d="M50 44 C36 44 28 56 32 68 C36 82 46 92 50 94 C54 92 64 82 68 68 C72 56 64 44 50 44 Z" fill="#FFF8EF"/>
  <path d="M50 44 C42 32 34 28 28 30 C32 40 42 46 50 44 Z" fill="#6CCB7A"/>
  <path d="M50 44 C58 30 68 26 74 28 C70 40 58 46 50 44 Z" fill="#6CCB7A"/>
  <path d="M50 44 L50 26" stroke="#4FAE63" stroke-width="4" fill="none"/>
  <path d="M40 64 C40 76 44 86 48 90" fill="none" stroke="#D9D2C4" stroke-width="3"/>
  <path d="M30 60 C28 70 34 82 42 88" fill="none" stroke="#C9BFB0" stroke-width="2.4"/>
  <circle cx="44" cy="60" r="2.6" fill="#40304D" stroke="none"/>
  <circle cx="58" cy="60" r="2.6" fill="#40304D" stroke="none"/>
  <path d="M46 70 Q51 74 56 70" fill="none" stroke-width="2.6"/>
`,
cabbage: `
  <circle cx="50" cy="54" r="34" fill="#BFE58A"/>
  <path d="M20 50 C30 40 44 40 50 54 C42 62 30 62 20 50 Z" fill="#D6F0A8" stroke-width="2.8"/>
  <path d="M80 50 C70 40 56 40 50 54 C58 62 70 62 80 50 Z" fill="#D6F0A8" stroke-width="2.8"/>
  <path d="M50 22 C38 30 34 48 50 54 C66 48 62 30 50 22 Z" fill="#E2F5BC" stroke-width="2.8"/>
  <path d="M28 68 C38 78 62 78 72 68 C66 86 34 86 28 68 Z" fill="#A9D86B" stroke-width="2.8"/>
  <path d="M26 46 C34 30 50 22 64 24 M74 46 C66 30 50 22 36 24" fill="none" stroke="#8FBF5A" stroke-width="2.6"/>
`,
clock: `
  <circle cx="50" cy="54" r="34" fill="#BFE8FF"/>
  <circle cx="50" cy="54" r="25" fill="#FFFDF8" stroke-width="2.8"/>
  <path d="M50 54 L50 38 M50 54 L63 60" fill="none" stroke-width="4.5"/>
  <circle cx="50" cy="54" r="3.5" fill="#40304D" stroke="none"/>
  <path d="M50 20 L50 14 M84 54 L90 54 M50 88 L50 94 M10 54 L16 54" stroke-width="4" fill="none"/>
  <rect x="42" y="8" width="16" height="8" rx="3" fill="#FFD65A" stroke-width="2.8"/>
`,
footprint: `
  <path d="M50 90 C36 90 29 78 31 64 C33 52 42 47 50 47 C58 47 67 52 69 64 C71 78 64 90 50 90 Z" fill="#8FD98B"/>
  <ellipse cx="25" cy="40" rx="9" ry="15" transform="rotate(-25 25 40)" fill="#8FD98B"/>
  <ellipse cx="50" cy="25" rx="9" ry="17" fill="#8FD98B"/>
  <ellipse cx="75" cy="40" rx="9" ry="15" transform="rotate(25 75 40)" fill="#8FD98B"/>
  <path d="M41 76 C46 69 54 69 59 76" fill="none" stroke="#4FAE63" stroke-width="3"/>
`
};

function artSVG(id, cls) {
  const inner = ART[id];
  if (!inner) return '';
  return `<svg class="art-svg ${cls || ''}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g stroke="#40304D" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
}


/* ============================================================
   2-2. 알파벳 모양 연상 그림 (A~Z 각 글자의 모양을 떠올리는 고유 그림)
   ============================================================ */
const SHAPE_ART = {
  /* A — 고깔모자 */
  cone: `
  <path d="M50 10 L82 80 L18 80 Z" fill="#FF6F9A"/>
  <path d="M50 10 L62 80 L38 80 Z" fill="#FFD65A" stroke="none"/>
  <path d="M50 10 L82 80 L18 80 Z" fill="none"/>
  <path d="M31 56 L69 56" stroke="#FFF8EF" stroke-width="5" fill="none"/>
  <ellipse cx="50" cy="82" rx="37" ry="8" fill="#FFD65A"/>
  <circle cx="50" cy="9" r="6" fill="#7CC6F2"/>
  `,
  /* B — 안경 두 개(쌍안경) */
  glasses: `
  <rect x="20" y="13" width="14" height="74" rx="7" fill="#8FA8F5"/>
  <circle cx="54" cy="34" r="21" fill="#BFE8FF"/>
  <circle cx="54" cy="68" r="21" fill="#BFE8FF"/>
  <circle cx="54" cy="34" r="11" fill="#7CC6F2" stroke="none"/>
  <circle cx="54" cy="68" r="11" fill="#7CC6F2" stroke="none"/>
  <circle cx="47" cy="28" r="4" fill="#fff" stroke="none"/>
  <circle cx="47" cy="62" r="4" fill="#fff" stroke="none"/>
  `,
  /* C — 초승달 */
  crescent: `
  <path d="M70 12 C40 20 24 42 28 62 C32 82 54 92 78 86 C60 78 50 64 50 48 C50 32 58 20 70 12 Z" fill="#FFE066"/>
  <path d="M44 68 Q50 74 58 70" fill="none" stroke-width="2.6"/>
  <circle cx="42" cy="58" r="4" fill="#FF9A6B" stroke="none" opacity=".6"/>
  <path d="M78 24 l3 6 6 1 -4 5 1 6 -6 -3 -6 3 1 -6 -4 -5 6 -1 z" fill="#FFD65A" stroke="none"/>
  `,
  /* D — 하프 */
  harp: `
  <path d="M26 12 C62 10 88 28 86 52 C84 74 62 88 26 88 Z" fill="#B79CF2"/>
  <path d="M40 14 L40 86 M54 16 L54 84 M68 22 L68 78" stroke="#FFE066" stroke-width="2.8" fill="none"/>
  <rect x="20" y="10" width="12" height="80" rx="6" fill="#FF7FA8"/>
  `,
  /* E — 빗 */
  comb: `
  <rect x="22" y="14" width="16" height="72" rx="6" fill="#FF9FC0"/>
  <rect x="34" y="20" width="42" height="12" rx="5" fill="#FFE066"/>
  <rect x="34" y="44" width="32" height="12" rx="5" fill="#FFE066"/>
  <rect x="34" y="68" width="42" height="12" rx="5" fill="#FFE066"/>
  `,
  /* F — 깃발 */
  flag: `
  <rect x="24" y="10" width="10" height="80" rx="5" fill="#B6774A"/>
  <path d="M32 14 L82 14 L70 26 L82 38 L32 38 Z" fill="#FF7FA8"/>
  <path d="M32 52 L62 52 L52 62 L62 72 L32 72 Z" fill="#FFD65A"/>
  `,
  /* G — 소용돌이 물결 */
  swirl: `
  <path d="M74 26 C64 12 42 10 30 26 C18 42 22 68 40 80 C56 90 76 84 82 68 C86 56 78 46 66 46 L50 46" fill="none" stroke="#40304D" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M74 26 C64 12 42 10 30 26 C18 42 22 68 40 80 C56 90 76 84 82 68 C86 56 78 46 66 46 L50 46" fill="none" stroke="#7ED9C4" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  /* H — 사다리 */
  ladder: `
  <rect x="26" y="10" width="10" height="80" rx="5" fill="#FFB03B"/>
  <rect x="64" y="10" width="10" height="80" rx="5" fill="#FFB03B"/>
  <rect x="30" y="45" width="40" height="10" rx="4" fill="#FFD65A"/>
  `,
  /* I — 촛불 */
  candle: `
  <ellipse cx="50" cy="88" rx="23" ry="6" fill="#FFD65A"/>
  <rect x="42" y="34" width="16" height="52" rx="5" fill="#FFF0BF"/>
  <path d="M38 44 L38 78" stroke="#FFE066" stroke-width="4" fill="none"/>
  <path d="M50 9 C58 18 58 26 50 31 C42 26 42 18 50 9 Z" fill="#FFB03B"/>
  <path d="M50 33 L50 38" fill="none" stroke-width="3"/>
  `,
  /* J — 사탕 지팡이 */
  candycane: `
  <path d="M62 12 L62 68 C62 86 44 92 34 80" fill="none" stroke="#40304D" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M62 12 L62 68 C62 86 44 92 34 80" fill="none" stroke="#FF7FA8" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M62 14 L62 66 C62 82 46 87 36 77" fill="none" stroke="#FFF8EF" stroke-width="17" stroke-dasharray="5 14" stroke-linecap="butt"/>
  `,
  /* K — 팔 벌린 친구 */
  kicker: `
  <path d="M34 38 L34 84" fill="none" stroke="#40304D" stroke-width="20" stroke-linecap="round"/>
  <path d="M34 38 L34 84" fill="none" stroke="#7CC6F2" stroke-width="13" stroke-linecap="round"/>
  <path d="M34 46 L72 24" fill="none" stroke="#40304D" stroke-width="20" stroke-linecap="round"/>
  <path d="M34 46 L72 24" fill="none" stroke="#7CC6F2" stroke-width="13" stroke-linecap="round"/>
  <path d="M34 58 L74 82" fill="none" stroke="#40304D" stroke-width="20" stroke-linecap="round"/>
  <path d="M34 58 L74 82" fill="none" stroke="#7CC6F2" stroke-width="13" stroke-linecap="round"/>
  <circle cx="34" cy="20" r="11" fill="#FFD65A"/>
  `,
  /* L — 장화 */
  boot: `
  <path d="M28 10 L52 10 L52 66 L82 66 C89 66 90 74 86 80 L84 88 L28 88 Z" fill="#FF8A4A"/>
  <rect x="26" y="84" width="62" height="8" rx="4" fill="#40304D" stroke="none"/>
  <path d="M32 16 L48 16" stroke="#FFD1A6" stroke-width="4" fill="none"/>
  `,
  /* M — 산 두 봉우리 */
  mountain: `
  <path d="M10 86 L36 22 L50 56 L64 22 L90 86 Z" fill="#8FD98B"/>
  <path d="M36 22 L44 42 L38 44 L48 56" fill="none" stroke="#FFF8EF" stroke-width="5"/>
  <path d="M64 22 L58 40 L66 46 L52 58" fill="none" stroke="#FFF8EF" stroke-width="5"/>
  <circle cx="74" cy="20" r="8" fill="#FFE066"/>
  `,
  /* N — 번개 */
  lightning: `
  <path d="M24 90 L24 14 L42 14 L60 58 L60 16 L76 16 L76 90 L60 90 L42 42 L42 90 Z" fill="#FFD65A"/>
  <path d="M32 26 L32 52 M68 56 L68 78" stroke="#FFF8EF" stroke-width="4" fill="none"/>
  `,
  /* O — 도넛 */
  donut: `
  <circle cx="50" cy="50" r="38" fill="#FFB36B"/>
  <circle cx="50" cy="50" r="15" fill="#FFF3DF"/>
  <path d="M28 30 C34 24 40 22 46 20" fill="none" stroke="#FF9FC0" stroke-width="6" stroke-linecap="round"/>
  <g fill="none" stroke-width="4" stroke-linecap="round">
    <path d="M30 62 L34 68" stroke="#FF7FA8"/><path d="M62 30 L68 34" stroke="#7ED9C4"/>
    <path d="M68 60 L74 62" stroke="#8FA8F5"/><path d="M44 78 L50 80" stroke="#FFE066"/>
    <path d="M68 44 L72 40" stroke="#FF7FA8"/>
  </g>
  `,
  /* P — 탁구 라켓 */
  paddle: `
  <rect x="40" y="48" width="14" height="42" rx="6" fill="#B6774A"/>
  <circle cx="50" cy="32" r="24" fill="#FF7FA8"/>
  <circle cx="50" cy="32" r="14" fill="#FFC2D6" stroke="none"/>
  <path d="M35 22 C39 16 45 13 51 13" fill="none" stroke="#fff" stroke-width="3.5"/>
  `,
  /* Q — 꼬리 달린 풍선 */
  balloonQ: `
  <path d="M48 80 C56 86 62 88 74 92" fill="none" stroke="#40304D" stroke-width="3.2"/>
  <circle cx="46" cy="42" r="28" fill="#FF9FC0"/>
  <ellipse cx="37" cy="32" rx="7" ry="11" transform="rotate(-25 37 32)" fill="#FFC9DB" stroke="none"/>
  <path d="M46 70 L41 80 L52 78 Z" fill="#E85A8E"/>
  `,
  /* R — 한 다리 뻗은 친구 */
  walker: `
  <path d="M40 40 L40 86" fill="none" stroke="#40304D" stroke-width="20" stroke-linecap="round"/>
  <path d="M40 40 L40 86" fill="none" stroke="#7ED9C4" stroke-width="13" stroke-linecap="round"/>
  <path d="M42 54 L72 78" fill="none" stroke="#40304D" stroke-width="20" stroke-linecap="round"/>
  <path d="M42 54 L72 78" fill="none" stroke="#7ED9C4" stroke-width="13" stroke-linecap="round"/>
  <circle cx="38" cy="22" r="14" fill="#FFD65A"/>
  `,
  /* S — 구불구불 뱀 */
  snake: `
  <path d="M78 22 C66 8 44 10 36 26 C28 42 46 50 56 52 C70 56 76 68 66 80 C56 90 36 88 26 76" fill="none" stroke="#40304D" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M78 22 C66 8 44 10 36 26 C28 42 46 50 56 52 C70 56 76 68 66 80 C56 90 36 88 26 76" fill="none" stroke="#8FD98B" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="75" cy="17" r="3" fill="#40304D" stroke="none"/>
  <path d="M82 20 L90 17 M84 25 L91 25" stroke="#FF5A6E" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  `,
  /* T — 망치 */
  hammer: `
  <rect x="42" y="34" width="16" height="54" rx="6" fill="#B6774A"/>
  <rect x="16" y="13" width="68" height="22" rx="7" fill="#8FA8F5"/>
  <path d="M26 19 L74 19" stroke="#BFD0FF" stroke-width="4" fill="none"/>
  `,
  /* U — 말굽 자석 */
  magnet: `
  <path d="M24 12 L24 58 C24 80 36 92 50 92 C64 92 76 80 76 58 L76 12 L58 12 L58 56 C58 66 56 70 50 70 C44 70 42 66 42 56 L42 12 Z" fill="#FF5A6E"/>
  <rect x="24" y="12" width="18" height="16" fill="#E8E2F0"/>
  <rect x="58" y="12" width="18" height="16" fill="#E8E2F0"/>
  `,
  /* V — 피자 조각 */
  pizza: `
  <path d="M14 18 L86 18 L50 92 Z" fill="#FFD65A"/>
  <path d="M14 18 L86 18 L80 30 L20 30 Z" fill="#E8A34C"/>
  <circle cx="38" cy="42" r="6" fill="#FF5A5A" stroke="none"/>
  <circle cx="60" cy="46" r="6" fill="#FF5A5A" stroke="none"/>
  <circle cx="50" cy="66" r="5" fill="#FF5A5A" stroke="none"/>
  `,
  /* W — 출렁출렁 파도 */
  waveW: `
  <path d="M14 20 L30 78 L50 34 L70 78 L86 20" fill="none" stroke="#40304D" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M14 20 L30 78 L50 34 L70 78 L86 20" fill="none" stroke="#7CC6F2" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
  `,
  /* X — 교차한 두 연필 */
  crosspencils: `
  <g transform="rotate(45 50 50)">
    <rect x="44" y="10" width="12" height="70" rx="4" fill="#FFD65A"/>
    <path d="M44 80 L50 94 L56 80 Z" fill="#FFB36B"/>
  </g>
  <g transform="rotate(-45 50 50)">
    <rect x="44" y="10" width="12" height="70" rx="4" fill="#FF7FA8"/>
    <path d="M44 80 L50 94 L56 80 Z" fill="#FFB36B"/>
  </g>
  `,
  /* Y — 새싹 */
  sprout: `
  <path d="M50 92 L50 50" fill="none" stroke="#40304D" stroke-width="16" stroke-linecap="round"/>
  <path d="M50 92 L50 50" fill="none" stroke="#FFD65A" stroke-width="9" stroke-linecap="round"/>
  <path d="M50 54 C30 50 22 36 22 20 C40 20 50 32 50 54 Z" fill="#6CCB7A"/>
  <path d="M50 54 C70 50 78 36 78 20 C60 20 50 32 50 54 Z" fill="#8FD98B"/>
  <path d="M28 92 L72 92" stroke="#B6774A" stroke-width="5" fill="none" stroke-linecap="round"/>
  `,
  /* Z — 지그재그 길 */
  zigroad: `
  <path d="M16 18 L84 18 L22 82 L84 82" fill="none" stroke="#40304D" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M16 18 L84 18 L22 82 L84 82" fill="none" stroke="#B79CF2" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M16 18 L84 18 L22 82 L84 82" fill="none" stroke="#FFF8EF" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="butt"/>
  `
};

function shapeSVG(id, cls) {
  const inner = SHAPE_ART[id];
  if (!inner) return '';
  return `<svg class="shape-svg ${cls || ''}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g stroke="#40304D" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
}


const CHAR_ALT = { pinky: '분홍 돼지 핑키', popo: '분홍 돼지 포포', dino: '공룡 디노' };

function pinkySVG() {
  return `<svg class="char-svg" viewBox="0 0 150 150" aria-hidden="true" focusable="false">
  <g stroke="#40304D" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="75" cy="140" rx="40" ry="6" fill="#E8D8F0" stroke="none" opacity=".7"/>
    <path d="M45 44 L34 16 L62 30 Z" fill="#FF8FB4"/>
    <path d="M105 44 L116 16 L88 30 Z" fill="#FF8FB4"/>
    <path d="M42 34 L38 22 L52 29 Z" fill="#FFB3CD" stroke="none"/>
    <path d="M108 34 L112 22 L98 29 Z" fill="#FFB3CD" stroke="none"/>
    <ellipse cx="75" cy="112" rx="28" ry="22" fill="#FF9FC0"/>
    <rect x="53" y="124" width="15" height="12" rx="5" fill="#E85A8E"/>
    <rect x="82" y="124" width="15" height="12" rx="5" fill="#E85A8E"/>
    <ellipse cx="43" cy="102" rx="7" ry="11" transform="rotate(28 43 102)" fill="#FF9FC0"/>
    <ellipse cx="107" cy="102" rx="7" ry="11" transform="rotate(-28 107 102)" fill="#FF9FC0"/>
    <ellipse cx="75" cy="70" rx="42" ry="38" fill="#FFA3C4"/>
    <ellipse cx="75" cy="78" rx="17" ry="13" fill="#FF86AE"/>
    <ellipse cx="68" cy="78" rx="2.8" ry="4" fill="#D85A86" stroke="none"/>
    <ellipse cx="82" cy="78" rx="2.8" ry="4" fill="#D85A86" stroke="none"/>
    <circle cx="57" cy="60" r="6" fill="#40304D" stroke="none"/>
    <circle cx="93" cy="60" r="6" fill="#40304D" stroke="none"/>
    <circle cx="59" cy="58" r="2.2" fill="#fff" stroke="none"/>
    <circle cx="95" cy="58" r="2.2" fill="#fff" stroke="none"/>
    <circle cx="43" cy="76" r="7" fill="#FF6F9F" stroke="none" opacity=".45"/>
    <circle cx="107" cy="76" r="7" fill="#FF6F9F" stroke="none" opacity=".45"/>
    <path d="M66 92 Q75 99 84 92" fill="none"/>
    <path d="M112 108 C128 104 130 122 118 124 C110 125 112 114 120 116" fill="none" stroke="#E85A8E" stroke-width="4"/>
    <g transform="translate(106 26)">
      <circle cx="0" cy="-8" r="7" fill="#FFE066"/><circle cx="8" cy="-3" r="7" fill="#FFE066"/>
      <circle cx="5" cy="6" r="7" fill="#FFE066"/><circle cx="-4" cy="7" r="7" fill="#FFE066"/>
      <circle cx="-8" cy="-2" r="7" fill="#FFE066"/><circle cx="0" cy="0" r="6" fill="#FFB03B"/>
    </g>
  </g>
</svg>`;
}

function popoSVG() {
  return `<svg class="char-svg" viewBox="0 0 150 150" aria-hidden="true" focusable="false">
  <g stroke="#40304D" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="75" cy="140" rx="40" ry="6" fill="#E8D8F0" stroke="none" opacity=".7"/>
    <path d="M44 42 C30 26 44 14 58 26 C60 34 54 42 44 42 Z" fill="#FFB8CE"/>
    <path d="M106 42 C120 26 106 14 92 26 C90 34 96 42 106 42 Z" fill="#FFB8CE"/>
    <ellipse cx="75" cy="114" rx="28" ry="21" fill="#FFC2D4"/>
    <path d="M48 106 C48 128 60 140 75 140 C90 140 102 128 102 106 Z" fill="#8FE0C8"/>
    <rect x="66" y="106" width="18" height="10" rx="4" fill="#8FE0C8"/>
    <circle cx="75" cy="118" r="3.5" fill="#FFE066"/>
    <rect x="53" y="127" width="15" height="10" rx="5" fill="#E85A8E"/>
    <rect x="82" y="127" width="15" height="10" rx="5" fill="#E85A8E"/>
    <ellipse cx="75" cy="68" rx="41" ry="37" fill="#FFC2D4"/>
    <ellipse cx="75" cy="76" rx="16" ry="12" fill="#FFA3C4"/>
    <ellipse cx="68" cy="76" rx="2.6" ry="3.8" fill="#C96A8E" stroke="none"/>
    <ellipse cx="82" cy="76" rx="2.6" ry="3.8" fill="#C96A8E" stroke="none"/>
    <path d="M50 58 Q57 52 64 58" fill="none" stroke-width="4.5"/>
    <path d="M86 58 Q93 52 100 58" fill="none" stroke-width="4.5"/>
    <circle cx="43" cy="74" r="7" fill="#FF7FA8" stroke="none" opacity=".45"/>
    <circle cx="107" cy="74" r="7" fill="#FF7FA8" stroke="none" opacity=".45"/>
    <path d="M67 90 Q75 96 83 90" fill="none"/>
    <path d="M60 98 L75 104 L90 98 L75 110 Z" fill="#7ED9C4"/>
    <circle cx="75" cy="105" r="5" fill="#5BC2AA"/>
    <circle cx="48" cy="26" r="5" fill="#FFE066"/>
  </g>
</svg>`;
}

function dinoSVG() {
  return `<svg class="char-svg" viewBox="0 0 170 150" aria-hidden="true" focusable="false">
  <g stroke="#40304D" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="85" cy="140" rx="46" ry="6" fill="#E8D8F0" stroke="none" opacity=".7"/>
    <path d="M34 108 C14 116 6 98 10 84 C20 94 32 92 40 84" fill="#8FE0B8"/>
    <g fill="#FFD65A">
      <path d="M42 62 L36 44 L54 54 Z"/>
      <path d="M52 40 L52 22 L68 36 Z"/>
      <path d="M74 30 L80 12 L92 30 Z"/>
      <path d="M98 30 L108 14 L114 34 Z"/>
    </g>
    <ellipse cx="76" cy="98" rx="38" ry="38" fill="#8FE0B8"/>
    <ellipse cx="78" cy="106" rx="24" ry="24" fill="#FFF0C9"/>
    <path d="M48 124 L48 137 L64 137 L64 128" fill="#8FE0B8"/>
    <path d="M84 128 L84 137 L100 137 L100 124" fill="#8FE0B8"/>
    <path d="M52 96 C40 96 38 108 48 112" fill="#8FE0B8"/>
    <circle cx="108" cy="58" r="32" fill="#8FE0B8"/>
    <circle cx="99" cy="52" r="6.5" fill="#40304D" stroke="none"/>
    <circle cx="101.5" cy="49.5" r="2.4" fill="#fff" stroke="none"/>
    <circle cx="119" cy="52" r="6.5" fill="#40304D" stroke="none"/>
    <circle cx="121.5" cy="49.5" r="2.4" fill="#fff" stroke="none"/>
    <circle cx="92" cy="66" r="7" fill="#FF7FA8" stroke="none" opacity=".5"/>
    <circle cx="126" cy="66" r="7" fill="#FF7FA8" stroke="none" opacity=".5"/>
    <path d="M104 74 Q112 82 122 74" fill="none"/>
    <circle cx="106" cy="68" r="1.8" fill="#40304D" stroke="none"/>
    <circle cx="116" cy="68" r="1.8" fill="#40304D" stroke="none"/>
  </g>
</svg>`;
}

const CHAR_SVG = { pinky: pinkySVG, popo: popoSVG, dino: dinoSVG };

function charSVG(kind) {
  const asset = CHARACTER_ASSETS && CHARACTER_ASSETS[kind];
  if (asset) return `<img class="char-img" src="${escapeHTML(asset)}" alt="${CHAR_ALT[kind] || kind}">`;
  const fn = CHAR_SVG[kind];
  return fn ? fn() : '';
}


const NUM_COLORS = { 1: '#FF8FB0', 2: '#FFB347', 3: '#FFD65A', 4: '#8FD98B', 5: '#6FD6C2', 6: '#6FC3F2', 7: '#8FA8F5', 8: '#B79CF2', 9: '#F28FD0', 10: '#FF9A6B' };
const NUM_EYE_DX = { 1: 6, 2: 12, 3: 12, 4: 13, 5: 12, 6: 12, 7: 11, 8: 12, 9: 12, 10: 15 };
function numberBlockSVG(n) {
  const asset = CHARACTER_ASSETS && CHARACTER_ASSETS.numberBlocks && CHARACTER_ASSETS.numberBlocks[n];
  if (asset) return `<img class="char-img num-block-img" src="${escapeHTML(asset)}" alt="숫자 ${n} 블록 친구">`;
  const c = NUM_COLORS[n] || '#FFD65A';
  const fs = n === 10 ? 56 : 76;
  const y = n === 10 ? 72 : 76;
  const dx = NUM_EYE_DX[n] || 12;
  return `<svg class="char-svg num-block-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <ellipse cx="50" cy="93" rx="24" ry="4.5" fill="#E8D8F0"/>
    <text x="50" y="${y}" text-anchor="middle" font-family="Jua, 'Arial Rounded MT Bold', 'Pretendard', sans-serif" font-weight="900" font-size="${fs}" fill="${c}" stroke="#40304D" stroke-width="7" stroke-linejoin="round" paint-order="stroke fill">${n}</text>
    <circle cx="${50 - dx}" cy="48" r="4.6" fill="#40304D"/><circle cx="${50 + dx}" cy="48" r="4.6" fill="#40304D"/>
    <circle cx="${50 - dx + 1.4}" cy="46.6" r="1.6" fill="#fff"/><circle cx="${50 + dx + 1.4}" cy="46.6" r="1.6" fill="#fff"/>
    <circle cx="27" cy="59" r="4.5" fill="#FF7FA8" opacity=".55"/><circle cx="73" cy="59" r="4.5" fill="#FF7FA8" opacity=".55"/>
    <path d="M42 59 Q50 67 58 59" fill="none" stroke="#40304D" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

/* 칭찬·보상 스티커 목록 */
const STICKERS = {
  pinky: { name: '핑키 스티커', kind: 'char', value: 'pinky' },
  popo: { name: '포포 스티커', kind: 'char', value: 'popo' },
  dino: { name: '디노 스티커', kind: 'char', value: 'dino' },
  apple: { name: '사과 스티커', kind: 'art', value: 'apple' },
  star: { name: '별 스티커', kind: 'art', value: 'star' },
  rainbow: { name: '무지개 스티커', kind: 'art', value: 'rainbow' },
  ball: { name: '공 스티커', kind: 'art', value: 'ball' }
};
function stickerArt(st) {
  if (!st) return '';
  return st.kind === 'char' ? charSVG(st.value) : artSVG(st.value);
}
function stickerHTML(id, mini) {
  const st = STICKERS[id];
  if (!st) return '';
  const cls = mini ? 'sticker-mini' : 'sticker-badge';
  return `<span class="${cls}">${stickerArt(st)}</span>`;
}

const KEYS = {
  sound: 'sian.sound',
  stars: 'sian.stars',
  stickers: 'sian.stickers',
  recent: 'sian.recent'
};
function lsGet(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } }
function lsSet(key, value) { try { window.localStorage.setItem(key, value); return true; } catch (e) { return false; } }

function readStars() {
  const raw = lsGet(KEYS.stars);
  const v = parseInt(raw === null ? '0' : raw, 10);
  return Number.isFinite(v) && v > 0 ? v : 0;
}
function readStickers() {
  const raw = lsGet(KEYS.stickers);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    const out = [];
    arr.forEach((id) => { if (typeof id === 'string' && STICKERS[id] && !out.includes(id)) out.push(id); });
    return out;
  } catch (e) { return []; }
}
function readRecent() {
  const raw = lsGet(KEYS.recent);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((x) => x && typeof x.route === 'string' && typeof x.label === 'string').slice(0, 5);
  } catch (e) { return []; }
}
function markRecent(route) {
  const meta = ACTIVITY_META[route];
  if (!meta) return;
  const list = readRecent().filter((x) => x.route !== route);
  list.unshift({ route: route, label: meta.label, ts: Date.now() });
  lsSet(KEYS.recent, JSON.stringify(list.slice(0, 4)));
}
function grantReward(stickerId) {
  const total = readStars() + 1;
  lsSet(KEYS.stars, String(total));
  let isNew = false;
  const owned = readStickers();
  if (stickerId && STICKERS[stickerId] && !owned.includes(stickerId)) {
    owned.push(stickerId);
    lsSet(KEYS.stickers, JSON.stringify(owned));
    isNew = true;
  }
  updateBadges();
  return { total: total, isNew: isNew, sub: isNew ? '별 1개와 새 스티커를 받았어!' : '별 1개를 받았어!' };
}
function updateBadges() {
  const el = $('starCount');
  if (el) el.textContent = String(readStars());
}

/* ============================================================
   5. 소리 — 효과음(WebAudio) + 음성 합성(speechSynthesis) 공통
   ------------------------------------------------------------
   · 사용자 클릭/터치로만 재생합니다(자동 재생 없음).
   · cancel() 직후 바로 speak() 하면 iOS WebKit에서 새 발화가 씹히므로
     cancel 뒤 70ms 쉬고 speaking/pending이 풀릴 때까지 기다렸다가 speak 합니다.
   · voiceschanged 와 지연 재시도로 ko-KR/en-US 음성이 늦게 준비돼도 잡아냅니다.
   · 여러 문장은 utterance.onend 로 이어서 재생하고, 안전 타임아웃으로 멈춤을 막습니다.
   · 소리 끄기 상태에서는 실제 음성이 절대 나지 않습니다.
   · 미지원/발화 실패(onerror, 시작 안 됨)면 화면에 안내 배너를 보여 줍니다.
   ============================================================ */
let soundOn = lsGet(KEYS.sound) !== 'off';
let audioCtx = null;
const speech = {
  api: typeof window !== 'undefined' && !!window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function',
  voices: [], voicesLoaded: false, voicesHooked: false,
  gen: 0, queue: [], timer: 0, gapTimer: 0, poll: 0,
  speakingNow: false, failed: false, currentUtter: null
};

function getAudio() {
  if (!soundOn) return null;
  /* 효과음(sfx)과 음성(Web Audio)이 하나의 AudioContext 를 공유합니다.
     첫 터치에서 깨어난 컨텍스트를 음성 재생도 그대로 써서 추가 생성·잠금 해제 지연을 없앱니다. */
  const ctx = waCtxGet();
  if (!ctx) return null;
  if (ctx.state === 'suspended' && ctx.resume) {
    const p = ctx.resume();
    if (p && p.catch) p.catch(() => {});
  }
  return ctx;
}
function tone(freq, delay, dur, type, vol) {
  const ctx = getAudio();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.05, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.04);
  } catch (e) {}
}
const sfx = {
  tap() { tone(520, 0, 0.07, 'triangle', 0.04); },
  correct() { tone(660, 0, 0.11, 'triangle', 0.05); tone(880, 0.1, 0.16, 'triangle', 0.05); },
  try() { tone(300, 0, 0.14, 'sine', 0.035); },
  star() { tone(880, 0, 0.1, 'triangle', 0.04); tone(1175, 0.09, 0.16, 'triangle', 0.04); },
  win() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.24, 'triangle', 0.045)); }
};

/* ---------- 미리 만든 MP3 음성 플레이어 (개별 단독 클립 data URL) ----------
   아이폰 피클 앱(WKWebView)에는 speechSynthesis와 AudioContext가 없습니다.
   모든 음성은 audio/bank-XX.js 에 개별 클립(start=0)의 data:audio/mpeg;base64 URL 로 들어 있고,
   audio/clips.js 의 key -> [뱅크 번호, 길이(초)] 목록을 통해 꺼내 재생합니다.
   · 모든 클립이 start=0 인 단독 오디오이므로 currentTime seek · cold-start · 재생 위치 폴링이
     전혀 없습니다. "바나나"를 눌렀는데 "사과"가 나오거나 시작 직후 잘리는 일이 원천적으로 없습니다.
   · Web Audio(AudioContext 가 있는 기기): 그 클립 하나만 decodeAudioData 해 LRU 캐시(최대 360개)에
     보관하고 AudioBufferSourceNode.start(0) 로 즉시 재생합니다.
   · <audio> 폴백(아이폰 WKWebView 등): <audio> 하나에 a.src = dataUrl 로 그 클립만 재생하고
     ended 이벤트(와 넉넉한 안전 타임아웃)로 종료합니다.
   · 새 버튼을 누르거나 화면을 옮기면 이전에 재생 중이던 음성과 대기열을 즉시 멈추고
     새로 요청한 클립만 재생합니다 (한 번의 say([A, B]) 호출 안의 클립들은 끝까지 이어 재생).
   · 소리 끄기: play()를 호출하지 않고 재생 중이던 소리도 즉시 멈춥니다.
   · 클립이 없거나 재생 실패: speechSynthesis로 넘어가고, 둘 다 안 되면 안내 배너. */
const speechAudio = {
  el: null, gen: 0, queue: [], playing: false, current: null,
  unlocked: false, stopTimer: 0,
  mode: '', waSource: null, waKey: null, startedAt: 0
};

/* 클립 key -> data:audio/mpeg;base64 URL (audio/bank-XX.js + audio/clips.js) */
function clipUrlFor(key) {
  try {
    const meta = window.AUDIO_CLIPS ? window.AUDIO_CLIPS[key] : null;
    if (!meta || !meta[0]) return null;
    const banks = window.AUDIO_BANKS;
    const bank = banks ? banks[meta[0]] : null;
    const url = bank ? bank[key] : null;
    return (typeof url === 'string' && url) ? url : null;
  } catch (e) { return null; }
}

/* ---------- Web Audio API 즉시 재생 엔진 (AudioContext + AudioBuffer) ----------
   AudioContext 가 있는 기기(브라우저·안드로이드 등)에서는 현재 화면에 필요한 개별 클립만
   data URL → ArrayBuffer → decodeAudioData 로 디코딩해 LRU 캐시(최대 360개)에 보관하고
   AudioBufferSourceNode.start(0) 로 파일 탐색 없이 즉시 재생합니다.
   · AudioContext 가 없는 기기(아이폰 피클 앱 WKWebView 등)·아직 디코딩 중인 클립은
     <audio> 경로로 안전하게 폴백합니다 (같은 클립 data URL, start = 0).
   · 첫 pointerdown/touchstart/click 제스처에서 AudioContext.resume() 으로 잠금을 풉니다.
   · 소리 토글·화면 전환·새 say() 의 이전 음성 즉시 중단 규칙은 <audio> 와 동일하게 적용됩니다. */
const WA_MAX_BUFFERS = 360;
const WA_TRIM_THRESHOLD = 0.015;   /* 앞 무음/MP3 인코더 패딩 판정 진폭 임계값 */
const WA_TRIM_PAD_SEC = 0.004;     /* 첫 유음 앞 4ms 여유 */
const WA_TRIM_MAX_SEC = 0.25;      /* 앞 무음 스킵 최대 0.25s cap */
const WA_TRIM_END_THRESHOLD = 0.012; /* 뒤쪽 무음 판정: Math.abs(s) > 0.012 인 마지막 샘플 */
const WA_TRIM_END_PAD_SEC = 0.05;    /* 마지막 유음 뒤 0.05s 여유 */
const WA_TRIM_MIN_PLAY_SEC = 0.08;   /* 뒤 무음 스킵 후 최소 재생 길이 */
const WA_PREPARE_BATCH = 6;        /* 나머지 클립 소배치 디코딩 크기 */
const WA_PREPARE_GAP_MS = 10;      /* 소배치 사이 간격 */
const wa = {
  ctx: null, unavailable: false, buffers: {}, order: [], pending: {}, failed: {}, promises: {}, trimStart: {}, trimEnd: {}, want: {},
  maxBuffers: WA_MAX_BUFFERS, prepareSeq: 0, prepareTimer: 0
};
/* AUDIO_PCM(clips.js: count:1..10 초경량 PCM 직결) 디코드 결과 Float32Array 캐시 */
const waPcmFloats = {};
const audioTrace = [];
function traceAudio(type, extra) {
  try {
    const o = { t: Math.round(performance.now() * 10) / 10, type: type };
    if (extra) {
      for (const k in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, k) && extra[k] !== undefined) o[k] = extra[k];
      }
    }
    audioTrace.push(o);
    if (audioTrace.length > 400) audioTrace.splice(0, audioTrace.length - 300);
  } catch (e) {}
}

function waSupported() {
  return !wa.unavailable && !!(window.AudioContext || window.webkitAudioContext);
}
function waCtxGet() {
  if (!waSupported()) return null;
  if (audioCtx) { wa.ctx = audioCtx; return audioCtx; }
  if (!wa.ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      /* iOS 사파리/피클 앱 WKWebView 호환을 위해 sampleRate 옵션 없이 기본 생성자를 씁니다.
         (개별 클립도 24kHz 모노 mp3 이고 decodeAudioData 가 기기 샘플레이트로 리샘플링합니다.)
         sfx 의 audioCtx 와 음성용 wa.ctx 를 하나로 통합 — 첫 제스처부터 같은 컨텍스트가 깨어 있습니다. */
      wa.ctx = new AC();
      audioCtx = wa.ctx;
    } catch (e) { wa.ctx = null; wa.unavailable = true; return null; }
  }
  return wa.ctx;
}
function waResume() {
  const ctx = waCtxGet();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      const p = ctx.resume();
      if (p && p.catch) p.catch(() => {});
    }
  } catch (e) {}
}
/* data:audio/mpeg;base64,… → ArrayBuffer (decodeAudioData 용) */
function waDataUrlToArrayBuffer(url) {
  const comma = url.indexOf(',');
  const meta = comma >= 0 ? url.slice(0, comma) : '';
  const body = comma >= 0 ? url.slice(comma + 1) : url;
  const bin = /;base64/i.test(meta) ? atob(body) : decodeURIComponent(body);
  const len = bin.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i) & 0xff;
  return bytes.buffer;
}
function waTouch(key) {
  const i = wa.order.indexOf(key);
  if (i >= 0) wa.order.splice(i, 1);
  wa.order.push(key);
}
function waEvict() {
  if (Object.keys(wa.buffers).length <= wa.maxBuffers) return;
  for (let i = 0; i < wa.order.length;) {
    if (Object.keys(wa.buffers).length <= wa.maxBuffers) break;
    const k = wa.order[i];
    if (!wa.buffers[k]) { wa.order.splice(i, 1); continue; }
    if (wa.want[k] || speechAudio.waKey === k) { i += 1; continue; }
    delete wa.buffers[k];
    delete wa.trimStart[k];
    delete wa.trimEnd[k];
    wa.order.splice(i, 1);
  }
}
/* 디코딩된 AudioBuffer 의 앞쪽 무음(MP3 인코더 패딩 ~25–46ms · 앞 무음 15–140ms)과
   뒤쪽 무음을 스캔해 재생 구간 [start, end] (초) 를 구합니다.
   · start: 첫 유음(Math.abs(s) > 0.015) 시작 시각 - 4ms 여유 (최대 0.25s)
   · end:   마지막 유음(Math.abs(s) > 0.012) 샘플 + 0.05s 여유 (클립 끝을 넘지 않음)
   getChannelData(0) 를 양끝에서 훑기만 하므로 클립당 0.1ms 미만입니다. */
function waScanTrim(buf) {
  try {
    const ch = buf.getChannelData(0);
    const sr = buf.sampleRate || 44100;
    const len = ch.length;
    const dur = buf.duration || (len / sr);
    /* 앞쪽 */
    const th = WA_TRIM_THRESHOLD;
    let first = -1;
    for (let i = 0; i < len; i++) {
      const s = ch[i];
      if (s > th || s < -th) { first = i; break; }
    }
    let trimStart = 0;
    if (first > 0) {
      trimStart = first / sr - WA_TRIM_PAD_SEC;
      if (trimStart < 0) trimStart = 0;
      let maxTrim = WA_TRIM_MAX_SEC;
      if (dur > 0.1 && maxTrim > dur - 0.05) maxTrim = Math.max(0, dur - 0.05);
      if (trimStart > maxTrim) trimStart = maxTrim;
      trimStart = Math.round(trimStart * 10000) / 10000;
    }
    /* 뒤쪽 */
    const thEnd = WA_TRIM_END_THRESHOLD;
    let last = -1;
    for (let i = len - 1; i >= 0; i--) {
      const s = ch[i];
      if (s > thEnd || s < -thEnd) { last = i; break; }
    }
    let trimEnd = dur;
    if (last >= 0) {
      const e = (last + 1) / sr + WA_TRIM_END_PAD_SEC;
      if (e < trimEnd) trimEnd = e;
      trimEnd = Math.round(trimEnd * 10000) / 10000;
    }
    if (!(trimEnd > trimStart + 0.02)) trimEnd = dur;
    return { start: trimStart, end: trimEnd };
  } catch (e) { return { start: 0, end: 0 }; }
}
/* AUDIO_PCM(clips.js) 에 count:1..10 초경량 PCM 직결 데이터가 있는지 */
function waPcmHas(key) {
  try {
    const pcm = window.AUDIO_PCM;
    return !!(pcm && Object.prototype.hasOwnProperty.call(pcm, key));
  } catch (e) { return false; }
}
/* AUDIO_PCM 한 키(base64 mu-law/i16) → Float32Array (-1..1). 디코드 결과는 캐시합니다. */
function waPcmFloat(key) {
  if (waPcmFloats[key]) return waPcmFloats[key];
  const rec = window.AUDIO_PCM ? window.AUDIO_PCM[key] : null;
  if (!rec || !rec.b64) return null;
  let bin = null;
  try { bin = atob(rec.b64); } catch (e) { return null; }
  const n = bin.length;
  const isI16 = rec.enc === 'i16';
  const out = new Float32Array(isI16 ? (n >> 1) : n);
  if (isI16) {
    for (let i = 0, j = 0; i + 1 < n; i += 2, j++) {
      let v = bin.charCodeAt(i) | (bin.charCodeAt(i + 1) << 8);
      if (v >= 32768) v -= 65536;
      out[j] = v / 32768;
    }
  } else {
    /* G.711 mu-law 8-bit → linear PCM */
    for (let i = 0; i < n; i++) {
      const u = (~bin.charCodeAt(i)) & 0xff;
      const sign = u & 0x80;
      const exp = (u >> 4) & 0x07;
      const mant = u & 0x0f;
      let t = ((mant << 3) + 0x84) << exp;
      t -= 0x84;
      out[i] = (sign ? -t : t) / 32768;
    }
  }
  waPcmFloats[key] = out;
  return out;
}
/* AUDIO_PCM 직결 클립: decodeAudioData 없이 ctx.createBuffer + copyToChannel 로
   AudioBuffer 를 동기(0.01ms 수준)로 즉시 생성합니다. 실패하면 null 을 돌려 MP3 경로로 폴백합니다. */
function waPcmBuild(key) {
  const rec = window.AUDIO_PCM ? window.AUDIO_PCM[key] : null;
  if (!rec) return null;
  const ctx = waCtxGet();
  if (!ctx || typeof ctx.createBuffer !== 'function') return null;
  const f32 = waPcmFloat(key);
  if (!f32 || !f32.length) return null;
  const sr = Number(rec.sr) || 16000;
  let buf = null;
  try {
    buf = ctx.createBuffer(1, f32.length, sr);
    if (buf.copyToChannel) buf.copyToChannel(f32, 0);
    else buf.getChannelData(0).set(f32);
  } catch (e) { return null; }
  const scan = waScanTrim(buf);
  const trim = scan.start;
  if (trim > 0) wa.trimStart[key] = trim;
  if (scan.end > 0) wa.trimEnd[key] = scan.end;
  traceAudio('wa.pcmBuffer', { clip: key, samples: f32.length, sr: sr, dur: Math.round(buf.duration * 1000) / 1000, trim: trim, trimEnd: scan.end });
  return buf;
}
/* 클립 하나만 data URL → decodeAudioData 로 메모리에 올립니다. 디코딩 Promise 를 돌려줍니다. */
function waLoadBuffer(key) {
  if (!key || !waSupported()) return null;
  if (wa.buffers[key]) return Promise.resolve(wa.buffers[key]);
  if (wa.promises[key]) return wa.promises[key];
  if (wa.failed[key]) return null;
  const ctx = waCtxGet();
  if (!ctx || typeof ctx.decodeAudioData !== 'function') { wa.unavailable = true; return null; }
  if (typeof Promise === 'undefined') { wa.failed[key] = true; return null; }
  /* AUDIO_PCM 직결 데이터(count:1..10): decodeAudioData 를 거치지 않고 동기 생성해 즉시 완료 */
  if (waPcmHas(key) && !wa.buffers[key]) {
    const pb = waPcmBuild(key);
    if (pb) {
      wa.buffers[key] = pb;
      waTouch(key);
      waEvict();
      return Promise.resolve(pb);
    }
  }
  const url = clipUrlFor(key);
  if (!url) { wa.failed[key] = true; traceAudio('wa.noUrl', { clip: key }); return null; }
  wa.pending[key] = true;
  traceAudio('wa.decodeReq', { clip: key });
  const p = Promise.resolve()
    .then(() => waDataUrlToArrayBuffer(url))
    .then((ab) => new Promise((resolve, reject) => {
      let settled = false;
      const ok = (buf) => { if (!settled) { settled = true; resolve(buf); } };
      const bad = (err) => { if (!settled) { settled = true; reject(err || new Error('decode error')); } };
      try {
        const ret = ctx.decodeAudioData(ab, ok, bad);
        if (ret && typeof ret.then === 'function') ret.then(ok, bad);
      } catch (e) { bad(e); }
    }))
    .then((buf) => {
      delete wa.pending[key];
      delete wa.promises[key];
      if (buf && buf.duration > 0) {
        wa.buffers[key] = buf;
        const scan = waScanTrim(buf);
        const trim = scan.start;
        if (trim > 0) wa.trimStart[key] = trim;
        if (scan.end > 0) wa.trimEnd[key] = scan.end;
        waTouch(key);
        waEvict();
        traceAudio('wa.decoded', { clip: key, dur: Math.round(buf.duration * 100) / 100, sr: buf.sampleRate, trim: trim, trimEnd: scan.end });
        return buf;
      }
      wa.failed[key] = true;
      traceAudio('wa.decodeFailed', { clip: key });
      return null;
    })
    .catch(() => {
      delete wa.pending[key];
      delete wa.promises[key];
      wa.failed[key] = true;
      traceAudio('wa.decodeFailed', { clip: key });
      return null;
    });
  wa.promises[key] = p;
  return p;
}
/* 클립 하나를 최우선으로 디코딩(이미 진행 중이면 그 Promise 재사용)해 돌려줍니다. */
function waEnsureBuffer(key) {
  if (!key || !waSupported()) return null;
  if (wa.buffers[key]) { waTouch(key); return Promise.resolve(wa.buffers[key]); }
  if (wa.failed[key]) return null;
  return waLoadBuffer(key);
}
/* 화면(라우트)에서 미리 디코딩해 둘 개별 클립 목록 — 그 화면이 쓰는 클립만 올립니다 */
function waKeysForRoute(route) {
  const list = [];
  const add = (k) => { if (k && list.indexOf(k) < 0) list.push(k); };
  const addNum = (prefix, from, to) => { for (let i = from; i <= to; i++) add(prefix + i); };
  const addLetters = (prefix) => { for (let i = 0; i < 26; i++) add(prefix + String.fromCharCode(65 + i)); };
  const addWords = () => { if (typeof WORD_LIST !== 'undefined') WORD_LIST.forEach((w) => add('word:' + w)); };
  if (route === 'home') { add('home'); }
  else if (route === 'korean' || route === 'korean-trace') {
    if (typeof KOREAN_TRACE !== 'undefined') KOREAN_TRACE.forEach((it) => add('kr:' + it.ch));
  } else if (route === 'korean-consonant' || route === 'korean-vowel') {
    if (typeof KOREAN_TRACE !== 'undefined') KOREAN_TRACE.forEach((it) => add('krOnly:' + it.ch));
    addWords();
    add('quizPrompt:consonant'); add('quizPrompt:vowel');
    add('quizComplete:consonant'); add('quizComplete:vowel');
  } else if (route === 'number-trace') {
    addNum('num:', 1, 30);
  } else if (route === 'alphabet') {
    addLetters('abc:');
  } else if (route === 'abc-case') {
    addLetters('abcName:'); add('abcCaseIntro'); add('abcCasePraise'); add('abcCaseHint'); add('abcCaseDone');
  } else if (route === 'abc-phonics') {
    addLetters('abcWord:'); addLetters('abcName:'); add('retry'); add('abcPhonicsIntro'); add('abcPhonicsPraise'); add('abcPhonicsHint'); add('abcPhonicsDone');
  } else if (route === 'abc-pop') {
    addLetters('abcName:'); add('abcPopIntro'); add('abcPopPraise'); add('abcPopHint'); add('abcPopDone');
  } else if (route === 'abc-train') {
    addLetters('abcName:'); add('abcTrainIntro'); add('abcTrainListen'); add('abcTrainPraise'); add('abcTrainHint'); add('abcTrainDone');
  } else if (route === 'words' || route === 'words-learn') {
    addWords();
  } else if (route === 'words-match') {
    addWords(); if (typeof WORD_LIST !== 'undefined') WORD_LIST.forEach((w) => add('match:' + w)); add('matchFinish'); add('retry');
  } else if (route === 'words-soccer') {
    addWords(); if (typeof WORD_LIST !== 'undefined') WORD_LIST.forEach((w) => add('soccerGoal:' + w)); add('soccerMiss'); add('soccerComplete');
  } else if (route === 'number-car') {
    add('carItem:star'); add('carItem:apple'); add('carItem:footprint'); add('carItem:ball'); add('carItem:banana'); add('carItem:grapes');
    addNum('carGoal:', 1, 10); addNum('carHere:', 1, 10); addNum('carFound:', 1, 10); addNum('carTarget:', 1, 10);
    add('carComplete'); add('retry');
  } else if (route === 'minigames') {
    add('mgMenuIntro');
  } else if (route === 'mg-pattern') {
    add('mgPatternIntro'); add('mgPatternPraise'); add('mgPatternHint'); add('mgPatternDone');
  } else if (route === 'mg-memory') {
    add('mgMemoryIntro'); add('mgMemoryPair'); add('mgMemoryHint'); add('mgMemoryDone');
    addWords();
  } else if (route === 'mg-add') {
    add('mgAddIntro'); add('mgAddHint'); add('mgAddDone');
    add('mgAddQ:1:1'); add('mgAddQ:2:1'); add('mgAddQ:2:3'); add('mgAddQ:3:3'); add('mgAddQ:4:2'); add('mgAddQ:5:3');
    add('mgAddQ:4:4'); add('mgAddQ:5:5'); add('mgAddQ:7:2'); add('mgAddQ:2:2');
    for (let n = 2; n <= 10; n++) add('mgAddPraise:' + n);
  } else if (route === 'mg-compare') {
    add('mgCompareIntro'); add('mgComparePraise'); add('mgCompareHint'); add('mgCompareDone');
    add('mgCmpQ:dino'); add('mgCmpQ:stars'); add('mgCmpQ:train'); add('mgCmpQ:ball'); add('mgCmpQ:apple');
    add('mgCmpQLarge'); add('mgCmpQMany'); addWords();
  } else if (route === 'mg-dot') {
    addNum('count:', 1, 20);
    add('mgDotIntro'); add('mgDotStart'); add('mgDotStart5'); add('mgDotStart10'); add('mgDotStart12'); add('mgDotStart15'); add('mgDotStart20');
    add('mgDotHint'); add('mgDotOutline'); add('mgDotMore'); add('mgDotDone');
  } else if (route === 'coloring') {
    add('coloringIntro'); add('coloringPick'); add('coloringDone'); add('coloringMore');
  } else if (route === 'color-mix') {
    add('colorMixIntro'); add('colorMixAgain'); add('colorMixPaint');
    ['red', 'yellow', 'blue', 'green', 'white', 'black'].forEach((c) => add('cmxBase:' + c));
    COLOR_MIX_KEYS.forEach((k) => add('cmxMix:' + k));
  }
  if (route === 'car-town' || route === 'town-delivery' || route === 'town-traffic' || route === 'town-cleaner') {
    if (typeof townAudioKeysForRoute === 'function') townAudioKeysForRoute(route).forEach(add);
  }
  add('soundOn');  /* 소리 켜기 안내음은 어느 화면에서나 즉시 재생되도록 항상 준비 */
  return list;
}
/* 화면 진입 즉시 가장 먼저 디코딩할 첫 안내·핵심 클립 목록 (나머지는 소배치로 디코딩) */
function waPriorityKeys(route) {
  const out = [];
  const add = (k) => { if (k && out.indexOf(k) < 0) out.push(k); };
  if (route === 'home') { add('home'); }
  else if (route === 'korean-trace') {
    if (typeof KOREAN_TRACE !== 'undefined' && KOREAN_TRACE[0]) add('kr:' + KOREAN_TRACE[0].ch);
  } else if (route === 'number-trace') { add('num:1'); }
  else if (route === 'alphabet') { add('abc:A'); }
  else if (route === 'korean-consonant' || route === 'korean-vowel') {
    if (typeof KOREAN_TRACE !== 'undefined' && KOREAN_TRACE[0]) add('krOnly:' + KOREAN_TRACE[0].ch);
    add(route === 'korean-consonant' ? 'quizPrompt:consonant' : 'quizPrompt:vowel');
  } else if (route === 'abc-case') { add('abcCaseIntro'); add('abcCaseHint'); }
  else if (route === 'abc-phonics') { add('abcPhonicsIntro'); add('abcPhonicsHint'); }
  else if (route === 'abc-pop') { add('abcPopIntro'); add('abcPopHint'); }
  else if (route === 'abc-train') { add('abcTrainIntro'); add('abcTrainListen'); }
  else if (route === 'words-learn') {
    if (typeof WORD_POOL !== 'undefined' && WORD_POOL[0]) add('word:' + WORD_POOL[0].word);
    else if (typeof WORD_LIST !== 'undefined' && WORD_LIST[0]) add('word:' + WORD_LIST[0]);
  } else if (route === 'words' || route === 'words-match' || route === 'words-soccer') {
    if (typeof WORD_LIST !== 'undefined' && WORD_LIST[0]) add('word:' + WORD_LIST[0]);
  } else if (route === 'number-car') {
    add('carItem:star'); add('carGoal:1'); add('carHere:1'); add('carFound:1'); add('carTarget:1');
  } else if (route === 'minigames') { add('mgMenuIntro'); }
  else if (route === 'mg-pattern') { add('mgPatternIntro'); add('mgPatternHint'); }
  else if (route === 'mg-memory') { add('mgMemoryIntro'); add('mgMemoryHint'); }
  else if (route === 'mg-add') { add('mgAddIntro'); add('mgAddHint'); }
  else if (route === 'mg-compare') { add('mgCompareIntro'); add('mgCompareHint'); }
  else if (route === 'mg-dot') {
    add('mgDotStart'); add('mgDotHint'); add('count:1'); add('count:2'); add('count:3');
  } else if (route === 'coloring') { add('coloringIntro'); }
  else if (route === 'color-mix') { add('colorMixIntro'); add('colorMixPaint'); }
  else if (route === 'car-town' || route === 'town-delivery' || route === 'town-traffic' || route === 'town-cleaner') {
    if (typeof townPriorityKeysForRoute === 'function') townPriorityKeysForRoute(route).forEach(add);
  }
  return out;
}
function prepareAudioForRoute(route) {
  if (!soundOn || !waSupported()) return;
  const r = route || routeNow;
  const list = waKeysForRoute(r);
  const want = {};
  list.forEach((k) => { want[k] = true; });
  wa.want = want;
  /* 화면을 빠르게 옮기면 이전 화면에서 남은 소배치 디코딩 예약은 취소합니다 */
  wa.prepareSeq += 1;
  const seq = wa.prepareSeq;
  if (wa.prepareTimer) { clearTimeout(wa.prepareTimer); wa.prepareTimer = 0; }
  const priority = waPriorityKeys(r).filter((k) => want[k]);
  const prioSet = {};
  priority.forEach((k) => { prioSet[k] = true; });
  /* 첫 안내/핵심 클립은 먼저 디코딩하고, 나머지는 6개씩 10ms 간격 소배치로 디코딩해
     메인 스레드·오디오 스레드 경합을 없앱니다. */
  priority.forEach((k) => waLoadBuffer(k));
  const rest = list.filter((k) => !prioSet[k]);
  let i = 0;
  const step = () => {
    wa.prepareTimer = 0;
    if (seq !== wa.prepareSeq) return;
    const batch = rest.slice(i, i + WA_PREPARE_BATCH);
    i += WA_PREPARE_BATCH;
    batch.forEach((k) => waLoadBuffer(k));
    if (i < rest.length) wa.prepareTimer = setTimeout(step, WA_PREPARE_GAP_MS);
    waEvict();
  };
  if (rest.length) wa.prepareTimer = setTimeout(step, WA_PREPARE_GAP_MS);
  waEvict();
}
/* 재생 준비된 버퍼가 있으면 반환합니다. 아직 없으면 지금이라도 디코딩을 시작해 두고 null.
   AUDIO_PCM 직결 데이터(count:1..10)는 이 자리에서 createBuffer 로 동기 생성합니다 (0ms). */
function waReadyBuffer(key) {
  if (!key || !waSupported()) return null;
  const ctx = waCtxGet();
  if (!ctx) return null;
  let buf = wa.buffers[key];
  if (!buf && waPcmHas(key)) {
    buf = waPcmBuild(key);
    if (buf) {
      wa.buffers[key] = buf;
      waTouch(key);
      waEvict();
    }
  }
  if (!buf) {
    if (!wa.pending[key] && !wa.failed[key]) waLoadBuffer(key);
    return null;
  }
  waTouch(key);
  if (ctx.state === 'suspended') waResume();
  return buf;
}

/* <audio> 폴백용 단일 요소. 모든 클립이 start=0 단독 오디오이므로 seek·위치 폴링이 없습니다. */
function getAudioEl() {
  if (typeof Audio === 'undefined') return null;
  if (!speechAudio.el) {
    const a = new Audio();
    a.preload = 'auto';
    try { a.setAttribute('preload', 'auto'); } catch (e) {}
    try { a.playsInline = true; } catch (e) {}
    try { a.setAttribute('playsinline', ''); } catch (e) {}
    a.addEventListener('ended', () => {
      if (!speechAudio.playing) return;
      finishCurrentClip(speechAudio.gen);
    });
    a.addEventListener('error', () => {
      if (!speechAudio.playing || !speechAudio.current) return;
      onClipFail(speechAudio.current, speechAudio.gen);
    });
    a.addEventListener('playing', () => {
      const cur = speechAudio.current;
      traceAudio('audio.playing', { clip: cur && cur.clip, ct: Math.round(a.currentTime * 1000) / 1000, muted: a.muted, srcIsData: String(a.getAttribute('src') || '').indexOf('data:') === 0 });
    });
    speechAudio.el = a;
  }
  return speechAudio.el;
}

function clearClipTimers() {
  if (speechAudio.stopTimer) { clearTimeout(speechAudio.stopTimer); speechAudio.stopTimer = 0; }
}

/* Web Audio 로 재생 중인 AudioBufferSourceNode 를 즉시 멈춥니다 */
function stopWaSource() {
  const src = speechAudio.waSource;
  const clip = speechAudio.current && speechAudio.current.clip;
  speechAudio.waSource = null;
  speechAudio.waKey = null;
  if (!src) return;
  traceAudio('wa.stop', { clip: clip });
  try { src.onended = null; } catch (e) {}
  try { src.stop(0); } catch (e) {}
  try { src.disconnect(); } catch (e) {}
}

function stopAudio() {
  speechAudio.gen += 1;
  speechAudio.queue = [];
  speechAudio.playing = false;
  stopWaSource();
  speechAudio.current = null;
  speechAudio.mode = '';
  clearClipTimers();
  const a = speechAudio.el;
  if (a) {
    try { a.pause(); } catch (e) {}
    try { a.muted = false; } catch (e) {}
  }
}

/* 현재 클립이 끝났을 때: 멈추고, 대기 중인 다음 클립이 있으면 이어서 재생 */
function finishCurrentClip(gen) {
  if (gen !== speechAudio.gen) return;
  clearClipTimers();
  speechAudio.playing = false;
  stopWaSource();
  const a = speechAudio.el;
  if (a) { try { a.pause(); } catch (e) {} }
  speechAudio.current = null;
  speechAudio.mode = '';
  traceAudio('clipEnd');
  if (speechAudio.queue.length) { playNextQueuedClip(gen); return; }
}

function normalizeClipParts(input) {
  const arr = Array.isArray(input) ? input : [input];
  const out = [];
  arr.forEach((p) => {
    if (p == null) return;
    if (typeof p === 'string') { if (p.trim()) out.push({ clip: p.trim() }); return; }
    if (p.pause != null) { const ms = Number(p.pause); if (ms > 0) out.push({ pause: ms }); return; }
    if (p.clip) { out.push({ clip: String(p.clip), text: p.text ? String(p.text) : '' }); return; }
    if (p.text) { out.push({ clip: null, text: String(p.text) }); return; }
  });
  return out;
}

/* 음성 재생: 클립 키 문자열 또는 [{clip:'키'}] 배열.
   한 번의 호출 안에 들어 있는 클립들은 대기열(queue)에 넣어 순서대로 끝까지 이어 재생합니다.
   다만 새 버튼 탭 등으로 say()가 새로 호출되면, 이전에 재생 중이던 음성과 남은 대기열을
   즉시 멈추고 이번 호출의 클립들만 바로 재생합니다.
   opts.append: 같은 동작(예: 손가락으로 점 1→8을 한 번에 이어 그리기) 안에서 앞 음성 뒤에
   새 클립을 이어 붙입니다 (앞 음성을 자르지 않고 순서대로 재생). */
function say(input, opts) {
  if (!soundOn) return false;
  const parts = normalizeClipParts(input);
  if (!parts.length) return false;
  const append = !!(opts && opts.append);
  /* 새 요청: 이전 음성·대기열을 즉시 중단 (say([A, B]) 안의 연속 클립은 아래에서 이어 재생) */
  if (!append && (speechAudio.playing || speechAudio.queue.length || speechAudio.current || speech.speakingNow || speech.queue.length)) stopSpeech();
  const plan = [];
  let missing = false;
  parts.forEach((p) => {
    if (p.pause) { plan.push({ pause: p.pause }); return; }
    const info = p.clip ? clipInfo(p.clip) : null;
    if (info) plan.push({ clip: p.clip, url: info.url, dur: info.dur || 0, text: info.text });
    else { missing = true; plan.push({ clip: p.clip, url: null, text: p.text || '' }); }
  });
  if (missing) {
    const texts = plan.map((p) => p.text).filter(Boolean);
    stopSpeech();
    if (texts.length && speechReady()) { synthSay(texts.length === 1 ? texts[0] : texts, opts); return true; }
    showSpeechNotice();
    return false;
  }
  speechAudio.unlocked = true;
  /* 대기열이 지나치게 길어지지 않게 오래 전에 예약된 것부터 정리 */
  if (speechAudio.queue.length > 12) speechAudio.queue.splice(0, speechAudio.queue.length - 10);
  traceAudio('say', { clip: plan.map((p) => p.clip || (p.pause ? 'pause' : '')).join(','), append: append, soundOn: soundOn });
  plan.forEach((p) => speechAudio.queue.push(p));
  if (!speechAudio.playing) {
    const gen = speechAudio.gen;
    playNextQueuedClip(gen);
  }
  return true;
}

function playNextQueuedClip(gen) {
  if (gen !== speechAudio.gen) return;
  if (!soundOn) { stopSpeech(); return; }
  const item = speechAudio.queue.shift();
  if (!item) { speechAudio.playing = false; speechAudio.current = null; return; }
  if (item.pause) {
    speechAudio.playing = true;
    speechAudio.current = null;
    clearClipTimers();
    speechAudio.stopTimer = setTimeout(() => {
      speechAudio.stopTimer = 0;
      if (gen === speechAudio.gen) playNextQueuedClip(gen);
    }, item.pause);
    return;
  }
  /* Web Audio 즉시 재생: 이 클립 하나만 디코딩돼 있으면 파일 탐색·seek 없이 바로 시작 */
  if (item.url && waSupported()) {
    /* AUDIO_PCM 직결 클립(count:1..10)은 이 순간에도 decodeAudioData 없이 동기 생성해 즉시 재생 */
    if (!wa.buffers[item.clip] && waPcmHas(item.clip)) waReadyBuffer(item.clip);
    const waBuf = wa.buffers[item.clip];
    if (waBuf) {
      waTouch(item.clip);
      const ctx = waCtxGet();
      if (ctx && ctx.state === 'suspended') waResume();
      if (playClipWebAudio(item, gen, waBuf)) return;
    } else if (!wa.failed[item.clip]) {
      /* 아직 디코딩 중(pending)이거나 막 요청된 클립: 느린 <audio>(AVPlayer 200~400ms 지연)로
         바로 떨어지지 않고 이 클립 1개만 최우선으로 디코딩 완료 직후 Web Audio 로 재생합니다.
         단, 그 사이 gen 이 바뀌면(새 say/화면 이동/소리 끔) 버리고 재생하지 않습니다. */
      const p = waEnsureBuffer(item.clip);
      const ctx = waCtxGet();
      if (p && typeof p.then === 'function' && ctx) {
        speechAudio.current = item;
        speechAudio.playing = true;
        speechAudio.mode = 'wa-pending';
        speechAudio.waKey = item.clip;
        speechAudio.startedAt = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        clearClipTimers();
        traceAudio('wa.decodeWait', { clip: item.clip });
        p.then((buf) => {
          if (gen !== speechAudio.gen || speechAudio.current !== item) return;
          if (buf && waSupported() && playClipWebAudio(item, gen, buf)) return;
          /* 디코딩 실패 시에만 <audio> 폴백 */
          speechAudio.current = null;
          speechAudio.playing = false;
          speechAudio.mode = '';
          speechAudio.waKey = null;
          if (gen !== speechAudio.gen) return;
          traceAudio('wa.decodeFallback', { clip: item.clip });
          playAudioFallback(item, gen);
        });
        return;
      }
    }
  }
  playAudioFallback(item, gen);
}

/* <audio> 폴백 재생: 이 클립 하나의 data URL 만 실어 start=0 에서 바로 재생합니다 (seek 없음) */
function playAudioFallback(item, gen) {
  if (gen !== speechAudio.gen) return;
  const a = getAudioEl();
  if (!a || !item.url) {
    speechAudio.playing = false;
    speechAudio.current = null;
    const texts = [item.text].concat(speechAudio.queue.map((x) => x.text)).filter(Boolean);
    speechAudio.queue = [];
    if (texts.length && speechReady()) synthSay(texts.length === 1 ? texts[0] : texts);
    else showSpeechNotice();
    return;
  }
  speechAudio.current = item;
  speechAudio.playing = true;
  speechAudio.mode = 'audio';
  speechAudio.startedAt = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  clearClipTimers();
  try { a.pause(); } catch (e) {}
  const url = item.url;
  const sameSrc = (a.getAttribute('src') || '') === url;
  try { a.src = url; } catch (e) { onClipFail(item, gen, e); return; }
  /* 같은 클립을 다시 누른 경우에도 처음부터 재생되도록 요소를 다시 읽습니다 (currentTime 조작 없음) */
  if (sameSrc) { try { a.load(); } catch (e) {} }
  let p = null;
  try { p = a.play(); } catch (e) { onClipFail(item, gen); return; }
  traceAudio('audio.start', { clip: item.clip, dur: item.dur, sameSrc: sameSrc, srcIsData: url.indexOf('data:') === 0 });
  afterPlayStart(p, item, gen);
}

/* AudioBuffer 로 클립의 첫 유음 지점부터 즉시 재생합니다. 실패하면 false 를 돌려 <audio> 경로로 폴백합니다. */
function playClipWebAudio(item, gen, buf) {
  const ctx = waCtxGet();
  if (!ctx) return false;
  let src = null;
  try {
    src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
  } catch (e) { return false; }
  /* 앞쪽 무음·MP3 인코더 패딩 스킵 + 뒤쪽 무음 스킵: src.start(0, trimSec, playDur) */
  let trimSec = wa.trimStart[item.clip] || 0;
  const totalDur = buf.duration || 0;
  if (!(trimSec > 0) || (totalDur > 0 && trimSec > totalDur - 0.02)) trimSec = 0;
  let trimEnd = Number(wa.trimEnd[item.clip]) || 0;
  if (!(trimEnd > trimSec) || (totalDur > 0 && trimEnd > totalDur)) trimEnd = totalDur;
  const playDur = Math.max(WA_TRIM_MIN_PLAY_SEC, trimEnd - trimSec);
  const effDur = (totalDur > trimSec) ? Math.min(totalDur - trimSec, playDur) : playDur;
  speechAudio.current = item;
  speechAudio.playing = true;
  speechAudio.mode = 'webaudio';
  speechAudio.waKey = item.clip;
  speechAudio.waSource = src;
  speechAudio.startedAt = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  /* iOS WKWebView: 컨텍스트가 아직 잠겨(suspended) 있으면 잠금 해제를 요청합니다.
     AudioBufferSourceNode.start() 는 suspended 상태에서도 오류 없이 예약되고 resume() 되는 순간 시작됩니다. */
  if (ctx.state !== 'running') waResume();
  clearClipTimers();
  let done = false;
  src.onended = () => {
    if (done) return;
    done = true;
    if (gen !== speechAudio.gen || speechAudio.current !== item || speechAudio.waSource !== src) return;
    speechAudio.waSource = null;
    speechAudio.waKey = null;
    try { src.disconnect(); } catch (e) {}
    finishCurrentClip(gen);
  };
  try {
    src.start(0, trimSec, playDur);
  } catch (e) {
    speechAudio.waSource = null;
    speechAudio.waKey = null;
    speechAudio.current = null;
    speechAudio.playing = false;
    speechAudio.mode = '';
    try { src.disconnect(); } catch (e2) {}
    traceAudio('wa.startFailed', { clip: item.clip, err: String(e) });
    return false;
  }
  speechAudio.unlocked = true;
  hideSpeechNotice();
  /* onended 가 오지 않는 경우를 대비한 넉넉한 안전 타임아웃 (스킵한 앞 무음만큼 뺀 실제 재생 길이 기준) */
  armClipEnd(item, gen, effDur);
  traceAudio('wa.start', { clip: item.clip, dur: Math.round(effDur * 100) / 100, trim: Math.round(trimSec * 10000) / 10000, trimEnd: Math.round(trimEnd * 10000) / 10000, ctxState: ctx.state, ctxTime: Math.round(ctx.currentTime * 1000) / 1000 });
  return true;
}

/* 클립 종료 판정: start=0 단독 클립이므로 <audio> 의 ended / Web Audio onended 가 기준입니다.
   ended 가 오지 않는 예외 상황에만 넉넉한 안전 타임아웃을 둡니다 (재생 위치 폴링 없음).
   durSec 을 넘기면 Web Audio 의 실제 재생 길이(buf.duration - trimSec) 기준으로 계산합니다. */
function armClipEnd(item, gen, durSec) {
  clearClipTimers();
  const dur = durSec != null ? (Number(durSec) || 0) : (Number(item.dur) || 0);
  const safetyMs = Math.max(3500, Math.round(dur * 1000) + 5000);
  speechAudio.stopTimer = setTimeout(() => {
    speechAudio.stopTimer = 0;
    if (gen !== speechAudio.gen || speechAudio.current !== item) return;
    finishCurrentClip(gen);
  }, safetyMs);
}

function afterPlayStart(p, item, gen) {
  const arm = () => {
    if (gen !== speechAudio.gen || speechAudio.current !== item) return;
    armClipEnd(item, gen);
  };
  if (p && typeof p.then === 'function') {
    p.then(() => {
      if (gen !== speechAudio.gen || speechAudio.current !== item) return;
      speechAudio.unlocked = true;
      hideSpeechNotice();
      arm();
    }).catch((err) => {
      if (gen !== speechAudio.gen) return;
      if (err && err.name === 'AbortError') return;
      onClipFail(item, gen, err);
    });
  } else {
    speechAudio.unlocked = true;
    hideSpeechNotice();
    arm();
  }
}

function onClipFail(item, gen, err) {
  if (gen !== speechAudio.gen) return;
  if (err && err.name === 'AbortError') return;
  if (!speechAudio.playing && speechAudio.current !== item) return;
  clearClipTimers();
  speechAudio.playing = false;
  speechAudio.current = null;
  const rest = speechAudio.queue.slice();
  speechAudio.queue = [];
  const texts = [];
  if (item && item.text) texts.push(item.text);
  rest.forEach((x) => { if (x && x.text) texts.push(x.text); });
  if (texts.length && speechReady()) { synthSay(texts.length === 1 ? texts[0] : texts); return; }
  showSpeechNotice();
}

function getSynth() { try { return window.speechSynthesis || null; } catch (e) { return null; } }
function refreshVoices() {
  const synth = getSynth();
  if (!synth || typeof synth.getVoices !== 'function') return speech.voices;
  let v = [];
  try { v = synth.getVoices() || []; } catch (e) { v = []; }
  if (v && v.length) {
    speech.voices = Array.prototype.slice.call(v);
    speech.voicesLoaded = true;
  }
  return speech.voices;
}
function hookVoices() {
  if (speech.voicesHooked) return;
  speech.voicesHooked = true;
  const synth = getSynth();
  if (!synth) return;
  const onChange = () => { refreshVoices(); };
  try { if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', onChange); } catch (e) {}
  try { if (!synth.onvoiceschanged) synth.onvoiceschanged = onChange; } catch (e) {}
}
function pickVoice(lang) {
  const want = String(lang || 'ko-KR').replace('_', '-').toLowerCase();
  const list = speech.voices;
  if (!list || !list.length) return null;
  const norm = (v) => String((v && v.lang) || '').replace('_', '-').toLowerCase();
  const exact = list.find((v) => norm(v) === want);
  if (exact) return exact;
  if (want.indexOf('ko') === 0) return list.find((v) => norm(v).indexOf('ko') === 0) || null;
  if (want.indexOf('en') === 0) {
    return list.find((v) => norm(v) === 'en-us') || list.find((v) => norm(v).indexOf('en') === 0) || null;
  }
  return list.find((v) => norm(v).slice(0, 2) === want.slice(0, 2)) || null;
}
function speechReady() { return speech.api && !!getSynth() && !speech.failed; }
function showSpeechNotice() {
  const el = $('speechNotice');
  if (el) el.hidden = false;
  document.body.dataset.speech = 'unsupported';
  const live = $('srLive');
  if (live) live.textContent = '이 기기에서는 음성 듣기를 지원하지 않아요.';
}
function hideSpeechNotice() {
  const el = $('speechNotice');
  if (el) el.hidden = true;
  if (document.body.dataset.speech === 'unsupported') document.body.dataset.speech = '';
}
function markSpeechUnsupported() {
  speech.failed = true;
  speech.queue = [];
  speech.speakingNow = false;
  speech.currentUtter = null;
  showSpeechNotice();
}
function clearSpeechTimers() {
  if (speech.timer) { clearTimeout(speech.timer); speech.timer = 0; }
  if (speech.gapTimer) { clearTimeout(speech.gapTimer); speech.gapTimer = 0; }
  if (speech.poll) { clearTimeout(speech.poll); speech.poll = 0; }
}
function stopSpeech() {
  speech.gen += 1;
  speech.queue = [];
  speech.speakingNow = false;
  speech.currentUtter = null;
  clearSpeechTimers();
  try { const s = getSynth(); if (s && typeof s.cancel === 'function') s.cancel(); } catch (e) {}
  stopAudio();
}
function normalizeSpeechParts(input, opts) {
  const o = opts || {};
  const lang = o.lang || 'ko-KR';
  const rate = o.rate || 0.95;
  const arr = Array.isArray(input) ? input : [input];
  const out = [];
  arr.forEach((p) => {
    if (p == null) return;
    if (typeof p === 'string') { if (p.trim()) out.push({ text: p, lang: lang, rate: rate }); return; }
    if (p.pause != null) { const ms = Number(p.pause); if (ms > 0) out.push({ pause: ms }); return; }
    if (p.text) out.push({ text: String(p.text), lang: p.lang || lang, rate: p.rate || rate, pitch: p.pitch });
  });
  return out;
}
function ensureVoices(gen, cb) {
  refreshVoices();
  hookVoices();
  if (speech.voices.length || speech.voicesLoaded) { cb(); return; }
  let waited = 0;
  const step = () => {
    if (gen !== speech.gen) return;
    refreshVoices();
    if (speech.voices.length || speech.voicesLoaded || waited >= 960) { cb(); return; }
    waited += 120;
    speech.timer = setTimeout(() => { speech.timer = 0; step(); }, 120);
  };
  step();
}
function waitUntilSynthIdle(gen, tries, cb) {
  if (gen !== speech.gen) return;
  const synth = getSynth();
  let busy = false;
  try { busy = !!(synth && (synth.speaking || synth.pending)); } catch (e) { busy = false; }
  if (!busy || tries >= 8) { cb(); return; }
  speech.poll = setTimeout(() => { speech.poll = 0; waitUntilSynthIdle(gen, tries + 1, cb); }, 40);
}
/* 사용자 조작(클릭·터치)로만 호출합니다. 문자열 또는 [{text,lang,rate}|{pause}] 목록을 순서대로 재생 */
/* (백업) speechSynthesis 음성 합성 — 미리 만든 MP3를 재생할 수 없을 때만 사용합니다. */
function synthSay(input, opts) {
  if (!soundOn) { stopSpeech(); return false; }
  if (!speechReady()) { showSpeechNotice(); return false; }
  const parts = normalizeSpeechParts(input, opts);
  if (!parts.length) return false;
  const synth = getSynth();
  speech.gen += 1;
  const gen = speech.gen;
  clearSpeechTimers();
  speech.queue = [];
  speech.speakingNow = false;
  speech.currentUtter = null;
  try { if (synth.speaking || synth.pending) synth.cancel(); } catch (e) {}
  speech.gapTimer = setTimeout(() => {
    speech.gapTimer = 0;
    if (gen !== speech.gen) return;
    waitUntilSynthIdle(gen, 0, () => {
      if (gen !== speech.gen) return;
      speech.queue = parts.slice();
      speakNextPart(gen);
    });
  }, 70);
  return true;
}
function speakNextPart(gen) {
  if (gen !== speech.gen) return;
  if (!soundOn) { stopSpeech(); return; }
  const part = speech.queue.shift();
  if (!part) { speech.speakingNow = false; speech.currentUtter = null; return; }
  if (part.pause) {
    speech.gapTimer = setTimeout(() => { speech.gapTimer = 0; speakNextPart(gen); }, part.pause);
    return;
  }
  ensureVoices(gen, () => {
    if (gen !== speech.gen) return;
    if (!soundOn) { stopSpeech(); return; }
    const synth = getSynth();
    if (!synth) { markSpeechUnsupported(); return; }
    let u = null;
    try { u = new window.SpeechSynthesisUtterance(part.text); } catch (e) { markSpeechUnsupported(); return; }
    u.lang = part.lang || 'ko-KR';
    u.rate = part.rate || 0.95;
    u.pitch = part.pitch || 1.05;
    u.volume = 1;
    const voice = pickVoice(u.lang);
    if (voice) { try { u.voice = voice; } catch (e) {} }
    let done = false;
    let started = false;
    let startTimer = 0;
    let safetyTimer = 0;
    const clearLocal = () => {
      if (startTimer) { clearTimeout(startTimer); startTimer = 0; }
      if (safetyTimer) { clearTimeout(safetyTimer); safetyTimer = 0; }
    };
    const finish = (reason) => {
      if (done) return;
      done = true;
      clearLocal();
      if (gen !== speech.gen) return;
      speech.speakingNow = false;
      speech.currentUtter = null;
      if (reason === 'error') { markSpeechUnsupported(); return; }
      speech.gapTimer = setTimeout(() => { speech.gapTimer = 0; speakNextPart(gen); }, 60);
    };
    u.onstart = () => { started = true; if (startTimer) { clearTimeout(startTimer); startTimer = 0; } };
    u.onend = () => finish('end');
    u.onerror = (e) => {
      const err = e && e.error;
      if (err === 'canceled' || err === 'interrupted') { finish('cancel'); return; }
      finish('error');
    };
    speech.currentUtter = u;
    speech.speakingNow = true;
    try { synth.speak(u); } catch (e) { finish('error'); return; }
    /* 발화가 시작되지 않으면(지원하지 않는 환경 등) 안내를 보여 줍니다 */
    startTimer = setTimeout(() => {
      startTimer = 0;
      if (done || gen !== speech.gen) return;
      let sp = false, pd = false;
      try { sp = !!synth.speaking; pd = !!synth.pending; } catch (e) {}
      if (!started && !sp && !pd) finish('error');
    }, 1500);
    /* onend 가 오지 않는 경우를 대비한 안전 타임아웃 */
    const est = Math.max(1800, part.text.length * 260 + 1500);
    safetyTimer = setTimeout(() => {
      safetyTimer = 0;
      if (done || gen !== speech.gen) return;
      let sp = false, pd = false;
      try { sp = !!synth.speaking; pd = !!synth.pending; } catch (e) {}
      if (sp || pd) {
        safetyTimer = setTimeout(() => { safetyTimer = 0; if (!done && gen === speech.gen) finish('timeout'); }, 4000);
      } else {
        finish('timeout');
      }
    }, est);
  });
}
function updateSoundUI() {
  const btn = $('soundBtn');
  const label = $('soundLabel');
  if (btn) btn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
  if (label) label.textContent = soundOn ? '소리 켜짐' : '소리 꺼짐';
  if (typeof townBgmSync === 'function') townBgmSync();
}
function toggleSound() {
  soundOn = !soundOn;
  lsSet(KEYS.sound, soundOn ? 'on' : 'off');
  updateSoundUI();
  if (soundOn) {
    speech.failed = false;
    sfx.star();
    say('soundOn');
  } else {
    stopSpeech();
  }
}


/* ---------- 전체 화면 토글 (태블릿·PC 브라우저에서 꽉 찬 화면으로) ---------- */
function fullscreenElementNow() {
  return document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement || null;
}
function fullscreenSupported() {
  const el = document.documentElement;
  return !!(el && (el.requestFullscreen || el.webkitRequestFullscreen || el.webkitRequestFullScreen || el.msRequestFullscreen));
}
function updateFullscreenUI() {
  const on = !!fullscreenElementNow();
  const btn = $('fullBtn');
  const lab = $('fullLabel');
  if (btn) {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? '전체 화면 끄기' : '전체 화면으로 보기');
  }
  if (lab) lab.textContent = on ? '전체 화면 끄기' : '전체 화면';
}
function toggleFullscreen() {
  if (fullscreenElementNow()) {
    const ex = document.exitFullscreen || document.webkitExitFullscreen || document.webkitCancelFullScreen || document.msExitFullscreen;
    if (ex) { try { const p = ex.call(document); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  } else {
    const el = document.documentElement;
    const req = el.requestFullscreen || el.webkitRequestFullscreen || el.webkitRequestFullScreen || el.msRequestFullscreen;
    if (req) { try { const p = req.call(el); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  }
  sfx.tap();
  later(updateFullscreenUI, 120);
}

/* ============================================================
   6. 보상 화면
   ============================================================ */
let rewardOpen = false;

function hideReward() {
  const overlay = $('rewardOverlay');
  if (overlay) overlay.hidden = true;
  rewardOpen = false;
}

function showReward(cfg) {
  if (rewardOpen) return false;
  rewardOpen = true;
  const overlay = $('rewardOverlay');
  if (!overlay) { rewardOpen = false; return false; }
  $('rewardChar').innerHTML = charSVG(cfg.char || 'dino');
  $('rewardTitle').textContent = cfg.title || '잘했어!';
  $('rewardSub').textContent = cfg.sub || '';
  const st = cfg.stickerId && STICKERS[cfg.stickerId];
  const stickerEl = $('rewardSticker');
  if (st) {
    stickerEl.hidden = false;
    stickerEl.innerHTML = stickerHTML(cfg.stickerId, false) + `<span>${escapeHTML(st.name)}${cfg.newSticker ? ' · 새 스티커!' : ''}</span>`;
  } else {
    stickerEl.hidden = true;
    stickerEl.innerHTML = '';
  }
  $('rewardBurst').innerHTML = '<span>★</span><span>✦</span><span>★</span><span>✦</span><span>★</span>';
  const btnWrap = $('rewardButtons');
  btnWrap.innerHTML = '';
  (cfg.buttons || []).forEach((b) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn ' + (b.cls || 'secondary') + (b.span ? ' span2' : '');
    btn.textContent = b.label;
    btn.addEventListener('click', () => {
      if (!rewardOpen) return;
      sfx.tap();
      hideReward();
      try { if (typeof b.fn === 'function') b.fn(); } catch (e) { console.error(e); }
    });
    btnWrap.appendChild(btn);
  });
  overlay.hidden = false;
  const first = btnWrap.querySelector('button');
  if (first) { try { first.focus({ preventScroll: true }); } catch (e) {} }
  return true;
}

/* ============================================================
   7. 데이터 — 그림 낱말을 한 곳에서 관리
      (그림 단어 먼저 보기 · 짝 찾기 · 축구 · 자음/모음 문제 · 따라 쓰기 공용)
   ============================================================ */
const PICTURE_WORDS = {
  '사과': 'apple', '바나나': 'banana', '고양이': 'cat', '강아지': 'dog', '공': 'ball',
  '자동차': 'car', '해': 'sun', '달': 'moon', '나무': 'tree', '물고기': 'fish',
  '수박': 'watermelon', '모자': 'hat', '포도': 'grapes', '별': 'star',
  '나비': 'butterfly', '당근': 'carrot', '로봇': 'robot', '리본': 'ribbon', '버스': 'bus',
  '오이': 'cucumber', '우유': 'milk', '치즈': 'cheese', '키위': 'kiwi', '토마토': 'tomato',
  '하마': 'hippo', '양': 'sheep', '여우': 'fox', '요요': 'yoyo', '튤립': 'tulip', '그네': 'swing',
  '토끼': 'rabbit', '사자': 'lion', '코끼리': 'elephant', '원숭이': 'monkey',
  '딸기': 'strawberry', '오렌지': 'orange', '복숭아': 'peach', '배': 'pear', '감': 'persimmon',
  '브로콜리': 'broccoli', '호박': 'pumpkin', '옥수수': 'corn', '감자': 'potato', '고구마': 'sweetpotato',
  '무': 'radish', '양배추': 'cabbage', '우산': 'umbrella', '시계': 'clock'
};
/* --- 40종 낱말 풀: 동물 10 · 과일 10 · 야채 10 · 사물 10 --- */
const WORD_LIST = [
  '고양이', '강아지', '나비', '하마', '양', '여우', '토끼', '사자', '코끼리', '원숭이',
  '사과', '바나나', '수박', '포도', '키위', '딸기', '오렌지', '복숭아', '배', '감',
  '당근', '오이', '토마토', '브로콜리', '호박', '옥수수', '감자', '고구마', '무', '양배추',
  '공', '자동차', '모자', '로봇', '리본', '버스', '요요', '그네', '우산', '시계'
];
const WORD_CATS = [
  { id: 'animal', name: '동물', words: WORD_LIST.slice(0, 10) },
  { id: 'fruit', name: '과일', words: WORD_LIST.slice(10, 20) },
  { id: 'veg', name: '야채', words: WORD_LIST.slice(20, 30) },
  { id: 'thing', name: '사물', words: WORD_LIST.slice(30, 40) }
];
const WORD_POOL = WORD_LIST.map((w) => ({ word: w, art: PICTURE_WORDS[w] }));
/* 낱말별 오디오 문장이 다른 항목 (그림은 그대로 '해'이지만 소리는 또렷한 '해님!'으로 들려줍니다) */
const WORD_AUDIO_TEXT = { '해': '해님!' };

/* --- 한글 음절 분해 (초성·중성·종성) --- */
const HANGUL_CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const HANGUL_JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
const HANGUL_JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
function decomposeSyllable(ch) {
  const code = String(ch).charCodeAt(0) - 0xAC00;
  if (code < 0 || code > 11171) return null;
  const choIdx = Math.floor(code / 588);
  const jungIdx = Math.floor((code % 588) / 28);
  const jongIdx = code % 28;
  return { cho: HANGUL_CHO[choIdx], jung: HANGUL_JUNG[jungIdx], jong: HANGUL_JONG[jongIdx], choIdx: choIdx, jungIdx: jungIdx, jongIdx: jongIdx };
}

/* --- 숫자 1~30 읽는 법 (한자어 / 고유어) --- */
const NUM_READINGS = [null,
  { sino: '일', native: '하나' }, { sino: '이', native: '둘' }, { sino: '삼', native: '셋' },
  { sino: '사', native: '넷' }, { sino: '오', native: '다섯' }, { sino: '육', native: '여섯' },
  { sino: '칠', native: '일곱' }, { sino: '팔', native: '여덟' }, { sino: '구', native: '아홉' },
  { sino: '십', native: '열' }, { sino: '십일', native: '열하나' }, { sino: '십이', native: '열둘' },
  { sino: '십삼', native: '열셋' }, { sino: '십사', native: '열넷' }, { sino: '십오', native: '열다섯' },
  { sino: '십육', native: '열여섯' }, { sino: '십칠', native: '열일곱' }, { sino: '십팔', native: '열여덟' },
  { sino: '십구', native: '열아홉' }, { sino: '이십', native: '스물' }, { sino: '이십일', native: '스물하나' },
  { sino: '이십이', native: '스물둘' }, { sino: '이십삼', native: '스물셋' }, { sino: '이십사', native: '스물넷' },
  { sino: '이십오', native: '스물다섯' }, { sino: '이십육', native: '스물여섯' }, { sino: '이십칠', native: '스물일곱' },
  { sino: '이십팔', native: '스물여덟' }, { sino: '이십구', native: '스물아홉' }, { sino: '삼십', native: '서른' }
];
const NUMBER_TRACE = Array.from({ length: 30 }, (_, i) => i + 1);

/* --- 알파벳 A~Z: 글자 이름(한글), 예시 낱말, 한글 읽기, 모양 연상 그림 --- */
const ALPHABET = [
  { ch: 'A', nameKo: '에이', word: 'Apple', ko: '애플', art: 'apple', shape: 'cone', shapeName: '고깔모자', shapeHint: '뾰족한 고깔모자처럼 생겼어!' },
  { ch: 'B', nameKo: '비', word: 'Banana', ko: '바나나', art: 'banana', shape: 'glasses', shapeName: '쌍안경', shapeHint: '둥근 부분이 두 개 있는 모양이야!' },
  { ch: 'C', nameKo: '씨', word: 'Cat', ko: '캣', art: 'cat', shape: 'crescent', shapeName: '초승달', shapeHint: '크게 구부러진 곡선 모양이야!' },
  { ch: 'D', nameKo: '디', word: 'Dog', ko: '도그', art: 'dog', shape: 'harp', shapeName: '하프', shapeHint: '반달과 세로선으로 이루어졌어!' },
  { ch: 'E', nameKo: '이', word: 'Egg', ko: '에그', art: 'egg', shape: 'comb', shapeName: '빗', shapeHint: '세 개의 가로획이 나란히 있어!' },
  { ch: 'F', nameKo: '에프', word: 'Fish', ko: '피시', art: 'fish', shape: 'flag', shapeName: '깃발', shapeHint: '위와 가운데 가로획이 있어!' },
  { ch: 'G', nameKo: '지', word: 'Grapes', ko: '그레이프스', art: 'grapes', shape: 'swirl', shapeName: 'C와 ㄱ', shapeHint: 'C 모양에 ㄱ처럼 짧은 획을 더한 모양이야!' },
  { ch: 'H', nameKo: '에이치', word: 'Hat', ko: '해트', art: 'hat', shape: 'ladder', shapeName: '사다리', shapeHint: '두 기둥을 잇는 사다리 모양이야!' },
  { ch: 'I', nameKo: '아이', word: 'Ice cream', ko: '아이스크림', art: 'icecream', shape: 'candle', shapeName: '긴 막대 초', shapeHint: '긴 막대나 뼈처럼 길쭉한 모양이야!' },
  { ch: 'J', nameKo: '제이', word: 'Juice', ko: '주스', art: 'juice', shape: 'candycane', shapeName: '사탕 지팡이', shapeHint: '아래쪽으로 휘는 갈고리 모양이야!' },
  { ch: 'K', nameKo: '케이', word: 'Kite', ko: '카이트', art: 'kite', shape: 'kicker', shapeName: '팔 벌린 친구', shapeHint: '세로획에 사선 두 개가 만나는 모양이야!' },
  { ch: 'L', nameKo: '엘', word: 'Lion', ko: '라이언', art: 'lion', shape: 'boot', shapeName: '장화', shapeHint: 'ㄴ 모양 장화처럼 생겼어!' },
  { ch: 'M', nameKo: '엠', word: 'Moon', ko: '문', art: 'moon', shape: 'mountain', shapeName: '쌍둥이 산', shapeHint: '산봉우리가 두 개 솟은 모양이야!' },
  { ch: 'N', nameKo: '엔', word: 'Nest', ko: '네스트', art: 'nest', shape: 'lightning', shapeName: '번개', shapeHint: '두 기둥을 잇는 사선 번개 모양이야!' },
  { ch: 'O', nameKo: '오', word: 'Orange', ko: '오렌지', art: 'orange', shape: 'donut', shapeName: '도넛', shapeHint: '동그란 모양이야!' },
  { ch: 'P', nameKo: '피', word: 'Pig', ko: '피그', art: 'pig', shape: 'paddle', shapeName: '탁구 라켓', shapeHint: '위쪽에 둥근 부분이 있는 세로 모양이야!' },
  { ch: 'Q', nameKo: '큐', word: 'Queen', ko: '퀸', art: 'queen', shape: 'balloonQ', shapeName: '꼬리 달린 풍선', shapeHint: '동그라미에 꼬리를 붙인 모양이야!' },
  { ch: 'R', nameKo: '알', word: 'Rainbow', ko: '레인보우', art: 'rainbow', shape: 'walker', shapeName: '한 다리 뻗은 친구', shapeHint: '둥근 부분과 바깥쪽으로 뻗는 다리 모양이야!' },
  { ch: 'S', nameKo: '에스', word: 'Sun', ko: '썬', art: 'sun', shape: 'snake', shapeName: '구불구불 뱀', shapeHint: '굽이치는 길처럼 구불구불한 모양이야!' },
  { ch: 'T', nameKo: '티', word: 'Tree', ko: '트리', art: 'tree', shape: 'hammer', shapeName: '티셔츠', shapeHint: '위쪽 가로선과 가운데 기둥, 티셔츠 모양이야!' },
  { ch: 'U', nameKo: '유', word: 'Umbrella', ko: '엄브렐라', art: 'umbrella', shape: 'magnet', shapeName: '둥근 그릇', shapeHint: '아래가 둥근 얼굴이나 그릇 모양이야!' },
  { ch: 'V', nameKo: '브이', word: 'Van', ko: '밴', art: 'van', shape: 'pizza', shapeName: '피자 조각', shapeHint: '양팔을 벌린 듯한 V 모양이야!' },
  { ch: 'W', nameKo: '더블유', word: 'Watermelon', ko: '워터멜론', art: 'watermelon', shape: 'waveW', shapeName: '출렁출렁 파도', shapeHint: '아래로 두 번 꺾이는 모양이야!' },
  { ch: 'X', nameKo: '엑스', word: 'Xylophone', ko: '자일로폰', art: 'xylophone', shape: 'crosspencils', shapeName: '교차한 두 연필', shapeHint: '사선 두 개가 교차하는 모양이야!' },
  { ch: 'Y', nameKo: '와이', word: 'Yo-yo', ko: '요요', art: 'yoyo', shape: 'sprout', shapeName: '새싹', shapeHint: '양팔을 위로 벌린 모양이야!' },
  { ch: 'Z', nameKo: '제트', word: 'Zebra', ko: '지브라', art: 'zebra', shape: 'zigroad', shapeName: '지그재그 길', shapeHint: '지그재그로 꺾인 모양이야!' },
];

/* --- 한글 따라 쓰기 24자 (이름·예시 낱말) --- */
const KOREAN_TRACE = [
  { ch: 'ㄱ', read: '기역', word: '고양이', art: PICTURE_WORDS['고양이'], vowel: false },
  { ch: 'ㄴ', read: '니은', word: '나비', art: PICTURE_WORDS['나비'], vowel: false },
  { ch: 'ㄷ', read: '디귿', word: '달', art: PICTURE_WORDS['달'], vowel: false },
  { ch: 'ㄹ', read: '리을', word: '로봇', art: PICTURE_WORDS['로봇'], vowel: false },
  { ch: 'ㅁ', read: '미음', word: '모자', art: PICTURE_WORDS['모자'], vowel: false },
  { ch: 'ㅂ', read: '비읍', word: '바나나', art: PICTURE_WORDS['바나나'], vowel: false },
  { ch: 'ㅅ', read: '시옷', word: '사과', art: PICTURE_WORDS['사과'], vowel: false },
  { ch: 'ㅇ', read: '이응', word: '오이', art: PICTURE_WORDS['오이'], vowel: false },
  { ch: 'ㅈ', read: '지읒', word: '자동차', art: PICTURE_WORDS['자동차'], vowel: false },
  { ch: 'ㅊ', read: '치읓', word: '치즈', art: PICTURE_WORDS['치즈'], vowel: false },
  { ch: 'ㅋ', read: '키읔', word: '키위', art: PICTURE_WORDS['키위'], vowel: false },
  { ch: 'ㅌ', read: '티읕', word: '토마토', art: PICTURE_WORDS['토마토'], vowel: false },
  { ch: 'ㅍ', read: '피읖', word: '포도', art: PICTURE_WORDS['포도'], vowel: false },
  { ch: 'ㅎ', read: '히읗', word: '해', art: PICTURE_WORDS['해'], vowel: false },
  { ch: 'ㅏ', read: '아', word: '사과', art: PICTURE_WORDS['사과'], vowel: true },
  { ch: 'ㅑ', read: '야', word: '양', art: PICTURE_WORDS['양'], vowel: true },
  { ch: 'ㅓ', read: '어', word: '버스', art: PICTURE_WORDS['버스'], vowel: true },
  { ch: 'ㅕ', read: '여', word: '여우', art: PICTURE_WORDS['여우'], vowel: true },
  { ch: 'ㅗ', read: '오', word: '포도', art: PICTURE_WORDS['포도'], vowel: true },
  { ch: 'ㅛ', read: '요', word: '요요', art: PICTURE_WORDS['요요'], vowel: true },
  { ch: 'ㅜ', read: '우', word: '수박', art: PICTURE_WORDS['수박'], vowel: true },
  { ch: 'ㅠ', read: '유', word: '튤립', art: PICTURE_WORDS['튤립'], vowel: true },
  { ch: 'ㅡ', read: '으', word: '그네', art: PICTURE_WORDS['그네'], vowel: true },
  { ch: 'ㅣ', read: '이', word: '나비', art: PICTURE_WORDS['나비'], vowel: true }
];

/* --- 한글 표준 획순 데이터 (초등 교과서 손글씨 획순, 0 0 400 400 좌표) ---
   ㄱ·ㄴ·ㅇ 1획 / ㄷ·ㅅ·ㅈ·ㅋ 2획 / ㄹ·ㅁ·ㅊ·ㅌ·ㅎ 3획 / ㅂ·ㅍ 4획
   ㅏ·ㅓ·ㅗ·ㅜ 2획 / ㅑ·ㅕ·ㅛ·ㅠ 3획 / ㅡ·ㅣ 1획 */
const HANGUL_STROKES = {
  'ㄱ': ['M 88 104 L 308 104 L 308 300'],
  'ㄴ': ['M 92 96 L 92 300 L 312 300'],
  'ㄷ': ['M 90 100 L 312 100', 'M 96 132 L 96 300 L 314 300'],
  'ㄹ': ['M 90 100 L 310 100 L 310 198', 'M 310 198 L 90 198', 'M 90 198 L 90 300 L 314 300'],
  'ㅁ': ['M 100 100 L 100 300', 'M 100 100 L 300 100 L 300 300', 'M 100 300 L 300 300'],
  'ㅂ': ['M 105 100 L 105 300', 'M 295 100 L 295 300', 'M 105 198 L 295 198', 'M 105 300 L 295 300'],
  'ㅅ': ['M 200 96 L 96 300', 'M 200 96 L 304 300'],
  'ㅇ': ['M 200 88 A 112 112 0 1 0 200.01 88'],
  'ㅈ': ['M 90 102 L 310 102 L 108 304', 'M 212 176 L 318 304'],
  'ㅊ': ['M 165 66 L 235 66', 'M 90 112 L 310 112 L 108 304', 'M 212 178 L 318 304'],
  'ㅋ': ['M 90 100 L 306 100 L 306 300', 'M 90 200 L 306 200'],
  'ㅌ': ['M 90 100 L 308 100', 'M 98 200 L 296 200', 'M 96 126 L 96 300 L 312 300'],
  'ㅍ': ['M 88 100 L 312 100', 'M 118 100 L 118 300', 'M 282 100 L 282 300', 'M 88 300 L 312 300'],
  'ㅎ': ['M 165 64 L 235 64', 'M 86 128 L 314 128', 'M 200 168 A 78 78 0 1 0 200.01 168'],
  'ㅏ': ['M 160 80 L 160 320', 'M 160 200 L 282 200'],
  'ㅑ': ['M 150 80 L 150 320', 'M 150 150 L 272 150', 'M 150 255 L 272 255'],
  'ㅓ': ['M 118 200 L 250 200', 'M 265 80 L 265 320'],
  'ㅕ': ['M 118 150 L 250 150', 'M 118 255 L 250 255', 'M 265 80 L 265 320'],
  'ㅗ': ['M 200 110 L 200 230', 'M 64 232 L 336 232'],
  'ㅛ': ['M 150 110 L 150 230', 'M 250 110 L 250 230', 'M 64 232 L 336 232'],
  'ㅜ': ['M 64 162 L 336 162', 'M 200 162 L 200 292'],
  'ㅠ': ['M 64 158 L 336 158', 'M 150 158 L 150 292', 'M 250 158 L 250 292'],
  'ㅡ': ['M 64 200 L 336 200'],
  'ㅣ': ['M 200 74 L 200 326']
};

/* --- 알파벳 A~Z 대문자 표준 획순 (0 0 400 400 좌표, 한글·숫자와 같은 도로형 가이드) ---
   A·K·M·N·T·V·X·Y·Z 등은 왼쪽 위 → 오른쪽 / 위 → 아래 순서로 쓰도록 두었습니다. */
const ALPHABET_STROKES = {
  'A': ['M 200 74 L 92 322', 'M 200 74 L 308 322', 'M 138 244 L 262 244'],
  'B': ['M 128 76 L 128 324', 'M 128 76 L 210 76 C 282 76 282 198 210 198 L 128 198', 'M 128 198 L 222 198 C 298 198 298 324 222 324 L 128 324'],
  'C': ['M 312 118 C 278 74 210 62 160 82 C 100 106 84 156 84 200 C 84 246 100 296 160 318 C 210 338 278 326 312 282'],
  'D': ['M 124 76 L 124 324', 'M 124 76 L 196 76 C 296 76 314 150 314 200 C 314 250 296 324 196 324 L 124 324'],
  'E': ['M 132 76 L 132 324', 'M 132 76 L 312 76', 'M 132 200 L 286 200', 'M 132 324 L 312 324'],
  'F': ['M 132 76 L 132 324', 'M 132 76 L 312 76', 'M 132 200 L 286 200'],
  'G': ['M 312 118 C 278 74 210 62 160 82 C 100 106 84 156 84 200 C 84 246 100 296 160 318 C 212 338 280 326 312 282 L 312 214 L 230 214'],
  'H': ['M 118 76 L 118 324', 'M 284 76 L 284 324', 'M 118 200 L 284 200'],
  'I': ['M 200 76 L 200 324'],
  'J': ['M 248 76 L 248 258 C 248 312 216 336 176 328 C 138 322 118 298 112 262'],
  'K': ['M 122 76 L 122 324', 'M 304 78 L 138 204', 'M 176 176 L 312 324'],
  'L': ['M 132 76 L 132 324 L 312 324'],
  'M': ['M 96 76 L 96 324', 'M 96 76 L 200 286 L 304 76', 'M 304 76 L 304 324'],
  'N': ['M 110 76 L 110 324', 'M 110 76 L 290 324', 'M 290 76 L 290 324'],
  'O': ['M 200 72 A 128 128 0 1 1 199.99 328 A 128 128 0 1 1 200 72'],
  'P': ['M 132 76 L 132 324', 'M 132 76 L 214 76 C 290 76 290 214 214 214 L 132 214'],
  'Q': ['M 200 72 A 124 124 0 1 1 199.99 320 A 124 124 0 1 1 200 72', 'M 248 252 L 328 336'],
  'R': ['M 130 76 L 130 324', 'M 130 76 L 212 76 C 286 76 286 204 212 204 L 130 204', 'M 196 204 L 306 324'],
  'S': ['M 300 116 C 280 74 214 60 162 82 C 114 102 116 162 172 182 L 232 202 C 294 222 296 292 244 320 C 194 342 124 330 100 288'],
  'T': ['M 88 84 L 312 84', 'M 200 84 L 200 324'],
  'U': ['M 106 76 L 106 212 C 106 290 148 332 200 332 C 252 332 294 290 294 212 L 294 76'],
  'V': ['M 94 76 L 200 324', 'M 306 76 L 200 324'],
  'W': ['M 74 76 L 132 324 L 200 128 L 268 324 L 326 76'],
  'X': ['M 100 80 L 300 322', 'M 300 80 L 100 322'],
  'Y': ['M 100 76 L 200 208', 'M 300 76 L 200 208 L 200 324'],
  'Z': ['M 100 84 L 304 84', 'M 304 84 L 100 318', 'M 100 318 L 304 318']
};

/* --- 자음 찾기: 그림 + 첫 음절 초성 빈칸 --- */
const CONSONANT_QUIZ_WORDS = ['고양이', '나비', '나무', '당근', '로봇', '리본', '모자', '바나나', '버스', '사과', '수박', '오이', '우유', '자동차', '치즈', '키위', '토마토', '포도', '하마'];
const CONSONANT_DISTRACTORS = {
  'ㄱ': ['ㅎ', 'ㅁ'], 'ㄴ': ['ㄷ', 'ㄹ'], 'ㄷ': ['ㄴ', 'ㅌ'], 'ㄹ': ['ㄴ', 'ㅁ'],
  'ㅁ': ['ㅂ', 'ㅍ'], 'ㅂ': ['ㅁ', 'ㅍ'], 'ㅅ': ['ㅈ', 'ㅊ'], 'ㅇ': ['ㅎ', 'ㅁ'],
  'ㅈ': ['ㅅ', 'ㅊ'], 'ㅊ': ['ㅈ', 'ㅅ'], 'ㅋ': ['ㄱ', 'ㄷ'], 'ㅌ': ['ㄷ', 'ㄴ'],
  'ㅍ': ['ㅂ', 'ㅁ'], 'ㅎ': ['ㅇ', 'ㄱ']
};

/* --- 모음 찾기: 그림 + 지정 음절의 중성 빈칸 (10개 모음 모두 포함) --- */
const VOWEL_QUIZ_POOL = [
  { word: '사과', syllable: 0 }, { word: '바나나', syllable: 0 }, { word: '하마', syllable: 0 }, { word: '자동차', syllable: 0 },
  { word: '양', syllable: 0 }, { word: '버스', syllable: 0 }, { word: '여우', syllable: 0 }, { word: '여우', syllable: 1 },
  { word: '포도', syllable: 0 }, { word: '모자', syllable: 0 }, { word: '오이', syllable: 0 }, { word: '로봇', syllable: 0 }, { word: '고양이', syllable: 0 },
  { word: '요요', syllable: 0 }, { word: '수박', syllable: 0 }, { word: '우유', syllable: 0 }, { word: '튤립', syllable: 0 }, { word: '그네', syllable: 0 },
  { word: '나비', syllable: 1 }, { word: '키위', syllable: 0 }, { word: '치즈', syllable: 0 }, { word: '리본', syllable: 0 }
];
const VOWEL_DISTRACTORS = {
  'ㅏ': ['ㅓ', 'ㅗ'], 'ㅑ': ['ㅏ', 'ㅕ'], 'ㅓ': ['ㅏ', 'ㅗ'], 'ㅕ': ['ㅑ', 'ㅓ'],
  'ㅗ': ['ㅜ', 'ㅏ'], 'ㅛ': ['ㅗ', 'ㅑ'], 'ㅜ': ['ㅗ', 'ㅡ'], 'ㅠ': ['ㅜ', 'ㅡ'],
  'ㅡ': ['ㅜ', 'ㅗ'], 'ㅣ': ['ㅡ', 'ㅏ']
};

/* --- 자동차 놀이에서 찾는 물건 (문제마다 한 종류만 사용) --- */
const CAR_ITEMS = [
  { name: '별', art: 'star' },
  { name: '사과', art: 'apple' },
  { name: '공룡 발자국', art: 'footprint' },
  { name: '공', art: 'ball' },
  { name: '바나나', art: 'banana' },
  { name: '포도', art: 'grapes' }
];

/* ============================================================
   7-2. 음성 클립 목록 — audio/bank-*.js 의 개별 단독 클립(data URL)과 1:1로 대응합니다
   ============================================================ */
const COUNTER_WORD = [null, '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열',
  '열한', '열두', '열세', '열네', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스무',
  '스물한', '스물두', '스물세', '스물네', '스물다섯', '스물여섯', '스물일곱', '스물여덟', '스물아홉', '서른'];
const JAMO_SPEAK = {
  'ㄱ': '기역', 'ㄴ': '니은', 'ㄷ': '디귿', 'ㄹ': '리을', 'ㅁ': '미음', 'ㅂ': '비읍', 'ㅅ': '시옷',
  'ㅇ': '이응', 'ㅈ': '지읒', 'ㅊ': '치읓', 'ㅋ': '키읔', 'ㅌ': '티읕', 'ㅍ': '피읖', 'ㅎ': '히읗',
  'ㅏ': '아', 'ㅑ': '야', 'ㅓ': '어', 'ㅕ': '여', 'ㅗ': '오', 'ㅛ': '요', 'ㅜ': '우', 'ㅠ': '유', 'ㅡ': '으', 'ㅣ': '이',
  'ㅐ': '애', 'ㅒ': '얘', 'ㅔ': '에', 'ㅖ': '예', 'ㅟ': '위', 'ㅚ': '외', 'ㅘ': '와', 'ㅝ': '워', 'ㅙ': '왜', 'ㅞ': '웨', 'ㅢ': '의'
};
function jamoSpeakName(ch) { return JAMO_SPEAK[ch] || ch; }
function pad2(n) { return (n < 10 ? '0' : '') + n; }

const CLIP_CACHE = {};
function clipInfo(key) {
  if (typeof key !== 'string' || !key) return null;
  if (Object.prototype.hasOwnProperty.call(CLIP_CACHE, key)) return CLIP_CACHE[key];
  let info = null;
  try {
    info = buildClipInfo(key);
    /* audio/clips.js 의 개별 클립 목록: key -> [뱅크 번호, 길이(초)]
       실제 오디오는 audio/bank-XX.js 의 data:audio/mpeg;base64 URL (모든 클립 start=0 단독 오디오) */
    const m = info && window.AUDIO_CLIPS ? window.AUDIO_CLIPS[key] : null;
    const url = info && m ? clipUrlFor(key) : null;
    if (info && m && url) {
      info.url = url;
      info.dur = Number(m[1]) || 0;
    } else {
      info = null;
    }
  } catch (e) { info = null; }
  CLIP_CACHE[key] = info;
  return info;
}
function buildClipInfo(key) {
  const ci = key.indexOf(':');
  const kind = ci < 0 ? key : key.slice(0, ci);
  const arg = ci < 0 ? '' : key.slice(ci + 1);
  if (key === 'home') return { text: '시안아, 오늘은 어떤 놀이를 해볼까?' };
  if (key === 'soundOn') return { text: '소리를 켰어!' };
  if (key === 'matchFinish') return { text: '짝을 모두 찾았어! 정말 잘했어!' };
  if (key === 'soccerMiss') return { text: '빗나갔어! 다시 골라 보자!' };
  if (key === 'soccerComplete') return { text: '모두 5골을 넣었어! 정말 멋져!' };
  if (key === 'carComplete') return { text: '모두 찾았어! 정말 잘했어!' };
  if (key === 'retry') return { text: '다시 찾아볼까?' };
  if (key === 'quizPrompt:consonant') return { text: '첫소리 자음을 찾아봐!' };
  if (key === 'quizPrompt:vowel') return { text: '빈칸에 들어갈 모음을 찾아봐!' };
  if (key === 'quizComplete:consonant') return { text: '자음을 모두 찾았어! 정말 잘했어!' };
  if (key === 'quizComplete:vowel') return { text: '모음을 모두 찾았어! 정말 잘했어!' };
  if (Object.prototype.hasOwnProperty.call(EXTRA_AUDIO_TEXT, key)) return { text: EXTRA_AUDIO_TEXT[key] };
  if (key.slice(0, 4) === 'town' && typeof TOWN_AUDIO_TEXT !== 'undefined' && Object.prototype.hasOwnProperty.call(TOWN_AUDIO_TEXT, key)) return { text: TOWN_AUDIO_TEXT[key] };
  if (key.slice(0, 2) === 'mg') {
    /* 생각·창의 미니게임 5종 안내 음성 (개별 단독 클립) */
    const mgText = mgClipText(key);
    if (!mgText) return null;
    return { text: mgText };
  }
  if (defaultAbcClipText(key)) {
    /* 알파벳 신규 4종 게임 안내·칭찬 음성 (개별 단독 클립) */
    return { text: defaultAbcClipText(key) };
  }
  if (kind === 'abcName') {
    const it = ALPHABET.find((x) => x.ch === String(arg).toUpperCase());
    if (!it) return null;
    return { text: it.nameKo + '!' };
  }
  if (kind === 'abcWord') {
    const it = ALPHABET.find((x) => x.ch === String(arg).toUpperCase());
    if (!it) return null;
    return { text: it.ko + '!' };
  }
  if (kind === 'count') {
    const n = Number(arg);
    if (!(n >= 1 && n <= 20)) return null;
    return { text: COUNT_WORDS[n] + '!' };
  }
  if (kind === 'krOnly') {
    const i = KOREAN_TRACE.findIndex((it) => it.ch === arg);
    if (i < 0) return null;
    return { text: KOREAN_TRACE[i].read };
  }
  if (kind === 'kr') {
    const i = KOREAN_TRACE.findIndex((it) => it.ch === arg);
    if (i < 0) return null;
    const it = KOREAN_TRACE[i];
    return { text: it.read + '. ' + it.word };
  }
  if (kind === 'num') {
    const n = Number(arg);
    const r = NUM_READINGS[n];
    if (!r) return null;
    return { text: r.sino + '. ' + r.native };
  }
  if (kind === 'abc') {
    const i = ALPHABET.findIndex((it) => it.ch === String(arg).toUpperCase());
    if (i < 0) return null;
    const it = ALPHABET[i];
    return { text: it.nameKo + '. ' + it.ko };
  }
  if (kind === 'word') {
    const art = PICTURE_WORDS[arg];
    if (!art) return null;
    return { text: WORD_AUDIO_TEXT[arg] || (arg + '!') };
  }
  if (kind === 'match') {
    const art = PICTURE_WORDS[arg];
    if (!art || WORD_LIST.indexOf(arg) < 0) return null;
    return { text: arg + '! 맞았어!' };
  }
  if (kind === 'soccerGoal') {
    if (WORD_LIST.indexOf(arg) < 0) return null;
    return { text: '골인! ' + arg + '! 참 잘했어!' };
  }
  if (kind === 'quizPraise') {
    const sep = arg.indexOf(':');
    if (sep < 0) return null;
    const mode = arg.slice(0, sep);
    const word = arg.slice(sep + 1);
    const art = PICTURE_WORDS[word];
    if (!art) return null;
    if (mode === 'consonant') {
      if (CONSONANT_QUIZ_WORDS.indexOf(word) < 0) return null;
      const d = decomposeSyllable(Array.from(word)[0]);
      if (!d) return null;
      const text = '맞았어! ' + jamoSpeakName(d.cho) + ' 더하기 ' + jamoSpeakName(d.jung) + ', ' + word[0] + '! ' + word + '!';
      return { text: text };
    }
    if (mode === 'vowel') {
      const p = VOWEL_QUIZ_POOL.find((x) => x.word === word);
      if (!p) return null;
      const syl = Array.from(word)[p.syllable];
      const d = decomposeSyllable(syl);
      if (!d) return null;
      let text = '맞았어! ' + jamoSpeakName(d.cho) + ' 더하기 ' + jamoSpeakName(d.jung);
      if (d.jong) text += ' 더하기 ' + jamoSpeakName(d.jong);
      text += ', ' + syl + '! ' + word + '!';
      return { text: text };
    }
    return null;
  }
  if (kind === 'carItem') {
    const item = CAR_ITEMS.find((x) => x.art === arg);
    if (!item) return null;
    return { text: item.name };
  }
  if (kind === 'carFound') {
    const n = Number(arg);
    if (!COUNTER_WORD[n]) return null;
    return { text: COUNTER_WORD[n] + ' 개를 찾았어!' };
  }
  if (kind === 'carHere') {
    const n = Number(arg);
    if (!COUNTER_WORD[n]) return null;
    return { text: COUNTER_WORD[n] + ' 개야.' };
  }
  if (kind === 'carTarget') {
    const n = Number(arg);
    if (!COUNTER_WORD[n]) return null;
    return { text: COUNTER_WORD[n] + ' 개 있는 차선을 다시 골라 봐!' };
  }
  if (kind === 'carGoal') {
    const n = Number(arg);
    if (!COUNTER_WORD[n]) return null;
    return { text: COUNTER_WORD[n] + ' 개를 찾아보자!' };
  }
  return null;
}

/* ============================================================
   8. 따라 쓰기 (한글·숫자·알파벳 공용 캔버스)
   ------------------------------------------------------------
   흐름: 화면 진입 'intro' (자동 재생 없음)
     → [어떻게 쓸까? / 모양 보기] → 'watch' (천천히 획순·모양 애니메이션)
     → "이제 점선을 따라 써 볼까?" → [따라 써 보기] → 'ready'
     → 'practice' (점선 안을 손가락으로 따라 쓰기)
     → 모든 획을 충분히 채우면 'done' (참 잘했어! · 다음 글자 열림)
   ============================================================ */
const trace = {
  active: false, mode: 'korean', idx: 0,
  strokes: [], curStroke: null, drawing: false,
  totalLen: 0, strokeCount: 0, rewarded: false,
  w: 0, h: 0, dpr: 1, pointerId: null, roBound: false, strokeCursor: 0,
  phase: 'intro', samples: [], cover: [], animToken: 0, animTimers: [], animRaf: 0,
  koreanSet: 'consonant'
};
const traceLastIndex = { korean: 0, number: 0, alphabet: 0, 'korean-consonant': 0, 'korean-vowel': 0 };
/* 한글 따라 쓰기: 자음(ㄱ~ㅎ 14자) / 모음(ㅏ~ㅣ 10자) 묶음 */
const KOREAN_TRACE_SETS = {
  consonant: KOREAN_TRACE.filter((it) => !it.vowel),
  vowel: KOREAN_TRACE.filter((it) => it.vowel)
};
const TRACE_REQUIRED = 0.7;
const TRACE_COVER_MIN = 0.6;   // 획별 샘플 포인트 커버리지 최소 비율
const TRACE_COVER_R = 0.062;   // 따라 쓴 선으로 인정하는 정규화 거리(점선 획 너비 기준)
/* 알파벳은 자유 곡선이라 충분히 연습했는지 길이(정규화) 기준으로 확인한다 */
const TRACE_ALPHA_MIN = {
  A: 1.5, B: 1.4, C: 1.0, D: 1.1, E: 1.3, F: 1.1, G: 1.1, H: 1.3, I: 0.6, J: 0.75,
  K: 1.4, L: 0.65, M: 1.6, N: 1.5, O: 1.05, P: 1.0, Q: 1.15, R: 1.3, S: 1.0, T: 0.9,
  U: 0.9, V: 0.9, W: 1.4, X: 1.1, Y: 0.9, Z: 1.1
};
/* --- 획 판정 보조: 시작점·종료점·진행 방향 검증 -----------------------------------
   · 4세 아이의 손 움직임을 고려해 허용 오차를 넉넉히 두고,
   · 전혀 다른 방향(역방향)으로 긋거나 가이드 경로를 크게 벗어난 낙서는 획으로 인정하지 않습니다. */
const TRACE_BIND_R = 0.085;      // 가이드 획 근처로 보는 정규화 거리(점선 획 너비보다 넉넉히)
const TRACE_DIR_START = 0.34;    // 사용자 획 시작점은 가이드 진행 위치 0.34 이전에서 출발
const TRACE_DIR_END = 0.62;      // 사용자 획 끝점은 가이드 진행 위치 0.62 이후까지 도달
const TRACE_DIR_NET = 0.22;      // 시작→끝 순방향 진행량 최소값
const TRACE_LEN_RATIO = 2.8;     // 가이드 획 길이 대비 사용자 획 길이 배율 상한(왕복 낙서 거르기)
const TRACE_WRONG_MSG = '화살표 방향을 따라 천천히 써 볼까?';

/* --- 숫자 0~9 의 정확한 획 (0~100 좌표) ---
   0·1·2·3·5·6·7·8·9 는 1획, 4 는 2획(ㄴ 모양 → 세로획) */
const DIGIT_STROKES = {
  0: ['M 50 10 C 76 10 86 32 86 50 C 86 72 74 90 50 90 C 26 90 14 72 14 50 C 14 28 26 10 50 10'],
  1: ['M 30 24 L 52 10 L 52 90'],
  2: ['M 16 28 C 22 12 40 8 54 12 C 76 18 82 40 62 58 C 46 72 30 82 16 90 L 84 90'],
  3: ['M 18 18 C 34 8 70 10 76 30 C 80 46 62 52 48 52 C 66 52 84 60 80 74 C 76 90 40 94 16 82'],
  4: ['M 64 10 L 14 62 L 84 62', 'M 64 10 L 64 92'],
  5: ['M 80 12 L 28 12 L 22 46 C 36 38 56 36 70 42 C 88 50 90 74 72 84 C 56 94 30 90 16 80'],
  6: ['M 72 18 C 54 6 26 18 18 46 C 12 68 22 90 48 90 C 72 90 84 72 80 56 C 76 40 54 34 38 42 C 26 48 20 60 20 72'],
  7: ['M 16 12 L 84 12 L 46 92'],
  8: ['M 50 10 C 68 10 76 22 74 34 C 72 46 60 50 50 51 C 36 52 22 60 22 72 C 22 86 36 92 50 92 C 64 92 78 86 78 72 C 78 60 64 52 50 51 C 38 48 28 42 28 32 C 28 20 38 10 50 10'],
  9: ['M 78 42 C 76 20 60 8 44 10 C 26 12 16 28 20 46 C 24 62 42 70 58 66 C 72 62 80 52 80 42 C 80 64 74 84 46 92']
};
function mapDigitPath(d, sx, sy, tx, ty) {
  let out = '';
  const re = /([MLC])([^MLCZ]*)/g;
  let m;
  while ((m = re.exec(d))) {
    const nums = (m[2].match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    let seg = m[1];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      seg += ' ' + (tx + nums[i] * sx).toFixed(1) + ' ' + (ty + nums[i + 1] * sy).toFixed(1);
    }
    out += seg + ' ';
  }
  return out.trim();
}
const NUMBER_STROKE_CACHE = {};
/* 1~30 숫자의 획 경로 (0 0 400 400). 두 자리 수는 십의 자리 획 → 일의 자리 획 순서 */
function numberStrokePaths(n) {
  const num = Number(n);
  if (!Number.isInteger(num) || num < 1 || num > 30) return null;
  if (NUMBER_STROKE_CACHE[num]) return NUMBER_STROKE_CACHE[num];
  const digits = String(num).split('').map(Number);
  let paths = [];
  if (digits.length === 1) {
    const d = DIGIT_STROKES[digits[0]];
    if (!d) return null;
    paths = d.map((p) => mapDigitPath(p, 3.0, 3.0, 50, 60));
  } else {
    const tens = DIGIT_STROKES[digits[0]];
    const units = DIGIT_STROKES[digits[1]];
    if (!tens || !units) return null;
    paths = tens.map((p) => mapDigitPath(p, 1.9, 1.9, 22, 110))
      .concat(units.map((p) => mapDigitPath(p, 1.9, 1.9, 187, 110)));
  }
  NUMBER_STROKE_CACHE[num] = paths;
  return paths;
}

function countGroupsHTML(n, artId) {
  const groups = [];
  let left = n;
  while (left > 0) { const c = Math.min(10, left); groups.push(c); left -= c; }
  const many = n >= 20;
  const rows = groups.map((c) => `<div class="count-row">${new Array(c).fill(0).map(() => `<span class="count-item">${artSVG(artId || 'star')}</span>`).join('')}</div>`).join('');
  return `<div class="count-groups${many ? ' many' : ''}" aria-label="별 ${n}개">${rows}</div>`;
}
function sayNumber(n) {
  const r = NUM_READINGS[n];
  if (!r) return false;
  return say('num:' + n);
}

function traceCfg() {
  if (trace.mode === 'number') {
    return {
      items: NUMBER_TRACE, total: NUMBER_TRACE.length, sticker: 'star', char: 'dino', otherRoute: 'numbers',
      guideMode: 'strokes', hasShapeAnim: false, howLabel: '어떻게 쓸까?',
      getStrokes: (n) => numberStrokePaths(n),
      badge: '숫자 놀이 · 숫자 따라 쓰기', prevLabel: '이전 숫자', nextLabel: '다음 숫자',
      label: (n) => String(n),
      title: (n) => `${n}${krObjectParticle(NUM_READINGS[n].sino)} 따라 써 봐!`,
      rewardTitle: (n) => `오늘 ${n}${krObjectParticle(NUM_READINGS[n].sino)} 따라 써 봤어!`,
      info: (n) => {
        const r = NUM_READINGS[n];
        const sub = n >= 20
          ? `10개씩 ${Math.floor(n / 10)}묶음${n % 10 ? `과 ${n % 10}개` : ''}`
          : (n > 10 ? `10개와 ${n - 10}개` : `별이 ${n}개 있어!`);
        return `<div class="info-card info-num"><span class="num-block">${numberBlockSVG(n)}</span>` +
          `<div class="info-text"><p class="info-main">${n} · 다시 읽어 보기</p>` +
          `<p class="info-reading" aria-label="${r.sino}, ${r.native}"><span class="read-sino">${r.sino}</span><span class="read-sep">/</span><span class="read-native">${r.native}</span></p>` +
          `<p class="info-sub">${sub}</p>` +
          `<p class="info-sub stroke-now" id="strokeNow"></p></div>${countGroupsHTML(n, 'star')}</div>`;
      },
      speak: (n) => sayNumber(n),
      guideSize: (n) => (n <= 9 ? 300 : 200),
      guideY: () => 212,
      praise: (n) => `와, ${n}${krObjectParticle(NUM_READINGS[n].sino)} 멋지게 썼어!`
    };
  }
  if (trace.mode === 'alphabet') {
    return {
      items: ALPHABET, total: ALPHABET.length, sticker: 'rainbow', char: 'dino', otherRoute: 'alphabet-menu',
      guideMode: 'strokes', hasShapeAnim: true, howLabel: '모양 보기',
      getStrokes: (it) => ALPHABET_STROKES[it.ch] || null,
      badge: '알파벳 놀이 · 따라 쓰기', prevLabel: '이전 글자', nextLabel: '다음 글자',
      label: (it) => it.ch,
      title: (it) => `${it.ch}${krObjectParticle(it.nameKo)} 따라 써 봐!`,
      rewardTitle: (it) => `오늘 ${it.ch}${krObjectParticle(it.nameKo)} 따라 써 봤어!`,
      info: (it) => `<div class="info-card"><span class="info-art">${artSVG(it.art)}</span>` +
        `<div class="info-text"><p class="info-main">${it.ch} — ${escapeHTML(it.word)} (${it.ko})</p>` +
        `<p class="info-sub">${it.ch}${krTopicParticle(it.nameKo)} '${it.nameKo}' 소리야. ${it.ch}로 시작하는 영어 낱말!</p>` +
        `<p class="info-sub stroke-now" id="strokeNow"></p></div></div>` +
        `<div class="shape-card"><span class="shape-art">${shapeSVG(it.shape)}</span>` +
        `<div class="info-text"><p class="shape-title">${it.ch}${krTopicParticle(it.nameKo)} ${it.shapeName} 모양!</p>` +
        `<p class="shape-sub">${it.shapeHint}</p></div></div>`,
      speak: (it) => say('abc:' + it.ch),
      guideSize: () => 300,
      guideY: () => 212,
      praise: (it) => `와, ${it.ch}${krObjectParticle(it.nameKo)} 멋지게 썼어! ${it.word}!`
    };
  }
  const setKey = trace.koreanSet === 'vowel' ? 'vowel' : 'consonant';
  const korItems = KOREAN_TRACE_SETS[setKey];
  return {
    items: korItems, total: korItems.length, sticker: 'pinky', char: 'pinky', otherRoute: 'korean',
    guideMode: 'strokes', hasShapeAnim: false, howLabel: '어떻게 쓸까?',
    getStrokes: (it) => HANGUL_STROKES[it.ch] || null,
    badge: '한글 놀이 · 크게 따라 쓰기', prevLabel: '이전 글자', nextLabel: '다음 글자',
    label: (it) => it.ch,
    title: (it) => `${it.ch}${krObjectParticle(it.read)} 따라 써 봐!`,
    rewardTitle: (it) => `오늘 ${it.ch}${krObjectParticle(it.read)} 따라 써 봤어!`,
    info: (it) => `<div class="info-card"><span class="info-char">${charSVG('pinky')}</span>` +
      `<div class="info-text"><p class="info-main">${it.ch} · ${it.read}</p>` +
      `<p class="info-sub">${it.ch}${krTopicParticle(it.read)} '${it.read}' 소리야. <b>${it.word}</b>!</p>` +
      `<p class="info-sub stroke-now" id="strokeNow"></p></div><span class="info-art">${artSVG(it.art)}</span></div>`,
    speak: (it) => say('kr:' + it.ch),
    guideSize: () => 350,
    guideY: () => 212,
    praise: (it) => `와, ${it.ch}${krObjectParticle(it.read)} 멋지게 썼어! ${it.word}!`
  };
}

function currentTraceStrokes() {
  const cfg = traceCfg();
  const item = cfg.items[trace.idx];
  if (item === undefined) return null;
  const st = cfg.getStrokes ? cfg.getStrokes(item) : null;
  return st && st.length ? st : null;
}

function traceLastKey() {
  if (trace.mode === 'korean') return trace.koreanSet === 'vowel' ? 'korean-vowel' : 'korean-consonant';
  return trace.mode;
}
function updateKoreanTabs() {
  const wrap = $('koreanTabs');
  if (!wrap) return;
  const show = trace.mode === 'korean' && trace.active;
  wrap.hidden = !show;
  const scr = $('screen-trace');
  if (scr) scr.classList.toggle('korean-tabs-on', show);
  if (!show) return;
  const set = trace.koreanSet === 'vowel' ? 'vowel' : 'consonant';
  wrap.querySelectorAll('.korean-tab').forEach((b) => {
    const on = b.dataset.set === set;
    b.classList.toggle('selected', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.tabIndex = on ? 0 : -1;
  });
}
function setKoreanSet(set) {
  if (!trace.active || trace.mode !== 'korean') return;
  const key = set === 'vowel' ? 'vowel' : 'consonant';
  if (trace.koreanSet === key) return;
  trace.koreanSet = key;
  const total = traceCfg().total;
  let idx = traceLastIndex[traceLastKey()] || 0;
  if (idx >= total) idx = 0;
  trace.idx = idx;
  sfx.tap();
  renderTraceItem({ speak: false });
  requestAnimationFrame(() => fitCanvas());
}

/* ---------- 접이식 글자·숫자 선택 서랍 (골라 쓰기 ▾ / ▴) ---------- */
function tracePickerOpen() {
  const wrap = $('tracePicker');
  return !!(wrap && !wrap.hidden);
}
function renderTracePicker() {
  const wrap = $('tracePicker');
  if (!wrap) return;
  const chip = (label, set, i, on, extra) => `<button type="button" class="tp-chip${on ? ' on' : ''}${extra ? ' ' + extra : ''}" data-set="${set}" data-i="${i}" aria-pressed="${on ? 'true' : 'false'}">${label}</button>`;
  if (trace.mode === 'number') {
    wrap.innerHTML = `<div class="tp-sec"><span class="tp-title">숫자 1~30 · 골라서 연습해 보자</span><div class="tp-grid tp-num">` +
      NUMBER_TRACE.map((n, i) => chip(String(n), 'number', i, trace.idx === i)).join('') + `</div></div>`;
  } else if (trace.mode === 'alphabet') {
    wrap.innerHTML = `<div class="tp-sec"><span class="tp-title">알파벳 A~Z · 골라서 연습해 보자</span><div class="tp-grid">` +
      ALPHABET.map((it, i) => chip(it.ch, 'alphabet', i, trace.idx === i)).join('') + `</div></div>`;
  } else {
    const cur = KOREAN_TRACE_SETS[trace.koreanSet === 'vowel' ? 'vowel' : 'consonant'][trace.idx];
    const sec = (title, set, items) => `<div class="tp-sec"><span class="tp-title">${title}</span><div class="tp-grid">` +
      items.map((it, i) => chip(it.ch, set, i, trace.koreanSet === set && cur === it)).join('') + `</div></div>`;
    wrap.innerHTML = sec('자음 ㄱ~ㅎ', 'consonant', KOREAN_TRACE_SETS.consonant) + sec('모음 ㅏ~ㅣ', 'vowel', KOREAN_TRACE_SETS.vowel);
  }
}
function setTracePicker(open) {
  const wrap = $('tracePicker');
  const btn = $('tracePickToggle');
  const lab = $('tracePickLabel');
  if (!wrap) return;
  wrap.hidden = !open;
  if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (lab) lab.textContent = open ? '골라 쓰기 ▴' : '골라 쓰기 ▾';
  if (open) renderTracePicker();
}
function toggleTracePicker() {
  if (!trace.active) return;
  sfx.tap();
  setTracePicker(!tracePickerOpen());
}
function onTracePick(btn) {
  if (!trace.active || !btn) return;
  const set = btn.dataset.set;
  const i = Number(btn.dataset.i);
  if (!(i >= 0)) return;
  if (set === 'number') {
    if (trace.mode !== 'number' || i >= NUMBER_TRACE.length) return;
    trace.idx = i;
    traceLastIndex.number = i;
  } else if (set === 'alphabet') {
    if (trace.mode !== 'alphabet' || i >= ALPHABET.length) return;
    trace.idx = i;
    traceLastIndex.alphabet = i;
  } else if (set === 'consonant' || set === 'vowel') {
    if (trace.mode !== 'korean' || i >= KOREAN_TRACE_SETS[set].length) return;
    trace.koreanSet = set;
    trace.idx = i;
    traceLastIndex[set === 'vowel' ? 'korean-vowel' : 'korean-consonant'] = i;
  } else {
    return;
  }
  sfx.tap();
  setTracePicker(false);
  renderTraceItem({ speak: true });
  requestAnimationFrame(() => fitCanvas());
}

function enterTrace(mode) {
  trace.mode = mode === 'number' || mode === 'alphabet' ? mode : 'korean';
  trace.active = true;
  setTracePicker(false);
  trace.idx = traceLastIndex[traceLastKey()] || 0;
  if (trace.idx >= traceCfg().total) trace.idx = 0;
  renderTraceItem({ speak: false });
  requestAnimationFrame(() => fitCanvas());
}

function leaveTrace() {
  trace.active = false;
  setTracePicker(false);
  trace.drawing = false;
  trace.curStroke = null;
  trace.pointerId = null;
  cancelTraceAnim();
  hideShapeAnim();
  updateKoreanTabs();
}

/* ---------- 획 안내 SVG 그리기 (점선 + 번호 시작점 + 진행 방향 화살표) ---------- */
function setStrokeNow(text) {
  const sn = $('strokeNow');
  if (sn) sn.textContent = text || '';
}

function renderStrokeGuide(strokes) {
  const g = $('strokeGuide');
  const text = $('guideText');
  const anim = $('strokeAnim');
  if (!g) return;
  if (anim) anim.innerHTML = '';
  g.innerHTML = '';
  const list = strokes;
  if (!list || !list.length) {
    g.style.display = 'none';
    if (text) text.style.display = '';
    trace.samples = [];
    return;
  }
  g.style.display = '';
  if (text) text.style.display = 'none';
  const NS = 'http://www.w3.org/2000/svg';
  const cur = trace.strokeCursor || 0;
  const isDoneAt = (i) => trace.phase === 'done' || (trace.cover[i] || 0) >= TRACE_COVER_MIN;
  const isCurAt = (i) => i === cur && trace.phase !== 'done';
  const suffix = (i) => (isCurAt(i) ? ' current' : '') + (isDoneAt(i) ? ' done' : '');

  /* 획마다 [도로형 몸통, 흰 점선 중심선, 번호 원, 번호, 화살표] 를 한 묶음으로 만든 뒤,
     완료된 획·대기 중인 획을 먼저, 지금 쓸 차례인 활성 획(activeIdx)은 항상 맨 마지막(최상단)에
     그려서 나중 획이 활성 획을 덮어 가리지 않게 합니다. */
  const groups = list.map((d, i) => {
    /* 1) 도로형 글자 몸통: 두꺼운 파스텔 띠 (buildTraceSamples 가 path.sg-stroke 를 기준으로 획을 샘플링합니다) */
    const road = document.createElementNS(NS, 'path');
    road.setAttribute('d', d);
    road.setAttribute('class', 'sg-stroke' + suffix(i));
    road.dataset.stroke = String(i + 1);
    g.appendChild(road);   /* 길이를 재기 위해 잠시 붙여 둡니다 (아래에서 z-order 로 다시 정렬) */

    /* 2) 도로 가운데를 따라가는 흰색 점선 중심선 */
    const center = document.createElementNS(NS, 'path');
    center.setAttribute('d', d);
    center.setAttribute('class', 'sg-center' + suffix(i));

    const parts = [road, center];

    /* 3) 획 시작점의 번호 동그라미(①, ②, ③…)와 진행 방향 화살표 */
    let len = 0;
    try { len = road.getTotalLength(); } catch (e) { len = 0; }
    if (len) {
      const p0 = road.getPointAtLength(0);

      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', p0.x.toFixed(1));
      c.setAttribute('cy', p0.y.toFixed(1));
      c.setAttribute('r', '19');
      c.setAttribute('class', 'sg-start' + suffix(i));

      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', p0.x.toFixed(1));
      t.setAttribute('y', (p0.y + 8.2).toFixed(1));
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('class', 'sg-num' + suffix(i));
      t.textContent = String(i + 1);

      const pEndRaw = road.getPointAtLength(len);
      /* ㅇ·ㅎ·0 처럼 끝점이 시작점으로 돌아오는 닫힌 획은 화살표가 번호 동그라미를 가리지 않게
         끝에서 조금 앞선 지점에 방향 화살표를 둡니다 */
      const closed = Math.hypot(pEndRaw.x - p0.x, pEndRaw.y - p0.y) < 46;
      const arrowPos = closed ? Math.max(12, len * 0.84) : len;
      const pE = closed ? road.getPointAtLength(arrowPos) : pEndRaw;
      const pBefore = road.getPointAtLength(Math.max(0, arrowPos - 14));
      let tx = pE.x - pBefore.x, ty = pE.y - pBefore.y;
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl; ty /= tl;
      const px = -ty, py = tx;
      const tip = { x: pE.x + tx * 15, y: pE.y + ty * 15 };
      const base = { x: pE.x - tx * 11, y: pE.y - ty * 11 };
      const a = document.createElementNS(NS, 'path');
      a.setAttribute('d', `M ${tip.x.toFixed(1)} ${tip.y.toFixed(1)} L ${(base.x + px * 12).toFixed(1)} ${(base.y + py * 12).toFixed(1)} L ${(base.x - px * 12).toFixed(1)} ${(base.y - py * 12).toFixed(1)} Z`);
      a.setAttribute('class', 'sg-arrow' + suffix(i));
      parts.push(c, t, a);
    }
    return parts;
  });

  /* z-order: 비활성 획(완료·대기) 먼저 → 활성 획(현재 쓸 차례)을 맨 마지막(최상단)에 */
  const order = [];
  for (let i = 0; i < list.length; i++) if (!isCurAt(i)) order.push(i);
  for (let i = 0; i < list.length; i++) if (isCurAt(i)) order.push(i);
  g.innerHTML = '';
  order.forEach((i) => { groups[i].forEach((el) => g.appendChild(el)); });
  g.dataset.active = isCurAt(cur) ? String(cur + 1) : '';

  if (trace.phase !== 'done') {
    if (list.length > 1) setStrokeNow(`지금은 ${Math.min(cur + 1, list.length)}번 획을 쓸 차례야! (전체 ${list.length}획)`);
    else setStrokeNow('점선을 따라 써 보자!');
  }
  buildTraceSamples();
}

/* ---------- 획 경로 샘플링 & 커버리지 판정 ---------- */
function buildTraceSamples() {
  const g = $('strokeGuide');
  trace.samples = [];
  if (!g || g.style.display === 'none') return;
  const paths = Array.from(g.querySelectorAll('path.sg-stroke'));
  /* DOM z-order 와 관계없이 획 번호 순서대로 샘플을 모읍니다 (활성 획은 맨 끝에 그려질 수 있음) */
  paths.sort((a, b) => Number(a.dataset.stroke) - Number(b.dataset.stroke));
  if (!paths.length) return;
  const svg = g.ownerSVGElement;
  if (!svg) return;
  const cw = svg.clientWidth || trace.w || 1;
  const ch = svg.clientHeight || trace.h || 1;
  paths.forEach((p) => {
    let L = 0;
    try { L = p.getTotalLength(); } catch (e) { L = 0; }
    let ctm = null;
    try { ctm = p.getCTM(); } catch (e) { ctm = null; }
    if (!L || !ctm) { trace.samples.push([]); return; }
    const n = Math.max(8, Math.min(120, Math.round(L / 8)));
    const arr = [];
    for (let i = 0; i <= n; i++) {
      const pt = p.getPointAtLength((L * i) / n).matrixTransform(ctm);
      arr.push({ x: pt.x / cw, y: pt.y / ch });
    }
    trace.samples.push(arr);
  });
}

function distPointSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy;
  let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
  t = clamp(t, 0, 1);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/* 가이드 획 i 의 정규화 길이 */
function traceGuideLen(gi) {
  const arr = trace.samples[gi] || [];
  const m = Math.min(trace.w, trace.h) || 1;
  let len = 0;
  for (let i = 1; i < arr.length; i++) {
    len += Math.hypot((arr[i].x - arr[i - 1].x) * trace.w, (arr[i].y - arr[i - 1].y) * trace.h) / m;
  }
  return len;
}

/* 사용자 획 하나를 가이드 획들과 비교해 시작점·종료점·진행 방향을 검증합니다.
   샘플이 없는 경우(가이드 없음)는 기존 길이 기준에 맡깁니다. */
function analyzeTraceStroke(pts) {
  const samples = trace.samples;
  if (!samples || !samples.length || !pts || pts.length < 2) return { ok: true, reason: 'nofit' };
  const m = pts.length;
  const step = Math.max(1, Math.floor(m / 64));
  const up = [];
  for (let i = 0; i < m; i += step) up.push(pts[i]);
  if (up[up.length - 1] !== pts[m - 1]) up.push(pts[m - 1]);
  let best = null;
  samples.forEach((arr, gi) => {
    if (!arr || arr.length < 2) return;
    const n = arr.length - 1;
    let near = 0, sumD = 0;
    const prog = [];
    for (let j = 0; j < up.length; j++) {
      let bd = Infinity, bi = 0;
      for (let k = 0; k <= n; k++) {
        const dx = arr[k].x - up[j].x, dy = arr[k].y - up[j].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bd) { bd = d2; bi = k; }
      }
      const dist = Math.sqrt(bd);
      if (dist <= TRACE_BIND_R) near += 1;
      sumD += dist;
      prog.push(bi / n);
    }
    const cand = { gi: gi, n: n, nearFrac: near / up.length, meanD: sumD / up.length, prog: prog };
    if (!best || cand.nearFrac > best.nearFrac + 0.04 || (Math.abs(cand.nearFrac - best.nearFrac) <= 0.04 && cand.meanD < best.meanD)) best = cand;
  });
  if (!best) return { ok: true, reason: 'nofit' };
  if (best.nearFrac < 0.55) return { ok: false, reason: 'offguide', gi: best.gi, nearFrac: best.nearFrac };
  const k = Math.max(1, Math.round(best.prog.length * 0.2));
  const head = best.prog.slice(0, k).reduce((a, b) => a + b, 0) / k;
  const tail = best.prog.slice(-k).reduce((a, b) => a + b, 0) / k;
  const userLen = strokeNormLength(pts);
  const guideLen = traceGuideLen(best.gi);
  const info = { gi: best.gi, head: Math.round(head * 100) / 100, tail: Math.round(tail * 100) / 100, nearFrac: Math.round(best.nearFrac * 100) / 100, userLen: Math.round(userLen * 100) / 100, guideLen: Math.round(guideLen * 100) / 100 };
  if (head - tail > 0.12 || tail - head < TRACE_DIR_NET || head > TRACE_DIR_START || tail < TRACE_DIR_END) {
    return Object.assign({ ok: false, reason: (head - tail) > 0.12 ? 'reversed' : 'wrongdir' }, info);
  }
  if (guideLen > 0 && userLen > Math.max(guideLen * TRACE_LEN_RATIO, guideLen + 0.4)) {
    return Object.assign({ ok: false, reason: 'scribble' }, info);
  }
  return Object.assign({ ok: true, reason: 'ok' }, info);
}

function computeTraceCoverage() {
  const R = TRACE_COVER_R;
  const segs = [];
  trace.strokes.forEach((pts) => {
    if (!pts || !pts.length) return;
    if (pts.length === 1) { segs.push([pts[0].x, pts[0].y, pts[0].x, pts[0].y]); return; }
    for (let i = 1; i < pts.length; i++) {
      segs.push([pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y]);
    }
  });
  const per = trace.samples.map((arr) => {
    if (!arr.length) return 0;
    let hit = 0;
    for (let k = 0; k < arr.length; k++) {
      const s = arr[k];
      let ok = false;
      for (let j = 0; j < segs.length; j++) {
        const g = segs[j];
        if (s.x < Math.min(g[0], g[2]) - R || s.x > Math.max(g[0], g[2]) + R) continue;
        if (s.y < Math.min(g[1], g[3]) - R || s.y > Math.max(g[1], g[3]) + R) continue;
        if (distPointSeg(s.x, s.y, g[0], g[1], g[2], g[3]) <= R) { ok = true; break; }
      }
      if (ok) hit++;
    }
    return hit / arr.length;
  });
  const totalN = trace.samples.reduce((a, arr) => a + arr.length, 0);
  const totalHit = per.reduce((a, f, i) => a + Math.round(f * trace.samples[i].length), 0);
  return { per: per, overall: totalN ? totalHit / totalN : 0 };
}

function checkTraceComplete() {
  const strokes = currentTraceStrokes();
  if (!strokes || !strokes.length) {
    if (trace.mode === 'alphabet') {
      const cfg = traceCfg();
      const item = cfg.items[trace.idx];
      return trace.totalLen >= (TRACE_ALPHA_MIN[item.ch] || TRACE_REQUIRED);
    }
    return trace.totalLen >= TRACE_REQUIRED;
  }
  if (!trace.samples.length) return false;
  const res = computeTraceCoverage();
  return strokes.every((_, i) => (res.per[i] || 0) >= TRACE_COVER_MIN) && res.overall >= TRACE_COVER_MIN;
}

function refreshTraceProgress() {
  const strokes = currentTraceStrokes();
  if (strokes) {
    if (!trace.samples.length) buildTraceSamples();
    const res = computeTraceCoverage();
    trace.cover = res.per;
    let cur = strokes.length - 1;
    for (let i = 0; i < strokes.length; i++) {
      if ((res.per[i] || 0) < TRACE_COVER_MIN) { cur = i; break; }
    }
    trace.strokeCursor = cur;
    renderStrokeGuide(strokes);
  }
  if ((trace.phase === 'practice' || trace.phase === 'done') && checkTraceComplete()) completeTrace();
}

/* ---------- 획순 애니메이션 (어떻게 쓸까?) ---------- */
function cancelTraceAnim() {
  trace.animToken += 1;
  trace.animTimers.forEach((id) => clearTimeout(id));
  trace.animTimers = [];
  if (trace.animRaf) { cancelAnimationFrame(trace.animRaf); trace.animRaf = 0; }
  const anim = $('strokeAnim');
  if (anim) anim.innerHTML = '';
  const guide = $('guideText');
  if (guide) guide.classList.remove('draw-letter');
  const g = $('strokeGuide');
  if (g) {
    g.classList.remove('animating');
    /* 모양 보기 도중에 다른 화면/글자로 바뀌면 도로형 획순 가이드를 다시 보이게 복원 */
    if (currentTraceStrokes()) g.style.display = '';
  }
  if (guide && currentTraceStrokes()) guide.style.display = 'none';
}
function animWait(ms) {
  return new Promise((resolve) => {
    const id = setTimeout(() => {
      trace.animTimers = trace.animTimers.filter((x) => x !== id);
      resolve();
    }, ms);
    trace.animTimers.push(id);
  });
}

async function playTraceAnim() {
  if (!trace.active) return;
  const cfg = traceCfg();
  const item = cfg.items[trace.idx];
  if (!item) return;
  if (cfg.hasShapeAnim) { playShapeAnim(); return; }
  const strokes = currentTraceStrokes();
  if (!strokes || !strokes.length) return;
  /* 보기 애니메이션은 선택 사항 — 재생 중에도 연습장에 바로 쓸 수 있습니다 */
  const basePhase = trace.phase === 'done' ? 'done' : 'practice';
  cancelTraceAnim();
  hideShapeAnim();
  const token = ++trace.animToken;
  trace.phase = 'watch';
  trace.watchBase = basePhase;
  updateTraceButtons();
  const NS = 'http://www.w3.org/2000/svg';
  const g = $('strokeGuide');
  const anim = $('strokeAnim');
  trace.strokeCursor = 0;
  trace.cover = [];
  renderStrokeGuide(strokes);
  g.classList.add('animating');
  const guidePaths = Array.from(g.querySelectorAll('path.sg-stroke'));
  guidePaths.sort((a, b) => Number(a.dataset.stroke) - Number(b.dataset.stroke));
  guidePaths.forEach((p) => p.classList.add('waiting'));
  for (let i = 0; i < strokes.length; i++) {
    if (token !== trace.animToken || !trace.active) return;
    guidePaths.forEach((p, j) => {
      p.classList.toggle('current', j === i);
      p.classList.remove('waiting');
    });
    if (strokes.length > 1) setStrokeNow(`${i + 1}번 획을 그리고 있어요! (전체 ${strokes.length}획)`);
    else setStrokeNow('천천히 잘 봐!');
    const ref = guidePaths[i];
    let L = 0;
    try { L = ref.getTotalLength(); } catch (e) { L = 0; }
    if (!L) continue;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', strokes[i]);
    p.setAttribute('class', 'sg-draw');
    p.setAttribute('stroke-dasharray', L.toFixed(1));
    p.setAttribute('stroke-dashoffset', L.toFixed(1));
    anim.appendChild(p);
    const pen = document.createElementNS(NS, 'circle');
    pen.setAttribute('r', '13');
    pen.setAttribute('class', 'sg-pen');
    anim.appendChild(pen);
    const dur = clamp(Math.round(L * 2.4), 750, 2200);
    const t0 = performance.now();
    await new Promise((resolve) => {
      const step = (now) => {
        if (token !== trace.animToken) { resolve(); return; }
        const k = clamp((now - t0) / dur, 0, 1);
        const ease = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        p.setAttribute('stroke-dashoffset', (L * (1 - ease)).toFixed(1));
        try {
          const pt = ref.getPointAtLength(L * ease);
          pen.setAttribute('cx', pt.x.toFixed(1));
          pen.setAttribute('cy', pt.y.toFixed(1));
        } catch (e) {}
        if (k < 1) trace.animRaf = requestAnimationFrame(step);
        else { pen.setAttribute('class', 'sg-pen done'); resolve(); }
      };
      trace.animRaf = requestAnimationFrame(step);
    });
    if (token !== trace.animToken || !trace.active) return;
    await animWait(260);
    if (token !== trace.animToken || !trace.active) return;
  }
  if (token !== trace.animToken || !trace.active) return;
  trace.strokeCursor = 0;
  trace.cover = [];
  g.classList.remove('animating');
  renderStrokeGuide(strokes);
  trace.phase = trace.watchBase === 'done' ? 'done' : 'practice';
  updateTraceButtons();
}

/* ---------- 알파벳 모양 보기 애니메이션 ---------- */
function hideShapeAnim() {
  const box = $('shapeAnim');
  if (!box) return;
  box.classList.remove('show');
  box.innerHTML = '';
  box.style.display = 'none';
}
function playShapeAnim() {
  const cfg = traceCfg();
  const item = cfg.items[trace.idx];
  if (!item || !item.shape) return;
  const basePhase = trace.phase === 'done' ? 'done' : 'practice';
  cancelTraceAnim();
  const token = ++trace.animToken;
  trace.phase = 'watch';
  trace.watchBase = basePhase;
  updateTraceButtons();
  const box = $('shapeAnim');
  const guide = $('guideText');
  const sg = $('strokeGuide');
  const hasStrokes = !!currentTraceStrokes();
  const inner = SHAPE_ART[item.shape] || '';
  if (box) {
    box.innerHTML = `<g transform="translate(52 52) scale(2.96)" stroke="#40304D" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><g class="shape-anim-art">${inner}</g></g>`;
    box.style.display = '';
    box.classList.add('show');
  }
  /* 도로형 획순 가이드가 있는 글자는 모양 보기 동안 잠시 숨기고,
     연상 그림 뒤에 큰 글자 윤곽이 그려지는 애니메이션을 보여 줍니다 */
  if (hasStrokes && sg) sg.style.display = 'none';
  if (guide) {
    if (hasStrokes) guide.style.display = '';
    guide.classList.remove('draw-letter');
    void guide.getBoundingClientRect();
    guide.classList.add('draw-letter');
  }
  setStrokeNow(`${item.ch}${krTopicParticle(item.nameKo)} ${item.shapeName} 모양이야! ${item.shapeHint}`);
  const tFade = setTimeout(() => {
    if (token !== trace.animToken || !trace.active) return;
    if (box) box.classList.remove('show');
  }, 1550);
  const tEnd = setTimeout(() => {
    if (token !== trace.animToken || !trace.active) return;
    hideShapeAnim();
    if (guide) {
      guide.classList.remove('draw-letter');
      if (hasStrokes) guide.style.display = 'none';
    }
    if (hasStrokes && sg) sg.style.display = '';
    trace.phase = trace.watchBase === 'done' ? 'done' : 'practice';
    updateTraceButtons();
  }, 2000);
  trace.animTimers.push(tFade, tEnd);
}

/* ---------- 캔버스 위 버튼 상태 ----------
   화면에 들어오면 바로 연습장에 쓸 수 있고(잠금·따라 써 보기 없음),
   어떻게 쓸까? / 모양 보기 / 다시 보기는 눌렀을 때만 애니메이션을 보여 줍니다. */
function updateTraceOverlay() {
  /* 예전에는 안내 오버레이가 캔버스를 가렸지만 지금은 쓰지 않습니다 */
  const overlay = $('traceOverlay');
  if (overlay) overlay.hidden = true;
}

function updateTraceButtons() {
  const cfg = traceCfg();
  const next = $('traceNext');
  const again = $('traceAgain');
  const prev = $('tracePrev');
  const replay = $('traceReplay');
  const how = $('traceHowBtn');
  const item = cfg.items[trace.idx];
  if (item === undefined) return;
  const hasAnim = cfg.hasShapeAnim || !!(cfg.getStrokes && cfg.getStrokes(item));
  const isLast = trace.idx >= cfg.total - 1;
  const unlocked = trace.phase === 'done' && !isLast;
  if (next) {
    next.disabled = !unlocked;
    next.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
    next.classList.toggle('locked', !unlocked);
  }
  const nextLabel = $('traceNextLabel');
  if (nextLabel) nextLabel.textContent = isLast
    ? (trace.mode === 'number' ? '마지막 숫자' : '마지막 글자')
    : cfg.nextLabel;
  if (again) again.disabled = trace.phase !== 'done';
  if (prev) prev.disabled = trace.idx <= 0;
  if (replay) replay.disabled = !hasAnim;
  if (how) {
    how.disabled = !hasAnim;
    how.hidden = !hasAnim;
    how.setAttribute('aria-label', cfg.howLabel);
  }
  const howLabel = $('traceHowLabel');
  if (howLabel) howLabel.textContent = cfg.howLabel;
  const clearBtn = $('traceClear');
  if (clearBtn) clearBtn.disabled = false;
  const hint = $('traceLockHint');
  if (hint) {
    hint.classList.remove('warn');
    hint.classList.toggle('ready', trace.phase === 'done');
    if (trace.phase === 'done') {
      hint.textContent = isLast
        ? '마지막 글자를 다 썼어! 참 잘했어!'
        : (trace.mode === 'number' ? '이제 다음 숫자로 가도 좋아!' : '이제 다음 글자로 가도 좋아!');
    } else {
      hint.textContent = trace.mode === 'number'
        ? '숫자 점선을 따라 써 보면 다음으로 가요!'
        : '글자 점선을 따라 써 보면 다음으로 가요!';
    }
  }
}

function renderTraceItem(opts) {
  const cfg = traceCfg();
  const item = cfg.items[trace.idx];
  if (item === undefined) return;
  cancelTraceAnim();
  hideShapeAnim();
  $('traceBadge').textContent = cfg.badge;
  updateKoreanTabs();
  $('traceTitle').textContent = cfg.title(item);
  $('tracePrevLabel').textContent = cfg.prevLabel;
  const progText = `${trace.idx + 1} / ${cfg.total}`;
  $('traceProgressText').textContent = progText;
  const bar = $('traceProgressBar');
  bar.setAttribute('aria-valuemax', String(cfg.total));
  bar.setAttribute('aria-valuenow', String(trace.idx + 1));
  $('traceProgressFill').style.width = `${Math.round(((trace.idx + 1) / cfg.total) * 100)}%`;
  $('traceInfo').innerHTML = cfg.info(item);
  trace.strokes = [];
  trace.curStroke = null;
  trace.drawing = false;
  trace.totalLen = 0;
  trace.strokeCount = 0;
  trace.rewarded = false;
  trace.strokeCursor = 0;
  trace.cover = [];
  trace.samples = [];
  /* 화면에 들어오면 바로 연습할 수 있도록 처음부터 'practice' 상태입니다 */
  trace.phase = 'practice';
  const label = cfg.label(item);
  const strokes = currentTraceStrokes();
  const guide = $('guideText');
  guide.textContent = label;
  guide.setAttribute('font-size', String(cfg.guideSize(item)));
  guide.setAttribute('y', String(cfg.guideY(item)));
  guide.style.display = strokes ? 'none' : '';
  guide.classList.remove('draw-letter');
  renderStrokeGuide(strokes);
  if (!strokes) {
    if (cfg.hasShapeAnim) {
      setStrokeNow(`${item.ch}${krTopicParticle(item.nameKo)} ${item.shapeName} 모양이야! 모양 보기를 누르면 모양을 보여 줘!`);
    } else {
      setStrokeNow('점선을 따라 써 보자!');
    }
  }
  redrawCanvas();
  updateTraceOverlay();
  updateTraceButtons();
  fitCanvas();
  if (opts && opts.speak) cfg.speak(item);
}

function traceStep(delta, speakIt) {
  if (!trace.active) return;
  const cfg = traceCfg();
  const next = trace.idx + delta;
  if (next < 0 || next >= cfg.total) return;
  if (delta > 0 && trace.phase !== 'done') return;
  trace.idx = next;
  traceLastIndex[traceLastKey()] = trace.idx;
  sfx.tap();
  renderTraceItem({ speak: !!speakIt });
}

/* 사용자 선만 지우고 점선·획순 안내는 유지. 완성 뒤에도 다시 연습할 수 있게 한다 */
function resetTraceCanvas() {
  cancelTraceAnim();
  hideShapeAnim();
  trace.strokes = [];
  trace.curStroke = null;
  trace.drawing = false;
  trace.totalLen = 0;
  trace.strokeCount = 0;
  trace.rewarded = false;
  trace.cover = [];
  trace.strokeCursor = 0;
  if (trace.phase === 'done' || trace.phase === 'watch') trace.phase = 'practice';
  const strokes = currentTraceStrokes();
  renderStrokeGuide(strokes);
  if (!strokes && trace.mode === 'alphabet') {
    const item = traceCfg().items[trace.idx];
    if (item) setStrokeNow(`${item.ch}${krTopicParticle(item.nameKo)} ${item.shapeName} 모양이야! 점선을 따라 써 보자!`);
  }
  redrawCanvas();
  updateTraceOverlay();
  updateTraceButtons();
}

function fitCanvas() {
  if (!trace.active) return;
  const wrap = $('canvasArea') || $('canvasWrap');
  const canvas = $('traceCanvas');
  if (!wrap || !canvas) return;
  const r = wrap.getBoundingClientRect();
  const w = Math.max(1, Math.round(r.width));
  const h = Math.max(1, Math.round(r.height));
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  trace.w = w;
  trace.h = h;
  trace.dpr = dpr;
  const cw = Math.round(w * dpr);
  const ch = Math.round(h * dpr);
  if (canvas.width !== cw) canvas.width = cw;
  if (canvas.height !== ch) canvas.height = ch;
  if (!trace.drawing) buildTraceSamples();
  redrawCanvas();
}

function tracePoint(e) {
  const canvas = $('traceCanvas');
  const r = canvas.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  return {
    x: clamp((e.clientX - r.left) / r.width, 0, 1),
    y: clamp((e.clientY - r.top) / r.height, 0, 1)
  };
}

function drawTraceStroke(ctx, pts, w, h, lw) {
  if (!pts || !pts.length) return;
  ctx.strokeStyle = '#6A5AE0';
  ctx.fillStyle = '#6A5AE0';
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const p0 = { x: pts[0].x * w, y: pts[0].y * h };
  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(p0.x, p0.y, lw / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  if (pts.length === 2) {
    ctx.lineTo(pts[1].x * w, pts[1].y * h);
  } else {
    for (let i = 1; i < pts.length - 1; i++) {
      const p = { x: pts[i].x * w, y: pts[i].y * h };
      const n = { x: pts[i + 1].x * w, y: pts[i + 1].y * h };
      ctx.quadraticCurveTo(p.x, p.y, (p.x + n.x) / 2, (p.y + n.y) / 2);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x * w, last.y * h);
  }
  ctx.stroke();
}

function redrawCanvas() {
  const canvas = $('traceCanvas');
  if (!canvas || !trace.w || !trace.h) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = trace.dpr || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, trace.w, trace.h);
  const lw = Math.max(7, Math.min(trace.w, trace.h) * 0.052);
  trace.strokes.forEach((s) => drawTraceStroke(ctx, s, trace.w, trace.h, lw));
}

function strokeNormLength(pts) {
  if (!pts || pts.length < 2) return 0;
  const m = Math.min(trace.w, trace.h) || 1;
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    const dx = (pts[i].x - pts[i - 1].x) * trace.w;
    const dy = (pts[i].y - pts[i - 1].y) * trace.h;
    len += Math.hypot(dx, dy) / m;
  }
  return len;
}

function onTraceDown(e) {
  if (!trace.active || rewardOpen) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (trace.drawing) return;
  /* 획 애니메이션 재생 중(phase === 'watch')에는 쓰기 입력을 시작하지 않습니다 */
  if (trace.phase === 'watch') { e.preventDefault(); return; }
  const hintEl = $('traceLockHint');
  if (hintEl) hintEl.classList.remove('warn');
  e.preventDefault();
  const p = tracePoint(e);
  if (!p) return;
  const canvas = $('traceCanvas');
  try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  trace.drawing = true;
  trace.pointerId = e.pointerId;
  trace.curStroke = [p];
  trace.strokes.push(trace.curStroke);
  redrawCanvas();
}

function onTraceMove(e) {
  if (!trace.drawing || !trace.curStroke) return;
  if (trace.pointerId !== null && e.pointerId !== trace.pointerId) return;
  e.preventDefault();
  const p = tracePoint(e);
  if (!p) return;
  const s = trace.curStroke;
  const last = s[s.length - 1];
  if (Math.hypot(p.x - last.x, p.y - last.y) < 0.002) return;
  s.push(p);
  redrawCanvas();
}

function onTraceUp(e) {
  if (!trace.drawing) return;
  if (trace.pointerId !== null && e.pointerId !== undefined && e.pointerId !== trace.pointerId) return;
  trace.drawing = false;
  trace.pointerId = null;
  const s = trace.curStroke;
  trace.curStroke = null;
  if (!s) return;
  const len = strokeNormLength(s);
  if (len < 0.03) {
    const i = trace.strokes.indexOf(s);
    if (i >= 0) trace.strokes.splice(i, 1);
    redrawCanvas();
    return;
  }
  /* 획별 시작점·종료점·진행 방향 검증: 역방향·낙서는 획으로 인정하지 않습니다 */
  const verdict = analyzeTraceStroke(s);
  trace.lastVerdict = verdict;
  if (!verdict.ok) {
    const i = trace.strokes.indexOf(s);
    if (i >= 0) trace.strokes.splice(i, 1);
    redrawCanvas();
    sfx.try();
    setTraceWarn(TRACE_WRONG_MSG);
    return;
  }
  trace.strokeCount += 1;
  trace.totalLen += len;
  refreshTraceProgress();
  updateTraceButtons();
  redrawCanvas();
}

/* 획 판정 안내를 부드럽게 보여 줍니다 (다음에 바르게 쓰면 사라짐) */
function setTraceWarn(text) {
  const hint = $('traceLockHint');
  if (hint) {
    hint.textContent = text;
    hint.classList.remove('ready');
    hint.classList.add('warn');
  }
  const live = $('srLive');
  if (live) live.textContent = text;
}

function completeTrace() {
  if (!trace.active || trace.rewarded) return;
  trace.rewarded = true;
  trace.phase = 'done';
  cancelTraceAnim();
  const cfg = traceCfg();
  const item = cfg.items[trace.idx];
  const strokes = currentTraceStrokes();
  if (strokes) renderStrokeGuide(strokes);
  else if (cfg.hasShapeAnim) setStrokeNow(`${item.ch}${krTopicParticle(item.nameKo)} ${item.shapeName} 모양을 멋지게 썼어!`);
  updateTraceOverlay();
  updateTraceButtons();
  const g = grantReward(cfg.sticker);
  sfx.win();
  sfx.star();
  cfg.speak(item);
  const myMode = trace.mode;
  const myIdx = trace.idx;
  later(() => {
    if (!trace.active || myMode !== trace.mode || myIdx !== trace.idx || trace.phase !== 'done') return;
    const c = traceCfg();
    const last = trace.idx >= c.total - 1;
    const buttons = [];
    if (!last) {
      buttons.push({ label: c.nextLabel, cls: 'primary', span: true, fn: () => { if (trace.active && trace.phase === 'done') traceStep(1, true); } });
    }
    buttons.push({ label: '한 번 더', cls: last ? 'primary' : 'secondary', span: last, fn: () => { if (trace.active) { trace.phase = 'practice'; resetTraceCanvas(); } } });
    buttons.push({ label: '다른 놀이', cls: 'secondary', span: !last, fn: () => go(c.otherRoute) });
    buttons.push({ label: '홈으로', cls: 'secondary', span: !last, fn: () => go('home') });
    showReward({
      char: c.char,
      title: `참 잘했어! ${c.rewardTitle(item)}`,
      sub: g.sub,
      stickerId: c.sticker,
      newSticker: g.isNew,
      buttons: buttons
    });
  }, 520);
}

function traceReplay() {
  if (!trace.active) return;
  const cfg = traceCfg();
  const item = cfg.items[trace.idx];
  if (item === undefined) return;
  const hasAnim = cfg.hasShapeAnim || !!(cfg.getStrokes && cfg.getStrokes(item));
  if (!hasAnim) return;
  sfx.tap();
  playTraceAnim();
}

function traceHowPressed() {
  if (!trace.active) return;
  const cfg = traceCfg();
  const item = cfg.items[trace.idx];
  if (item === undefined) return;
  const hasAnim = cfg.hasShapeAnim || !!(cfg.getStrokes && cfg.getStrokes(item));
  if (!hasAnim) return;
  sfx.tap();
  playTraceAnim();
}

function traceFollowPressed() { /* 예전 '따라 써 보기' 버튼은 없어졌습니다 (처음부터 바로 연습) */ }

function traceListen() {
  if (!trace.active) return;
  const cfg = traceCfg();
  const item = cfg.items[trace.idx];
  sfx.tap();
  cfg.speak(item);
}

/* ============================================================
   9. 그림 보고 자음·모음 고르기 (빈칸 채우기)
   ============================================================ */
/* 가로·세로 모음 판별: ㅏㅐㅑㅒㅓㅔㅕㅖㅣ 는 자음 오른쪽, 나머지(ㅗㅛㅜㅠㅡ 등)는 자음 아래쪽 */
const VERTICAL_JUNG_IDX = [0, 1, 2, 3, 4, 5, 6, 7, 20];
function isVerticalVowel(jung) {
  const idx = HANGUL_JUNG.indexOf(jung);
  return idx >= 0 && VERTICAL_JUNG_IDX.indexOf(idx) >= 0;
}

const quiz = { mode: 'consonant', questions: [], idx: 0, answered: false, tries: 0, completed: false };

function isQuizRoute() { return routeNow === 'korean-consonant' || routeNow === 'korean-vowel' || routeNow === 'korean-quiz'; }

function buildQuizQuestions(mode) {
  const count = 4;
  if (mode === 'vowel') {
    return shuffle(VOWEL_QUIZ_POOL).slice(0, count).map((p) => {
      const chars = Array.from(p.word);
      const sylChar = chars[p.syllable];
      const d = decomposeSyllable(sylChar);
      const answer = d.jung;
      const opts = [answer].concat(VOWEL_DISTRACTORS[answer] || []).slice(0, 3);
      return {
        kind: 'vowel', word: p.word, art: PICTURE_WORDS[p.word], syllable: p.syllable,
        syllableChar: sylChar, cho: d.cho, jung: d.jung, jong: d.jong,
        vertical: isVerticalVowel(d.jung), answer: answer, options: shuffle(opts)
      };
    });
  }
  return shuffle(CONSONANT_QUIZ_WORDS).slice(0, count).map((w) => {
    const chars = Array.from(w);
    const d = decomposeSyllable(chars[0]);
    const answer = d.cho;
    const opts = [answer].concat(CONSONANT_DISTRACTORS[answer] || []).slice(0, 3);
    return {
      kind: 'consonant', word: w, art: PICTURE_WORDS[w], syllable: 0,
      syllableChar: chars[0], firstVowel: d.jung, jung: d.jung, jong: d.jong,
      vertical: isVerticalVowel(d.jung), answer: answer, options: shuffle(opts)
    };
  });
}

function enterQuiz(mode) {
  quiz.mode = mode === 'vowel' ? 'vowel' : 'consonant';
  startQuiz();
}

function startQuiz() {
  quiz.questions = buildQuizQuestions(quiz.mode);
  quiz.idx = 0;
  quiz.answered = false;
  quiz.tries = 0;
  quiz.completed = false;
  renderQuizQuestion();
}

/* 실제 한글 음절 구조대로 표시:
   · 세로 모음(ㅏㅑㅓㅕㅣ): 초성(빈칸) 왼쪽 + 중성 오른쪽 (좌우 결합)
   · 가로 모음(ㅗㅛㅜㅠㅡ): 초성(빈칸) 위 + 중성 아래 (상하 결합)
   · 받침이 있으면 아래에 종성까지 표시 */
function renderQuizWord(q, solved) {
  const chars = Array.from(q.word);
  const wrap = $('quizWord');
  if (!wrap) return;
  const vertical = !!q.vertical;
  const pieces = chars.map((ch, i) => {
    if (i !== q.syllable) {
      return `<span class="syl-unit plain" data-syl="${i}"><span class="syl-glyph">${escapeHTML(ch)}</span></span>`;
    }
    if (solved) {
      return `<span class="syl-unit solved" data-syl="${i}"><span class="syl-glyph">${escapeHTML(ch)}</span></span>`;
    }
    const d = decomposeSyllable(ch);
    if (!d) return `<span class="syl-unit plain" data-syl="${i}"><span class="syl-glyph">${escapeHTML(ch)}</span></span>`;
    const orient = vertical ? 'vertical' : 'horizontal';
    const coreCls = vertical ? 'syl-core h' : 'syl-core v';
    let core;
    if (q.kind === 'consonant') {
      const blank = `<span class="jamo-blank cho-blank" role="img" aria-label="초성 빈칸">?</span>`;
      const jung = `<span class="jamo-glyph jamo-jung">${escapeHTML(d.jung)}</span>`;
      core = `<span class="${coreCls}"><span class="jamo-cell cho-cell">${blank}</span><span class="jamo-cell jung-cell">${jung}</span></span>`;
    } else {
      const cho = `<span class="jamo-glyph jamo-cho">${escapeHTML(d.cho)}</span>`;
      const blank = `<span class="jamo-blank jung-blank" role="img" aria-label="중성 빈칸">?</span>`;
      core = `<span class="${coreCls}"><span class="jamo-cell cho-cell">${cho}</span><span class="jamo-cell jung-cell">${blank}</span></span>`;
    }
    const jong = d.jong ? `<span class="jamo-jong" aria-label="종성 ${escapeHTML(d.jong)}">${escapeHTML(d.jong)}</span>` : '';
    return `<span class="syl-unit target ${vertical ? 'vert' : 'horiz'}" data-syl="${i}" data-kind="${q.kind}" data-vowel-orient="${orient}">${core}${jong}</span>`;
  });
  wrap.innerHTML = pieces.join('');
  const desc = solved ? q.word : `${q.word} (${q.kind === 'consonant' ? '첫소리 자음' : '가운데 모음'} 빈칸)`;
  wrap.setAttribute('aria-label', desc);
}

function renderQuizQuestion() {
  const q = quiz.questions[quiz.idx];
  if (!q) return;
  quiz.answered = false;
  quiz.tries = 0;
  const isC = q.kind === 'consonant';
  $('quizBadge').textContent = isC ? '한글 놀이 · 그림 보고 자음 찾기' : '한글 놀이 · 그림 보고 모음 찾기';
  $('quizProgressText').textContent = `문제 ${quiz.idx + 1} / ${quiz.questions.length}`;
  $('quizKind').textContent = isC ? '첫소리 자음 찾기' : '가운데 모음 찾기';
  $('quizPrompt').textContent = isC
    ? `그림을 보고 ${q.word}의 첫소리 자음을 골라 봐!`
    : `그림을 보고 ${q.word}의 빈칸에 들어갈 모음을 골라 봐!`;
  $('quizTip').textContent = isC
    ? '첫소리는 낱말 맨 앞에서 나는 소리야. 첫 칸의 빈자리에 들어가!'
    : (q.vertical ? '세로 모음은 자음 오른쪽에 나란히 놓여!' : '가로 모음은 자음 아래쪽에 놓여!');
  $('quizArt').innerHTML = artSVG(q.art);
  renderQuizWord(q, false);
  const optWrap = $('quizOptions');
  optWrap.innerHTML = '';
  q.options.forEach((opt) => {
    const wrap = document.createElement('div');
    wrap.className = 'option-wrap';
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'option-btn';
    b.dataset.opt = opt;
    b.textContent = opt;
    b.setAttribute('aria-label', `${opt} 고르기`);
    onFastTap(b, () => onQuizOption(opt));
    const spk = document.createElement('button');
    spk.type = 'button';
    spk.className = 'option-speak';
    spk.dataset.opt = opt;
    spk.setAttribute('aria-label', `${opt} 소리 듣기`);
    spk.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 8.5c1.5 1.6 1.5 5.4 0 7M18 6c2.8 3 2.8 9 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    const onSpeak = (ev) => {
      if (ev) { ev.stopPropagation(); if (ev.cancelable) ev.preventDefault(); }
      onQuizSpeak(opt, spk);
    };
    spk.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); });
    spk.addEventListener('pointerup', (ev) => { ev.stopPropagation(); });
    spk.addEventListener('pointercancel', (ev) => { ev.stopPropagation(); });
    onFastTap(spk, onSpeak);
    wrap.appendChild(b);
    wrap.appendChild(spk);
    optWrap.appendChild(wrap);
  });
  const fb = $('quizFeedback');
  fb.className = 'quiz-feedback';
  $('quizFeedbackText').textContent = '';
  $('quizAnswerListen').hidden = true;
  const nextBtn = $('quizNextBtn');
  nextBtn.hidden = true;
  nextBtn.textContent = quiz.idx + 1 >= quiz.questions.length ? '결과 보기 →' : '다음 문제 →';
}

function setQuizFeedback(text, kind) {
  const fb = $('quizFeedback');
  fb.className = 'quiz-feedback' + (kind ? ' ' + kind : '');
  $('quizFeedbackText').textContent = text;
  const live = $('srLive');
  if (live) live.textContent = text;
}

function quizPraise(q) {
  if (q.kind === 'consonant') {
    return `맞았어! ${q.answer} + ${q.firstVowel} = ${q.syllableChar}! ${q.word}!`;
  }
  return `맞았어! ${q.cho} + ${q.answer}${q.jong ? ' + ' + q.jong : ''} = ${q.syllableChar}! ${q.word}!`;
}

/* 보기 글자 옆 작은 스피커 버튼: 글자 이름만 단독으로 들려주고 정답 선택은 하지 않습니다 */
function onQuizSpeak(opt, btn) {
  if (!isQuizRoute() || rewardOpen || quiz.completed) return;
  sfx.tap();
  say('krOnly:' + opt);
  if (btn) {
    btn.classList.remove('playing');
    void btn.offsetWidth;
    btn.classList.add('playing');
    later(() => btn.classList.remove('playing'), 520);
  }
}

function onQuizOption(value) {
  if (quiz.answered || quiz.completed || rewardOpen) return;
  const q = quiz.questions[quiz.idx];
  if (!q) return;
  const buttons = Array.from($('quizOptions').querySelectorAll('.option-btn'));
  const btn = buttons.find((b) => b.dataset.opt === value);
  if (!btn) return;
  if (value === q.answer) {
    quiz.answered = true;
    buttons.forEach((b) => {
      if (b.dataset.opt === q.answer) b.classList.add('correct');
      else b.classList.add('dim');
      b.disabled = true;
    });
    renderQuizWord(q, true);
    const praise = quizPraise(q);
    setQuizFeedback(praise, 'good');
    const listenBtn = $('quizAnswerListen');
    listenBtn.hidden = false;
    listenBtn.textContent = `${q.word} 듣기`;
    $('quizNextBtn').hidden = false;
    sfx.correct();
    say('quizPraise:' + q.kind + ':' + q.word);
  } else {
    quiz.tries += 1;
    btn.classList.remove('wrong');
    void btn.offsetWidth;
    btn.classList.add('wrong');
    later(() => btn.classList.remove('wrong'), 420);
    sfx.try();
    let hint;
    if (quiz.tries >= 2) {
      hint = q.kind === 'consonant'
        ? `힌트: '${q.word}'${krTopicParticle(q.word)} '${q.answer}' 소리로 시작해! 다시 골라 보자!`
        : `힌트: '${q.syllableChar}'${krTopicParticle(q.syllableChar)} ${q.cho} + ${q.answer}${q.jong ? ' + ' + q.jong : ''}로 만들어져! 다시 골라 보자!`;
    } else {
      hint = q.kind === 'consonant'
        ? `괜찮아! '${q.word}'${krObjectParticle(q.word)} 소리 내어 읽어 보고 다시 골라 보자!`
        : `괜찮아! 빈칸에 들어갈 모음을 다시 생각해 보자!`;
    }
    setQuizFeedback(hint, 'oops');
  }
}

function nextQuiz() {
  if (quiz.completed) return;
  if (!quiz.answered) return;
  if (quiz.idx + 1 >= quiz.questions.length) {
    completeQuiz();
    return;
  }
  quiz.idx += 1;
  sfx.tap();
  renderQuizQuestion();
}

function completeQuiz() {
  if (quiz.completed) return;
  quiz.completed = true;
  const g = grantReward('apple');
  sfx.win();
  sfx.star();
  const t = quiz.mode === 'vowel' ? '모음을 모두 찾았어!' : '자음을 모두 찾았어!';
  say('quizComplete:' + quiz.mode);
  const myMode = quiz.mode;
  later(() => {
    if (!isQuizRoute()) return;
    showReward({
      char: 'pinky',
      title: t,
      sub: g.sub,
      stickerId: 'apple',
      newSticker: g.isNew,
      buttons: [
        { label: '한 번 더', cls: 'primary', span: true, fn: () => { if (isQuizRoute()) { quiz.mode = myMode; startQuiz(); } } },
        { label: '다른 놀이', cls: 'secondary', fn: () => go('korean') },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 480);
}

function quizListen() {
  const q = quiz.questions[quiz.idx];
  if (!q) return;
  sfx.tap();
  say([{ clip: 'word:' + q.word }, { clip: 'quizPrompt:' + q.kind }]);
}
function quizAnswerListen() {
  const q = quiz.questions[quiz.idx];
  if (!q) return;
  sfx.tap();
  say('word:' + q.word);
}

/* ============================================================
   10. 자동차 놀이 — 세로형 2차선 수집 게임
   ============================================================ */
function carUpSVG() {
  return `<svg class="car-up-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
  <g stroke="#40304D" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
    <rect x="10" y="35" width="11" height="20" rx="4" fill="#40304D"/>
    <rect x="79" y="35" width="11" height="20" rx="4" fill="#40304D"/>
    <rect x="10" y="68" width="11" height="20" rx="4" fill="#40304D"/>
    <rect x="79" y="68" width="11" height="20" rx="4" fill="#40304D"/>
    <path d="M22 32 C22 18 34 10 50 10 C66 10 78 18 78 32 L78 74 C78 86 66 92 50 92 C34 92 22 86 22 74 Z" fill="#FF6F7D"/>
    <path d="M30 36 C30 26 38 20 50 20 C62 20 70 26 70 36 L70 44 L30 44 Z" fill="#BFE8FF"/>
    <path d="M32 62 L68 62 L68 68 C68 76 60 80 50 80 C40 80 32 76 32 68 Z" fill="#FFC2CC"/>
    <path d="M50 20 L50 44" stroke-width="2.4"/>
    <circle cx="31" cy="13" r="3.4" fill="#FFE066" stroke-width="2"/>
    <circle cx="69" cy="13" r="3.4" fill="#FFE066" stroke-width="2"/>
    <rect x="27" y="86" width="10" height="5" rx="2.5" fill="#FF5A6E" stroke-width="2"/>
    <rect x="63" y="86" width="10" height="5" rx="2.5" fill="#FF5A6E" stroke-width="2"/>
  </g>
</svg>`;
}

const CAR_SET_SIZE = 3;
let carLastTarget = 1;
const car = {
  active: false, sessionStart: 1, targets: [], roundIdx: 0,
  round: null, carLane: null, busy: false, epoch: 0,
  sideBag: [], lastSide: null, itemCounter: 0, completed: false, sessionDone: false
};
function nextCarNum(n) { return n >= 30 ? 1 : n + 1; }

function enterCar() {
  car.active = true;
  car.epoch += 1;
  car.itemCounter = 0;
  car.round = null;
  car.completed = false;
  car.sessionDone = false;
  car.busy = false;
  showCarPreview();
}
function leaveCar() {
  car.active = false;
  car.round = null;
  car.busy = false;
  car.epoch += 1;
  hideCarStart();
  hideCarNext();
}
function showCarStart() {
  const el = $('carStart');
  if (el) el.hidden = false;
}
function hideCarStart() {
  const el = $('carStart');
  if (el) el.hidden = true;
}
function showCarNext() {
  const btn = $('carNextBtn');
  if (!btn) return;
  btn.hidden = false;
  btn.textContent = car.roundIdx + 1 < car.targets.length ? '다음 문제 →' : '결과 보기 →';
}
function hideCarNext() {
  const btn = $('carNextBtn');
  if (btn) btn.hidden = true;
}
/* 물건 이름 + "한 개를 찾아보자!" 를 이어서 재생 (예: "공" → "한 개를 찾아보자!") */
function speakCarGoal(item, target) {
  return say([{ clip: 'carItem:' + item.art }, { clip: 'carGoal:' + target }]);
}
/* 놀이 시작 전 화면: 목표 문장과 숫자를 먼저 보여 주고 '놀이 시작' 탭을 기다립니다.
   목표 안내 음성은 아이가 탭한 그 순간에 재생되어야 iOS 에서도 소리가 나옵니다. */
function showCarPreview() {
  const target = clamp(Math.round(Number(carLastTarget) || 1), 1, 30);
  const item = CAR_ITEMS[0];
  $('carTargetNum').textContent = String(target);
  $('carTargetArt').innerHTML = artSVG(item.art);
  $('carGoalText').textContent = `${item.name} ${target}개를 찾아보자!`;
  $('carProgressText').textContent = `문제 1 / ${CAR_SET_SIZE}`;
  [0, 1].forEach((lane) => {
    const itemsEl = $(lane === 0 ? 'carLaneItems0' : 'carLaneItems1');
    if (itemsEl) { itemsEl.innerHTML = ''; itemsEl.dataset.count = '0'; }
    const laneEl = $(lane === 0 ? 'carLane0' : 'carLane1');
    if (laneEl) { laneEl.classList.remove('wrong', 'right'); laneEl.dataset.count = '0'; }
  });
  const road = $('carRoad');
  if (road) road.dataset.carLane = 'center';
  setCarHint('놀이 시작을 누르면 목표를 알려 줄게!', '');
  document.querySelectorAll('#carPicker .num-chip').forEach((b) => {
    const on = Number(b.dataset.num) === target;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const startGoal = $('carStartGoal');
  if (startGoal) startGoal.textContent = `${item.name} ${target}개를 찾아보자!`;
  hideCarNext();
  showCarStart();
}
function startCarSession(start) {
  if (!car.active) return;
  const s = clamp(Math.round(Number(start) || 1), 1, 30);
  car.sessionStart = s;
  carLastTarget = s;
  car.targets = [s, nextCarNum(s), nextCarNum(nextCarNum(s))].slice(0, CAR_SET_SIZE);
  car.roundIdx = 0;
  car.completed = false;
  car.sessionDone = false;
  car.sideBag = [];
  startCarRound();
}
function pickWrongCount(target) {
  const opts = [];
  for (let d = 1; d <= 3; d++) {
    if (target + d <= 30) opts.push(target + d);
    if (target - d >= 1) opts.push(target - d);
  }
  if (!opts.length) return target === 1 ? 2 : target - 1;
  return opts[Math.floor(Math.random() * opts.length)];
}
function nextCarSide() {
  if (!car.sideBag.length) car.sideBag = Math.random() < 0.5 ? [0, 1] : [1, 0];
  let s = car.sideBag.shift();
  if (s === car.lastSide) {
    if (car.sideBag.length) { const other = car.sideBag.shift(); car.sideBag.push(s); s = other; }
    else s = 1 - s;
  }
  car.lastSide = s;
  return s;
}
function setCarHint(text, kind) {
  const el = $('carHint');
  if (!el) return;
  el.textContent = text;
  el.className = 'car-hint' + (kind ? ' ' + kind : '');
  if (kind) bumpEl(el);
  const live = $('srLive');
  if (live) live.textContent = text;
}
function startCarRound() {
  if (!car.active) return;
  const target = car.targets[car.roundIdx];
  if (target == null) return;
  carLastTarget = target;
  const item = CAR_ITEMS[car.itemCounter % CAR_ITEMS.length];
  car.itemCounter += 1;
  const wrong = pickWrongCount(target);
  const side = nextCarSide();
  car.target = target;
  car.round = {
    target: target, item: item, correctSide: side,
    lanes: side === 0 ? [{ count: target }, { count: wrong }] : [{ count: wrong }, { count: target }]
  };
  car.carLane = null;
  car.busy = false;
  car.completed = false;
  $('carTargetNum').textContent = String(target);
  $('carTargetArt').innerHTML = artSVG(item.art);
  $('carGoalText').textContent = `${item.name} ${target}개를 찾아보자!`;
  $('carProgressText').textContent = `문제 ${car.roundIdx + 1} / ${car.targets.length}`;
  setCarHint('목표를 잘 듣고, 왼쪽·오른쪽 버튼으로 알맞은 차선을 골라 보자!', '');
  const road = $('carRoad');
  if (road) road.dataset.carLane = 'center';
  [0, 1].forEach((lane) => {
    const itemsEl = $(lane === 0 ? 'carLaneItems0' : 'carLaneItems1');
    const count = car.round.lanes[lane].count;
    itemsEl.innerHTML = '';
    itemsEl.style.gridTemplateColumns = '';
    itemsEl.style.gridAutoRows = '';
    itemsEl.dataset.count = String(count);
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span');
      sp.className = 'lane-item';
      sp.innerHTML = artSVG(item.art);
      itemsEl.appendChild(sp);
    }
    const laneEl = $(lane === 0 ? 'carLane0' : 'carLane1');
    if (laneEl) {
      laneEl.classList.remove('wrong', 'right');
      laneEl.setAttribute('aria-label', `${lane === 0 ? '왼쪽' : '오른쪽'} 차선, ${item.name} ${count}개`);
      laneEl.dataset.count = String(count);
    }
  });
  document.querySelectorAll('#carPicker .num-chip').forEach((b) => {
    const on = Number(b.dataset.num) === target;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  requestAnimationFrame(() => layoutCarLaneItems());
  hideCarStart();
  hideCarNext();
  /* 새 단계가 시작될 때 목표 안내를 먼저 1번 재생합니다.
     ("놀이 시작"·"다음 문제"·숫자 고르기 탭 핸들러 안에서 호출되어 iOS 에서도 바로 재생) */
  speakCarGoal(item, target);
}
function layoutCarLaneItems() {
  if (!car.round) return;
  [0, 1].forEach((lane) => {
    const box = $(lane === 0 ? 'carLaneItems0' : 'carLaneItems1');
    if (!box) return;
    const count = car.round.lanes[lane].count;
    const r = box.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) return;
    let best = { size: 0, cols: 1 };
    for (let cols = 1; cols <= Math.min(count, 6); cols++) {
      const rows = Math.ceil(count / cols);
      const size = Math.min(r.width / cols, r.height / rows);
      if (size > best.size) best = { size: size, cols: cols };
    }
    const cap = count <= 2 ? 88 : (count <= 6 ? 64 : 52);
    const gap = count > 12 ? 2 : 4;
    const sz = Math.max(12, Math.min(Math.floor(best.size) - gap, cap));
    box.style.gridTemplateColumns = `repeat(${best.cols}, ${sz}px)`;
    box.style.gridAutoRows = `${sz}px`;
    box.style.setProperty('--lane-item', `${sz}px`);
    box.style.gap = `${gap}px`;
  });
}
function chooseCarLane(side) {
  if (routeNow !== 'number-car' || !car.active || rewardOpen || car.busy || car.completed) return;
  if (!car.round) return;
  if (side !== 0 && side !== 1) return;
  sfx.tap();
  car.busy = true;
  const moved = car.carLane !== side;
  car.carLane = side;
  const road = $('carRoad');
  if (road) road.dataset.carLane = side === 0 ? 'left' : 'right';
  /* 음성은 사용자 탭 이벤트 안에서 바로 재생합니다 (iOS 자동 재생 제한 대비).
     목표 개수에 맞는 차선을 골랐을 때만 완료 음성("한 개를 찾았어!")을 재생하고,
     오답일 때는 완료 음성 없이 짧은 안내("다시 찾아볼까?")만 재생합니다. */
  const lane = car.round.lanes[side];
  const target = car.round.target;
  if (lane.count === target) say('carFound:' + target);
  else say('retry');
  const myEpoch = car.epoch;
  later(() => {
    if (myEpoch !== car.epoch || !car.active || routeNow !== 'number-car' || !car.round) return;
    judgeCarLane(side);
  }, moved ? 520 : 150);
}
function judgeCarLane(side) {
  if (!car.round) return;
  const lane = car.round.lanes[side];
  const target = car.round.target;
  const item = car.round.item;
  const laneEl = $(side === 0 ? 'carLane0' : 'carLane1');
  if (lane.count === target) {
    car.completed = true;
    car.busy = true;
    if (laneEl) laneEl.classList.add('right');
    const msg = `${item.name} ${target}개를 찾았어!`;
    setCarHint(msg, 'good');
    sfx.correct();
    /* 다음 문제는 아이가 '다음 문제'를 눌러 시작합니다 —
       그 탭 핸들러 안에서 새 목표 안내가 바로 재생되게 하기 위해서입니다 */
    showCarNext();
  } else {
    if (laneEl) {
      laneEl.classList.remove('wrong');
      void laneEl.offsetWidth;
      laneEl.classList.add('wrong');
      later(() => laneEl.classList.remove('wrong'), 500);
    }
    sfx.try();
    const hint = `여기는 ${item.name} ${lane.count}개야. ${target}개 있는 차선을 다시 골라 봐!`;
    setCarHint(hint, 'oops');
    car.busy = false;
  }
}
function carNextPressed() {
  if (!car.active || routeNow !== 'number-car' || rewardOpen) return;
  if (!car.round || !car.completed) return;
  sfx.tap();
  hideCarNext();
  car.roundIdx += 1;
  if (car.roundIdx < car.targets.length) {
    startCarRound();
  } else {
    completeCarSession();
  }
}
function completeCarSession() {
  if (car.sessionDone) return;
  car.sessionDone = true;
  car.completed = true;
  car.busy = true;
  car.round = null;
  hideCarNext();
  const g = grantReward('dino');
  sfx.win();
  sfx.star();
  say('carComplete');
  const myEpoch = car.epoch;
  later(() => {
    if (myEpoch !== car.epoch || !car.active || routeNow !== 'number-car') return;
    const lastTarget = car.targets[car.targets.length - 1];
    showReward({
      char: 'dino',
      title: '목표 숫자를 모두 찾았어!',
      sub: g.sub,
      stickerId: 'dino',
      newSticker: g.isNew,
      buttons: [
        { label: '한 번 더', cls: 'primary', span: true, fn: () => { if (car.active) startCarSession(car.sessionStart); } },
        { label: '다음 세트', cls: 'secondary', fn: () => { if (car.active) startCarSession(nextCarNum(lastTarget)); } },
        { label: '다른 놀이', cls: 'secondary', fn: () => go('numbers') },
        { label: '홈으로', cls: 'secondary', span: true, fn: () => go('home') }
      ]
    });
  }, 700);
}
function onCarKeyDown(e) {
  if (routeNow !== 'number-car' || !car.active || rewardOpen) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    if (e.repeat) return;
    chooseCarLane(e.key === 'ArrowLeft' ? 0 : 1);
  }
}
function buildCarPicker() {
  const picker = $('carPicker');
  if (!picker) return;
  picker.innerHTML = '';
  for (let n = 1; n <= 30; n++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'num-chip';
    b.dataset.num = String(n);
    b.textContent = String(n);
    b.setAttribute('aria-label', `목표 숫자 ${n}`);
    b.setAttribute('aria-pressed', 'false');
    onFastTap(b, () => {
      if (routeNow !== 'number-car' || !car.active || rewardOpen) return;
      sfx.tap();
      startCarSession(n);
    });
    picker.appendChild(b);
  }
}

/* ============================================================
   11. 그림 단어 먼저 보기 (학습 화면 — 점수·문제 없음)
   ============================================================ */
const learn = { idx: 0, cat: 'all' };
function learnItems() {
  if (learn.cat === 'all') return WORD_POOL;
  const c = WORD_CATS.find((x) => x.id === learn.cat);
  if (!c) return WORD_POOL;
  return WORD_POOL.filter((w) => c.words.indexOf(w.word) >= 0);
}
function enterLearn() {
  learn.idx = 0;
  renderLearn();
}
function renderLearn() {
  const list = learnItems();
  if (learn.idx >= list.length) learn.idx = 0;
  const item = list[learn.idx];
  if (!item) return;
  $('learnArt').innerHTML = artSVG(item.art);
  $('learnWord').textContent = item.word;
  $('learnProgress').textContent = `${learn.idx + 1} / ${list.length}`;
  $('learnPrev').disabled = learn.idx <= 0;
  $('learnNext').disabled = learn.idx >= list.length - 1;
  const card = $('learnCard');
  if (card) card.setAttribute('aria-label', `${item.word} 그림`);
  document.querySelectorAll('#learnCats .learn-cat').forEach((b) => {
    const on = b.dataset.cat === learn.cat;
    b.classList.toggle('selected', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
function learnStep(delta) {
  if (routeNow !== 'words-learn') return;
  const list = learnItems();
  const next = learn.idx + delta;
  if (next < 0 || next >= list.length) return;
  learn.idx = next;
  sfx.tap();
  renderLearn();
}
function setLearnCat(cat) {
  if (routeNow !== 'words-learn') return;
  if (cat !== 'all' && !WORD_CATS.some((c) => c.id === cat)) return;
  if (learn.cat === cat) return;
  learn.cat = cat;
  learn.idx = 0;
  sfx.tap();
  renderLearn();
}
function learnListen() {
  if (routeNow !== 'words-learn') return;
  const item = learnItems()[learn.idx];
  if (!item) return;
  sfx.tap();
  say('word:' + item.word);
}

/* ============================================================
   12. 그림 잇기 놀이 — 왼쪽 그림 카드와 오른쪽 단어 카드를 선으로 이어요
   ------------------------------------------------------------
   · 선 긋기: 그림에서 맞는 단어까지 드래그(터치·스타일러스·마우스)
   · 탭 두 번: 그림 한 번 탭 → 단어 한 번 탭
   · 정답은 색깔 있는 완성 선을 남기고, 오답은 힌트 후 그 선만 지웁니다.
   ============================================================ */
const LINK_LINE_COLORS = ['#F06A9B', '#3BA7D9', '#3FAE6E', '#F0A030', '#8A6BE0', '#E0684C'];
const match = {
  pairs: [], selectedPic: null, matched: 0, completed: false, problemNo: 0,
  links: [], dragging: null, suppressClick: false, epoch: 0
};

function enterMatch() {
  match.pairs = [];
  dealMatch(true);
}

function dealMatch(newProblem) {
  if (newProblem || match.pairs.length !== 4) {
    match.pairs = shuffle(WORD_POOL).slice(0, 4);
    match.problemNo += 1;
  }
  match.selectedPic = null;
  match.matched = 0;
  match.completed = false;
  match.links = [];
  match.dragging = null;
  match.epoch += 1;
  $('linkProgress').textContent = `0 / ${match.pairs.length}`;
  setLinkHint('그림에서 맞는 단어까지 선을 이어 보자! 그림을 누르고 단어를 눌러도 돼!');
  const picsEl = $('linkPics');
  const wordsEl = $('linkWords');
  picsEl.innerHTML = '';
  wordsEl.innerHTML = '';
  shuffle(match.pairs.map((_, i) => i)).forEach((idx) => {
    const p = match.pairs[idx];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'link-card link-pic';
    b.dataset.pic = String(idx);
    b.setAttribute('aria-label', `${p.word} 그림`);
    b.innerHTML = artSVG(p.art);
    b.addEventListener('click', () => onLinkPicTap(idx, b));
    picsEl.appendChild(b);
  });
  shuffle(match.pairs.map((_, i) => i)).forEach((idx) => {
    const p = match.pairs[idx];
    const row = document.createElement('div');
    row.className = 'link-word-row';
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'link-card link-word';
    b.dataset.word = String(idx);
    b.textContent = p.word;
    b.setAttribute('aria-label', `${p.word} 단어`);
    b.addEventListener('click', () => onLinkWordTap(idx, b));
    const spk = document.createElement('button');
    spk.type = 'button';
    spk.className = 'link-speak';
    spk.dataset.word = String(idx);
    spk.setAttribute('aria-label', `${p.word} 소리 듣기`);
    spk.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 8.5c1.5 1.6 1.5 5.4 0 7M18 6c2.8 3 2.8 9 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    const onSpeak = (ev) => {
      if (ev) { ev.stopPropagation(); if (ev.cancelable) ev.preventDefault(); }
      onLinkSpeakTap(idx, spk);
    };
    spk.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); });
    spk.addEventListener('pointerup', (ev) => { ev.stopPropagation(); });
    spk.addEventListener('pointercancel', (ev) => { ev.stopPropagation(); });
    onFastTap(spk, onSpeak);
    row.appendChild(b);
    row.appendChild(spk);
    wordsEl.appendChild(row);
  });
  removeLinkTemp();
  renderLinks();
  requestAnimationFrame(() => renderLinks());
  later(() => { if (routeNow === 'words-match') renderLinks(); }, 160);
}

function setLinkHint(text) {
  const el = $('linkHint');
  if (el) el.textContent = text;
  const live = $('srLive');
  if (live) live.textContent = text;
}

/* ---------- 연결선 그리기 (보드 좌표계 = 픽셀) ---------- */
function linkAnchor(card) {
  const board = $('linkBoard');
  if (!board || !card) return null;
  const br = board.getBoundingClientRect();
  const r = card.getBoundingClientRect();
  if (!br.width || !r.width) return null;
  const isWord = card.classList.contains('link-word');
  return {
    x: (isWord ? r.left + 3 : r.right - 3) - br.left,
    y: r.top + r.height / 2 - br.top
  };
}

function linkCurve(a, b) {
  const dx = Math.max(26, Math.abs(b.x - a.x) * 0.45);
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${(a.x + dx).toFixed(1)} ${a.y.toFixed(1)}, ${(b.x - dx).toFixed(1)} ${b.y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

function removeLinkTemp() {
  const svg = $('linkLines');
  if (svg) svg.querySelectorAll('.link-temp').forEach((el) => el.remove());
}

function renderLinks() {
  const board = $('linkBoard');
  const svg = $('linkLines');
  if (!board || !svg) return;
  const w = Math.round(board.clientWidth);
  const h = Math.round(board.clientHeight);
  if (!w || !h) return;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const NS = 'http://www.w3.org/2000/svg';
  svg.querySelectorAll('.link-line, .link-dot').forEach((el) => el.remove());
  match.links.forEach((lk) => {
    const pc = board.querySelector(`.link-pic[data-pic="${lk.picIdx}"]`);
    const wc = board.querySelector(`.link-word[data-word="${lk.wordIdx}"]`);
    if (!pc || !wc) return;
    const a = linkAnchor(pc);
    const b = linkAnchor(wc);
    if (!a || !b) return;
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', linkCurve(a, b));
    path.setAttribute('class', 'link-line');
    path.setAttribute('stroke', lk.color);
    svg.appendChild(path);
    /* 시작점(그림 쪽): 흰 속에 선 색 테두리 링 · 끝점(단어 쪽): 선 색으로 꽉 찬 점 */
    [a, b].forEach((pt, k) => {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', pt.x.toFixed(1));
      c.setAttribute('cy', pt.y.toFixed(1));
      c.setAttribute('r', k === 0 ? '9' : '7.5');
      c.setAttribute('class', 'link-dot ' + (k === 0 ? 'link-dot-start' : 'link-dot-end'));
      c.setAttribute('fill', k === 0 ? '#FFFDF8' : lk.color);
      c.setAttribute('stroke', lk.color);
      svg.appendChild(c);
    });
  });
  const tmp = svg.querySelector('.link-temp');
  if (tmp) svg.appendChild(tmp);
}

function linkTint(hex) {
  const h = String(hex || '').replace('#', '');
  if (h.length !== 6) return '#E3F8EC';
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  const mix = (v) => Math.round(v * 0.16 + 253 * 0.84);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}
function removeLinkStartMark() {
  const svg = $('linkLines');
  if (svg) svg.querySelectorAll('.link-start-ping').forEach((el) => el.remove());
}
function drawLinkStartMark(picBtn) {
  const svg = $('linkLines');
  if (!svg || !picBtn) return;
  removeLinkStartMark();
  const a = linkAnchor(picBtn);
  if (!a) return;
  const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  c.setAttribute('cx', a.x.toFixed(1));
  c.setAttribute('cy', a.y.toFixed(1));
  c.setAttribute('r', '10');
  c.setAttribute('class', 'link-start-ping');
  svg.appendChild(c);
}

function clearLinkSelection() {
  match.selectedPic = null;
  document.querySelectorAll('#linkPics .link-pic.selected').forEach((el) => el.classList.remove('selected'));
  document.querySelectorAll('#linkWords .link-word.ready, #linkWords .link-word.drop-hover').forEach((el) => el.classList.remove('ready', 'drop-hover'));
  removeLinkStartMark();
}

/* ---------- 그림 한 번 탭 → 단어 한 번 탭 ---------- */
function onLinkPicTap(idx, btn) {
  if (routeNow !== 'words-match' || match.completed || rewardOpen) return;
  if (match.suppressClick) return;
  if (!btn || btn.classList.contains('matched')) return;
  sfx.tap();
  if (match.selectedPic === idx) {
    clearLinkSelection();
    setLinkHint('그림에서 맞는 단어까지 선을 이어 보자!');
    return;
  }
  clearLinkSelection();
  match.selectedPic = idx;
  btn.classList.add('selected');
  drawLinkStartMark(btn);
  document.querySelectorAll('#linkWords .link-word:not(.matched)').forEach((el) => el.classList.add('ready'));
  setLinkHint('이제 이 그림에 맞는 단어를 눌러 봐!');
}

function onLinkWordTap(idx, btn) {
  if (routeNow !== 'words-match' || match.completed || rewardOpen) return;
  if (!btn || btn.classList.contains('matched')) return;
  if (match.selectedPic === null) {
    sfx.tap();
    setLinkHint('그림을 먼저 고르거나, 그림에서 이 단어까지 선을 그어 보자!');
    document.querySelectorAll('#linkPics .link-pic:not(.matched)').forEach((el) => {
      el.classList.remove('shake');
      void el.offsetWidth;
      el.classList.add('shake');
      later(() => el.classList.remove('shake'), 420);
    });
    return;
  }
  tryLink(match.selectedPic, idx);
}

/* 단어 카드 옆 스피커 버튼: 단어 소리만 들려주고 선택·선 연결에는 관여하지 않습니다 */
function onLinkSpeakTap(idx, btn) {
  if (routeNow !== 'words-match' || rewardOpen) return;
  const p = match.pairs[idx];
  if (!p) return;
  sfx.tap();
  say('word:' + p.word);
  if (btn) {
    btn.classList.remove('playing');
    void btn.offsetWidth;
    btn.classList.add('playing');
    later(() => btn.classList.remove('playing'), 520);
  }
}

/* ---------- 터치·스타일러스·마우스로 그림에서 단어까지 선 긋기 ---------- */
function linkPointerPos(clientX, clientY) {
  const board = $('linkBoard');
  if (!board) return null;
  const r = board.getBoundingClientRect();
  return { x: clamp(clientX - r.left, 0, r.width), y: clamp(clientY - r.top, 0, r.height) };
}

function onLinkPointerDown(e) {
  if (routeNow !== 'words-match' || match.completed || rewardOpen) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const picBtn = e.target && e.target.closest ? e.target.closest('.link-pic') : null;
  if (!picBtn || picBtn.classList.contains('matched')) return;
  const a = linkAnchor(picBtn);
  if (!a) return;
  const start = { picIdx: Number(picBtn.dataset.pic), btn: picBtn, x: e.clientX, y: e.clientY, moved: false, pointerId: e.pointerId };
  match.dragging = start;
  drawLinkStartMark(picBtn);
  const svg = $('linkLines');
  if (svg) {
    removeLinkTemp();
    const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    tmp.setAttribute('class', 'link-temp');
    tmp.setAttribute('d', linkCurve(a, a));
    svg.appendChild(tmp);
  }
  const move = (ev) => onLinkPointerMove(ev, start);
  const up = (ev) => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    onLinkPointerUp(ev, start);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
}

function linkWordFromPoint(el) {
  if (!el || !el.closest) return null;
  const w = el.closest('.link-word');
  if (w) return w;
  const row = el.closest('.link-word-row');
  return row ? row.querySelector('.link-word') : null;
}

function onLinkPointerMove(ev, start) {
  if (!start || match.dragging !== start) return;
  if (ev.pointerId !== undefined && start.pointerId !== undefined && ev.pointerId !== start.pointerId) return;
  if (!start.moved && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 8) return;
  start.moved = true;
  if (ev.cancelable) ev.preventDefault();
  const a = linkAnchor(start.btn);
  const b = linkPointerPos(ev.clientX, ev.clientY);
  const tmp = document.querySelector('#linkLines .link-temp');
  if (a && b && tmp) tmp.setAttribute('d', linkCurve(a, b));
  /* 손가락/포인터 아래에 있는 단어 카드 강조 */
  const el = document.elementFromPoint(ev.clientX, ev.clientY);
  const wc = linkWordFromPoint(el);
  document.querySelectorAll('#linkWords .link-word.drop-hover').forEach((x) => { if (x !== wc) x.classList.remove('drop-hover'); });
  if (wc && !wc.classList.contains('matched')) wc.classList.add('drop-hover');
}

function onLinkPointerUp(ev, start) {
  if (match.dragging === start) match.dragging = null;
  removeLinkTemp();
  removeLinkStartMark();
  document.querySelectorAll('#linkWords .link-word.drop-hover').forEach((x) => x.classList.remove('drop-hover'));
  if (!start || !start.moved) return; /* 짧은 탭은 click 핸들러가 처리 */
  if (ev.type === 'pointercancel') return;
  match.suppressClick = true;
  setTimeout(() => { match.suppressClick = false; }, 150);
  const el = document.elementFromPoint(ev.clientX, ev.clientY);
  const wc = linkWordFromPoint(el);
  if (wc && !wc.classList.contains('matched')) tryLink(start.picIdx, Number(wc.dataset.word));
}

/* ---------- 판정 ---------- */
function tryLink(picIdx, wordIdx) {
  if (routeNow !== 'words-match' || match.completed || rewardOpen) return;
  const pic = match.pairs[picIdx];
  const word = match.pairs[wordIdx];
  if (!pic || !word) return;
  const picBtn = document.querySelector(`#linkPics .link-pic[data-pic="${picIdx}"]`);
  const wordBtn = document.querySelector(`#linkWords .link-word[data-word="${wordIdx}"]`);
  if (!picBtn || !wordBtn) return;
  if (picBtn.classList.contains('matched') || wordBtn.classList.contains('matched')) return;
  if (picIdx === wordIdx) {
    /* 정답: 색깔 있는 완성 선을 남기고 두 카드를 짝 완료로 표시 */
    const color = LINK_LINE_COLORS[match.links.length % LINK_LINE_COLORS.length];
    match.links.push({ picIdx: picIdx, wordIdx: wordIdx, color: color });
    picBtn.classList.remove('selected');
    picBtn.classList.add('matched');
    picBtn.disabled = true;
    wordBtn.classList.remove('ready', 'drop-hover');
    wordBtn.classList.add('matched');
    wordBtn.disabled = true;
    /* 완성된 선과 같은 색으로 그림·단어 카드를 함께 강조 */
    [picBtn, wordBtn].forEach((el) => {
      el.style.setProperty('--lk', color);
      el.style.setProperty('--lk-bg', linkTint(color));
    });
    match.selectedPic = null;
    removeLinkStartMark();
    document.querySelectorAll('#linkWords .link-word:not(.matched)').forEach((el) => el.classList.remove('ready'));
    match.matched += 1;
    $('linkProgress').textContent = `${match.matched} / ${match.pairs.length}`;
    setLinkHint(`맞았어! ${pic.word}! 잘 이었어!`);
    sfx.correct();
    renderLinks();
    say('match:' + pic.word);
    if (match.matched >= match.pairs.length) finishLink();
  } else {
    /* 오답: 부드러운 안내만 하고 이 선은 지워 바로 다시 이을 수 있게 */
    sfx.try();
    [picBtn, wordBtn].forEach((el) => {
      el.classList.remove('wrong');
      void el.offsetWidth;
      el.classList.add('wrong');
      later(() => el.classList.remove('wrong'), 460);
    });
    clearLinkSelection();
    renderLinks();
    setLinkHint('앗, 이 그림이 아니야! 다시 이어 볼까?');
    say('retry');
  }
}

function finishLink() {
  if (match.completed || match.matched < match.pairs.length) return;
  match.completed = true;
  const g = grantReward('popo');
  sfx.win();
  sfx.star();
  say('matchFinish');
  const myEpoch = match.epoch;
  later(() => {
    if (routeNow !== 'words-match' || myEpoch !== match.epoch) return;
    showReward({
      char: 'popo',
      title: '그림과 단어를 모두 이었어! 잘했어!',
      sub: g.sub,
      stickerId: 'popo',
      newSticker: g.isNew,
      buttons: [
        { label: '다시 하기', cls: 'primary', span: true, fn: () => { if (routeNow === 'words-match') dealMatch(true); } },
        { label: '다른 놀이', cls: 'secondary', fn: () => go('words') },
        { label: '뒤로', cls: 'secondary', fn: () => { try { if (window.history.length > 1) { window.history.back(); return; } } catch (e) {} go('words'); } }
      ]
    });
  }, 620);
}

/* ============================================================
   13. 그림 단어 축구 — 골대 위 음절 표시
   ============================================================ */
const soccer = { rounds: [], idx: 0, score: 0, busy: false, completed: false, epoch: 0, anims: new Set() };

function ballSVG(artId) {
  return `<svg class="ball-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <circle cx="50" cy="50" r="46" fill="#FFFDF8" stroke="#40304D" stroke-width="5"/>
    <path d="M50 4 L58 13 L50 20 L42 13 Z" fill="#40304D"/>
    <path d="M8 38 L20 34 L24 44 L13 48 Z" fill="#40304D"/>
    <path d="M92 38 L80 34 L76 44 L87 48 Z" fill="#40304D"/>
    <path d="M22 85 L26 74 L38 81 L32 92 Z" fill="#40304D"/>
    <path d="M78 85 L74 74 L62 81 L68 92 Z" fill="#40304D"/>
    <circle cx="50" cy="50" r="33" fill="#FFFFFF" stroke="#40304D" stroke-width="3.5"/>
    <g transform="translate(21 21) scale(0.58)" stroke="#40304D" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round">${ART[artId] || ''}</g>
  </svg>`;
}

function cancelSoccerAnims() {
  soccer.anims.forEach((a) => { try { a.cancel(); } catch (e) {} });
  soccer.anims.clear();
}

function enterSoccer() {
  soccer.epoch += 1;
  startSoccer();
}

function leaveSoccer() {
  soccer.epoch += 1;
  soccer.busy = true;
  cancelSoccerAnims();
  hideSoccerBanner();
  hideSoccerResult();
}

function startSoccer() {
  if (routeNow !== 'words-soccer') return;
  const pool = shuffle(WORD_POOL);
  soccer.rounds = pool.slice(0, 5).map((ans) => {
    const others = shuffle(pool.filter((x) => x.word !== ans.word)).slice(0, 2);
    return { answer: { word: ans.word, art: ans.art }, options: shuffle([ans].concat(others)) };
  });
  soccer.idx = 0;
  soccer.score = 0;
  soccer.busy = false;
  soccer.completed = false;
  renderSoccerRound();
}

function renderSoccerRound() {
  cancelSoccerAnims();
  const round = soccer.rounds[soccer.idx];
  if (!round) return;
  hideSoccerBanner();
  hideSoccerResult();
  $('soccerPrompt').textContent = `${round.answer.word}${krObjectParticle(round.answer.word)} 찾아 골을 넣어 보자!`;
  $('soccerTarget').innerHTML = `<span class="soccer-target-word">${escapeHTML(round.answer.word)}</span>` +
    `<button type="button" class="soccer-speak" id="soccerSpeak" aria-label="${escapeHTML(round.answer.word)} 소리 듣기">` +
      `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 8.5c1.5 1.6 1.5 5.4 0 7M18 6c2.8 3 2.8 9 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>` +
    `</button>`;
  $('soccerTarget').setAttribute('aria-label', `목표 낱말 ${round.answer.word}`);
  $('soccerScore').textContent = String(soccer.score);
  $('soccerLeft').textContent = String(Math.max(0, soccer.rounds.length - soccer.idx));
  const ballsEl = $('soccerBalls');
  ballsEl.innerHTML = '';
  round.options.forEach((opt, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ball-btn';
    b.dataset.index = String(i);
    b.dataset.word = opt.word;
    b.setAttribute('aria-label', `${opt.word} 그림 공`);
    b.innerHTML = ballSVG(opt.art);
    onFastTap(b, () => onBallClick(b, i));
    ballsEl.appendChild(b);
  });
  const sSpk = $('soccerSpeak');
  if (sSpk) onFastTap(sSpk, (ev) => {
    if (ev) { ev.stopPropagation(); if (ev.cancelable) ev.preventDefault(); }
    soccerTargetSpeak();
  });
}

function showSoccerBanner(text, kind) {
  const el = $('soccerBanner');
  if (!el) return;
  el.textContent = text;
  el.className = 'soccer-banner show ' + (kind || '');
  const live = $('srLive');
  if (live) live.textContent = text;
}
function hideSoccerBanner() {
  const el = $('soccerBanner');
  if (!el) return;
  el.className = 'soccer-banner';
  el.textContent = '';
}
function hideSoccerResult() {
  const el = $('soccerResult');
  if (el) el.hidden = true;
}
function showSoccerResult(round) {
  const el = $('soccerResult');
  if (!el) return;
  hideSoccerBanner();
  $('soccerResultArt').innerHTML = artSVG(round.answer.art);
  $('soccerResultWord').textContent = round.answer.word;
  $('soccerResultPraise').textContent = `골인! ${round.answer.word}! 참 잘했어!`;
  $('soccerNextBtn').textContent = soccer.idx + 1 >= soccer.rounds.length ? '결과 보기 →' : '다음 문제 →';
  el.hidden = false;
}
function soccerResultListen() {
  if (routeNow !== 'words-soccer') return;
  const round = soccer.rounds[soccer.idx];
  if (!round) return;
  sfx.tap();
  say('word:' + round.answer.word);
}
/* 골대 위 목표 단어 옆 스피커 버튼: 목표 단어 소리를 즉시 들려줍니다 */
function soccerTargetSpeak() {
  if (routeNow !== 'words-soccer' || rewardOpen || soccer.completed) return;
  const round = soccer.rounds[soccer.idx];
  if (!round) return;
  sfx.tap();
  say('word:' + round.answer.word);
  const btn = $('soccerSpeak');
  if (btn) {
    btn.classList.remove('playing');
    void btn.offsetWidth;
    btn.classList.add('playing');
    later(() => btn.classList.remove('playing'), 520);
  }
}
function soccerNext() {
  if (routeNow !== 'words-soccer' || !soccer.busy || soccer.completed) return;
  sfx.tap();
  hideSoccerResult();
  cancelSoccerAnims();
  soccer.busy = false;
  if (soccer.idx + 1 < soccer.rounds.length) {
    soccer.idx += 1;
    renderSoccerRound();
  } else {
    completeSoccer(soccer.epoch);
  }
}

function onBallClick(btn, i) {
  if (routeNow !== 'words-soccer' || soccer.busy || soccer.completed || rewardOpen) return;
  const round = soccer.rounds[soccer.idx];
  if (!round) return;
  const opt = round.options[i];
  if (!opt) return;
  const correct = opt.word === round.answer.word;
  soccer.busy = true;
  const myEpoch = soccer.epoch;
  const field = $('soccerField');
  const goal = $('soccerGoal');
  const fr = field.getBoundingClientRect();
  const br = btn.getBoundingClientRect();
  const gr = goal.getBoundingClientRect();
  if (fr.width <= 0 || br.width <= 0) { soccer.busy = false; return; }
  const dx = (gr.left + gr.width / 2) - (br.left + br.width / 2);
  const dy = (gr.top + gr.height * 0.62) - (br.top + br.height / 2);
  sfx.tap();
  /* 음성은 사용자 탭 이벤트 안에서 바로 재생합니다 (iOS 자동 재생 제한 대비) */
  if (correct) say('soccerGoal:' + round.answer.word);
  else say('soccerMiss');

  if (correct) {
    const anim = btn.animate([
      { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.62 - 26}px) scale(.82) rotate(200deg)`, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.55) rotate(420deg)` }
    ], { duration: 640, easing: 'cubic-bezier(.35,.7,.45,1)', fill: 'forwards' });
    soccer.anims.add(anim);
    later(() => {
      if (myEpoch !== soccer.epoch) return;
      btn.classList.add('gone');
      goal.classList.remove('pop');
      void goal.offsetWidth;
      goal.classList.add('pop');
      soccer.score = soccer.idx + 1;
      $('soccerScore').textContent = String(soccer.score);
      $('soccerLeft').textContent = String(Math.max(0, soccer.rounds.length - soccer.idx - 1));
      showSoccerBanner(`골인! ${round.answer.word}!`, 'good');
      sfx.correct();
      showSoccerResult(round);
    }, 560);
  } else {
    const dir = dx >= 0 ? 1 : -1;
    const endX = dx + dir * Math.max(130, gr.width * 0.62 + 70);
    const endY = dy - Math.max(12, gr.height * 0.25);
    const anim = btn.animate([
      { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
      { transform: `translate(${dx * 0.6}px, ${dy * 0.6 - 20}px) scale(.85) rotate(160deg)`, offset: 0.58 },
      { transform: `translate(${endX}px, ${endY}px) scale(.78) rotate(320deg)` }
    ], { duration: 620, easing: 'cubic-bezier(.35,.7,.5,1)', fill: 'forwards' });
    soccer.anims.add(anim);
    later(() => {
      if (myEpoch !== soccer.epoch) return;
      showSoccerBanner('앗, 골대 밖으로 빗나갔어! 다시 골라 보자!', 'oops');
      sfx.try();
    }, 520);
    later(() => {
      if (myEpoch !== soccer.epoch) return;
      const back = btn.animate([
        { transform: `translate(${endX}px, ${endY}px) scale(.78) rotate(320deg)` },
        { transform: 'translate(0, 0) scale(1) rotate(0deg)' }
      ], { duration: 420, easing: 'ease-out', fill: 'forwards' });
      soccer.anims.add(back);
      later(() => { if (myEpoch === soccer.epoch) cancelSoccerAnims(); }, 440);
    }, 1420);
    later(() => {
      if (myEpoch !== soccer.epoch) return;
      hideSoccerBanner();
      soccer.busy = false;
    }, 1900);
  }
}

function completeSoccer(myEpoch) {
  if (soccer.completed) return;
  soccer.completed = true;
  soccer.busy = true;
  const g = grantReward('ball');
  sfx.win();
  sfx.star();
  say('soccerComplete');
  later(() => {
    if (myEpoch !== soccer.epoch || routeNow !== 'words-soccer') return;
    showReward({
      char: 'popo',
      title: `모두 ${soccer.rounds.length}골을 넣었어! 정말 멋져!`,
      sub: g.sub,
      stickerId: 'ball',
      newSticker: g.isNew,
      buttons: [
        { label: '다시 하기', cls: 'primary', span: true, fn: () => { if (routeNow === 'words-soccer') startSoccer(); } },
        { label: '다른 놀이', cls: 'secondary', fn: () => go('words') },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 850);
}

/* ============================================================
   13-5. 생각·창의 미니게임 5종
   ------------------------------------------------------------
   1) 규칙(패턴) 맞추기      2) 기억력 카드 뒤집기
   3) 넘버블록스 합치기      4) 숫자 점 잇기 & 색칠하기
   5) 크기·개수 비교
   새 게임의 안내 음성은 모두 개별 단독 클립(data URL)으로 들어 있습니다.
   ============================================================ */
const MG_NATIVE = [null, '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
/* 점 잇기 세기 소리 count:1..20 (1~10은 MG_NATIVE와 같은 '하나'~'열', 11~20은 '열하나'~'스무') */
const COUNT_WORDS = [null, '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열',
  '열하나', '열둘', '열셋', '열넷', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스무'];
/* 넘버블록스 합치기 문제 후보 [a, b] — 합계 2~10 (한 판에 5문제를 골라 씀) */
const MG_ADD_PAIRS = [[1, 1], [2, 1], [2, 3], [3, 3], [4, 2], [5, 3], [4, 4], [5, 5], [7, 2], [2, 2]];
const MG_AUDIO_TEXT = {
  mgMenuIntro: '생각 창의 놀이! 어떤 미니게임을 해볼까?',
  mgPatternIntro: '다음에 올 그림이 무엇일까? 규칙을 찾아봐!',
  mgPatternPraise: '맞았어! 규칙을 잘 찾았어!',
  mgPatternHint: '다시 한번 생각해 볼까? 앞의 그림을 잘 보렴.',
  mgPatternDone: '규칙을 모두 찾았어! 정말 대단해!',
  mgMemoryIntro: '카드를 뒤집어서 같은 그림 짝을 찾아봐!',
  mgMemoryPair: '짝을 찾았어! 멋져!',
  mgMemoryHint: '기억을 잘 살펴 볼까? 다시 골라 보자!',
  mgMemoryDone: '짝을 모두 찾았어! 정말 잘했어!',
  'mgMemPair:apple': '사과 짝을 찾았어! 멋져!',
  'mgMemPair:ball': '공 짝을 찾았어! 멋져!',
  'mgMemPair:car': '자동차 짝을 찾았어! 멋져!',
  'mgMemPair:star': '별 짝을 찾았어! 멋져!',
  'mgMemPair:watermelon': '수박 짝을 찾았어! 멋져!',
  mgAddIntro: '블록을 세어서 더한 숫자를 골라 보자!',
  mgAddHint: '블록을 다시 하나씩 세어 볼까?',
  mgAddDone: '덧셈을 모두 맞췄어! 정말 잘했어!',
  mgDotIntro: '숫자 점을 하나부터 차례대로 이어 보자! 다 이으면 색칠할 수 있어!',
  mgDotStart: '1부터 8까지 차례로 점을 이어 봐!',
  mgDotHint: '하나부터 차례대로 이어 볼까?',
  mgDotOutline: '와, 그림이 완성됐어! 이제 색칠해 보자!',
  mgDotMore: '그림을 조금 더 칠해 볼까?',
  mgDotDone: '다 칠했어! 정말 멋진 그림이야!',
  mgCompareIntro: '두 그림을 잘 보고 알맞은 쪽을 골라 보자!',
  mgComparePraise: '맞았어! 잘 비교했어!',
  mgCompareHint: '두 개를 천천히 비교해 볼까?',
  mgCompareDone: '모두 비교했어! 정말 잘했어!',
  'mgCmpQ:dino': '더 큰 공룡을 찾아봐!',
  'mgCmpQ:stars': '별이 더 많은 쪽은 어디일까?',
  'mgCmpQ:train': '더 긴 기차는?',
  'mgCmpQ:ball': '더 큰 공을 찾아봐!',
  'mgCmpQ:apple': '사과가 더 많은 쪽은 어디일까?'
};
/* 알파벳 신규 4종 게임 안내·칭찬 음성 (개별 단독 클립) */
const ABC_AUDIO_TEXT = {
  abcCaseIntro: '대문자와 짝꿍인 소문자를 찾아봐!',
  abcCasePraise: '맞았어! 대문자와 소문자 짝꿍을 찾았어!',
  abcCaseHint: '다시 한번 잘 살펴볼까? 대문자와 닮은 소문자를 찾아봐!',
  abcCaseDone: '짝꿍을 모두 찾았어! 정말 잘했어!',
  abcPhonicsIntro: '그림과 낱말을 듣고, 첫 글자를 찾아봐!',
  abcPhonicsPraise: '맞았어! 첫 글자를 잘 찾았어!',
  abcPhonicsHint: '다시 한번 들어 볼까? 낱말의 첫소리를 잘 살펴봐!',
  abcPhonicsDone: '첫 글자를 모두 찾았어! 정말 잘했어!',
  abcPopIntro: '알파벳 소리를 듣고, 맞는 글자를 톡 눌러 터뜨려 봐!',
  abcPopPraise: '톡! 맞았어! 잘 찾았어!',
  abcPopHint: '다시 한번 귀 기울여 들어 볼까? 맞는 글자를 찾아봐!',
  abcPopDone: '풍선을 모두 터뜨렸어! 정말 잘했어!',
  abcTrainIntro: '기차 칸에 빠진 알파벳을 찾아서 기차를 완성해 봐!',
  abcTrainListen: '기차 칸의 알파벳 소리를 듣고, 빈칸에 들어갈 알파벳을 찾아봐!',
  abcTrainPraise: '맞았어! 기차가 완성됐어!',
  abcTrainHint: '다시 한번 생각해 볼까? 알파벳 순서를 따라가 봐!',
  abcTrainDone: '기차를 모두 완성했어! 정말 잘했어!'
};
/* 새 놀이(점 잇기 단계 · 색칠공부 · 색깔 섞기 · 비교 안내)의 안내 음성 — key: 문장 */
const EXTRA_AUDIO_TEXT = {
  'mgDotStart5': '1부터 5까지 차례로 점을 이어 봐!',
  'mgDotStart10': '1부터 10까지 차례로 점을 이어 봐!',
  'mgDotStart12': '1부터 12까지 차례로 점을 이어 봐!',
  'mgDotStart15': '1부터 15까지 차례로 점을 이어 봐!',
  'mgDotStart20': '1부터 20까지 차례로 점을 이어 봐!',
  'mgCmpQLarge': '더 큰 쪽을 찾아봐!',
  'mgCmpQMany': '더 많은 쪽은 어디일까?',
  'coloringIntro': '색칠공부! 마음에 드는 그림을 골라 신나게 색칠해 보자!',
  'coloringPick': '어떤 그림을 색칠해 볼까?',
  'coloringDone': '와! 알록달록 멋진 그림이 완성됐어!',
  'coloringMore': '조금만 더 색칠해 볼까?',
  'colorMixIntro': '물감 두 가지를 골라 섞어 보자! 어떤 색깔이 될까?',
  'colorMixAgain': '다른 색깔도 섞어 볼까?',
  'colorMixPaint': '만든 색으로 그림을 칠해 보자!',
  'cmxBase:red': '빨강!',
  'cmxBase:yellow': '노랑!',
  'cmxBase:blue': '파랑!',
  'cmxBase:green': '초록!',
  'cmxBase:white': '하양!',
  'cmxBase:black': '검정!',
  'cmxMix:red-yellow': '와, 주황이 됐어! 빨강하고 노랑을 섞었어!',
  'cmxMix:red-blue': '와, 보라가 됐어! 빨강하고 파랑을 섞었어!',
  'cmxMix:red-green': '와, 갈색이 됐어! 빨강하고 초록을 섞었어!',
  'cmxMix:red-white': '와, 분홍이 됐어! 빨강하고 하양을 섞었어!',
  'cmxMix:red-black': '와, 자주색이 됐어! 빨강하고 검정을 섞었어!',
  'cmxMix:yellow-blue': '와, 초록이 됐어! 노랑하고 파랑을 섞었어!',
  'cmxMix:yellow-green': '와, 연두가 됐어! 노랑하고 초록을 섞었어!',
  'cmxMix:yellow-white': '와, 레몬색이 됐어! 노랑하고 하양을 섞었어!',
  'cmxMix:yellow-black': '와, 카키색이 됐어! 노랑하고 검정을 섞었어!',
  'cmxMix:blue-green': '와, 청록이 됐어! 파랑하고 초록을 섞었어!',
  'cmxMix:blue-white': '와, 하늘이 됐어! 파랑하고 하양을 섞었어!',
  'cmxMix:blue-black': '와, 남색이 됐어! 파랑하고 검정을 섞었어!',
  'cmxMix:green-white': '와, 민트색이 됐어! 초록하고 하양을 섞었어!',
  'cmxMix:green-black': '와, 짙은 초록이 됐어! 초록하고 검정을 섞었어!',
  'cmxMix:white-black': '와, 회색이 됐어! 하양하고 검정을 섞었어!'
};
function defaultAbcClipText(key) {
  return Object.prototype.hasOwnProperty.call(ABC_AUDIO_TEXT, key) ? ABC_AUDIO_TEXT[key] : null;
}
function mgAddQText(a, b) {
  return MG_NATIVE[a] + ' 더하기 ' + MG_NATIVE[b] + (b === 1 ? '는' : '은') + ' 몇이 될까?';
}
function mgAddPraiseText(n) { return '맞았어! 답은 ' + MG_NATIVE[n] + '이야!'; }
function mgClipText(key) {
  if (Object.prototype.hasOwnProperty.call(MG_AUDIO_TEXT, key)) return MG_AUDIO_TEXT[key];
  if (key.indexOf('mgAddQ:') === 0) {
    const parts = key.slice('mgAddQ:'.length).split(':');
    const a = Number(parts[0]), b = Number(parts[1]);
    if (a >= 1 && a <= 10 && b >= 1 && b <= 10) return mgAddQText(a, b);
    return null;
  }
  if (key.indexOf('mgAddPraise:') === 0) {
    const n = Number(key.slice('mgAddPraise:'.length));
    if (n >= 2 && n <= 10) return mgAddPraiseText(n);
    return null;
  }
  return null;
}

const MG_ITEMS = {
  dino: { t: 'char', id: 'dino', label: '공룡' },
  pinky: { t: 'char', id: 'pinky', label: '돼지' },
  star: { t: 'art', id: 'star', label: '별' },
  apple: { t: 'art', id: 'apple', label: '사과' },
  watermelon: { t: 'art', id: 'watermelon', label: '수박' },
  ball: { t: 'art', id: 'ball', label: '공' },
  car: { t: 'art', id: 'car', label: '자동차' },
  banana: { t: 'art', id: 'banana', label: '바나나' }
};
/* 40종 낱말 풀 전체를 미니게임 그림 아이템으로 등록 (그림 id 는 낱말마다 고유) */
WORD_POOL.forEach((w) => {
  if (!MG_ITEMS[w.art]) MG_ITEMS[w.art] = { t: 'art', id: w.art, label: w.word, word: w.word };
  else if (!MG_ITEMS[w.art].word) MG_ITEMS[w.art].word = w.word;
});
function mgArtHTML(item) {
  if (!item) return '';
  return item.t === 'char' ? charSVG(item.id) : artSVG(item.id);
}
function setMgHint(id, text, kind) {
  const el = $(id);
  if (!el) return;
  el.textContent = text;
  el.className = 'mg-hint' + (kind ? ' ' + kind : '');
}
function mgShake(el) {
  if (!el) return;
  el.classList.remove('mg-shake');
  void el.offsetWidth;
  el.classList.add('mg-shake');
}

/* ---------- 1) 규칙(패턴) 맞추기 ---------- */
/* 규칙 맞추기: 매 판 40종 낱말 풀에서 무작위로 6가지를 골라 4문제를 만듭니다 */
function pickPatternRounds() {
  const pool = shuffle(WORD_POOL);
  const usedArt = [];
  const take = () => {
    for (let i = 0; i < pool.length; i++) {
      const it = pool[i];
      if (usedArt.indexOf(it.art) < 0) { usedArt.push(it.art); pool.splice(i, 1); return it; }
    }
    return WORD_POOL[0];
  };
  const choiceSet = (ansArt, seqArts) => {
    const others = shuffle(WORD_POOL.map((w) => w.art).filter((a) => a !== ansArt && seqArts.indexOf(a) < 0));
    return shuffle([ansArt, others[0], others[1]]);
  };
  const A = take(), B = take(), C = take(), D = take(), E = take(), F = take();
  return [
    { seq: [A.art, B.art, A.art], answer: B.art, choices: choiceSet(B.art, [A.art, B.art]) },
    { seq: [B.art, B.art, C.art, B.art, B.art], answer: C.art, choices: choiceSet(C.art, [B.art, C.art]) },
    { seq: [C.art, D.art, E.art, C.art, D.art], answer: E.art, choices: choiceSet(E.art, [C.art, D.art, E.art]) },
    { seq: [D.art, E.art, F.art, D.art, E.art], answer: F.art, choices: choiceSet(F.art, [D.art, E.art, F.art]) }
  ];
}
/* 예전 고정 문제 은행 자리(호환용 빈 목록). 실제 문제는 enterPattern 에서 매 판 새로 만듭니다 */
const MG_PATTERN_ROUNDS = [];
const pattern = { idx: 0, order: [], rounds: [], phase: 'idle', epoch: 0, tries: 0, solved: 0 };

function enterPattern() {
  pattern.epoch += 1;
  pattern.idx = 0;
  pattern.solved = 0;
  pattern.tries = 0;
  pattern.rounds = pickPatternRounds();
  pattern.order = shuffle(pattern.rounds.map((_, i) => i));
  renderPatternRound();
}
function leavePattern() { pattern.epoch += 1; pattern.phase = 'idle'; }
function patternRound() { const list = pattern.rounds.length ? pattern.rounds : MG_PATTERN_ROUNDS; return list[pattern.order[pattern.idx]]; }
function renderPatternRound() {
  const round = patternRound();
  pattern.phase = 'ask';
  const pTotal = (pattern.rounds && pattern.rounds.length) || MG_PATTERN_ROUNDS.length;
  $('patternProgress').textContent = `${pattern.idx + 1} / ${pTotal}`;
  $('patternPrompt').textContent = '다음에 올 그림은 무엇일까?';
  const seq = $('patternSeq');
  seq.innerHTML = round.seq.map((key, i) => {
    const it = MG_ITEMS[key];
    return `<span class="pat-tile" data-key="${key}" aria-label="${it.label}">${mgArtHTML(it)}</span>`;
  }).join('') + '<span class="pat-tile pat-q" id="patQ" aria-label="알맞은 그림">?</span>';
  const choices = shuffle(round.choices.slice());
  $('patternChoices').innerHTML = choices.map((key) => {
    const it = MG_ITEMS[key];
    return `<button type="button" class="pat-choice" data-key="${key}" aria-label="${it.label}"><span class="pat-choice-art">${mgArtHTML(it)}</span></button>`;
  }).join('');
  setMgHint('patternHint', '그림이 어떤 순서로 반복되는지 살펴보고, 다음에 올 그림을 골라 봐!', '');
}
function onPatternChoice(btn) {
  if (routeNow !== 'mg-pattern' || pattern.phase !== 'ask') return;
  const round = patternRound();
  const key = btn.dataset.key;
  sfx.tap();
  if (key === round.answer) {
    pattern.phase = 'ok';
    pattern.solved += 1;
    document.querySelectorAll('#patternChoices .pat-choice').forEach((b) => { b.disabled = true; });
    btn.classList.add('correct');
    const q = $('patQ');
    const ans = MG_ITEMS[round.answer];
    if (q) { q.classList.add('filled'); q.setAttribute('aria-label', ans.label); q.innerHTML = mgArtHTML(ans); }
    sfx.correct();
    setMgHint('patternHint', `맞았어! 다음에 올 그림은 ${ans.label}이구나!`, 'ok');
    const epoch = pattern.epoch;
    if (pattern.idx >= (((pattern.rounds && pattern.rounds.length) || MG_PATTERN_ROUNDS.length) - 1)) {
      say('mgPatternPraise');
      completePattern();
    } else {
      say('mgPatternPraise');
      later(() => {
        if (epoch !== pattern.epoch || routeNow !== 'mg-pattern') return;
        pattern.idx += 1;
        renderPatternRound();
      }, 1200);
    }
  } else {
    pattern.tries += 1;
    mgShake(btn);
    sfx.try();
    setMgHint('patternHint', '앗, 다시 한번 생각해 볼까? 앞의 그림을 잘 봐!', 'hint');
    say('mgPatternHint');
  }
}
function completePattern() {
  if (pattern.phase === 'done') return;
  pattern.phase = 'done';
  const epoch = pattern.epoch;
  say('mgPatternDone');
  sfx.win(); sfx.star();
  const g = grantReward('star');
  later(() => {
    if (epoch !== pattern.epoch || routeNow !== 'mg-pattern') return;
    showReward({
      char: 'dino',
      title: '규칙을 모두 찾았어!',
      sub: g.sub,
      stickerId: 'star',
      newSticker: g.isNew,
      buttons: [
        { label: '한 번 더', cls: 'primary', span: true, fn: () => { if (routeNow === 'mg-pattern') enterPattern(); } },
        { label: '미니게임', cls: 'secondary', fn: () => go('minigames') },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 1000);
}
function patternListen() {
  if (routeNow !== 'mg-pattern') return;
  sfx.tap();
  say('mgPatternIntro');
}

/* ---------- 2) 기억력 카드 뒤집기 ---------- */
/* 기억력 카드: 40종 낱말 그림 풀 전체 사용 */
const MG_MEM_POOL = WORD_POOL.map((w) => w.art);
const MG_MEM_COUNTS = [6, 8, 10, 12];
const MG_MEM_PAIRS = 3;
const memory = { cards: [], open: [], matched: 0, busy: false, phase: 'idle', epoch: 0, count: 6 };
function memoryPairs() { return Math.max(1, Math.floor(memory.count / 2)); }
function syncMemoryCounts() {
  document.querySelectorAll('#memoryCounts .mem-count-chip').forEach((b) => {
    const on = Number(b.dataset.count) === memory.count;
    b.classList.toggle('selected', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
function setMemoryCount(n) {
  const v = MG_MEM_COUNTS.indexOf(Number(n)) >= 0 ? Number(n) : 6;
  memory.count = v;
  syncMemoryCounts();
  if (routeNow === 'mg-memory') enterMemory();
}

function enterMemory() {
  memory.epoch += 1;
  memory.open = [];
  memory.matched = 0;
  memory.busy = false;
  memory.phase = 'play';
  const pairs = memoryPairs();
  const picks = shuffle(MG_MEM_POOL).slice(0, pairs);
  const cards = [];
  picks.forEach((key) => {
    const it = MG_ITEMS[key];
    cards.push({ key, item: it });
    cards.push({ key, item: it });
  });
  memory.cards = shuffle(cards).map((c, i) => ({ key: c.key, item: c.item, idx: i, flipped: false, matched: false }));
  syncMemoryCounts();
  renderMemory();
}
function leaveMemory() { memory.epoch += 1; memory.phase = 'idle'; memory.busy = false; }
function renderMemory() {
  const pairs = memoryPairs();
  $('memoryProgress').textContent = `맞춘 짝 ${memory.matched} / ${pairs}`;
  $('memoryPrompt').textContent = memory.count === 6 ? '카드를 뒤집어 같은 짝을 찾아봐!' : `${memory.count}장 카드로 같은 짝 ${pairs}쌍을 찾아봐!`;
  const grid = $('memoryGrid');
  grid.className = `memory-grid mem-${memory.count}`;
  grid.dataset.count = String(memory.count);
  grid.innerHTML = memory.cards.map((c, i) =>
    `<button type="button" class="mem-card" data-idx="${i}" aria-label="카드 ${i + 1}">` +
      `<span class="mem-inner">` +
        `<span class="mem-face mem-back" aria-hidden="true"><span class="mem-back-q">?</span></span>` +
        `<span class="mem-face mem-front" aria-hidden="true">${mgArtHTML(c.item)}</span>` +
      `</span></button>`
  ).join('');
  setMgHint('memoryHint', '카드를 눌러 뒤집어 보자! 같은 그림 두 장을 찾으면 돼!', '');
}
function memoryCardEl(idx) { return document.querySelector(`#memoryGrid .mem-card[data-idx="${idx}"]`); }
function onMemoryCard(idx) {
  if (routeNow !== 'mg-memory' || memory.phase !== 'play' || memory.busy) return;
  const c = memory.cards[idx];
  if (!c || c.flipped || c.matched) return;
  const el = memoryCardEl(idx);
  if (!el) return;
  c.flipped = true;
  el.classList.add('flipped');
  sfx.tap();
  memory.open.push(idx);
  if (memory.open.length < 2) {
    setMgHint('memoryHint', '한 장 더 골라 봐!', '');
    return;
  }
  const a = memory.cards[memory.open[0]];
  const b = memory.cards[memory.open[1]];
  memory.busy = true;
  const epoch = memory.epoch;
  if (a.key === b.key) {
    say(a.item && a.item.word ? [{ clip: 'word:' + a.item.word }, { pause: 120 }, { clip: 'mgMemoryPair' }] : 'mgMemoryPair');
    later(() => {
      if (epoch !== memory.epoch || routeNow !== 'mg-memory') return;
      a.matched = true; b.matched = true;
      memory.matched += 1;
      memory.open = [];
      [a.idx, b.idx].forEach((i) => { const n = memoryCardEl(i); if (n) { n.classList.add('matched'); n.disabled = true; } });
      $('memoryProgress').textContent = `맞춘 짝 ${memory.matched} / ${memoryPairs()}`;
      sfx.correct();
      setMgHint('memoryHint', `${a.item.label} 짝을 찾았어! 참 잘했어!`, 'ok');
      memory.busy = false;
      if (memory.matched >= memoryPairs()) completeMemory();
    }, 420);
  } else {
    sfx.try();
    setMgHint('memoryHint', '앗, 다른 그림이야. 다시 기억해 볼까?', 'hint');
    say('mgMemoryHint');
    later(() => {
      if (epoch !== memory.epoch || routeNow !== 'mg-memory') return;
      a.flipped = false; b.flipped = false;
      [a.idx, b.idx].forEach((i) => { const n = memoryCardEl(i); if (n) n.classList.remove('flipped'); });
      memory.open = [];
      memory.busy = false;
    }, 1050);
  }
}
function completeMemory() {
  if (memory.phase === 'done') return;
  memory.phase = 'done';
  const epoch = memory.epoch;
  say('mgMemoryDone');
  sfx.win(); sfx.star();
  const g = grantReward('pinky');
  later(() => {
    if (epoch !== memory.epoch || routeNow !== 'mg-memory') return;
    showReward({
      char: 'pinky',
      title: '짝을 모두 찾았어!',
      sub: g.sub,
      stickerId: 'pinky',
      newSticker: g.isNew,
      buttons: [
        { label: '한 번 더', cls: 'primary', span: true, fn: () => { if (routeNow === 'mg-memory') enterMemory(); } },
        { label: '미니게임', cls: 'secondary', fn: () => go('minigames') },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 900);
}
function memoryListen() {
  if (routeNow !== 'mg-memory') return;
  sfx.tap();
  say('mgMemoryIntro');
}

/* ---------- 3) 넘버블록스 합치기 (쉬운 덧셈) ---------- */
const MG_ADD_ROUNDS = 5;
const mgAdd = { idx: 0, order: [], round: null, phase: 'idle', epoch: 0, count: 0 };

/* 단계적 난이도: 합이 작은 문제부터 큰 문제로 차례대로 5문제 (2~3 → 4~5 → 6 → 8~9 → 10) */
function pickAddRounds() {
  const tiers = [[2, 3], [4, 5], [6, 7], [8, 9], [10, 10]];
  const out = [];
  tiers.forEach((range) => {
    const cands = MG_ADD_PAIRS.map((p, i) => ({ i: i, sum: p[0] + p[1] })).filter((x) => x.sum >= range[0] && x.sum <= range[1]);
    if (cands.length) out.push(cands[Math.floor(Math.random() * cands.length)].i);
  });
  return out.slice(0, MG_ADD_ROUNDS);
}

function enterAdd() {
  mgAdd.epoch += 1;
  mgAdd.idx = 0;
  mgAdd.count = 0;
  mgAdd.order = pickAddRounds();
  mgAdd.phase = 'play';
  renderAddRound();
}
function leaveAdd() { mgAdd.epoch += 1; mgAdd.phase = 'idle'; mgAdd.count = 0; }
/* 낱개 블록: 먹색 테두리와 틈새로 하나하나 뚜렷하게 분리된 정사각형 블록 */
function addTowerHTML(n, color, startIdx, side) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const idx = (startIdx || 0) + i;
    const label = `${side === 'b' ? '오른쪽' : '왼쪽'} 블록 ${i + 1}`;
    if (side) {
      out += `<button type="button" class="nb-block" data-side="${side}" data-idx="${i}" data-order="" aria-label="${label}" aria-pressed="false" style="background:${color}; --i:${idx}"><span class="nb-num" aria-hidden="true"></span></button>`;
    } else {
      out += `<span class="nb-block nb-still" style="background:${color}; --i:${idx}" aria-hidden="true"></span>`;
    }
  }
  return out;
}
function resetAddCount() {
  mgAdd.count = 0;
  document.querySelectorAll('#addStage .nb-block[data-side]').forEach((b) => {
    b.classList.remove('counted', 'nb-flash');
    b.dataset.order = '';
    b.setAttribute('aria-pressed', 'false');
    const num = b.querySelector('.nb-num');
    if (num) num.textContent = '';
  });
}
function onAddBlock(btn) {
  if (routeNow !== 'mg-add' || mgAdd.phase !== 'ask' || !btn || !mgAdd.round) return;
  const wasCounted = btn.classList.contains('counted');
  if (wasCounted) {
    /* 이미 센 블록을 다시 누르면 카운트를 초기화하고 그 블록부터 다시 셉니다 */
    resetAddCount();
    setMgHint('addHint', '하나부터 다시 세어 볼까?', '');
  }
  const order = wasCounted ? 1 : mgAdd.count + 1;
  mgAdd.count = order;
  btn.classList.add('counted');
  btn.classList.remove('nb-flash');
  void btn.offsetWidth;
  btn.classList.add('nb-flash');
  btn.dataset.order = String(order);
  btn.setAttribute('aria-pressed', 'true');
  const num = btn.querySelector('.nb-num');
  if (num) num.textContent = String(order);
  sfx.tap();
  say('count:' + order);
  const total = mgAdd.round.sum;
  if (!wasCounted && mgAdd.count >= total) {
    setMgHint('addHint', `${MG_NATIVE[total]} 개를 다 셌어! 더한 숫자를 골라 봐!`, 'ok');
  }
}
function renderAddRound() {
  const pair = MG_ADD_PAIRS[mgAdd.order[mgAdd.idx]];
  const a = pair[0], b = pair[1], sum = a + b;
  mgAdd.round = { a, b, sum, idx: mgAdd.idx };
  mgAdd.count = 0;
  mgAdd.phase = 'ask';
  $('addProgress').textContent = `${mgAdd.idx + 1} / ${MG_ADD_ROUNDS}`;
  $('addPrompt').textContent = `${MG_NATIVE[a]} 더하기 ${MG_NATIVE[b]}${b === 1 ? '는' : '은'} 몇이 될까?`;
  $('addStage').className = 'add-stage';
  $('addStage').innerHTML =
    `<div class="add-group"><div class="add-tower" data-n="${a}">${addTowerHTML(a, NUM_COLORS[a], 0, 'a')}</div><div class="add-char">${numberBlockSVG(a)}</div></div>` +
    `<div class="add-op" aria-hidden="true">+</div>` +
    `<div class="add-group"><div class="add-tower" data-n="${b}">${addTowerHTML(b, NUM_COLORS[b], 0, 'b')}</div><div class="add-char">${numberBlockSVG(b)}</div></div>` +
    `<div class="add-op" aria-hidden="true">=</div>` +
    `<div class="add-result" id="addResult"><span class="add-q">?</span></div>`;
  const opts = [sum];
  const cands = shuffle([sum - 1, sum + 1, sum - 2, sum + 2, sum + 3].filter((x) => x >= 2 && x <= 10 && x !== sum));
  while (opts.length < 3 && cands.length) { const c = cands.shift(); if (!opts.includes(c)) opts.push(c); }
  const shown = shuffle(opts);
  $('addChoices').innerHTML = shown.map((n) => `<button type="button" class="add-choice" data-n="${n}" aria-label="답 ${n}">${n}</button>`).join('');
  setMgHint('addHint', '블록을 하나씩 톡톡 눌러 세어 보고, 더한 숫자를 골라 봐!', '');
}
function onAddChoice(btn) {
  if (routeNow !== 'mg-add' || mgAdd.phase !== 'ask') return;
  const r = mgAdd.round;
  if (!r) return;
  const n = Number(btn.dataset.n);
  sfx.tap();
  if (n === r.sum) {
    mgAdd.phase = 'ok';
    document.querySelectorAll('#addChoices .add-choice').forEach((x) => { x.disabled = true; });
    document.querySelectorAll('#addStage .nb-block[data-side]').forEach((x) => { x.disabled = true; });
    btn.classList.add('correct');
    const stage = $('addStage');
    stage.classList.add('merged');
    const res = $('addResult');
    if (res) {
      res.classList.add('show');
      res.innerHTML = `<div class="add-tower add-merged-tower">${addTowerHTML(r.a, NUM_COLORS[r.a], 0)}${addTowerHTML(r.b, NUM_COLORS[r.b], r.a)}</div>` +
        `<div class="add-char add-merged-char">${numberBlockSVG(r.sum)}</div>`;
    }
    sfx.correct(); sfx.star();
    setMgHint('addHint', `맞았어! ${MG_NATIVE[r.a]} 더하기 ${MG_NATIVE[r.b]}은 ${MG_NATIVE[r.sum]}!`, 'ok');
    say('mgAddPraise:' + r.sum);
    const epoch = mgAdd.epoch;
    if (mgAdd.idx >= MG_ADD_ROUNDS - 1) {
      completeAdd();
    } else {
      later(() => {
        if (epoch !== mgAdd.epoch || routeNow !== 'mg-add') return;
        mgAdd.idx += 1;
        renderAddRound();
      }, 1650);
    }
  } else {
    mgShake(btn);
    sfx.try();
    setMgHint('addHint', '앗, 블록을 다시 세어 볼까? 하나씩 톡톡 눌러 세어 보자!', 'hint');
    say('mgAddHint');
  }
}
function completeAdd() {
  if (mgAdd.phase === 'done') return;
  mgAdd.phase = 'done';
  const epoch = mgAdd.epoch;
  say('mgAddDone');
  sfx.win(); sfx.star();
  const g = grantReward('dino');
  later(() => {
    if (epoch !== mgAdd.epoch || routeNow !== 'mg-add') return;
    showReward({
      char: 'dino',
      title: '덧셈을 모두 맞췄어!',
      sub: g.sub,
      stickerId: 'dino',
      newSticker: g.isNew,
      buttons: [
        { label: '한 번 더', cls: 'primary', span: true, fn: () => { if (routeNow === 'mg-add') enterAdd(); } },
        { label: '숫자 놀이', cls: 'secondary', fn: () => go('numbers') },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 1300);
}
function addListen() {
  if (routeNow !== 'mg-add') return;
  sfx.tap();
  const r = mgAdd.round;
  if (r && mgAdd.phase === 'ask') say(['mgAddIntro', { pause: 150 }, { clip: 'mgAddQ:' + r.a + ':' + r.b }]);
  else say('mgAddIntro');
}

/* ---------- 4) 숫자 점 잇기 & 색칠하기 ---------- */
/* 점 잇기 도안 — 난이도(점 개수) 5·8·10·12·15·20, 단계마다 3도안씩 총 18도안 */
const DOT_LEVELS = [5, 8, 10, 12, 15, 20];
const MG_DOT_PICS = [
  { id: "star5", name: "별", level: 5, start: 0.0, path: "M 200 50 L 245.8 146.9 L 352.2 160.6 L 274.2 234.1 L 294 339.4 L 200 288 L 106 339.4 L 125.8 234.1 L 47.8 160.6 L 154.2 146.9 Z", detail: "<path class=\"dot-detail-line\" d=\"M 178 200 A 7 7 0 1 1 192 200 A 7 7 0 1 1 178 200 Z\"/><path class=\"dot-detail-line\" d=\"M 208 200 A 7 7 0 1 1 222 200 A 7 7 0 1 1 208 200 Z\"/><path class=\"dot-detail-line\" d=\"M 180 226 C 183.3 228 193.3 238 200 238 C 206.7 238 216.7 228 220 226\"/>" },
  { id: "house5", name: "집", level: 5, start: 0.0, path: "M 200 58 L 346 176 L 300 352 L 100 352 L 54 176 Z", detail: "<path class=\"dot-detail-line\" d=\"M 178 250 L 222 250 C 226.4 250 230 253.6 230 258 L 230 344 C 230 348.4 226.4 352 222 352 L 178 352 C 173.6 352 170 348.4 170 344 L 170 258 C 170 253.6 173.6 250 178 250 Z\"/><path class=\"dot-detail-line\" d=\"M 248 210 L 282 210 C 286.4 210 290 213.6 290 218 L 290 250 C 290 254.4 286.4 258 282 258 L 248 258 C 243.6 258 240 254.4 240 250 L 240 218 C 240 213.6 243.6 210 248 210 Z\"/><path class=\"dot-detail-line\" d=\"M 118 210 L 152 210 C 156.4 210 160 213.6 160 218 L 160 250 C 160 254.4 156.4 258 152 258 L 118 258 C 113.6 258 110 254.4 110 250 L 110 218 C 110 213.6 113.6 210 118 210 Z\"/><path class=\"dot-detail-line\" d=\"M 140 210 L 140 258\"/><path class=\"dot-detail-line\" d=\"M 240 236 L 290 236\"/><path class=\"dot-detail-line\" d=\"M 140 236 L 160 236\"/>" },
  { id: "heart5", name: "하트", level: 5, start: 0.0, path: "M 200 96 C 222.7 96 245 67 268 70 C 291 73 326 91 338 114 C 350 137 363 169.7 340 208 C 317 246.3 246.7 344 200 344 C 153.3 344 83 246.3 60 208 C 37 169.7 50 137 62 114 C 74 91 109 73 132 70 C 155 67 177.3 96 200 96 Z", detail: "<path class=\"dot-detail-line\" d=\"M 100 150 C 103.3 143.3 108.7 116.3 120 110 C 131.3 103.7 160 111.7 168 112\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 143 190 A 11 11 0 1 1 165 190 A 11 11 0 1 1 143 190 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 148 187 A 4 4 0 1 1 156 187 A 4 4 0 1 1 148 187 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 235 190 A 11 11 0 1 1 257 190 A 11 11 0 1 1 235 190 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 240 187 A 4 4 0 1 1 248 187 A 4 4 0 1 1 240 187 Z\"/><path class=\"dot-detail-line\" d=\"M 166 220 C 171.7 222.4 188.7 234.3 200 234.3 C 211.3 234.3 228.3 222.4 234 220\"/>" },
  { id: "dino", name: "공룡", level: 8, start: 0, path: "M 46 213 C 72.6 193.5 100.9 181.1 127.4 172.3 L 134.5 135.1 L 154 156.3 L 175.2 120.9 L 196.5 149.2 L 215.9 122.7 L 235.4 145.7 C 242.5 103.2 263.7 78.4 290.3 74.9 C 325.7 73.1 354 103.2 354 140.4 C 354 172.3 329.2 195.3 295.6 200.6 C 288.5 202.3 281.4 213 276.1 225.4 C 279.7 243.1 279.7 262.5 269 276.7 C 274.3 287.3 272.6 305 262 315.6 C 253.1 326.3 231.9 328 219.5 320.9 C 212.4 315.6 210.6 306.8 212.4 297.9 L 196.5 297.9 C 196.5 312.1 185.8 324.5 168.1 324.5 C 152.2 324.5 139.8 313.9 139.8 299.7 C 122.1 283.8 113.3 262.5 115 239.5 C 95.6 236 70.8 227.1 46 213 Z", detail: "<path class=\"dot-detail-line\" d=\"M 291.2 115.6 A 11.5 11.5 0 1 1 314.2 115.6 A 11.5 11.5 0 1 1 291.2 115.6 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 300 117.4 A 4.4 4.4 0 1 1 308.9 117.4 A 4.4 4.4 0 1 1 300 117.4 Z\"/><path class=\"dot-detail-line\" d=\"M 302.7 159.9 Q 318.6 172.3 334.5 158.1\"/><path class=\"dot-detail-line\" d=\"M 141.6 225.4 Q 187.6 246.6 240.7 218.3\"/><path class=\"dot-detail-line\" d=\"M 132.7 253.7 Q 187.6 278.5 247.8 248.4\"/><path class=\"dot-detail-line\" d=\"M 139.8 282 Q 191.1 305 246 276.7\"/><path class=\"dot-detail-line\" d=\"M 240.7 214.7 Q 258.4 225.4 251.3 243.1\"/><path class=\"dot-detail-line\" d=\"M 161.1 301.5 L 158.4 313.9\"/><path class=\"dot-detail-line\" d=\"M 179.6 301.5 L 181.4 313.9\"/><path class=\"dot-detail-line\" d=\"M 228.3 299.7 L 227.4 313.9\"/><path class=\"dot-detail-line\" d=\"M 248.7 301.5 L 250.4 313.9\"/>" },
  { id: "ball", name: "축구공", level: 8, start: 0, path: "M 200 50 A 150 150 0 1 1 199.99 350 A 150 150 0 1 1 200 50 Z", detail: "<path class=\"dot-detail-line\" d=\"M 200 145 L 252.3 183 L 232.3 244.5 L 167.7 244.5 L 147.7 183 Z\"/><path class=\"dot-detail-line\" d=\"M 200 145 L 200 50\"/><path class=\"dot-detail-line\" d=\"M 252.3 183 L 342.7 153.6\"/><path class=\"dot-detail-line\" d=\"M 232.3 244.5 L 288.2 321.4\"/><path class=\"dot-detail-line\" d=\"M 167.7 244.5 L 111.8 321.4\"/><path class=\"dot-detail-line\" d=\"M 147.7 183 L 57.3 153.6\"/><path class=\"dot-detail-line\" d=\"M 237 149 L 221.8 102.1 L 261.7 73.1 L 301.7 102.1 L 286.4 149 Z\"/><path class=\"dot-detail-line\" d=\"M 259.9 219.5 L 299.9 190.4 L 339.8 219.5 L 324.5 266.4 L 275.2 266.4 Z\"/><path class=\"dot-detail-line\" d=\"M 200 263 L 239.9 292 L 224.7 339 L 175.3 339 L 160.1 292 Z\"/><path class=\"dot-detail-line\" d=\"M 140.1 219.5 L 124.8 266.4 L 75.5 266.4 L 60.2 219.5 L 100.1 190.4 Z\"/><path class=\"dot-detail-line\" d=\"M 163 149 L 113.6 149 L 98.3 102.1 L 138.3 73.1 L 178.2 102.1 Z\"/>" },
  { id: "car", name: "자동차", level: 8, start: 0, path: "M 46 248.8 L 46 218 C 46 197.4 61.4 187.2 85.4 183.7 L 112.8 180.3 C 136.7 129 184.6 110.1 241.1 110.1 C 287.3 110.1 318.1 135.8 335.3 173.5 L 345.5 187.2 C 354.1 192.3 355.8 206 352.4 218 L 349 248.8 L 316.4 248.8 A 41.1 41.1 0 1 1 234.3 248.8 L 136.7 248.8 A 41.1 41.1 0 1 1 54.6 248.8 Z", detail: "<path class=\"dot-detail-line\" d=\"M 147 175.2 L 164.1 141 L 215.4 127.3 L 218.9 175.2 Z\"/><path class=\"dot-detail-line\" d=\"M 232.6 175.2 L 237.7 129 L 273.6 132.4 L 314.7 168.3 L 310.4 175.2 Z\"/><path class=\"dot-detail-line\" d=\"M 225.7 182 L 224 236.8\"/><path class=\"dot-detail-line\" d=\"M 143.6 183.7 L 140.1 235.1\"/><path class=\"dot-detail-line\" d=\"M 237.7 195.7 L 256.5 195.7\"/><path class=\"dot-detail-line\" d=\"M 152.1 197.4 L 170.9 197.4\"/><path class=\"dot-detail-line\" d=\"M 72.5 248.8 A 23.1 23.1 0 1 1 118.7 248.8 A 23.1 23.1 0 1 1 72.5 248.8 Z\"/><path class=\"dot-detail-line\" d=\"M 252.2 248.8 A 23.1 23.1 0 1 1 298.5 248.8 A 23.1 23.1 0 1 1 252.2 248.8 Z\"/><path class=\"dot-detail-line\" d=\"M 86.2 248.8 A 9.4 9.4 0 1 1 105 248.8 A 9.4 9.4 0 1 1 86.2 248.8 Z\"/><path class=\"dot-detail-line\" d=\"M 265.9 248.8 A 9.4 9.4 0 1 1 284.8 248.8 A 9.4 9.4 0 1 1 265.9 248.8 Z\"/><path class=\"dot-detail-line\" d=\"M 328.4 200.9 A 7.7 7.7 0 1 1 343.8 200.9 A 7.7 7.7 0 1 1 328.4 200.9 Z\"/>" },
  { id: "apple10", name: "사과", level: 10, start: 0.0, path: "M 200 126 C 216.7 126 230 87.7 250 84 C 270 80.3 303.7 85.7 320 104 C 336.3 122.3 348.7 162.3 348 194 C 347.3 225.7 333.7 269.7 316 294 C 298.3 318.3 261.3 334.7 242 340 C 222.7 345.3 214 326 200 326 C 186 326 177.3 345.3 158 340 C 138.7 334.7 101.7 318.3 84 294 C 66.3 269.7 52.7 225.7 52 194 C 51.3 162.3 63.7 122.3 80 104 C 96.3 85.7 130 80.3 150 84 C 170 87.7 183.3 126 200 126 Z", detail: "<path class=\"dot-detail-line\" d=\"M 200 112 L 200 64\"/><path class=\"dot-detail-line\" d=\"M 200 90 C 208.3 84.7 231.7 60 250 58 C 268.3 56 300 74.7 310 78\"/><path class=\"dot-detail-line\" d=\"M 86 184 C 88.3 175 90 142.7 100 130 C 110 117.3 138.3 111.7 146 108\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 154 206 A 10 10 0 1 1 174 206 A 10 10 0 1 1 154 206 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 226 206 A 10 10 0 1 1 246 206 A 10 10 0 1 1 226 206 Z\"/><path class=\"dot-detail-line\" d=\"M 168 244 C 173.3 246.2 189.3 257.4 200 257.4 C 210.7 257.4 226.7 246.2 232 244\"/>" },
  { id: "fish10", name: "물고기", level: 10, start: 0.0, path: "M 48 206 C 94 136 186 104 264 134 C 300 148 328 168 388 150 C 372 182 372 230 388 262 C 328 244 300 264 264 278 C 186 308 94 276 48 206 Z", detail: "<path class=\"dot-detail-line\" d=\"M 122 190 A 18 18 0 1 1 158 190 A 18 18 0 1 1 122 190 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 135 190 A 9 9 0 1 1 153 190 A 9 9 0 1 1 135 190 Z\"/><path class=\"dot-detail-line\" d=\"M 90 200 C 95 205 108.3 224 120 230 C 131.7 236 153.3 235 160 236\"/><path class=\"dot-detail-line\" d=\"M 183.7 162.8 A 46 46 0 1 0 183.7 249.2\"/><path class=\"dot-detail-line\" d=\"M 250 150 C 255.7 159.3 284 187.3 284 206 C 284 224.7 255.7 252.7 250 262\"/><path class=\"dot-detail-line\" d=\"M 352 186 L 330 206\"/><path class=\"dot-detail-line\" d=\"M 352 226 L 330 206\"/>" },
  { id: "cat10", name: "고양이", level: 10, start: 0.0, path: "M 200 62 C 220.7 62 245.3 84 262 86 C 278.7 88 286 60.3 300 74 C 314 87.7 340.3 133.7 346 168 C 351.7 202.3 348 250 334 280 C 320 310 284.3 340 262 348 C 239.7 356 220.7 328 200 328 C 179.3 328 160.3 356 138 348 C 115.7 340 80 310 66 280 C 52 250 48.3 202.3 54 168 C 59.7 133.7 86 87.7 100 74 C 114 60.3 121.3 88 138 86 C 154.7 84 179.3 62 200 62 Z", detail: "<path class=\"dot-detail-line\" d=\"M 142 218 A 12 12 0 1 1 166 218 A 12 12 0 1 1 142 218 Z\"/><path class=\"dot-detail-line\" d=\"M 234 218 A 12 12 0 1 1 258 218 A 12 12 0 1 1 234 218 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 188 244 L 212 244 L 200 254\"/><path class=\"dot-detail-line\" d=\"M 170 262 C 175 264.1 190 274.6 200 274.6 C 210 274.6 225 264.1 230 262\"/><path class=\"dot-detail-line\" d=\"M 140 246 L 82 232\"/><path class=\"dot-detail-line\" d=\"M 140 256 L 80 258\"/><path class=\"dot-detail-line\" d=\"M 260 246 L 318 232\"/><path class=\"dot-detail-line\" d=\"M 260 256 L 320 258\"/>" },
  { id: "rocket12", name: "로켓", level: 12, start: 0.0, path: "M 200 30 C 216.7 30 240.3 68.3 250 100 C 259.7 131.7 249.7 188.3 258 220 C 266.3 251.7 298 273 300 290 C 302 307 280 322.7 270 322 C 260 321.3 246.3 279.3 240 286 C 233.7 292.7 244 349.3 232 362 C 220 374.7 180 374.7 168 362 C 156 349.3 166.3 292.7 160 286 C 153.7 279.3 140 321.3 130 322 C 120 322.7 98 307 100 290 C 102 273 133.7 251.7 142 220 C 150.3 188.3 140.3 131.7 150 100 C 159.7 68.3 183.3 30 200 30 Z", detail: "<path class=\"dot-detail-line\" d=\"M 170 142 A 30 30 0 1 1 230 142 A 30 30 0 1 1 170 142 Z\"/><path class=\"dot-detail-line\" d=\"M 184 142 A 16 16 0 1 1 216 142 A 16 16 0 1 1 184 142 Z\"/><path class=\"dot-detail-line\" d=\"M 156 210 L 244 210\"/><path class=\"dot-detail-line\" d=\"M 156 232 L 244 232\"/><path class=\"dot-detail-line\" d=\"M 186 320 C 188.3 324 195.3 344 200 344 C 204.7 344 211.7 324 214 320\"/>" },
  { id: "butterfly12", name: "나비", level: 12, start: 0.0, path: "M 200 60 C 217.3 60 232.7 70 252 72 C 271.3 74 298 62.3 316 72 C 334 81.7 355.3 107.7 360 130 C 364.7 152.3 355.7 190 344 206 C 332.3 222 295.7 211.7 290 226 C 284.3 240.3 313 271 310 292 C 307 313 290.3 347 272 352 C 253.7 357 224 322 200 322 C 176 322 146.3 357 128 352 C 109.7 347 93 313 90 292 C 87 271 115.7 240.3 110 226 C 104.3 211.7 67.7 222 56 206 C 44.3 190 35.3 152.3 40 130 C 44.7 107.7 66 81.7 84 72 C 102 62.3 128.7 74 148 72 C 167.3 70 182.7 60 200 60 Z", detail: "<path class=\"dot-detail-line\" d=\"M 200 68 L 200 326\"/><path class=\"dot-detail-line\" d=\"M 200 82 L 172 58\"/><path class=\"dot-detail-line\" d=\"M 200 82 L 228 58\"/><path class=\"dot-detail-line\" d=\"M 100 142 A 20 20 0 1 1 140 142 A 20 20 0 1 1 100 142 Z\"/><path class=\"dot-detail-line\" d=\"M 260 142 A 20 20 0 1 1 300 142 A 20 20 0 1 1 260 142 Z\"/><path class=\"dot-detail-line\" d=\"M 133 288 A 15 15 0 1 1 163 288 A 15 15 0 1 1 133 288 Z\"/><path class=\"dot-detail-line\" d=\"M 237 288 A 15 15 0 1 1 267 288 A 15 15 0 1 1 237 288 Z\"/>" },
  { id: "flower12", name: "꽃", level: 12, start: 0.0, path: "M 200 36 C 219.3 36 239.3 62.7 258 66 C 276.7 69.3 297.7 46.7 312 56 C 326.3 65.3 339.7 100.3 344 122 C 348.3 143.7 335.3 165.7 338 186 C 340.7 206.3 363.7 225.7 360 244 C 356.3 262.3 334.3 288 316 296 C 297.7 304 266 281.3 250 292 C 234 302.7 231.7 348.7 220 360 C 208.3 371.3 191.7 371.3 180 360 C 168.3 348.7 166 302.7 150 292 C 134 281.3 102.3 304 84 296 C 65.7 288 43.7 262.3 40 244 C 36.3 225.7 59.3 206.3 62 186 C 64.7 165.7 51.7 143.7 56 122 C 60.3 100.3 73.7 65.3 88 56 C 102.3 46.7 123.3 69.3 142 66 C 160.7 62.7 180.7 36 200 36 Z", detail: "<path class=\"dot-detail-line\" d=\"M 156 188 A 44 44 0 1 1 244 188 A 44 44 0 1 1 156 188 Z\"/><path class=\"dot-detail-line\" d=\"M 184 188 A 16 16 0 1 1 216 188 A 16 16 0 1 1 184 188 Z\"/><path class=\"dot-detail-line\" d=\"M 200 292 C 199.3 298.3 196 319 196 330 C 196 341 199.3 353.3 200 358\"/><path class=\"dot-detail-line\" d=\"M 132.3 163.4 A 72 72 0 0 1 175.4 120.3\"/><path class=\"dot-detail-line\" d=\"M 267.7 212.6 A 72 72 0 0 1 224.6 255.7\"/><path class=\"dot-detail-line\" d=\"M 180 182 A 6 6 0 1 1 192 182 A 6 6 0 1 1 180 182 Z\"/><path class=\"dot-detail-line\" d=\"M 208 182 A 6 6 0 1 1 220 182 A 6 6 0 1 1 208 182 Z\"/><path class=\"dot-detail-line\" d=\"M 184 204 C 186.7 205.1 194.7 210.7 200 210.7 C 205.3 210.7 213.3 205.1 216 204\"/>" },
  { id: "turtle15", name: "거북이", level: 15, start: 0.0, path: "M 40 232 C 48 216.3 55.3 182.7 72 164 C 88.7 145.3 115.3 128.3 140 120 C 164.7 111.7 194.7 110.3 220 114 C 245.3 117.7 272.7 133 292 142 C 311.3 151 320 160 336 168 C 352 176 379.3 177 388 190 C 396.7 203 395.3 233.7 388 246 C 380.7 258.3 352.7 255 344 264 C 335.3 273 351.7 292 336 300 C 320.3 308 266.7 307.7 250 312 C 233.3 316.3 257.7 323.7 236 326 C 214.3 328.3 142 330 120 326 C 98 322 113.7 308.3 104 302 C 94.3 295.7 75.3 295.3 62 288 C 48.7 280.7 27.7 267.3 24 258 C 20.3 248.7 32 247.7 40 232 Z", detail: "<path class=\"dot-detail-line\" d=\"M 338 190 A 8 8 0 1 1 354 190 A 8 8 0 1 1 338 190 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 344 192 A 4 4 0 1 1 352 192 A 4 4 0 1 1 344 192 Z\"/><path class=\"dot-detail-line\" d=\"M 332 226 C 334.3 227.7 341.3 236.7 346 236 C 350.7 235.3 357.7 224.3 360 222\"/><path class=\"dot-detail-line\" d=\"M 130 160 L 200 140 L 264 164 L 286 228 L 222 262 L 140 242 L 130 160\"/><path class=\"dot-detail-line\" d=\"M 200 140 L 222 262\"/><path class=\"dot-detail-line\" d=\"M 264 164 L 286 228\"/><path class=\"dot-detail-line\" d=\"M 140 242 L 98 280\"/><path class=\"dot-detail-line\" d=\"M 200 262 L 200 310\"/><path class=\"dot-detail-line\" d=\"M 80 200 C 88.3 193.3 111.7 170 130 160 C 148.3 150 180 143.3 190 140\"/>" },
  { id: "whale15", name: "고래", level: 15, start: 0.0, path: "M 36 250 C 39.3 233.7 52.7 196 70 176 C 87.3 156 114 137.7 140 130 C 166 122.3 199.7 126.7 226 130 C 252.3 133.3 279 140 298 150 C 317 160 325.7 190 340 190 C 354.3 190 375.7 144.3 384 150 C 392.3 155.7 389 199.7 390 224 C 391 248.3 398.7 290.7 390 296 C 381.3 301.3 356.3 257 338 256 C 319.7 255 303 282.7 280 290 C 257 297.3 228.3 300 200 300 C 171.7 300 135 294.3 110 290 C 85 285.7 62.3 280.7 50 274 C 37.7 267.3 32.7 266.3 36 250 Z", detail: "<path class=\"dot-detail-line\" d=\"M 113 228 A 15 15 0 1 1 143 228 A 15 15 0 1 1 113 228 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 125 228 A 7 7 0 1 1 139 228 A 7 7 0 1 1 125 228 Z\"/><path class=\"dot-detail-line\" d=\"M 80 250 C 86.7 253.3 104 268 120 270 C 136 272 166.7 263.3 176 262\"/><path class=\"dot-detail-line\" d=\"M 190 134 C 191.7 127.3 204.3 105.3 200 94 C 195.7 82.7 170 70.7 164 66\"/><path class=\"dot-detail-line\" d=\"M 204 134 C 205.3 128 205.3 107.3 212 98 C 218.7 88.7 238.7 81.3 244 78\"/><path class=\"dot-detail-line\" d=\"M 360 188 L 384 166\"/><path class=\"dot-detail-line\" d=\"M 360 246 L 384 278\"/><path class=\"dot-detail-line\" d=\"M 150 286 L 180 296\"/><path class=\"dot-detail-line\" d=\"M 210 292 L 246 298\"/>" },
  { id: "icecream15", name: "아이스크림", level: 15, start: 0.0, path: "M 200 30 C 215.3 30 234 36.3 246 46 C 258 55.7 263 75.3 272 88 C 281 100.7 294.7 107.3 300 122 C 305.3 136.7 308.7 161 304 176 C 299.3 191 281 205.3 272 212 C 263 218.7 254.7 208 250 216 C 245.3 224 252.3 233.3 244 260 C 235.7 286.7 214.7 376 200 376 C 185.3 376 164.3 286.7 156 260 C 147.7 233.3 154.7 224 150 216 C 145.3 208 137 218.7 128 212 C 119 205.3 100.7 191 96 176 C 91.3 161 94.7 136.7 100 122 C 105.3 107.3 119 100.7 128 88 C 137 75.3 142 55.7 154 46 C 166 36.3 184.7 30 200 30 Z", detail: "<path class=\"dot-detail-line\" d=\"M 160 220 L 200 330\"/><path class=\"dot-detail-line\" d=\"M 240 220 L 200 330\"/><path class=\"dot-detail-line\" d=\"M 180 220 L 176 240\"/><path class=\"dot-detail-line\" d=\"M 220 220 L 224 240\"/><path class=\"dot-detail-line\" d=\"M 116 190 C 121.7 193 137.7 207.3 150 208 C 162.3 208.7 183.3 196.3 190 194\"/><path class=\"dot-detail-line\" d=\"M 210 194 C 216.7 196.3 237.7 208.7 250 208 C 262.3 207.3 278.3 193 284 190\"/><path class=\"dot-detail-line\" d=\"M 200 22 L 214 4\"/><path class=\"dot-detail-line\" d=\"M 170 140 A 6 6 0 1 1 182 140 A 6 6 0 1 1 170 140 Z\"/><path class=\"dot-detail-line\" d=\"M 220 140 A 6 6 0 1 1 232 140 A 6 6 0 1 1 220 140 Z\"/><path class=\"dot-detail-line\" d=\"M 180 158 C 183.3 159.4 193.3 166.4 200 166.4 C 206.7 166.4 216.7 159.4 220 158\"/>" },
  { id: "lion20", name: "사자", level: 20, start: 0.0, path: "M 200 42 C 217.3 42 234.3 46.7 252 50 C 269.7 53.3 290 53.7 306 62 C 322 70.3 338 84.3 348 100 C 358 115.7 363.3 138 366 156 C 368.7 174 363 190.3 364 208 C 365 225.7 375.3 244.3 372 262 C 368.7 279.7 356.3 300.7 344 314 C 331.7 327.3 313.7 335 298 342 C 282.3 349 266.3 354.7 250 356 C 233.7 357.3 216.7 350 200 350 C 183.3 350 166.3 357.3 150 356 C 133.7 354.7 117.7 349 102 342 C 86.3 335 68.3 327.3 56 314 C 43.7 300.7 31.3 279.7 28 262 C 24.7 244.3 35 225.7 36 208 C 37 190.3 31.3 174 34 156 C 36.7 138 42 115.7 52 100 C 62 84.3 78 70.3 94 62 C 110 53.7 130.3 53.3 148 50 C 165.7 46.7 182.7 42 200 42 Z", detail: "<path class=\"dot-detail-line\" d=\"M 104 202 A 96 96 0 1 1 296 202 A 96 96 0 1 1 104 202 Z\"/><path class=\"dot-detail-line\" d=\"M 120 144 A 24 24 0 1 1 168 144 A 24 24 0 1 1 120 144 Z\"/><path class=\"dot-detail-line\" d=\"M 232 144 A 24 24 0 1 1 280 144 A 24 24 0 1 1 232 144 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 155 190 A 11 11 0 1 1 177 190 A 11 11 0 1 1 155 190 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 223 190 A 11 11 0 1 1 245 190 A 11 11 0 1 1 223 190 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 184 218 L 216 218 L 200 234\"/><path class=\"dot-detail-line\" d=\"M 170 244 C 175 246.1 190 256.6 200 256.6 C 210 256.6 225 246.1 230 244\"/><path class=\"dot-detail-line\" d=\"M 152 228 L 86 214\"/><path class=\"dot-detail-line\" d=\"M 152 238 L 84 244\"/><path class=\"dot-detail-line\" d=\"M 248 228 L 314 214\"/><path class=\"dot-detail-line\" d=\"M 248 238 L 316 244\"/>" },
  { id: "train20", name: "기차", level: 20, start: 0.0, path: "M 200 76 C 217.3 76 232 92.3 252 94 C 272 95.7 302.7 82 320 86 C 337.3 90 347.7 101 356 118 C 364.3 135 368 164 370 188 C 372 212 367.3 241.3 368 262 C 368.7 282.7 380.3 295.7 374 312 C 367.7 328.3 359 352.7 330 360 C 301 367.3 243.3 356 200 356 C 156.7 356 99 367.3 70 360 C 41 352.7 32.3 328.3 26 312 C 19.7 295.7 31.3 282.7 32 262 C 32.7 241.3 28 212 30 188 C 32 164 35.7 135 44 118 C 52.3 101 62.7 90 80 86 C 97.3 82 128 95.7 148 94 C 168 92.3 182.7 76 200 76 Z", detail: "<path class=\"dot-detail-line\" d=\"M 252 116 L 314 116 C 320.6 116 326 121.4 326 128 L 326 170 C 326 176.6 320.6 182 314 182 L 252 182 C 245.4 182 240 176.6 240 170 L 240 128 C 240 121.4 245.4 116 252 116 Z\"/><path class=\"dot-detail-line\" d=\"M 283 116 L 283 182\"/><path class=\"dot-detail-line\" d=\"M 70 172 L 70 262\"/><path class=\"dot-detail-line\" d=\"M 126 172 L 126 262\"/><path class=\"dot-detail-line\" d=\"M 182 172 L 182 262\"/><path class=\"dot-detail-line\" d=\"M 78 298 A 34 34 0 1 1 146 298 A 34 34 0 1 1 78 298 Z\"/><path class=\"dot-detail-line\" d=\"M 97 298 A 15 15 0 1 1 127 298 A 15 15 0 1 1 97 298 Z\"/><path class=\"dot-detail-line\" d=\"M 188 298 A 34 34 0 1 1 256 298 A 34 34 0 1 1 188 298 Z\"/><path class=\"dot-detail-line\" d=\"M 207 298 A 15 15 0 1 1 237 298 A 15 15 0 1 1 207 298 Z\"/><path class=\"dot-detail-line\" d=\"M 20 344 L 380 344\"/><path class=\"dot-detail-line\" d=\"M 88 54 A 12 12 0 1 1 112 54 A 12 12 0 1 1 88 54 Z\"/><path class=\"dot-detail-line\" d=\"M 53 52 A 15 15 0 1 1 83 52 A 15 15 0 1 1 53 52 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 243 198 A 9 9 0 1 1 261 198 A 9 9 0 1 1 243 198 Z\"/>" },
  { id: "ufo20", name: "비행접시", level: 20, start: 0.0, path: "M 22 238 C 21.7 226.3 43 212 58 204 C 73 196 98.7 203.7 112 190 C 125.3 176.3 123.3 140 138 122 C 152.7 104 179.3 82 200 82 C 220.7 82 247.3 104 262 122 C 276.7 140 274.7 176.3 288 190 C 301.3 203.7 327 196 342 204 C 357 212 378.3 226.3 378 238 C 377.7 249.7 359.3 265 340 274 C 320.7 283 285.3 290 262 292 C 238.7 294 220.7 286 200 286 C 179.3 286 161.3 294 138 292 C 114.7 290 79.3 283 60 274 C 40.7 265 22.3 249.7 22 238 Z", detail: "<path class=\"dot-detail-line\" d=\"M 114.5 181 A 86 86 0 0 1 285.5 181\"/><path class=\"dot-detail-line\" d=\"M 170 176 A 30 30 0 1 1 230 176 A 30 30 0 1 1 170 176 Z\"/><path class=\"dot-detail-line\" d=\"M 185 170 A 5 5 0 1 1 195 170 A 5 5 0 1 1 185 170 Z\"/><path class=\"dot-detail-line\" d=\"M 205 170 A 5 5 0 1 1 215 170 A 5 5 0 1 1 205 170 Z\"/><path class=\"dot-detail-line\" d=\"M 190 186 C 191.7 187.3 196.7 194 200 194 C 203.3 194 208.3 187.3 210 186\"/><path class=\"dot-detail-line\" d=\"M 103 232 A 9 9 0 1 1 121 232 A 9 9 0 1 1 103 232 Z\"/><path class=\"dot-detail-line\" d=\"M 147 246 A 9 9 0 1 1 165 246 A 9 9 0 1 1 147 246 Z\"/><path class=\"dot-detail-line\" d=\"M 191 250 A 9 9 0 1 1 209 250 A 9 9 0 1 1 191 250 Z\"/><path class=\"dot-detail-line\" d=\"M 235 246 A 9 9 0 1 1 253 246 A 9 9 0 1 1 235 246 Z\"/><path class=\"dot-detail-line\" d=\"M 279 232 A 9 9 0 1 1 297 232 A 9 9 0 1 1 279 232 Z\"/><path class=\"dot-detail-line\" d=\"M 200 82 L 200 104\"/><path class=\"dot-detail-line\" d=\"M 192 70 A 8 8 0 1 1 208 70 A 8 8 0 1 1 192 70 Z\"/>" },
];
const dotLevelLast = {};

const DOT_COLORS = [
  { c: '#FF5A6E', n: '빨강' }, { c: '#FFA65C', n: '주황' }, { c: '#FFD65A', n: '노랑' },
  { c: '#6CCB7A', n: '초록' }, { c: '#7CC6F2', n: '하늘' }, { c: '#8FA8F5', n: '파랑' },
  { c: '#B79CF2', n: '보라' }, { c: '#FF7FA8', n: '분홍' }, { c: '#B87B4C', n: '갈색' }, { c: '#40304D', n: '검정' }
];
const DOT_MASK_SIZE = 200;
/* 완성 기준: 4세 아이가 그림 전체를 자연스럽게 쓱쓱 칠하면 통과하되, 작은 점 하나만 찍고는 통과하지 못하도록
   전체 35% 이상 AND 마스크가 있는 유효 구역의 절반 이상이 구역별 20% 이상 칠해져야 완성합니다. */
const DOT_COVER_GOAL = 0.35;    /* 내부 픽셀의 35% 이상 칠하면 완성 */
const DOT_ZONES = 3;            /* 그림 내부를 3×3 구역으로 나눠 판정 */
const DOT_ZONE_GOAL = 0.20;     /* 유효 구역은 마스크 픽셀의 20% 이상 칠하면 "칠한 구역" */
const DOT_ZONE_MAJORITY = 0.50; /* 마스크가 있는 유효 구역의 50% 이상이 칠해져야 완성 */
const DOT_BRUSH = 0.075;   // 스테이지 한 변 대비 붓 굵기
const DOT_POINT_MARGIN = 36;   /* 점 동그라미가 테두리에 잘리지 않도록 점 중심 안전 범위(400 기준 36~364) */
const SAY_RAPID_GAP_MS = 120;  /* 이 간격 안에 숫자 say()가 연달아 오면 앞 숫자를 끊지 않고 이어 붙임 */
const mgDot = {
  epoch: 0, phase: 'connect', picIdx: 0, pic: null, dots: [], next: 1, connected: 0, total: 8, level: 8,
  color: DOT_COLORS[0].c, tool: 'pen', strokes: [], cur: null, drawing: false,
  coverCanvas: null, coverCtx: null, mask: null, maskCount: 0, cover: 0, stats: null,
  maskZone: null, zoneMask: null, paintPath: null,
  rewarded: false, dragFrom: null, dragMoved: false, dragPrev: null, dragConnectedDown: false, pointerId: null, lastTapAt: 0,
  lastCountSayAt: 0
};

function dotStartClip(level) { return level === 8 ? 'mgDotStart' : ('mgDotStart' + level); }
function syncDotLevels(level) {
  document.querySelectorAll('#dotLevels .dot-level-chip[data-level]').forEach((b) => {
    const on = Number(b.dataset.level) === level;
    b.classList.toggle('selected', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
function dotLevelFirstIndex(level) {
  const i = MG_DOT_PICS.findIndex((p) => p.level === level);
  return i < 0 ? 0 : i;
}
function dotLevelNextIndex(picIdx) {
  const cur = MG_DOT_PICS[picIdx];
  if (!cur) return 0;
  const same = MG_DOT_PICS.map((p, i) => ({ p, i })).filter((x) => x.p.level === cur.level);
  const at = same.findIndex((x) => x.i === picIdx);
  return same[(at + 1) % same.length].i;
}
function setDotLevel(level) {
  if (routeNow !== 'mg-dot') return;
  const lv = Number(level);
  if (DOT_LEVELS.indexOf(lv) < 0) return;
  const last = dotLevelLast[lv];
  const idx = (last != null && MG_DOT_PICS[last] && MG_DOT_PICS[last].level === lv) ? last : dotLevelFirstIndex(lv);
  enterDot(idx);
}
function dotOtherPicture() {
  if (routeNow !== 'mg-dot') return;
  enterDot(dotLevelNextIndex(mgDot.picIdx));
}

function enterDot(startIdx) {
  mgDot.epoch += 1;
  const n = MG_DOT_PICS.length;
  mgDot.picIdx = (((startIdx == null ? 0 : startIdx) % n) + n) % n;
  const picNow = MG_DOT_PICS[mgDot.picIdx];
  const total = picNow ? picNow.level : 8;
  mgDot.level = total;
  mgDot.total = total;
  dotLevelLast[total] = mgDot.picIdx;
  mgDot.phase = 'connect';
  mgDot.next = 1;
  mgDot.connected = 0;
  mgDot.color = DOT_COLORS[0].c;
  mgDot.tool = 'pen';
  mgDot.strokes = [];
  mgDot.cur = null;
  mgDot.drawing = false;
  mgDot.cover = 0;
  mgDot.stats = null;
  mgDot.rewarded = false;
  mgDot.dragFrom = null;
  mgDot.dragMoved = false;
  mgDot.dragPrev = null;
  mgDot.dragConnectedDown = false;
  mgDot.pointerId = null;
  mgDot.lastCountSayAt = 0;
  /* 점 잇기 화면에 필요한 개별 클립(안내 · count:1..20)을 진입 즉시 미리 디코딩해 둡니다 */
  prepareAudioForRoute('mg-dot');
  const stage = $('dotStage');
  stage.classList.remove('coloring');
  $('dotPoints').classList.remove('faded');
  $('dotTools').hidden = true;
  $('dotDoneBadge').hidden = true;
  $('dotPrompt').textContent = `1부터 ${total}까지 차례로 점을 이어 봐!`;
  $('dotDrag').setAttribute('d', '');
  $('dotProgress').textContent = `1 / ${total}`;
  $('dotEraser').classList.remove('selected');
  $('dotEraser').setAttribute('aria-pressed', 'false');
  $('dotFinish').disabled = false;
  syncDotLevels(total);
  mgDot.dots = [];
  mgDot.dots = buildDotPicture(mgDot.picIdx);
  renderDotPoints();
  updateDotConnections();
  buildDotPalette();
  fitDotCanvas();
  clearDotPaint();
  setMgHint('dotHint', `1번 점부터 차례대로 눌러 이어 보자! ${picNow ? picNow.name : ''} 그림이 나타날 거야!`, '');
  /* 점 잇기를 새로 시작할 때(숫자 놀이에서 진입 · 다음 그림에서 새 그림) 안내 음성 */
  say(dotStartClip(total));
}
function leaveDot() {
  mgDot.epoch += 1;
  mgDot.lastCountSayAt = 0;
  mgDot.drawing = false;
  mgDot.cur = null;
  mgDot.dragFrom = null;
  mgDot.dragMoved = false;
  mgDot.dragPrev = null;
  mgDot.dragConnectedDown = false;
  mgDot.pointerId = null;
  if (dotProgressTimer) { clearTimeout(dotProgressTimer); dotProgressTimer = 0; }
}
function buildDotPicture(idx) {
  const pic = MG_DOT_PICS[idx];
  mgDot.pic = pic;
  const ghost = $('dotOutlineGhost');
  const outline = $('dotOutline');
  ghost.setAttribute('d', pic.path);
  outline.setAttribute('d', pic.path);
  /* 색칠 단계에서 캔버스(#dotPaint) 위(#dotSvgFront)에 그려질 안쪽 디테일 선 */
  const detail = $('dotDetail');
  if (detail) detail.innerHTML = pic.detail || '';
  outline.style.transition = 'none';
  outline.style.strokeDashoffset = '0';
  const L = outline.getTotalLength();
  const pts = [];
  const N = pic.level || 8;
  for (let i = 0; i < N; i++) {
    let frac = ((pic.start || 0) + i / N) % 1;
    if (frac < 0) frac += 1;
    const p = outline.getPointAtLength(frac * L);
    /* 점 중심이 안전 범위(36~364) 밖으로 나가지 않게 보정 — 오른쪽·왼쪽 테두리에서 동그라미가 잘리지 않음 */
    const px = clamp(p.x, DOT_POINT_MARGIN, 400 - DOT_POINT_MARGIN);
    const py = clamp(p.y, DOT_POINT_MARGIN, 400 - DOT_POINT_MARGIN);
    pts.push({ x: Math.round(px * 10) / 10, y: Math.round(py * 10) / 10, n: i + 1, connected: false });
  }
  outline.dataset.len = String(L);
  buildDotMask(pic.path);
  return pts;
}
function buildDotMask(pathStr) {
  const c = document.createElement('canvas');
  c.width = DOT_MASK_SIZE;
  c.height = DOT_MASK_SIZE;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  let data = null;
  /* 색칠 캔버스 클리핑에 쓸 400 기준 Path2D 마스크 */
  try { mgDot.paintPath = new Path2D(pathStr); } catch (e) { mgDot.paintPath = null; }
  try {
    ctx.save();
    ctx.scale(DOT_MASK_SIZE / 400, DOT_MASK_SIZE / 400);
    ctx.fillStyle = '#000';
    ctx.fill(new Path2D(pathStr));
    ctx.restore();
    data = ctx.getImageData(0, 0, DOT_MASK_SIZE, DOT_MASK_SIZE).data;
  } catch (e) { data = null; }
  const mask = new Uint8Array(DOT_MASK_SIZE * DOT_MASK_SIZE);
  const maskZone = new Uint8Array(DOT_MASK_SIZE * DOT_MASK_SIZE);
  const zoneMask = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  let count = 0;
  const zc = DOT_MASK_SIZE / DOT_ZONES;
  if (data) {
    for (let y = 0; y < DOT_MASK_SIZE; y++) {
      const zy = Math.min(DOT_ZONES - 1, Math.floor(y / zc));
      for (let x = 0; x < DOT_MASK_SIZE; x++) {
        const i = y * DOT_MASK_SIZE + x;
        if (data[i * 4 + 3] > 40) {
          mask[i] = 1;
          count += 1;
          const z = zy * DOT_ZONES + Math.min(DOT_ZONES - 1, Math.floor(x / zc));
          maskZone[i] = z + 1;
          zoneMask[z] += 1;
        }
      }
    }
  }
  mgDot.mask = mask;
  mgDot.maskCount = count;
  mgDot.maskZone = maskZone;
  mgDot.zoneMask = zoneMask;
  mgDot.coverCanvas = document.createElement('canvas');
  mgDot.coverCanvas.width = DOT_MASK_SIZE;
  mgDot.coverCanvas.height = DOT_MASK_SIZE;
  mgDot.coverCtx = mgDot.coverCanvas.getContext('2d', { willReadFrequently: true });
}
/* 그림 내부 Path2D 마스크로 클리핑합니다(외곽선 밖 배경에는 색이 칠해지지 않음).
   Path2D 는 400 viewBox 기준이므로 캔버스 픽셀 크기에 맞춰 scale 한 뒤
   클립 영역을 확정하고, 이후 픽셀 좌표 그리기를 위해 변환만 되돌립니다. */
function clipDotMask(ctx, size) {
  const path = mgDot.paintPath;
  if (!path) return;
  const k = size / 400;
  ctx.save();
  ctx.scale(k, k);
  ctx.clip(path);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function renderDotPoints() {
  const wrap = $('dotPoints');
  const N = mgDot.dots.length || 8;
  wrap.className = 'dot-points' + (N >= 15 ? ' dots-many' : '') + (N >= 20 ? ' dots-max' : '');
  wrap.innerHTML = mgDot.dots.map((d, i) =>
    `<button type="button" class="dot-point dp-${i % 4}" data-n="${d.n}" style="left:${(d.x / 400 * 100).toFixed(2)}%; top:${(d.y / 400 * 100).toFixed(2)}%" aria-label="${d.n}번 점">${d.n}</button>`
  ).join('');
}
function dotPointsPath() {
  const pts = mgDot.dots.filter((d) => d.connected);
  if (pts.length < 2) return '';
  return pts.map((p, i) => (i === 0 ? 'M ' : 'L ') + p.x + ' ' + p.y).join(' ');
}
function updateDotConnections() {
  $('dotPreview').setAttribute('d', dotPointsPath());
  document.querySelectorAll('#dotPoints .dot-point').forEach((b) => {
    const n = Number(b.dataset.n);
    const d = mgDot.dots[n - 1];
    if (d && d.connected) b.classList.add('connected');
    else b.classList.remove('connected');
    if (mgDot.phase === 'connect' && n === mgDot.next) b.classList.add('next');
    else b.classList.remove('next');
  });
  const total = mgDot.total || mgDot.dots.length || 8;
  if (mgDot.phase === 'connect') $('dotProgress').textContent = Math.min(mgDot.connected + 1, total) + ' / ' + total;
}
function dotEventPoint(e) {
  /* SVG(viewBox 400)·캔버스는 테두리 안쪽을 꽉 채우므로, 같은 영역을 차지하는 캔버스 사각형을 기준으로 합니다 */
  const c = $('dotPaint');
  const r = (c && c.getBoundingClientRect && c.getBoundingClientRect().width ? c : $('dotStage')).getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * 400, y: (e.clientY - r.top) / r.height * 400 };
}
function dotNearest(pt) {
  let best = null, bestD = 1e9;
  mgDot.dots.forEach((d) => {
    const dist = Math.hypot(d.x - pt.x, d.y - pt.y);
    if (dist < bestD) { bestD = dist; best = d; }
  });
  return { dot: best, dist: bestD };
}
/* 이어지는 다음 번호 점 하나를 잇습니다. 숫자 음성은 항상 새 say() 로 — 이전 숫자 음성을
   즉시 멈추고(count:k) 바로 읽어 줍니다. (mg-dot 에서는 opts.append 대기열을 쓰지 않습니다) */
function connectDotNext() {
  if (routeNow !== 'mg-dot' || mgDot.phase !== 'connect') return false;
  const n = mgDot.next;
  const d = mgDot.dots[n - 1];
  if (!d) return false;
  d.connected = true;
  mgDot.connected += 1;
  mgDot.next += 1;
  updateDotConnections();
  if (mgDot.connected >= (mgDot.total || mgDot.dots.length || 8)) {
    completeDotOutline();
  } else {
    setMgHint('dotHint', `${n}번 점을 이었어! 다음은 ${mgDot.next}번 점이야.`, 'ok');
    sfx.correct();
    /* 점에 닿는 순간 그 번호를 바로 읽어 줍니다 (하나! 둘! … 일곱!)
       다만 앞 숫자 say() 호출로부터 120ms 안에 다음 점을 지나갔다면, 앞 숫자의 첫 음절이 잘리지 않도록
       끊지 않고 대기열 뒤에 이어 붙여 재생합니다. */
    sayDotCount(n);
  }
  return true;
}
/* 손가락으로 드래그하며 다음 점에 닿는 순간: 앞 숫자 음성을 즉시 끊고 새 숫자를 바로
   재생합니다. 시각적 연결선·강조(updateDotConnections)는 음성 처리와 별개로 이미 그려집니다. */
function sayDotCount(n) {
  const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  const gap = now - (mgDot.lastCountSayAt || 0);
  const key = 'count:' + n;
  /* Web Audio 버퍼(PCM 직결 포함)가 준비돼 재생할 수 있는 기기에서만 빠른 연속 드래그를 대기열로 이어 붙입니다.
     <audio> 폴백 기기(AudioContext 없음·디코딩 불가)에서는 append 대기열이 손가락보다 2~3초 뒤처지므로
     이전 소리를 즉시 끊고 현재 점 숫자만 재생합니다 (append: false). */
  const waReady = waReadyBuffer(key) != null;
  const rapid = waReady && speechAudio.playing && gap < SAY_RAPID_GAP_MS;
  mgDot.lastCountSayAt = now;
  traceAudio('sayDotCount', { n: n, rapid: rapid, gap: Math.round(gap), waReady: waReady });
  if (rapid) say(key, { append: true });
  else say(key);
}
function dragConnectNext() {
  const n = mgDot.next;
  if (connectDotNext()) {
    /* 임시 드래그 선의 시작점을 방금 이은 점으로 옮깁니다 (8번째로 완성되면 정리됨) */
    if (mgDot.phase === 'connect') mgDot.dragFrom = n;
  }
}
/* 점(원)이 포인터가 움직인 선분 a→b 를 스쳐 지나갔는지: 선분과 점 중심 사이의 최단 거리 */
function dotSegDist(px, py, a, b) {
  const vx = b.x - a.x, vy = b.y - a.y;
  const l2 = vx * vx + vy * vy;
  let t = l2 > 0 ? ((px - a.x) * vx + (py - a.y) * vy) / l2 : 0;
  if (t < 0) t = 0; else if (t > 1) t = 1;
  return Math.hypot(px - (a.x + vx * t), py - (a.y + vy * t));
}
const DOT_HIT = 46;       /* 포인터가 점 영역 안에 있는 것으로 보는 반지름 (400 기준) */
const DOT_EDGE_HIT = 42;  /* 빠른 스와이프 보간: 선분이 점을 스쳐 지나는 거리 */
/* 빠른 스와이프로 pointermove 가 띄엄띄엄 들어와도, 이전→현재 포인터 선분이 다음 차례 점을
   스쳐 지나면 차례대로 잇습니다(중간 번호 점을 놓치지 않음). */
function dotConnectAlongSegment(a, b) {
  let guard = 0;
  while (routeNow === 'mg-dot' && mgDot.phase === 'connect' && mgDot.next <= (mgDot.total || mgDot.dots.length || 8) && guard < 8) {
    guard += 1;
    const nd = mgDot.dots[mgDot.next - 1];
    if (!nd || dotSegDist(nd.x, nd.y, a, b) > DOT_EDGE_HIT) break;
    dragConnectNext();
  }
}
function handleDotTap(n) {
  if (routeNow !== 'mg-dot') return;
  if (mgDot.phase !== 'connect') return;
  sfx.tap();
  if (n === mgDot.next) {
    connectDotNext();
  } else {
    const btn = document.querySelector(`#dotPoints .dot-point[data-n="${n}"]`);
    mgShake(btn);
    sfx.try();
    setMgHint('dotHint', `${mgDot.next}번 점을 찾아서 이어 볼까?`, 'hint');
    say('mgDotHint');
  }
}
function onDotPointerDown(e) {
  if (routeNow !== 'mg-dot') return;
  if (mgDot.phase === 'connect') {
    const pt = dotEventPoint(e);
    const near = dotNearest(pt);
    if (!near.dot || near.dist > DOT_HIT) return;
    mgDot.dragFrom = near.dot.n;
    mgDot.dragMoved = false;
    mgDot.dragPrev = pt;
    mgDot.dragConnectedDown = false;
    mgDot.pointerId = e.pointerId;
    try { $('dotStage').setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
    /* 다음 차례 점을 누르는 순간: 이전 숫자 음성을 즉시 멈추고 새 숫자 음성을 바로 재생 */
    if (near.dot.n === mgDot.next) {
      mgDot.dragConnectedDown = true;
      dragConnectNext();
    }
    return;
  }
  if (mgDot.phase === 'color' || mgDot.phase === 'done') {
    if (mgDot.rewarded) return;
    const canvas = $('dotPaint');
    if (e.target !== canvas) return;
    const p = dotCanvasNorm(e);
    mgDot.drawing = true;
    mgDot.pointerId = e.pointerId;
    mgDot.cur = { color: mgDot.color, eraser: mgDot.tool === 'eraser', pts: [p] };
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    drawDotDot(mgDot.cur, p);
    scheduleDotProgress();
    e.preventDefault();
  }
}
function onDotPointerMove(e) {
  if (routeNow !== 'mg-dot') return;
  if (mgDot.phase === 'connect') {
    if (mgDot.dragFrom == null) return;
    if (mgDot.pointerId != null && e.pointerId !== mgDot.pointerId) return;
    const pt = dotEventPoint(e);
    const prevPt = mgDot.dragPrev || pt;
    mgDot.dragPrev = pt;
    const from = mgDot.dots[mgDot.dragFrom - 1];
    if (from) {
      if (Math.hypot(pt.x - from.x, pt.y - from.y) > 16) mgDot.dragMoved = true;
    }
    if (mgDot.dragMoved && mgDot.phase === 'connect' && mgDot.next <= (mgDot.total || mgDot.dots.length || 8)) {
      /* 1) 빠른 스와이프 보간: 이전→현재 포인터 선분이 다음 차례 점을 스쳐 지나면 잇기
         2) 지금 포인터가 다음 차례 점 영역 안이면 잇기 — 점을 이으면 다음 점으로 계속 검사 */
      dotConnectAlongSegment(prevPt, pt);
      let guard = 0;
      while (routeNow === 'mg-dot' && mgDot.phase === 'connect' && mgDot.next <= (mgDot.total || mgDot.dots.length || 8) && guard < 8) {
        guard += 1;
        const nd = mgDot.dots[mgDot.next - 1];
        if (!nd || Math.hypot(pt.x - nd.x, pt.y - nd.y) > DOT_HIT) break;
        dragConnectNext();
      }
    }
    /* 임시 드래그 선은 방금 이어진 마지막 점(또는 누른 점)에서 손가락 위치까지 */
    if (mgDot.phase === 'connect' && mgDot.dragFrom != null) {
      const anchor = mgDot.dots[mgDot.dragFrom - 1];
      if (anchor) $('dotDrag').setAttribute('d', `M ${anchor.x} ${anchor.y} L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    }
    return;
  }
  if (!mgDot.drawing || !mgDot.cur) return;
  /* 합쳐진(coalesced) 포인터 이벤트까지 이어 그어 빠른 드래그에서도 선이 끊기지 않게 */
  let list = null;
  try {
    if (typeof e.getCoalescedEvents === 'function') {
      const ce = e.getCoalescedEvents();
      if (ce && ce.length) list = ce;
    }
  } catch (err) { list = null; }
  if (!list || !list.length) list = [e];
  for (let i = 0; i < list.length; i++) {
    const p = dotCanvasNorm(list[i]);
    const prev = mgDot.cur.pts[mgDot.cur.pts.length - 1];
    mgDot.cur.pts.push(p);
    if (prev) drawDotSegment(mgDot.cur, prev, p); else drawDotDot(mgDot.cur, p);
  }
  scheduleDotProgress();
}
function onDotPointerUp(e) {
  if (routeNow !== 'mg-dot') return;
  if (mgDot.phase === 'connect') {
    if (mgDot.dragFrom == null) return;
    if (mgDot.pointerId != null && e.pointerId !== mgDot.pointerId) return;
    const fromN = mgDot.dragFrom;
    const moved = mgDot.dragMoved;
    const connectedDown = mgDot.dragConnectedDown;
    mgDot.dragFrom = null;
    mgDot.dragMoved = false;
    mgDot.dragPrev = null;
    mgDot.dragConnectedDown = false;
    mgDot.pointerId = null;
    $('dotDrag').setAttribute('d', '');
    mgDot.lastTapAt = performance.now();
    if (!moved) { if (!connectedDown) handleDotTap(fromN); return; }
    /* 손을 뗀 자리가 다음 차례 점 위이면 그 점도 이어서 잇습니다 (허공이면 아무 일도 없음) */
    const pt = dotEventPoint(e);
    let guard = 0;
    while (routeNow === 'mg-dot' && mgDot.phase === 'connect' && mgDot.next <= (mgDot.total || mgDot.dots.length || 8) && guard < 8) {
      guard += 1;
      const nd = mgDot.dots[mgDot.next - 1];
      if (!nd || Math.hypot(pt.x - nd.x, pt.y - nd.y) > DOT_HIT) break;
      dragConnectNext();
    }
    return;
  }
  if (mgDot.drawing && mgDot.cur) {
    mgDot.drawing = false;
    if (mgDot.cur.pts.length) {
      mgDot.strokes.push(mgDot.cur);
    }
    mgDot.cur = null;
    mgDot.pointerId = null;
    updateDotProgress();
  }
}
function dotCanvasNorm(e) {
  const c = $('dotPaint');
  const r = (c && c.getBoundingClientRect && c.getBoundingClientRect().width ? c : $('dotStage')).getBoundingClientRect();
  return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) };
}
function dotPaintCtx() {
  const c = $('dotPaint');
  if (!c) return null;
  const ctx = c.getContext('2d');
  return ctx;
}
function fitDotCanvas() {
  const c = $('dotPaint');
  const stage = $('dotStage');
  if (!c || !stage) return;
  /* 캔버스는 테두리 안쪽을 꽉 채우므로, SVG(viewBox 400)와 같은 영역인 캔버스 자체 크기를 기준으로 합니다.
     DPR 이 바뀌어도 마스크(Painting Path2D)가 같은 비율로 scale 되어 정확히 일치합니다. */
  const canvasRect = c.getBoundingClientRect();
  const stageRect = stage.getBoundingClientRect();
  const w = canvasRect.width || Math.max(0, stageRect.width - 8);
  const h = canvasRect.height || Math.max(0, stageRect.height - 8);
  const size = Math.round(Math.min(w, h));
  if (size <= 0) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const px = Math.round(size * dpr);
  if (c.width !== px || c.height !== px) { c.width = px; c.height = px; }
  dotRedrawAll();
}
function dotRedrawAll() {
  const c = $('dotPaint');
  if (!c) return;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  const S = c.width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  mgDot.strokes.forEach((st) => {
    const next = st.pts;
    if (!next || !next.length) return;
    ctx.save();
    clipDotMask(ctx, S);  /* 그림 내부(Path2D 마스크)만 칠해지도록 클리핑 */
    ctx.globalCompositeOperation = st.eraser ? 'destination-out' : 'source-over';
    ctx.strokeStyle = st.color || '#000';
    ctx.fillStyle = st.color || '#000';
    ctx.lineWidth = Math.max(2, S * DOT_BRUSH);
    if (next.length === 1) {
      ctx.beginPath();
      ctx.arc(next[0].x * S, next[0].y * S, Math.max(1, S * DOT_BRUSH / 2), 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(next[0].x * S, next[0].y * S);
      for (let i = 1; i < next.length; i++) ctx.lineTo(next[i].x * S, next[i].y * S);
      ctx.stroke();
    }
    ctx.restore();
  });
  // 작은 커버리지 캔버스도 같은 획으로 다시 그림 (같은 마스크로 클리핑)
  if (mgDot.coverCtx) {
    const cc = mgDot.coverCanvas;
    const ctx2 = mgDot.coverCtx;
    ctx2.clearRect(0, 0, cc.width, cc.height);
    ctx2.lineCap = 'round';
    ctx2.lineJoin = 'round';
    mgDot.strokes.forEach((st) => {
      const pts = st.pts;
      if (!pts || !pts.length) return;
      ctx2.save();
      clipDotMask(ctx2, cc.width);
      ctx2.globalCompositeOperation = st.eraser ? 'destination-out' : 'source-over';
      ctx2.strokeStyle = st.color || '#000';
      ctx2.fillStyle = st.color || '#000';
      ctx2.lineWidth = Math.max(1.5, cc.width * DOT_BRUSH);
      if (pts.length === 1) {
        ctx2.beginPath();
        ctx2.arc(pts[0].x * cc.width, pts[0].y * cc.height, Math.max(1, cc.width * DOT_BRUSH / 2), 0, Math.PI * 2);
        ctx2.fill();
      } else {
        ctx2.beginPath();
        ctx2.moveTo(pts[0].x * cc.width, pts[0].y * cc.height);
        for (let i = 1; i < pts.length; i++) ctx2.lineTo(pts[i].x * cc.width, pts[i].y * cc.height);
        ctx2.stroke();
      }
      ctx2.restore();
    });
  }
}
function dotDrawOn(ctx, size, st, a, b) {
  if (!ctx) return;
  ctx.save();
  clipDotMask(ctx, size);  /* 그림 내부(Path2D 마스크)만 칠해지도록 클리핑 */
  ctx.globalCompositeOperation = st.eraser ? 'destination-out' : 'source-over';
  ctx.strokeStyle = st.color || '#000';
  ctx.fillStyle = st.color || '#000';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(1.5, size * DOT_BRUSH);
  ctx.beginPath();
  ctx.moveTo(a.x * size, a.y * size);
  ctx.lineTo(b.x * size, b.y * size);
  ctx.stroke();
  ctx.restore();
}
function drawDotDot(st, p) {
  const c = $('dotPaint');
  if (!c) return;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.save();
    clipDotMask(ctx, c.width);  /* 그림 내부(Path2D 마스크)만 칠해지도록 클리핑 */
    ctx.globalCompositeOperation = st.eraser ? 'destination-out' : 'source-over';
    ctx.fillStyle = st.color || '#000';
    ctx.beginPath();
    ctx.arc(p.x * c.width, p.y * c.height, c.width * DOT_BRUSH / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (mgDot.coverCtx) dotDrawOn(mgDot.coverCtx, mgDot.coverCanvas.width, st, p, p);
}
function drawDotSegment(st, a, b) {
  const c = $('dotPaint');
  if (!c) return;
  const ctx = c.getContext('2d');
  if (ctx) dotDrawOn(ctx, c.width, st, a, b);
  if (mgDot.coverCtx) dotDrawOn(mgDot.coverCtx, mgDot.coverCanvas.width, st, a, b);
}
function clearDotPaint() {
  mgDot.strokes = [];
  mgDot.cur = null;
  const c = $('dotPaint');
  if (c) {
    const ctx = c.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, c.width, c.height);
  }
  if (mgDot.coverCtx) mgDot.coverCtx.clearRect(0, 0, mgDot.coverCanvas.width, mgDot.coverCanvas.height);
  mgDot.cover = 0;
  mgDot.stats = null;
  if (dotProgressTimer) { clearTimeout(dotProgressTimer); dotProgressTimer = 0; }
  setDotProgressUI(0, false);
}
function buildDotPalette() {
  const wrap = $('dotPalette');
  if (!wrap || wrap.dataset.built === '1') { syncDotPalette(); return; }
  wrap.dataset.built = '1';
  wrap.innerHTML = DOT_COLORS.map((c) =>
    `<button type="button" class="dot-swatch" data-c="${c.c}" style="background:${c.c}" aria-label="${c.n} 색깔"></button>`
  ).join('');
  syncDotPalette();
}
function syncDotPalette() {
  document.querySelectorAll('#dotPalette .dot-swatch').forEach((b) => {
    b.classList.toggle('selected', mgDot.tool === 'pen' && b.dataset.c === mgDot.color);
  });
  const er = $('dotEraser');
  if (er) {
    er.classList.toggle('selected', mgDot.tool === 'eraser');
    er.setAttribute('aria-pressed', mgDot.tool === 'eraser' ? 'true' : 'false');
  }
}
function onDotSwatch(btn) {
  if (routeNow !== 'mg-dot') return;
  sfx.tap();
  mgDot.tool = 'pen';
  mgDot.color = btn.dataset.c;
  syncDotPalette();
}
function onDotEraser() {
  if (routeNow !== 'mg-dot') return;
  sfx.tap();
  mgDot.tool = mgDot.tool === 'eraser' ? 'pen' : 'eraser';
  syncDotPalette();
}
function onDotReset() {
  if (routeNow !== 'mg-dot') return;
  if (mgDot.phase !== 'color' && mgDot.phase !== 'done') return;
  sfx.tap();
  clearDotPaint();
  setMgHint('dotHint', '깨끗한 종이가 됐어! 색깔을 골라 다시 칠해 보자!', '');
}
function completeDotOutline() {
  if (mgDot.phase !== 'connect') return;
  const total = mgDot.total || mgDot.dots.length || 8;
  mgDot.phase = 'color';
  mgDot.next = total + 1;
  /* 드래그 도중 8번째 점에서 완성된 경우, 임시 드래그 상태를 여기서 정리합니다 */
  mgDot.dragFrom = null;
  mgDot.dragMoved = false;
  mgDot.dragPrev = null;
  mgDot.dragConnectedDown = false;
  mgDot.pointerId = null;
  $('dotDrag').setAttribute('d', '');
  const outline = $('dotOutline');
  const L = Number(outline.dataset.len) || 1000;
  $('dotStage').classList.add('coloring');
  $('dotPoints').classList.add('faded');
  updateDotConnections();
  $('dotPreview').setAttribute('d', '');
  $('dotProgress').textContent = '색칠하기';
  $('dotPrompt').textContent = '이제 색칠해 보자!';
  $('dotDoneBadge').hidden = false;
  $('dotTools').hidden = false;
  outline.style.transition = 'none';
  outline.style.strokeDasharray = L + ' ' + L;
  outline.style.strokeDashoffset = String(L);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      outline.style.transition = 'stroke-dashoffset 1s ease';
      outline.style.strokeDashoffset = '0';
    });
  });
  sfx.correct(); sfx.star();
  /* 8번째 점: "여덟!"에 이어서 완성 안내가 자연스럽게 이어집니다.
     빠른 연속 드래그에서는 앞 숫자(count:1..7)가 아직 재생/대기 중이므로 append 로 이어 붙여
     앞 숫자들이 끊기지 않고 차례대로 끝까지 재생된 뒤 완성 안내가 나오게 합니다. */
  say([{ clip: 'count:' + total }, { pause: 150 }, { clip: 'mgDotOutline' }], { append: true });
  setMgHint('dotHint', '색깔을 골라 그림을 쓱쓱 칠해 보고, 다 칠하면 "다 칠했어!"를 눌러 줘!', 'ok');
  updateDotProgress();
}
/* 색칠 진행 UI: 색칠한 정도(퍼센트) 막대를 갱신합니다 */
function setDotProgressUI(pct, done) {
  const v = Math.max(0, Math.min(100, Math.round(pct)));
  const row = $('dotCover');
  const fill = $('dotCoverFill');
  const pctEl = $('dotCoverPct');
  if (fill) fill.style.width = v + '%';
  if (pctEl) pctEl.textContent = v + '%';
  if (row) {
    row.setAttribute('aria-valuenow', String(v));
    row.classList.toggle('done', !!done);
  }
}
let dotProgressTimer = 0;
/* 진행률 측정: 커버리지 캔버스에서 "마스크 내부(외곽선·배경 제외)" 픽셀만 샘플링해
   1) 전체 색칠 비율(내부 픽셀의 35% 이상) AND 2) 3×3 구역 중 마스크가 있는 유효 구역의
   50% 이상이 구역별 20% 이상 칠해졌는지를 함께 판정합니다. */
function computeDotStats() {
  const size = DOT_MASK_SIZE;
  const fallback = { coverage: 0, validZones: 0, coveredZones: 0, ratio: 0, ok: false };
  if (!mgDot.mask || !mgDot.maskCount || !mgDot.coverCtx) return fallback;
  let data;
  try { data = mgDot.coverCtx.getImageData(0, 0, size, size).data; } catch (e) { return fallback; }
  const mask = mgDot.mask;
  const zoneOf = mgDot.maskZone;
  const zc = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  let colored = 0;
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue;
    if (data[i * 4 + 3] > 40) {
      colored += 1;
      const z = zoneOf ? zoneOf[i] - 1 : 0;
      if (z >= 0 && z < 9) zc[z] += 1;
    }
  }
  const coverage = mgDot.maskCount ? colored / mgDot.maskCount : 0;
  const minZone = Math.max(40, Math.round(mgDot.maskCount * 0.02));
  let valid = 0, covered = 0;
  for (let z = 0; z < 9; z++) {
    const mc = mgDot.zoneMask ? mgDot.zoneMask[z] : 0;
    if (mc < minZone) continue;
    valid += 1;
    if (zc[z] / mc >= DOT_ZONE_GOAL) covered += 1;
  }
  const ok = coverage >= DOT_COVER_GOAL && valid > 0 && covered >= Math.ceil(valid * DOT_ZONE_MAJORITY);
  return { coverage: coverage, validZones: valid, coveredZones: covered, ratio: valid ? covered / valid : 0, ok: ok };
}
function updateDotProgress() {
  const st = computeDotStats();
  mgDot.stats = st;
  mgDot.cover = st.coverage;
  setDotProgressUI(st.coverage * 100, st.ok);
  return st;
}
function scheduleDotProgress() {
  if (mgDot.phase !== 'color' && mgDot.phase !== 'done') return;
  if (dotProgressTimer) return;
  dotProgressTimer = setTimeout(() => {
    dotProgressTimer = 0;
    if (routeNow === 'mg-dot' && (mgDot.phase === 'color' || mgDot.phase === 'done')) updateDotProgress();
  }, 140);
}
function computeDotCoverage() {
  return computeDotStats().coverage;
}
function onDotFinish() {
  if (routeNow !== 'mg-dot') return;
  if (mgDot.phase !== 'color' && mgDot.phase !== 'done') return;
  if (mgDot.rewarded) return;
  sfx.tap();
  const st = updateDotProgress();
  if (st.ok) {
    completeDotColor();
  } else {
    sfx.try();
    setMgHint('dotHint', '조금만 더 칠해 볼까? 색깔을 골라 쓱쓱 칠해 보자!', 'hint');
    say('mgDotMore');
  }
}
function completeDotColor() {
  if (mgDot.rewarded) return;
  mgDot.rewarded = true;
  mgDot.phase = 'done';
  const epoch = mgDot.epoch;
  const pic = mgDot.pic;
  say('mgDotDone');
  sfx.win(); sfx.star();
  const g = grantReward('rainbow');
  setDotProgressUI(100, true);
  $('dotPrompt').textContent = `다 칠했어! 멋진 ${pic.name} 그림이야!`;
  $('dotProgress').textContent = '완성!';
  setMgHint('dotHint', `다 칠했어! 멋진 ${pic.name} 그림이 완성됐어!`, 'ok');
  later(() => {
    if (epoch !== mgDot.epoch || routeNow !== 'mg-dot') return;
    showReward({
      char: 'dino',
      title: `다 칠했어! 멋진 ${pic.name} 그림이야!`,
      sub: g.sub,
      stickerId: 'rainbow',
      newSticker: g.isNew,
      buttons: [
        { label: '다음 그림', cls: 'primary', span: true, fn: () => { if (routeNow === 'mg-dot') enterDot(mgDot.picIdx + 1); } },
        { label: '숫자 놀이', cls: 'secondary', fn: () => go('numbers') },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 1100);
}
function dotListen() {
  if (routeNow !== 'mg-dot') return;
  sfx.tap();
  if (mgDot.phase === 'connect') say('mgDotIntro');
  else say('mgDotOutline');
}

const COLORING_PAGES = [
  { id: "dino", name: "공룡", cat: "동물", path: "M 46 213 C 72.6 193.5 100.9 181.1 127.4 172.3 L 134.5 135.1 L 154 156.3 L 175.2 120.9 L 196.5 149.2 L 215.9 122.7 L 235.4 145.7 C 242.5 103.2 263.7 78.4 290.3 74.9 C 325.7 73.1 354 103.2 354 140.4 C 354 172.3 329.2 195.3 295.6 200.6 C 288.5 202.3 281.4 213 276.1 225.4 C 279.7 243.1 279.7 262.5 269 276.7 C 274.3 287.3 272.6 305 262 315.6 C 253.1 326.3 231.9 328 219.5 320.9 C 212.4 315.6 210.6 306.8 212.4 297.9 L 196.5 297.9 C 196.5 312.1 185.8 324.5 168.1 324.5 C 152.2 324.5 139.8 313.9 139.8 299.7 C 122.1 283.8 113.3 262.5 115 239.5 C 95.6 236 70.8 227.1 46 213 Z", detail: "<path class=\"dot-detail-line\" d=\"M 291.2 115.6 A 11.5 11.5 0 1 1 314.2 115.6 A 11.5 11.5 0 1 1 291.2 115.6 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 300 117.4 A 4.4 4.4 0 1 1 308.9 117.4 A 4.4 4.4 0 1 1 300 117.4 Z\"/><path class=\"dot-detail-line\" d=\"M 302.7 159.9 Q 318.6 172.3 334.5 158.1\"/><path class=\"dot-detail-line\" d=\"M 141.6 225.4 Q 187.6 246.6 240.7 218.3\"/><path class=\"dot-detail-line\" d=\"M 132.7 253.7 Q 187.6 278.5 247.8 248.4\"/><path class=\"dot-detail-line\" d=\"M 139.8 282 Q 191.1 305 246 276.7\"/><path class=\"dot-detail-line\" d=\"M 240.7 214.7 Q 258.4 225.4 251.3 243.1\"/><path class=\"dot-detail-line\" d=\"M 161.1 301.5 L 158.4 313.9\"/><path class=\"dot-detail-line\" d=\"M 179.6 301.5 L 181.4 313.9\"/><path class=\"dot-detail-line\" d=\"M 228.3 299.7 L 227.4 313.9\"/><path class=\"dot-detail-line\" d=\"M 248.7 301.5 L 250.4 313.9\"/>" },
  { id: "ball", name: "축구공", cat: "운동", path: "M 200 50 A 150 150 0 1 1 199.99 350 A 150 150 0 1 1 200 50 Z", detail: "<path class=\"dot-detail-line\" d=\"M 200 145 L 252.3 183 L 232.3 244.5 L 167.7 244.5 L 147.7 183 Z\"/><path class=\"dot-detail-line\" d=\"M 200 145 L 200 50\"/><path class=\"dot-detail-line\" d=\"M 252.3 183 L 342.7 153.6\"/><path class=\"dot-detail-line\" d=\"M 232.3 244.5 L 288.2 321.4\"/><path class=\"dot-detail-line\" d=\"M 167.7 244.5 L 111.8 321.4\"/><path class=\"dot-detail-line\" d=\"M 147.7 183 L 57.3 153.6\"/><path class=\"dot-detail-line\" d=\"M 237 149 L 221.8 102.1 L 261.7 73.1 L 301.7 102.1 L 286.4 149 Z\"/><path class=\"dot-detail-line\" d=\"M 259.9 219.5 L 299.9 190.4 L 339.8 219.5 L 324.5 266.4 L 275.2 266.4 Z\"/><path class=\"dot-detail-line\" d=\"M 200 263 L 239.9 292 L 224.7 339 L 175.3 339 L 160.1 292 Z\"/><path class=\"dot-detail-line\" d=\"M 140.1 219.5 L 124.8 266.4 L 75.5 266.4 L 60.2 219.5 L 100.1 190.4 Z\"/><path class=\"dot-detail-line\" d=\"M 163 149 L 113.6 149 L 98.3 102.1 L 138.3 73.1 L 178.2 102.1 Z\"/>" },
  { id: "car", name: "자동차", cat: "탈것", path: "M 46 248.8 L 46 218 C 46 197.4 61.4 187.2 85.4 183.7 L 112.8 180.3 C 136.7 129 184.6 110.1 241.1 110.1 C 287.3 110.1 318.1 135.8 335.3 173.5 L 345.5 187.2 C 354.1 192.3 355.8 206 352.4 218 L 349 248.8 L 316.4 248.8 A 41.1 41.1 0 1 1 234.3 248.8 L 136.7 248.8 A 41.1 41.1 0 1 1 54.6 248.8 Z", detail: "<path class=\"dot-detail-line\" d=\"M 147 175.2 L 164.1 141 L 215.4 127.3 L 218.9 175.2 Z\"/><path class=\"dot-detail-line\" d=\"M 232.6 175.2 L 237.7 129 L 273.6 132.4 L 314.7 168.3 L 310.4 175.2 Z\"/><path class=\"dot-detail-line\" d=\"M 225.7 182 L 224 236.8\"/><path class=\"dot-detail-line\" d=\"M 143.6 183.7 L 140.1 235.1\"/><path class=\"dot-detail-line\" d=\"M 237.7 195.7 L 256.5 195.7\"/><path class=\"dot-detail-line\" d=\"M 152.1 197.4 L 170.9 197.4\"/><path class=\"dot-detail-line\" d=\"M 72.5 248.8 A 23.1 23.1 0 1 1 118.7 248.8 A 23.1 23.1 0 1 1 72.5 248.8 Z\"/><path class=\"dot-detail-line\" d=\"M 252.2 248.8 A 23.1 23.1 0 1 1 298.5 248.8 A 23.1 23.1 0 1 1 252.2 248.8 Z\"/><path class=\"dot-detail-line\" d=\"M 86.2 248.8 A 9.4 9.4 0 1 1 105 248.8 A 9.4 9.4 0 1 1 86.2 248.8 Z\"/><path class=\"dot-detail-line\" d=\"M 265.9 248.8 A 9.4 9.4 0 1 1 284.8 248.8 A 9.4 9.4 0 1 1 265.9 248.8 Z\"/><path class=\"dot-detail-line\" d=\"M 328.4 200.9 A 7.7 7.7 0 1 1 343.8 200.9 A 7.7 7.7 0 1 1 328.4 200.9 Z\"/>" },
  { id: "train", name: "기차", cat: "탈것", path: "M 52 176 L 214 176 C 226.2 176 236 185.8 236 198 L 236 266 C 236 278.2 226.2 288 214 288 L 52 288 C 39.8 288 30 278.2 30 266 L 30 198 C 30 185.8 39.8 176 52 176 ZM 246 116 L 350 116 C 361 116 370 125 370 136 L 370 268 C 370 279 361 288 350 288 L 246 288 C 235 288 226 279 226 268 L 226 136 C 226 125 235 116 246 116 ZM 228 92 L 368 92 C 375.7 92 382 98.3 382 106 L 382 114 C 382 121.7 375.7 128 368 128 L 228 128 C 220.3 128 214 121.7 214 114 L 214 106 C 214 98.3 220.3 92 228 92 ZM 80 112 L 106 112 C 111.5 112 116 116.5 116 122 L 116 172 C 116 177.5 111.5 182 106 182 L 80 182 C 74.5 182 70 177.5 70 172 L 70 122 C 70 116.5 74.5 112 80 112 ZM 67 94 L 119 94 C 125.1 94 130 98.9 130 105 L 130 109 C 130 115.1 125.1 120 119 120 L 67 120 C 60.9 120 56 115.1 56 109 L 56 105 C 56 98.9 60.9 94 67 94 ZM 70 300 A 38 38 0 1 1 146 300 A 38 38 0 1 1 70 300 ZM 156 300 A 38 38 0 1 1 232 300 A 38 38 0 1 1 156 300 ZM 274 300 A 26 26 0 1 1 326 300 A 26 26 0 1 1 274 300 Z", detail: "<path class=\"dot-detail-line\" d=\"M 264 140 L 332 140 C 338.6 140 344 145.4 344 152 L 344 194 C 344 200.6 338.6 206 332 206 L 264 206 C 257.4 206 252 200.6 252 194 L 252 152 C 252 145.4 257.4 140 264 140 Z\"/><path class=\"dot-detail-line\" d=\"M 298 140 L 298 206\"/><path class=\"dot-detail-line\" d=\"M 84 190 L 84 274\"/><path class=\"dot-detail-line\" d=\"M 140 190 L 140 274\"/><path class=\"dot-detail-line\" d=\"M 196 190 L 196 274\"/><path class=\"dot-detail-line\" d=\"M 91 300 A 17 17 0 1 1 125 300 A 17 17 0 1 1 91 300 Z\"/><path class=\"dot-detail-line\" d=\"M 177 300 A 17 17 0 1 1 211 300 A 17 17 0 1 1 177 300 Z\"/><path class=\"dot-detail-line\" d=\"M 289 300 A 11 11 0 1 1 311 300 A 11 11 0 1 1 289 300 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 296 300 A 4 4 0 1 1 304 300 A 4 4 0 1 1 296 300 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 225 208 A 11 11 0 1 1 247 208 A 11 11 0 1 1 225 208 Z\"/><path class=\"dot-detail-line\" d=\"M 26 344 L 374 344\"/><path class=\"dot-detail-line\" d=\"M 44 352 L 356 352\"/><path class=\"dot-detail-line\" d=\"M 71 64 A 15 15 0 1 1 101 64 A 15 15 0 1 1 71 64 Z\"/><path class=\"dot-detail-line\" d=\"M 99 46 A 19 19 0 1 1 137 46 A 19 19 0 1 1 99 46 Z\"/><path class=\"dot-detail-line\" d=\"M 141 40 A 13 13 0 1 1 167 40 A 13 13 0 1 1 141 40 Z\"/><path class=\"dot-detail-line\" d=\"M 46 210 L 230 210\"/><path class=\"dot-detail-line\" d=\"M 46 250 L 230 250\"/>" },
  { id: "excavator", name: "포크레인", cat: "탈것", path: "M 63 282 L 249 282 C 263.9 282 276 294.1 276 309 L 276 309 C 276 323.9 263.9 336 249 336 L 63 336 C 48.1 336 36 323.9 36 309 L 36 309 C 36 294.1 48.1 282 63 282 ZM 132 198 L 244 198 C 255 198 264 207 264 218 L 264 272 C 264 283 255 292 244 292 L 132 292 C 121 292 112 283 112 272 L 112 218 C 112 207 121 198 132 198 ZM 192 126 L 252 126 C 260.8 126 268 133.2 268 142 L 268 214 C 268 222.8 260.8 230 252 230 L 192 230 C 183.2 230 176 222.8 176 214 L 176 142 C 176 133.2 183.2 126 192 126 ZM 214 214 L 338 128 L 362 158 L 250 258 ZM 342 156 L 394 194 L 370 218 L 322 176 ZM 356 214 L 398 228 L 388 282 L 340 268 Z", detail: "<path class=\"dot-detail-line\" d=\"M 203 142 L 241 142 C 246 142 250 146 250 151 L 250 179 C 250 184 246 188 241 188 L 203 188 C 198 188 194 184 194 179 L 194 151 C 194 146 198 142 203 142 Z\"/><path class=\"dot-detail-line\" d=\"M 222 142 L 222 188\"/><path class=\"dot-detail-line\" d=\"M 58 309 A 18 18 0 1 1 94 309 A 18 18 0 1 1 58 309 Z\"/><path class=\"dot-detail-line\" d=\"M 102 309 A 18 18 0 1 1 138 309 A 18 18 0 1 1 102 309 Z\"/><path class=\"dot-detail-line\" d=\"M 146 309 A 18 18 0 1 1 182 309 A 18 18 0 1 1 146 309 Z\"/><path class=\"dot-detail-line\" d=\"M 190 309 A 18 18 0 1 1 226 309 A 18 18 0 1 1 190 309 Z\"/><path class=\"dot-detail-line\" d=\"M 226 309 A 18 18 0 1 1 262 309 A 18 18 0 1 1 226 309 Z\"/><path class=\"dot-detail-line\" d=\"M 215 232 A 13 13 0 1 1 241 232 A 13 13 0 1 1 215 232 Z\"/><path class=\"dot-detail-line\" d=\"M 332 160 A 12 12 0 1 1 356 160 A 12 12 0 1 1 332 160 Z\"/><path class=\"dot-detail-line\" d=\"M 372 232 L 392 236\"/><path class=\"dot-detail-line\" d=\"M 366 250 L 388 254\"/><path class=\"dot-detail-line\" d=\"M 360 266 L 382 272\"/><path class=\"dot-detail-line\" d=\"M 150 226 L 236 226\"/><path class=\"dot-detail-line\" d=\"M 196.1 220.4 A 34 34 0 0 1 259.9 220.4\"/>" },
  { id: "firetruck", name: "소방차", cat: "탈것", path: "M 50 186 L 248 186 C 259 186 268 195 268 206 L 268 284 C 268 295 259 304 248 304 L 50 304 C 39 304 30 295 30 284 L 30 206 C 30 195 39 186 50 186 ZM 270 136 L 352 136 C 364.2 136 374 145.8 374 158 L 374 282 C 374 294.2 364.2 304 352 304 L 270 304 C 257.8 304 248 294.2 248 282 L 248 158 C 248 145.8 257.8 136 270 136 ZM 304 110 L 328 110 C 334.6 110 340 115.4 340 122 L 340 126 C 340 132.6 334.6 138 328 138 L 304 138 C 297.4 138 292 132.6 292 126 L 292 122 C 292 115.4 297.4 110 304 110 ZM 66 308 A 36 36 0 1 1 138 308 A 36 36 0 1 1 66 308 ZM 266 308 A 36 36 0 1 1 338 308 A 36 36 0 1 1 266 308 Z", detail: "<path class=\"dot-detail-line\" d=\"M 280 158 L 340 158 C 345.5 158 350 162.5 350 168 L 350 202 C 350 207.5 345.5 212 340 212 L 280 212 C 274.5 212 270 207.5 270 202 L 270 168 C 270 162.5 274.5 158 280 158 Z\"/><path class=\"dot-detail-line\" d=\"M 310 158 L 310 212\"/><path class=\"dot-detail-line\" d=\"M 50 230 L 246 230\"/><path class=\"dot-detail-line\" d=\"M 50 262 L 246 262\"/><path class=\"dot-detail-line\" d=\"M 60 160 L 258 116\"/><path class=\"dot-detail-line\" d=\"M 60 180 L 258 138\"/><path class=\"dot-detail-line\" d=\"M 92 166 L 98 184\"/><path class=\"dot-detail-line\" d=\"M 132 154 L 138 172\"/><path class=\"dot-detail-line\" d=\"M 172 144 L 178 162\"/><path class=\"dot-detail-line\" d=\"M 212 132 L 218 150\"/><path class=\"dot-detail-line\" d=\"M 86 308 A 16 16 0 1 1 118 308 A 16 16 0 1 1 86 308 Z\"/><path class=\"dot-detail-line\" d=\"M 286 308 A 16 16 0 1 1 318 308 A 16 16 0 1 1 286 308 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 97 308 A 5 5 0 1 1 107 308 A 5 5 0 1 1 97 308 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 297 308 A 5 5 0 1 1 307 308 A 5 5 0 1 1 297 308 Z\"/><path class=\"dot-detail-line\" d=\"M 350 244 A 10 10 0 1 1 370 244 A 10 10 0 1 1 350 244 Z\"/><path class=\"dot-detail-line\" d=\"M 46 196 L 234 196 C 237.3 196 240 198.7 240 202 L 240 206 C 240 209.3 237.3 212 234 212 L 46 212 C 42.7 212 40 209.3 40 206 L 40 202 C 40 198.7 42.7 196 46 196 Z\"/>" },
  { id: "plane", name: "비행기", cat: "탈것", path: "M 46 212 A 150 46 0 1 1 346 212 A 150 46 0 1 1 46 212 ZM 150 190 L 74 86 L 128 86 L 232 190 ZM 232 234 L 134 338 L 80 338 L 150 234 ZM 300 186 L 360 118 L 378 146 L 342 204 ZM 318 222 L 382 250 L 360 270 L 304 246 ZM 14 212 A 34 34 0 1 1 82 212 A 34 34 0 1 1 14 212 Z", detail: "<path class=\"dot-detail-line\" d=\"M 28 212 A 20 20 0 1 1 68 212 A 20 20 0 1 1 28 212 Z\"/><path class=\"dot-detail-line\" d=\"M 48 178 L 48 246\"/><path class=\"dot-detail-line\" d=\"M 14 212 L 82 212\"/><path class=\"dot-detail-line\" d=\"M 109 196 A 11 11 0 1 1 131 196 A 11 11 0 1 1 109 196 Z\"/><path class=\"dot-detail-line\" d=\"M 147 190 A 11 11 0 1 1 169 190 A 11 11 0 1 1 147 190 Z\"/><path class=\"dot-detail-line\" d=\"M 185 184 A 11 11 0 1 1 207 184 A 11 11 0 1 1 185 184 Z\"/><path class=\"dot-detail-line\" d=\"M 223 178 A 11 11 0 1 1 245 178 A 11 11 0 1 1 223 178 Z\"/><path class=\"dot-detail-line\" d=\"M 150 122 L 210 122\"/><path class=\"dot-detail-line\" d=\"M 168 122 L 192 190\"/><path class=\"dot-detail-line\" d=\"M 156.2 235 A 46 46 0 0 1 156.2 189\"/><path class=\"dot-detail-line\" d=\"M 300 186 L 330 172\"/><path class=\"dot-detail-line\" d=\"M 304 232 L 330 242\"/>" },
  { id: "rocket", name: "로켓", cat: "우주", path: "M 200 26 C 242 66 250 148 242 252 L 158 252 C 150 148 158 66 200 26 ZM 164 272 L 100 312 L 88 286 L 160 196 ZM 240 196 L 312 286 L 300 312 L 236 272 ZM 200 254 C 232 296 226 336 200 374 C 174 336 168 296 200 254 ZM 184 250 L 216 250 C 220.4 250 224 253.6 224 258 L 224 268 C 224 272.4 220.4 276 216 276 L 184 276 C 179.6 276 176 272.4 176 268 L 176 258 C 176 253.6 179.6 250 184 250 Z", detail: "<path class=\"dot-detail-line\" d=\"M 166 138 A 34 34 0 1 1 234 138 A 34 34 0 1 1 166 138 Z\"/><path class=\"dot-detail-line\" d=\"M 181 138 A 19 19 0 1 1 219 138 A 19 19 0 1 1 181 138 Z\"/><path class=\"dot-detail-line\" d=\"M 150 200 L 250 200\"/><path class=\"dot-detail-line\" d=\"M 152 224 L 248 224\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 58 70 A 8 8 0 1 1 74 70 A 8 8 0 1 1 58 70 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 320 58 A 10 10 0 1 1 340 58 A 10 10 0 1 1 320 58 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 69 330 A 7 7 0 1 1 83 330 A 7 7 0 1 1 69 330 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 318 320 A 8 8 0 1 1 334 320 A 8 8 0 1 1 318 320 Z\"/><path class=\"dot-detail-line\" d=\"M 104 292 L 120 300\"/><path class=\"dot-detail-line\" d=\"M 296 292 L 280 300\"/><path class=\"dot-detail-line\" d=\"M 186 320 C 188.3 325 195.3 350 200 350 C 204.7 350 211.7 325 214 320\"/>" },
  { id: "saturn", name: "토성", cat: "우주", path: "M 104 192 A 96 96 0 1 1 296 192 A 96 96 0 1 1 104 192 ZM 37 268.6 A 168 42 -14 1 1 363 187.4 A 168 42 -14 1 1 37 268.6 ZM 66 58 L 72.5 75.1 L 90.7 76 L 76.5 87.4 L 81.3 105 L 66 95 L 50.7 105 L 55.5 87.4 L 41.3 76 L 59.5 75.1 ZM 338 54 L 343.9 69.9 L 360.8 70.6 L 347.5 81.1 L 352.1 97.4 L 338 88 L 323.9 97.4 L 328.5 81.1 L 315.2 70.6 L 332.1 69.9 ZM 340 316 L 345.3 330.7 L 360.9 331.2 L 348.6 340.8 L 352.9 355.8 L 340 347 L 327.1 355.8 L 331.4 340.8 L 319.1 331.2 L 334.7 330.7 ZM 64 322 L 68.7 333.5 L 81.1 334.4 L 71.6 342.5 L 74.6 354.6 L 64 348 L 53.4 354.6 L 56.4 342.5 L 46.9 334.4 L 59.3 333.5 Z", detail: "<path class=\"dot-detail-line\" d=\"M 104 192 A 96 96 0 1 1 296 192 A 96 96 0 1 1 104 192 Z\"/>M 37 268.6 A 168 42 -14 1 1 363 187.4 A 168 42 -14 1 1 37 268.6 Z<path class=\"dot-detail-line\" d=\"M 348.7 259.6 A 152 152 0 0 1 51.3 259.6\"/><path class=\"dot-detail-line\" d=\"M 51.3 196.4 A 152 152 0 0 1 348.7 196.4\"/><path class=\"dot-detail-line\" d=\"M 151 158 A 17 17 0 1 1 185 158 A 17 17 0 1 1 151 158 Z\"/><path class=\"dot-detail-line\" d=\"M 224 204 A 12 12 0 1 1 248 204 A 12 12 0 1 1 224 204 Z\"/><path class=\"dot-detail-line\" d=\"M 161 230 A 9 9 0 1 1 179 230 A 9 9 0 1 1 161 230 Z\"/><path class=\"dot-detail-line\" d=\"M 112 150 C 116.7 143.7 127.7 119.7 140 112 C 152.3 104.3 178.3 105.3 186 104\"/>" },
  { id: "ufo", name: "비행접시", cat: "우주", path: "M 38 232 A 162 44 0 1 1 362 232 A 162 44 0 1 1 38 232 ZM 116 190 A 84 66 0 1 1 284 190 A 84 66 0 1 1 116 190 ZM 186 98 A 14 14 0 1 1 214 98 A 14 14 0 1 1 186 98 ZM 82 300 A 16 16 0 1 1 114 300 A 16 16 0 1 1 82 300 ZM 138 322 A 20 20 0 1 1 178 322 A 20 20 0 1 1 138 322 ZM 222 322 A 20 20 0 1 1 262 322 A 20 20 0 1 1 222 322 ZM 286 300 A 16 16 0 1 1 318 300 A 16 16 0 1 1 286 300 Z", detail: "<path class=\"dot-detail-line\" d=\"M 116 190 A 84 84 0 0 1 284 190\"/><path class=\"dot-detail-line\" d=\"M 200 98 L 200 124\"/><path class=\"dot-detail-line\" d=\"M 174 172 A 26 26 0 1 1 226 172 A 26 26 0 1 1 174 172 Z\"/><path class=\"dot-detail-line\" d=\"M 103 226 A 9 9 0 1 1 121 226 A 9 9 0 1 1 103 226 Z\"/><path class=\"dot-detail-line\" d=\"M 147 242 A 9 9 0 1 1 165 242 A 9 9 0 1 1 147 242 Z\"/><path class=\"dot-detail-line\" d=\"M 191 248 A 9 9 0 1 1 209 248 A 9 9 0 1 1 191 248 Z\"/><path class=\"dot-detail-line\" d=\"M 235 242 A 9 9 0 1 1 253 242 A 9 9 0 1 1 235 242 Z\"/><path class=\"dot-detail-line\" d=\"M 279 226 A 9 9 0 1 1 297 226 A 9 9 0 1 1 279 226 Z\"/><path class=\"dot-detail-line\" d=\"M 88 200 C 95 198 118 189.7 130 188 C 142 186.3 155 189.7 160 190\"/><path class=\"dot-detail-line\" d=\"M 312 200 C 305 198 282 189.7 270 188 C 258 186.3 245 189.7 240 190\"/>" },
  { id: "cat", name: "고양이", cat: "동물", path: "M 78 246 A 122 108 0 1 1 322 246 A 122 108 0 1 1 78 246 ZM 96 196 L 88 66 L 186 146 ZM 214 146 L 312 66 L 304 196 Z", detail: "<path class=\"dot-detail-line\" d=\"M 104 176 L 100 94 L 164 142\"/><path class=\"dot-detail-line\" d=\"M 296 176 L 300 94 L 236 142\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 144 238 A 12 12 0 1 1 168 238 A 12 12 0 1 1 144 238 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 155.8 234.4 A 3.6 3.6 0 1 1 163 234.4 A 3.6 3.6 0 1 1 155.8 234.4 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 232 238 A 12 12 0 1 1 256 238 A 12 12 0 1 1 232 238 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 243.8 234.4 A 3.6 3.6 0 1 1 251 234.4 A 3.6 3.6 0 1 1 243.8 234.4 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 187 272 A 13 9 0 1 1 213 272 A 13 9 0 1 1 187 272 Z\"/><path class=\"dot-detail-line\" d=\"M 164 286 C 170 288.5 188 301.1 200 301.1 C 212 301.1 230 288.5 236 286\"/><path class=\"dot-detail-line\" d=\"M 126 262 L 60 246\"/><path class=\"dot-detail-line\" d=\"M 126 272 L 58 276\"/><path class=\"dot-detail-line\" d=\"M 126 282 L 64 304\"/><path class=\"dot-detail-line\" d=\"M 274 262 L 340 246\"/><path class=\"dot-detail-line\" d=\"M 274 272 L 342 276\"/><path class=\"dot-detail-line\" d=\"M 274 282 L 336 304\"/><path class=\"dot-detail-line\" d=\"M 115 280 A 13 9 0 1 1 141 280 A 13 9 0 1 1 115 280 Z\"/><path class=\"dot-detail-line\" d=\"M 259 280 A 13 9 0 1 1 285 280 A 13 9 0 1 1 259 280 Z\"/>" },
  { id: "dog", name: "강아지", cat: "동물", path: "M 84 244 A 116 104 0 1 1 316 244 A 116 104 0 1 1 84 244 ZM 52.3 204.2 A 46 86 -18 1 1 139.7 175.8 A 46 86 -18 1 1 52.3 204.2 ZM 260.3 175.8 A 46 86 18 1 1 347.7 204.2 A 46 86 18 1 1 260.3 175.8 ZM 134 292 A 66 50 0 1 1 266 292 A 66 50 0 1 1 134 292 Z", detail: "<path class=\"dot-detail-line\" d=\"M 79.2 203.4 A 24 56 -18 1 1 124.8 188.6 A 24 56 -18 1 1 79.2 203.4 Z\"/><path class=\"dot-detail-line\" d=\"M 275.2 188.6 A 24 56 18 1 1 320.8 203.4 A 24 56 18 1 1 275.2 188.6 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 147 224 A 11 11 0 1 1 169 224 A 11 11 0 1 1 147 224 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 157.8 220.7 A 3.3 3.3 0 1 1 164.4 220.7 A 3.3 3.3 0 1 1 157.8 220.7 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 231 224 A 11 11 0 1 1 253 224 A 11 11 0 1 1 231 224 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 241.8 220.7 A 3.3 3.3 0 1 1 248.4 220.7 A 3.3 3.3 0 1 1 241.8 220.7 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 183 276 A 17 12 0 1 1 217 276 A 17 12 0 1 1 183 276 Z\"/><path class=\"dot-detail-line\" d=\"M 200 288 L 200 302\"/><path class=\"dot-detail-line\" d=\"M 170 314 C 172.7 315.7 181 326 186 324 C 191 322 197.7 305.7 200 302\"/><path class=\"dot-detail-line\" d=\"M 230 314 C 227.3 315.7 219 326 214 324 C 209 322 202.3 305.7 200 302\"/><path class=\"dot-detail-line\" d=\"M 186 330 C 188.3 333 195.3 348 200 348 C 204.7 348 211.7 333 214 330\"/><path class=\"dot-detail-line\" d=\"M 114 262 A 12 8 0 1 1 138 262 A 12 8 0 1 1 114 262 Z\"/><path class=\"dot-detail-line\" d=\"M 262 262 A 12 8 0 1 1 286 262 A 12 8 0 1 1 262 262 Z\"/>" },
  { id: "rabbit", name: "토끼", cat: "동물", path: "M 96 262 A 104 94 0 1 1 304 262 A 104 94 0 1 1 96 262 ZM 118.4 127 A 36 92 -8 1 1 189.6 117 A 36 92 -8 1 1 118.4 127 ZM 210.4 117 A 36 92 8 1 1 281.6 127 A 36 92 8 1 1 210.4 117 Z", detail: "<path class=\"dot-detail-line\" d=\"M 137.2 128.4 A 17 62 -8 1 1 170.8 123.6 A 17 62 -8 1 1 137.2 128.4 Z\"/><path class=\"dot-detail-line\" d=\"M 229.2 123.6 A 17 62 8 1 1 262.8 128.4 A 17 62 8 1 1 229.2 123.6 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 149 246 A 11 11 0 1 1 171 246 A 11 11 0 1 1 149 246 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 159.8 242.7 A 3.3 3.3 0 1 1 166.4 242.7 A 3.3 3.3 0 1 1 159.8 242.7 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 229 246 A 11 11 0 1 1 251 246 A 11 11 0 1 1 229 246 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 239.8 242.7 A 3.3 3.3 0 1 1 246.4 242.7 A 3.3 3.3 0 1 1 239.8 242.7 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 188 270 L 212 270 L 200 280\"/><path class=\"dot-detail-line\" d=\"M 170 286 C 175 288.1 190 298.6 200 298.6 C 210 298.6 225 288.1 230 286\"/><path class=\"dot-detail-line\" d=\"M 158 278 L 96 266\"/><path class=\"dot-detail-line\" d=\"M 158 286 L 94 292\"/><path class=\"dot-detail-line\" d=\"M 242 278 L 304 266\"/><path class=\"dot-detail-line\" d=\"M 242 286 L 306 292\"/><path class=\"dot-detail-line\" d=\"M 115 282 A 13 9 0 1 1 141 282 A 13 9 0 1 1 115 282 Z\"/><path class=\"dot-detail-line\" d=\"M 259 282 A 13 9 0 1 1 285 282 A 13 9 0 1 1 259 282 Z\"/>" },
  { id: "bear", name: "곰돌이", cat: "동물", path: "M 88 240 A 112 112 0 1 1 312 240 A 112 112 0 1 1 88 240 ZM 66 142 A 46 46 0 1 1 158 142 A 46 46 0 1 1 66 142 ZM 242 142 A 46 46 0 1 1 334 142 A 46 46 0 1 1 242 142 ZM 134 282 A 66 50 0 1 1 266 282 A 66 50 0 1 1 134 282 Z", detail: "<path class=\"dot-detail-line\" d=\"M 88 142 A 24 24 0 1 1 136 142 A 24 24 0 1 1 88 142 Z\"/><path class=\"dot-detail-line\" d=\"M 264 142 A 24 24 0 1 1 312 142 A 24 24 0 1 1 264 142 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 149 226 A 11 11 0 1 1 171 226 A 11 11 0 1 1 149 226 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 159.8 222.7 A 3.3 3.3 0 1 1 166.4 222.7 A 3.3 3.3 0 1 1 159.8 222.7 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 229 226 A 11 11 0 1 1 251 226 A 11 11 0 1 1 229 226 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 239.8 222.7 A 3.3 3.3 0 1 1 246.4 222.7 A 3.3 3.3 0 1 1 239.8 222.7 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 183 270 A 17 12 0 1 1 217 270 A 17 12 0 1 1 183 270 Z\"/><path class=\"dot-detail-line\" d=\"M 200 282 L 200 296\"/><path class=\"dot-detail-line\" d=\"M 172 306 C 174.3 307.7 181.3 317.7 186 316 C 190.7 314.3 197.7 299.3 200 296\"/><path class=\"dot-detail-line\" d=\"M 228 306 C 225.7 307.7 218.7 317.7 214 316 C 209.3 314.3 202.3 299.3 200 296\"/><path class=\"dot-detail-line\" d=\"M 116 258 A 12 8 0 1 1 140 258 A 12 8 0 1 1 116 258 Z\"/><path class=\"dot-detail-line\" d=\"M 260 258 A 12 8 0 1 1 284 258 A 12 8 0 1 1 260 258 Z\"/>" },
  { id: "lion", name: "사자", cat: "동물", path: "M 62 224 A 138 138 0 1 1 338 224 A 138 138 0 1 1 62 224 ZM 154 96 A 46 46 0 1 1 246 96 A 46 46 0 1 1 154 96 ZM 229.2 120.4 A 46 46 0 1 1 321.2 120.4 A 46 46 0 1 1 229.2 120.4 ZM 275.7 184.4 A 46 46 0 1 1 367.7 184.4 A 46 46 0 1 1 275.7 184.4 ZM 275.7 263.6 A 46 46 0 1 1 367.7 263.6 A 46 46 0 1 1 275.7 263.6 ZM 229.2 327.6 A 46 46 0 1 1 321.2 327.6 A 46 46 0 1 1 229.2 327.6 ZM 154 352 A 46 46 0 1 1 246 352 A 46 46 0 1 1 154 352 ZM 78.8 327.6 A 46 46 0 1 1 170.8 327.6 A 46 46 0 1 1 78.8 327.6 ZM 32.3 263.6 A 46 46 0 1 1 124.3 263.6 A 46 46 0 1 1 32.3 263.6 ZM 32.3 184.4 A 46 46 0 1 1 124.3 184.4 A 46 46 0 1 1 32.3 184.4 ZM 78.8 120.4 A 46 46 0 1 1 170.8 120.4 A 46 46 0 1 1 78.8 120.4 Z", detail: "M 102 224 A 98 98 0 1 1 298 224 A 98 98 0 1 1 102 224 Z<path class=\"dot-detail-line\" d=\"M 116 160 A 26 26 0 1 1 168 160 A 26 26 0 1 1 116 160 Z\"/><path class=\"dot-detail-line\" d=\"M 232 160 A 26 26 0 1 1 284 160 A 26 26 0 1 1 232 160 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 155 212 A 11 11 0 1 1 177 212 A 11 11 0 1 1 155 212 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 165.8 208.7 A 3.3 3.3 0 1 1 172.4 208.7 A 3.3 3.3 0 1 1 165.8 208.7 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 223 212 A 11 11 0 1 1 245 212 A 11 11 0 1 1 223 212 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 233.8 208.7 A 3.3 3.3 0 1 1 240.4 208.7 A 3.3 3.3 0 1 1 233.8 208.7 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 184 240 L 216 240 L 200 254\"/><path class=\"dot-detail-line\" d=\"M 170 262 C 175 264.1 190 274.6 200 274.6 C 210 274.6 225 264.1 230 262\"/><path class=\"dot-detail-line\" d=\"M 150 250 L 84 238\"/><path class=\"dot-detail-line\" d=\"M 150 260 L 82 266\"/><path class=\"dot-detail-line\" d=\"M 250 250 L 316 238\"/><path class=\"dot-detail-line\" d=\"M 250 260 L 318 266\"/><path class=\"dot-detail-line\" d=\"M 170 248 L 160 262\"/><path class=\"dot-detail-line\" d=\"M 230 248 L 240 262\"/>" },
  { id: "elephant", name: "코끼리", cat: "동물", path: "M 96 226 A 104 104 0 1 1 304 226 A 104 104 0 1 1 96 226 ZM 34.6 222.6 A 62 96 -8 1 1 157.4 205.4 A 62 96 -8 1 1 34.6 222.6 ZM 242.6 205.4 A 62 96 8 1 1 365.4 222.6 A 62 96 8 1 1 242.6 205.4 ZM 168 300 C 168 352 194 388 228 380 C 252 374 252 340 226 332 C 210 327 204 318 208 304 Z", detail: "<path class=\"dot-detail-line\" d=\"M 68.3 224.7 A 34 66 -8 1 1 135.7 215.3 A 34 66 -8 1 1 68.3 224.7 Z\"/><path class=\"dot-detail-line\" d=\"M 264.3 215.3 A 34 66 8 1 1 331.7 224.7 A 34 66 8 1 1 264.3 215.3 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 151 204 A 11 11 0 1 1 173 204 A 11 11 0 1 1 151 204 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 161.8 200.7 A 3.3 3.3 0 1 1 168.4 200.7 A 3.3 3.3 0 1 1 161.8 200.7 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 227 204 A 11 11 0 1 1 249 204 A 11 11 0 1 1 227 204 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 237.8 200.7 A 3.3 3.3 0 1 1 244.4 200.7 A 3.3 3.3 0 1 1 237.8 200.7 Z\"/><path class=\"dot-detail-line\" d=\"M 190 300 L 190 326\"/><path class=\"dot-detail-line\" d=\"M 210 300 L 210 326\"/><path class=\"dot-detail-line\" d=\"M 190 338 L 214 342\"/><path class=\"dot-detail-line\" d=\"M 192 354 L 218 358\"/><path class=\"dot-detail-line\" d=\"M 156 280 C 158.3 282.7 164.7 294 170 296 C 175.3 298 185 292.7 188 292\"/><path class=\"dot-detail-line\" d=\"M 244 280 C 241.7 282.7 235.3 294 230 296 C 224.7 298 215 292.7 212 292\"/><path class=\"dot-detail-line\" d=\"M 115 254 A 13 9 0 1 1 141 254 A 13 9 0 1 1 115 254 Z\"/><path class=\"dot-detail-line\" d=\"M 259 254 A 13 9 0 1 1 285 254 A 13 9 0 1 1 259 254 Z\"/>" },
  { id: "fish", name: "물고기", cat: "동물", path: "M 52 204 C 104 128 204 100 286 146 C 320 164 344 190 360 204 C 344 218 320 244 286 262 C 204 308 104 280 52 204 ZM 330 204 L 388 148 L 388 260 ZM 149.7 132 A 58 34 -14 1 1 262.3 104 A 58 34 -14 1 1 149.7 132 ZM 146.3 269.8 A 46 26 18 1 1 233.7 298.2 A 46 26 18 1 1 146.3 269.8 Z", detail: "<path class=\"dot-detail-line\" d=\"M 121 188 A 19 19 0 1 1 159 188 A 19 19 0 1 1 121 188 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 135 188 A 9 9 0 1 1 153 188 A 9 9 0 1 1 135 188 Z\"/><path class=\"dot-detail-line\" d=\"M 135.7 226.6 A 40 40 0 0 1 84.3 226.6\"/><path class=\"dot-detail-line\" d=\"M 220 150 C 224.3 157.7 246 179.3 246 196 C 246 212.7 224.3 241 220 250\"/><path class=\"dot-detail-line\" d=\"M 256 160 C 259.7 166.7 278 186 278 200 C 278 214 259.7 236.7 256 244\"/><path class=\"dot-detail-line\" d=\"M 386 206 L 336 190\"/><path class=\"dot-detail-line\" d=\"M 386 206 L 344 206\"/><path class=\"dot-detail-line\" d=\"M 386 206 L 336 222\"/><path class=\"dot-detail-line\" d=\"M 84 222 C 88.3 225 100.7 237.3 110 240 C 119.3 242.7 135 238.3 140 238\"/><path class=\"dot-detail-line\" d=\"M 176 136 L 200 112\"/><path class=\"dot-detail-line\" d=\"M 204 132 L 226 106\"/>" },
  { id: "whale", name: "고래", cat: "동물", path: "M 42 248 C 70 176 140 132 224 134 C 296 136 342 180 356 222 C 342 262 292 294 216 296 C 140 298 72 284 42 248 ZM 342 226 L 392 160 L 392 220 L 362 236 ZM 362 232 L 392 238 L 392 292 L 342 226 ZM 158.8 270.6 A 54 26 10 1 1 265.2 289.4 A 54 26 10 1 1 158.8 270.6 Z", detail: "<path class=\"dot-detail-line\" d=\"M 158.8 270.6 A 54 26 10 1 1 265.2 289.4 A 54 26 10 1 1 158.8 270.6 Z\"/><path class=\"dot-detail-line\" d=\"M 113 232 A 15 15 0 1 1 143 232 A 15 15 0 1 1 113 232 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 125 232 A 7 7 0 1 1 139 232 A 7 7 0 1 1 125 232 Z\"/><path class=\"dot-detail-line\" d=\"M 84 250 C 90 253 105.7 266 120 268 C 134.3 270 161.7 263 170 262\"/><path class=\"dot-detail-line\" d=\"M 150 286 L 176 296\"/><path class=\"dot-detail-line\" d=\"M 196 290 L 222 298\"/><path class=\"dot-detail-line\" d=\"M 244 288 L 266 294\"/><path class=\"dot-detail-line\" d=\"M 190 136 C 191.7 129.3 204 107 200 96 C 196 85 171.7 74.3 166 70\"/><path class=\"dot-detail-line\" d=\"M 200 136 C 201 130 199.7 109.3 206 100 C 212.3 90.7 232.7 83.3 238 80\"/><path class=\"dot-detail-line\" d=\"M 110 190 C 116.7 185 135 166.7 150 160 C 165 153.3 191.7 151.7 200 150\"/>" },
  { id: "butterfly", name: "나비", cat: "동물", path: "M 174 210 A 26 112 0 1 1 226 210 A 26 112 0 1 1 174 210 ZM 49.2 175.4 A 86 76 -20 1 1 210.8 116.6 A 86 76 -20 1 1 49.2 175.4 ZM 189.2 116.6 A 86 76 20 1 1 350.8 175.4 A 86 76 20 1 1 189.2 116.6 ZM 83.9 270.5 A 64 60 14 1 1 208.1 301.5 A 64 60 14 1 1 83.9 270.5 ZM 191.9 301.5 A 64 60 -14 1 1 316.1 270.5 A 64 60 -14 1 1 191.9 301.5 ZM 156 72 A 10 10 0 1 1 176 72 A 10 10 0 1 1 156 72 ZM 224 72 A 10 10 0 1 1 244 72 A 10 10 0 1 1 224 72 Z", detail: "<path class=\"dot-detail-line\" d=\"M 200 100 L 176 78\"/><path class=\"dot-detail-line\" d=\"M 200 100 L 224 78\"/><path class=\"dot-detail-line\" d=\"M 90 140 A 22 22 0 1 1 134 140 A 22 22 0 1 1 90 140 Z\"/><path class=\"dot-detail-line\" d=\"M 266 140 A 22 22 0 1 1 310 140 A 22 22 0 1 1 266 140 Z\"/><path class=\"dot-detail-line\" d=\"M 132 288 A 16 16 0 1 1 164 288 A 16 16 0 1 1 132 288 Z\"/><path class=\"dot-detail-line\" d=\"M 236 288 A 16 16 0 1 1 268 288 A 16 16 0 1 1 236 288 Z\"/><path class=\"dot-detail-line\" d=\"M 86.8 161.7 A 46 34 -20 1 1 173.2 130.3 A 46 34 -20 1 1 86.8 161.7 Z\"/><path class=\"dot-detail-line\" d=\"M 226.8 130.3 A 46 34 20 1 1 313.2 161.7 A 46 34 20 1 1 226.8 130.3 Z\"/><path class=\"dot-detail-line\" d=\"M 200 120 L 200 300\"/><path class=\"dot-detail-line\" d=\"M 181.2 143.2 A 20 20 0 0 1 218.8 143.2\"/><path class=\"dot-detail-line\" d=\"M 181.2 183.2 A 20 20 0 0 1 218.8 183.2\"/><path class=\"dot-detail-line\" d=\"M 181.2 223.2 A 20 20 0 0 1 218.8 223.2\"/>" },
  { id: "bee", name: "꿀벌", cat: "동물", path: "M 92 224 A 104 78 0 1 1 300 224 A 104 78 0 1 1 92 224 ZM 252 220 A 52 52 0 1 1 356 220 A 52 52 0 1 1 252 220 ZM 107 145.6 A 58 38 -24 1 1 213 98.4 A 58 38 -24 1 1 107 145.6 ZM 199 94.4 A 58 38 24 1 1 305 141.6 A 58 38 24 1 1 199 94.4 ZM 96 244 L 46 224 L 94 224 Z", detail: "<path class=\"dot-detail-line\" d=\"M 150 150 L 158 296\"/><path class=\"dot-detail-line\" d=\"M 200 148 L 206 298\"/><path class=\"dot-detail-line\" d=\"M 250 154 L 252 290\"/><path class=\"dot-detail-line\" d=\"M 306 208 A 10 10 0 1 1 326 208 A 10 10 0 1 1 306 208 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 316 208 A 4 4 0 1 1 324 208 A 4 4 0 1 1 316 208 Z\"/><path class=\"dot-detail-line\" d=\"M 322 236 C 324 237.7 330 246.3 334 246 C 338 245.7 344 236 346 234\"/><path class=\"dot-detail-line\" d=\"M 314 176 L 336 150\"/><path class=\"dot-detail-line\" d=\"M 324 180 L 350 158\"/><path class=\"dot-detail-line\" d=\"M 160 106 L 140 86\"/><path class=\"dot-detail-line\" d=\"M 246 102 L 262 80\"/><path class=\"dot-detail-line\" d=\"M 130.9 137.8 A 34 20 -24 1 1 193.1 110.2 A 34 20 -24 1 1 130.9 137.8 Z\"/><path class=\"dot-detail-line\" d=\"M 218.9 106.2 A 34 20 24 1 1 281.1 133.8 A 34 20 24 1 1 218.9 106.2 Z\"/>" },
  { id: "turtle", name: "거북이", cat: "동물", path: "M 58 202 A 134 100 0 1 1 326 202 A 134 100 0 1 1 58 202 ZM 294 196 A 40 40 0 1 1 374 196 A 40 40 0 1 1 294 196 ZM 84 292 A 34 22 0 1 1 152 292 A 34 22 0 1 1 84 292 ZM 204 294 A 34 22 0 1 1 272 294 A 34 22 0 1 1 204 294 ZM 255.6 140.9 A 26 18 -20 1 1 304.4 123.1 A 26 18 -20 1 1 255.6 140.9 ZM 64 248 L 34 244 L 62 224 Z", detail: "<path class=\"dot-detail-line\" d=\"M 338 184 A 8 8 0 1 1 354 184 A 8 8 0 1 1 338 184 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 344 186 A 4 4 0 1 1 352 186 A 4 4 0 1 1 344 186 Z\"/><path class=\"dot-detail-line\" d=\"M 330 216 C 332.3 217.3 339.7 224.3 344 224 C 348.3 223.7 354 215.7 356 214\"/><path class=\"dot-detail-line\" d=\"M 132 150 L 176 128 L 220 150 L 220 190 L 176 214 L 132 190\"/><path class=\"dot-detail-line\" d=\"M 220 150 L 264 128 L 300 152 L 286 194 L 240 190\"/><path class=\"dot-detail-line\" d=\"M 132 190 L 98 210\"/><path class=\"dot-detail-line\" d=\"M 220 190 L 240 190\"/><path class=\"dot-detail-line\" d=\"M 176 214 L 170 262\"/><path class=\"dot-detail-line\" d=\"M 262 214 L 256 262\"/><path class=\"dot-detail-line\" d=\"M 118 250 L 150 262\"/><path class=\"dot-detail-line\" d=\"M 196 266 L 230 264\"/><path class=\"dot-detail-line\" d=\"M 86 178 C 93.3 171.7 112.7 149.7 130 140 C 147.3 130.3 180 123.3 190 120\"/>" },
  { id: "apple", name: "사과", cat: "과일", path: "M 200 126 C 216.7 126 230 87.7 250 84 C 270 80.3 303.7 85.7 320 104 C 336.3 122.3 348.7 162.3 348 194 C 347.3 225.7 333.7 269.7 316 294 C 298.3 318.3 261.3 334.7 242 340 C 222.7 345.3 214 326 200 326 C 186 326 177.3 345.3 158 340 C 138.7 334.7 101.7 318.3 84 294 C 66.3 269.7 52.7 225.7 52 194 C 51.3 162.3 63.7 122.3 80 104 C 96.3 85.7 130 80.3 150 84 C 170 87.7 183.3 126 200 126 ZM 220.5 111.2 A 52 24 -24 1 1 315.5 68.8 A 52 24 -24 1 1 220.5 111.2 ZM 190 110 L 194 62 L 208 62 L 212 112 Z", detail: "<path class=\"dot-detail-line\" d=\"M 268 86 L 320 70\"/><path class=\"dot-detail-line\" d=\"M 290 168 C 292.7 171.7 303.7 181 306 190 C 308.3 199 304.3 216.7 304 222\"/><path class=\"dot-detail-line\" d=\"M 70 182 C 72 173.3 72.3 142.3 82 130 C 91.7 117.7 120.3 111.7 128 108\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 154 208 A 10 10 0 1 1 174 208 A 10 10 0 1 1 154 208 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 163.8 205 A 3 3 0 1 1 169.8 205 A 3 3 0 1 1 163.8 205 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 226 208 A 10 10 0 1 1 246 208 A 10 10 0 1 1 226 208 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 235.8 205 A 3 3 0 1 1 241.8 205 A 3 3 0 1 1 235.8 205 Z\"/><path class=\"dot-detail-line\" d=\"M 168 240 C 173.3 242.2 189.3 253.4 200 253.4 C 210.7 253.4 226.7 242.2 232 240\"/>" },
  { id: "strawberry", name: "딸기", cat: "과일", path: "M 200 358 C 179.3 358 153.7 326.7 138 302 C 122.3 277.3 108.7 235.7 106 210 C 103.3 184.3 109.7 159.3 122 148 C 134.3 136.7 167 139.3 180 142 C 193 144.7 193.3 164 200 164 C 206.7 164 207 144.7 220 142 C 233 139.3 265.7 136.7 278 148 C 290.3 159.3 296.7 184.3 294 210 C 291.3 235.7 277.7 277.3 262 302 C 246.3 326.7 220.7 358 200 358 ZM 200 164 L 150 138 L 118 110 L 168 104 L 200 130 L 232 104 L 282 110 L 250 138 ZM 198 70 L 202 70 C 206.4 70 210 73.6 210 78 L 210 120 C 210 124.4 206.4 128 202 128 L 198 128 C 193.6 128 190 124.4 190 120 L 190 78 C 190 73.6 193.6 70 198 70 Z", detail: "<path class=\"dot-detail-line\" d=\"M 200 132 L 200 74\"/><path class=\"dot-detail-line\" d=\"M 140 122 C 145 121.7 160.7 117 170 120 C 179.3 123 191.7 136.7 196 140\"/><path class=\"dot-detail-line\" d=\"M 260 122 C 255 121.7 239.3 117 230 120 C 220.7 123 208.3 136.7 204 140\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 148 208 A 8 12 0 1 1 164 208 A 8 12 0 1 1 148 208 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 198 192 A 8 12 0 1 1 214 192 A 8 12 0 1 1 198 192 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 244 214 A 8 12 0 1 1 260 214 A 8 12 0 1 1 244 214 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 174 250 A 8 12 0 1 1 190 250 A 8 12 0 1 1 174 250 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 220 264 A 8 12 0 1 1 236 264 A 8 12 0 1 1 220 264 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 155 286 A 7 11 0 1 1 169 286 A 7 11 0 1 1 155 286 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 239 296 A 7 11 0 1 1 253 296 A 7 11 0 1 1 239 296 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 161 244 A 9 9 0 1 1 179 244 A 9 9 0 1 1 161 244 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 169.8 241.3 A 2.7 2.7 0 1 1 175.2 241.3 A 2.7 2.7 0 1 1 169.8 241.3 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 223 244 A 9 9 0 1 1 241 244 A 9 9 0 1 1 223 244 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 231.8 241.3 A 2.7 2.7 0 1 1 237.2 241.3 A 2.7 2.7 0 1 1 231.8 241.3 Z\"/><path class=\"dot-detail-line\" d=\"M 174 272 C 178.3 273.8 191.3 282.9 200 282.9 C 208.7 282.9 221.7 273.8 226 272\"/>" },
  { id: "watermelon", name: "수박", cat: "과일", path: "M 36 156 C 36 296 110 362 200 362 C 290 362 364 296 364 156 Z", detail: "<path class=\"dot-detail-line\" d=\"M 346.6 174.6 A 148 148 0 0 1 53.4 174.6\"/><path class=\"dot-detail-line\" d=\"M 36 156 L 364 156\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 142 216 A 8 12 0 1 1 158 216 A 8 12 0 1 1 142 216 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 198 250 A 8 12 0 1 1 214 250 A 8 12 0 1 1 198 250 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 250 214 A 8 12 0 1 1 266 214 A 8 12 0 1 1 250 214 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 204 308 A 8 12 0 1 1 220 308 A 8 12 0 1 1 204 308 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 278 268 A 8 12 0 1 1 294 268 A 8 12 0 1 1 278 268 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 112 272 A 8 12 0 1 1 128 272 A 8 12 0 1 1 112 272 Z\"/><path class=\"dot-detail-line\" d=\"M 120 174 L 120 162\"/><path class=\"dot-detail-line\" d=\"M 200 172 L 200 160\"/><path class=\"dot-detail-line\" d=\"M 280 174 L 280 162\"/>" },
  { id: "banana", name: "바나나", cat: "과일", path: "M 56 116 C 65.3 103 107.3 85.7 140 86 C 172.7 86.3 219 98 252 118 C 285 138 320 177 338 206 C 356 235 363.7 278 360 292 C 356.3 306 332.7 299.3 316 290 C 299.3 280.7 283.3 253.3 260 236 C 236.7 218.7 205.3 198 176 186 C 146.7 174 104 175.7 84 164 C 64 152.3 46.7 129 56 116 Z", detail: "<path class=\"dot-detail-line\" d=\"M 92 124 C 106 126.7 149.3 129.7 176 140 C 202.7 150.3 229.7 165.7 252 186 C 274.3 206.3 300.3 249.3 310 262\"/><path class=\"dot-detail-line\" d=\"M 74 142 C 86.7 143.3 125 142 150 150 C 175 158 202.3 174.3 224 190 C 245.7 205.7 270.7 235 280 244\"/><path class=\"dot-detail-line\" d=\"M 40 110 L 74 120\"/><path class=\"dot-detail-line\" d=\"M 40 110 L 66 150\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 187 170 A 9 9 0 1 1 205 170 A 9 9 0 1 1 187 170 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 195.8 167.3 A 2.7 2.7 0 1 1 201.2 167.3 A 2.7 2.7 0 1 1 195.8 167.3 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 227 190 A 9 9 0 1 1 245 190 A 9 9 0 1 1 227 190 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 235.8 187.3 A 2.7 2.7 0 1 1 241.2 187.3 A 2.7 2.7 0 1 1 235.8 187.3 Z\"/><path class=\"dot-detail-line\" d=\"M 186 196 C 189.3 198 199 205.7 206 208 C 213 210.3 224.3 209.7 228 210\"/>" },
  { id: "icecream", name: "아이스크림", cat: "음식", path: "M 146 210 L 254 210 L 200 376 ZM 100 178 A 62 62 0 1 1 224 178 A 62 62 0 1 1 100 178 ZM 176 178 A 62 62 0 1 1 300 178 A 62 62 0 1 1 176 178 ZM 140 116 A 60 60 0 1 1 260 116 A 60 60 0 1 1 140 116 ZM 180 56 A 20 20 0 1 1 220 56 A 20 20 0 1 1 180 56 Z", detail: "<path class=\"dot-detail-line\" d=\"M 146 210 L 254 210\"/><path class=\"dot-detail-line\" d=\"M 166 232 L 200 320\"/><path class=\"dot-detail-line\" d=\"M 234 232 L 200 320\"/><path class=\"dot-detail-line\" d=\"M 186 232 L 172 280\"/><path class=\"dot-detail-line\" d=\"M 214 232 L 228 280\"/><path class=\"dot-detail-line\" d=\"M 200 250 L 200 300\"/><path class=\"dot-detail-line\" d=\"M 112 196 C 118.3 199 137 213.3 150 214 C 163 214.7 183.3 202.3 190 200\"/><path class=\"dot-detail-line\" d=\"M 210 200 C 216.7 202.3 237 214.7 250 214 C 263 213.3 281.7 199 288 196\"/><path class=\"dot-detail-line\" d=\"M 154 112 C 160 114.7 177.7 129 190 128 C 202.3 127 221.7 109.7 228 106\"/><path class=\"dot-detail-line\" d=\"M 200 36 L 214 14\"/><path class=\"dot-detail-line\" d=\"M 168 150 L 158 160\"/><path class=\"dot-detail-line\" d=\"M 236 146 L 246 156\"/><path class=\"dot-detail-line\" d=\"M 200 158 L 200 168\"/><path class=\"dot-detail-line\" d=\"M 130 130 L 124 138\"/><path class=\"dot-detail-line\" d=\"M 274 132 L 280 140\"/>" },
  { id: "donut", name: "도넛", cat: "음식", path: "M 58 200 A 142 142 0 1 1 342 200 A 142 142 0 1 1 58 200 ZM 156 200 A 44 44 0 1 0 244 200 A 44 44 0 1 0 156 200 Z", detail: "M 156 200 A 44 44 0 1 1 244 200 A 44 44 0 1 1 156 200 ZM 200 92 C 219.2 91.2 256.3 96.7 272 106 C 287.7 115.3 312.7 145.2 318 162 C 323.3 178.8 319.2 215.2 312 232 C 304.8 248.8 279.5 278.1 264 288 C 248.5 297.9 213.6 306.8 196 306 C 178.4 305.2 146.7 292.9 132 282 C 117.3 271.1 92.1 240 86 224 C 79.9 208 80.4 176.9 86 162 C 91.6 147.1 112.8 121.3 128 112 C 143.2 102.7 180.8 92.8 200 92 Z<path class=\"dot-detail-line\" d=\"M 150 150 L 166 166\"/><path class=\"dot-detail-line\" d=\"M 206 122 L 212 144\"/><path class=\"dot-detail-line\" d=\"M 260 142 L 248 162\"/><path class=\"dot-detail-line\" d=\"M 282 196 L 262 206\"/><path class=\"dot-detail-line\" d=\"M 254 252 L 238 238\"/><path class=\"dot-detail-line\" d=\"M 186 270 L 186 250\"/><path class=\"dot-detail-line\" d=\"M 128 240 L 144 224\"/><path class=\"dot-detail-line\" d=\"M 118 176 L 138 184\"/><path class=\"dot-detail-line\" d=\"M 176 176 L 182 184\"/><path class=\"dot-detail-line\" d=\"M 224 176 L 218 184\"/><path class=\"dot-detail-line\" d=\"M 182 190 C 185 192 194 202 200 202 C 206 202 215 192 218 190\"/>" },
  { id: "cupcake", name: "컵케이크", cat: "음식", path: "M 120 230 L 280 230 L 310 362 L 90 362 ZM 94 190 A 54 54 0 1 1 202 190 A 54 54 0 1 1 94 190 ZM 198 190 A 54 54 0 1 1 306 190 A 54 54 0 1 1 198 190 ZM 136 144 A 64 64 0 1 1 264 144 A 64 64 0 1 1 136 144 ZM 178 72 A 22 22 0 1 1 222 72 A 22 22 0 1 1 178 72 Z", detail: "<path class=\"dot-detail-line\" d=\"M 120 230 L 280 230\"/><path class=\"dot-detail-line\" d=\"M 138 242 L 118 352\"/><path class=\"dot-detail-line\" d=\"M 176 242 L 166 352\"/><path class=\"dot-detail-line\" d=\"M 224 242 L 234 352\"/><path class=\"dot-detail-line\" d=\"M 262 242 L 282 352\"/><path class=\"dot-detail-line\" d=\"M 132 296 L 280 296\"/><path class=\"dot-detail-line\" d=\"M 104 196 C 110 199 127.3 213.3 140 214 C 152.7 214.7 173.3 202.3 180 200\"/><path class=\"dot-detail-line\" d=\"M 220 200 C 226.7 202.3 247.3 214.7 260 214 C 272.7 213.3 290 199 296 196\"/><path class=\"dot-detail-line\" d=\"M 150 118 C 156.7 121 176.3 137 190 136 C 203.7 135 225 116 232 112\"/><path class=\"dot-detail-line\" d=\"M 200 52 L 212 30\"/><path class=\"dot-detail-line\" d=\"M 176 168 L 168 178\"/><path class=\"dot-detail-line\" d=\"M 228 166 L 236 176\"/><path class=\"dot-detail-line\" d=\"M 202 170 L 202 180\"/>" },
  { id: "house", name: "집", cat: "탈것", path: "M 98 184 L 302 184 C 307.5 184 312 188.5 312 194 L 312 342 C 312 347.5 307.5 352 302 352 L 98 352 C 92.5 352 88 347.5 88 342 L 88 194 C 88 188.5 92.5 184 98 184 ZM 54 194 L 200 66 L 346 194 ZM 278 86 L 308 86 C 311.3 86 314 88.7 314 92 L 314 158 C 314 161.3 311.3 164 308 164 L 278 164 C 274.7 164 272 161.3 272 158 L 272 92 C 272 88.7 274.7 86 278 86 ZM 310 70 A 28 28 0 1 1 366 70 A 28 28 0 1 1 310 70 Z", detail: "<path class=\"dot-detail-line\" d=\"M 182 268 L 220 268 C 225.5 268 230 272.5 230 278 L 230 342 C 230 347.5 225.5 352 220 352 L 182 352 C 176.5 352 172 347.5 172 342 L 172 278 C 172 272.5 176.5 268 182 268 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 213 314 A 5 5 0 1 1 223 314 A 5 5 0 1 1 213 314 Z\"/><path class=\"dot-detail-line\" d=\"M 120 212 L 164 212 C 168.4 212 172 215.6 172 220 L 172 256 C 172 260.4 168.4 264 164 264 L 120 264 C 115.6 264 112 260.4 112 256 L 112 220 C 112 215.6 115.6 212 120 212 Z\"/><path class=\"dot-detail-line\" d=\"M 142 212 L 142 264\"/><path class=\"dot-detail-line\" d=\"M 112 238 L 172 238\"/><path class=\"dot-detail-line\" d=\"M 248 212 L 286 212 C 290.4 212 294 215.6 294 220 L 294 256 C 294 260.4 290.4 264 286 264 L 248 264 C 243.6 264 240 260.4 240 256 L 240 220 C 240 215.6 243.6 212 248 212 Z\"/><path class=\"dot-detail-line\" d=\"M 267 212 L 267 264\"/><path class=\"dot-detail-line\" d=\"M 240 238 L 294 238\"/><path class=\"dot-detail-line\" d=\"M 76 194 L 324 194\"/><path class=\"dot-detail-line\" d=\"M 286 96 L 286 150\"/><path class=\"dot-detail-line\" d=\"M 338 42 L 338 28\"/><path class=\"dot-detail-line\" d=\"M 316 50 L 306 40\"/><path class=\"dot-detail-line\" d=\"M 360 50 L 370 40\"/><path class=\"dot-detail-line\" d=\"M 308 70 L 292 70\"/><path class=\"dot-detail-line\" d=\"M 368 70 L 384 70\"/>" },
  { id: "flower", name: "꽃", cat: "자연", path: "M 156 164 A 44 44 0 1 1 244 164 A 44 44 0 1 1 156 164 ZM 148 92 A 52 52 0 1 1 252 92 A 52 52 0 1 1 148 92 ZM 210.4 128 A 52 52 0 1 1 314.4 128 A 52 52 0 1 1 210.4 128 ZM 210.4 200 A 52 52 0 1 1 314.4 200 A 52 52 0 1 1 210.4 200 ZM 148 236 A 52 52 0 1 1 252 236 A 52 52 0 1 1 148 236 ZM 85.6 200 A 52 52 0 1 1 189.6 200 A 52 52 0 1 1 85.6 200 ZM 85.6 128 A 52 52 0 1 1 189.6 128 A 52 52 0 1 1 85.6 128 ZM 200 220 L 200 220 C 206.6 220 212 225.4 212 232 L 212 346 C 212 352.6 206.6 358 200 358 L 200 358 C 193.4 358 188 352.6 188 346 L 188 232 C 188 225.4 193.4 220 200 220 ZM 93.9 319.5 A 50 24 -28 1 1 182.1 272.5 A 50 24 -28 1 1 93.9 319.5 ZM 217.9 272.5 A 50 24 28 1 1 306.1 319.5 A 50 24 28 1 1 217.9 272.5 Z", detail: "<path class=\"dot-detail-line\" d=\"M 170 164 A 30 30 0 1 1 230 164 A 30 30 0 1 1 170 164 Z\"/><path class=\"dot-detail-line\" d=\"M 188 164 A 12 12 0 1 1 212 164 A 12 12 0 1 1 188 164 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 195 164 A 5 5 0 1 1 205 164 A 5 5 0 1 1 195 164 Z\"/><path class=\"dot-detail-line\" d=\"M 138 296 L 180 280\"/><path class=\"dot-detail-line\" d=\"M 262 296 L 220 280\"/><path class=\"dot-detail-line\" d=\"M 200 240 C 199.3 250 196 280.3 196 300 C 196 319.7 199.3 348.3 200 358\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 181 160 A 5 5 0 1 1 191 160 A 5 5 0 1 1 181 160 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 185.9 158.5 A 1.5 1.5 0 1 1 188.9 158.5 A 1.5 1.5 0 1 1 185.9 158.5 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 209 160 A 5 5 0 1 1 219 160 A 5 5 0 1 1 209 160 Z\"/><path class=\"dot-detail-line dot-detail-fill\" d=\"M 213.9 158.5 A 1.5 1.5 0 1 1 216.9 158.5 A 1.5 1.5 0 1 1 213.9 158.5 Z\"/>" },
];
/* ---------- 4-1) 색칠공부 (점 잇기와 분리된 독립 메뉴) — 도안 30 · 색깔 18 · 붓 5단계 ---------- */
const COLORING_COLORS = [
  { c: '#FF5A6E', n: '빨강' }, { c: '#FF8A3D', n: '주황' }, { c: '#FFD65A', n: '노랑' }, { c: '#C8E05A', n: '연두' },
  { c: '#5FC66B', n: '초록' }, { c: '#7ED9C4', n: '민트' }, { c: '#2EC4B6', n: '청록' }, { c: '#7CC6F2', n: '하늘' },
  { c: '#4A7FE0', n: '파랑' }, { c: '#33409A', n: '남색' }, { c: '#8A5FE0', n: '보라' }, { c: '#C9A9F5', n: '연보라' },
  { c: '#FF7FA8', n: '분홍' }, { c: '#D9487F', n: '진분홍' }, { c: '#A0673F', n: '갈색' }, { c: '#FFC9A8', n: '살구' },
  { c: '#B8B8C2', n: '회색' }, { c: '#40304D', n: '검정' }
];
const COLORING_BRUSHES = [0.022, 0.04, 0.065, 0.1, 0.15];
const COLORING_MASK_SIZE = 200;
const COLORING_COVER_GOAL = 0.28;
const coloring = {
  idx: 0, color: COLORING_COLORS[0].c, brush: 2, tool: 'pen', strokes: [], cur: null, drawing: false,
  pointerId: null, mask: null, maskCount: 0, coverCanvas: null, coverCtx: null, paintPath: null, rewarded: false, epoch: 0
};

function enterColoring(idx, opts) {
  coloring.epoch += 1;
  const n = COLORING_PAGES.length;
  coloring.idx = (((idx == null ? 0 : idx) % n) + n) % n;
  coloring.tool = 'pen';
  coloring.rewarded = false;
  coloring.drawing = false;
  coloring.cur = null;
  coloring.pointerId = null;
  prepareAudioForRoute('coloring');
  setColoringPicker(false);
  renderColoringPage();
  if (opts && opts.speak) say('coloringIntro');
}
function leaveColoring() {
  coloring.epoch += 1;
  coloring.drawing = false;
  coloring.cur = null;
  coloring.pointerId = null;
}
function coloringMaskBuild(pathStr) {
  const c = document.createElement('canvas');
  c.width = COLORING_MASK_SIZE;
  c.height = COLORING_MASK_SIZE;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  let data = null;
  try { coloring.paintPath = new Path2D(pathStr); } catch (e) { coloring.paintPath = null; }
  try {
    ctx.save();
    ctx.scale(COLORING_MASK_SIZE / 400, COLORING_MASK_SIZE / 400);
    ctx.fillStyle = '#000';
    ctx.fill(new Path2D(pathStr));
    ctx.restore();
    data = ctx.getImageData(0, 0, COLORING_MASK_SIZE, COLORING_MASK_SIZE).data;
  } catch (e) { data = null; }
  const mask = new Uint8Array(COLORING_MASK_SIZE * COLORING_MASK_SIZE);
  let count = 0;
  if (data) for (let i = 0; i < mask.length; i++) { if (data[i * 4 + 3] > 40) { mask[i] = 1; count += 1; } }
  coloring.mask = mask;
  coloring.maskCount = count;
  coloring.coverCanvas = document.createElement('canvas');
  coloring.coverCanvas.width = COLORING_MASK_SIZE;
  coloring.coverCanvas.height = COLORING_MASK_SIZE;
  coloring.coverCtx = coloring.coverCanvas.getContext('2d', { willReadFrequently: true });
}
function clipColoringMask(ctx, size) {
  const path = coloring.paintPath;
  if (!path) return;
  const k = size / 400;
  ctx.save();
  ctx.scale(k, k);
  ctx.clip(path);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function renderColoringPage() {
  const pg = COLORING_PAGES[coloring.idx];
  if (!pg) return;
  $('coloringTitle').textContent = `${pg.name}${krObjectParticle(pg.name)} 색칠해 봐!`;
  $('coloringProgress').textContent = `${coloring.idx + 1} / ${COLORING_PAGES.length}`;
  $('coloringOutlineStroke').setAttribute('d', pg.path);
  $('coloringOutlineFill').setAttribute('d', pg.path);
  $('coloringDetail').innerHTML = pg.detail || '';
  coloring.strokes = [];
  coloring.cur = null;
  coloring.drawing = false;
  coloring.rewarded = false;
  coloring.tool = 'pen';
  coloringMaskBuild(pg.path);
  buildColoringPalette();
  syncColoringTools();
  fitColoringCanvas();
  clearColoringPaint(true);
  setMgHint('coloringHint', `${pg.name} 도안이야! 색깔을 고르고 쓱쓱 칠해 보자!`, '');
}
function fitColoringCanvas() {
  const c = $('coloringPaint');
  const stage = $('coloringStage');
  if (!c || !stage) return;
  const cr = c.getBoundingClientRect();
  const sr = stage.getBoundingClientRect();
  const w = cr.width || Math.max(0, sr.width - 8);
  const h = cr.height || Math.max(0, sr.height - 8);
  const size = Math.round(Math.min(w, h));
  if (size <= 0) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const px = Math.round(size * dpr);
  if (c.width !== px || c.height !== px) { c.width = px; c.height = px; }
  redrawColoring();
}
function colNorm(e) {
  const c = $('coloringPaint');
  const r = c.getBoundingClientRect();
  return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) };
}
function colStrokeWidth(st, size) {
  return Math.max(1.6, size * COLORING_BRUSHES[Math.max(0, Math.min(COLORING_BRUSHES.length - 1, st.brush || 0))]);
}
function drawColoringDot(st, p) {
  const c = $('coloringPaint');
  if (!c) return;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  ctx.save();
  clipColoringMask(ctx, c.width);
  ctx.globalCompositeOperation = st.eraser ? 'destination-out' : 'source-over';
  ctx.fillStyle = st.eraser ? '#000' : st.color;
  ctx.beginPath();
  ctx.arc(p.x * c.width, p.y * c.height, colStrokeWidth(st, c.width) / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function drawColoringSeg(st, a, b) {
  const c = $('coloringPaint');
  if (!c) return;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  ctx.save();
  clipColoringMask(ctx, c.width);
  ctx.globalCompositeOperation = st.eraser ? 'destination-out' : 'source-over';
  ctx.strokeStyle = st.eraser ? '#000' : st.color;
  ctx.fillStyle = st.eraser ? '#000' : st.color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = colStrokeWidth(st, c.width);
  ctx.beginPath();
  ctx.moveTo(a.x * c.width, a.y * c.height);
  ctx.lineTo(b.x * c.width, b.y * c.height);
  ctx.stroke();
  ctx.restore();
}
function redrawColoring() {
  const c = $('coloringPaint');
  if (!c) return;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, c.width, c.height);
  const S = c.width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  coloring.strokes.forEach((st) => {
    const pts = st.pts;
    if (!pts || !pts.length) return;
    ctx.save();
    clipColoringMask(ctx, S);
    ctx.globalCompositeOperation = st.eraser ? 'destination-out' : 'source-over';
    ctx.strokeStyle = st.eraser ? '#000' : st.color;
    ctx.fillStyle = st.eraser ? '#000' : st.color;
    ctx.lineWidth = colStrokeWidth(st, S);
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0].x * S, pts[0].y * S, colStrokeWidth(st, S) / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(pts[0].x * S, pts[0].y * S);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x * S, pts[i].y * S);
      ctx.stroke();
    }
    ctx.restore();
  });
}
function clearColoringPaint(skipHint) {
  coloring.strokes = [];
  coloring.cur = null;
  const c = $('coloringPaint');
  if (c) {
    const ctx = c.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, c.width, c.height);
  }
  if (!skipHint) setMgHint('coloringHint', '깨끗한 종이가 됐어! 다시 색칠해 보자!', '');
}
function buildColoringPalette() {
  const wrap = $('coloringPalette');
  if (!wrap) return;
  if (wrap.dataset.built !== '1') {
    wrap.dataset.built = '1';
    wrap.innerHTML = COLORING_COLORS.map((c) =>
      `<button type="button" class="col-swatch" data-c="${c.c}" style="background:${c.c}" aria-label="${c.n} 색깔"></button>`
    ).join('');
  }
  syncColoringTools();
}
function syncColoringTools() {
  document.querySelectorAll('#coloringPalette .col-swatch').forEach((b) => {
    b.classList.toggle('selected', coloring.tool === 'pen' && b.dataset.c === coloring.color);
  });
  document.querySelectorAll('#coloringBrushes .col-brush').forEach((b) => {
    const on = Number(b.dataset.brush) === coloring.brush;
    b.classList.toggle('selected', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const er = $('coloringEraser');
  if (er) {
    er.classList.toggle('selected', coloring.tool === 'eraser');
    er.setAttribute('aria-pressed', coloring.tool === 'eraser' ? 'true' : 'false');
  }
}
function onColoringDown(e) {
  if (routeNow !== 'coloring' || coloring.rewarded) return;
  const c = $('coloringPaint');
  if (!c || e.target !== c) return;
  const p = colNorm(e);
  coloring.drawing = true;
  coloring.pointerId = e.pointerId;
  coloring.cur = { color: coloring.color, eraser: coloring.tool === 'eraser', brush: coloring.brush, pts: [p] };
  try { c.setPointerCapture(e.pointerId); } catch (err) {}
  drawColoringDot(coloring.cur, p);
  e.preventDefault();
}
function onColoringMove(e) {
  if (routeNow !== 'coloring' || !coloring.drawing || !coloring.cur) return;
  if (coloring.pointerId != null && e.pointerId !== coloring.pointerId) return;
  let list = null;
  try { if (typeof e.getCoalescedEvents === 'function') { const ce = e.getCoalescedEvents(); if (ce && ce.length) list = ce; } } catch (err) { list = null; }
  if (!list || !list.length) list = [e];
  for (let i = 0; i < list.length; i++) {
    const p = colNorm(list[i]);
    const prev = coloring.cur.pts[coloring.cur.pts.length - 1];
    coloring.cur.pts.push(p);
    if (prev) drawColoringSeg(coloring.cur, prev, p); else drawColoringDot(coloring.cur, p);
  }
  e.preventDefault();
}
function onColoringUp(e) {
  if (routeNow !== 'coloring' || !coloring.drawing || !coloring.cur) return;
  if (coloring.pointerId != null && e.pointerId !== coloring.pointerId) return;
  coloring.drawing = false;
  if (coloring.cur.pts.length) coloring.strokes.push(coloring.cur);
  coloring.cur = null;
  coloring.pointerId = null;
}
function onColoringSwatch(btn) {
  if (routeNow !== 'coloring') return;
  sfx.tap();
  coloring.tool = 'pen';
  coloring.color = btn.dataset.c;
  syncColoringTools();
}
function onColoringBrush(btn) {
  if (routeNow !== 'coloring') return;
  sfx.tap();
  coloring.brush = Number(btn.dataset.brush) || 0;
  syncColoringTools();
}
function onColoringEraser() {
  if (routeNow !== 'coloring') return;
  sfx.tap();
  coloring.tool = coloring.tool === 'eraser' ? 'pen' : 'eraser';
  syncColoringTools();
}
function onColoringReset() {
  if (routeNow !== 'coloring') return;
  sfx.tap();
  clearColoringPaint(false);
}
function computeColoringStats() {
  const size = COLORING_MASK_SIZE;
  const fallback = { coverage: 0, ok: false };
  if (!coloring.mask || !coloring.maskCount) return fallback;
  const c = $('coloringPaint');
  if (!c || !c.width) return fallback;
  /* 색칠 캔버스와 같은 획을 200×200 마스크 캔버스에 다시 그려 커버리지를 잽니다 */
  if (coloring.coverCtx) {
    const cc = coloring.coverCanvas;
    const ctx2 = coloring.coverCtx;
    ctx2.clearRect(0, 0, cc.width, cc.height);
    ctx2.lineCap = 'round';
    ctx2.lineJoin = 'round';
    coloring.strokes.forEach((st) => {
      const pts = st.pts;
      if (!pts || !pts.length) return;
      ctx2.save();
      clipColoringMask(ctx2, cc.width);
      ctx2.globalCompositeOperation = st.eraser ? 'destination-out' : 'source-over';
      ctx2.strokeStyle = st.eraser ? '#000' : st.color;
      ctx2.fillStyle = st.eraser ? '#000' : st.color;
      ctx2.lineWidth = Math.max(1.5, cc.width * COLORING_BRUSHES[Math.max(0, Math.min(COLORING_BRUSHES.length - 1, st.brush || 0))]);
      if (pts.length === 1) {
        ctx2.beginPath();
        ctx2.arc(pts[0].x * cc.width, pts[0].y * cc.height, ctx2.lineWidth / 2, 0, Math.PI * 2);
        ctx2.fill();
      } else {
        ctx2.beginPath();
        ctx2.moveTo(pts[0].x * cc.width, pts[0].y * cc.height);
        for (let i = 1; i < pts.length; i++) ctx2.lineTo(pts[i].x * cc.width, pts[i].y * cc.height);
        ctx2.stroke();
      }
      ctx2.restore();
    });
  }
  let data;
  try { data = coloring.coverCtx.getImageData(0, 0, size, size).data; } catch (e) { return fallback; }
  let colored = 0;
  for (let i = 0; i < coloring.mask.length; i++) {
    if (coloring.mask[i] && data[i * 4 + 3] > 40) colored += 1;
  }
  const coverage = coloring.maskCount ? colored / coloring.maskCount : 0;
  return { coverage: coverage, ok: coverage >= COLORING_COVER_GOAL };
}
function onColoringFinish() {
  if (routeNow !== 'coloring' || coloring.rewarded) return;
  sfx.tap();
  const st = computeColoringStats();
  if (st.ok) {
    completeColoring();
  } else {
    sfx.try();
    setMgHint('coloringHint', '조금만 더 색칠해 볼까? 색깔을 골라 쓱쓱 칠해 보자!', 'hint');
    say('coloringMore');
  }
}
function completeColoring() {
  if (coloring.rewarded) return;
  coloring.rewarded = true;
  const epoch = coloring.epoch;
  const pg = COLORING_PAGES[coloring.idx];
  say('coloringDone');
  sfx.win(); sfx.star();
  const g = grantReward('rainbow');
  setMgHint('coloringHint', `와! ${pg.name} 그림이 멋지게 완성됐어!`, 'ok');
  later(() => {
    if (epoch !== coloring.epoch || routeNow !== 'coloring') return;
    showReward({
      char: 'pinky',
      title: `${pg.name}! 멋진 그림이 완성됐어!`,
      sub: g.sub,
      stickerId: 'rainbow',
      newSticker: g.isNew,
      buttons: [
        { label: '다음 도안', cls: 'primary', span: true, fn: () => { if (routeNow === 'coloring') enterColoring(coloring.idx + 1); } },
        { label: '도안 고르기', cls: 'secondary', fn: () => { if (routeNow === 'coloring') { hideReward(); setColoringPicker(true); } } },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 1000);
}
function setColoringPicker(open) {
  const wrap = $('coloringPicker');
  const btn = $('coloringPickToggle');
  if (!wrap) return;
  wrap.hidden = !open;
  if (btn) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.textContent = open ? '도안 고르기 ▴' : '도안 고르기 ▾';
  }
  if (open) {
    wrap.innerHTML = COLORING_PAGES.map((p, i) =>
      `<button type="button" class="col-pick-card${i === coloring.idx ? ' on' : ''}" data-i="${i}" aria-label="${escapeHTML(p.name)} 도안">` +
        `<svg viewBox="0 0 400 400" aria-hidden="true" focusable="false"><path d="${p.path}" fill="#FFF9EC" stroke="#40304D" stroke-width="16" stroke-linejoin="round"/></svg>` +
        `<span>${escapeHTML(p.name)}</span></button>`
    ).join('');
  }
}
function toggleColoringPicker(force) {
  if (routeNow !== 'coloring') return;
  sfx.tap();
  const wrap = $('coloringPicker');
  if (!wrap) return;
  setColoringPicker(force != null ? !!force : !!wrap.hidden);
}
function coloringPick(idx) {
  if (routeNow !== 'coloring') return;
  if (!(idx >= 0 && idx < COLORING_PAGES.length)) return;
  sfx.tap();
  setColoringPicker(false);
  enterColoring(idx);
}
function coloringStep(delta) {
  if (routeNow !== 'coloring') return;
  sfx.tap();
  enterColoring(coloring.idx + delta);
}
function coloringListen() {
  if (routeNow !== 'coloring') return;
  sfx.tap();
  say('coloringIntro');
}
function initColoring() {
  const bind = (id, fn) => { const el = $(id); if (el) onFastTap(el, fn); };
  bind('coloringListen', coloringListen);
  bind('coloringPrev', () => coloringStep(-1));
  bind('coloringNext', () => coloringStep(1));
  bind('coloringPickToggle', () => toggleColoringPicker());
  bind('coloringEraser', onColoringEraser);
  bind('coloringReset', onColoringReset);
  bind('coloringFinish', onColoringFinish);
  const pal = $('coloringPalette');
  if (pal) onFastTap(pal, (e) => { const b = e.target.closest ? e.target.closest('.col-swatch') : null; if (b) onColoringSwatch(b); });
  const br = $('coloringBrushes');
  if (br) onFastTap(br, (e) => { const b = e.target.closest ? e.target.closest('.col-brush') : null; if (b) onColoringBrush(b); });
  const pk = $('coloringPicker');
  if (pk) onFastTap(pk, (e) => { const b = e.target.closest ? e.target.closest('.col-pick-card') : null; if (b) coloringPick(Number(b.dataset.i)); });
  const canvas = $('coloringPaint');
  if (canvas) {
    canvas.addEventListener('pointerdown', onColoringDown);
    canvas.addEventListener('pointermove', onColoringMove);
    canvas.addEventListener('pointerup', onColoringUp);
    canvas.addEventListener('pointercancel', onColoringUp);
  }
  const stage = $('coloringStage');
  if (stage && window.ResizeObserver) {
    const ro = new ResizeObserver(() => { if (routeNow === 'coloring') fitColoringCanvas(); });
    ro.observe(stage);
  }
  window.addEventListener('resize', () => { if (routeNow === 'coloring') fitColoringCanvas(); });
}

/* ---------- 4-2) 색깔 섞기 놀이 (독립 메뉴) — 기본 물감 6 · 결과 색 15 ---------- */
const COLOR_MIX_BASES = [
  { id: 'red', name: '빨강', hex: '#FF4D5E' },
  { id: 'yellow', name: '노랑', hex: '#FFD23F' },
  { id: 'blue', name: '파랑', hex: '#3D7BFF' },
  { id: 'green', name: '초록', hex: '#3DBE6B' },
  { id: 'white', name: '하양', hex: '#FFFFFF' },
  { id: 'black', name: '검정', hex: '#2E2A36' }
];
const COLOR_MIXES = [
  { a: 'red', b: 'yellow', key: 'red-yellow', name: '주황', hex: '#FF9A3D' },
  { a: 'red', b: 'blue', key: 'red-blue', name: '보라', hex: '#8A5FE0' },
  { a: 'red', b: 'green', key: 'red-green', name: '갈색', hex: '#A0673F' },
  { a: 'red', b: 'white', key: 'red-white', name: '분홍', hex: '#FFB3C8' },
  { a: 'red', b: 'black', key: 'red-black', name: '자주색', hex: '#7A2E4A' },
  { a: 'yellow', b: 'blue', key: 'yellow-blue', name: '초록', hex: '#4FBF6E' },
  { a: 'yellow', b: 'green', key: 'yellow-green', name: '연두', hex: '#B7E05A' },
  { a: 'yellow', b: 'white', key: 'yellow-white', name: '레몬색', hex: '#FFF0A8' },
  { a: 'yellow', b: 'black', key: 'yellow-black', name: '카키색', hex: '#9A8B45' },
  { a: 'blue', b: 'green', key: 'blue-green', name: '청록', hex: '#2EC4B6' },
  { a: 'blue', b: 'white', key: 'blue-white', name: '하늘', hex: '#9AD8FF' },
  { a: 'blue', b: 'black', key: 'blue-black', name: '남색', hex: '#2B3A8F' },
  { a: 'green', b: 'white', key: 'green-white', name: '민트색', hex: '#B4EBD3' },
  { a: 'green', b: 'black', key: 'green-black', name: '짙은 초록', hex: '#2F6B4A' },
  { a: 'white', b: 'black', key: 'white-black', name: '회색', hex: '#B8B8C2' }
];
const COLOR_MIX_KEYS = COLOR_MIXES.map((m) => m.key);
const CMX_CANVAS_IDS = ['flower', 'ball', 'apple', 'fish', 'house'];
const cmx = {
  picked: [], result: null, seen: {}, epoch: 0, canvasIdx: 0, color: null, tool: 'pen',
  strokes: [], cur: null, drawing: false, pointerId: null, mask: null, maskCount: 0, paintPath: null
};
function cmxMixByPair(a, b) { return COLOR_MIXES.find((m) => (m.a === a && m.b === b) || (m.a === b && m.b === a)) || null; }
function cmxBaseById(id) { return COLOR_MIX_BASES.find((b) => b.id === id) || null; }
function cmxIsLight(hex) {
  const h = String(hex || '').replace('#', '');
  if (h.length !== 6) return false;
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 190;
}
function cmxSeenCount() { return Object.keys(cmx.seen).length; }
function syncCmxProgress() {
  const el = $('colorMixProgress');
  if (el) el.textContent = `섞은 색 ${cmxSeenCount()} / ${COLOR_MIXES.length}`;
}
function buildCmxBases() {
  const wrap = $('colorMixBases');
  if (!wrap) return;
  wrap.innerHTML = COLOR_MIX_BASES.map((b) =>
    `<button type="button" class="cmx-base${b.id === 'white' ? ' light' : ''}" data-base="${b.id}" aria-label="${b.name} 물감" aria-pressed="false">` +
      `<span class="cmx-base-blob" style="background:${b.hex}"></span><span class="cmx-base-name">${b.name}</span></button>`
  ).join('');
}
function syncCmxBaseSel() {
  document.querySelectorAll('#colorMixBases .cmx-base').forEach((b) => {
    const on = cmx.picked.indexOf(b.dataset.base) >= 0;
    b.classList.toggle('selected', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
function cmxCanvasPage() {
  const id = CMX_CANVAS_IDS[cmx.canvasIdx % CMX_CANVAS_IDS.length];
  return COLORING_PAGES.find((p) => p.id === id) || COLORING_PAGES[0];
}
function updateCmxStage() {
  const a = cmxBaseById(cmx.picked[0]);
  const b = cmxBaseById(cmx.picked[1]);
  const cupA = $('cmxCupA'), cupB = $('cmxCupB'), res = $('cmxResult'), resName = $('cmxResultName'), txt = $('cmxResultText');
  if (cupA) {
    cupA.style.background = a ? a.hex : '';
    cupA.classList.toggle('filled', !!a);
    cupA.classList.toggle('light', !!(a && cmxIsLight(a.hex)));
    const sp = cupA.querySelector('span'); if (sp) sp.textContent = a ? a.name : '?';
  }
  if (cupB) {
    cupB.style.background = b ? b.hex : '';
    cupB.classList.toggle('filled', !!b);
    cupB.classList.toggle('light', !!(b && cmxIsLight(b.hex)));
    const sp = cupB.querySelector('span'); if (sp) sp.textContent = b ? b.name : '?';
  }
  if (res) {
    if (cmx.result) {
      res.style.background = cmx.result.hex;
      res.classList.add('filled');
      res.classList.toggle('light', cmxIsLight(cmx.result.hex));
      if (resName) resName.textContent = cmx.result.name;
      if (txt) txt.textContent = `${a.name} + ${b.name} = ${cmx.result.name}!`;
    } else {
      res.style.background = '';
      res.classList.remove('filled', 'light');
      if (resName) resName.textContent = '?';
      if (txt) txt.textContent = cmx.picked.length === 0 ? '기본 물감 두 가지를 차례로 골라 봐!' : `${a.name}${krObjectParticle(a.name)} 골랐어! 어떤 색을 섞어 볼까?`;
    }
  }
  const title = $('cmxCanvasTitle');
  if (title) {
    const pg = cmxCanvasPage();
    title.textContent = cmx.result ? `${pg.name} 도안에 ${cmx.result.name} 칠해 보자!` : `${pg.name} 도안 — 만든 색으로 칠해 보자!`;
  }
  syncCmxBaseSel();
}
function enterColorMix() {
  cmx.epoch += 1;
  cmx.picked = [];
  cmx.result = null;
  cmx.seen = {};
  cmx.canvasIdx = 0;
  cmx.color = null;
  cmx.tool = 'pen';
  cmx.strokes = [];
  cmx.cur = null;
  cmx.drawing = false;
  cmx.pointerId = null;
  prepareAudioForRoute('color-mix');
  buildCmxBases();
  renderCmxCanvasPage();
  updateCmxStage();
  syncCmxProgress();
  setMgHint('colorMixHint', '기본 물감 두 가지를 차례로 골라 섞어 보자!', '');
  say('colorMixIntro');
}
function leaveColorMix() {
  cmx.epoch += 1;
  cmx.drawing = false;
  cmx.cur = null;
  cmx.pointerId = null;
}
function cmxMaskBuild(pathStr) {
  const c = document.createElement('canvas');
  c.width = COLORING_MASK_SIZE;
  c.height = COLORING_MASK_SIZE;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  let data = null;
  try { cmx.paintPath = new Path2D(pathStr); } catch (e) { cmx.paintPath = null; }
  try {
    ctx.save();
    ctx.scale(COLORING_MASK_SIZE / 400, COLORING_MASK_SIZE / 400);
    ctx.fillStyle = '#000';
    ctx.fill(new Path2D(pathStr));
    ctx.restore();
    data = ctx.getImageData(0, 0, COLORING_MASK_SIZE, COLORING_MASK_SIZE).data;
  } catch (e) { data = null; }
  let count = 0;
  if (data) for (let i = 0; i < COLORING_MASK_SIZE * COLORING_MASK_SIZE; i++) { if (data[i * 4 + 3] > 40) count += 1; }
  cmx.maskCount = count;
}
function clipCmxMask(ctx, size) {
  const path = cmx.paintPath;
  if (!path) return;
  const k = size / 400;
  ctx.save();
  ctx.scale(k, k);
  ctx.clip(path);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
function renderCmxCanvasPage() {
  const pg = cmxCanvasPage();
  if (!pg) return;
  $('cmxOutlineStroke').setAttribute('d', pg.path);
  $('cmxOutlineFill').setAttribute('d', pg.path);
  $('cmxDetail').innerHTML = pg.detail || '';
  cmxMaskBuild(pg.path);
  cmx.strokes = [];
  cmx.cur = null;
  cmx.drawing = false;
  cmx.tool = 'pen';
  fitCmxCanvas();
  clearCmxPaint();
  updateCmxStage();
}
function fitCmxCanvas() {
  const c = $('colorMixPaint');
  const stage = $('cmxCanvasStage');
  if (!c || !stage) return;
  if (routeNow !== 'color-mix') return;
  const cr = c.getBoundingClientRect();
  const sr = stage.getBoundingClientRect();
  const w = cr.width || Math.max(0, sr.width - 8);
  const h = cr.height || Math.max(0, sr.height - 8);
  const size = Math.round(Math.min(w, h));
  if (size <= 0) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const px = Math.round(size * dpr);
  if (c.width !== px || c.height !== px) { c.width = px; c.height = px; }
  redrawCmx();
}
function cmxNorm(e) {
  const c = $('colorMixPaint');
  const r = c.getBoundingClientRect();
  return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) };
}
const CMX_BRUSH = 0.07;
function cmxWidth(st, size) { return Math.max(1.6, size * (st.eraser ? 0.1 : CMX_BRUSH)); }
function drawCmxDot(st, p) {
  const c = $('colorMixPaint');
  if (!c) return;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  ctx.save();
  clipCmxMask(ctx, c.width);
  ctx.globalCompositeOperation = st.eraser ? 'destination-out' : 'source-over';
  ctx.fillStyle = st.eraser ? '#000' : st.color;
  ctx.beginPath();
  ctx.arc(p.x * c.width, p.y * c.height, cmxWidth(st, c.width) / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function drawCmxSeg(st, a, b) {
  const c = $('colorMixPaint');
  if (!c) return;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  ctx.save();
  clipCmxMask(ctx, c.width);
  ctx.globalCompositeOperation = st.eraser ? 'destination-out' : 'source-over';
  ctx.strokeStyle = st.eraser ? '#000' : st.color;
  ctx.fillStyle = st.eraser ? '#000' : st.color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = cmxWidth(st, c.width);
  ctx.beginPath();
  ctx.moveTo(a.x * c.width, a.y * c.height);
  ctx.lineTo(b.x * c.width, b.y * c.height);
  ctx.stroke();
  ctx.restore();
}
function redrawCmx() {
  const c = $('colorMixPaint');
  if (!c) return;
  const ctx = c.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, c.width, c.height);
  const S = c.width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  cmx.strokes.forEach((st) => {
    const pts = st.pts;
    if (!pts || !pts.length) return;
    ctx.save();
    clipCmxMask(ctx, S);
    ctx.globalCompositeOperation = st.eraser ? 'destination-out' : 'source-over';
    ctx.strokeStyle = st.eraser ? '#000' : st.color;
    ctx.fillStyle = st.eraser ? '#000' : st.color;
    ctx.lineWidth = cmxWidth(st, S);
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0].x * S, pts[0].y * S, cmxWidth(st, S) / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(pts[0].x * S, pts[0].y * S);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x * S, pts[i].y * S);
      ctx.stroke();
    }
    ctx.restore();
  });
}
function clearCmxPaint() {
  cmx.strokes = [];
  cmx.cur = null;
  const c = $('colorMixPaint');
  if (c) {
    const ctx = c.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, c.width, c.height);
  }
}
function onCmxDown(e) {
  if (routeNow !== 'color-mix') return;
  if (!cmx.result || !cmx.color) {
    setMgHint('colorMixHint', '먼저 물감 두 가지를 섞어서 색을 만들어 봐!', 'hint');
    return;
  }
  const c = $('colorMixPaint');
  if (!c || e.target !== c) return;
  const p = cmxNorm(e);
  cmx.drawing = true;
  cmx.pointerId = e.pointerId;
  cmx.cur = { color: cmx.color, eraser: cmx.tool === 'eraser', pts: [p] };
  try { c.setPointerCapture(e.pointerId); } catch (err) {}
  drawCmxDot(cmx.cur, p);
  e.preventDefault();
}
function onCmxMove(e) {
  if (routeNow !== 'color-mix' || !cmx.drawing || !cmx.cur) return;
  if (cmx.pointerId != null && e.pointerId !== cmx.pointerId) return;
  let list = null;
  try { if (typeof e.getCoalescedEvents === 'function') { const ce = e.getCoalescedEvents(); if (ce && ce.length) list = ce; } } catch (err) { list = null; }
  if (!list || !list.length) list = [e];
  for (let i = 0; i < list.length; i++) {
    const p = cmxNorm(list[i]);
    const prev = cmx.cur.pts[cmx.cur.pts.length - 1];
    cmx.cur.pts.push(p);
    if (prev) drawCmxSeg(cmx.cur, prev, p); else drawCmxDot(cmx.cur, p);
  }
  e.preventDefault();
}
function onCmxUp(e) {
  if (routeNow !== 'color-mix' || !cmx.drawing || !cmx.cur) return;
  if (cmx.pointerId != null && e.pointerId !== cmx.pointerId) return;
  cmx.drawing = false;
  if (cmx.cur.pts.length) cmx.strokes.push(cmx.cur);
  cmx.cur = null;
  cmx.pointerId = null;
}
function doCmxMix() {
  const a = cmx.picked[0], b = cmx.picked[1];
  const mix = cmxMixByPair(a, b);
  if (!mix) return;
  cmx.result = mix;
  cmx.seen[mix.key] = true;
  cmx.color = mix.hex;
  cmx.tool = 'pen';
  const stage = $('colorMixStage');
  if (stage) {
    stage.classList.remove('mixing');
    void stage.offsetWidth;
    stage.classList.add('mixing');
  }
  syncCmxProgress();
  updateCmxStage();
  setMgHint('colorMixHint', '물감을 섞고 있어… 어떤 색이 될까?', '');
  const epoch = cmx.epoch;
  later(() => {
    if (epoch !== cmx.epoch || routeNow !== 'color-mix') return;
    if (stage) stage.classList.remove('mixing');
    updateCmxStage();
    say('cmxMix:' + mix.key);
    setMgHint('colorMixHint', `${mix.name}${krTopicParticle(mix.name)} 됐어! 오른쪽 도안에 칠해 보거나, 다른 조합을 섞어 보자!`, 'ok');
  }, 680);
}
function onCmxBase(btn) {
  if (routeNow !== 'color-mix' || rewardOpen) return;
  const id = btn && btn.dataset ? btn.dataset.base : '';
  const base = cmxBaseById(id);
  if (!base) return;
  sfx.tap();
  if (cmx.result || cmx.picked.length >= 2) {
    cmx.picked = [];
    cmx.result = null;
    cmx.tool = 'pen';
  }
  if (cmx.picked.indexOf(id) >= 0) {
    setMgHint('colorMixHint', '다른 색깔을 골라 보자!', 'hint');
    return;
  }
  cmx.picked.push(id);
  say('cmxBase:' + id);
  if (cmx.picked.length === 1) {
    updateCmxStage();
    setMgHint('colorMixHint', `${base.name}${krObjectParticle(base.name)} 골랐어! 어떤 색을 섞어 볼까?`, '');
  } else {
    doCmxMix();
  }
}
function resetColorMix(keepMsg) {
  cmx.picked = [];
  cmx.result = null;
  cmx.tool = 'pen';
  updateCmxStage();
  if (!keepMsg) setMgHint('colorMixHint', '물감을 다시 골라 보자!', '');
}
function cmxAgain() {
  if (routeNow !== 'color-mix') return;
  sfx.tap();
  resetColorMix(false);
  say('colorMixAgain');
}
function cmxNext() {
  if (routeNow !== 'color-mix') return;
  sfx.tap();
  const untried = COLOR_MIXES.filter((m) => !cmx.seen[m.key]);
  const pool = untried.length ? untried : COLOR_MIXES;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  cmx.picked = [pick.a, pick.b];
  cmx.result = null;
  updateCmxStage();
  doCmxMix();
}
function cmxCanvasNext() {
  if (routeNow !== 'color-mix') return;
  sfx.tap();
  cmx.canvasIdx = (cmx.canvasIdx + 1) % CMX_CANVAS_IDS.length;
  renderCmxCanvasPage();
}
function cmxErase() {
  if (routeNow !== 'color-mix') return;
  sfx.tap();
  cmx.tool = cmx.tool === 'eraser' ? 'pen' : 'eraser';
  const er = $('cmxErase');
  if (er) { er.classList.toggle('selected', cmx.tool === 'eraser'); er.setAttribute('aria-pressed', cmx.tool === 'eraser' ? 'true' : 'false'); }
}
function cmxClear() {
  if (routeNow !== 'color-mix') return;
  sfx.tap();
  clearCmxPaint();
  setMgHint('colorMixHint', '깨끗한 도안이 됐어! 만든 색으로 다시 칠해 보자!', '');
}
function colorMixListen() {
  if (routeNow !== 'color-mix') return;
  sfx.tap();
  if (cmx.result) say('cmxMix:' + cmx.result.key);
  else say('colorMixIntro');
}
function initColorMix() {
  const bind = (id, fn) => { const el = $(id); if (el) onFastTap(el, fn); };
  bind('colorMixListen', colorMixListen);
  bind('cmxAgain', cmxAgain);
  bind('cmxNext', cmxNext);
  bind('cmxCanvasNext', cmxCanvasNext);
  bind('cmxErase', cmxErase);
  bind('cmxClear', cmxClear);
  const bases = $('colorMixBases');
  if (bases) onFastTap(bases, (e) => { const b = e.target.closest ? e.target.closest('.cmx-base') : null; if (b) onCmxBase(b); });
  const canvas = $('colorMixPaint');
  if (canvas) {
    canvas.addEventListener('pointerdown', onCmxDown);
    canvas.addEventListener('pointermove', onCmxMove);
    canvas.addEventListener('pointerup', onCmxUp);
    canvas.addEventListener('pointercancel', onCmxUp);
  }
  const stage = $('cmxCanvasStage');
  if (stage && window.ResizeObserver) {
    const ro = new ResizeObserver(() => { if (routeNow === 'color-mix') fitCmxCanvas(); });
    ro.observe(stage);
  }
  window.addEventListener('resize', () => { if (routeNow === 'color-mix') fitCmxCanvas(); });
}


/* ---------- 5) 크기·개수 비교 놀이 ---------- */
/* 기본 비교 문제(예전 문제 은행) — 새 문제 생성에서는 40종 풀에서 매번 새로 만듭니다 */
const MG_COMPARE_ROUNDS = [
  { kind: 'dino', left: { type: 'dino', big: true }, right: { type: 'dino', big: false }, answer: 'left', explain: '이쪽 공룡이 더 크구나!' },
  { kind: 'stars', left: { type: 'stars', n: 3 }, right: { type: 'stars', n: 5 }, answer: 'right', explain: '별이 다섯 개라 이쪽이 더 많아!' },
  { kind: 'train', left: { type: 'train', cars: 1 }, right: { type: 'train', cars: 3 }, answer: 'right', explain: '이쪽 기차가 더 길구나!' },
  { kind: 'ball', left: { type: 'ball', big: false }, right: { type: 'ball', big: true }, answer: 'right', explain: '이쪽 공이 더 크구나!' },
  { kind: 'apple', left: { type: 'apple', n: 5 }, right: { type: 'apple', n: 2 }, answer: 'left', explain: '사과가 다섯 개라 이쪽이 더 많아!' }
];
/* 매 판 40종 풀에서 낱말을 골고루 뽑아 크기 비교 2문제 + 개수 비교 2문제 + 기차 길이 1문제 */
function pickCompareRounds() {
  const pool = shuffle(WORD_POOL);
  const big1 = pool[0], many1 = pool[1], big2 = pool[2], many2 = pool[3];
  const rounds = [];
  rounds.push({
    kind: 'big:' + big1.word, word: big1.word, audio: 'mgCmpQLarge', promptText: `더 큰 ${big1.word}${krObjectParticle(big1.word)} 찾아봐!`,
    left: { type: 'art', art: big1.art, big: true, label: big1.word }, right: { type: 'art', art: big1.art, big: false, label: big1.word },
    answer: 'left', explain: `이쪽 ${big1.word}${krTopicParticle(big1.word)} 더 크구나!`
  });
  rounds.push({
    kind: 'many:' + many1.word, word: many1.word, audio: 'mgCmpQMany', promptText: `${many1.word}${krTopicParticle(many1.word)} 더 많은 쪽은 어디일까?`,
    left: { type: 'cluster', art: many1.art, n: 3, label: many1.word }, right: { type: 'cluster', art: many1.art, n: 5, label: many1.word },
    answer: 'right', explain: `${many1.word}${krTopicParticle(many1.word)} 다섯 개라 이쪽이 더 많아!`
  });
  rounds.push({ kind: 'train', left: { type: 'train', cars: 1 }, right: { type: 'train', cars: 3 }, answer: 'right', explain: '이쪽 기차가 더 길구나!', promptText: '더 긴 기차는?' });
  rounds.push({
    kind: 'big:' + big2.word, word: big2.word, audio: 'mgCmpQLarge', promptText: `더 큰 ${big2.word}${krObjectParticle(big2.word)} 찾아봐!`,
    left: { type: 'art', art: big2.art, big: false, label: big2.word }, right: { type: 'art', art: big2.art, big: true, label: big2.word },
    answer: 'right', explain: `이쪽 ${big2.word}${krTopicParticle(big2.word)} 더 크구나!`
  });
  rounds.push({
    kind: 'many:' + many2.word, word: many2.word, audio: 'mgCmpQMany', promptText: `${many2.word}${krTopicParticle(many2.word)} 더 많은 쪽은 어디일까?`,
    left: { type: 'cluster', art: many2.art, n: 5, label: many2.word }, right: { type: 'cluster', art: many2.art, n: 2, label: many2.word },
    answer: 'left', explain: `${many2.word}${krTopicParticle(many2.word)} 다섯 개라 이쪽이 더 많아!`
  });
  return rounds;
}
const mgCompare = { idx: 0, order: [], rounds: [], round: null, phase: 'idle', epoch: 0 };

function enterCompare() {
  mgCompare.epoch += 1;
  mgCompare.idx = 0;
  mgCompare.rounds = pickCompareRounds();
  mgCompare.order = shuffle(mgCompare.rounds.map((_, i) => i));
  mgCompare.phase = 'play';
  renderCompareRound();
}
function leaveCompare() { mgCompare.epoch += 1; mgCompare.phase = 'idle'; }
function mgTrainSVG(cars) {
  const W = 72 + cars * 52;
  const cols = ['#7CC6F2', '#FFD65A', '#8FD98B', '#B79CF2'];
  let body = '';
  body += '<rect x="16" y="4" width="10" height="16" rx="4" fill="#FFD65A"/>';
  body += '<rect x="6" y="14" width="58" height="32" rx="10" fill="#FF6F7D"/>';
  body += '<rect x="34" y="8" width="26" height="24" rx="7" fill="#BFE8FF"/>';
  body += '<circle cx="22" cy="50" r="8" fill="#40304D"/><circle cx="52" cy="50" r="8" fill="#40304D"/>';
  body += '<circle cx="22" cy="50" r="3.2" fill="#E8E2F0"/><circle cx="52" cy="50" r="3.2" fill="#E8E2F0"/>';
  body += '<circle cx="64" cy="22" r="3.2" fill="#FFE066"/>';
  for (let i = 0; i < cars; i++) {
    const x = 72 + i * 52;
    body += `<rect x="${x}" y="16" width="44" height="30" rx="9" fill="${cols[i % cols.length]}"/>`;
    body += `<rect x="${x + 8}" y="22" width="14" height="12" rx="4" fill="#FFFDF8"/>`;
    body += `<circle cx="${x + 11}" cy="50" r="7" fill="#40304D"/><circle cx="${x + 33}" cy="50" r="7" fill="#40304D"/>`;
    body += `<circle cx="${x + 11}" cy="50" r="2.8" fill="#E8E2F0"/><circle cx="${x + 33}" cy="50" r="2.8" fill="#E8E2F0"/>`;
  }
  return `<svg viewBox="0 0 ${W} 62" style="width:${Math.round(W / 228 * 100)}%" aria-hidden="true" focusable="false"><g stroke="#40304D" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
}
function mgCompareVisualHTML(spec) {
  if (spec.type === 'art') {
    return `<span class="cmp-single ${spec.big ? 'cmp-big' : 'cmp-small'}">${artSVG(spec.art)}</span>`;
  }
  if (spec.type === 'cluster') {
    let out = '';
    for (let i = 0; i < spec.n; i++) out += `<span class="cmp-mini">${artSVG(spec.art)}</span>`;
    return `<span class="cmp-cluster cmp-clusters">${out}</span>`;
  }
  if (spec.type === 'dino' || spec.type === 'ball') {
    const inner = spec.type === 'dino' ? charSVG('dino') : artSVG('ball');
    return `<span class="cmp-single ${spec.big ? 'cmp-big' : 'cmp-small'}">${inner}</span>`;
  }
  if (spec.type === 'stars' || spec.type === 'apple') {
    const id = spec.type === 'stars' ? 'star' : 'apple';
    let out = '';
    for (let i = 0; i < spec.n; i++) out += `<span class="cmp-mini">${artSVG(id)}</span>`;
    return `<span class="cmp-cluster cmp-${spec.type}s">${out}</span>`;
  }
  if (spec.type === 'train') return `<span class="cmp-train">${mgTrainSVG(spec.cars)}</span>`;
  return '';
}
function renderCompareRound() {
  const list = (mgCompare.rounds && mgCompare.rounds.length) ? mgCompare.rounds : MG_COMPARE_ROUNDS;
  const base = list[mgCompare.order[mgCompare.idx]];
  const swap = Math.random() < 0.5;
  const left = swap ? base.right : base.left;
  const right = swap ? base.left : base.right;
  const answer = swap ? (base.answer === 'left' ? 'right' : 'left') : base.answer;
  const prompt = base.promptText || MG_AUDIO_TEXT['mgCmpQ:' + base.kind] || '알맞은 쪽을 골라 봐!';
  const round = { kind: base.kind, word: base.word || '', audio: base.audio || ('mgCmpQ:' + base.kind), left: left, right: right, answer: answer, explain: base.explain, prompt: prompt };
  mgCompare.round = round;
  mgCompare.phase = 'ask';
  $('comparePrompt').textContent = round.prompt;
  $('compareProgress').textContent = `${mgCompare.idx + 1} / ${list.length}`;
  $('compareVisLeft').innerHTML = mgCompareVisualHTML(left);
  $('compareVisRight').innerHTML = mgCompareVisualHTML(right);
  ['compareLeft', 'compareRight'].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.disabled = false;
    el.classList.remove('correct', 'mg-shake');
  });
  setMgHint('compareHint', '두 그림을 잘 살펴보고 알맞은 쪽을 골라 봐!', '');
}
function onCompareSide(side) {
  if (routeNow !== 'mg-compare' || mgCompare.phase !== 'ask') return;
  const round = mgCompare.round;
  if (!round) return;
  const btn = $(side === 'left' ? 'compareLeft' : 'compareRight');
  sfx.tap();
  if (side === round.answer) {
    mgCompare.phase = 'ok';
    document.querySelectorAll('.compare-card').forEach((c) => { c.disabled = true; });
    if (btn) btn.classList.add('correct');
    sfx.correct(); sfx.star();
    setMgHint('compareHint', '맞았어! ' + round.explain, 'ok');
    say('mgComparePraise');
    const epoch = mgCompare.epoch;
    if (mgCompare.idx >= (((mgCompare.rounds && mgCompare.rounds.length) || MG_COMPARE_ROUNDS.length) - 1)) {
      completeCompare();
    } else {
      later(() => {
        if (epoch !== mgCompare.epoch || routeNow !== 'mg-compare') return;
        mgCompare.idx += 1;
        renderCompareRound();
      }, 1250);
    }
  } else {
    if (btn) mgShake(btn);
    sfx.try();
    setMgHint('compareHint', '앗, 다시 천천히 비교해 볼까?', 'hint');
    say('mgCompareHint');
  }
}
function completeCompare() {
  if (mgCompare.phase === 'done') return;
  mgCompare.phase = 'done';
  const epoch = mgCompare.epoch;
  say('mgCompareDone');
  sfx.win(); sfx.star();
  const g = grantReward('apple');
  later(() => {
    if (epoch !== mgCompare.epoch || routeNow !== 'mg-compare') return;
    showReward({
      char: 'popo',
      title: '모두 비교했어! 정말 잘했어!',
      sub: g.sub,
      stickerId: 'apple',
      newSticker: g.isNew,
      buttons: [
        { label: '한 번 더', cls: 'primary', span: true, fn: () => { if (routeNow === 'mg-compare') enterCompare(); } },
        { label: '미니게임', cls: 'secondary', fn: () => go('minigames') },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 1000);
}
function compareListen() {
  if (routeNow !== 'mg-compare') return;
  sfx.tap();
  const r = mgCompare.round;
  if (!r) { say('mgCompareIntro'); return; }
  if (r.word && r.audio === 'mgCmpQLarge') say([{ clip: 'word:' + r.word }, { pause: 120 }, { clip: 'mgCmpQLarge' }]);
  else if (r.word && r.audio === 'mgCmpQMany') say([{ clip: 'word:' + r.word }, { pause: 120 }, { clip: 'mgCmpQMany' }]);
  else say(r.audio || ('mgCmpQ:' + r.kind));
}

function leaveMinigames() {
  leavePattern();
  leaveMemory();
  leaveAdd();
  leaveDot();
  leaveCompare();
}

function initMinigames() {
  /* 듣기·도구 버튼과 선택 버튼은 pointerdown 즉시 반응(onFastTap) */
  const bind = (id, fn) => { const el = $(id); if (el) onFastTap(el, fn); };
  bind('mgMenuListen', () => { sfx.tap(); say('mgMenuIntro'); });
  bind('patternListen', patternListen);
  bind('memoryListen', memoryListen);
  bind('addListen', addListen);
  bind('dotListen', dotListen);
  bind('compareListen', compareListen);
  const pc = $('patternChoices');
  if (pc) onFastTap(pc, (e) => { const b = e.target.closest ? e.target.closest('.pat-choice') : null; if (!b || b.disabled) return false; onPatternChoice(b); });
  const mgrid = $('memoryGrid');
  if (mgrid) onFastTap(mgrid, (e) => { const b = e.target.closest ? e.target.closest('.mem-card') : null; if (!b || b.disabled) return false; onMemoryCard(Number(b.dataset.idx)); });
  const ac = $('addChoices');
  if (ac) onFastTap(ac, (e) => { const b = e.target.closest ? e.target.closest('.add-choice') : null; if (!b || b.disabled) return false; onAddChoice(b); });
  const addStageEl = $('addStage');
  if (addStageEl) onFastTap(addStageEl, (e) => {
    const b = e.target.closest ? e.target.closest('.nb-block[data-side]') : null;
    if (!b || b.disabled) return false;
    onAddBlock(b);
  });
  const memCounts = $('memoryCounts');
  if (memCounts) onFastTap(memCounts, (e) => {
    const b = e.target.closest ? e.target.closest('.mem-count-chip') : null;
    if (!b || b.disabled) return false;
    sfx.tap();
    setMemoryCount(Number(b.dataset.count));
  });
  const cc = $('compareCards');
  if (cc) onFastTap(cc, (e) => { const b = e.target.closest ? e.target.closest('.compare-card') : null; if (!b || b.disabled) return false; onCompareSide(b.dataset.side); });
  const pal = $('dotPalette');
  if (pal) onFastTap(pal, (e) => { const b = e.target.closest ? e.target.closest('.dot-swatch') : null; if (!b || b.disabled) return false; onDotSwatch(b); });
  bind('dotEraser', onDotEraser);
  bind('dotReset', onDotReset);
  bind('dotFinish', onDotFinish);
  bind('dotOther', dotOtherPicture);
  const dotLv = $('dotLevels');
  if (dotLv) onFastTap(dotLv, (e) => {
    const b = e.target.closest ? e.target.closest('.dot-level-chip[data-level]') : null;
    if (!b) return false;
    sfx.tap();
    setDotLevel(b.dataset.level);
  });
  const stage = $('dotStage');
  if (stage) {
    stage.addEventListener('pointerdown', onDotPointerDown);
    stage.addEventListener('pointermove', onDotPointerMove);
    stage.addEventListener('pointerup', onDotPointerUp);
    stage.addEventListener('pointercancel', onDotPointerUp);
  }
  const points = $('dotPoints');
  if (points) points.addEventListener('click', (e) => {
    const b = e.target.closest ? e.target.closest('.dot-point') : null;
    if (!b) return;
    if (e.detail === 0) handleDotTap(Number(b.dataset.n));
  });
  if (window.ResizeObserver && stage) {
    const ro = new ResizeObserver(() => { if (routeNow === 'mg-dot') fitDotCanvas(); });
    ro.observe(stage);
  }
  window.addEventListener('resize', () => { if (routeNow === 'mg-dot') fitDotCanvas(); });
}

/* ============================================================
   13-6. 알파벳 놀이 신규 4종 (개별 단독 클립)
   ------------------------------------------------------------
   1) 대문자–소문자 짝꿍 찾기  2) 첫 글자(파닉스) 찾기
   3) 소리 듣고 알파벳 터뜨리기  4) 알파벳 순서 기차
   ============================================================ */
const ABC_GAME_ROUNDS = 5;
function abcByCh(ch) { return ALPHABET.find((x) => x.ch === ch) || null; }
function abcLetterAt(i) { return ALPHABET[((i % 26) + 26) % 26].ch; }
function abcPickDistinctLetters(n, exclude) {
  const ex = exclude || [];
  const pool = ALPHABET.map((x) => x.ch).filter((c) => ex.indexOf(c) < 0);
  return shuffle(pool).slice(0, n);
}
function abcSayAuto(input, delay, guard) {
  /* 첫 조작 전(오디오가 아직 열리기 전)에는 자동 재생하지 않습니다. 듣기 버튼으로 언제든 들을 수 있어요.
     돌려주는 타이머 id 로, 아이가 먼저 보기를 누르면 예약된 자동 음성을 취소할 수 있습니다. */
  if (!speechAudio.unlocked) return 0;
  return later(() => {
    if (!soundOn) return;
    if (guard && !guard()) return;
    say(input);
  }, delay == null ? 450 : delay);
}
function leaveAlphabetGames() {
  leaveAbcCase();
  leaveAbcPhonics();
  leaveAbcPop();
  leaveAbcTrain();
}

/* ---------- 1) 대문자–소문자 짝꿍 찾기 ---------- */
const abcCase = { idx: 0, order: [], round: null, phase: 'idle', epoch: 0, tries: 0 };

function enterAbcCase() {
  abcCase.epoch += 1;
  abcCase.idx = 0;
  abcCase.tries = 0;
  abcCase.order = abcPickDistinctLetters(ABC_GAME_ROUNDS);
  abcCase.phase = 'play';
  renderAbcCaseRound();
}
function leaveAbcCase() { abcCase.epoch += 1; abcCase.phase = 'idle'; }
function renderAbcCaseRound() {
  const ch = abcCase.order[abcCase.idx];
  const lower = ch.toLowerCase();
  const distract = abcPickDistinctLetters(2, [ch]).map((c) => c.toLowerCase());
  const options = shuffle([lower].concat(distract));
  abcCase.round = { ch, lower };
  abcCase.phase = 'ask';
  $('abcCaseProgress').textContent = `${abcCase.idx + 1} / ${ABC_GAME_ROUNDS}`;
  $('abcCasePrompt').textContent = `대문자 ${ch}와 짝꿍인 소문자를 찾아봐!`;
  const target = $('abcCaseTarget');
  target.classList.remove('solved');
  target.innerHTML =
    `<span class="abc-tile abc-tile-upper">${ch}</span>` +
    `<span class="abc-case-link" aria-hidden="true">→</span>` +
    `<span class="abc-tile abc-tile-lower empty" id="abcCaseLower">?</span>`;
  $('abcCaseOptions').innerHTML = options.map((c) =>
    `<button type="button" class="abc-opt abc-opt-lower" data-ch="${c}" aria-label="소문자 ${c}">${c}</button>`
  ).join('');
  setMgHint('abcCaseHint', '대문자와 모양이 닮은 소문자를 골라 봐!', '');
}
function onAbcCaseOption(btn) {
  if (routeNow !== 'abc-case' || abcCase.phase !== 'ask') return;
  const r = abcCase.round;
  if (!r) return;
  const pick = String(btn.dataset.ch || '');
  sfx.tap();
  if (pick === r.lower) {
    abcCase.phase = 'ok';
    btn.classList.add('correct');
    document.querySelectorAll('#abcCaseOptions .abc-opt').forEach((b) => { b.disabled = true; });
    const lowerEl = $('abcCaseLower');
    if (lowerEl) { lowerEl.classList.remove('empty'); lowerEl.textContent = r.lower; lowerEl.classList.add('abc-pop-in'); }
    const upperEl = document.querySelector('#abcCaseTarget .abc-tile-upper');
    if (upperEl) upperEl.classList.add('abc-pop-in');
    $('abcCaseTarget').classList.add('solved');
    sfx.correct(); sfx.star();
    setMgHint('abcCaseHint', `맞았어! 대문자 ${r.ch}와 소문자 ${r.lower}는 짝꿍이야!`, 'ok');
    say([{ clip: 'abcCasePraise' }, { pause: 120 }, { clip: 'abcName:' + r.ch }]);
    const epoch = abcCase.epoch;
    if (abcCase.idx >= ABC_GAME_ROUNDS - 1) {
      completeAbcCase();
    } else {
      later(() => {
        if (epoch !== abcCase.epoch || routeNow !== 'abc-case') return;
        abcCase.idx += 1;
        renderAbcCaseRound();
      }, 1500);
    }
  } else {
    abcCase.tries += 1;
    mgShake(btn);
    sfx.try();
    setMgHint('abcCaseHint', '앗, 다시 한번 잘 살펴볼까? 대문자와 닮은 소문자를 찾아봐!', 'hint');
    say('abcCaseHint');
  }
}
function completeAbcCase() {
  if (abcCase.phase === 'done') return;
  abcCase.phase = 'done';
  const epoch = abcCase.epoch;
  say('abcCaseDone');
  sfx.win(); sfx.star();
  const g = grantReward('star');
  later(() => {
    if (epoch !== abcCase.epoch || routeNow !== 'abc-case') return;
    showReward({
      char: 'dino',
      title: '대문자와 소문자 짝꿍을 모두 찾았어!',
      sub: g.sub,
      stickerId: 'star',
      newSticker: g.isNew,
      buttons: [
        { label: '한 번 더', cls: 'primary', span: true, fn: () => { if (routeNow === 'abc-case') enterAbcCase(); } },
        { label: '알파벳 놀이', cls: 'secondary', fn: () => go('alphabet-menu') },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 1000);
}
function abcCaseListen() {
  if (routeNow !== 'abc-case') return;
  sfx.tap();
  const r = abcCase.round;
  if (r && abcCase.phase === 'ask') say(['abcCaseIntro', { pause: 150 }, { clip: 'abcName:' + r.ch }]);
  else say('abcCaseIntro');
}

/* ---------- 2) 첫 글자(파닉스) 찾기 ---------- */
const abcPhonics = { idx: 0, order: [], round: null, phase: 'idle', epoch: 0, tries: 0, roundId: 0, autoSayId: 0 };

function enterAbcPhonics() {
  abcPhonics.epoch += 1;
  abcPhonics.idx = 0;
  abcPhonics.tries = 0;
  abcPhonics.order = abcPickDistinctLetters(ABC_GAME_ROUNDS);
  abcPhonics.phase = 'play';
  renderAbcPhonicsRound();
}
function leaveAbcPhonics() { abcPhonics.epoch += 1; abcPhonics.phase = 'idle'; }
function renderAbcPhonicsRound() {
  const ch = abcPhonics.order[abcPhonics.idx];
  const it = abcByCh(ch);
  const distract = abcPickDistinctLetters(2, [ch]);
  const options = shuffle([ch].concat(distract));
  abcPhonics.round = { ch, it };
  abcPhonics.phase = 'ask';
  $('abcPhonicsProgress').textContent = `${abcPhonics.idx + 1} / ${ABC_GAME_ROUNDS}`;
  $('abcPhonicsPrompt').textContent = '그림과 낱말을 듣고, 첫 글자를 찾아봐!';
  $('abcPhonicsPic').innerHTML = artSVG(it.art);
  $('abcPhonicsEn').innerHTML = escapeHTML(it.word);
  $('abcPhonicsEn').classList.remove('solved');
  $('abcPhonicsKo').textContent = it.ko;
  $('abcPhonicsSolved').hidden = true;
  $('abcPhonicsSolved').innerHTML = '';
  $('abcPhonicsOptions').innerHTML = options.map((c) =>
    `<button type="button" class="abc-opt abc-opt-letter" data-ch="${c}" aria-label="알파벳 ${c}">${c}</button>`
  ).join('');
  setMgHint('abcPhonicsHint', `"${it.ko}!" 소리를 잘 듣고, 첫 글자를 골라 봐!`, '');
  abcPhonics.roundId += 1;
  const rid = abcPhonics.roundId;
  abcPhonics.autoSayId = abcSayAuto('abcWord:' + ch, 500, () => routeNow === 'abc-phonics' && abcPhonics.phase === 'ask' && abcPhonics.roundId === rid);
}
function onAbcPhonicsOption(btn) {
  if (routeNow !== 'abc-phonics' || abcPhonics.phase !== 'ask') return;
  const r = abcPhonics.round;
  if (!r) return;
  /* 보기 버튼을 누르면 늦게 울리려던 낱말 자동 음성을 먼저 취소해, 누른 알파벳 이름("엠!")부터 자연스럽게 들리게 합니다 */
  if (abcPhonics.autoSayId) { cancelLater(abcPhonics.autoSayId); abcPhonics.autoSayId = 0; }
  const pick = String(btn.dataset.ch || '');
  sfx.tap();
  if (pick === r.ch) {
    abcPhonics.phase = 'ok';
    btn.classList.add('correct');
    document.querySelectorAll('#abcPhonicsOptions .abc-opt').forEach((b) => { b.disabled = true; });
    const en = $('abcPhonicsEn');
    en.innerHTML = `<span class="abc-first-letter">${escapeHTML(r.ch)}</span>${escapeHTML(r.it.word.slice(1))}`;
    en.classList.add('solved');
    const solvedEl = $('abcPhonicsSolved');
    solvedEl.hidden = false;
    solvedEl.innerHTML = `<span class="abc-tile abc-tile-small">${r.ch}</span><span class="abc-solved-arrow" aria-hidden="true">→</span><span class="abc-solved-word">${escapeHTML(r.it.word)} (${escapeHTML(r.it.ko)})</span>`;
    sfx.correct(); sfx.star();
    setMgHint('abcPhonicsHint', `맞았어! ${r.ch}는 ${escapeHTML(r.it.word)}의 첫 글자야!`, 'ok');
    /* 보기 버튼에서 고른 알파벳 이름("엠!")을 먼저 들려주고, 이어서 칭찬과 낱말 소리를 들려줍니다 */
    say([{ clip: 'abcName:' + pick }, { pause: 100 }, { clip: 'abcPhonicsPraise' }, { pause: 140 }, { clip: 'abcWord:' + r.ch }]);
    const epoch = abcPhonics.epoch;
    if (abcPhonics.idx >= ABC_GAME_ROUNDS - 1) {
      completeAbcPhonics();
    } else {
      later(() => {
        if (epoch !== abcPhonics.epoch || routeNow !== 'abc-phonics') return;
        abcPhonics.idx += 1;
        renderAbcPhonicsRound();
      }, 1600);
    }
  } else {
    abcPhonics.tries += 1;
    mgShake(btn);
    sfx.try();
    setMgHint('abcPhonicsHint', `${pick}! 다시 한 번 찾아볼까? 낱말의 첫소리를 잘 살펴봐!`, 'hint');
    /* 누른 보기의 알파벳 이름("엠!")을 먼저 들려주고 "다시 찾아볼까?"로 자연스럽게 이어 줍니다 */
    say([{ clip: 'abcName:' + pick }, { pause: 90 }, { clip: 'retry' }]);
  }
}
function completeAbcPhonics() {
  if (abcPhonics.phase === 'done') return;
  abcPhonics.phase = 'done';
  const epoch = abcPhonics.epoch;
  say('abcPhonicsDone');
  sfx.win(); sfx.star();
  const g = grantReward('apple');
  later(() => {
    if (epoch !== abcPhonics.epoch || routeNow !== 'abc-phonics') return;
    showReward({
      char: 'dino',
      title: '첫 글자를 모두 찾았어!',
      sub: g.sub,
      stickerId: 'apple',
      newSticker: g.isNew,
      buttons: [
        { label: '한 번 더', cls: 'primary', span: true, fn: () => { if (routeNow === 'abc-phonics') enterAbcPhonics(); } },
        { label: '알파벳 놀이', cls: 'secondary', fn: () => go('alphabet-menu') },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 1100);
}
function abcPhonicsListen() {
  if (routeNow !== 'abc-phonics') return;
  sfx.tap();
  const r = abcPhonics.round;
  if (r && abcPhonics.phase === 'ask') say(['abcWord:' + r.ch]);
  else say('abcPhonicsIntro');
}

/* ---------- 3) 소리 듣고 알파벳 터뜨리기 ---------- */
const ABC_POP_SLOTS = [
  { left: 6, top: 10 }, { left: 54, top: 4 }, { left: 26, top: 46 }, { left: 68, top: 44 }
];
const abcPop = { idx: 0, order: [], round: null, phase: 'idle', epoch: 0, tries: 0, lockUntil: 0, roundId: 0, autoSayId: 0 };

function enterAbcPop() {
  abcPop.epoch += 1;
  abcPop.idx = 0;
  abcPop.tries = 0;
  abcPop.order = abcPickDistinctLetters(ABC_GAME_ROUNDS);
  abcPop.phase = 'play';
  renderAbcPopRound();
}
function leaveAbcPop() { abcPop.epoch += 1; abcPop.phase = 'idle'; }
function renderAbcPopRound() {
  abcPop.lockUntil = 0;
  const ch = abcPop.order[abcPop.idx];
  const others = abcPickDistinctLetters(3, [ch]);
  const letters = shuffle([ch].concat(others));
  const slots = shuffle([0, 1, 2, 3]);
  const cols = shuffle(['#FF8FB0', '#FFD65A', '#7CC6F2', '#8FD98B', '#B79CF2']).slice(0, 4);
  abcPop.round = { ch, letters };
  abcPop.phase = 'ask';
  $('abcPopProgress').textContent = `${abcPop.idx + 1} / ${ABC_GAME_ROUNDS}`;
  $('abcPopPrompt').textContent = '알파벳 소리를 듣고, 맞는 풍선을 톡 터뜨려 봐!';
  $('abcPopStage').innerHTML = letters.map((c, i) => {
    const s = ABC_POP_SLOTS[slots[i]];
    return `<button type="button" class="abc-balloon" data-ch="${c}" style="left:${s.left}%; top:${s.top}%; --bc:${cols[i]}; --bob:${(i * 0.55).toFixed(2)}s" aria-label="알파벳 ${c} 풍선">` +
      `<span class="abc-balloon-body"><span class="abc-balloon-letter">${c}</span></span>` +
      `<span class="abc-balloon-knot" aria-hidden="true"></span>` +
      `<span class="abc-balloon-pop" aria-hidden="true">✦</span></button>`;
  }).join('');
  setMgHint('abcPopHint', '소리를 잘 듣고, 같은 알파벳 풍선을 톡 눌러 터뜨려 봐!', '');
  abcPop.roundId += 1;
  const rid = abcPop.roundId;
  abcPop.autoSayId = abcSayAuto('abcName:' + ch, 500, () => routeNow === 'abc-pop' && abcPop.phase === 'ask' && abcPop.roundId === rid);
}
function onAbcBalloon(btn) {
  if (routeNow !== 'abc-pop' || abcPop.phase !== 'ask' || !btn) return;
  const r = abcPop.round;
  if (!r || btn.classList.contains('popped')) return;
  if (abcPop.autoSayId) { cancelLater(abcPop.autoSayId); abcPop.autoSayId = 0; }
  /* 오답 직후 연타로 같은 풍선이 중복 처리되지 않도록 잠깐 잠금 (음성 재생 중의 정상 탭은 허용) */
  const now = performance.now();
  if (now < (abcPop.lockUntil || 0)) return;
  const pick = String(btn.dataset.ch || '');
  if (pick === r.ch) {
    abcPop.phase = 'ok';
    btn.classList.add('popped');
    btn.setAttribute('aria-pressed', 'true');
    document.querySelectorAll('#abcPopStage .abc-balloon').forEach((b) => {
      if (b !== btn) { b.disabled = true; b.classList.add('dim'); }
    });
    sfx.correct(); sfx.star();
    setMgHint('abcPopHint', `톡! ${r.ch} 풍선을 멋지게 터뜨렸어!`, 'ok');
    say([{ clip: 'abcPopPraise' }, { pause: 120 }, { clip: 'abcName:' + r.ch }]);
    const epoch = abcPop.epoch;
    if (abcPop.idx >= ABC_GAME_ROUNDS - 1) {
      completeAbcPop();
    } else {
      later(() => {
        if (epoch !== abcPop.epoch || routeNow !== 'abc-pop') return;
        abcPop.idx += 1;
        renderAbcPopRound();
      }, 1400);
    }
  } else {
    abcPop.tries += 1;
    abcPop.lockUntil = now + 320;
    mgShake(btn);
    sfx.try();
    setMgHint('abcPopHint', '앗, 다시 귀 기울여 들어 볼까? 맞는 알파벳 풍선을 찾아봐!', 'hint');
    say('abcPopHint');
  }
}
function completeAbcPop() {
  if (abcPop.phase === 'done') return;
  abcPop.phase = 'done';
  const epoch = abcPop.epoch;
  say('abcPopDone');
  sfx.win(); sfx.star();
  const g = grantReward('ball');
  later(() => {
    if (epoch !== abcPop.epoch || routeNow !== 'abc-pop') return;
    showReward({
      char: 'dino',
      title: '풍선을 모두 터뜨렸어!',
      sub: g.sub,
      stickerId: 'ball',
      newSticker: g.isNew,
      buttons: [
        { label: '한 번 더', cls: 'primary', span: true, fn: () => { if (routeNow === 'abc-pop') enterAbcPop(); } },
        { label: '알파벳 놀이', cls: 'secondary', fn: () => go('alphabet-menu') },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 1000);
}
function abcPopListen() {
  if (routeNow !== 'abc-pop') return;
  sfx.tap();
  const r = abcPop.round;
  if (r && abcPop.phase === 'ask') say('abcName:' + r.ch);
  else say('abcPopIntro');
}

/* ---------- 4) 알파벳 순서 기차 ---------- */
const abcTrain = { idx: 0, order: [], round: null, phase: 'idle', epoch: 0, tries: 0 };

function enterAbcTrain() {
  abcTrain.epoch += 1;
  abcTrain.idx = 0;
  abcTrain.tries = 0;
  const starts = [];
  while (starts.length < ABC_GAME_ROUNDS) {
    const s = Math.floor(Math.random() * 23); /* 0..22 → 네 글자가 A..Z 안에 들어옴 */
    if (starts.indexOf(s) < 0) starts.push(s);
  }
  abcTrain.order = starts;
  abcTrain.phase = 'play';
  renderAbcTrainRound();
}
function leaveAbcTrain() { abcTrain.epoch += 1; abcTrain.phase = 'idle'; }
function abcTrainSVGHTML(letters, blankIdx, solved) {
  const carW = 62, gap = 6, engineW = 92, x0 = 8;
  const carX = (i) => engineW + 8 + i * (carW + gap);
  const W = carX(3) + carW + 8;
  const H = 104;
  const ink = '#40304D';
  const colors = ['#CDE9FF', '#FFF0BF', '#D9F7E8', '#FFE4EE'];
  let s = `<svg class="abc-train-svg${solved ? ' abc-train-solved' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="알파벳 순서 기차">`;
  /* 기관차 */
  s += `<g class="abc-engine">`;
  s += `<circle cx="64" cy="12" r="6" fill="#FFFDF8" stroke="${ink}" stroke-width="3"/><circle cx="76" cy="7" r="4" fill="#FFFDF8" stroke="${ink}" stroke-width="3"/>`;
  s += `<rect x="48" y="16" width="14" height="18" rx="4" fill="${ink}"/>`;
  s += `<rect x="${x0 + 2}" y="24" width="40" height="12" rx="6" fill="#E85A6E" stroke="${ink}" stroke-width="3.5"/>`;
  s += `<rect x="${x0}" y="32" width="76" height="40" rx="12" fill="#FF6F7D" stroke="${ink}" stroke-width="4"/>`;
  s += `<rect x="${x0 + 9}" y="38" width="26" height="20" rx="6" fill="#BFE8FF" stroke="${ink}" stroke-width="3.5"/>`;
  s += `<circle cx="${x0 + 66}" cy="50" r="6" fill="#FFE066" stroke="${ink}" stroke-width="3"/>`;
  s += `<circle cx="${x0 + 22}" cy="79" r="11" fill="${ink}"/><circle cx="${x0 + 22}" cy="79" r="4.5" fill="#E8E2F0"/>`;
  s += `<circle cx="${x0 + 58}" cy="79" r="11" fill="${ink}"/><circle cx="${x0 + 58}" cy="79" r="4.5" fill="#E8E2F0"/>`;
  s += `</g>`;
  /* 칸들 */
  for (let i = 0; i < 4; i++) {
    const x = carX(i);
    const isBlank = i === blankIdx && !solved;
    const cls = 'abc-car-g' + (i === blankIdx ? (solved ? ' abc-car-filled' : ' abc-car-blank') : '');
    s += `<g class="${cls}">`;
    s += `<line x1="${x - 8}" y1="56" x2="${x}" y2="56" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`;
    s += `<rect x="${x}" y="28" width="${carW}" height="44" rx="11" fill="${colors[i]}" stroke="${ink}" stroke-width="4"/>`;
    s += `<rect x="${x + 8}" y="34" width="${carW - 16}" height="32" rx="8" fill="${isBlank ? '#FFF0BF' : '#FFFDF8'}" stroke="${ink}" stroke-width="3.5"${isBlank ? ' stroke-dasharray="5 5"' : ''}/>`;
    s += `<text x="${x + carW / 2}" y="59" text-anchor="middle" font-family="Jua, Pretendard, sans-serif" font-weight="900" font-size="${isBlank ? 24 : 28}" fill="${ink}">${isBlank ? '?' : letters[i]}</text>`;
    s += `<circle cx="${x + 16}" cy="79" r="9.5" fill="${ink}"/><circle cx="${x + 16}" cy="79" r="3.8" fill="#E8E2F0"/>`;
    s += `<circle cx="${x + carW - 16}" cy="79" r="9.5" fill="${ink}"/><circle cx="${x + carW - 16}" cy="79" r="3.8" fill="#E8E2F0"/>`;
    s += `</g>`;
  }
  s += `</svg>`;
  return s;
}
function renderAbcTrainRound() {
  const start = abcTrain.order[abcTrain.idx];
  const letters = [0, 1, 2, 3].map((k) => abcLetterAt(start + k));
  const blankIdx = Math.random() < 0.5 ? 1 : 2;
  const answer = letters[blankIdx];
  const distract = abcPickDistinctLetters(2, letters);
  const options = shuffle([answer].concat(distract));
  abcTrain.round = { letters, blankIdx, answer, start };
  abcTrain.phase = 'ask';
  $('abcTrainProgress').textContent = `${abcTrain.idx + 1} / ${ABC_GAME_ROUNDS}`;
  $('abcTrainPrompt').textContent = '빈칸에 들어갈 알파벳을 골라 기차를 완성해 봐!';
  $('abcTrainStage').innerHTML = abcTrainSVGHTML(letters, blankIdx, false);
  $('abcTrainOptions').innerHTML = options.map((c) =>
    `<button type="button" class="abc-opt abc-opt-letter" data-ch="${c}" aria-label="알파벳 ${c}">${c}</button>`
  ).join('');
  setMgHint('abcTrainHint', '기차 칸의 알파벳 순서를 따라가며 빈칸에 올 글자를 골라 봐!', '');
}
function onAbcTrainOption(btn) {
  if (routeNow !== 'abc-train' || abcTrain.phase !== 'ask') return;
  const r = abcTrain.round;
  if (!r) return;
  const pick = String(btn.dataset.ch || '');
  sfx.tap();
  if (pick === r.answer) {
    abcTrain.phase = 'ok';
    btn.classList.add('correct');
    document.querySelectorAll('#abcTrainOptions .abc-opt').forEach((b) => { b.disabled = true; });
    $('abcTrainStage').innerHTML = abcTrainSVGHTML(r.letters, r.blankIdx, true);
    sfx.correct(); sfx.star();
    setMgHint('abcTrainHint', `맞았어! ${r.letters.join(' → ')} 순서가 완성됐어!`, 'ok');
    say([{ clip: 'abcTrainPraise' }, { pause: 120 }, { clip: 'abcName:' + r.answer }]);
    const epoch = abcTrain.epoch;
    if (abcTrain.idx >= ABC_GAME_ROUNDS - 1) {
      completeAbcTrain();
    } else {
      later(() => {
        if (epoch !== abcTrain.epoch || routeNow !== 'abc-train') return;
        abcTrain.idx += 1;
        renderAbcTrainRound();
      }, 1600);
    }
  } else {
    abcTrain.tries += 1;
    mgShake(btn);
    sfx.try();
    setMgHint('abcTrainHint', '앗, 다시 한번 생각해 볼까? 알파벳 순서를 따라가 봐!', 'hint');
    say('abcTrainHint');
  }
}
function completeAbcTrain() {
  if (abcTrain.phase === 'done') return;
  abcTrain.phase = 'done';
  const epoch = abcTrain.epoch;
  say('abcTrainDone');
  sfx.win(); sfx.star();
  const g = grantReward('popo');
  later(() => {
    if (epoch !== abcTrain.epoch || routeNow !== 'abc-train') return;
    showReward({
      char: 'dino',
      title: '기차를 모두 완성했어!',
      sub: g.sub,
      stickerId: 'popo',
      newSticker: g.isNew,
      buttons: [
        { label: '한 번 더', cls: 'primary', span: true, fn: () => { if (routeNow === 'abc-train') enterAbcTrain(); } },
        { label: '알파벳 놀이', cls: 'secondary', fn: () => go('alphabet-menu') },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 1200);
}
function abcTrainListen() {
  if (routeNow !== 'abc-train') return;
  sfx.tap();
  const r = abcTrain.round;
  if (r && abcTrain.phase === 'ask') {
    const parts = [{ clip: 'abcTrainListen' }, { pause: 150 }];
    for (let i = 0; i < r.blankIdx; i++) parts.push({ clip: 'abcName:' + r.letters[i] });
    say(parts);
  } else {
    say('abcTrainIntro');
  }
}

function initAlphabetGames() {
  /* 듣기·보기 버튼과 보기 선택은 pointerdown 즉시 반응(onFastTap) */
  const bind = (id, fn) => { const el = $(id); if (el) onFastTap(el, fn); };
  bind('abcCaseListen', abcCaseListen);
  bind('abcPhonicsListen', abcPhonicsListen);
  bind('abcPopListen', abcPopListen);
  bind('abcTrainListen', abcTrainListen);
  const co = $('abcCaseOptions');
  if (co) onFastTap(co, (e) => { const b = e.target.closest ? e.target.closest('.abc-opt') : null; if (!b || b.disabled) return false; onAbcCaseOption(b); });
  const po = $('abcPhonicsOptions');
  if (po) onFastTap(po, (e) => { const b = e.target.closest ? e.target.closest('.abc-opt') : null; if (!b || b.disabled) return false; onAbcPhonicsOption(b); });
  const to = $('abcTrainOptions');
  if (to) onFastTap(to, (e) => { const b = e.target.closest ? e.target.closest('.abc-opt') : null; if (!b || b.disabled) return false; onAbcTrainOption(b); });
  const popStage = $('abcPopStage');
  if (popStage) onFastTap(popStage, (e) => { const b = e.target.closest ? e.target.closest('.abc-balloon') : null; if (!b || b.disabled) return false; onAbcBalloon(b); });
}

/* ============================================================
   14. 홈 화면 (추천·최근·스티커)
   ============================================================ */
let recSkipped = false;
const RECOMMEND_POOL = [
  { route: 'korean-trace', label: 'ㄱ 따라 쓰기', subject: '한글 놀이', mark: 'ㄱ', cls: 'pink' },
  { route: 'korean-consonant', label: '그림 보고 자음 찾기', subject: '한글 놀이', mark: '자', cls: 'pink' },
  { route: 'korean-vowel', label: '그림 보고 모음 찾기', subject: '한글 놀이', mark: '모', cls: 'pink' },
  { route: 'number-trace', label: '숫자 따라 쓰기', subject: '숫자 놀이', mark: '3', cls: 'yellow' },
  { route: 'number-car', label: '자동차 놀이', subject: '숫자 놀이', mark: '5', cls: 'yellow' },
  { route: 'alphabet', label: 'A~Z 알파벳 따라 쓰기', subject: '알파벳 놀이', mark: 'A', cls: 'sky' },
  { route: 'abc-case', label: '대문자·소문자 짝꿍 찾기', subject: '알파벳 놀이', mark: 'Aa', cls: 'sky' },
  { route: 'abc-phonics', label: '첫 글자(파닉스) 찾기', subject: '알파벳 놀이', mark: '가', cls: 'sky' },
  { route: 'abc-pop', label: '소리 듣고 알파벳 터뜨리기', subject: '알파벳 놀이', mark: '팡', cls: 'sky' },
  { route: 'abc-train', label: '알파벳 순서 기차', subject: '알파벳 놀이', mark: '기차', cls: 'sky' },
  { route: 'words-learn', label: '그림 단어 먼저 보기', subject: '그림 단어 놀이', mark: '보', cls: 'mint' },
  { route: 'words-match', label: '그림 잇기 놀이', subject: '그림 단어 놀이', mark: '잇', cls: 'mint' },
  { route: 'words-soccer', label: '그림 단어 축구', subject: '그림 단어 놀이', mark: '골', cls: 'mint' },
  { route: 'mg-pattern', label: '규칙 맞추기', subject: '생각·창의 놀이', mark: '?', cls: 'lav' },
  { route: 'mg-memory', label: '기억력 카드 뒤집기', subject: '생각·창의 놀이', mark: '짝', cls: 'lav' },
  { route: 'mg-add', label: '넘버블록스 합치기', subject: '숫자 놀이', mark: '2+3', cls: 'yellow' },
  { route: 'mg-dot', label: '점 잇기 & 색칠', subject: '숫자 놀이', mark: '점', cls: 'yellow' },
  { route: 'mg-compare', label: '크기·개수 비교', subject: '생각·창의 놀이', mark: 'VS', cls: 'lav' },
  { route: 'coloring', label: '색칠공부', subject: '미술 놀이', mark: '색', cls: 'pink' },
  { route: 'color-mix', label: '색깔 섞기 놀이', subject: '미술 놀이', mark: '섞', cls: 'sky' },
  { route: 'town-delivery', label: '숫자 배달 자동차', subject: '자동차 마을', mark: '배', cls: 'yellow' },
  { route: 'town-traffic', label: '꼬마 교통안전 운전사', subject: '자동차 마을', mark: '안', cls: 'mint' },
  { route: 'town-cleaner', label: '꼬마 환경미화원', subject: '자동차 마을', mark: '환', cls: 'mint' }
];

function renderRecommendations() {
  const wrap = $('recommendWrap');
  const list = $('recommendList');
  if (!wrap || !list) return;
  if (recSkipped) { wrap.hidden = true; return; }
  wrap.hidden = false;
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - startOfYear) / 86400000);
  const picks = [0, 3, 6].map((off) => RECOMMEND_POOL[(dayOfYear + off) % RECOMMEND_POOL.length]);
  list.innerHTML = picks.map((p) =>
    `<button type="button" class="rec-btn" data-go="${p.route}"><span class="rec-num ${p.cls}">${p.mark}</span><span><span class="rec-sub">${p.subject}</span>${p.label}</span></button>`
  ).join('');
}

function renderRecent() {
  const strip = $('recentStrip');
  const chips = $('recentChips');
  if (!strip || !chips) return;
  const list = readRecent();
  if (!list.length) {
    strip.hidden = true;
    chips.innerHTML = '';
    return;
  }
  strip.hidden = false;
  chips.innerHTML = list.map((x) => `<button type="button" class="recent-chip" data-go="${escapeHTML(x.route)}">${escapeHTML(x.label)}</button>`).join('');
}

function renderStickerShelf() {
  const chips = $('stickerChips');
  if (!chips) return;
  const owned = readStickers();
  if (!owned.length) {
    chips.innerHTML = '<p class="sticker-empty">놀이를 마치면 스티커를 모을 수 있어!</p>';
    return;
  }
  chips.innerHTML = owned.map((id) => {
    const st = STICKERS[id];
    return `<span class="sticker-chip">${stickerHTML(id, true)}${escapeHTML(st.name.replace(' 스티커', ''))}</span>`;
  }).join('');
}

function renderHome() {
  updateBadges();
  renderRecommendations();
  renderRecent();
  renderStickerShelf();
}

/* ============================================================
   15. 화면 이동(라우터)과 정리
   ============================================================ */
const ROUTE_SCREEN = {
  home: 'screen-home',
  korean: 'screen-korean',
  numbers: 'screen-numbers',
  'alphabet-menu': 'screen-alphabet-menu',
  words: 'screen-words',
  'korean-trace': 'screen-trace',
  'number-trace': 'screen-trace',
  alphabet: 'screen-trace',
  'abc-case': 'screen-abc-case',
  'abc-phonics': 'screen-abc-phonics',
  'abc-pop': 'screen-abc-pop',
  'abc-train': 'screen-abc-train',
  'korean-consonant': 'screen-quiz',
  'korean-vowel': 'screen-quiz',
  'korean-quiz': 'screen-quiz',
  'number-car': 'screen-car',
  'words-learn': 'screen-learn',
  'words-match': 'screen-match',
  'words-soccer': 'screen-soccer',
  minigames: 'screen-minigames',
  'mg-pattern': 'screen-pattern',
  'mg-memory': 'screen-memory',
  'mg-add': 'screen-add',
  'mg-dot': 'screen-dot',
  'mg-compare': 'screen-compare',
  'coloring': 'screen-coloring',
  'color-mix': 'screen-color-mix',
  'car-town': 'screen-cartown',
  'town-delivery': 'screen-town-delivery',
  'town-traffic': 'screen-town-traffic',
  'town-cleaner': 'screen-town-cleaner'
};
const ACTIVITY_META = {
  'korean-trace': { label: 'ㄱ 따라 쓰기' },
  'korean-consonant': { label: '그림 보고 자음 찾기' },
  'korean-vowel': { label: '그림 보고 모음 찾기' },
  'number-trace': { label: '숫자 따라 쓰기' },
  'number-car': { label: '자동차 놀이' },
  alphabet: { label: '알파벳 따라 쓰기' },
  'abc-case': { label: '대문자–소문자 짝꿍 찾기' },
  'abc-phonics': { label: '첫 글자(파닉스) 찾기' },
  'abc-pop': { label: '소리 듣고 알파벳 터뜨리기' },
  'abc-train': { label: '알파벳 순서 기차' },
  'words-learn': { label: '그림 단어 먼저 보기' },
  'words-match': { label: '그림 잇기 놀이' },
  'words-soccer': { label: '그림 단어 축구' },
  'mg-pattern': { label: '규칙 맞추기' },
  'mg-memory': { label: '기억력 카드 뒤집기' },
  'mg-add': { label: '넘버블록스 합치기' },
  'mg-dot': { label: '점 잇기 & 색칠' },
  'mg-compare': { label: '크기·개수 비교' },
  'coloring': { label: '색칠공부' },
  'color-mix': { label: '색깔 섞기' },
  'car-town': { label: '자동차 마을' },
  'town-delivery': { label: '숫자 배달 자동차' },
  'town-traffic': { label: '꼬마 교통안전 운전사' },
  'town-cleaner': { label: '꼬마 환경미화원' }
};
/* 화면 계층: 활동 → 하위 메뉴 → 홈 */
const ROUTE_PARENT = {
  home: null,
  korean: 'home',
  numbers: 'home',
  'alphabet-menu': 'home',
  words: 'home',
  'korean-trace': 'korean',
  'korean-consonant': 'korean',
  'korean-vowel': 'korean',
  'number-trace': 'numbers',
  'number-car': 'numbers',
  alphabet: 'alphabet-menu',
  'abc-case': 'alphabet-menu',
  'abc-phonics': 'alphabet-menu',
  'abc-pop': 'alphabet-menu',
  'abc-train': 'alphabet-menu',
  'words-learn': 'words',
  'words-match': 'words',
  'words-soccer': 'words',
  minigames: 'home',
  'mg-pattern': 'minigames',
  'mg-memory': 'minigames',
  'mg-add': 'numbers',
  'mg-dot': 'numbers',
  'mg-compare': 'minigames',
  'coloring': 'home',
  'color-mix': 'home',
  'car-town': 'home',
  'town-delivery': 'car-town',
  'town-traffic': 'car-town',
  'town-cleaner': 'car-town'
};
const ROUTE_CRUMB = {
  home: [],
  korean: ['홈', '한글 놀이'],
  numbers: ['홈', '숫자 놀이'],
  'alphabet-menu': ['홈', '알파벳 놀이'],
  words: ['홈', '그림 단어 놀이'],
  'korean-trace': ['홈', '한글 놀이', '크게 따라 쓰기'],
  'korean-consonant': ['홈', '한글 놀이', '그림 보고 자음 찾기'],
  'korean-vowel': ['홈', '한글 놀이', '그림 보고 모음 찾기'],
  'number-trace': ['홈', '숫자 놀이', '숫자 따라 쓰기'],
  'number-car': ['홈', '숫자 놀이', '자동차 놀이'],
  alphabet: ['홈', '알파벳 놀이', '알파벳 따라 쓰기'],
  'abc-case': ['홈', '알파벳 놀이', '대문자·소문자 짝꿍 찾기'],
  'abc-phonics': ['홈', '알파벳 놀이', '첫 글자(파닉스) 찾기'],
  'abc-pop': ['홈', '알파벳 놀이', '소리 듣고 알파벳 터뜨리기'],
  'abc-train': ['홈', '알파벳 놀이', '알파벳 순서 기차'],
  'words-learn': ['홈', '그림 단어 놀이', '그림 단어 먼저 보기'],
  'words-match': ['홈', '그림 단어 놀이', '그림 잇기 놀이'],
  'words-soccer': ['홈', '그림 단어 놀이', '그림 단어 축구'],
  minigames: ['홈', '미니게임'],
  'mg-pattern': ['홈', '미니게임', '규칙 맞추기'],
  'mg-memory': ['홈', '미니게임', '기억력 카드 뒤집기'],
  'mg-add': ['홈', '숫자 놀이', '넘버블록스 합치기'],
  'mg-dot': ['홈', '숫자 놀이', '점 잇기 & 색칠'],
  'mg-compare': ['홈', '미니게임', '크기·개수 비교'],
  'coloring': ['홈', '색칠공부'],
  'color-mix': ['홈', '색깔 섞기'],
  'car-town': ['홈', '자동차 마을'],
  'town-delivery': ['홈', '자동차 마을', '숫자 배달 자동차'],
  'town-traffic': ['홈', '자동차 마을', '꼬마 교통안전 운전사'],
  'town-cleaner': ['홈', '자동차 마을', '꼬마 환경미화원']
};

let routeNow = 'home';

function parseRoute() {
  const h = (window.location.hash || '').replace(/^#/, '');
  return Object.prototype.hasOwnProperty.call(ROUTE_SCREEN, h) ? h : 'home';
}

function go(route) {
  /* 화면을 옮기면 재생 중이던 음성과 남은 대기열을 즉시 멈춥니다 */
  stopSpeech();
  if (!Object.prototype.hasOwnProperty.call(ROUTE_SCREEN, route)) route = 'home';
  if (window.location.hash === '#' + route) {
    renderRoute();
  } else {
    window.location.hash = route;
    /* hashchange 는 비동기(탭 제스처 밖)라서, 탭하던 순간 바로 화면을 전환합니다.
       그래야 화면 진입 안내 음성이 iOS 에서도 제스처 안에서 재생되고,
       뒤따라 오는 hashchange 는 같은 화면이므로 renderRoute 를 두 번 하지 않습니다. */
    const norm = route === 'korean-quiz' ? 'korean-consonant' : route;
    if (routeNow !== norm) renderRoute();
  }
}

function renderBreadcrumb() {
  const bar = $('breadcrumbBar');
  const nav = $('breadcrumb');
  if (!bar || !nav) return;
  const parts = ROUTE_CRUMB[routeNow] || [];
  if (!parts.length) {
    bar.hidden = true;
    nav.innerHTML = '';
    return;
  }
  bar.hidden = false;
  const chain = [];
  let r = routeNow;
  while (r) { chain.unshift(r); r = ROUTE_PARENT[r] || null; }
  nav.innerHTML = parts.map((label, i) => {
    const isLast = i === parts.length - 1;
    if (isLast) return `<span class="crumb-current" aria-current="page">${escapeHTML(label)}</span>`;
    const target = chain[i] || (i === 0 ? 'home' : '');
    return `<button type="button" class="crumb-link" data-go="${target}">${escapeHTML(label)}</button>`;
  }).join('<span class="crumb-sep" aria-hidden="true">›</span>');
  nav.setAttribute('aria-label', '현재 위치: ' + parts.join(' > '));
}

function renderRoute() {
  /* 화면 전환(뒤로가기·브라우저 history 포함) 시 재생 중이던 음성을 즉시 멈춥니다 */
  stopSpeech();
  const route = parseRoute();
  routeNow = route === 'korean-quiz' ? 'korean-consonant' : route;
  clearPendingTimers();
  hideReward();
  leaveTrace();
  leaveCar();
  leaveSoccer();
  leaveMinigames();
  leaveAlphabetGames();
  leaveColoring();
  leaveColorMix();
  if (typeof leaveCarTown === 'function') leaveCarTown();
  document.querySelectorAll('.screen').forEach((s) => { s.hidden = true; });
  const screenId = ROUTE_SCREEN[route];
  const screenEl = screenId ? $(screenId) : null;
  if (screenEl) screenEl.hidden = false;
  document.body.dataset.screen = routeNow;

  const isHome = routeNow === 'home';
  const homeBtn = $('homeBtn');
  if (homeBtn) {
    homeBtn.hidden = isHome;
    homeBtn.disabled = isHome;
  }
  const backBtn = $('backBtn');
  if (backBtn) {
    const parent = ROUTE_PARENT[routeNow] || null;
    backBtn.hidden = !parent;
    backBtn.disabled = !parent;
    if (parent) {
      const parentName = (ROUTE_CRUMB[parent] || [])[(ROUTE_CRUMB[parent] || []).length - 1] || '이전 메뉴';
      backBtn.setAttribute('aria-label', `뒤로 가기: ${parentName}`);
    }
  }
  renderBreadcrumb();

  if (routeNow === 'home') {
    renderHome();
  } else if (routeNow === 'korean-trace') {
    markRecent(routeNow); enterTrace('korean');
  } else if (routeNow === 'number-trace') {
    markRecent(routeNow); enterTrace('number');
  } else if (routeNow === 'alphabet') {
    markRecent(routeNow); enterTrace('alphabet');
  } else if (routeNow === 'abc-case') {
    markRecent(routeNow); enterAbcCase();
  } else if (routeNow === 'abc-phonics') {
    markRecent(routeNow); enterAbcPhonics();
  } else if (routeNow === 'abc-pop') {
    markRecent(routeNow); enterAbcPop();
  } else if (routeNow === 'abc-train') {
    markRecent(routeNow); enterAbcTrain();
  } else if (routeNow === 'korean-consonant') {
    markRecent(routeNow); enterQuiz('consonant');
  } else if (routeNow === 'korean-vowel') {
    markRecent(routeNow); enterQuiz('vowel');
  } else if (routeNow === 'number-car') {
    markRecent(routeNow); enterCar();
  } else if (routeNow === 'words-learn') {
    markRecent(routeNow); enterLearn();
  } else if (routeNow === 'words-match') {
    markRecent(routeNow); enterMatch();
  } else if (routeNow === 'words-soccer') {
    markRecent(routeNow); enterSoccer();
  } else if (routeNow === 'mg-pattern') {
    markRecent(routeNow); enterPattern();
  } else if (routeNow === 'mg-memory') {
    markRecent(routeNow); enterMemory();
  } else if (routeNow === 'mg-add') {
    markRecent(routeNow); enterAdd();
  } else if (routeNow === 'mg-dot') {
    markRecent(routeNow); enterDot(0);
  } else if (routeNow === 'mg-compare') {
    markRecent(routeNow); enterCompare();
  } else if (routeNow === 'coloring') {
    markRecent(routeNow); enterColoring(0, { speak: true });
  } else if (routeNow === 'color-mix') {
    markRecent(routeNow); enterColorMix();
  } else if (routeNow === 'car-town') {
    enterTownMenu();
  } else if (routeNow === 'town-delivery') {
    markRecent(routeNow); enterTownDelivery();
  } else if (routeNow === 'town-traffic') {
    markRecent(routeNow); enterTownTraffic();
  } else if (routeNow === 'town-cleaner') {
    markRecent(routeNow); enterTownCleaner();
  }
  /* Web Audio: 화면에 필요한 개별 클립만 미리 decodeAudioData 해 둡니다 (data URL 은 이미 메모리에 있으므로 네트워크 대기 0) */
  prepareAudioForRoute(routeNow);
  try { window.scrollTo(0, 0); } catch (e) {}
}

/* ============================================================
   16. 시작
   ============================================================ */
function fillStaticArt() {
  document.querySelectorAll('[data-art]').forEach((el) => { el.innerHTML = artSVG(el.dataset.art); });
  document.querySelectorAll('[data-char]').forEach((el) => { el.innerHTML = charSVG(el.dataset.char); });
  document.querySelectorAll('[data-num]').forEach((el) => { el.innerHTML = numberBlockSVG(Number(el.dataset.num)); });
  const sprite = $('carSprite');
  if (sprite) sprite.innerHTML = carUpSVG();
}

function init() {
  fillStaticArt();
  updateSoundUI();
  /* 첫 탭 전부터 <audio preload="auto"> 를 만들어 둡니다 (개별 클립 data URL 즉시 재생 준비) */
  if (soundOn) getAudioEl();
  /* Web Audio: 화면에 필요한 개별 클립을 미리 디코딩해 두고, 첫 pointerdown/touchstart/click/keydown 제스처에서
     AudioContext 잠금을 해제합니다 (iOS/Android 자동 재생 정책) */
  if (soundOn) prepareAudioForRoute(routeNow || 'home');
  const waUnlock = () => {
    waResume();
    if (soundOn) prepareAudioForRoute(routeNow);
  };
  ['pointerdown', 'touchstart', 'click', 'keydown'].forEach((ev) => {
    try { document.addEventListener(ev, waUnlock, { capture: true, passive: true }); }
    catch (e) { document.addEventListener(ev, waUnlock, true); }
  });
  updateBadges();
  buildCarPicker();

  // 버튼·링크 이동
  document.addEventListener('click', (e) => {
    const goEl = e.target && e.target.closest ? e.target.closest('[data-go]') : null;
    if (goEl) {
      sfx.tap();
      go(goEl.dataset.go);
    }
  });

  const homeBtn = $('homeBtn');
  if (homeBtn) homeBtn.addEventListener('click', () => { sfx.tap(); go('home'); });
  const backBtn = $('backBtn');
  if (backBtn) backBtn.addEventListener('click', () => {
    if (!routeNow || routeNow === 'home') return;
    const parent = ROUTE_PARENT[routeNow];
    if (!parent) return;
    sfx.tap();
    go(parent);
  });
  const soundBtn = $('soundBtn');
  if (soundBtn) soundBtn.addEventListener('click', toggleSound);
  const speechNoticeClose = $('speechNoticeClose');
  if (speechNoticeClose) speechNoticeClose.addEventListener('click', hideSpeechNotice);
  const homeListen = $('homeListen');
  if (homeListen) onFastTap(homeListen, () => { sfx.tap(); say('home'); });
  const skipRec = $('skipRec');
  if (skipRec) skipRec.addEventListener('click', () => { recSkipped = true; sfx.tap(); const w = $('recommendWrap'); if (w) w.hidden = true; });

  // 따라 쓰기 캔버스
  const canvas = $('traceCanvas');
  if (canvas) {
    canvas.addEventListener('pointerdown', onTraceDown);
    canvas.addEventListener('pointermove', onTraceMove);
    canvas.addEventListener('pointerup', onTraceUp);
    canvas.addEventListener('pointercancel', onTraceUp);
    canvas.addEventListener('lostpointercapture', onTraceUp);
  }
  const canvasWrap = $('canvasArea') || $('canvasWrap');
  if (canvasWrap && window.ResizeObserver) {
    const ro = new ResizeObserver(() => { if (trace.active) fitCanvas(); });
    ro.observe(canvasWrap);
    trace.roBound = true;
  }
  window.addEventListener('resize', () => { if (trace.active) fitCanvas(); });
  const tracePrev = $('tracePrev');
  if (tracePrev) tracePrev.addEventListener('click', () => traceStep(-1, true));
  const traceNext = $('traceNext');
  if (traceNext) traceNext.addEventListener('click', () => { if (trace.active && trace.phase === 'done') traceStep(1, true); });
  const traceClear = $('traceClear');
  if (traceClear) traceClear.addEventListener('click', () => { if (!trace.active) return; if (trace.phase !== 'practice' && trace.phase !== 'done') return; sfx.tap(); resetTraceCanvas(); });
  const traceReplayBtn = $('traceReplay');
  if (traceReplayBtn) onFastTap(traceReplayBtn, traceReplay);
  const traceHowBtn = $('traceHowBtn');
  if (traceHowBtn) onFastTap(traceHowBtn, traceHowPressed);
  const traceFollowBtn = $('traceFollowBtn');
  if (traceFollowBtn) onFastTap(traceFollowBtn, traceFollowPressed);
  const traceAgainBtn = $('traceAgain');
  if (traceAgainBtn) traceAgainBtn.addEventListener('click', () => {
    if (!trace.active || trace.phase !== 'done') return;
    sfx.tap();
    trace.phase = 'practice';
    resetTraceCanvas();
  });
  const traceListenBtn = $('traceListen');
  if (traceListenBtn) onFastTap(traceListenBtn, traceListen);
  // 한글 따라 쓰기: 자음 / 모음 탭
  const koreanTabs = $('koreanTabs');
  if (koreanTabs) {
    koreanTabs.addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('.korean-tab') : null;
      if (b) setKoreanSet(b.dataset.set);
    });
    koreanTabs.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const next = trace.koreanSet === 'vowel' ? 'consonant' : 'vowel';
      setKoreanSet(next);
      const btn = $(next === 'vowel' ? 'koreanTabVowel' : 'koreanTabConsonant');
      if (btn) btn.focus();
    });
  }

  // 퀴즈
  const quizListenBtn = $('quizListen');
  if (quizListenBtn) onFastTap(quizListenBtn, quizListen);
  const quizNextBtn = $('quizNextBtn');
  if (quizNextBtn) quizNextBtn.addEventListener('click', () => { sfx.tap(); nextQuiz(); });
  const quizAnswerBtn = $('quizAnswerListen');
  if (quizAnswerBtn) onFastTap(quizAnswerBtn, quizAnswerListen);

  // 자동차
  const carLeft = $('carLeft');
  const carRight = $('carRight');
  if (carLeft) onFastTap(carLeft, () => chooseCarLane(0));
  if (carRight) onFastTap(carRight, () => chooseCarLane(1));
  const carStartBtn = $('carStartBtn');
  if (carStartBtn) carStartBtn.addEventListener('click', () => {
    if (routeNow !== 'number-car' || !car.active || rewardOpen) return;
    sfx.tap();
    startCarSession(carLastTarget);
  });
  const carNextBtn = $('carNextBtn');
  if (carNextBtn) carNextBtn.addEventListener('click', carNextPressed);
  const carLane0 = $('carLane0');
  const carLane1 = $('carLane1');
  if (carLane0) onFastTap(carLane0, () => chooseCarLane(0));
  if (carLane1) onFastTap(carLane1, () => chooseCarLane(1));
  const carRoad = $('carRoad');
  if (carRoad && window.ResizeObserver) {
    const ro = new ResizeObserver(() => { if (car.active) layoutCarLaneItems(); });
    ro.observe(carRoad);
  }
  window.addEventListener('resize', () => { if (car.active) layoutCarLaneItems(); });
  window.addEventListener('keydown', onCarKeyDown);

  // 그림 단어 먼저 보기
  const learnPrev = $('learnPrev');
  const learnNext = $('learnNext');
  if (learnPrev) learnPrev.addEventListener('click', () => learnStep(-1));
  if (learnNext) learnNext.addEventListener('click', () => learnStep(1));
  const learnListenBtn = $('learnListen');
  if (learnListenBtn) onFastTap(learnListenBtn, learnListen);
  const learnGoMatch = $('learnGoMatch');
  if (learnGoMatch) learnGoMatch.addEventListener('click', () => { sfx.tap(); go('words-match'); });
  const learnGoSoccer = $('learnGoSoccer');
  if (learnGoSoccer) learnGoSoccer.addEventListener('click', () => { sfx.tap(); go('words-soccer'); });

  // 그림 잇기 놀이: 그림에서 단어까지 선 긋기(포인터) + 선 다시 그리기(창 크기 변경)
  const linkBoard = $('linkBoard');
  if (linkBoard) linkBoard.addEventListener('pointerdown', onLinkPointerDown);
  window.addEventListener('resize', () => { if (routeNow === 'words-match') renderLinks(); });
  window.addEventListener('orientationchange', () => { later(() => { if (routeNow === 'words-match') renderLinks(); }, 260); });

  // 축구 결과
  const soccerResultListen = $('soccerResultListen');
  if (soccerResultListen) onFastTap(soccerResultListen, soccerResultListenHandler);
  const soccerNextBtn = $('soccerNextBtn');
  if (soccerNextBtn) soccerNextBtn.addEventListener('click', soccerNext);
  /* .soccer-speak 은 renderSoccerRound 에서 onFastTap 으로 직접 연결합니다. */

  // 미니게임 5종 (생각·창의 놀이) + 알파벳 놀이 신규 4종 + 색칠공부 + 색깔 섞기
  initMinigames();
  initAlphabetGames();
  initColoring();
  initColorMix();
  if (typeof initCarTown === 'function') initCarTown();
  // 전체 화면 토글
  const fullBtn = $('fullBtn');
  if (fullBtn) fullBtn.addEventListener('click', toggleFullscreen);
  ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'].forEach((ev) => {
    try { document.addEventListener(ev, updateFullscreenUI); } catch (e) {}
  });
  updateFullscreenUI();
  // 따라 쓰기: 접이식 골라 쓰기 서랍
  const tracePickToggle = $('tracePickToggle');
  if (tracePickToggle) onFastTap(tracePickToggle, toggleTracePicker);
  const tracePicker = $('tracePicker');
  if (tracePicker) {
    tracePicker.addEventListener('click', (e) => {
      const b = e.target.closest ? e.target.closest('.tp-chip') : null;
      if (b) onTracePick(b);
    });
  }
  // 그림 단어 먼저 보기: 전체/동물/과일/야채/사물 탭
  const learnCats = $('learnCats');
  if (learnCats) learnCats.addEventListener('click', (e) => {
    const b = e.target.closest ? e.target.closest('.learn-cat') : null;
    if (b) setLearnCat(b.dataset.cat);
  });

  // 브라우저 뒤로가기 등 (go() 가 이미 같은 화면을 그렸으면 건너뜁니다)
  window.addEventListener('hashchange', () => {
    const next = parseRoute();
    const norm = next === 'korean-quiz' ? 'korean-consonant' : next;
    if (norm !== routeNow) renderRoute();
  });

  if (!window.location.hash || !ROUTE_SCREEN[window.location.hash.replace(/^#/, '')]) {
    try { window.history.replaceState(null, '', '#home'); } catch (e) { window.location.hash = 'home'; }
  }
  renderRoute();
}

function soccerResultListenHandler() { soccerResultListen(); }

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
