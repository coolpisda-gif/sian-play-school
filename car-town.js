'use strict';

/* ============================================================
   자동차 마을 — 숫자 배달 자동차 · 꼬마 교통안전 운전사 · 꼬마 환경미화원
   기존 시안이의 놀이학교의 say()/sfx()/AUDIO_PCM/onFastTap/showReward 위에
   새 놀이 3종만 얹습니다. 기존 학습 기능과 음성 엔진은 건드리지 않습니다.
   ============================================================ */

const TOWN_AUDIO_TEXT = {
  'townMenuIntro': '자동차 마을에 온 걸 환영해! 어떤 자동차 친구와 놀아 볼까?',
  'townComplete': '정말 잘했어! 멋진 자동차 운전사야!',

  'townDeliveryIntro': '안녕! 오늘은 배달 자동차를 타고 물건을 배달해 볼까?',
  'townDeliveryStart': '배달 자동차가 출발합니다!',
  'townDeliveryItem:apple': '사과',
  'townDeliveryItem:banana': '바나나',
  'townDeliveryItem:strawberry': '딸기',
  'townDeliveryItem:bread': '빵',
  'townDeliveryItem:ball': '공',
  'townDeliveryItem:toycar': '장난감 자동차',
  'townDeliveryItem:dinotoy': '공룡 장난감',
  'townDeliveryGoal:1': '한 개를 실어 보자!',
  'townDeliveryGoal:2': '두 개를 실어 보자!',
  'townDeliveryGoal:3': '세 개를 실어 보자!',
  'townDeliveryGoal:4': '네 개를 실어 보자!',
  'townDeliveryGoal:5': '다섯 개를 실어 보자!',
  'townDeliveryGoal:6': '여섯 개를 실어 보자!',
  'townDeliveryGoal:7': '일곱 개를 실어 보자!',
  'townDeliveryGoal:8': '여덟 개를 실어 보자!',
  'townDeliveryGoal:9': '아홉 개를 실어 보자!',
  'townDeliveryGoal:10': '열 개를 실어 보자!',
  'townDeliveryGoal:11': '열한 개를 실어 보자!',
  'townDeliveryGoal:12': '열두 개를 실어 보자!',
  'townDeliveryGoal:13': '열세 개를 실어 보자!',
  'townDeliveryGoal:14': '열네 개를 실어 보자!',
  'townDeliveryGoal:15': '열다섯 개를 실어 보자!',
  'townDeliveryGoal:16': '열여섯 개를 실어 보자!',
  'townDeliveryGoal:17': '열일곱 개를 실어 보자!',
  'townDeliveryGoal:18': '열여덟 개를 실어 보자!',
  'townDeliveryGoal:19': '열아홉 개를 실어 보자!',
  'townDeliveryGoal:20': '스무 개를 실어 보자!',
  'townDeliveryLoaded': '우와! 모두 실었네! 이제 배달하러 가자!',
  'townDeliveryDone': '배달 성공! 정말 잘했어!',

  'townTrafficIntro': '오늘은 꼬마 운전사가 되어 안전하게 운전해 볼까?',
  'townTrafficStart': '안전 운전 출발! 신호를 잘 보고 운전해 보자!',
  'townTrafficPrompt:red': '빨간불이야! 자동차를 멈춰 주세요!',
  'townTrafficPrompt:green': '초록불이야! 안전하게 출발해 볼까?',
  'townTrafficPrompt:yellow': '노란불이야! 천천히 멈출 준비를 해 보자!',
  'townTrafficPrompt:crosswalk': '어? 친구가 길을 건너려고 해! 어떻게 해야 할까?',
  'townTrafficPrompt:stopline': '정지선이 보여! 정지선 앞에서 어떻게 해야 할까?',
  'townTrafficPrompt:schoolzone': '어린이 보호구역이야! 천천히 안전하게 가야 해!',
  'townTrafficPraise:red': '잘했어! 빨간불에는 멈추는 거야!',
  'townTrafficPraise:green': '좋아! 초록불에는 출발할 수 있어!',
  'townTrafficPraise:yellow': '잘했어! 노란불에는 천천히 멈출 준비를 해!',
  'townTrafficPraise:crosswalk': '잘했어! 횡단보도에서는 친구가 안전하게 건널 때까지 기다려야 해!',
  'townTrafficPraise:stopline': '잘했어! 정지선 앞에서는 꼭 멈춰야 해!',
  'townTrafficPraise:schoolzone': '잘했어! 어린이 보호구역에서는 천천히 가야 해!',
  'townTrafficRetry:red': '잠깐! 빨간불이야. 자동차를 멈춰 보자!',
  'townTrafficRetry:green': '괜찮아! 초록불일 때는 출발할 수 있어. 출발 버튼을 눌러 보자!',
  'townTrafficRetry:yellow': '괜찮아! 노란불일 때는 천천히 멈출 준비를 해 보자!',
  'townTrafficRetry:crosswalk': '괜찮아! 친구가 건너고 있을 때는 멈춰서 기다려 보자!',
  'townTrafficRetry:stopline': '괜찮아! 정지선 앞에서는 멈춰서 기다려 보자!',
  'townTrafficRetry:schoolzone': '괜찮아! 어린이 보호구역에서는 천천히 가야 해!',
  'townTrafficDone': '안전 운전을 모두 마쳤어! 정말 멋진 운전사야!',

  'townCleanerIntro': '우리 동네를 깨끗하게 만들어 볼까? 청소차 출발!',
  'townCleanerStart': '청소차 출동!',
  'townCleanerStage:1': '1단계! 종이 쓰레기를 모아 보자!',
  'townCleanerStage:2': '2단계! 플라스틱 쓰레기를 모아 보자!',
  'townCleanerStage:3': '3단계! 캔 쓰레기를 모아 보자!',
  'townCleanerStage:4': '4단계! 종이, 플라스틱, 캔을 모두 섞어서 분리해 보자!',
  'townCleanerPrompt:newspaper': '신문지가 나왔어! 어디에 넣으면 좋을까?',
  'townCleanerPrompt:box': '종이 상자가 나왔어! 어디에 넣으면 좋을까?',
  'townCleanerPrompt:paperbag': '종이봉투가 나왔어! 어디에 넣으면 좋을까?',
  'townCleanerPrompt:bottle': '페트병이 나왔어! 어디에 넣으면 좋을까?',
  'townCleanerPrompt:container': '플라스틱 용기가 나왔어! 어디에 넣으면 좋을까?',
  'townCleanerPrompt:toy': '플라스틱 장난감이 나왔어! 어디에 넣으면 좋을까?',
  'townCleanerPrompt:drinkcan': '음료 캔이 나왔어! 어디에 넣으면 좋을까?',
  'townCleanerPrompt:aluminum': '알루미늄 캔이 나왔어! 어디에 넣으면 좋을까?',
  'townCleanerPraise:paper': '정답! 종이는 종이 수거함에 넣어요!',
  'townCleanerPraise:plastic': '정답! 플라스틱은 플라스틱 수거함에 넣어요!',
  'townCleanerPraise:can': '정답! 캔은 캔 수거함에 넣어요!',
  'townCleanerRetry:paper': '괜찮아! 이건 종이야. 종이 수거함을 다시 찾아볼까?',
  'townCleanerRetry:plastic': '괜찮아! 이건 플라스틱이야. 플라스틱 수거함을 다시 찾아볼까?',
  'townCleanerRetry:can': '괜찮아! 이건 캔이야. 캔 수거함을 다시 찾아볼까?',
  'townCleanerDone': '우와! 우리 동네가 정말 깨끗해졌어!'
};

/* ---------- 자동차 마을 데이터 ---------- */
const TOWN_DELIVERY_ITEMS = [
  { id: 'apple', name: '사과', clip: 'townDeliveryItem:apple', art: 'apple' },
  { id: 'banana', name: '바나나', clip: 'townDeliveryItem:banana', art: 'banana' },
  { id: 'strawberry', name: '딸기', clip: 'townDeliveryItem:strawberry', art: 'strawberry' },
  { id: 'bread', name: '빵', clip: 'townDeliveryItem:bread', art: 'ctBread' },
  { id: 'ball', name: '공', clip: 'townDeliveryItem:ball', art: 'ball' },
  { id: 'toycar', name: '장난감 자동차', clip: 'townDeliveryItem:toycar', art: 'ctToyCar' },
  { id: 'dinotoy', name: '공룡 장난감', clip: 'townDeliveryItem:dinotoy', art: 'ctDinoToy' }
];
const TOWN_DELIVERY_ITEMS_BY_ID = {};
TOWN_DELIVERY_ITEMS.forEach((it) => { TOWN_DELIVERY_ITEMS_BY_ID[it.id] = it; });
const TOWN_DELIVERY_RANGES = [
  { label: '1~3', from: 1, to: 3, sub: '처음이야', cls: 'mint' },
  { label: '4~7', from: 4, to: 7, sub: '조금씩', cls: 'sky' },
  { label: '8~12', from: 8, to: 12, sub: '많이', cls: 'yellow' },
  { label: '13~20', from: 13, to: 20, sub: '도전!', cls: 'pink' }
];

const TOWN_TRAFFIC_SCENARIOS = [
  { id: 'red', correct: 'stop', light: 'red', short: '빨간불', prompt: '빨간불이야! 자동차를 멈춰 주세요!', praise: '잘했어! 빨간불에는 멈추는 거야!', retry: '잠깐! 빨간불이야. 자동차를 멈춰 보자!', hint: '빨간불일 때는 어떻게 해야 할까?' },
  { id: 'green', correct: 'go', light: 'green', short: '초록불', prompt: '초록불이야! 안전하게 출발해 볼까?', praise: '좋아! 초록불에는 출발할 수 있어!', retry: '괜찮아! 초록불일 때는 출발할 수 있어. 출발 버튼을 눌러 보자!', hint: '초록불일 때는 어떻게 해야 할까?' },
  { id: 'yellow', correct: 'slow', light: 'yellow', short: '노란불', prompt: '노란불이야! 천천히 멈출 준비를 해 보자!', praise: '잘했어! 노란불에는 천천히 멈출 준비를 해!', retry: '괜찮아! 노란불일 때는 천천히 멈출 준비를 해 보자!', hint: '노란불일 때는 어떻게 해야 할까?' },
  { id: 'crosswalk', correct: 'stop', light: null, short: '횡단보도', prompt: '어? 친구가 길을 건너려고 해! 어떻게 해야 할까?', praise: '잘했어! 횡단보도에서는 친구가 안전하게 건널 때까지 기다려야 해!', retry: '괜찮아! 친구가 건너고 있을 때는 멈춰서 기다려 보자!', hint: '동물 친구가 길을 건너려고 해!' },
  { id: 'stopline', correct: 'stop', light: null, short: '정지선', prompt: '정지선이 보여! 정지선 앞에서 어떻게 해야 할까?', praise: '잘했어! 정지선 앞에서는 꼭 멈춰야 해!', retry: '괜찮아! 정지선 앞에서는 멈춰서 기다려 보자!', hint: '정지선 앞에서는 어떻게 해야 할까?' },
  { id: 'schoolzone', correct: 'slow', light: null, short: '어린이 보호구역', prompt: '어린이 보호구역이야! 천천히 안전하게 가야 해!', praise: '잘했어! 어린이 보호구역에서는 천천히 가야 해!', retry: '괜찮아! 어린이 보호구역에서는 천천히 가야 해!', hint: '어린이 보호구역에서는 어떻게 해야 할까?' }
];
const TOWN_TRAFFIC_BY_ID = {};
TOWN_TRAFFIC_SCENARIOS.forEach((sc) => { TOWN_TRAFFIC_BY_ID[sc.id] = sc; });

const TOWN_CLEANER_ITEMS = {
  newspaper: { id: 'newspaper', name: '신문지', bin: 'paper', binName: '종이', hint: '종이는 종이 수거함에 쏙!' },
  box: { id: 'box', name: '종이 상자', bin: 'paper', binName: '종이', hint: '종이는 종이 수거함에 쏙!' },
  paperbag: { id: 'paperbag', name: '종이봉투', bin: 'paper', binName: '종이', hint: '종이는 종이 수거함에 쏙!' },
  bottle: { id: 'bottle', name: '페트병', bin: 'plastic', binName: '플라스틱', hint: '플라스틱은 플라스틱 수거함에 쏙!' },
  container: { id: 'container', name: '플라스틱 용기', bin: 'plastic', binName: '플라스틱', hint: '플라스틱은 플라스틱 수거함에 쏙!' },
  toy: { id: 'toy', name: '플라스틱 장난감', bin: 'plastic', binName: '플라스틱', hint: '플라스틱은 플라스틱 수거함에 쏙!' },
  drinkcan: { id: 'drinkcan', name: '음료 캔', bin: 'can', binName: '캔', hint: '캔은 캔 수거함에 쏙!' },
  aluminum: { id: 'aluminum', name: '알루미늄 캔', bin: 'can', binName: '캔', hint: '캔은 캔 수거함에 쏙!' }
};
const TOWN_CLEANER_STAGES = [
  { id: 'paper', name: '1단계 · 종이', sub: '신문지 · 상자 · 종이봉투', items: ['newspaper', 'box', 'paperbag'] },
  { id: 'plastic', name: '2단계 · 플라스틱', sub: '페트병 · 용기 · 장난감', items: ['bottle', 'container', 'toy'] },
  { id: 'can', name: '3단계 · 캔', sub: '음료 캔 · 알루미늄 캔', items: ['drinkcan', 'aluminum'] },
  { id: 'mixed', name: '4단계 · 모두 섞어서', sub: '종이 · 플라스틱 · 캔', items: ['newspaper', 'box', 'paperbag', 'bottle', 'container', 'toy', 'drinkcan', 'aluminum'] }
];
const TOWN_BIN_NAME = { paper: '종이', plastic: '플라스틱', can: '캔' };

/* ---------- 보상 스티커 확장 ---------- */
if (typeof STICKERS !== 'undefined') {
  STICKERS.carTownCar = { name: '배달 자동차 스티커', kind: 'art', value: 'car' };
  STICKERS.carTownPuppy = { name: '교통경찰 강아지 스티커', kind: 'art', value: 'dog' };
  STICKERS.carTownDino = { name: '공룡 운전사 스티커', kind: 'char', value: 'dino' };
}

/* ============================================================
   효과음 확장 — 모두 기존 tone()/AudioContext 위에서 아주 작고 부드럽게
   ============================================================ */
if (typeof sfx !== 'undefined' && typeof tone === 'function') {
  Object.assign(sfx, {
    ctStart() { [392, 523.25, 659.25].forEach((f, i) => tone(f, i * 0.08, 0.15, 'triangle', 0.045)); },
    ctEngine() { tone(105, 0, 0.26, 'sawtooth', 0.016); tone(140, 0.11, 0.22, 'triangle', 0.02); },
    ctDrive() { tone(300, 0, 0.07, 'square', 0.012); tone(360, 0.1, 0.07, 'square', 0.012); },
    ctDriveSlow() { tone(220, 0, 0.15, 'triangle', 0.018); tone(250, 0.17, 0.15, 'triangle', 0.014); },
    ctLoad() { tone(520, 0, 0.08, 'triangle', 0.034); tone(700, 0.06, 0.1, 'triangle', 0.03); },
    ctBell() { tone(1175, 0, 0.35, 'sine', 0.034); tone(1568, 0.17, 0.4, 'sine', 0.03); },
    ctLight() { tone(659.25, 0, 0.16, 'sine', 0.024); },
    ctBrake() { tone(320, 0, 0.12, 'sine', 0.02); tone(240, 0.1, 0.16, 'sine', 0.018); },
    ctStep() { tone(260, 0, 0.06, 'triangle', 0.018); tone(300, 0.15, 0.06, 'triangle', 0.016); },
    ctCollect() { tone(440, 0, 0.08, 'triangle', 0.03); tone(660, 0.07, 0.12, 'triangle', 0.028); },
    ctSparkle() { [1046.5, 1318.5, 1568].forEach((f, i) => tone(f, i * 0.07, 0.16, 'sine', 0.025)); },
    ctApplause() { for (let i = 0; i < 6; i++) tone(700 + i * 70, i * 0.07, 0.06, 'triangle', 0.014); }
  });
}

/* ============================================================
   잔잔한 배경음악 — WebAudio 톤만 사용, 음성보다 훨씬 작게
   ============================================================ */
const TOWN_BGM_KEY = 'sian.town.bgm';
const TOWN_BGM_CHORDS = [
  [261.63, 329.63, 392.0],
  [293.66, 349.23, 440.0],
  [329.63, 392.0, 493.88],
  [246.94, 293.66, 392.0]
];
const townBgm = { enabled: lsGet(TOWN_BGM_KEY) !== 'off', timer: 0, step: 0, bar: 0 };
function townBgmAllowed() {
  return soundOn && townBgm.enabled && !document.hidden && typeof routeNow === 'string' && /^town-/.test(routeNow);
}
function townBgmTick() {
  if (!townBgmAllowed()) { townBgm.timer = 0; return; }
  const chord = TOWN_BGM_CHORDS[townBgm.bar % TOWN_BGM_CHORDS.length];
  const n = chord[townBgm.step % chord.length];
  tone(n, 0, 0.72, 'sine', 0.012);
  if (townBgm.step % chord.length === 0) tone(chord[0] / 2, 0, 1.35, 'sine', 0.007);
  townBgm.step += 1;
  if (townBgm.step % chord.length === 0) townBgm.bar += 1;
  townBgm.timer = setTimeout(townBgmTick, 760);
}
function startTownBgm() {
  if (townBgm.timer || !townBgmAllowed()) return;
  townBgm.step = 0;
  townBgmTick();
}
function stopTownBgm() {
  if (townBgm.timer) { clearTimeout(townBgm.timer); townBgm.timer = 0; }
}
function updateTownBgmUI() {
  document.querySelectorAll('[data-bgm-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', townBgm.enabled ? 'true' : 'false');
    const label = btn.querySelector('.ct-bgm-label');
    if (label) label.textContent = townBgm.enabled ? '배경음 켜짐' : '배경음 꺼짐';
  });
}
function townBgmSync() {
  if (townBgmAllowed()) startTownBgm(); else stopTownBgm();
  updateTownBgmUI();
}
function toggleTownBgm() {
  townBgm.enabled = !townBgm.enabled;
  lsSet(TOWN_BGM_KEY, townBgm.enabled ? 'on' : 'off');
  if (townBgm.enabled) sfx.tap();
  townBgmSync();
}

/* ============================================================
   그림 — 기존 놀이학교의 굵은 먹색 테두리와 파스텔 색을 그대로 사용
   ============================================================ */
function ctFaceEyes() {
  return `<circle class="ct-eye" cx="205" cy="96" r="8" fill="#40304D"/>
    <circle class="ct-eye" cx="235" cy="96" r="8" fill="#40304D"/>
    <circle class="ct-eye-shine" cx="208" cy="93" r="2.6" fill="#FFFDF8"/>
    <circle class="ct-eye-shine" cx="238" cy="93" r="2.6" fill="#FFFDF8"/>
    <path class="ct-mouth-smile" d="M207 111 Q220 124 233 111" fill="none" stroke="#40304D" stroke-width="5" stroke-linecap="round"/>
    <ellipse class="ct-mouth-o" cx="220" cy="114" rx="7" ry="9" fill="#40304D"/>
    <circle cx="190" cy="108" r="7" fill="#FF8FB0" opacity=".55"/>
    <circle cx="250" cy="108" r="7" fill="#FF8FB0" opacity=".55"/>`;
}
function ctWheel(cx, cy, r) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#40304D"/>
    <g class="ct-wheel">
      <circle cx="${cx}" cy="${cy}" r="${r * 0.48}" fill="#FFFDF8"/>
      <path d="M${cx - r * 0.32} ${cy} H${cx + r * 0.32} M${cx} ${cy - r * 0.32} V${cy + r * 0.32}" stroke="#40304D" stroke-width="${Math.max(3, r * 0.17)}" stroke-linecap="round"/>
    </g>`;
}
function ctDeliveryCarSVG() {
  return `<svg class="ct-car-svg" viewBox="0 0 360 210" aria-hidden="true" focusable="false">
    <ellipse cx="180" cy="190" rx="152" ry="12" fill="#40304D" opacity=".14"/>
    <rect x="14" y="42" width="168" height="108" rx="25" fill="#FFFDF8" stroke="#40304D" stroke-width="6"/>
    <rect x="27" y="56" width="142" height="80" rx="16" fill="#FFE8B5" stroke="#40304D" stroke-width="3.5" stroke-dasharray="8 8"/>
    <path d="M164 44 H246 C272 44 290 56 302 80 L322 104 C334 114 336 136 326 150 H164 Z" fill="#FFD65A" stroke="#40304D" stroke-width="6" stroke-linejoin="round"/>
    <path d="M246 55 H282 C292 55 299 61 305 74 L313 88 H246 Z" fill="#C9EEFF" stroke="#40304D" stroke-width="4" stroke-linejoin="round"/>
    <path d="M180 50 H238" stroke="#FFF3B8" stroke-width="5" stroke-linecap="round"/>
    ${ctFaceEyes()}
    <circle cx="325" cy="128" r="9" fill="#FFF3A8" stroke="#40304D" stroke-width="3.5"/>
    <path d="M16 78 H30 M156 78 H170" stroke="#FFB347" stroke-width="6" stroke-linecap="round"/>
    ${ctWheel(80, 154, 24)}${ctWheel(264, 154, 24)}
  </svg>`;
}
function ctTrafficCarSVG() {
  return `<svg class="ct-car-svg" viewBox="0 0 330 200" aria-hidden="true" focusable="false">
    <ellipse cx="165" cy="180" rx="138" ry="11" fill="#40304D" opacity=".14"/>
    <path d="M24 142 V116 C24 98 38 88 58 88 H98 C114 58 142 44 178 44 C212 44 240 60 256 92 L272 104 C296 112 306 126 304 148 C302 158 294 164 282 164 H36 C28 164 24 156 24 142 Z" fill="#FF7B8D" stroke="#40304D" stroke-width="6" stroke-linejoin="round"/>
    <path d="M116 88 C130 66 152 56 178 56 C202 56 220 66 234 88 Z" fill="#C9EEFF" stroke="#40304D" stroke-width="4" stroke-linejoin="round"/>
    <path d="M177 58 V88" stroke="#40304D" stroke-width="3.5"/>
    <circle class="ct-eye" cx="118" cy="111" r="8" fill="#40304D"/>
    <circle class="ct-eye" cx="158" cy="111" r="8" fill="#40304D"/>
    <circle class="ct-eye-shine" cx="121" cy="108" r="2.6" fill="#FFFDF8"/>
    <circle class="ct-eye-shine" cx="161" cy="108" r="2.6" fill="#FFFDF8"/>
    <path class="ct-mouth-smile" d="M119 127 Q138 142 157 127" fill="none" stroke="#40304D" stroke-width="5" stroke-linecap="round"/>
    <ellipse class="ct-mouth-o" cx="138" cy="131" rx="7" ry="9" fill="#40304D"/>
    <circle cx="101" cy="124" r="7" fill="#FFB6C1" opacity=".7"/>
    <circle cx="174" cy="124" r="7" fill="#FFB6C1" opacity=".7"/>
    <path d="M40 108 H84" stroke="#FFB2BD" stroke-width="5" stroke-linecap="round"/>
    <circle cx="290" cy="130" r="9" fill="#FFF3A8" stroke="#40304D" stroke-width="3.5"/>
    ${ctWheel(92, 160, 23)}${ctWheel(246, 160, 23)}
  </svg>`;
}
function ctCleanerTruckSVG() {
  return `<svg class="ct-car-svg" viewBox="0 0 380 220" aria-hidden="true" focusable="false">
    <ellipse cx="190" cy="198" rx="160" ry="12" fill="#40304D" opacity=".14"/>
    <path d="M16 58 C16 46 24 38 36 38 H176 C186 38 194 46 194 58 V156 H16 Z" fill="#DDF7EF" stroke="#40304D" stroke-width="6" stroke-linejoin="round"/>
    <rect x="30" y="54" width="150" height="84" rx="14" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5" stroke-dasharray="8 8"/>
    <path d="M190 66 H270 C294 66 312 80 326 104 L346 126 C356 136 354 158 342 166 H190 Z" fill="#7ED9C4" stroke="#40304D" stroke-width="6" stroke-linejoin="round"/>
    <path d="M266 76 H300 C310 76 318 83 324 96 L331 108 H266 Z" fill="#C9EEFF" stroke="#40304D" stroke-width="4" stroke-linejoin="round"/>
    <g transform="translate(-6 0)">${ctFaceEyes()}</g>
    <path d="M190 48 H258" stroke="#BDF2E8" stroke-width="5" stroke-linecap="round"/>
    <circle cx="346" cy="146" r="9" fill="#FFF3A8" stroke="#40304D" stroke-width="3.5"/>
    <path d="M20 92 H34 M180 92 H194" stroke="#2E9E86" stroke-width="6" stroke-linecap="round"/>
    ${ctWheel(86, 170, 25)}${ctWheel(282, 170, 25)}
  </svg>`;
}
function ctPoliceDogSVG() {
  return `<svg class="ct-dog-svg" viewBox="0 0 170 190" aria-hidden="true" focusable="false">
    <ellipse cx="86" cy="178" rx="54" ry="9" fill="#40304D" opacity=".14"/>
    <path d="M56 108 H118 L128 164 C128 171 122 176 114 176 H60 C52 176 46 171 46 164 Z" fill="#5E9EEB" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
    <rect x="66" y="120" width="42" height="26" rx="8" fill="#FFFDF8" stroke="#40304D" stroke-width="3"/>
    <path d="M81 127 L89 133 L81 139" fill="none" stroke="#40304D" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="ct-dog-wave">
      <path d="M124 118 C140 108 148 94 150 80" fill="none" stroke="#40304D" stroke-width="15" stroke-linecap="round"/>
      <path d="M124 118 C140 108 148 94 150 80" fill="none" stroke="#E9B27C" stroke-width="9" stroke-linecap="round"/>
    </g>
    <ellipse cx="44" cy="68" rx="15" ry="27" transform="rotate(-18 44 68)" fill="#B87B4C" stroke="#40304D" stroke-width="5"/>
    <ellipse cx="126" cy="68" rx="15" ry="27" transform="rotate(18 126 68)" fill="#B87B4C" stroke="#40304D" stroke-width="5"/>
    <ellipse cx="85" cy="82" rx="43" ry="38" fill="#E9B27C" stroke="#40304D" stroke-width="5"/>
    <path d="M46 48 C54 22 116 22 124 48 Z" fill="#3F6FB5" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
    <path d="M40 48 H130" stroke="#40304D" stroke-width="6" stroke-linecap="round"/>
    <rect x="75" y="37" width="20" height="16" rx="5" fill="#FFD65A" stroke="#40304D" stroke-width="3"/>
    <circle cx="69" cy="75" r="6" fill="#40304D"/><circle cx="101" cy="75" r="6" fill="#40304D"/>
    <circle cx="71" cy="73" r="2" fill="#FFFDF8"/><circle cx="103" cy="73" r="2" fill="#FFFDF8"/>
    <ellipse cx="85" cy="91" rx="7" ry="5.5" fill="#40304D"/>
    <path d="M85 96 Q78 106 71 99 M85 96 Q92 106 99 99" fill="none" stroke="#40304D" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M79 104 Q85 116 91 104 Z" fill="#FF8FB0" stroke="#40304D" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="56" cy="94" r="6" fill="#FF8FB0" opacity=".55"/>
    <circle cx="114" cy="94" r="6" fill="#FF8FB0" opacity=".55"/>
  </svg>`;
}

/* 배달 물건 3종 (나머지는 기존 app.js 의 ART 재사용) */
function ctBreadSVG() {
  return `<svg class="art-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g stroke="#40304D" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M16 56 C16 40 32 30 50 30 C68 30 84 40 84 56 C84 68 72 74 62 74 H38 C28 74 16 68 16 56 Z" fill="#F4B76A"/>
    <path d="M24 52 C37 44 63 44 76 52" fill="none" stroke="#D98E3B" stroke-width="3"/>
    <path d="M36 38 L32 48 M50 34 L46 46 M64 38 L68 48" fill="none" stroke="#FFF0CE" stroke-width="4"/>
  </g></svg>`;
}
function ctToyCarSVG() {
  return `<svg class="art-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g stroke="#40304D" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M12 58 H88 V68 C88 73 84 76 79 76 H21 C16 76 12 73 12 68 Z" fill="#7CC6F2"/>
    <path d="M30 58 L39 38 H66 C74 38 79 44 82 58 Z" fill="#FF8FB0"/>
    <path d="M44 43 H59 V54 H36 Z" fill="#FFF3A8"/>
    <circle cx="28" cy="76" r="9" fill="#40304D"/><circle cx="28" cy="76" r="3.5" fill="#FFFDF8"/>
    <circle cx="72" cy="76" r="9" fill="#40304D"/><circle cx="72" cy="76" r="3.5" fill="#FFFDF8"/>
    <circle cx="43" cy="64" r="2.8" fill="#40304D"/><circle cx="55" cy="64" r="2.8" fill="#40304D"/>
    <path d="M45 69 Q49 73 53 69" fill="none" stroke="#40304D" stroke-width="2.6"/>
  </g></svg>`;
}
function ctDinoToySVG() {
  return `<svg class="art-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g stroke="#40304D" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M20 70 C20 52 34 38 52 38 C62 38 70 42 76 50 L88 54 C93 56 94 64 89 68 L80 72 C72 82 54 86 38 82 C26 79 20 76 20 70 Z" fill="#8FD98B"/>
    <path d="M32 44 L29 31 L42 39 M48 39 L50 25 L60 38 M65 40 L72 29 L76 43" fill="#FFD65A"/>
    <circle cx="73" cy="57" r="3.4" fill="#40304D"/>
    <path d="M79 66 Q83 69 87 65" fill="none" stroke="#40304D" stroke-width="2.8"/>
    <path d="M28 76 L24 86 M42 81 L40 89" fill="none" stroke="#40304D" stroke-width="4"/>
    <circle cx="66" cy="63" r="4" fill="#FF8FB0" opacity=".65"/>
  </g></svg>`;
}

/* 분리수거 물건 8종 */
function ctTrashSVG(id) {
  const wrap = (inner) => `<svg class="art-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g stroke="#40304D" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
  if (id === 'newspaper') return wrap(`<path d="M18 25 H76 V78 H18 Z" fill="#FFFDF8"/><path d="M76 34 H86 V72 C86 76 82 78 78 78" fill="none"/><rect x="28" y="34" width="22" height="18" rx="3" fill="#C9EEFF"/><path d="M28 60 H66 M28 68 H60 M58 36 H68 M58 44 H68" fill="none" stroke-width="3"/>`);
  if (id === 'box') return wrap(`<path d="M18 38 L50 26 L82 38 V76 H18 Z" fill="#E9B27C"/><path d="M18 38 H82 M50 26 V76" fill="none"/><path d="M40 26 H60 V42 H40 Z" fill="#FFF0CE"/><path d="M28 72 H40" fill="none" stroke-width="3"/>`);
  if (id === 'paperbag') return wrap(`<path d="M26 34 H74 L80 82 H20 Z" fill="#F4D59B"/><path d="M34 34 C34 18 66 18 66 34" fill="none"/><path d="M34 48 H66" fill="none" stroke="#D9A95D" stroke-width="3"/><path d="M38 62 L48 56 L58 62" fill="none" stroke="#2E9E86" stroke-width="3.4"/>`);
  if (id === 'bottle') return wrap(`<rect x="42" y="14" width="16" height="12" rx="3" fill="#7CC6F2"/><path d="M39 28 H61 L66 42 V78 C66 83 62 86 57 86 H43 C38 86 34 83 34 78 V42 Z" fill="#D7F1FF"/><rect x="34" y="48" width="32" height="20" fill="#FFD65A"/><path d="M38 58 H62" fill="none" stroke-width="2.6"/>`);
  if (id === 'container') return wrap(`<rect x="18" y="36" width="64" height="44" rx="10" fill="#FFD65A"/><rect x="14" y="28" width="72" height="14" rx="6" fill="#FFE9A8"/><rect x="34" y="50" width="32" height="18" rx="4" fill="#FFFDF8" stroke-width="2.8"/><path d="M42 58 H58" fill="none" stroke-width="2.6"/>`);
  if (id === 'toy') return wrap(`<rect x="24" y="30" width="52" height="52" rx="10" fill="#FFA65C"/><circle cx="40" cy="52" r="4" fill="#40304D"/><circle cx="60" cy="52" r="4" fill="#40304D"/><path d="M42 64 Q50 71 58 64" fill="none"/><path d="M24 42 H76" fill="none" stroke="#FFD65A" stroke-width="5"/><circle cx="38" cy="32" r="4" fill="#7CC6F2"/><circle cx="62" cy="32" r="4" fill="#7CC6F2"/>`);
  if (id === 'drinkcan') return wrap(`<path d="M34 24 H66 V78 C66 84 62 88 56 88 H44 C38 88 34 84 34 78 Z" fill="#FF6F7D"/><ellipse cx="50" cy="24" rx="16" ry="6" fill="#E5E1EC"/><path d="M42 22 Q50 17 58 22" fill="none" stroke-width="2.8"/><path d="M50 46 L53 54 L61 55 L55 60 L57 68 L50 64 L43 68 L45 60 L39 55 L47 54 Z" fill="#FFF3A8" stroke-width="2.4"/>`);
  if (id === 'aluminum') return wrap(`<path d="M30 30 H70 L74 78 C74 84 69 88 63 88 H37 C31 88 26 84 26 78 Z" fill="#D9E2EC"/><ellipse cx="50" cy="30" rx="20" ry="7" fill="#F4F7FB"/><path d="M44 27 Q50 23 56 27" fill="none" stroke-width="2.8"/><path d="M42 50 L50 42 L58 50 M58 62 L50 70 L42 62" fill="none" stroke="#2E9E86" stroke-width="4"/>`);
  return '';
}
function ctBinIconSVG(material) {
  const colors = { paper: '#74B9FF', plastic: '#FFB347', can: '#6CCB7A' };
  const col = colors[material] || '#74B9FF';
  const icon = material === 'paper'
    ? `<rect x="38" y="24" width="24" height="20" rx="3" fill="#FFFDF8"/><path d="M42 30 H58 M42 36 H54" fill="none" stroke="#40304D" stroke-width="2.5"/>`
    : material === 'plastic'
      ? `<rect x="46" y="14" width="8" height="7" rx="2" fill="#FFFDF8"/><path d="M43 21 H57 L61 30 V46 H39 V30 Z" fill="#D7F1FF"/><path d="M39 33 H61" fill="none" stroke="#40304D" stroke-width="2.4"/>`
      : `<path d="M38 20 H62 V46 H38 Z" fill="#FF8A9A"/><ellipse cx="50" cy="20" rx="12" ry="4" fill="#F4F7FB"/><path d="M45 32 H55" fill="none" stroke="#FFFDF8" stroke-width="3"/>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <path d="M20 32 H80 L74 86 H26 Z" fill="${col}" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
    <rect x="14" y="22" width="72" height="16" rx="8" fill="${col}" stroke="#40304D" stroke-width="5"/>
    <g stroke="#40304D" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${icon}</g>
  </svg>`;
}

/* 마을 배경 */
function ctBackdropSVG(kind) {
  if (kind === 'traffic') {
    return `<svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="800" height="360" fill="#CDEFFF"/>
      <circle cx="692" cy="58" r="32" fill="#FFD65A" stroke="#40304D" stroke-width="5"/>
      <g fill="#FFFDF8" opacity=".95"><ellipse cx="132" cy="64" rx="48" ry="20"/><ellipse cx="174" cy="56" rx="32" ry="16"/><ellipse cx="410" cy="46" rx="44" ry="18"/><ellipse cx="446" cy="40" rx="26" ry="13"/></g>
      <path d="M0 205 C120 170 210 176 310 202 C410 160 530 160 640 198 C700 176 760 178 800 194 V252 H0 Z" fill="#A8DFB6"/>
      <rect x="46" y="128" width="112" height="112" rx="14" fill="#FFD6E4" stroke="#40304D" stroke-width="5"/>
      <path d="M36 132 L102 92 L168 132 Z" fill="#FF8FB0" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
      <rect x="82" y="164" width="40" height="40" rx="6" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <rect x="600" y="146" width="122" height="98" rx="14" fill="#FFE8A8" stroke="#40304D" stroke-width="5"/>
      <path d="M588 148 L660 106 L734 148 Z" fill="#FFB347" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
      <rect x="642" y="176" width="38" height="36" rx="6" fill="#C9EEFF" stroke="#40304D" stroke-width="3.5"/>
      <rect x="250" y="140" width="74" height="100" rx="10" fill="#C9EEFF" stroke="#40304D" stroke-width="4"/>
      <circle cx="287" cy="170" r="18" fill="#8FD98B" stroke="#40304D" stroke-width="3"/>
      <rect x="0" y="242" width="800" height="118" fill="#ACA7BA"/>
      <rect x="0" y="232" width="800" height="14" fill="#F4EFE6"/>
      <path d="M20 300 H200 M260 300 H440 M500 300 H680" stroke="#FFFDF8" stroke-width="8" stroke-linecap="round" stroke-dasharray="34 24"/>
      <circle cx="220" cy="220" r="24" fill="#6CCB7A" stroke="#40304D" stroke-width="4"/><rect x="215" y="236" width="10" height="20" fill="#A9744B" stroke="#40304D" stroke-width="3"/>
      <circle cx="566" cy="218" r="22" fill="#6CCB7A" stroke="#40304D" stroke-width="4"/><rect x="561" y="232" width="10" height="22" fill="#A9744B" stroke="#40304D" stroke-width="3"/>
    </svg>`;
  }
  if (kind === 'cleaner') {
    return `<svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="800" height="360" fill="#D5F1FF"/>
      <circle cx="688" cy="58" r="32" fill="#FFD65A" stroke="#40304D" stroke-width="5"/>
      <g fill="#FFFDF8"><ellipse cx="150" cy="60" rx="48" ry="20"/><ellipse cx="192" cy="52" rx="30" ry="15"/><ellipse cx="490" cy="52" rx="44" ry="18"/><ellipse cx="528" cy="46" rx="28" ry="14"/></g>
      <path d="M0 212 C120 170 240 184 340 204 C460 164 600 168 800 204 V260 H0 Z" fill="#9FDEB0"/>
      <rect x="58" y="134" width="122" height="110" rx="16" fill="#FFE3EE" stroke="#40304D" stroke-width="5"/>
      <path d="M46 138 L120 96 L192 138 Z" fill="#FF9DB7" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
      <rect x="98" y="172" width="42" height="42" rx="7" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <rect x="604" y="140" width="124" height="104" rx="16" fill="#DDF7EF" stroke="#40304D" stroke-width="5"/>
      <path d="M592 144 L666 102 L740 144 Z" fill="#7ED9C4" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
      <rect x="648" y="174" width="38" height="40" rx="7" fill="#C9EEFF" stroke="#40304D" stroke-width="3.5"/>
      <circle cx="300" cy="222" r="27" fill="#6CCB7A" stroke="#40304D" stroke-width="4"/><rect x="294" y="240" width="12" height="20" fill="#A9744B" stroke="#40304D" stroke-width="3"/>
      <circle cx="514" cy="218" r="27" fill="#6CCB7A" stroke="#40304D" stroke-width="4"/><rect x="508" y="238" width="12" height="22" fill="#A9744B" stroke="#40304D" stroke-width="3"/>
      <g fill="#FF8FB0" stroke="#40304D" stroke-width="2"><circle cx="230" cy="264" r="6"/><circle cx="406" cy="258" r="6"/><circle cx="570" cy="264" r="6"/></g>
      <rect x="0" y="250" width="800" height="110" fill="#B8B3C8"/>
      <rect x="0" y="240" width="800" height="14" fill="#F4EFE6"/>
      <path d="M20 308 H210 M270 308 H460 M520 308 H700" stroke="#FFFDF8" stroke-width="8" stroke-linecap="round" stroke-dasharray="34 24"/>
      <g transform="translate(360 140)" fill="none" stroke="#2E9E86" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M0 14 A20 20 0 0 1 34 2"/><path d="M34 2 L34 12 M34 2 L24 2"/>
        <path d="M38 26 A20 20 0 0 1 4 38"/><path d="M4 38 L4 28 M4 38 L14 38"/>
      </g>
    </svg>`;
  }
  return `<svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <rect width="800" height="360" fill="#CDEFFF"/>
    <circle cx="694" cy="56" r="32" fill="#FFD65A" stroke="#40304D" stroke-width="5"/>
    <g fill="#FFFDF8"><ellipse cx="126" cy="58" rx="48" ry="20"/><ellipse cx="166" cy="50" rx="30" ry="15"/><ellipse cx="462" cy="48" rx="44" ry="18"/><ellipse cx="500" cy="42" rx="28" ry="14"/></g>
    <path d="M0 210 C120 174 230 182 340 204 C460 166 600 168 800 200 V256 H0 Z" fill="#A8DFB6"/>
    <g>
      <rect x="42" y="132" width="156" height="116" rx="16" fill="#FFE3EE" stroke="#40304D" stroke-width="5"/>
      <path d="M34 134 H206 L194 164 H46 Z" fill="#FF8FB0" stroke="#40304D" stroke-width="4" stroke-linejoin="round"/>
      <rect x="58" y="176" width="124" height="52" rx="8" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <circle cx="96" cy="198" r="15" fill="#FF6F7D" stroke="#40304D" stroke-width="3"/>
      <text x="150" y="207" text-anchor="middle" font-family="Jua, sans-serif" font-size="22" fill="#40304D">과일</text>
    </g>
    <g>
      <rect x="250" y="146" width="140" height="102" rx="16" fill="#FFF1C9" stroke="#40304D" stroke-width="5"/>
      <path d="M240 148 H400 L388 176 H252 Z" fill="#FFB347" stroke="#40304D" stroke-width="4" stroke-linejoin="round"/>
      <rect x="266" y="184" width="108" height="44" rx="8" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <path d="M292 208 C292 198 302 194 314 194 C326 194 336 198 336 208 Z" fill="#F4B76A" stroke="#40304D" stroke-width="3"/>
      <text x="300" y="220" text-anchor="middle" font-family="Jua, sans-serif" font-size="0" fill="#40304D"> </text>
    </g>
    <g>
      <rect x="592" y="132" width="164" height="116" rx="16" fill="#E0F2FF" stroke="#40304D" stroke-width="5"/>
      <path d="M584 134 H764 L752 164 H596 Z" fill="#7CC6F2" stroke="#40304D" stroke-width="4" stroke-linejoin="round"/>
      <rect x="610" y="176" width="128" height="52" rx="8" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <circle cx="650" cy="202" r="14" fill="#FFD65A" stroke="#40304D" stroke-width="3"/>
      <path d="M650 188 L650 202 L660 208" fill="none" stroke="#40304D" stroke-width="3"/>
      <rect x="682" y="190" width="28" height="26" rx="5" fill="#8FD98B" stroke="#40304D" stroke-width="3"/>
      <text x="696" y="209" text-anchor="middle" font-family="Jua, sans-serif" font-size="16" fill="#40304D">장난감</text>
    </g>
    <rect x="0" y="246" width="800" height="114" fill="#B8B3C8"/>
    <rect x="0" y="236" width="800" height="14" fill="#F4EFE6"/>
    <path d="M20 304 H200 M260 304 H440 M500 304 H680" stroke="#FFFDF8" stroke-width="8" stroke-linecap="round" stroke-dasharray="34 24"/>
  </svg>`;
}

function ctItemArt(artId) {
  if (artId === 'apple' || artId === 'banana' || artId === 'strawberry' || artId === 'ball' || artId === 'car') return artSVG(artId);
  if (artId === 'ctBread') return ctBreadSVG();
  if (artId === 'ctToyCar') return ctToyCarSVG();
  if (artId === 'ctDinoToy') return ctDinoToySVG();
  if (TOWN_CLEANER_ITEMS[artId]) return ctTrashSVG(artId);
  return artSVG(artId);
}

function ctMenuArtHTML(kind) {
  if (kind === 'menuDelivery') {
    return `<div class="ct-menu-scene ct-menu-delivery">${ctDeliveryCarSVG()}</div>`;
  }
  if (kind === 'menuTraffic') {
    return `<div class="ct-menu-scene ct-menu-traffic">${ctTrafficCarSVG()}<span class="ct-mini-signal"><i class="r"></i><i class="y"></i><i class="g"></i></span></div>`;
  }
  return `<div class="ct-menu-scene ct-menu-cleaner">${ctCleanerTruckSVG()}<span class="ct-mini-bins"><i>종이</i><i>플라스틱</i><i>캔</i></span></div>`;
}

/* ============================================================
   공통 도우미
   ============================================================ */
function ctClipMs(key, fallback) {
  const fb = typeof fallback === 'number' ? fallback : 800;
  if (!soundOn) return fb;
  try {
    const info = clipInfo(key);
    return (info && info.dur) ? Math.max(180, Math.round(info.dur * 1000) + 140) : fb;
  } catch (e) { return fb; }
}
function ctRandInt(from, to) { return from + Math.floor(Math.random() * (to - from + 1)); }
function ctSetMood(el, mood, ms) {
  if (!el) return;
  el.dataset.mood = mood;
  if (ms) {
    const epoch = el.dataset.moodEpoch = String((Number(el.dataset.moodEpoch) || 0) + 1);
    later(() => { if (el.dataset.moodEpoch === epoch) el.dataset.mood = 'smile'; }, ms);
  }
}
function ctBurst(container, count) {
  if (!container) return;
  container.innerHTML = '';
  const chars = ['★', '♥', '✦', '★', '♥'];
  for (let i = 0; i < (count || 7); i++) {
    const s = document.createElement('span');
    s.textContent = chars[i % chars.length];
    s.style.setProperty('--bx', ((i * 37) % 80 - 40) + '%');
    s.style.setProperty('--by', (-28 - ((i * 23) % 50)) + 'px');
    s.style.setProperty('--br', ((i % 2 ? 1 : -1) * (8 + i * 2)) + 'deg');
    s.style.animationDelay = (i * 55) + 'ms';
    container.appendChild(s);
  }
  later(() => { if (container) container.innerHTML = ''; }, 1300);
}
function ctFlyClone(fromEl, toEl, layer, html) {
  if (!fromEl || !toEl || !layer) return;
  try {
    const lr = layer.getBoundingClientRect();
    const fr = fromEl.getBoundingClientRect();
    const tr = toEl.getBoundingClientRect();
    const node = document.createElement('div');
    node.className = 'ct-fly-item';
    node.innerHTML = html || fromEl.innerHTML;
    const fw = Math.max(36, fr.width * 0.7);
    const fh = Math.max(36, fr.height * 0.7);
    const sx = fr.left + fr.width / 2 - lr.left - fw / 2;
    const sy = fr.top + fr.height / 2 - lr.top - fh / 2;
    const ex = tr.left + tr.width / 2 - lr.left - fw / 2;
    const ey = tr.top + tr.height / 2 - lr.top - fh / 2;
    node.style.width = fw + 'px';
    node.style.height = fh + 'px';
    node.style.transform = `translate(${sx}px, ${sy}px) scale(1) rotate(0deg)`;
    layer.appendChild(node);
    requestAnimationFrame(() => {
      node.style.transform = `translate(${ex}px, ${ey}px) scale(.42) rotate(16deg)`;
      node.style.opacity = '0.25';
    });
    later(() => { if (node.parentNode) node.parentNode.removeChild(node); }, 520);
  } catch (e) {}
}
function ctSetText(id, text) { const el = $(id); if (el) el.textContent = text; }

/* ============================================================
   1. 숫자 배달 자동차
   ============================================================ */
const townDelivery = {
  epoch: 0, rangeIdx: 0, rounds: [], round: 0, target: 3, loaded: 0,
  item: null, phase: 'idle', used: []
};

function townAudioKeysForRoute(route) {
  const keys = [];
  const add = (k) => { if (k && keys.indexOf(k) < 0) keys.push(k); };
  if (route === 'car-town') { add('townMenuIntro'); }
  if (route === 'town-delivery') {
    ['townDeliveryIntro', 'townDeliveryStart', 'townDeliveryLoaded', 'townDeliveryDone', 'townComplete'].forEach(add);
    for (let n = 1; n <= 20; n++) add('count:' + n);
    TOWN_DELIVERY_ITEMS.forEach((it) => add(it.clip));
    for (let n = 1; n <= 20; n++) add('townDeliveryGoal:' + n);
  } else if (route === 'town-traffic') {
    ['townTrafficIntro', 'townTrafficStart', 'townTrafficDone', 'townComplete', 'retry'].forEach(add);
    TOWN_TRAFFIC_SCENARIOS.forEach((sc) => { add('townTrafficPrompt:' + sc.id); add('townTrafficPraise:' + sc.id); add('townTrafficRetry:' + sc.id); });
  } else if (route === 'town-cleaner') {
    ['townCleanerIntro', 'townCleanerStart', 'townCleanerDone', 'townComplete', 'retry'].forEach(add);
    for (let n = 1; n <= 4; n++) add('townCleanerStage:' + n);
    Object.keys(TOWN_CLEANER_ITEMS).forEach((id) => add('townCleanerPrompt:' + id));
    ['paper', 'plastic', 'can'].forEach((m) => { add('townCleanerPraise:' + m); add('townCleanerRetry:' + m); });
  }
  return keys;
}
function townPriorityKeysForRoute(route) {
  if (route === 'car-town') return ['townMenuIntro'];
  if (route === 'town-delivery') return ['townDeliveryIntro', 'townDeliveryStart', 'townDeliveryItem:apple', 'townDeliveryGoal:3'];
  if (route === 'town-traffic') return ['townTrafficIntro', 'townTrafficStart', 'townTrafficPrompt:red'];
  if (route === 'town-cleaner') return ['townCleanerIntro', 'townCleanerStart', 'townCleanerStage:1'];
  return [];
}

function renderTownDeliveryRanges() {
  const wrap = $('townDeliveryRanges');
  if (!wrap) return;
  wrap.innerHTML = TOWN_DELIVERY_RANGES.map((r, i) => `<button type="button" class="ct-range-btn ct-range-${r.cls}${i === townDelivery.rangeIdx ? ' selected' : ''}" data-range="${i}" aria-pressed="${i === townDelivery.rangeIdx ? 'true' : 'false'}"><b>${r.label}</b><small>${r.sub}</small></button>`).join('');
}
function buildTownDeliveryRounds(range) {
  const items = shuffle(TOWN_DELIVERY_ITEMS);
  const rounds = [];
  let last = -1;
  for (let i = 0; i < 3; i++) {
    let target = ctRandInt(range.from, range.to);
    if (range.from === range.to) target = range.from;
    else if (target === last) target = ctRandInt(range.from, range.to);
    last = target;
    rounds.push({ item: items[i % items.length], target: target });
  }
  return rounds;
}
function renderTownDeliveryStatic() {
  const bd = $('townDeliveryBackdrop');
  if (bd && !bd.innerHTML.trim()) bd.innerHTML = ctBackdropSVG('delivery');
  const carArt = $('townDeliveryCarArt');
  if (carArt && !carArt.innerHTML.trim()) carArt.innerHTML = ctDeliveryCarSVG();
  const startArt = $('townDeliveryStartArt');
  if (startArt) startArt.innerHTML = `<div class="ct-start-bg">${ctBackdropSVG('delivery')}</div><div class="ct-start-car">${ctDeliveryCarSVG()}</div><div class="ct-start-town-label">과일가게 · 빵집 · 장난감가게</div>`;
}
function enterTownDelivery() {
  townDelivery.epoch += 1;
  townDelivery.phase = 'idle';
  townDelivery.rounds = [];
  townDelivery.round = 0;
  townDelivery.loaded = 0;
  renderTownDeliveryStatic();
  renderTownDeliveryRanges();
  const sv = $('townDeliveryStartView'), gv = $('townDeliveryGameView');
  if (sv) sv.hidden = false;
  if (gv) gv.hidden = true;
  ctSetText('townDeliveryProgress', '배달 0 / 3');
  townBgmSync();
  say('townDeliveryIntro');
}
function leaveTownDelivery() {
  townDelivery.epoch += 1;
  townDelivery.phase = 'idle';
  const car = $('townDeliveryCar');
  if (car) { car.classList.remove('driving', 'arriving'); car.dataset.mood = 'smile'; }
  const bubble = $('townDeliveryBubble');
  if (bubble) bubble.hidden = true;
}
function startTownDelivery() {
  if (routeNow !== 'town-delivery' || townDelivery.phase !== 'idle') return;
  townDelivery.epoch += 1;
  const epoch = townDelivery.epoch;
  townDelivery.phase = 'starting';
  const range = TOWN_DELIVERY_RANGES[townDelivery.rangeIdx] || TOWN_DELIVERY_RANGES[0];
  const sv = $('townDeliveryStartView'), gv = $('townDeliveryGameView');
  if (sv) sv.hidden = true;
  if (gv) gv.hidden = false;
  renderTownDeliveryStatic();
  renderTownDeliveryRanges();
  ctSetText('townDeliveryProgress', '배달 0 / 3');
  ctSetText('townDeliveryPrompt', '배달 출발!');
  ctSetText('townDeliveryHint', '배달 자동차가 출발할 준비를 하고 있어!');
  ctSetText('townDeliveryCount', '0');
  ctSetText('townDeliveryTarget', ' / ?');
  ctSetText('townDeliveryLoadLabel', '잠깐만!');
  const goalArt = $('townDeliveryGoalArt');
  if (goalArt) goalArt.innerHTML = artSVG('star');
  const loadArt = $('townDeliveryLoadArt');
  if (loadArt) loadArt.innerHTML = artSVG('star');
  const dots = $('townDeliveryDots');
  if (dots) dots.innerHTML = '';
  const loadBtn = $('townDeliveryLoadBtn');
  if (loadBtn) { loadBtn.disabled = true; loadBtn.setAttribute('aria-disabled', 'true'); }
  sfx.ctStart(); sfx.ctEngine();
  say('townDeliveryStart');
  later(() => {
    if (epoch !== townDelivery.epoch || routeNow !== 'town-delivery') return;
    townDelivery.rounds = buildTownDeliveryRounds(range);
    townDelivery.round = 0;
    beginTownDeliveryRound();
  }, ctClipMs('townDeliveryStart', 900));
}
function beginTownDeliveryRound() {
  if (routeNow !== 'town-delivery') return;
  const rd = townDelivery.rounds[townDelivery.round];
  if (!rd) return;
  townDelivery.item = rd.item;
  townDelivery.target = rd.target;
  townDelivery.loaded = 0;
  townDelivery.phase = 'loading';
  const item = rd.item;
  const goalArt = $('townDeliveryGoalArt');
  if (goalArt) goalArt.innerHTML = ctItemArt(item.art);
  const loadArt = $('townDeliveryLoadArt');
  if (loadArt) loadArt.innerHTML = ctItemArt(item.art);
  ctSetText('townDeliveryPrompt', `${item.name} ${rd.target}개를 실어 보자!`);
  ctSetText('townDeliveryHint', soundOn ? '목표를 잘 들었지? 물건 버튼을 눌러 하나씩 실어 보자!' : '물건 버튼을 눌러 하나씩 실어 보자!');
  ctSetText('townDeliveryLoadLabel', `${item.name} 싣기`);
  ctSetText('townDeliveryCount', '0');
  ctSetText('townDeliveryTarget', ` / ${rd.target}`);
  ctSetText('townDeliveryProgress', `배달 ${townDelivery.round + 1} / ${townDelivery.rounds.length}`);
  const car = $('townDeliveryCar');
  if (car) { car.classList.remove('driving', 'arriving'); car.dataset.mood = 'smile'; }
  const bubble = $('townDeliveryBubble');
  if (bubble) bubble.hidden = true;
  const cargo = $('townDeliveryCargo');
  if (cargo) {
    cargo.style.setProperty('--cols', rd.target > 12 ? '5' : (rd.target > 6 ? '4' : '3'));
    cargo.innerHTML = Array.from({ length: rd.target }, (_, i) => `<span class="ct-cargo-slot" data-i="${i}"></span>`).join('');
  }
  const btn = $('townDeliveryLoadBtn');
  if (btn) { btn.classList.remove('done'); btn.disabled = false; btn.setAttribute('aria-disabled', 'false'); }
  renderTownDeliveryDots();
  say([item.clip, 'townDeliveryGoal:' + rd.target]);
}
function renderTownDeliveryDots() {
  const dots = $('townDeliveryDots');
  if (!dots) return;
  const total = Math.min(townDelivery.target, 20);
  dots.innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < townDelivery.loaded ? 'on' : ''}"></i>`).join('');
}
function onTownDeliveryLoad() {
  if (routeNow !== 'town-delivery') return;
  if (townDelivery.phase !== 'loading') return;
  if (townDelivery.loaded >= townDelivery.target) return;
  const epoch = townDelivery.epoch;
  const item = townDelivery.item;
  const rd = townDelivery.rounds[townDelivery.round];
  townDelivery.loaded += 1;
  const n = townDelivery.loaded;
  sfx.ctLoad();
  say('count:' + n);
  const cargo = $('townDeliveryCargo');
  const slot = cargo ? cargo.querySelector(`.ct-cargo-slot[data-i="${n - 1}"]`) : null;
  if (slot) { slot.innerHTML = ctItemArt(item.art); slot.classList.add('filled'); }
  const btn = $('townDeliveryLoadBtn');
  ctFlyClone(btn && btn.querySelector('.ct-load-art'), slot || cargo, $('townDeliveryFly'), ctItemArt(item.art));
  ctSetText('townDeliveryCount', String(n));
  renderTownDeliveryDots();
  const car = $('townDeliveryCar');
  ctSetMood(car, 'happy', 650);
  if (n >= townDelivery.target) {
    townDelivery.phase = 'loaded';
    if (btn) { btn.classList.add('done'); btn.disabled = true; btn.setAttribute('aria-disabled', 'true'); }
    ctSetText('townDeliveryHint', '모두 실었어! 이제 배달하러 출발!');
    later(() => {
      if (epoch !== townDelivery.epoch || routeNow !== 'town-delivery' || townDelivery.phase !== 'loaded') return;
      townDelivery.phase = 'departing';
      sfx.ctEngine(); sfx.ctDrive();
      if (car) { car.classList.add('driving'); car.dataset.mood = 'happy'; }
      ctSetText('townDeliveryHint', `${item.name} ${townDelivery.target}개를 모두 실었어! 배달하러 가자!`);
      say('townDeliveryLoaded');
      later(() => {
        if (epoch !== townDelivery.epoch || routeNow !== 'town-delivery' || townDelivery.phase !== 'departing') return;
        arriveTownDelivery();
      }, ctClipMs('townDeliveryLoaded', 1500) + 650);
    }, ctClipMs('count:' + n, 450));
  }
}
function arriveTownDelivery() {
  if (routeNow !== 'town-delivery') return;
  const epoch = townDelivery.epoch;
  townDelivery.phase = 'arrived';
  const car = $('townDeliveryCar');
  if (car) { car.classList.remove('driving'); car.classList.add('arriving'); car.dataset.mood = 'happy'; }
  sfx.ctBell(); sfx.correct(); sfx.star();
  const bubble = $('townDeliveryBubble');
  if (bubble) { bubble.hidden = false; bubble.innerHTML = `<b>배달 도착!</b><span>🎉 ${escapeHTML(townDelivery.item.name)} 전달 완료!</span>`; }
  ctBurst($('townDeliveryBurst'), 8);
  ctSetText('townDeliveryHint', `배달 성공! ${townDelivery.item.name} ${townDelivery.target}개를 잘 전했어!`);
  say('townDeliveryDone');
  later(() => {
    if (epoch !== townDelivery.epoch || routeNow !== 'town-delivery' || townDelivery.phase !== 'arrived') return;
    if (townDelivery.round + 1 < townDelivery.rounds.length) {
      townDelivery.round += 1;
      beginTownDeliveryRound();
    } else {
      completeTownDelivery();
    }
  }, Math.max(1700, ctClipMs('townDeliveryDone', 1200) + 250));
}
function completeTownDelivery() {
  if (townDelivery.phase === 'done') return;
  townDelivery.phase = 'done';
  const epoch = townDelivery.epoch;
  sfx.win(); sfx.star();
  say('townComplete');
  const g = grantReward('carTownCar');
  later(() => {
    if (epoch !== townDelivery.epoch || routeNow !== 'town-delivery') return;
    showReward({
      char: 'dino',
      title: '숫자 배달을 모두 마쳤어!',
      sub: g.sub,
      stickerId: 'carTownCar',
      newSticker: g.isNew,
      buttons: [
        { label: '한 번 더 배달하기', cls: 'primary', span: true, fn: () => { if (routeNow === 'town-delivery') { townDelivery.phase = 'idle'; startTownDelivery(); } } },
        { label: '다른 자동차 놀이', cls: 'secondary', fn: () => go('car-town') },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 1100);
}

/* ============================================================
   2. 꼬마 교통안전 운전사
   ============================================================ */
const townTraffic = {
  epoch: 0, idx: 0, order: TOWN_TRAFFIC_SCENARIOS.map((s) => s.id), phase: 'idle', sc: null
};
function renderTownTrafficStatic() {
  const bd = $('townTrafficBackdrop');
  if (bd && !bd.innerHTML.trim()) bd.innerHTML = ctBackdropSVG('traffic');
  const carArt = $('townTrafficCarArt');
  if (carArt && !carArt.innerHTML.trim()) carArt.innerHTML = ctTrafficCarSVG();
  const friend = $('townTrafficFriend');
  if (friend && !friend.innerHTML.trim()) friend.innerHTML = artSVG('cat');
  const startArt = $('townTrafficStartArt');
  if (startArt) startArt.innerHTML = `<div class="ct-start-bg">${ctBackdropSVG('traffic')}</div><div class="ct-start-dog">${ctPoliceDogSVG()}</div><div class="ct-start-car ct-start-car-traffic">${ctTrafficCarSVG()}</div><div class="ct-start-town-label">교통경찰 강아지와 함께 안전 운전!</div>`;
}
function enterTownTraffic() {
  townTraffic.epoch += 1;
  townTraffic.phase = 'idle';
  townTraffic.idx = 0;
  renderTownTrafficStatic();
  const sv = $('townTrafficStartView'), gv = $('townTrafficGameView');
  if (sv) sv.hidden = false;
  if (gv) gv.hidden = true;
  ctSetText('townTrafficProgress', '상황 0 / 6');
  townBgmSync();
  say('townTrafficIntro');
}
function leaveTownTraffic() {
  townTraffic.epoch += 1;
  townTraffic.phase = 'idle';
  const car = $('townTrafficCar'), stage = $('townTrafficStage');
  if (car) { car.classList.remove('driving', 'slow-driving', 'braking', 'arriving'); car.dataset.mood = 'smile'; }
  if (stage) stage.classList.remove('go-anim', 'slow-anim', 'stop-anim', 'friend-cross', 'ok');
}
function startTownTraffic() {
  if (routeNow !== 'town-traffic' || townTraffic.phase !== 'idle') return;
  townTraffic.epoch += 1;
  const epoch = townTraffic.epoch;
  townTraffic.phase = 'starting';
  townTraffic.idx = 0;
  const sv = $('townTrafficStartView'), gv = $('townTrafficGameView');
  if (sv) sv.hidden = true;
  if (gv) gv.hidden = false;
  renderTownTrafficStatic();
  ctSetText('townTrafficProgress', '상황 1 / 6');
  ctSetText('townTrafficPrompt', '안전 운전 출발!');
  ctSetText('townTrafficHint', '교통경찰 강아지가 신호를 잘 보라고 알려 주고 있어!');
  sfx.ctStart(); sfx.ctEngine();
  say('townTrafficStart');
  later(() => {
    if (epoch !== townTraffic.epoch || routeNow !== 'town-traffic') return;
    beginTrafficScenario();
  }, ctClipMs('townTrafficStart', 1000));
}
function beginTrafficScenario() {
  if (routeNow !== 'town-traffic') return;
  const id = townTraffic.order[townTraffic.idx];
  const sc = TOWN_TRAFFIC_BY_ID[id];
  if (!sc) return;
  townTraffic.sc = sc;
  townTraffic.phase = 'ask';
  const stage = $('townTrafficStage');
  if (stage) {
    stage.dataset.sc = sc.id;
    stage.classList.remove('go-anim', 'slow-anim', 'stop-anim', 'friend-cross', 'ok');
    void stage.offsetWidth;
  }
  const signal = $('townTrafficSignal');
  if (signal) signal.dataset.light = sc.light || 'off';
  const car = $('townTrafficCar');
  if (car) { car.classList.remove('driving', 'slow-driving', 'braking', 'arriving'); car.dataset.mood = 'smile'; }
  document.querySelectorAll('.ct-action-btn').forEach((b) => { b.classList.remove('selected', 'correct'); b.disabled = false; b.setAttribute('aria-disabled', 'false'); });
  ctSetText('townTrafficKicker', sc.short + ' · ' + (sc.correct === 'stop' ? '정지' : sc.correct === 'go' ? '출발' : '천천히'));
  ctSetText('townTrafficPrompt', sc.prompt);
  ctSetText('townTrafficHint', '아래에서 알맞은 버튼을 한 번 눌러 보자!');
  const icon = $('townTrafficPromptIcon');
  if (icon) icon.innerHTML = ctTrafficPromptIconSVG(sc.id);
  ctSetText('townTrafficProgress', `상황 ${townTraffic.idx + 1} / ${townTraffic.order.length}`);
  sfx.ctLight();
  say('townTrafficPrompt:' + sc.id);
}
function ctTrafficPromptIconSVG(id) {
  const wrap = (inner) => `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${inner}</svg>`;
  if (id === 'red' || id === 'green' || id === 'yellow') {
    const col = id === 'red' ? '#FF5A6E' : id === 'green' ? '#6CCB7A' : '#FFD65A';
    return wrap(`<rect x="20" y="5" width="24" height="50" rx="11" fill="#FFFDF8" stroke="#40304D" stroke-width="4"/><circle cx="32" cy="18" r="6" fill="${id === 'red' ? col : '#DDD7E5'}"/><circle cx="32" cy="32" r="6" fill="${id === 'yellow' ? col : '#DDD7E5'}"/><circle cx="32" cy="46" r="6" fill="${id === 'green' ? col : '#DDD7E5'}"/><path d="M32 55 V61" stroke="#40304D" stroke-width="5" stroke-linecap="round"/>`);
  }
  if (id === 'crosswalk') {
    return wrap(`<rect x="6" y="16" width="52" height="36" rx="9" fill="#7CC6F2" stroke="#40304D" stroke-width="4"/><circle cx="24" cy="29" r="5" fill="#FFFDF8"/><path d="M24 34 V44 M24 38 L16 42 M24 38 L32 42 M24 44 L18 52 M24 44 L30 52" fill="none" stroke="#40304D" stroke-width="3.4" stroke-linecap="round"/><path d="M38 24 H50 M38 32 H50 M38 40 H50 M38 48 H50" stroke="#FFFDF8" stroke-width="4" stroke-linecap="round"/>`);
  }
  if (id === 'stopline') {
    return wrap(`<rect x="4" y="34" width="56" height="18" rx="5" fill="#ACA7BA" stroke="#40304D" stroke-width="4"/><path d="M8 43 H56" stroke="#FFFDF8" stroke-width="7" stroke-dasharray="6 7"/><path d="M32 8 V26 M32 26 L24 18 M32 26 L40 18" fill="none" stroke="#40304D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`);
  }
  return wrap(`<path d="M32 6 L54 48 H10 Z" fill="#FFD65A" stroke="#40304D" stroke-width="4" stroke-linejoin="round"/><circle cx="24" cy="32" r="4" fill="#40304D"/><circle cx="40" cy="32" r="4" fill="#40304D"/><path d="M25 40 Q32 46 39 40" fill="none" stroke="#40304D" stroke-width="3.4" stroke-linecap="round"/>`);
}
function onTownTrafficAction(action) {
  if (routeNow !== 'town-traffic' || townTraffic.phase !== 'ask' || !townTraffic.sc) return;
  const sc = townTraffic.sc;
  const btn = $(action === 'stop' ? 'townTrafficStop' : action === 'go' ? 'townTrafficGo' : 'townTrafficSlow');
  if (action === sc.correct) {
    townTraffic.phase = 'ok';
    const epoch = townTraffic.epoch;
    const car = $('townTrafficCar'), stage = $('townTrafficStage');
    if (btn) btn.classList.add('correct');
    document.querySelectorAll('.ct-action-btn').forEach((b) => { b.disabled = true; b.setAttribute('aria-disabled', 'true'); });
    sfx.ctLight(); sfx.correct(); sfx.star();
    if (action === 'stop') {
      sfx.ctBrake();
      if (car) { car.classList.add('braking'); car.dataset.mood = 'happy'; }
      if (stage) stage.classList.add('stop-anim', 'ok');
      if (sc.id === 'crosswalk') {
        if (stage) stage.classList.add('friend-cross');
        later(() => { sfx.ctStep(); }, 380);
        later(() => { sfx.ctStep(); }, 820);
      }
    } else if (action === 'go') {
      sfx.ctDrive();
      if (car) { car.classList.add('driving'); car.dataset.mood = 'happy'; }
      if (stage) stage.classList.add('go-anim', 'ok');
    } else {
      sfx.ctDriveSlow();
      if (car) { car.classList.add('slow-driving'); car.dataset.mood = 'happy'; }
      if (stage) stage.classList.add('slow-anim', 'ok');
    }
    ctSetText('townTrafficKicker', '잘했어!');
    ctSetText('townTrafficPrompt', sc.praise);
    ctSetText('townTrafficHint', sc.id === 'crosswalk' ? '동물 친구가 안전하게 길을 건너고 있어!' : '안전하게 행동했어! 정말 잘했어!');
    ctBurst($('townTrafficBurst'), 6);
    say('townTrafficPraise:' + sc.id);
    later(() => {
      if (epoch !== townTraffic.epoch || routeNow !== 'town-traffic' || townTraffic.phase !== 'ok') return;
      if (townTraffic.idx + 1 < townTraffic.order.length) {
        townTraffic.idx += 1;
        beginTrafficScenario();
      } else {
        completeTownTraffic();
      }
    }, Math.max(1800, ctClipMs('townTrafficPraise:' + sc.id, 1200) + 450));
  } else {
    sfx.try();
    const car = $('townTrafficCar');
    ctSetMood(car, 'surprised', 750);
    if (btn) {
      btn.classList.remove('ct-soft-tap');
      void btn.offsetWidth;
      btn.classList.add('ct-soft-tap');
    }
    ctSetText('townTrafficKicker', '괜찮아, 다시 해 보자!');
    ctSetText('townTrafficPrompt', sc.retry);
    ctSetText('townTrafficHint', '차는 그대로 있어. 알맞은 버튼을 다시 눌러 보자!');
    const hint = $('townTrafficHint');
    bumpEl(hint);
    say('townTrafficRetry:' + sc.id);
  }
}
function completeTownTraffic() {
  if (townTraffic.phase === 'done') return;
  townTraffic.phase = 'done';
  const epoch = townTraffic.epoch;
  sfx.win(); sfx.star(); sfx.ctApplause();
  say('townTrafficDone');
  const g = grantReward('carTownPuppy');
  ctBurst($('townTrafficBurst'), 10);
  later(() => {
    if (epoch !== townTraffic.epoch || routeNow !== 'town-traffic') return;
    showReward({
      char: 'dino',
      title: '안전 운전을 모두 마쳤어!',
      sub: g.sub,
      stickerId: 'carTownPuppy',
      newSticker: g.isNew,
      buttons: [
        { label: '한 번 더 운전하기', cls: 'primary', span: true, fn: () => { if (routeNow === 'town-traffic') { townTraffic.phase = 'idle'; startTownTraffic(); } } },
        { label: '다른 자동차 놀이', cls: 'secondary', fn: () => go('car-town') },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 1100);
}

/* ============================================================
   3. 꼬마 환경미화원
   ============================================================ */
const townCleaner = {
  epoch: 0, stageIdx: 0, rounds: [], idx: 0, item: null, phase: 'idle'
};
function renderTownCleanerStages() {
  const wrap = $('townCleanerStages');
  if (!wrap) return;
  wrap.innerHTML = TOWN_CLEANER_STAGES.map((s, i) => `<button type="button" class="ct-stage-btn ct-stage-${s.id}${i === townCleaner.stageIdx ? ' selected' : ''}" data-cstage="${i}" aria-pressed="${i === townCleaner.stageIdx ? 'true' : 'false'}"><b>${escapeHTML(s.name)}</b><small>${escapeHTML(s.sub)}</small></button>`).join('');
}
function renderTownCleanerStatic() {
  const bd = $('townCleanerBackdrop');
  if (bd && !bd.innerHTML.trim()) bd.innerHTML = ctBackdropSVG('cleaner');
  const truckArt = $('townCleanerTruckArt');
  if (truckArt && !truckArt.innerHTML.trim()) truckArt.innerHTML = ctCleanerTruckSVG();
  const friends = $('townCleanerFriends');
  if (friends && !friends.innerHTML.trim()) friends.innerHTML = `<span class="ct-friend ct-friend-a">${charSVG('pinky')}</span><span class="ct-friend ct-friend-b">${charSVG('popo')}</span><span class="ct-friend ct-friend-c">${charSVG('dino')}</span>`;
  const startArt = $('townCleanerStartArt');
  if (startArt) startArt.innerHTML = `<div class="ct-start-bg">${ctBackdropSVG('cleaner')}</div><div class="ct-start-car ct-start-truck">${ctCleanerTruckSVG()}</div><div class="ct-start-friends">${charSVG('pinky')}${charSVG('dino')}</div><div class="ct-start-town-label">우리 동네를 반짝반짝 깨끗하게!</div>`;
}
function enterTownCleaner() {
  townCleaner.epoch += 1;
  townCleaner.phase = 'idle';
  townCleaner.rounds = [];
  townCleaner.idx = 0;
  renderTownCleanerStatic();
  renderTownCleanerStages();
  const sv = $('townCleanerStartView'), gv = $('townCleanerGameView');
  if (sv) sv.hidden = false;
  if (gv) gv.hidden = true;
  ctSetText('townCleanerProgress', '수거 0 / 3');
  townBgmSync();
  say('townCleanerIntro');
}
function leaveTownCleaner() {
  townCleaner.epoch += 1;
  townCleaner.phase = 'idle';
  const truck = $('townCleanerTruck'), stage = $('townCleanerStage');
  if (truck) { truck.classList.remove('driving', 'arriving'); truck.dataset.mood = 'smile'; }
  if (stage) stage.classList.remove('cheer', 'clean-flash');
  document.querySelectorAll('.ct-bin').forEach((b) => b.classList.remove('correct', 'selected'));
  const item = $('townCleanerItem');
  if (item) { item.innerHTML = ''; item.classList.remove('picked'); }
}
function startTownCleaner() {
  if (routeNow !== 'town-cleaner' || townCleaner.phase !== 'idle') return;
  townCleaner.epoch += 1;
  const epoch = townCleaner.epoch;
  townCleaner.phase = 'starting';
  const stageDef = TOWN_CLEANER_STAGES[townCleaner.stageIdx] || TOWN_CLEANER_STAGES[0];
  townCleaner.rounds = shuffle(stageDef.items.slice());
  townCleaner.idx = 0;
  const sv = $('townCleanerStartView'), gv = $('townCleanerGameView');
  if (sv) sv.hidden = true;
  if (gv) gv.hidden = false;
  renderTownCleanerStatic();
  renderTownCleanerStages();
  ctSetText('townCleanerProgress', `수거 0 / ${townCleaner.rounds.length}`);
  ctSetText('townCleanerKicker', stageDef.name);
  ctSetText('townCleanerPrompt', stageDef.name + '을 시작해 볼까?');
  ctSetText('townCleanerHint', '청소차가 출동할 준비를 하고 있어!');
  sfx.ctStart(); sfx.ctEngine();
  say('townCleanerStart');
  later(() => {
    if (epoch !== townCleaner.epoch || routeNow !== 'town-cleaner') return;
    beginTownCleanerStage();
  }, ctClipMs('townCleanerStart', 900));
}
function beginTownCleanerStage() {
  if (routeNow !== 'town-cleaner') return;
  const epoch = townCleaner.epoch;
  const stageDef = TOWN_CLEANER_STAGES[townCleaner.stageIdx] || TOWN_CLEANER_STAGES[0];
  townCleaner.phase = 'starting-voice';
  ctSetText('townCleanerKicker', stageDef.name);
  ctSetText('townCleanerPrompt', stageDef.name + '을 시작해 볼까?');
  ctSetText('townCleanerHint', stageDef.sub + '을 알맞은 수거함에 넣어 보자!');
  say('townCleanerStage:' + (townCleaner.stageIdx + 1));
  later(() => {
    if (epoch !== townCleaner.epoch || routeNow !== 'town-cleaner') return;
    beginCleanerRound();
  }, ctClipMs('townCleanerStage:' + (townCleaner.stageIdx + 1), 1000));
}
function beginCleanerRound() {
  if (routeNow !== 'town-cleaner') return;
  const id = townCleaner.rounds[townCleaner.idx];
  const item = TOWN_CLEANER_ITEMS[id];
  if (!item) return;
  townCleaner.item = item;
  townCleaner.phase = 'ask';
  const stageDef = TOWN_CLEANER_STAGES[townCleaner.stageIdx] || TOWN_CLEANER_STAGES[0];
  const itemEl = $('townCleanerItem');
  if (itemEl) {
    itemEl.classList.remove('picked');
    itemEl.innerHTML = ctItemArt(item.id);
    itemEl.dataset.material = item.bin;
  }
  const icon = $('townCleanerPromptIcon');
  if (icon) icon.innerHTML = ctItemArt(item.id);
  ctSetText('townCleanerKicker', stageDef.name + ' · ' + item.binName);
  ctSetText('townCleanerPrompt', item.name + '이 나왔어! 어디에 넣으면 좋을까?');
  ctSetText('townCleanerHint', '색깔과 그림, 글자를 보고 알맞은 수거함을 한 번 눌러 보자!');
  ctSetText('townCleanerProgress', `수거 ${townCleaner.idx} / ${townCleaner.rounds.length}`);
  document.querySelectorAll('.ct-bin').forEach((b) => { b.classList.remove('correct', 'selected'); b.disabled = false; b.setAttribute('aria-disabled', 'false'); });
  const truck = $('townCleanerTruck');
  if (truck) { truck.classList.remove('driving', 'arriving'); truck.dataset.mood = 'smile'; }
  const stage = $('townCleanerStage');
  if (stage) stage.classList.remove('cheer');
  say('townCleanerPrompt:' + item.id);
}
function onTownCleanerBin(material) {
  if (routeNow !== 'town-cleaner' || townCleaner.phase !== 'ask' || !townCleaner.item) return;
  const item = townCleaner.item;
  const binBtn = document.querySelector(`.ct-bin[data-bin="${material}"]`);
  if (material === item.bin) {
    townCleaner.phase = 'ok';
    const epoch = townCleaner.epoch;
    if (binBtn) binBtn.classList.add('correct');
    document.querySelectorAll('.ct-bin').forEach((b) => { b.disabled = true; b.setAttribute('aria-disabled', 'true'); });
    const itemEl = $('townCleanerItem');
    sfx.ctCollect(); sfx.correct(); sfx.ctSparkle();
    if (itemEl) itemEl.classList.add('picked');
    const target = binBtn && binBtn.querySelector('.ct-bin-icon');
    ctFlyClone(itemEl, target || binBtn, $('townCleanerFly'), ctItemArt(item.id));
    const truck = $('townCleanerTruck'), stage = $('townCleanerStage');
    if (truck) { truck.classList.add('driving'); truck.dataset.mood = 'happy'; truck.dataset.moodEpoch = String((Number(truck.dataset.moodEpoch) || 0) + 1); }
    if (stage) stage.classList.add('cheer');
    ctSetText('townCleanerProgress', `수거 ${townCleaner.idx + 1} / ${townCleaner.rounds.length}`);
    ctSetText('townCleanerKicker', '정답! ' + item.binName + ' 수거함');
    ctSetText('townCleanerPrompt', `정답! ${item.name}${krTopicParticle(item.name)} ${item.binName} 수거함에 쏙!`);
    ctSetText('townCleanerHint', item.hint);
    ctBurst($('townCleanerBurst'), 6);
    say('townCleanerPraise:' + item.bin);
    later(() => {
      if (epoch !== townCleaner.epoch || routeNow !== 'town-cleaner') return;
      const tr = $('townCleanerTruck');
      if (tr) tr.classList.remove('driving');
      const st = $('townCleanerStage');
      if (st) st.classList.remove('cheer');
    }, 1300);
    const wait = Math.max(1550, ctClipMs('townCleanerPraise:' + item.bin, 1100) + 420);
    later(() => {
      if (epoch !== townCleaner.epoch || routeNow !== 'town-cleaner' || townCleaner.phase !== 'ok') return;
      if (townCleaner.idx + 1 < townCleaner.rounds.length) {
        townCleaner.idx += 1;
        beginCleanerRound();
      } else {
        completeTownCleaner();
      }
    }, wait);
  } else {
    sfx.try();
    if (binBtn) {
      binBtn.classList.remove('ct-soft-tap');
      void binBtn.offsetWidth;
      binBtn.classList.add('ct-soft-tap');
    }
    const truck = $('townCleanerTruck');
    ctSetMood(truck, 'surprised', 750);
    ctSetText('townCleanerKicker', '괜찮아, 다시 찾아보자!');
    const copula = /[가-힣]$/.test(item.binName) && ((item.binName.charCodeAt(item.binName.length - 1) - 0xAC00) % 28 > 0) ? '이야' : '야';
    ctSetText('townCleanerPrompt', `괜찮아! 이건 ${item.binName}${copula}. ${item.binName} 수거함을 다시 찾아볼까?`);
    ctSetText('townCleanerHint', '그림과 글자를 잘 보고 다시 한 번 눌러 보자!');
    bumpEl($('townCleanerHint'));
    say('townCleanerRetry:' + item.bin);
  }
}
function completeTownCleaner() {
  if (townCleaner.phase === 'done') return;
  townCleaner.phase = 'done';
  const epoch = townCleaner.epoch;
  sfx.win(); sfx.star(); sfx.ctApplause();
  say('townCleanerDone');
  const g = grantReward('carTownDino');
  const stage = $('townCleanerStage');
  if (stage) stage.classList.add('clean-flash', 'cheer');
  ctBurst($('townCleanerBurst'), 11);
  ctSetText('townCleanerProgress', `수거 ${townCleaner.rounds.length} / ${townCleaner.rounds.length}`);
  later(() => {
    if (epoch !== townCleaner.epoch || routeNow !== 'town-cleaner') return;
    showReward({
      char: 'dino',
      title: '우리 동네가 정말 깨끗해졌어!',
      sub: g.sub,
      stickerId: 'carTownDino',
      newSticker: g.isNew,
      buttons: [
        { label: '한 번 더 청소하기', cls: 'primary', span: true, fn: () => { if (routeNow === 'town-cleaner') { townCleaner.phase = 'idle'; startTownCleaner(); } } },
        { label: '다른 자동차 놀이', cls: 'secondary', fn: () => go('car-town') },
        { label: '홈으로', cls: 'secondary', fn: () => go('home') }
      ]
    });
  }, 1100);
}

/* ============================================================
   메뉴·라우터 연결 및 초기화
   ============================================================ */
function enterTownMenu() {
  townBgmSync();
  say('townMenuIntro');
}
function leaveCarTown() {
  if (typeof leaveTownDelivery === 'function') leaveTownDelivery();
  if (typeof leaveTownTraffic === 'function') leaveTownTraffic();
  if (typeof leaveTownCleaner === 'function') leaveTownCleaner();
  stopTownBgm();
}
function initCarTown() {
  document.querySelectorAll('[data-ct-art]').forEach((el) => { el.innerHTML = ctMenuArtHTML(el.dataset.ctArt); });
  const hero = $('ctMenuHero');
  if (hero) hero.innerHTML = ctDeliveryCarSVG();
  document.querySelectorAll('[data-ct-bin]').forEach((el) => { el.innerHTML = ctBinIconSVG(el.dataset.ctBin); });
  renderTownDeliveryRanges();
  renderTownCleanerStages();
  renderTownDeliveryStatic();
  renderTownTrafficStatic();
  renderTownCleanerStatic();

  const ranges = $('townDeliveryRanges');
  if (ranges) onFastTap(ranges, (ev) => {
    const b = ev.target && ev.target.closest ? ev.target.closest('.ct-range-btn') : null;
    if (!b) return false;
    townDelivery.rangeIdx = Number(b.dataset.range) || 0;
    sfx.tap();
    renderTownDeliveryRanges();
    return true;
  });
  const dStart = $('townDeliveryStartBtn');
  if (dStart) onFastTap(dStart, startTownDelivery);
  const dLoad = $('townDeliveryLoadBtn');
  if (dLoad) onFastTap(dLoad, onTownDeliveryLoad);

  const tStart = $('townTrafficStartBtn');
  if (tStart) onFastTap(tStart, startTownTraffic);
  const tStop = $('townTrafficStop'), tGo = $('townTrafficGo'), tSlow = $('townTrafficSlow');
  if (tStop) onFastTap(tStop, () => onTownTrafficAction('stop'));
  if (tGo) onFastTap(tGo, () => onTownTrafficAction('go'));
  if (tSlow) onFastTap(tSlow, () => onTownTrafficAction('slow'));

  const stages = $('townCleanerStages');
  if (stages) onFastTap(stages, (ev) => {
    const b = ev.target && ev.target.closest ? ev.target.closest('.ct-stage-btn') : null;
    if (!b) return false;
    townCleaner.stageIdx = Number(b.dataset.cstage) || 0;
    sfx.tap();
    renderTownCleanerStages();
    return true;
  });
  const cStart = $('townCleanerStartBtn');
  if (cStart) onFastTap(cStart, startTownCleaner);
  const bins = $('townCleanerBins');
  if (bins) onFastTap(bins, (ev) => {
    const b = ev.target && ev.target.closest ? ev.target.closest('.ct-bin') : null;
    if (!b || b.disabled) return false;
    onTownCleanerBin(b.dataset.bin);
    return true;
  });
  document.querySelectorAll('[data-bgm-toggle]').forEach((btn) => onFastTap(btn, toggleTownBgm));
  document.addEventListener('visibilitychange', townBgmSync);
  updateTownBgmUI();
}
