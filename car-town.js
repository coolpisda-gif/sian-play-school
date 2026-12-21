'use strict';

/* ============================================================
   자동차 마을 v4 — 숫자 배달 자동차 · 꼬마 교통안전 운전사 · 꼬마 환경미화원
   기존 시안이의 놀이학교의 say()/sfx()/AUDIO_PCM/onFastTap/showReward 위에
   직접 조작형(드래그 · 탭 대체 조작 · 실제 주행 · 분리배출) 놀이 3종을 얹습니다.
   기존 학습 기능과 음성 엔진은 건드리지 않습니다.
   ============================================================ */

const TOWN_AUDIO_TEXT = {
  'townMenuIntro': '자동차 마을에 온 걸 환영해! 어떤 자동차 친구와 놀아 볼까?',
  'townComplete': '정말 잘했어! 멋진 자동차 운전사야!',
  'townStickerBookIntro': '여기에 시안이가 모은 스티커가 있구나! 정말 멋져!',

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
  'townDeliveryHowTo': '물건을 콕 누르면 트럭 적재함에 쏙 들어가! 오늘의 물건을 찾아서 콕 눌러 보자!',
  'townDeliveryLoaded': '우와! 모두 실었네! 이제 배달 출발 버튼을 눌러 보자!',
  'townDeliveryDepart': '배달 출발! 출발!',
  'townDeliveryDone': '배달 성공! 정말 잘했어!',
  'townDeliveryFull': '다 실었어! 이제 배달 출발 버튼을 눌러 보자!',
  'townDeliveryNotReady': '아직 물건이 더 남았어! 다 실으면 출발할 수 있어!',
  'townDeliveryEase': '힌트를 줄게! 반짝이는 물건을 실어 보자!',
  'townDeliveryNotTarget:apple': '사과는 오늘 배달할 물건이 아니야. 목표 물건을 찾아보자!',
  'townDeliveryNotTarget:banana': '바나나는 오늘 배달할 물건이 아니야. 목표 물건을 찾아보자!',
  'townDeliveryNotTarget:strawberry': '딸기는 오늘 배달할 물건이 아니야. 목표 물건을 찾아보자!',
  'townDeliveryNotTarget:bread': '빵은 오늘 배달할 물건이 아니야. 목표 물건을 찾아보자!',
  'townDeliveryNotTarget:ball': '공은 오늘 배달할 물건이 아니야. 목표 물건을 찾아보자!',
  'townDeliveryNotTarget:toycar': '장난감 자동차는 오늘 배달할 물건이 아니야. 목표 물건을 찾아보자!',
  'townDeliveryNotTarget:dinotoy': '공룡 장난감은 오늘 배달할 물건이 아니야. 목표 물건을 찾아보자!',
  'townDeliveryWrongTarget:apple': '이건 사과가 아니야!',
  'townDeliveryWrongTarget:banana': '이건 바나나가 아니야!',
  'townDeliveryWrongTarget:strawberry': '이건 딸기가 아니야!',
  'townDeliveryWrongTarget:bread': '이건 빵이 아니야!',
  'townDeliveryWrongTarget:ball': '이건 공이 아니야!',
  'townDeliveryWrongTarget:toycar': '이건 장난감 자동차가 아니야!',
  'townDeliveryWrongTarget:dinotoy': '이건 공룡 장난감이 아니야!',
  'townDeliveryNextRound': '또 배달하러 갈까?',
  'townDeliveryNextUp': '배달 성공! 다음 배달도 해 볼까?',
  'townDeliveryComplete': '숫자 배달을 모두 마쳤어! 정말 잘했어!',

  'townTrafficIntro': '오늘은 꼬마 운전사가 되어 안전하게 운전해 볼까?',
  'townTrafficStart': '안전 운전 출발! 신호를 잘 보고 운전해 보자!',
  'townTrafficPrompt:red': '빨간불이야! 자동차를 멈춰 주세요!',
  'townTrafficPrompt:green': '초록불이야! 안전하게 출발해 볼까?',
  'townTrafficPrompt:yellow': '노란불이야! 천천히 멈출 준비를 해 보자!',
  'townTrafficPrompt:crosswalk': '어? 친구가 길을 건너려고 해! 어떻게 해야 할까?',
  'townTrafficPrompt:schoolzone': '어린이 보호구역이야! 천천히 안전하게 가야 해!',
  'townTrafficPrompt:obstacle': '앞에 다른 차가 서 있어! 어떻게 해야 할까?',
  'townTrafficPraise:red': '잘했어! 빨간불에는 멈추는 거야!',
  'townTrafficPraise:green': '좋아! 초록불에는 출발할 수 있어!',
  'townTrafficPraise:yellow': '잘했어! 노란불에는 천천히 멈출 준비를 해!',
  'townTrafficPraise:crosswalk': '잘했어! 횡단보도에서는 친구가 안전하게 건널 때까지 기다려야 해!',
  'townTrafficPraise:schoolzone': '잘했어! 어린이 보호구역에서는 천천히 가야 해!',
  'townTrafficPraise:obstacle': '잘했어! 앞에 장애물이 있으면 멈추거나 천천히 가야 해!',
  'townTrafficRetry:red': '잠깐! 빨간불이야. 자동차를 멈춰 보자!',
  'townTrafficRetry:green': '괜찮아! 초록불일 때는 출발할 수 있어. 출발 버튼을 눌러 보자!',
  'townTrafficRetry:yellow': '괜찮아! 노란불일 때는 천천히 멈출 준비를 해 보자!',
  'townTrafficRetry:crosswalk': '괜찮아! 친구가 건너고 있을 때는 멈춰서 기다려 보자!',
  'townTrafficRetry:schoolzone': '괜찮아! 어린이 보호구역에서는 천천히 가야 해!',
  'townTrafficRetry:obstacle': '괜찮아! 앞에 차가 있으니 멈추거나 천천히 가 보자!',
  'townTrafficPrinciple:red': '빨간불에는 꼭 멈춰요!',
  'townTrafficPrinciple:green': '초록불에도 주변을 살펴요!',
  'townTrafficPrinciple:yellow': '노란불에는 천천히 멈출 준비를 해요!',
  'townTrafficPrinciple:crosswalk': '횡단보도에서는 친구가 먼저예요!',
  'townTrafficPrinciple:schoolzone': '어린이 보호구역에서는 천천히 가요!',
  'townTrafficPrinciple:obstacle': '앞에 장애물이 있으면 멈추거나 천천히 가요!',
  'townTrafficGoNow:crosswalk': '친구가 다 건넜어! 이제 안전하게 출발해 보자!',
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
  'townCleanerPrompt:drinkcan': '음료 캔이 나왔어! 어디에 넣으면 좋을까?',
  'townCleanerPrompt:aluminum': '알루미늄 캔이 나왔어! 어디에 넣으면 좋을까?',
  'townCleanerPraise:paper': '정답! 종이는 종이 수거함에 넣어요!',
  'townCleanerPraise:plastic': '정답! 플라스틱은 플라스틱 수거함에 넣어요!',
  'townCleanerPraise:can': '정답! 캔은 캔 수거함에 넣어요!',
  'townCleanerTryAgain': '어? 다른 수거함인가 봐. 다시 한번 생각해 볼까?',
  'townCleanerHint:paper': '이건 종이로 만든 거야! 종이 수거함에 넣어 보자!',
  'townCleanerHint:plastic': '이건 플라스틱으로 만든 거야! 플라스틱 수거함에 넣어 보자!',
  'townCleanerHint:can': '이건 캔으로 만든 거야! 캔 수거함에 넣어 보자!',
  'townCleanerPickFirst': '먼저 쓰레기를 콕 눌러 골라 보자!',
  'townCleanerTip:paper': '우유팩과 종이컵은 일반 종이와 따로 모아요!',
  'townCleanerTip:plastic': '페트병과 플라스틱 용기는 내용물을 비우고 물로 헹군 뒤 넣어요!',
  'townCleanerTip:can': '캔은 내용물을 비우고 가볍게 찌그러뜨려 넣어요!',
  'townCleanerTip:composite': '장난감처럼 여러 재질이 섞인 물건은 분리배출 표시를 꼭 확인해요!',
  'townCleanerTruck': '청소차가 와서 가득 찬 수거함을 비워 줄 거야!',
  'townCleanerNext': '남은 쓰레기를 알맞은 수거함에 넣어 보자!',
  'townCleanerDone': '우리 동네가 깨끗해졌어! 정말 멋진 환경미화원이야!',
  'townCleanerComplete': '분리배출을 모두 마쳤어! 정말 잘했어!'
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
  {
    id: 'red', correct: 'stop', accept: ['stop'], light: 'red', short: '빨간불',
    prompt: '빨간불이야! 자동차를 멈춰 주세요!',
    praise: '잘했어! 빨간불에는 멈추는 거야!',
    retry: '잠깐! 빨간불이야. 자동차를 멈춰 보자!',
    principle: '빨간불에는 꼭 멈춰요!',
    bubble: '빨간불이야! 멈춰야 해!',
    motion: 'stop', hintAction: '멈춰요'
  },
  {
    id: 'green', correct: 'go', accept: ['go'], light: 'green', short: '초록불',
    prompt: '초록불이야! 안전하게 출발해 볼까?',
    praise: '좋아! 초록불에는 출발할 수 있어!',
    retry: '괜찮아! 초록불일 때는 출발할 수 있어. 출발 버튼을 눌러 보자!',
    principle: '초록불에도 주변을 살펴요!',
    bubble: '초록불이야! 안전하게 출발하자!',
    motion: 'go', hintAction: '출발!'
  },
  {
    id: 'yellow', correct: 'slow', accept: ['slow', 'stop'], light: 'yellow', short: '노란불',
    prompt: '노란불이야! 천천히 멈출 준비를 해 보자!',
    praise: '잘했어! 노란불에는 천천히 멈출 준비를 해!',
    retry: '괜찮아! 노란불일 때는 천천히 멈출 준비를 해 보자!',
    principle: '노란불에는 천천히 멈출 준비를 해요!',
    bubble: '노란불이야! 천천히 살펴보자!',
    motion: 'slow', hintAction: '천천히'
  },
  {
    id: 'crosswalk', correct: 'stop', accept: ['stop'], light: null, short: '횡단보도',
    prompt: '어? 친구가 길을 건너려고 해! 어떻게 해야 할까?',
    praise: '잘했어! 횡단보도에서는 친구가 안전하게 건널 때까지 기다려야 해!',
    retry: '괜찮아! 친구가 건너고 있을 때는 멈춰서 기다려 보자!',
    principle: '횡단보도에서는 친구가 먼저예요!',
    bubble: '친구들이 먼저 건너가요!',
    bubbleGo: '이제 출발해도 좋아!',
    goNow: '친구가 다 건넜어! 이제 안전하게 출발해 보자!',
    motion: 'wait', hintAction: '멈춰요'
  },
  {
    id: 'schoolzone', correct: 'slow', accept: ['slow'], light: null, short: '어린이 보호구역',
    prompt: '어린이 보호구역이야! 천천히 안전하게 가야 해!',
    praise: '잘했어! 어린이 보호구역에서는 천천히 가야 해!',
    retry: '괜찮아! 어린이 보호구역에서는 천천히 가야 해!',
    principle: '어린이 보호구역에서는 천천히 가요!',
    bubble: '여기는 30! 천천히 가야 해!',
    motion: 'slow', hintAction: '천천히'
  },
  {
    id: 'obstacle', correct: 'stop', accept: ['stop', 'slow'], light: null, short: '앞 장애물',
    prompt: '앞에 다른 차가 서 있어! 어떻게 해야 할까?',
    praise: '잘했어! 앞에 장애물이 있으면 멈추거나 천천히 가야 해!',
    retry: '괜찮아! 앞에 차가 있으니 멈추거나 천천히 가 보자!',
    principle: '앞에 장애물이 있으면 멈추거나 천천히 가요!',
    bubble: '앞에 차가 서 있어요!',
    motion: 'obstacle', hintAction: '멈춰요'
  }
];
const TOWN_TRAFFIC_BY_ID = {};
TOWN_TRAFFIC_SCENARIOS.forEach((sc) => { TOWN_TRAFFIC_BY_ID[sc.id] = sc; });

const TOWN_CLEANER_ITEMS = {
  newspaper: { id: 'newspaper', name: '신문지', bin: 'paper', binName: '종이', prompt: '신문지가 나왔어! 어디에 넣으면 좋을까?', tipText: '신문지는 종이 수거함에 넣어요!' },
  box: { id: 'box', name: '종이 상자', bin: 'paper', binName: '종이', prompt: '종이 상자가 나왔어! 어디에 넣으면 좋을까?', tipText: '종이 상자는 테이프를 떼고 펼쳐서 넣어요!' },
  paperbag: { id: 'paperbag', name: '종이봉투', bin: 'paper', binName: '종이', prompt: '종이봉투가 나왔어! 어디에 넣으면 좋을까?', tipText: '종이봉투는 종이 수거함에 넣어요!' },
  bottle: { id: 'bottle', name: '페트병', bin: 'plastic', binName: '플라스틱', prompt: '페트병이 나왔어! 어디에 넣으면 좋을까?', tipText: '페트병은 내용물을 비우고 물로 헹군 뒤 넣어요!' },
  container: { id: 'container', name: '플라스틱 용기', bin: 'plastic', binName: '플라스틱', prompt: '플라스틱 용기가 나왔어! 어디에 넣으면 좋을까?', tipText: '플라스틱 용기는 내용물을 비우고 라벨을 떼어 넣어요!' },
  drinkcan: { id: 'drinkcan', name: '음료 캔', bin: 'can', binName: '캔', prompt: '음료 캔이 나왔어! 어디에 넣으면 좋을까?', tipText: '음료 캔은 내용물을 비우고 물로 헹군 뒤 넣어요!' },
  aluminum: { id: 'aluminum', name: '알루미늄 캔', bin: 'can', binName: '캔', prompt: '알루미늄 캔이 나왔어! 어디에 넣으면 좋을까?', tipText: '알루미늄 캔은 내용물을 비우고 찌그러뜨려 넣어요!' },
  toy: { id: 'toy', name: '플라스틱 장난감', bin: 'plastic', binName: '플라스틱', prompt: '플라스틱 장난감이 나왔어! 어디에 넣으면 좋을까?', tipText: '여러 재질이 섞인 장난감은 분리배출 표시를 꼭 확인해요!' }
};
const TOWN_CLEANER_STAGES = [
  { id: 'paper', name: '1단계 · 종이', sub: '신문지 · 상자 · 봉투', items: ['newspaper', 'box', 'paperbag'], tipClip: 'townCleanerTip:paper', tipText: '우유팩과 종이컵은 일반 종이와 따로 모아요!', goal: '종이 쓰레기를 모아 보자!', bubble: '종이는 파란 통에 쏙!', binLabel: '종이' },
  { id: 'plastic', name: '2단계 · 플라스틱', sub: '페트병 · 용기', items: ['bottle', 'container'], tipClip: 'townCleanerTip:plastic', tipText: '페트병과 용기는 내용물을 비우고 물로 헹군 뒤 넣어요!', goal: '플라스틱 쓰레기를 모아 보자!', bubble: '플라스틱은 노란 통에 쏙!', binLabel: '플라스틱' },
  { id: 'can', name: '3단계 · 캔', sub: '음료 캔 · 알루미늄 캔', items: ['drinkcan', 'aluminum'], tipClip: 'townCleanerTip:can', tipText: '캔은 내용물을 비우고 찌그러뜨려 넣어요!', goal: '캔 쓰레기를 모아 보자!', bubble: '캔은 빨간 통에 쏙!', binLabel: '캔' },
  { id: 'mixed', name: '4단계 · 모두 섞어서', sub: '종이 · 플라스틱 · 캔', items: ['newspaper', 'box', 'paperbag', 'bottle', 'container', 'drinkcan', 'aluminum'], tipClip: 'townCleanerTip:composite', tipText: '장난감처럼 여러 재질이 섞인 물건은 분리배출 표시를 꼭 확인해요!', goal: '종이·플라스틱·캔을 모두 분리해 보자!', bubble: '색깔 통을 잘 보고 넣어 보자!', binLabel: '모두' }
];
const TOWN_BIN_NAME = { paper: '종이', plastic: '플라스틱', can: '캔' };
const TOWN_BIN_COLOR = { paper: '파란', plastic: '노란', can: '빨간' };
const TOWN_STAT_KEY = 'sian.town.stats';

/* ---------- 보상 스티커 확장 ---------- */
if (typeof STICKERS !== 'undefined') {
  STICKERS.carTownCar = { name: '배달 자동차 스티커', kind: 'art', value: 'car' };
  STICKERS.carTownPuppy = { name: '교통경찰 강아지 스티커', kind: 'art', value: 'dog' };
  STICKERS.carTownDino = { name: '공룡 운전사 스티커', kind: 'char', value: 'dino' };
}
const TOWN_STICKER_META = [
  { id: 'carTownCar', game: 'delivery', gameName: '숫자 배달 자동차', how: '배달을 모두 마치면 받아요!' },
  { id: 'carTownPuppy', game: 'traffic', gameName: '꼬마 교통안전 운전사', how: '안전 운전을 모두 마치면 받아요!' },
  { id: 'carTownDino', game: 'cleaner', gameName: '꼬마 환경미화원', how: '분리배출을 모두 마치면 받아요!' }
];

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
    ctApplause() { for (let i = 0; i < 6; i++) tone(700 + i * 70, i * 0.07, 0.06, 'triangle', 0.014); },
    ctHorn() { tone(392, 0, 0.16, 'triangle', 0.03); tone(494, 0.02, 0.18, 'triangle', 0.025); },
    ctPop() { tone(620, 0, 0.08, 'sine', 0.03); tone(880, 0.05, 0.09, 'sine', 0.026); }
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
    <circle cx="694" cy="44" r="32" fill="#FFD65A" stroke="#40304D" stroke-width="5"/>
    <g fill="#FFFDF8"><ellipse cx="126" cy="46" rx="48" ry="20"/><ellipse cx="166" cy="38" rx="30" ry="15"/><ellipse cx="462" cy="36" rx="44" ry="18"/><ellipse cx="500" cy="30" rx="28" ry="14"/></g>
    <path d="M0 168 C120 132 230 140 340 162 C460 124 600 126 800 158 V216 H0 Z" fill="#A8DFB6"/>
    <g>
      <rect x="42" y="90" width="156" height="116" rx="16" fill="#FFE3EE" stroke="#40304D" stroke-width="5"/>
      <path d="M34 92 H206 L194 122 H46 Z" fill="#FF8FB0" stroke="#40304D" stroke-width="4" stroke-linejoin="round"/>
      <rect x="58" y="134" width="124" height="52" rx="8" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <circle cx="96" cy="156" r="15" fill="#FF6F7D" stroke="#40304D" stroke-width="3"/>
      <text x="150" y="165" text-anchor="middle" font-family="Jua, sans-serif" font-size="22" fill="#40304D">과일</text>
    </g>
    <g>
      <circle cx="300" cy="180" r="24" fill="#6CCB7A" stroke="#40304D" stroke-width="4"/><rect x="295" y="194" width="10" height="12" fill="#A9744B" stroke="#40304D" stroke-width="3"/>
      <circle cx="520" cy="182" r="22" fill="#6CCB7A" stroke="#40304D" stroke-width="4"/><rect x="515" y="194" width="10" height="12" fill="#A9744B" stroke="#40304D" stroke-width="3"/>
      <path d="M222 206 H262 M404 206 H452 M562 206 H590" stroke="#FFFDF8" stroke-width="9" stroke-linecap="round"/>
      <path d="M216 186 V206 M268 186 V206 M398 182 V206 M458 182 V206 M216 192 H268 M398 188 H458" stroke="#FFFDF8" stroke-width="6" stroke-linecap="round"/>
    </g>
    <g>
      <rect x="592" y="90" width="164" height="116" rx="16" fill="#E0F2FF" stroke="#40304D" stroke-width="5"/>
      <path d="M584 92 H764 L752 122 H596 Z" fill="#7CC6F2" stroke="#40304D" stroke-width="4" stroke-linejoin="round"/>
      <rect x="610" y="134" width="128" height="52" rx="8" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <circle cx="650" cy="160" r="14" fill="#FFD65A" stroke="#40304D" stroke-width="3"/>
      <path d="M650 146 L650 160 L660 166" fill="none" stroke="#40304D" stroke-width="3"/>
      <rect x="682" y="148" width="28" height="26" rx="5" fill="#8FD98B" stroke="#40304D" stroke-width="3"/>
      <text x="696" y="167" text-anchor="middle" font-family="Jua, sans-serif" font-size="16" fill="#40304D">장난감</text>
    </g>
    <rect x="0" y="206" width="800" height="154" fill="#B8B3C8"/>
    <rect x="0" y="196" width="800" height="14" fill="#F4EFE6"/>
    <path d="M20 258 H200 M260 258 H440 M500 258 H680" stroke="#FFFDF8" stroke-width="8" stroke-linecap="round" stroke-dasharray="34 24"/>
  </svg>`;
}

function ctItemArt(artId) {
  if (window.WORD_ART && window.WORD_ART[artId]) return artSVG(artId);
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
function ctSeqMs(keys, fbEach) {
  return (keys || []).reduce((sum, k) => sum + ctClipMs(k, fbEach || 800), 0);
}
function ctRandInt(from, to) { return from + Math.floor(Math.random() * (to - from + 1)); }
function ctClampInt(v, a, b) { return Math.max(a, Math.min(b, v)); }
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
    if (!lr.width || !lr.height) return;
    const node = document.createElement('div');
    node.className = 'ct-fly-item';
    node.innerHTML = html || fromEl.innerHTML;
    const fw = Math.max(34, Math.min(fr.width, tr.width || fr.width) * 0.72);
    const fh = Math.max(34, Math.min(fr.height, tr.height || fr.height) * 0.72);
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
    later(() => { if (node.parentNode) node.parentNode.removeChild(node); }, 540);
  } catch (e) {}
}
function ctSetText(id, text) { const el = $(id); if (el) el.textContent = text; }
function ctBumpSpeech(id) {
  const el = $(id);
  if (!el) return;
  el.classList.remove('ct-bump');
  void el.offsetWidth;
  el.classList.add('ct-bump');
  later(() => el.classList.remove('ct-bump'), 360);
}
function ctNotTargetText(item) {
  return `${item.name}${krTopicParticle(item.name)} 오늘 배달할 물건이 아니야. 목표 물건을 찾아보자!`;
}

/* ---------- 드래그 + 탭 대체 조작 공통 바인더 ----------
   pointerdown 즉시 잡고, 9px 넘게 움직이면 드래그(화면 스크롤 방지),
   움직이지 않고 손을 떼면 탭(선택)으로 처리합니다. */
function ctBindDragItem(el, opts) {
  let active = false, dragging = false, pid = null, startX = 0, startY = 0;
  el.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    if (opts.canStart && !opts.canStart()) return;
    ev.preventDefault();
    active = true; dragging = false; pid = ev.pointerId; startX = ev.clientX; startY = ev.clientY;
    try { el.setPointerCapture(pid); } catch (e) {}
    el.classList.add('ct-pressing');
  }, { passive: false });
  el.addEventListener('pointermove', (ev) => {
    if (!active || ev.pointerId !== pid) return;
    const dx = ev.clientX - startX, dy = ev.clientY - startY;
    if (!dragging && Math.hypot(dx, dy) > 9) {
      dragging = true;
      el.classList.add('ct-dragging');
      document.body.classList.add('ct-dragging-body');
      if (opts.onDragStart) opts.onDragStart(ev);
    }
    if (dragging) {
      ev.preventDefault();
      el.style.setProperty('--tx', dx.toFixed(1) + 'px');
      el.style.setProperty('--ty', dy.toFixed(1) + 'px');
      el.style.setProperty('--ds', '1.08');
      if (opts.onDragMove) opts.onDragMove(ev, dx, dy);
    }
  }, { passive: false });
  const finish = (ev, cancelled) => {
    if (!active || (ev && ev.pointerId !== pid)) return;
    active = false;
    try { el.releasePointerCapture(pid); } catch (e) {}
    pid = null;
    el.classList.remove('ct-pressing');
    document.body.classList.remove('ct-dragging-body');
    if (dragging) {
      dragging = false;
      el.classList.remove('ct-dragging');
      if (cancelled) {
        el.style.setProperty('--tx', '0px'); el.style.setProperty('--ty', '0px'); el.style.setProperty('--ds', '1');
        if (opts.onCancel) opts.onCancel();
      } else if (opts.onDrop) {
        opts.onDrop(ev.clientX, ev.clientY, ev);
      }
    } else if (!cancelled && opts.onTap) {
      opts.onTap(ev);
    }
  };
  el.addEventListener('pointerup', (ev) => finish(ev, false));
  el.addEventListener('pointercancel', (ev) => finish(ev, true));
  el.addEventListener('click', (ev) => ev.preventDefault());
  el.addEventListener('dragstart', (ev) => ev.preventDefault());
}

/* ---------- 게임별 완료 횟수 (스티커 도감용) ---------- */
function ctReadStats() {
  try {
    const o = JSON.parse(lsGet(TOWN_STAT_KEY) || '{}');
    return { delivery: Number(o.delivery) || 0, traffic: Number(o.traffic) || 0, cleaner: Number(o.cleaner) || 0 };
  } catch (e) { return { delivery: 0, traffic: 0, cleaner: 0 }; }
}
function ctBumpStat(key) {
  const s = ctReadStats();
  s[key] = (Number(s[key]) || 0) + 1;
  lsSet(TOWN_STAT_KEY, JSON.stringify(s));
}

/* ============================================================
   자동차 마을 추가 그림 — 상황별 교통 배경 · 다른 차
   ============================================================ */
function ctOtherCarSVG() {
  return `<svg class="ct-obstacle-svg" viewBox="0 0 220 140" aria-hidden="true" focusable="false">
    <ellipse cx="110" cy="126" rx="92" ry="9" fill="#40304D" opacity=".14"/>
    <path d="M24 96 V78 C24 66 34 60 48 60 H74 C84 40 102 30 128 30 C152 30 170 42 180 62 L196 70 C210 76 214 86 212 100 C210 110 202 114 192 114 H36 C28 114 24 108 24 96 Z" fill="#8FB8FF" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
    <path d="M84 60 C94 44 108 38 128 38 C146 38 158 46 168 60 Z" fill="#DDF1FF" stroke="#40304D" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="92" cy="78" r="5.5" fill="#40304D"/><circle cx="120" cy="78" r="5.5" fill="#40304D"/>
    <path d="M98 92 Q106 86 114 92" fill="none" stroke="#40304D" stroke-width="4" stroke-linecap="round"/>
    <circle cx="196" cy="90" r="7" fill="#FFF3A8" stroke="#40304D" stroke-width="3"/>
    <circle cx="70" cy="114" r="17" fill="#40304D"/><circle cx="70" cy="114" r="6" fill="#FFFDF8"/>
    <circle cx="166" cy="114" r="17" fill="#40304D"/><circle cx="166" cy="114" r="6" fill="#FFFDF8"/>
  </svg>`;
}
function ctTrafficBackdropSVG(id) {
  const palettes = {
    red: { sky: '#CDEFFF', hill: '#A8DFB6', houseA: '#FFD6E4', roofA: '#FF8FB0', houseB: '#FFE8A8', roofB: '#FFB347' },
    green: { sky: '#D9F6E7', hill: '#A8E6B8', houseA: '#D6EBFF', roofA: '#74B9FF', houseB: '#FFF0C2', roofB: '#FFCB69' },
    yellow: { sky: '#FFF3D1', hill: '#B8E6B0', houseA: '#FFE3C2', roofA: '#FFA65C', houseB: '#E9DFFF', roofB: '#A78BFA' },
    crosswalk: { sky: '#D7F2FF', hill: '#A9E3BC', houseA: '#FFE3EE', roofA: '#FF9DB7', houseB: '#DDF7EF', roofB: '#7ED9C4' },
    schoolzone: { sky: '#C9EDFF', hill: '#A6DFAE', houseA: '#FFF1C9', roofA: '#FF8FB0', houseB: '#DDF7EF', roofB: '#7ED9C4' },
    obstacle: { sky: '#FFEBD2', hill: '#CFE8B8', houseA: '#E8E1F5', roofA: '#9C8FD6', houseB: '#FFE3C2', roofB: '#FFA65C' }
  };
  const p = palettes[id] || palettes.red;
  let mid = '';
  if (id === 'schoolzone') {
    mid = `
      <rect x="250" y="96" width="300" height="152" rx="16" fill="#FFF1C9" stroke="#40304D" stroke-width="6"/>
      <path d="M232 100 L400 46 L568 100 Z" fill="#FF8FB0" stroke="#40304D" stroke-width="6" stroke-linejoin="round"/>
      <circle cx="400" cy="122" r="24" fill="#FFFDF8" stroke="#40304D" stroke-width="4"/>
      <path d="M400 110 V122 L410 128" fill="none" stroke="#40304D" stroke-width="4" stroke-linecap="round"/>
      <rect x="372" y="176" width="56" height="72" rx="10" fill="#C9EEFF" stroke="#40304D" stroke-width="4"/>
      <rect x="292" y="168" width="50" height="48" rx="8" fill="#C9EEFF" stroke="#40304D" stroke-width="4"/>
      <rect x="458" y="168" width="50" height="48" rx="8" fill="#C9EEFF" stroke="#40304D" stroke-width="4"/>
      <path d="M400 46 V20" stroke="#40304D" stroke-width="4"/><path d="M400 20 L436 30 L400 40 Z" fill="#FFD65A" stroke="#40304D" stroke-width="3"/>
      <rect x="566" y="150" width="170" height="98" rx="14" fill="${p.houseB}" stroke="#40304D" stroke-width="5"/>
      <path d="M556 152 L650 106 L746 152 Z" fill="${p.roofB}" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
      <rect x="610" y="184" width="44" height="40" rx="6" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <rect x="44" y="146" width="140" height="102" rx="14" fill="${p.houseA}" stroke="#40304D" stroke-width="5"/>
      <path d="M34 148 L114 104 L194 148 Z" fill="${p.roofA}" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
      <rect x="78" y="182" width="42" height="42" rx="6" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <circle cx="234" cy="216" r="24" fill="#6CCB7A" stroke="#40304D" stroke-width="4"/><rect x="229" y="232" width="10" height="22" fill="#A9744B" stroke="#40304D" stroke-width="3"/>`;
  } else if (id === 'obstacle') {
    mid = `
      <rect x="60" y="150" width="150" height="100" rx="14" fill="${p.houseA}" stroke="#40304D" stroke-width="5"/>
      <path d="M50 152 L135 108 L220 152 Z" fill="${p.roofA}" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
      <rect x="96" y="184" width="42" height="40" rx="6" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <rect x="560" y="138" width="176" height="112" rx="14" fill="${p.houseB}" stroke="#40304D" stroke-width="5"/>
      <path d="M548 140 L648 94 L748 140 Z" fill="${p.roofB}" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
      <rect x="606" y="174" width="64" height="46" rx="8" fill="#C9EEFF" stroke="#40304D" stroke-width="3.5"/>
      <g stroke="#40304D" stroke-width="4" stroke-linejoin="round">
        <path d="M302 242 L330 176 L358 242 Z" fill="#FFA65C"/><path d="M318 196 H342 M312 214 H348" stroke="#FFFDF8" stroke-width="5"/>
        <circle cx="432" cy="222" r="20" fill="#FFD65A"/><circle cx="476" cy="222" r="20" fill="#FFD65A"/><rect x="412" y="206" width="84" height="16" rx="6" fill="#FF8A5C"/>
      </g>`;
  } else if (id === 'crosswalk') {
    mid = `
      <rect x="58" y="146" width="146" height="102" rx="14" fill="${p.houseA}" stroke="#40304D" stroke-width="5"/>
      <path d="M48 148 L131 102 L214 148 Z" fill="${p.roofA}" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
      <rect x="94" y="180" width="42" height="42" rx="6" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <rect x="574" y="140" width="170" height="108" rx="14" fill="${p.houseB}" stroke="#40304D" stroke-width="5"/>
      <path d="M562 142 L659 96 L756 142 Z" fill="${p.roofB}" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
      <rect x="622" y="176" width="44" height="42" rx="6" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <g stroke="#40304D" stroke-width="4" fill="#FFFDF8"><rect x="250" y="216" width="16" height="42" rx="4"/><rect x="282" y="216" width="16" height="42" rx="4"/><rect x="314" y="216" width="16" height="42" rx="4"/><rect x="346" y="216" width="16" height="42" rx="4"/><rect x="378" y="216" width="16" height="42" rx="4"/><rect x="410" y="216" width="16" height="42" rx="4"/><rect x="442" y="216" width="16" height="42" rx="4"/><rect x="474" y="216" width="16" height="42" rx="4"/></g>
      <circle cx="268" cy="190" r="24" fill="#6CCB7A" stroke="#40304D" stroke-width="4"/><rect x="263" y="206" width="10" height="24" fill="#A9744B" stroke="#40304D" stroke-width="3"/>
      <circle cx="540" cy="188" r="24" fill="#6CCB7A" stroke="#40304D" stroke-width="4"/><rect x="535" y="204" width="10" height="26" fill="#A9744B" stroke="#40304D" stroke-width="3"/>`;
  } else if (id === 'green') {
    mid = `
      <rect x="50" y="140" width="150" height="108" rx="14" fill="${p.houseA}" stroke="#40304D" stroke-width="5"/>
      <path d="M40 142 L125 96 L210 142 Z" fill="${p.roofA}" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
      <rect x="88" y="176" width="42" height="42" rx="6" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <rect x="566" y="150" width="170" height="98" rx="14" fill="${p.houseB}" stroke="#40304D" stroke-width="5"/>
      <path d="M554 152 L651 106 L748 152 Z" fill="${p.roofB}" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
      <rect x="616" y="184" width="44" height="40" rx="6" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <g stroke="#40304D" stroke-width="4"><rect x="262" y="188" width="90" height="54" rx="10" fill="#FFFDF8"/><rect x="272" y="198" width="70" height="22" rx="4" fill="#C9EEFF"/><circle cx="282" cy="242" r="7" fill="#40304D"/><circle cx="332" cy="242" r="7" fill="#40304D"/><rect x="420" y="220" width="88" height="22" rx="6" fill="#FFD65A"/></g>
      <circle cx="470" cy="176" r="26" fill="#6CCB7A" stroke="#40304D" stroke-width="4"/><rect x="464" y="194" width="12" height="34" fill="#A9744B" stroke="#40304D" stroke-width="3"/>
      <circle cx="226" cy="196" r="22" fill="#8FD98B" stroke="#40304D" stroke-width="4"/><rect x="221" y="212" width="10" height="26" fill="#A9744B" stroke="#40304D" stroke-width="3"/>`;
  } else if (id === 'yellow') {
    mid = `
      <rect x="50" y="142" width="156" height="106" rx="14" fill="${p.houseA}" stroke="#40304D" stroke-width="5"/>
      <path d="M40 144 H216 L204 174 H52 Z" fill="#FF8A5C" stroke="#40304D" stroke-width="4" stroke-linejoin="round"/>
      <rect x="72" y="186" width="112" height="44" rx="8" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <rect x="566" y="140" width="178" height="108" rx="14" fill="${p.houseB}" stroke="#40304D" stroke-width="5"/>
      <path d="M554 142 H756 L744 172 H566 Z" fill="#A78BFA" stroke="#40304D" stroke-width="4" stroke-linejoin="round"/>
      <rect x="590" y="184" width="130" height="46" rx="8" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <circle cx="290" cy="206" r="28" fill="#6CCB7A" stroke="#40304D" stroke-width="4"/><rect x="284" y="226" width="12" height="24" fill="#A9744B" stroke="#40304D" stroke-width="3"/>
      <circle cx="500" cy="204" r="26" fill="#6CCB7A" stroke="#40304D" stroke-width="4"/><rect x="494" y="222" width="12" height="26" fill="#A9744B" stroke="#40304D" stroke-width="3"/>`;
  } else {
    mid = `
      <rect x="46" y="132" width="112" height="114" rx="14" fill="#FFD6E4" stroke="#40304D" stroke-width="5"/>
      <path d="M36 136 L102 94 L168 136 Z" fill="#FF8FB0" stroke="#40304D" stroke-width="5" stroke-linejoin="round"/>
      <rect x="82" y="168" width="40" height="42" rx="6" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <rect x="250" y="144" width="140" height="102" rx="14" fill="#FFF1C9" stroke="#40304D" stroke-width="5"/>
      <path d="M240 146 H400 L388 174 H252 Z" fill="#FFB347" stroke="#40304D" stroke-width="4" stroke-linejoin="round"/>
      <rect x="266" y="182" width="108" height="46" rx="8" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <rect x="592" y="132" width="164" height="116" rx="16" fill="#E0F2FF" stroke="#40304D" stroke-width="5"/>
      <path d="M584 134 H764 L752 164 H596 Z" fill="#7CC6F2" stroke="#40304D" stroke-width="4" stroke-linejoin="round"/>
      <rect x="610" y="176" width="128" height="52" rx="8" fill="#FFFDF8" stroke="#40304D" stroke-width="3.5"/>
      <circle cx="220" cy="220" r="24" fill="#6CCB7A" stroke="#40304D" stroke-width="4"/><rect x="215" y="236" width="10" height="20" fill="#A9744B" stroke="#40304D" stroke-width="3"/>
      <circle cx="566" cy="216" r="22" fill="#6CCB7A" stroke="#40304D" stroke-width="4"/><rect x="561" y="230" width="10" height="24" fill="#A9744B" stroke="#40304D" stroke-width="3"/>`;
  }
  return `<svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <rect width="800" height="360" fill="${p.sky}"/>
    <circle cx="694" cy="54" r="32" fill="#FFD65A" stroke="#40304D" stroke-width="5"/>
    <g fill="#FFFDF8" opacity=".95"><ellipse cx="128" cy="58" rx="48" ry="20"/><ellipse cx="170" cy="50" rx="30" ry="15"/><ellipse cx="470" cy="46" rx="44" ry="18"/><ellipse cx="508" cy="40" rx="28" ry="14"/></g>
    <path d="M0 208 C120 170 230 180 340 202 C460 162 600 166 800 198 V256 H0 Z" fill="${p.hill}"/>
    ${mid}
    <rect x="0" y="242" width="800" height="118" fill="#ACA7BA"/>
    <rect x="0" y="232" width="800" height="14" fill="#F4EFE6"/>
    <path d="M20 300 H200 M260 300 H440 M500 300 H680" stroke="#FFFDF8" stroke-width="8" stroke-linecap="round" stroke-dasharray="34 24"/>
  </svg>`;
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
  if (id === 'obstacle') {
    return wrap(`<rect x="6" y="26" width="52" height="20" rx="8" fill="#8FB8FF" stroke="#40304D" stroke-width="4"/><path d="M18 26 L24 15 H40 C45 15 48 19 50 26 Z" fill="#DDF1FF" stroke="#40304D" stroke-width="3.5"/><circle cx="20" cy="48" r="6" fill="#40304D"/><circle cx="44" cy="48" r="6" fill="#40304D"/><circle cx="40" cy="34" r="2.5" fill="#40304D"/><circle cx="48" cy="34" r="2.5" fill="#40304D"/>`);
  }
  return wrap(`<path d="M32 6 L54 48 H10 Z" fill="#FFD65A" stroke="#40304D" stroke-width="4" stroke-linejoin="round"/><text x="32" y="42" text-anchor="middle" font-family="Jua, sans-serif" font-size="18" fill="#40304D">30</text>`);
}

/* ============================================================
   1. 숫자 배달 자동차 — 드래그/탭으로 싣기 · 실제 배달
   ============================================================ */
const townDelivery = {
  epoch: 0, rangeIdx: 0, rounds: [], round: 0, target: 0, loaded: 0, item: null,
  phase: 'idle', items: [], itemEls: {}, selectedUid: null, wrongTotal: 0, roundWrong: 0,
  playCount: 0, currentClips: [], easy: false
};
function townAudioKeysForRoute(route) {
  const keys = [];
  const add = (k) => { if (k && keys.indexOf(k) < 0) keys.push(k); };
  if (route === 'car-town') { add('townMenuIntro'); add('townStickerBookIntro'); }
  if (route === 'town-delivery') {
    ['townDeliveryIntro', 'townDeliveryStart', 'townDeliveryHowTo', 'townDeliveryLoaded', 'townDeliveryDepart', 'townDeliveryDone', 'townDeliveryFull', 'townDeliveryNotReady', 'townDeliveryEase', 'townDeliveryComplete', 'townComplete'].forEach(add);
    for (let n = 1; n <= 20; n++) add('count:' + n);
    TOWN_DELIVERY_ITEMS.forEach((it) => { add(it.clip); add('townDeliveryNotTarget:' + it.id); add('townDeliveryWrongTarget:' + it.id); });
    for (let n = 1; n <= 20; n++) add('townDeliveryGoal:' + n);
  } else if (route === 'town-traffic') {
    ['townTrafficIntro', 'townTrafficStart', 'townTrafficDone', 'townComplete', 'townTrafficGoNow:crosswalk'].forEach(add);
    TOWN_TRAFFIC_SCENARIOS.forEach((sc) => { add('townTrafficPrompt:' + sc.id); add('townTrafficPraise:' + sc.id); add('townTrafficRetry:' + sc.id); add('townTrafficPrinciple:' + sc.id); });
  } else if (route === 'town-cleaner') {
    ['townCleanerIntro', 'townCleanerStart', 'townCleanerDone', 'townCleanerComplete', 'townCleanerTruck', 'townCleanerNext', 'townCleanerTryAgain', 'townCleanerPickFirst'].forEach(add);
    for (let n = 1; n <= 4; n++) add('townCleanerStage:' + n);
    Object.keys(TOWN_CLEANER_ITEMS).forEach((id) => add('townCleanerPrompt:' + id));
    ['paper', 'plastic', 'can'].forEach((m) => { add('townCleanerPraise:' + m); add('townCleanerHint:' + m); add('townCleanerTip:' + m); });
    add('townCleanerTip:composite');
  }
  return keys;
}
function townPriorityKeysForRoute(route) {
  if (route === 'car-town') return ['townMenuIntro'];
  if (route === 'town-delivery') return ['townDeliveryIntro', 'townDeliveryStart', 'townDeliveryHowTo', 'townDeliveryItem:apple', 'townDeliveryGoal:3'];
  if (route === 'town-traffic') return ['townTrafficIntro', 'townTrafficStart', 'townTrafficPrompt:red'];
  if (route === 'town-cleaner') return ['townCleanerIntro', 'townCleanerStart', 'townCleanerStage:1', 'townCleanerTip:paper'];
  return [];
}

function renderTownDeliveryRanges() {
  const wrap = $('townDeliveryRanges');
  if (!wrap) return;
  wrap.innerHTML = TOWN_DELIVERY_RANGES.map((r, i) => `<button type="button" class="ct-range-btn ct-range-${r.cls}${i === townDelivery.rangeIdx ? ' selected' : ''}" data-range="${i}" aria-pressed="${i === townDelivery.rangeIdx ? 'true' : 'false'}"><b>${r.label}</b><small>${r.sub}</small></button>`).join('');
}
function ctDeliveryTargets(range, easy) {
  const from = range.from, to = range.to;
  if (from === to) return [from, from, from];
  const span = to - from;
  const mid = Math.round((from + to) / 2);
  const base = [from, span >= 4 ? ctClampInt(mid + ctRandInt(-1, 1), from + 1, to - 1) : mid, to];
  if (easy) { for (let i = 0; i < 3; i++) base[i] = Math.max(from, base[i] - Math.max(1, Math.round(span / 4))); }
  return base;
}
function buildTownDeliveryRounds(range, easy) {
  const items = shuffle(TOWN_DELIVERY_ITEMS);
  const targets = ctDeliveryTargets(range, easy);
  const rounds = [];
  for (let i = 0; i < 3; i++) rounds.push({ itemId: items[i % items.length].id, target: targets[i] });
  return rounds;
}
function ctDeliveryDistractorCount(rangeIdx, round, easy) {
  const base = [0, 2, 3, 4][rangeIdx] + (round > 0 ? 1 : 0);
  if (easy) return Math.max(0, base - 2);
  return base;
}
function ctDeliveryRoundItems(rd, rangeIdx, easy) {
  const list = [];
  const prefix = 'd' + townDelivery.round + '_';
  for (let i = 0; i < rd.target; i++) list.push({ uid: prefix + 't' + i, itemId: rd.itemId, isTarget: true, loaded: false });
  const dCount = ctDeliveryDistractorCount(rangeIdx, townDelivery.round, easy);
  if (dCount > 0) {
    const others = shuffle(TOWN_DELIVERY_ITEMS.filter((it) => it.id !== rd.itemId));
    for (let j = 0; j < dCount; j++) {
      const it = others[j % others.length];
      list.push({ uid: prefix + 'x' + j, itemId: it.id, isTarget: false, loaded: false });
    }
  }
  return shuffle(list);
}
function renderTownDeliveryStatic() {
  const bd = $('townDeliveryBackdrop');
  if (bd && !bd.innerHTML.trim()) bd.innerHTML = ctBackdropSVG('delivery');
  const carArt = $('townDeliveryCarArt');
  if (carArt && !carArt.innerHTML.trim()) carArt.innerHTML = ctDeliveryCarSVG();
  const friend = $('townDeliveryFriend');
  if (friend && !friend.innerHTML.trim()) friend.innerHTML = artSVG('rabbit');
  const startArt = $('townDeliveryStartArt');
  if (startArt) startArt.innerHTML = `<div class="ct-start-bg">${ctBackdropSVG('delivery')}</div><div class="ct-start-car">${ctDeliveryCarSVG()}</div><div class="ct-start-town-label">과일가게 · 장난감가게</div>`;
}
function enterTownDelivery() {
  townDelivery.epoch += 1;
  townDelivery.phase = 'idle';
  townDelivery.rounds = [];
  townDelivery.round = 0;
  townDelivery.loaded = 0;
  townDelivery.selectedUid = null;
  townDelivery.wrongTotal = 0;
  document.body.classList.remove('ct-dragging-body');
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
  townDelivery.selectedUid = null;
  townDelivery.itemEls = {};
  document.body.classList.remove('ct-dragging-body');
  const car = $('townDeliveryCar'), stage = $('townDeliveryStage'), bubble = $('townDeliveryBubble');
  if (car) { car.classList.remove('driving', 'arrived', 'departed'); car.dataset.mood = 'smile'; car.style.transform = ''; }
  if (stage) stage.classList.remove('driving', 'arrived');
  if (bubble) bubble.hidden = true;
  const go = $('townDeliveryGo');
  if (go) { go.disabled = false; go.setAttribute('aria-disabled', 'false'); go.classList.remove('ready', 'done'); }
  ctDeliveryHideNext();
  const tray = $('townDeliveryTray'); if (tray) tray.innerHTML = '';
  const cargo = $('townDeliveryCargo'); if (cargo) cargo.innerHTML = '';
}
/* v7: 배달 성공 후 상단 바와 아래 버튼에 '다음 배달 / 다음 단계' 버튼을 띄웁니다 */
function ctDeliveryNextLabel() {
  return (townDelivery.round + 1 < townDelivery.rounds.length) ? '다음 배달 ▶' : '다음 단계 ▶';
}
function ctDeliveryHideNext() {
  const nb = $('townDeliveryNext');
  if (nb) { nb.hidden = true; nb.classList.remove('ct-soft-tap'); nb.textContent = '다음 배달 ▶'; }
  const gl = $('townDeliveryGoLabel'); if (gl) gl.textContent = '배달 출발!';
  const gi = document.querySelector('#townDeliveryGo .ct-load-ic'); if (gi) gi.textContent = '🚚';
}
function ctDeliveryShowNext() {
  if (routeNow !== 'town-delivery') return;
  townDelivery.phase = 'arrived-ready';
  const label = ctDeliveryNextLabel();
  const last = townDelivery.round + 1 >= townDelivery.rounds.length;
  const nb = $('townDeliveryNext');
  if (nb) { nb.hidden = false; nb.textContent = label; nb.classList.remove('ct-soft-tap'); void nb.offsetWidth; nb.classList.add('ct-soft-tap'); }
  const go = $('townDeliveryGo');
  if (go) { go.disabled = false; go.setAttribute('aria-disabled', 'false'); go.classList.remove('done'); go.classList.add('ready'); }
  const gl = $('townDeliveryGoLabel'); if (gl) gl.textContent = label;
  const gi = document.querySelector('#townDeliveryGo .ct-load-ic'); if (gi) gi.textContent = '▶';
  ctSetText('townDeliveryHint', last ? '배달 성공! 이제 다음 단계로 넘어가 볼까?' : '배달 성공! 다음 배달 버튼을 누르면 이어서 갈 수 있어!');
  ctSetText('townDeliverySpeech', last ? '다음 단계로 가 볼까?' : '또 배달하러 갈까?');
  townDelivery.currentClips = [last ? 'townDeliveryNextUp' : 'townDeliveryNextRound'];
  sfx.ctBell();
}
function ctDeliveryNextRound() {
  if (routeNow !== 'town-delivery') return;
  if (townDelivery.phase !== 'arrived-ready') return;
  sfx.tap();
  ctDeliveryHideNext();
  townDelivery.round += 1;
  if (townDelivery.round < townDelivery.rounds.length) renderTownDeliveryRound();
  else completeTownDelivery();
}
function startTownDelivery() {
  if (routeNow !== 'town-delivery' || townDelivery.phase !== 'idle') return;
  townDelivery.epoch += 1;
  const epoch = townDelivery.epoch;
  townDelivery.phase = 'starting';
  townDelivery.wrongTotal = 0;
  townDelivery.selectedUid = null;
  const range = TOWN_DELIVERY_RANGES[townDelivery.rangeIdx] || TOWN_DELIVERY_RANGES[0];
  const sv = $('townDeliveryStartView'), gv = $('townDeliveryGameView');
  if (sv) sv.hidden = true;
  if (gv) gv.hidden = false;
  renderTownDeliveryStatic();
  renderTownDeliveryRanges();
  ctSetText('townDeliveryProgress', '배달 0 / 3');
  ctSetText('townDeliveryPrompt', '배달 출발!');
  ctSetText('townDeliveryHint', '배달 자동차가 출발할 준비를 하고 있어!');
  ctSetText('townDeliverySpeech', '물건을 실어 보자!');
  ctSetText('townDeliveryCount', '0');
  ctSetText('townDeliveryTarget', ' / ?');
  ctSetText('townDeliveryBadge', '0 / ?');
  const goalArt = $('townDeliveryGoalArt'); if (goalArt) goalArt.innerHTML = artSVG('star');
  const mini = $('townDeliveryGoalMini'); if (mini) mini.innerHTML = '';
  const dots = $('townDeliveryDots'); if (dots) dots.innerHTML = '';
  const go = $('townDeliveryGo'); if (go) { go.disabled = false; go.setAttribute('aria-disabled', 'false'); go.classList.remove('ready', 'done'); }
  ctDeliveryHideNext();
  sfx.ctStart(); sfx.ctEngine();
  townDelivery.currentClips = ['townDeliveryStart'];
  say('townDeliveryStart');
  later(() => {
    if (epoch !== townDelivery.epoch || routeNow !== 'town-delivery') return;
    townDelivery.easy = townDelivery.wrongTotal >= 5;
    townDelivery.rounds = buildTownDeliveryRounds(range, townDelivery.easy);
    townDelivery.round = 0;
    renderTownDeliveryRound();
  }, ctClipMs('townDeliveryStart', 900));
}
function ctSetDeliveryBadge() {
  const b = $('townDeliveryBadge');
  if (b) b.textContent = `${townDelivery.loaded} / ${townDelivery.target}`;
}
function renderTownDeliveryDots() {
  const dots = $('townDeliveryDots');
  if (!dots) return;
  const total = Math.min(townDelivery.target, 20);
  dots.innerHTML = Array.from({ length: total }, (_, i) => `<i class="${i < townDelivery.loaded ? 'on' : ''}"></i>`).join('');
}
function renderTownDeliveryRound() {
  if (routeNow !== 'town-delivery') return;
  const rd = townDelivery.rounds[townDelivery.round];
  if (!rd) return;
  const item = TOWN_DELIVERY_ITEMS_BY_ID[rd.itemId];
  if (!item) return;
  const target = rd.target;
  townDelivery.item = item;
  townDelivery.target = target;
  townDelivery.loaded = 0;
  townDelivery.phase = 'loading';
  townDelivery.selectedUid = null;
  townDelivery.roundWrong = 0;
  const goalArt = $('townDeliveryGoalArt'); if (goalArt) goalArt.innerHTML = ctItemArt(item.art);
  ctSetText('townDeliveryPrompt', `${item.name} ${target}개를 실어 보자!`);
  ctSetText('townDeliveryHint', '물건을 콕 누르면 트럭 적재함에 쏙 들어가!');
  ctDeliveryHideNext();
  const mini = $('townDeliveryGoalMini');
  if (mini) {
    if (target <= 10) mini.innerHTML = Array.from({ length: target }, () => `<span class="ct-goal-mini-ic">${ctItemArt(item.art)}</span>`).join('');
    else mini.innerHTML = `<span class="ct-goal-mini-more">${ctItemArt(item.art)}<b>×${target}</b></span>`;
  }
  ctSetText('townDeliveryCount', '0');
  ctSetText('townDeliveryTarget', ` / ${target}`);
  ctSetDeliveryBadge();
  ctSetText('townDeliverySpeech', target === 1 ? `${item.name} 1개를 실어 보자!` : '하나씩 세어 보자!');
  const cargo = $('townDeliveryCargo');
  if (cargo) {
    cargo.style.setProperty('--cols', target > 12 ? '5' : (target > 6 ? '4' : '3'));
    cargo.innerHTML = Array.from({ length: target }, (_, i) => `<span class="ct-cargo-slot" data-i="${i}"></span>`).join('');
  }
  const items = ctDeliveryRoundItems(rd, townDelivery.rangeIdx, townDelivery.easy);
  townDelivery.items = items;
  townDelivery.itemEls = {};
  const tray = $('townDeliveryTray');
  if (!tray) return;
  const total = items.length;
  let cols;
  if (townDelivery.rangeIdx === 0) cols = Math.min(4, Math.max(2, total));
  else if (total <= 4) cols = total;
  else if (total <= 12) cols = Math.min(6, total);
  else cols = window.innerWidth >= 900 ? 10 : 6;
  tray.style.setProperty('--tray-cols', String(Math.max(2, Math.min(cols, total))));
  tray.classList.toggle('ct-tray-big', townDelivery.rangeIdx === 0);
  tray.classList.toggle('ct-tray-many', townDelivery.rangeIdx > 0 && total > 12);
  tray.innerHTML = '';
  items.forEach((it) => {
    const def = TOWN_DELIVERY_ITEMS_BY_ID[it.itemId];
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'ct-tray-item' + (townDelivery.rangeIdx === 0 ? ' ct-tray-item-big' : '');
    el.dataset.uid = it.uid;
    el.dataset.item = it.itemId;
    el.setAttribute('aria-label', def.name);
    el.innerHTML = `<span class="ct-tray-art">${ctItemArt(def.art)}</span>`;
    ctBindDragItem(el, {
      canStart: () => townDelivery.phase === 'loading' || townDelivery.phase === 'loaded',
      onTap: () => ctDeliveryTapItem(it.uid, el),
      onDragStart: () => ctDeliveryDragStart(it.uid, el),
      onDrop: (cx, cy) => ctDeliveryDropItem(it.uid, el, cx, cy),
      onCancel: () => { el.style.setProperty('--tx', '0px'); el.style.setProperty('--ty', '0px'); el.style.setProperty('--ds', '1'); }
    });
    townDelivery.itemEls[it.uid] = el;
    tray.appendChild(el);
  });
  const car = $('townDeliveryCar'), stage = $('townDeliveryStage'), bubble = $('townDeliveryBubble');
  if (car) { car.classList.remove('driving', 'arrived', 'departed'); car.dataset.mood = 'smile'; car.style.transform = ''; }
  if (stage) stage.classList.remove('driving', 'arrived');
  if (bubble) bubble.hidden = true;
  const go = $('townDeliveryGo');
  if (go) { go.disabled = false; go.setAttribute('aria-disabled', 'false'); go.classList.remove('ready', 'done'); }
  renderTownDeliveryDots();
  ctSetText('townDeliveryProgress', `배달 ${townDelivery.round + 1} / ${townDelivery.rounds.length}`);
  const clips = [item.clip, 'townDeliveryGoal:' + target];
  if (townDelivery.round === 0 && townDelivery.playCount === 0) clips.push('townDeliveryHowTo');
  townDelivery.currentClips = clips;
  say(clips.length === 1 ? clips[0] : clips);
}
function ctDeliveryFullNudge() {
  sfx.tap();
  if (townDelivery.phase === 'arrived-ready') {
    const clips = townDelivery.currentClips || ['townDeliveryNextRound'];
    if (soundOn) say(clips.length === 1 ? clips[0] : clips);
    ctBumpSpeech('townDeliverySpeech');
    return;
  }
  if (soundOn) say('townDeliveryFull');
  ctSetText('townDeliveryHint', '다 실었어! 이제 배달 출발 버튼을 눌러 보자!');
  ctSetText('townDeliverySpeech', '다 실었어! 출발 준비 완료!');
  const go = $('townDeliveryGo');
  if (go) { go.classList.remove('ct-soft-tap'); void go.offsetWidth; go.classList.add('ct-soft-tap'); }
  ctBumpSpeech('townDeliverySpeech');
}
function ctDeliveryShowHint() {
  townDelivery.items.filter((it) => it.isTarget && !it.loaded).forEach((it) => {
    const e = townDelivery.itemEls[it.uid];
    if (e) e.classList.add('ct-hint-glow');
  });
}
function ctDeliveryWrongItem(def, el) {
  townDelivery.roundWrong += 1;
  townDelivery.wrongTotal += 1;
  sfx.try();
  if (el) { el.classList.remove('ct-soft-tap'); void el.offsetWidth; el.classList.add('ct-soft-tap'); }
  /* v7: 목표 물건 이름을 넣은 오답 음성 — 예) 공을 실어야 하는데 사과를 누르면 "이건 공이 아니야!" */
  const targetDef = townDelivery.item || def;
  const wrongText = `이건 ${targetDef.name}${krSubjectParticle(targetDef.name)} 아니야!`;
  ctSetText('townDeliveryHint', `${wrongText} ${targetDef.name}${krObjectParticle(targetDef.name)} 찾아보자!`);
  ctSetText('townDeliverySpeech', wrongText);
  bumpEl($('townDeliveryHint'));
  const clips = ['townDeliveryWrongTarget:' + targetDef.id];
  if (townDelivery.roundWrong >= 2) { clips.push('townDeliveryEase'); ctDeliveryShowHint(); }
  townDelivery.currentClips = clips;
  say(clips.length === 1 ? clips[0] : clips);
}
function ctDeliveryTapItem(uid, el) {
  if (routeNow !== 'town-delivery') return;
  if (townDelivery.phase === 'loaded' || townDelivery.phase === 'departing' || townDelivery.phase === 'arrived' || townDelivery.phase === 'arrived-ready') { ctDeliveryFullNudge(); return; }
  if (townDelivery.phase !== 'loading') return;
  const it = townDelivery.items.find((x) => x.uid === uid);
  if (!it || it.loaded) return;
  const def = TOWN_DELIVERY_ITEMS_BY_ID[it.itemId];
  if (!it.isTarget) { ctDeliveryWrongItem(def, el); return; }
  /* v7: 한 번 콕 누르면 곧바로 트럭 적재함으로 쏙! (드래그도 그대로 동작) */
  sfx.tap();
  ctDeliveryLoad(uid, el, def);
}
function ctDeliveryDragStart(uid, el) {
  if (townDelivery.phase !== 'loading' && townDelivery.phase !== 'loaded') return;
  const it = townDelivery.items.find((x) => x.uid === uid);
  if (!it) return;
  const def = TOWN_DELIVERY_ITEMS_BY_ID[it.itemId];
  Object.values(townDelivery.itemEls).forEach((e) => e.classList.remove('selected'));
  townDelivery.selectedUid = null;
  el.classList.add('ct-dragging');
  sfx.tap();
  ctSetText('townDeliverySpeech', `${def.name}${krObjectParticle(def.name)} 트럭으로 쏙!`);
}
function ctDeliveryDropItem(uid, el, cx, cy) {
  el.classList.remove('ct-dragging');
  const reset = () => {
    el.style.transition = 'transform .25s ease';
    el.style.setProperty('--tx', '0px'); el.style.setProperty('--ty', '0px'); el.style.setProperty('--ds', '1');
    later(() => { el.style.transition = ''; }, 280);
  };
  if (townDelivery.phase === 'loaded' || townDelivery.phase === 'departing' || townDelivery.phase === 'arrived' || townDelivery.phase === 'arrived-ready') { reset(); ctDeliveryFullNudge(); return; }
  if (townDelivery.phase !== 'loading') { reset(); return; }
  const it = townDelivery.items.find((x) => x.uid === uid);
  if (!it || it.loaded) { reset(); return; }
  const def = TOWN_DELIVERY_ITEMS_BY_ID[it.itemId];
  const cargo = $('townDeliveryCargo');
  if (!cargo) { reset(); return; }
  const r = cargo.getBoundingClientRect();
  const hit = cx >= r.left - 34 && cx <= r.right + 34 && cy >= r.top - 34 && cy <= r.bottom + 34;
  if (!hit) { reset(); ctSetText('townDeliveryHint', '트럭 적재함 위에 놓아 보자!'); return; }
  if (!it.isTarget) { reset(); ctDeliveryWrongItem(def, el); return; }
  ctDeliveryLoad(uid, el, def);
}
function ctDeliveryLoad(uid, el, def) {
  if (townDelivery.phase !== 'loading') return;
  if (townDelivery.loaded >= townDelivery.target) return;
  const it = townDelivery.items.find((x) => x.uid === uid);
  if (!it || it.loaded) return;
  it.loaded = true;
  townDelivery.loaded += 1;
  const n = townDelivery.loaded;
  townDelivery.selectedUid = null;
  const cargo = $('townDeliveryCargo');
  const slot = cargo ? cargo.querySelector(`.ct-cargo-slot[data-i="${n - 1}"]`) : null;
  if (slot) { slot.innerHTML = ctItemArt(def.art); slot.classList.add('filled'); }
  sfx.ctLoad();
  if (el) {
    if (slot) ctFlyClone(el, slot, $('townDeliveryFly'), ctItemArt(def.art));
    el.classList.add('ct-used');
    el.disabled = true;
    delete townDelivery.itemEls[uid];
    later(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 70);
  }
  ctSetText('townDeliveryCount', String(n));
  ctSetDeliveryBadge();
  renderTownDeliveryDots();
  const car = $('townDeliveryCar');
  ctSetMood(car, 'happy', 650);
  if (n >= townDelivery.target) {
    townDelivery.phase = 'loaded';
    const go = $('townDeliveryGo');
    if (go) { go.disabled = false; go.setAttribute('aria-disabled', 'false'); go.classList.add('ready'); }
    ctSetText('townDeliveryHint', '모두 실었어! 이제 배달 출발 버튼을 눌러 보자!');
    ctSetText('townDeliverySpeech', '다 실었어! 출발 준비 완료!');
    if (car) car.dataset.mood = 'happy';
    ctBurst($('townDeliveryBurst'), 5);
    const clips = ['count:' + n, 'townDeliveryLoaded'];
    townDelivery.currentClips = clips;
    say(clips);
  } else {
    ctSetText('townDeliveryHint', `${def.name} ${n}개 실었어! ${townDelivery.target - n}개 더 실어 보자!`);
    ctSetText('townDeliverySpeech', `${n}개 실었어! 하나 더 실어 볼까?`);
    const clips = ['count:' + n];
    if (townDelivery.roundWrong >= 2) ctDeliveryShowHint();
    townDelivery.currentClips = clips;
    say(clips.length === 1 ? clips[0] : clips);
  }
}
function ctDeliveryCarTap() {
  if (routeNow !== 'town-delivery') return;
  if (townDelivery.phase === 'loaded' || townDelivery.phase === 'departing' || townDelivery.phase === 'arrived' || townDelivery.phase === 'arrived-ready') { ctDeliveryFullNudge(); return; }
  if (townDelivery.phase !== 'loading') return;
  sfx.tap();
  ctSetText('townDeliveryHint', '트레이에서 실을 물건을 콕 눌러 보자!');
  ctSetText('townDeliverySpeech', '물건을 콕 누르면 트럭에 쏙!');
  bumpEl($('townDeliveryHint'));
}
function onTownDeliveryGo() {
  if (routeNow !== 'town-delivery') return;
  if (townDelivery.phase === 'arrived-ready') { ctDeliveryNextRound(); return; }
  if (townDelivery.phase === 'loading') {
    sfx.try();
    const left = Math.max(0, townDelivery.target - townDelivery.loaded);
    ctSetText('townDeliveryHint', `아직 ${left}개 남았어! 물건을 더 실어 보자!`);
    ctSetText('townDeliverySpeech', '아직 물건이 더 남았어!');
    bumpEl($('townDeliveryGo'));
    townDelivery.currentClips = ['townDeliveryNotReady'];
    if (soundOn) say('townDeliveryNotReady');
    return;
  }
  if (townDelivery.phase !== 'loaded') return;
  const epoch = townDelivery.epoch;
  townDelivery.phase = 'departing';
  ctDeliveryHideNext();
  const go = $('townDeliveryGo');
  if (go) { go.disabled = false; go.setAttribute('aria-disabled', 'true'); go.classList.remove('ready'); go.classList.add('done'); }
  const car = $('townDeliveryCar'), stage = $('townDeliveryStage'), bubble = $('townDeliveryBubble');
  if (stage) stage.classList.add('driving');
  if (car) { car.classList.remove('arrived'); car.classList.add('driving', 'departed'); car.dataset.mood = 'happy'; }
  if (bubble) bubble.hidden = true;
  sfx.ctEngine(); sfx.ctDrive(); sfx.ctHorn();
  ctSetText('townDeliveryHint', '트럭이 목적지로 달려가고 있어!');
  ctSetText('townDeliverySpeech', '배달 출발! 씽씽!');
  townDelivery.currentClips = ['townDeliveryDepart'];
  say('townDeliveryDepart');
  later(() => {
    if (epoch !== townDelivery.epoch || routeNow !== 'town-delivery' || townDelivery.phase !== 'departing') return;
    arriveTownDelivery();
  }, 1750);
}
function arriveTownDelivery() {
  if (routeNow !== 'town-delivery') return;
  const epoch = townDelivery.epoch;
  townDelivery.phase = 'arrived';
  const car = $('townDeliveryCar'), stage = $('townDeliveryStage'), bubble = $('townDeliveryBubble');
  if (stage) { stage.classList.remove('driving'); stage.classList.add('arrived'); }
  if (car) { car.classList.remove('driving'); car.classList.add('arrived', 'departed'); car.dataset.mood = 'happy'; }
  sfx.ctBell(); sfx.correct(); sfx.star(); sfx.ctSparkle();
  if (bubble) {
    bubble.hidden = false;
    bubble.innerHTML = `<b>배달 도착!</b><span>🎉 ${escapeHTML(townDelivery.item.name)} 전달 완료!</span>`;
  }
  ctBurst($('townDeliveryBurst'), 8);
  const dest = $('townDeliveryDest');
  const slots = document.querySelectorAll('#townDeliveryCargo .ct-cargo-slot.filled');
  slots.forEach((s, i) => {
    later(() => {
      if (epoch !== townDelivery.epoch || routeNow !== 'town-delivery' || !s.parentNode) return;
      ctFlyClone(s, dest, $('townDeliveryFly'), s.innerHTML);
      s.classList.add('given');
    }, 120 + i * 70);
  });
  ctSetText('townDeliveryHint', `배달 성공! ${townDelivery.item.name} ${townDelivery.target}개를 잘 전했어!`);
  ctSetText('townDeliverySpeech', '배달 성공! 정말 잘했어!');
  townDelivery.currentClips = ['townDeliveryDone'];
  say('townDeliveryDone');
  later(() => {
    if (epoch !== townDelivery.epoch || routeNow !== 'town-delivery' || townDelivery.phase !== 'arrived') return;
    ctDeliveryShowNext();
  }, Math.max(1700, ctClipMs('townDeliveryDone', 1200) + 240));
}
function completeTownDelivery() {
  if (townDelivery.phase === 'done') return;
  townDelivery.phase = 'done';
  const epoch = townDelivery.epoch;
  townDelivery.playCount += 1;
  sfx.win(); sfx.star(); sfx.ctApplause();
  if (soundOn) say('townDeliveryComplete');
  const g = grantReward('carTownCar');
  ctBumpStat('delivery');
  const nextRangeIdx = townDelivery.rangeIdx + 1;
  const nextRange = TOWN_DELIVERY_RANGES[nextRangeIdx];
  const rewardButtons = [];
  if (nextRange) {
    rewardButtons.push({ label: `다음 단계 ${nextRange.label} 도전!`, cls: 'primary', span: true, fn: () => {
      if (routeNow !== 'town-delivery') return;
      townDelivery.rangeIdx = nextRangeIdx;
      renderTownDeliveryRanges();
      townDelivery.phase = 'idle';
      startTownDelivery();
    } });
  } else {
    rewardButtons.push({ label: '처음 단계부터 다시 배달하기', cls: 'primary', span: true, fn: () => {
      if (routeNow !== 'town-delivery') return;
      townDelivery.rangeIdx = 0;
      renderTownDeliveryRanges();
      townDelivery.phase = 'idle';
      startTownDelivery();
    } });
  }
  rewardButtons.push({ label: '한 번 더 배달하기', cls: 'secondary', fn: () => { if (routeNow === 'town-delivery') { townDelivery.phase = 'idle'; startTownDelivery(); } } });
  rewardButtons.push({ label: '다른 자동차 놀이', cls: 'secondary', fn: () => go('car-town') });
  rewardButtons.push({ label: '홈으로', cls: 'secondary', fn: () => go('home') });
  later(() => {
    if (epoch !== townDelivery.epoch || routeNow !== 'town-delivery') return;
    showReward({
      char: 'dino',
      title: '숫자 배달을 모두 마쳤어!',
      sub: g.sub,
      stickerId: 'carTownCar',
      newSticker: g.isNew,
      buttons: rewardButtons
    });
  }, 1100);
}
function townDeliveryRepeat() {
  if (routeNow !== 'town-delivery') return;
  if (townDelivery.phase === 'idle') { say('townDeliveryIntro'); return; }
  ctBumpSpeech('townDeliverySpeech');
  const clips = townDelivery.currentClips || [];
  if (!clips.length || !soundOn) return;
  say(clips.length === 1 ? clips[0] : clips);
}

/* ============================================================
   2. 꼬마 교통안전 운전사 — 실제 주행/감속/정지 + 6개 상황
   ============================================================ */
const townTraffic = {
  epoch: 0, idx: 0, order: TOWN_TRAFFIC_SCENARIOS.map((s) => s.id), phase: 'idle', sc: null, step: 0,
  roundWrong: 0, totalWrong: 0, playCount: 0, carX: 0, dist: 0, speed: 0,
  raf: 0, rafActive: false, lastTs: 0, lastSfx: 0, act: null, currentClips: [], friendIdx: 0
};
function ctTrafficStageSize() {
  const stage = $('townTrafficStage'), car = $('townTrafficCar');
  if (!stage || !car) return { maxX: 0, w: 0 };
  const sw = stage.clientWidth || 0;
  const cw = car.offsetWidth || 120;
  return { maxX: Math.max(0, sw - cw - Math.round(sw * 0.07)), w: sw };
}
function ctTrafficApply() {
  const car = $('townTrafficCar'), stage = $('townTrafficStage'), stripes = $('townTrafficStripes');
  if (!car || !stage) return;
  const { maxX } = ctTrafficStageSize();
  if (maxX > 0 && townTraffic.carX > maxX) townTraffic.carX = maxX;
  car.style.transform = `translateX(${townTraffic.carX.toFixed(1)}px)`;
  const shift = Math.min(40, townTraffic.dist * 0.12);
  stage.style.setProperty('--ct-road-shift', shift.toFixed(1) + 'px');
  if (stripes) stripes.style.backgroundPositionX = (-townTraffic.dist).toFixed(1) + 'px';
}
function ctTrafficResetCar() {
  if (townTraffic.raf) { cancelAnimationFrame(townTraffic.raf); townTraffic.raf = 0; }
  townTraffic.rafActive = false;
  townTraffic.act = null;
  townTraffic.speed = 0;
  townTraffic.lastTs = 0;
  townTraffic.carX = 0;
  townTraffic.dist = 0;
  townTraffic.lastSfx = 0;
  const car = $('townTrafficCar'), stage = $('townTrafficStage'), friend = $('townTrafficFriend');
  if (car) { car.classList.remove('driving', 'slow-driving', 'braking', 'arriving'); car.dataset.mood = 'smile'; }
  if (stage) { stage.dataset.moving = 'idle'; stage.classList.remove('friend-cross', 'friend-gone', 'kids-clear'); }
  if (friend) friend.style.visibility = '';
  ctTrafficApply();
}
function ctTrafficFinishMotion() {
  const a = townTraffic.act;
  townTraffic.rafActive = false;
  townTraffic.act = null;
  townTraffic.speed = 0;
  if (townTraffic.raf) { cancelAnimationFrame(townTraffic.raf); townTraffic.raf = 0; }
  const car = $('townTrafficCar'), stage = $('townTrafficStage');
  if (car) {
    car.classList.remove('driving', 'slow-driving');
    if (a && a.kind === 'brake') { car.classList.add('braking'); later(() => { if (car) car.classList.remove('braking'); }, 620); }
  }
  if (stage) stage.dataset.moving = a && a.kind === 'brake' ? 'stop' : 'idle';
  ctTrafficApply();
  if (a && typeof a.done === 'function') a.done();
}
function ctTrafficFrame(ts) {
  const a = townTraffic.act;
  if (!townTraffic.rafActive || !a) { townTraffic.raf = 0; return; }
  if (!townTraffic.lastTs) townTraffic.lastTs = ts;
  const dt = Math.min(0.05, Math.max(0, (ts - townTraffic.lastTs) / 1000));
  townTraffic.lastTs = ts;
  const target = a.targetSpeed;
  /* brake: 빠르게 감속, cruise/go/slow: 부드럽게 목표 속도로 */
  const k = a.kind === 'brake' ? 6 : (target > 0 ? 9 : 20);
  townTraffic.speed += (target - townTraffic.speed) * Math.min(1, dt * k);
  if (target === 0 && townTraffic.speed < 3) townTraffic.speed = 0;
  const v = townTraffic.speed;
  if (v > 0.5) {
    if (a.kind === 'cruise') {
      /* 항시 주행: 차는 제자리에서 달리고 도로·배경이 흘러갑니다 (멈춰요 때 앞으로 가며 감속) */
      townTraffic.dist += v * dt;
    } else {
      const { maxX } = ctTrafficStageSize();
      const stepPx = v * dt;
      const before = townTraffic.carX;
      townTraffic.carX = Math.min(maxX, townTraffic.carX + stepPx);
      const moved = Math.max(0, townTraffic.carX - before);
      townTraffic.dist += moved;
      a.moved += moved;
      if (a.kind !== 'brake') {
        if (townTraffic.carX >= maxX - 0.5) { ctTrafficFinishMotion(); return; }
        if (a.maxDist && a.moved >= a.maxDist) { ctTrafficFinishMotion(); return; }
      }
    }
    ctTrafficApply();
    if (ts - townTraffic.lastSfx > (a.kind === 'slow' ? 520 : 300)) {
      townTraffic.lastSfx = ts;
      if (a.kind === 'slow') sfx.ctDriveSlow(); else sfx.ctDrive();
    }
  } else if (a.kind !== 'cruise' && a.kind !== 'brake' && a.maxDist && a.moved >= a.maxDist) {
    ctTrafficFinishMotion();
    return;
  }
  if (a.kind === 'brake' && townTraffic.speed === 0) { ctTrafficFinishMotion(); return; }
  townTraffic.raf = requestAnimationFrame(ctTrafficFrame);
}
function ctTrafficBeginMotion(kind, maxDist, done) {
  if (townTraffic.raf) { cancelAnimationFrame(townTraffic.raf); townTraffic.raf = 0; }
  const { maxX } = ctTrafficStageSize();
  let targetSpeed = 0;
  if (kind === 'go') targetSpeed = Math.max(190, maxX / 1.45);
  else if (kind === 'slow') targetSpeed = 96;
  townTraffic.act = { kind, targetSpeed, maxDist: maxDist || 0, moved: 0, done };
  townTraffic.lastTs = 0;
  townTraffic.lastSfx = 0;
  /* 달리던 속도를 이어받아 출발/천천히로 자연스럽게 이어집니다 */
  if (kind === 'go' && townTraffic.speed < 60) townTraffic.speed = 60;
  townTraffic.rafActive = true;
  const car = $('townTrafficCar'), stage = $('townTrafficStage');
  if (car) { car.classList.remove('braking', 'driving', 'slow-driving'); car.classList.add(kind === 'go' ? 'driving' : 'slow-driving'); car.dataset.mood = 'happy'; }
  if (stage) stage.dataset.moving = kind;
  townTraffic.raf = requestAnimationFrame(ctTrafficFrame);
}
/* v7: 항시 주행 — 상황이 나오면 차가 도로 위를 계속 달리고 있습니다 */
function ctTrafficBeginCruise() {
  if (townTraffic.raf) { cancelAnimationFrame(townTraffic.raf); townTraffic.raf = 0; }
  const { maxX } = ctTrafficStageSize();
  const cruiseSpeed = Math.max(120, Math.min(170, maxX / 4.6));
  townTraffic.act = { kind: 'cruise', targetSpeed: cruiseSpeed, maxDist: 0, moved: 0, done: null };
  townTraffic.lastTs = 0;
  townTraffic.lastSfx = 0;
  townTraffic.rafActive = true;
  const car = $('townTrafficCar'), stage = $('townTrafficStage');
  if (car) { car.classList.remove('braking', 'slow-driving'); car.classList.add('driving'); car.dataset.mood = 'smile'; }
  if (stage) stage.dataset.moving = 'drive';
  townTraffic.raf = requestAnimationFrame(ctTrafficFrame);
}
/* v7: 달리던 차를 앞으로 조금 더 가며 감속해 실제로 멈춥니다 */
function ctTrafficBrake(done) {
  const car = $('townTrafficCar'), stage = $('townTrafficStage');
  if (townTraffic.raf) { cancelAnimationFrame(townTraffic.raf); townTraffic.raf = 0; }
  const startSpeed = townTraffic.speed;
  if (startSpeed <= 1) {
    townTraffic.speed = 0;
    townTraffic.rafActive = false;
    townTraffic.act = null;
    if (car) { car.classList.remove('driving', 'slow-driving'); car.classList.add('braking'); car.dataset.mood = 'happy'; later(() => { if (car) car.classList.remove('braking'); }, 620); }
    if (stage) stage.dataset.moving = 'stop';
    ctTrafficApply();
    if (typeof done === 'function') later(done, 100);
    return;
  }
  townTraffic.act = { kind: 'brake', targetSpeed: 0, maxDist: 0, moved: 0, done };
  townTraffic.lastTs = 0;
  townTraffic.rafActive = true;
  if (car) { car.classList.remove('slow-driving'); car.classList.add('driving', 'braking'); car.dataset.mood = 'happy'; }
  if (stage) stage.dataset.moving = 'brake';
  sfx.ctBrake();
  townTraffic.raf = requestAnimationFrame(ctTrafficFrame);
}
function ctTrafficStopNow() {
  if (townTraffic.raf) { cancelAnimationFrame(townTraffic.raf); townTraffic.raf = 0; }
  townTraffic.rafActive = false;
  townTraffic.act = null;
  townTraffic.speed = 0;
  townTraffic.lastTs = 0;
  const car = $('townTrafficCar'), stage = $('townTrafficStage');
  if (car) {
    car.classList.remove('driving', 'slow-driving');
    car.classList.add('braking');
    car.dataset.mood = 'happy';
    later(() => { if (car) car.classList.remove('braking'); }, 620);
  }
  if (stage) stage.dataset.moving = 'stop';
  ctTrafficApply();
}
function ctTrafficBtn(action) { return $(action === 'stop' ? 'townTrafficStop' : action === 'go' ? 'townTrafficGo' : 'townTrafficSlow'); }
function ctTrafficActionLabel(action) { return action === 'stop' ? '멈춰요' : action === 'go' ? '출발!' : '천천히'; }
function renderTownTrafficStatic() {
  const bd = $('townTrafficBackdrop');
  if (bd && !bd.innerHTML.trim()) bd.innerHTML = ctTrafficBackdropSVG('red');
  const carArt = $('townTrafficCarArt');
  if (carArt && !carArt.innerHTML.trim()) carArt.innerHTML = ctTrafficCarSVG();
  const friend = $('townTrafficFriend');
  if (friend && !friend.innerHTML.trim()) friend.innerHTML = artSVG('cat');
  const startArt = $('townTrafficStartArt');
  if (startArt) startArt.innerHTML = `<div class="ct-start-bg">${ctTrafficBackdropSVG('red')}</div><div class="ct-start-dog">${ctPoliceDogSVG()}</div><div class="ct-start-car ct-start-car-traffic">${ctTrafficCarSVG()}</div><div class="ct-start-town-label">교통경찰 강아지와 함께 안전 운전!</div>`;
}
function enterTownTraffic() {
  townTraffic.epoch += 1;
  townTraffic.phase = 'idle';
  townTraffic.idx = 0;
  townTraffic.step = 0;
  townTraffic.roundWrong = 0;
  townTraffic.totalWrong = 0;
  renderTownTrafficStatic();
  ctTrafficResetCar();
  const sv = $('townTrafficStartView'), gv = $('townTrafficGameView');
  if (sv) sv.hidden = false;
  if (gv) gv.hidden = true;
  const banner = $('townTrafficPrinciple'); if (banner) banner.hidden = true;
  const obst = $('townTrafficObstacle'); if (obst) obst.innerHTML = '';
  const kids = $('townTrafficKids'); if (kids) kids.innerHTML = '';
  ctSetText('townTrafficProgress', '상황 0 / 6');
  ctSetText('townTrafficBadge', '0 / 6');
  townBgmSync();
  say('townTrafficIntro');
}
function leaveTownTraffic() {
  townTraffic.epoch += 1;
  townTraffic.phase = 'idle';
  if (townTraffic.raf) { cancelAnimationFrame(townTraffic.raf); townTraffic.raf = 0; }
  townTraffic.rafActive = false;
  townTraffic.act = null;
  townTraffic.speed = 0;
  townTraffic.carX = 0;
  townTraffic.dist = 0;
  const car = $('townTrafficCar'), stage = $('townTrafficStage'), banner = $('townTrafficPrinciple');
  if (car) { car.classList.remove('driving', 'slow-driving', 'braking', 'arriving'); car.dataset.mood = 'smile'; car.style.transform = ''; }
  if (stage) { stage.dataset.moving = 'idle'; stage.classList.remove('friend-cross'); stage.style.removeProperty('--ct-road-shift'); }
  if (banner) { banner.hidden = true; banner.innerHTML = ''; }
  const stripes = $('townTrafficStripes'); if (stripes) stripes.style.backgroundPositionX = '0px';
  document.querySelectorAll('.ct-action-btn').forEach((b) => { b.classList.remove('correct', 'hint-glow', 'selected', 'ct-soft-tap'); b.disabled = false; b.setAttribute('aria-disabled', 'false'); });
}
function startTownTraffic() {
  if (routeNow !== 'town-traffic' || townTraffic.phase !== 'idle') return;
  townTraffic.epoch += 1;
  const epoch = townTraffic.epoch;
  townTraffic.phase = 'starting';
  townTraffic.idx = 0;
  townTraffic.step = 0;
  townTraffic.roundWrong = 0;
  townTraffic.totalWrong = 0;
  const base = TOWN_TRAFFIC_SCENARIOS.map((s) => s.id);
  if (townTraffic.playCount > 0) {
    const sh = shuffle(base);
    if (sh.join(',') === base.join(',')) sh.push(sh.shift());
    townTraffic.order = sh;
    townTraffic.friendIdx += 1;
  } else {
    townTraffic.order = base;
  }
  const sv = $('townTrafficStartView'), gv = $('townTrafficGameView');
  if (sv) sv.hidden = true;
  if (gv) gv.hidden = false;
  renderTownTrafficStatic();
  ctTrafficResetCar();
  const banner = $('townTrafficPrinciple'); if (banner) { banner.hidden = true; banner.innerHTML = ''; }
  ctSetText('townTrafficProgress', '상황 1 / 6');
  ctSetText('townTrafficBadge', '1 / 6');
  ctSetText('townTrafficKicker', '안전 운전 출발!');
  ctSetText('townTrafficPrompt', '안전 운전 출발!');
  ctSetText('townTrafficHint', '교통경찰 강아지가 신호를 잘 보라고 알려 주고 있어!');
  ctSetText('townTrafficSpeech', '신호를 잘 보고 출발해요!');
  sfx.ctStart(); sfx.ctEngine();
  townTraffic.currentClips = ['townTrafficStart'];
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
  townTraffic.step = 0;
  townTraffic.roundWrong = 0;
  townTraffic.phase = 'ask';
  ctTrafficResetCar();
  const stage = $('townTrafficStage'), bd = $('townTrafficBackdrop'), signal = $('townTrafficSignal'), banner = $('townTrafficPrinciple');
  if (stage) { stage.dataset.sc = sc.id; stage.dataset.moving = 'idle'; stage.classList.remove('friend-cross'); }
  if (bd) bd.innerHTML = ctTrafficBackdropSVG(sc.id);
  if (signal) signal.dataset.light = sc.light || 'off';
  if (banner) { banner.hidden = true; banner.innerHTML = ''; }
  const friend = $('townTrafficFriend');
  if (friend) {
    const pets = ['cat', 'rabbit', 'dog'];
    const pet = pets[(townTraffic.idx + townTraffic.playCount + townTraffic.friendIdx) % pets.length];
    friend.innerHTML = artSVG(pet);
    friend.dataset.pet = pet;
    friend.style.visibility = '';
  }
  if (stage) {
    stage.classList.remove('friend-gone', 'kids-clear', 'friend-cross');
    stage.style.setProperty('--ct-friend-exit', Math.round(-((stage.clientWidth || 600) + 120)) + 'px');
  }
  const kids = $('townTrafficKids');
  if (kids) kids.innerHTML = sc.id === 'schoolzone' ? `<span class="ct-school-kid">${charSVG('pinky')}</span><span class="ct-school-kid">${charSVG('dino')}</span>` : '';
  const obst = $('townTrafficObstacle');
  if (obst) obst.innerHTML = sc.id === 'obstacle' ? ctOtherCarSVG() : '';
  document.querySelectorAll('.ct-action-btn').forEach((b) => { b.classList.remove('selected', 'correct', 'hint-glow', 'ct-soft-tap'); b.disabled = false; b.setAttribute('aria-disabled', 'false'); });
  const car = $('townTrafficCar'); if (car) car.dataset.mood = 'smile';
  ctSetText('townTrafficKicker', sc.short + ' · 어떻게 해야 할까?');
  ctSetText('townTrafficPrompt', sc.prompt);
  ctSetText('townTrafficHint', '차가 도로를 달리고 있어! 아래에서 알맞은 버튼을 한 번 눌러 보자!');
  ctSetText('townTrafficSpeech', sc.bubble || sc.short);
  ctSetText('townTrafficProgress', `상황 ${townTraffic.idx + 1} / ${townTraffic.order.length}`);
  ctSetText('townTrafficBadge', `${townTraffic.idx + 1} / ${townTraffic.order.length}`);
  const icon = $('townTrafficPromptIcon'); if (icon) icon.innerHTML = ctTrafficPromptIconSVG(sc.id);
  sfx.ctLight();
  townTraffic.currentClips = ['townTrafficPrompt:' + sc.id];
  say('townTrafficPrompt:' + sc.id);
  /* v7: 각 상황은 차가 도로 위를 달리는 상태로 시작합니다 */
  ctTrafficBeginCruise();
}
function ctTrafficShowPrinciple(speakPraise) {
  if (routeNow !== 'town-traffic') return;
  const sc = townTraffic.sc;
  if (!sc) return;
  const epoch = townTraffic.epoch;
  townTraffic.phase = 'principle';
  townTraffic.speed = 0;
  townTraffic.rafActive = false;
  townTraffic.act = null;
  if (townTraffic.raf) { cancelAnimationFrame(townTraffic.raf); townTraffic.raf = 0; }
  const car = $('townTrafficCar'), stage = $('townTrafficStage'), banner = $('townTrafficPrinciple');
  if (car) { car.classList.remove('driving', 'slow-driving', 'braking'); car.dataset.mood = 'happy'; }
  if (stage) stage.dataset.moving = 'idle';
  ctTrafficApply();
  if (banner) { banner.hidden = false; banner.innerHTML = `<span class="ct-principle-tag">교통안전 약속</span><b>${escapeHTML(sc.principle)}</b>`; }
  ctSetText('townTrafficKicker', '교통안전 약속');
  ctSetText('townTrafficPrompt', sc.principle);
  ctSetText('townTrafficHint', sc.praise);
  ctSetText('townTrafficSpeech', sc.principle);
  const clips = [];
  if (speakPraise !== false) clips.push('townTrafficPraise:' + sc.id);
  clips.push('townTrafficPrinciple:' + sc.id);
  townTraffic.currentClips = clips;
  sfx.correct(); sfx.star();
  ctBurst($('townTrafficBurst'), 7);
  say(clips.length === 1 ? clips[0] : clips);
  const wait = Math.max(2100, ctSeqMs(clips, 900) + 650);
  later(() => {
    if (epoch !== townTraffic.epoch || routeNow !== 'town-traffic' || townTraffic.phase !== 'principle') return;
    if (townTraffic.idx + 1 < townTraffic.order.length) {
      townTraffic.idx += 1;
      beginTrafficScenario();
    } else {
      completeTownTraffic();
    }
  }, wait);
}
function ctTrafficSuccess(action) {
  if (routeNow !== 'town-traffic' || !townTraffic.sc) return;
  const sc = townTraffic.sc;
  const epoch = townTraffic.epoch;
  townTraffic.phase = 'acting';
  const btn = ctTrafficBtn(action);
  if (btn) btn.classList.add('correct');
  document.querySelectorAll('.ct-action-btn').forEach((b) => { b.disabled = true; b.setAttribute('aria-disabled', 'true'); b.classList.remove('hint-glow'); });
  sfx.ctLight(); sfx.correct();
  const stage = $('townTrafficStage');
  if (sc.id === 'crosswalk' && townTraffic.step === 0) {
    /* v7: 달리던 차가 앞으로 가며 멈추고 → 동물 친구가 횡단보도를 완전히 건너가 화면 밖으로 사라진 뒤 → 출발 */
    ctSetText('townTrafficKicker', '잘했어! 기다려요!');
    ctSetText('townTrafficPrompt', sc.praise);
    ctSetText('townTrafficHint', '동물 친구가 안전하게 길을 다 건널 때까지 기다려요!');
    ctSetText('townTrafficSpeech', '친구가 다 건널 때까지 기다려요!');
    townTraffic.currentClips = ['townTrafficPraise:' + sc.id];
    say('townTrafficPraise:' + sc.id);
    ctTrafficBrake(() => {
      if (epoch !== townTraffic.epoch || routeNow !== 'town-traffic' || townTraffic.phase !== 'acting') return;
      if (stage) {
        stage.style.setProperty('--ct-friend-exit', Math.round(-((stage.clientWidth || 600) + 120)) + 'px');
        stage.classList.remove('friend-cross', 'friend-gone'); void stage.offsetWidth;
        stage.classList.add('friend-cross');
      }
      later(() => { sfx.ctStep(); }, 420);
      later(() => { sfx.ctStep(); }, 900);
      later(() => { sfx.ctStep(); }, 1380);
      const wait = 1900 + 160;   /* ctFriendCross 1.9s 가 끝난 뒤에만 출발할 수 있어요 */
      later(() => {
        if (epoch !== townTraffic.epoch || routeNow !== 'town-traffic' || townTraffic.phase !== 'acting') return;
        if (stage) { stage.classList.remove('friend-cross'); stage.classList.add('friend-gone'); }
        const fr = $('townTrafficFriend');
        if (fr) fr.style.visibility = 'hidden';
        townTraffic.step = 1;
        townTraffic.phase = 'ask';
        townTraffic.roundWrong = 0;
        document.querySelectorAll('.ct-action-btn').forEach((b) => { b.disabled = false; b.setAttribute('aria-disabled', 'false'); b.classList.remove('correct', 'hint-glow'); });
        ctSetText('townTrafficKicker', sc.short + ' · 이제 출발해 볼까?');
        ctSetText('townTrafficPrompt', sc.goNow);
        ctSetText('townTrafficHint', '동물 친구가 다 건넜어! 출발! 버튼을 눌러 보자!');
        ctSetText('townTrafficSpeech', sc.bubbleGo || '이제 출발해도 좋아!');
        townTraffic.currentClips = ['townTrafficGoNow:crosswalk'];
        say('townTrafficGoNow:crosswalk');
        ctTrafficBeginCruise();
      }, wait);
    });
    return;
  }
  if (action === 'stop') {
    ctSetText('townTrafficKicker', '잘했어! 멈췄어요!');
    ctSetText('townTrafficPrompt', sc.praise);
    ctSetText('townTrafficHint', '달리던 자동차가 앞으로 가며 안전하게 멈췄어!');
    ctSetText('townTrafficSpeech', '끼익! 안전하게 멈췄어요!');
    ctTrafficBrake(() => {
      if (epoch !== townTraffic.epoch || routeNow !== 'town-traffic' || townTraffic.phase !== 'acting') return;
      later(() => {
        if (epoch !== townTraffic.epoch || routeNow !== 'town-traffic' || townTraffic.phase !== 'acting') return;
        ctTrafficShowPrinciple(sc.id === 'crosswalk' ? false : true);
      }, 700);
    });
  } else if (action === 'go') {
    sfx.ctEngine(); sfx.ctDrive();
    ctSetText('townTrafficKicker', '잘했어! 출발!');
    ctSetText('townTrafficPrompt', sc.praise);
    ctSetText('townTrafficHint', '자동차가 안전하게 도로를 달리고 있어!');
    ctSetText('townTrafficSpeech', '씽씽! 안전하게 출발!');
    ctTrafficBeginMotion('go', 0, () => {
      if (epoch !== townTraffic.epoch || routeNow !== 'town-traffic') return;
      ctTrafficShowPrinciple(sc.id === 'crosswalk' ? false : true);
    });
  } else {
    sfx.ctDriveSlow();
    const { maxX } = ctTrafficStageSize();
    let dist = Math.max(60, maxX * 0.34);
    if (sc.id === 'schoolzone') dist = Math.max(70, maxX * 0.36);
    if (sc.id === 'yellow') dist = Math.max(45, maxX * 0.2);
    if (sc.id === 'obstacle') dist = 26;
    const startSlow = () => {
      if (epoch !== townTraffic.epoch || routeNow !== 'town-traffic' || townTraffic.phase !== 'acting') return;
      ctSetText('townTrafficKicker', '잘했어! 천천히!');
      ctSetText('townTrafficPrompt', sc.praise);
      ctSetText('townTrafficHint', sc.id === 'schoolzone' ? '어린이 보호구역을 천천히 지나가고 있어!' : sc.id === 'obstacle' ? '앞 차를 피해 천천히 멈췄어!' : '천천히 안전하게 움직이고 있어!');
      ctSetText('townTrafficSpeech', '천천히 조심조심!');
      ctTrafficBeginMotion('slow', dist, () => {
        if (epoch !== townTraffic.epoch || routeNow !== 'town-traffic') return;
        ctTrafficShowPrinciple(true);
      });
    };
    if (sc.id === 'schoolzone') {
      /* v7: 앞에 있는 돼지·공룡이 길 옆으로 비켜나 화면 밖으로 완전히 사라진 뒤에 차가 천천히 지나갑니다 */
      ctSetText('townTrafficKicker', '잘했어! 천천히!');
      ctSetText('townTrafficPrompt', sc.praise);
      ctSetText('townTrafficHint', '친구들이 길을 비켜 줄 때까지 잠깐 기다려요!');
      ctSetText('townTrafficSpeech', '친구들, 먼저 길을 비켜 줘!');
      ctTrafficBrake(() => {
        if (epoch !== townTraffic.epoch || routeNow !== 'town-traffic' || townTraffic.phase !== 'acting') return;
        if (stage) { stage.classList.remove('kids-clear'); void stage.offsetWidth; stage.classList.add('kids-clear'); }
        later(startSlow, 980);
      });
    } else {
      startSlow();
    }
  }
}
function ctTrafficWrong(action) {
  if (routeNow !== 'town-traffic' || !townTraffic.sc) return;
  const sc = townTraffic.sc;
  townTraffic.roundWrong += 1;
  townTraffic.totalWrong += 1;
  sfx.try();
  const btn = ctTrafficBtn(action);
  if (btn) { btn.classList.remove('ct-soft-tap'); void btn.offsetWidth; btn.classList.add('ct-soft-tap'); }
  const car = $('townTrafficCar');
  ctSetMood(car, 'surprised', 800);
  let retryText = sc.retry;
  let clips = ['townTrafficRetry:' + sc.id];
  if (sc.id === 'crosswalk' && townTraffic.step === 1) { retryText = sc.goNow; clips = ['townTrafficGoNow:crosswalk']; }
  ctSetText('townTrafficKicker', '괜찮아, 다시 해 보자!');
  ctSetText('townTrafficPrompt', retryText);
  ctSetText('townTrafficHint', '자동차는 계속 달리고 있어! 알맞은 버튼을 다시 눌러 보자!');
  ctSetText('townTrafficSpeech', sc.bubble || '괜찮아! 다시 해 보자!');
  bumpEl($('townTrafficHint'));
  townTraffic.currentClips = clips;
  if (townTraffic.roundWrong >= 2) {
    const expected = sc.id === 'crosswalk' ? (townTraffic.step === 1 ? 'go' : 'stop') : sc.correct;
    const hintBtn = ctTrafficBtn(expected);
    if (hintBtn) hintBtn.classList.add('hint-glow');
    ctSetText('townTrafficHint', `힌트! 반짝이는 '${ctTrafficActionLabel(expected)}' 버튼을 눌러 볼까?`);
  }
  say(clips.length === 1 ? clips[0] : clips);
}
function onTownTrafficAction(action) {
  if (routeNow !== 'town-traffic' || townTraffic.phase !== 'ask' || !townTraffic.sc) return;
  const sc = townTraffic.sc;
  let ok;
  if (sc.id === 'crosswalk') {
    const expected = townTraffic.step === 0 ? 'stop' : 'go';
    ok = action === expected;
  } else {
    ok = sc.accept.indexOf(action) >= 0;
  }
  if (ok) ctTrafficSuccess(action); else ctTrafficWrong(action);
}
function completeTownTraffic() {
  if (townTraffic.phase === 'done') return;
  townTraffic.phase = 'done';
  townTraffic.playCount += 1;
  const epoch = townTraffic.epoch;
  ctTrafficResetCar();
  sfx.win(); sfx.star(); sfx.ctApplause();
  say('townTrafficDone');
  const g = grantReward('carTownPuppy');
  ctBumpStat('traffic');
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
function townTrafficRepeat() {
  if (routeNow !== 'town-traffic') return;
  if (townTraffic.phase === 'idle') { say('townTrafficIntro'); return; }
  ctBumpSpeech('townTrafficSpeech');
  const clips = townTraffic.currentClips || [];
  if (!clips.length || !soundOn) return;
  say(clips.length === 1 ? clips[0] : clips);
}

/* ============================================================
   3. 꼬마 환경미화원 — 드래그/탭 분리배출 · 청소차 수거
   ============================================================ */
const TOWN_CLEANER_HINT_TEXT = {
  paper: '이건 종이로 만든 거야! 종이 수거함에 넣어 보자!',
  plastic: '이건 플라스틱으로 만든 거야! 플라스틱 수거함에 넣어 보자!',
  can: '이건 캔으로 만든 거야! 캔 수거함에 넣어 보자!'
};
const townCleaner = {
  epoch: 0, stageIdx: 0, rounds: [], idx: 0, item: null, phase: 'idle', items: [], itemEls: {},
  selectedUid: null, wrongTotal: 0, collected: { paper: [], plastic: [], can: [] },
  playCount: 0, currentClips: []
};
function renderTownCleanerStages() {
  const wrap = $('townCleanerStages');
  if (!wrap) return;
  wrap.innerHTML = TOWN_CLEANER_STAGES.map((s, i) => `<button type="button" class="ct-stage-btn ct-stage-${s.id}${i === townCleaner.stageIdx ? ' selected' : ''}" data-cstage="${i}" aria-pressed="${i === townCleaner.stageIdx ? 'true' : 'false'}"><b>${escapeHTML(s.name)}</b><small>${escapeHTML(s.sub)}</small></button>`).join('');
}
/* v7: 상단 바의 '다음 단계' 버튼 — 마지막 4단계에서는 숨김 */
function updateTownCleanerNextStageBtn() {
  const btn = $('townCleanerNextStage');
  if (!btn) return;
  const hasNext = townCleaner.stageIdx < TOWN_CLEANER_STAGES.length - 1;
  btn.hidden = !(hasNext && routeNow === 'town-cleaner');
  if (hasNext) {
    const num = townCleaner.stageIdx + 2;
    const nextStage = TOWN_CLEANER_STAGES[townCleaner.stageIdx + 1];
    btn.textContent = `다음 단계 ${num}단계 ▶`;
    btn.setAttribute('aria-label', `${num}단계 ${nextStage.sub}로 가기`);
  }
}
function townCleanerGoNextStage() {
  if (routeNow !== 'town-cleaner') return;
  if (townCleaner.stageIdx >= TOWN_CLEANER_STAGES.length - 1) return;
  sfx.tap();
  townCleaner.stageIdx += 1;
  townCleaner.phase = 'idle';
  hideReward();
  renderTownCleanerStages();
  updateTownCleanerNextStageBtn();
  startTownCleaner();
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
function ctCleanerResetVisuals() {
  document.body.classList.remove('ct-dragging-body');
  const stage = $('townCleanerStage');
  if (stage) stage.classList.remove('collecting', 'cleaning', 'clean', 'cheer');
  const banner = $('townCleanerBanner'); if (banner) banner.hidden = true;
  const truck = $('townCleanerTruck');
  if (truck) { truck.classList.remove('driving', 'collecting', 'arrived'); truck.dataset.mood = 'smile'; truck.style.transform = ''; }
  const tload = $('townCleanerTruckLoad'); if (tload) tload.innerHTML = '';
  const ground = $('townCleanerGround'); if (ground) ground.innerHTML = '';
  document.querySelectorAll('.ct-bin').forEach((b) => {
    b.classList.remove('correct', 'hint-glow', 'ct-soft-tap', 'wrong', 'emptying', 'emptied', 'full');
    b.disabled = false;
    b.setAttribute('aria-disabled', 'false');
    const stack = b.querySelector('.ct-bin-stack'); if (stack) stack.innerHTML = '';
    const cnt = b.querySelector('.ct-bin-count'); if (cnt) { cnt.hidden = true; cnt.textContent = '0'; }
  });
  townCleaner.selectedUid = null;
  townCleaner.itemEls = {};
}
function enterTownCleaner() {
  townCleaner.epoch += 1;
  townCleaner.phase = 'idle';
  townCleaner.rounds = [];
  townCleaner.idx = 0;
  townCleaner.selectedUid = null;
  townCleaner.wrongTotal = 0;
  renderTownCleanerStatic();
  renderTownCleanerStages();
  ctCleanerResetVisuals();
  const sv = $('townCleanerStartView'), gv = $('townCleanerGameView');
  if (sv) sv.hidden = false;
  if (gv) gv.hidden = true;
  ctSetText('townCleanerProgress', '수거 0 / 3');
  ctSetText('townCleanerBadge', '0 / 3');
  updateTownCleanerNextStageBtn();
  townBgmSync();
  say('townCleanerIntro');
}
function leaveTownCleaner() {
  townCleaner.epoch += 1;
  townCleaner.phase = 'idle';
  townCleaner.selectedUid = null;
  townCleaner.itemEls = {};
  const nextBtn = $('townCleanerNextStage'); if (nextBtn) nextBtn.hidden = true;
  ctCleanerResetVisuals();
  const truck = $('townCleanerTruck');
  if (truck) { truck.classList.remove('driving', 'collecting'); truck.dataset.mood = 'smile'; }
  const stage = $('townCleanerStage');
  if (stage) stage.classList.remove('collecting', 'cleaning', 'clean', 'cheer');
}
function startTownCleaner() {
  if (routeNow !== 'town-cleaner' || townCleaner.phase !== 'idle') return;
  townCleaner.epoch += 1;
  const epoch = townCleaner.epoch;
  townCleaner.phase = 'starting';
  const stageDef = TOWN_CLEANER_STAGES[townCleaner.stageIdx] || TOWN_CLEANER_STAGES[0];
  townCleaner.rounds = shuffle(stageDef.items.slice());
  townCleaner.idx = 0;
  townCleaner.wrongTotal = 0;
  townCleaner.selectedUid = null;
  townCleaner.collected = { paper: [], plastic: [], can: [] };
  const sv = $('townCleanerStartView'), gv = $('townCleanerGameView');
  if (sv) sv.hidden = true;
  if (gv) gv.hidden = false;
  renderTownCleanerStatic();
  renderTownCleanerStages();
  ctCleanerResetVisuals();
  ctSetText('townCleanerProgress', `수거 0 / ${townCleaner.rounds.length}`);
  ctSetText('townCleanerBadge', `0 / ${townCleaner.rounds.length}`);
  ctSetText('townCleanerKicker', stageDef.name);
  ctSetText('townCleanerPrompt', stageDef.goal);
  ctSetText('townCleanerHint', stageDef.tipText);
  ctSetText('townCleanerSpeech', '청소차 출동!');
  ctSetText('townCleanerRuleText', '분리배출 약속: ' + stageDef.tipText);
  const icon = $('townCleanerPromptIcon'); if (icon) icon.innerHTML = ctBinIconSVG(stageDef.id === 'mixed' ? 'paper' : stageDef.id);
  updateTownCleanerNextStageBtn();
  sfx.ctStart(); sfx.ctEngine();
  townCleaner.currentClips = ['townCleanerStart'];
  say('townCleanerStart');
  later(() => {
    if (epoch !== townCleaner.epoch || routeNow !== 'town-cleaner') return;
    beginTownCleanerStage();
  }, ctClipMs('townCleanerStart', 900));
}
function beginTownCleanerStage() {
  if (routeNow !== 'town-cleaner') return;
  const stageDef = TOWN_CLEANER_STAGES[townCleaner.stageIdx] || TOWN_CLEANER_STAGES[0];
  townCleaner.phase = 'ask';
  townCleaner.idx = 0;
  townCleaner.selectedUid = null;
  townCleaner.items = townCleaner.rounds.map((id, i) => ({ uid: 'c' + i + '_' + id, itemId: id, sorted: false, wrong: 0 }));
  townCleaner.itemEls = {};
  const ground = $('townCleanerGround');
  if (ground) {
    ground.innerHTML = '';
    const n = townCleaner.items.length;
    const cols = n <= 3 ? n : (n <= 6 ? 4 : 4);
    ground.style.setProperty('--tray-cols', String(Math.max(1, Math.min(5, cols))));
    townCleaner.items.forEach((it) => {
      const item = TOWN_CLEANER_ITEMS[it.itemId];
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'ct-tray-item ct-trash-item';
      el.dataset.uid = it.uid;
      el.dataset.item = it.itemId;
      el.dataset.bin = item.bin;
      el.setAttribute('aria-label', item.name);
      el.innerHTML = `<span class="ct-tray-art">${ctItemArt(item.id)}</span><span class="ct-trash-name">${escapeHTML(item.name)}</span>`;
      ctBindDragItem(el, {
        canStart: () => townCleaner.phase === 'ask',
        onTap: () => ctCleanerTapItem(it.uid, el),
        onDragStart: () => ctCleanerDragStart(it.uid, el),
        onDrop: (cx, cy) => ctCleanerDropItem(it.uid, el, cx, cy),
        onCancel: () => { el.style.setProperty('--tx', '0px'); el.style.setProperty('--ty', '0px'); el.style.setProperty('--ds', '1'); }
      });
      townCleaner.itemEls[it.uid] = el;
      ground.appendChild(el);
    });
  }
  document.querySelectorAll('.ct-bin').forEach((b) => { b.classList.remove('correct', 'hint-glow', 'ct-soft-tap', 'wrong', 'emptying', 'emptied', 'full'); b.disabled = false; b.setAttribute('aria-disabled', 'false'); const stack = b.querySelector('.ct-bin-stack'); if (stack) stack.innerHTML = ''; const cnt = b.querySelector('.ct-bin-count'); if (cnt) { cnt.hidden = true; cnt.textContent = '0'; } });
  const tload = $('townCleanerTruckLoad'); if (tload) tload.innerHTML = '';
  const stage = $('townCleanerStage');
  if (stage) stage.classList.remove('collecting', 'cleaning', 'clean', 'cheer');
  const banner = $('townCleanerBanner'); if (banner) banner.hidden = true;
  ctSetText('townCleanerKicker', stageDef.name + ' · ' + stageDef.binLabel);
  ctSetText('townCleanerPrompt', stageDef.goal);
  ctSetText('townCleanerHint', '물건을 끌어다 알맞은 수거함에 넣거나, 물건을 누르고 수거함을 눌러 보자!');
  ctSetText('townCleanerRuleText', '분리배출 약속: ' + stageDef.tipText);
  const icon = $('townCleanerPromptIcon'); if (icon) icon.innerHTML = ctBinIconSVG(stageDef.id === 'mixed' ? 'paper' : stageDef.id);
  ctSetText('townCleanerSpeech', stageDef.bubble);
  ctSetText('townCleanerProgress', `수거 0 / ${townCleaner.rounds.length}`);
  ctSetText('townCleanerBadge', `0 / ${townCleaner.rounds.length}`);
  const clips = ['townCleanerStage:' + (townCleaner.stageIdx + 1), stageDef.tipClip];
  townCleaner.currentClips = clips;
  say(clips);
}
function ctCleanerSetItemBanner(item) {
  ctSetText('townCleanerKicker', item.name + ' · 어느 수거함에 넣을까?');
  ctSetText('townCleanerPrompt', item.prompt);
  const icon = $('townCleanerPromptIcon'); if (icon) icon.innerHTML = ctItemArt(item.id);
  townCleaner.currentClips = ['townCleanerPrompt:' + item.id];
}
function ctCleanerTapItem(uid, el) {
  if (routeNow !== 'town-cleaner' || townCleaner.phase !== 'ask') return;
  const it = townCleaner.items.find((x) => x.uid === uid);
  if (!it || it.sorted) return;
  const item = TOWN_CLEANER_ITEMS[it.itemId];
  Object.values(townCleaner.itemEls).forEach((e) => e.classList.remove('selected'));
  townCleaner.selectedUid = uid;
  if (el) el.classList.add('selected');
  sfx.tap();
  ctCleanerSetItemBanner(item);
  ctSetText('townCleanerHint', '손가락으로 끌어다 수거함에 넣거나, 알맞은 수거함을 콕 눌러 보자!');
  ctSetText('townCleanerSpeech', `${item.name}${krTopicParticle(item.name)} 어디에 넣을까?`);
  say('townCleanerPrompt:' + item.id);
}
function ctCleanerDragStart(uid, el) {
  if (townCleaner.phase !== 'ask') return;
  const it = townCleaner.items.find((x) => x.uid === uid);
  if (!it) return;
  const item = TOWN_CLEANER_ITEMS[it.itemId];
  Object.values(townCleaner.itemEls).forEach((e) => e.classList.remove('selected'));
  townCleaner.selectedUid = null;
  el.classList.add('ct-dragging');
  sfx.tap();
  ctCleanerSetItemBanner(item);
  ctSetText('townCleanerHint', '알맞은 수거함 위에 놓아 보자!');
  ctSetText('townCleanerSpeech', `${item.name}${krTopicParticle(item.name)} 어디로 갈까?`);
}
function ctCleanerFindBinAt(cx, cy) {
  let hit = null;
  document.querySelectorAll('#townCleanerBins .ct-bin').forEach((b) => {
    if (hit) return;
    const r = b.getBoundingClientRect();
    if (cx >= r.left - 6 && cx <= r.right + 6 && cy >= r.top - 6 && cy <= r.bottom + 6) hit = b;
  });
  return hit;
}
function ctCleanerDropItem(uid, el, cx, cy) {
  el.classList.remove('ct-dragging');
  const reset = () => {
    el.style.transition = 'transform .25s ease';
    el.style.setProperty('--tx', '0px'); el.style.setProperty('--ty', '0px'); el.style.setProperty('--ds', '1');
    later(() => { el.style.transition = ''; }, 280);
  };
  if (townCleaner.phase !== 'ask') { reset(); return; }
  const hitBin = ctCleanerFindBinAt(cx, cy);
  if (!hitBin) { reset(); ctSetText('townCleanerHint', '수거함 위에 놓아 보자!'); return; }
  ctCleanerAttemptDrop(uid, hitBin.dataset.bin, hitBin, el, reset);
}
function ctCleanerBinTap(material, binEl) {
  if (routeNow !== 'town-cleaner' || townCleaner.phase !== 'ask') return;
  if (!townCleaner.selectedUid) {
    sfx.try();
    ctSetText('townCleanerHint', '먼저 쓰레기를 콕 눌러 골라 보자!');
    ctSetText('townCleanerSpeech', '쓰레기를 먼저 골라 보자!');
    bumpEl(binEl);
    townCleaner.currentClips = ['townCleanerPickFirst'];
    if (soundOn) say('townCleanerPickFirst');
    return;
  }
  const it = townCleaner.items.find((x) => x.uid === townCleaner.selectedUid);
  if (!it || it.sorted) return;
  const el = townCleaner.itemEls[it.uid];
  ctCleanerAttemptDrop(it.uid, material, binEl, el, () => {});
}
function ctCleanerAttemptDrop(uid, material, binEl, el, reset) {
  if (routeNow !== 'town-cleaner' || townCleaner.phase !== 'ask') { if (reset) reset(); return; }
  const it = townCleaner.items.find((x) => x.uid === uid);
  if (!it || it.sorted) { if (reset) reset(); return; }
  const item = TOWN_CLEANER_ITEMS[it.itemId];
  if (material === item.bin) {
    townCleaner.phase = 'ok';
    it.sorted = true;
    townCleaner.idx += 1;
    townCleaner.selectedUid = null;
    Object.values(townCleaner.itemEls).forEach((e) => e.classList.remove('selected'));
    document.querySelectorAll('.ct-bin').forEach((b) => { b.disabled = true; b.setAttribute('aria-disabled', 'true'); b.classList.remove('hint-glow', 'wrong'); });
    if (binEl) { binEl.classList.remove('hint-glow', 'wrong'); binEl.classList.add('correct'); }
    const epoch = townCleaner.epoch;
    townCleaner.collected[item.bin].push(item.id);
    const stack = binEl ? binEl.querySelector('.ct-bin-stack') : null;
    if (stack) { const mini = document.createElement('i'); mini.innerHTML = ctItemArt(item.id); stack.appendChild(mini); }
    const cnt = binEl ? binEl.querySelector('.ct-bin-count') : null;
    if (cnt) { cnt.hidden = false; cnt.textContent = String(townCleaner.collected[item.bin].length); }
    const binIcon = binEl ? binEl.querySelector('.ct-bin-icon') : null;
    sfx.ctCollect(); sfx.correct(); sfx.ctSparkle();
    if (el) {
      ctFlyClone(el, binIcon || binEl, $('townCleanerFly'), ctItemArt(item.id));
      el.classList.add('ct-used');
      el.disabled = true;
      delete townCleaner.itemEls[uid];
      later(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 70);
    }
    const truck = $('townCleanerTruck'), stage = $('townCleanerStage');
    if (truck) { truck.classList.remove('driving'); void truck.offsetWidth; truck.classList.add('driving'); ctSetMood(truck, 'happy', 800); }
    if (stage) { stage.classList.add('cheer'); later(() => { if (stage && townCleaner.phase !== 'collecting') stage.classList.remove('cheer'); }, 900); }
    ctSetText('townCleanerProgress', `수거 ${townCleaner.idx} / ${townCleaner.rounds.length}`);
    ctSetText('townCleanerBadge', `${townCleaner.idx} / ${townCleaner.rounds.length}`);
    ctSetText('townCleanerKicker', `정답! ${item.name} → ${TOWN_BIN_COLOR[item.bin]} ${item.binName} 수거함`);
    ctSetText('townCleanerPrompt', `정답! ${item.binName}${krTopicParticle(item.binName)} ${item.binName} 수거함에 넣어요!`);
    ctSetText('townCleanerHint', item.tipText);
    ctSetText('townCleanerSpeech', `${TOWN_BIN_COLOR[item.bin]} ${item.binName} 통에 쏙!`);
    ctSetText('townCleanerRuleText', '분리배출 약속: ' + item.tipText);
    ctBurst($('townCleanerBurst'), 6);
    townCleaner.currentClips = ['townCleanerPraise:' + item.bin];
    say('townCleanerPraise:' + item.bin);
    const wait = Math.max(1500, ctClipMs('townCleanerPraise:' + item.bin, 1000) + 380);
    later(() => {
      if (epoch !== townCleaner.epoch || routeNow !== 'town-cleaner') return;
      const tr = $('townCleanerTruck'); if (tr) tr.classList.remove('driving');
      const st = $('townCleanerStage'); if (st) st.classList.remove('cheer');
      if (binEl) binEl.classList.remove('correct');
      if (townCleaner.idx >= townCleaner.rounds.length) completeTownCleanerSequence();
      else ctCleanerContinue();
    }, wait);
  } else {
    if (reset) reset();
    it.wrong = (it.wrong || 0) + 1;
    townCleaner.wrongTotal += 1;
    sfx.try();
    if (binEl) {
      binEl.classList.remove('ct-soft-tap', 'wrong');
      void binEl.offsetWidth;
      binEl.classList.add('ct-soft-tap', 'wrong');
      later(() => { if (binEl) binEl.classList.remove('wrong'); }, 420);
    }
    const truck = $('townCleanerTruck'); ctSetMood(truck, 'surprised', 800);
    const stage = $('townCleanerStage'); if (stage) stage.classList.remove('cheer');
    bumpEl($('townCleanerHint'));
    if (it.wrong < 2) {
      ctSetText('townCleanerKicker', '괜찮아, 다시 생각해 볼까?');
      ctSetText('townCleanerPrompt', '어? 다른 수거함인가 봐. 다시 한번 생각해 볼까?');
      ctSetText('townCleanerHint', '무슨 재질로 만들었는지 그림을 잘 살펴보자!');
      ctSetText('townCleanerSpeech', '다시 한번 생각해 보자!');
      townCleaner.currentClips = ['townCleanerTryAgain'];
      say('townCleanerTryAgain');
    } else {
      const hintClip = 'townCleanerHint:' + item.bin;
      const hintText = TOWN_CLEANER_HINT_TEXT[item.bin];
      ctSetText('townCleanerKicker', '힌트를 줄게!');
      ctSetText('townCleanerPrompt', hintText);
      ctSetText('townCleanerHint', item.tipText);
      ctSetText('townCleanerSpeech', `${TOWN_BIN_COLOR[item.bin]} ${item.binName} 통을 찾아보자!`);
      ctSetText('townCleanerRuleText', '분리배출 약속: ' + item.tipText);
      document.querySelectorAll('.ct-bin').forEach((b) => { b.classList.remove('hint-glow'); if (b.dataset.bin === item.bin) b.classList.add('hint-glow'); });
      townCleaner.currentClips = [hintClip];
      say(hintClip);
    }
  }
}
function ctCleanerContinue() {
  if (routeNow !== 'town-cleaner') return;
  const stageDef = TOWN_CLEANER_STAGES[townCleaner.stageIdx] || TOWN_CLEANER_STAGES[0];
  townCleaner.phase = 'ask';
  townCleaner.selectedUid = null;
  document.querySelectorAll('.ct-bin').forEach((b) => { b.classList.remove('correct', 'hint-glow', 'wrong'); b.disabled = false; b.setAttribute('aria-disabled', 'false'); });
  const icon = $('townCleanerPromptIcon'); if (icon) icon.innerHTML = ctBinIconSVG(stageDef.id === 'mixed' ? 'paper' : stageDef.id);
  ctSetText('townCleanerKicker', stageDef.name + ' · 남은 쓰레기');
  ctSetText('townCleanerPrompt', stageDef.goal);
  ctSetText('townCleanerHint', '남은 쓰레기를 끌어다 알맞은 수거함에 넣어 보자!');
  ctSetText('townCleanerSpeech', stageDef.bubble);
  ctSetText('townCleanerRuleText', '분리배출 약속: ' + stageDef.tipText);
  townCleaner.currentClips = ['townCleanerNext', stageDef.tipClip];
  if (soundOn) say('townCleanerNext');
}
function completeTownCleanerSequence() {
  if (routeNow !== 'town-cleaner') return;
  if (townCleaner.phase === 'collecting' || townCleaner.phase === 'done') return;
  townCleaner.phase = 'collecting';
  const epoch = townCleaner.epoch;
  const stage = $('townCleanerStage'), truck = $('townCleanerTruck'), banner = $('townCleanerBanner'), load = $('townCleanerTruckLoad');
  townCleaner.selectedUid = null;
  document.querySelectorAll('.ct-bin').forEach((b) => { b.classList.remove('correct', 'hint-glow'); if ((townCleaner.collected[b.dataset.bin] || []).length) b.classList.add('full'); b.disabled = true; b.setAttribute('aria-disabled', 'true'); });
  if (stage) { stage.classList.remove('cheer'); stage.classList.add('collecting'); }
  if (banner) banner.hidden = true;
  const total = townCleaner.rounds.length;
  ctSetText('townCleanerProgress', `수거 ${total} / ${total}`);
  ctSetText('townCleanerKicker', '청소차가 출동했어!');
  ctSetText('townCleanerPrompt', '청소차가 가득 찬 수거함을 비워 줄 거야!');
  ctSetText('townCleanerHint', '수거함이 비워지고 동네가 깨끗해져요!');
  ctSetText('townCleanerSpeech', '청소차가 수거함을 비우러 왔어!');
  townCleaner.currentClips = ['townCleanerTruck'];
  sfx.ctHorn(); sfx.ctEngine();
  say('townCleanerTruck');
  if (truck) { truck.classList.add('collecting'); truck.dataset.mood = 'happy'; }
  ['paper', 'plastic', 'can'].forEach((mat, i) => {
    if (!townCleaner.collected[mat] || !townCleaner.collected[mat].length) return;
    const bin = document.querySelector(`.ct-bin[data-bin="${mat}"]`);
    later(() => {
      if (epoch !== townCleaner.epoch || routeNow !== 'town-cleaner' || townCleaner.phase !== 'collecting') return;
      sfx.ctCollect();
      if (bin) {
        const stack = bin.querySelector('.ct-bin-stack');
        const target = load || truck;
        if (stack) {
          const minis = Array.from(stack.querySelectorAll('i'));
          minis.forEach((m, k) => { later(() => { if (epoch !== townCleaner.epoch || routeNow !== 'town-cleaner') return; ctFlyClone(m, target, $('townCleanerFly'), m.innerHTML); }, k * 90); });
        }
        bin.classList.add('emptying');
      }
    }, 600 + i * 450);
    later(() => {
      if (epoch !== townCleaner.epoch || routeNow !== 'town-cleaner' || townCleaner.phase !== 'collecting') return;
      if (bin) {
        bin.classList.remove('full', 'emptying');
        bin.classList.add('emptied');
        const stack = bin.querySelector('.ct-bin-stack'); if (stack) stack.innerHTML = '';
        const cnt = bin.querySelector('.ct-bin-count'); if (cnt) { cnt.hidden = true; cnt.textContent = '0'; }
      }
      if (load) { const mini = document.createElement('span'); mini.className = 'ct-truck-load-ic'; mini.innerHTML = ctItemArt(TOWN_CLEANER_ITEMS[townCleaner.collected[mat][0]].id); load.appendChild(mini); }
      sfx.ctPop();
    }, 600 + i * 450 + 430);
  });
  const cleanAt = 2450;
  later(() => {
    if (epoch !== townCleaner.epoch || routeNow !== 'town-cleaner' || townCleaner.phase !== 'collecting') return;
    if (stage) { stage.classList.remove('collecting'); stage.classList.add('cleaning'); }
    if (truck) truck.classList.remove('collecting');
    sfx.ctDrive(); sfx.ctEngine();
    ctSetText('townCleanerKicker', '청소차가 동네를 달려요!');
    ctSetText('townCleanerPrompt', '청소차가 동네를 한 바퀴 돌고 있어!');
    ctSetText('townCleanerHint', '곧 우리 동네가 반짝반짝 깨끗해질 거야!');
    ctSetText('townCleanerSpeech', '청소차가 동네를 달려요!');
  }, cleanAt);
  later(() => {
    if (epoch !== townCleaner.epoch || routeNow !== 'town-cleaner' || townCleaner.phase !== 'collecting') return;
    if (stage) { stage.classList.remove('cleaning'); stage.classList.add('clean'); }
    if (truck) truck.dataset.mood = 'happy';
    if (banner) banner.hidden = false;
    sfx.ctBell(); sfx.ctSparkle(); sfx.ctApplause();
    ctBurst($('townCleanerBurst'), 12);
    ctSetText('townCleanerKicker', '우리 동네가 깨끗해졌어!');
    ctSetText('townCleanerPrompt', '우리 동네가 깨끗해졌어!');
    ctSetText('townCleanerHint', '분리배출을 아주 잘했어! 정말 멋진 환경미화원이야!');
    ctSetText('townCleanerSpeech', '와! 우리 동네가 깨끗해졌어!');
    townCleaner.currentClips = ['townCleanerDone'];
    say('townCleanerDone');
    const wait = Math.max(2400, ctClipMs('townCleanerDone', 1400) + 500);
    later(() => {
      if (epoch !== townCleaner.epoch || routeNow !== 'town-cleaner') return;
      completeTownCleaner();
    }, wait);
  }, cleanAt + 1650);
}
function completeTownCleaner() {
  if (townCleaner.phase === 'done') return;
  townCleaner.phase = 'done';
  townCleaner.playCount += 1;
  const epoch = townCleaner.epoch;
  sfx.win(); sfx.star();
  say('townCleanerComplete');
  const g = grantReward('carTownDino');
  ctBumpStat('cleaner');
  const nextIdx = townCleaner.stageIdx + 1;
  const nextStage = TOWN_CLEANER_STAGES[nextIdx];
  const rewardButtons = [];
  const goStage = (idx) => {
    if (routeNow !== 'town-cleaner') return;
    townCleaner.stageIdx = idx;
    townCleaner.phase = 'idle';
    renderTownCleanerStages();
    updateTownCleanerNextStageBtn();
    startTownCleaner();
  };
  if (nextStage) {
    const shortName = nextStage.name.split(' · ')[0];
    rewardButtons.push({ label: `${shortName}로 가기 · ${nextStage.sub}`, cls: 'primary', span: true, fn: () => goStage(nextIdx) });
    rewardButtons.push({ label: '한 번 더 청소하기', cls: 'secondary', fn: () => goStage(townCleaner.stageIdx) });
  } else {
    rewardButtons.push({ label: '1단계부터 다시 청소하기', cls: 'primary', span: true, fn: () => goStage(0) });
    rewardButtons.push({ label: '한 번 더 청소하기', cls: 'secondary', fn: () => goStage(townCleaner.stageIdx) });
  }
  rewardButtons.push({ label: '다른 자동차 놀이', cls: 'secondary', fn: () => go('car-town') });
  rewardButtons.push({ label: '홈으로', cls: 'secondary', fn: () => go('home') });
  later(() => {
    if (epoch !== townCleaner.epoch || routeNow !== 'town-cleaner') return;
    showReward({
      char: 'dino',
      title: '우리 동네가 정말 깨끗해졌어!',
      sub: g.sub,
      stickerId: 'carTownDino',
      newSticker: g.isNew,
      buttons: rewardButtons
    });
  }, 1200);
}
function townCleanerRepeat() {
  if (routeNow !== 'town-cleaner') return;
  if (townCleaner.phase === 'idle') { say('townCleanerIntro'); return; }
  ctBumpSpeech('townCleanerSpeech');
  const clips = townCleaner.currentClips || [];
  if (!clips.length || !soundOn) return;
  say(clips.length === 1 ? clips[0] : clips);
}

/* ============================================================
   스티커 도감 · 메뉴 · 라우터 연결
   ============================================================ */
function renderStickerBook() {
  const grid = $('ctStickerGrid');
  if (!grid) return;
  const owned = (typeof readStickers === 'function') ? readStickers() : [];
  const stats = ctReadStats();
  const stars = (typeof readStars === 'function') ? readStars() : 0;
  const haveN = TOWN_STICKER_META.filter((m) => owned.includes(m.id)).length;
  const sub = $('ctStickerSub');
  if (sub) sub.textContent = `지금까지 모은 별 ${stars}개 · 자동차 마을 스티커 ${haveN} / ${TOWN_STICKER_META.length}`;
  grid.innerHTML = TOWN_STICKER_META.map((m) => {
    const st = STICKERS[m.id];
    const has = owned.includes(m.id);
    const cnt = stats[m.game] || 0;
    return `<div class="ct-book-item${has ? ' owned' : ' locked'}" data-sticker="${m.id}">
      <span class="ct-book-art">${stickerArt(st)}${has ? '' : '<b class="ct-book-q">?</b>'}</span>
      <b class="ct-book-name">${escapeHTML(st.name)}</b>
      <small class="ct-book-game">${escapeHTML(m.gameName)}</small>
      <small class="ct-book-how">${has ? `완료 ${cnt}번 · 모았어요!` : escapeHTML(m.how)}</small>
      ${has ? '<span class="ct-book-check" aria-hidden="true">✓</span>' : ''}
    </div>`;
  }).join('');
}
function openStickerBook() {
  const ov = $('ctStickerOverlay');
  if (!ov) return;
  renderStickerBook();
  ov.hidden = false;
  sfx.tap();
  say('townStickerBookIntro');
}
function closeStickerBook() {
  const ov = $('ctStickerOverlay');
  if (!ov) return;
  ov.hidden = true;
  stopSpeech();
  sfx.tap();
}
function enterTownMenu() {
  townBgmSync();
  say('townMenuIntro');
}
function leaveCarTown() {
  if (typeof leaveTownDelivery === 'function') leaveTownDelivery();
  if (typeof leaveTownTraffic === 'function') leaveTownTraffic();
  if (typeof leaveTownCleaner === 'function') leaveTownCleaner();
  const ov = $('ctStickerOverlay'); if (ov) ov.hidden = true;
  document.body.classList.remove('ct-dragging-body');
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
  const dGo = $('townDeliveryGo');
  if (dGo) onFastTap(dGo, onTownDeliveryGo);
  const dNext = $('townDeliveryNext');
  if (dNext) onFastTap(dNext, ctDeliveryNextRound);
  const dCar = $('townDeliveryCar');
  if (dCar) onFastTap(dCar, ctDeliveryCarTap);
  const dRepeat = $('townDeliveryRepeat');
  if (dRepeat) onFastTap(dRepeat, townDeliveryRepeat);

  const tStart = $('townTrafficStartBtn');
  if (tStart) onFastTap(tStart, startTownTraffic);
  const tStop = $('townTrafficStop'), tGo = $('townTrafficGo'), tSlow = $('townTrafficSlow');
  if (tStop) onFastTap(tStop, () => onTownTrafficAction('stop'));
  if (tGo) onFastTap(tGo, () => onTownTrafficAction('go'));
  if (tSlow) onFastTap(tSlow, () => onTownTrafficAction('slow'));
  const tRepeat = $('townTrafficRepeat');
  if (tRepeat) onFastTap(tRepeat, townTrafficRepeat);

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
  const cNextStage = $('townCleanerNextStage');
  if (cNextStage) onFastTap(cNextStage, townCleanerGoNextStage);
  const bins = $('townCleanerBins');
  if (bins) onFastTap(bins, (ev) => {
    const b = ev.target && ev.target.closest ? ev.target.closest('.ct-bin') : null;
    if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return false;
    ctCleanerBinTap(b.dataset.bin, b);
    return true;
  });
  const cRepeat = $('townCleanerRepeat');
  if (cRepeat) onFastTap(cRepeat, townCleanerRepeat);

  const bookBtn = $('ctStickerBookBtn');
  if (bookBtn) onFastTap(bookBtn, openStickerBook);
  const bookClose = $('ctStickerClose');
  if (bookClose) onFastTap(bookClose, closeStickerBook);
  const bookOk = $('ctStickerOk');
  if (bookOk) onFastTap(bookOk, closeStickerBook);
  const bookOv = $('ctStickerOverlay');
  if (bookOv) bookOv.addEventListener('click', (ev) => { if (ev.target === bookOv) closeStickerBook(); });

  document.querySelectorAll('[data-bgm-toggle]').forEach((btn) => onFastTap(btn, toggleTownBgm));
  document.addEventListener('visibilitychange', townBgmSync);
  updateTownBgmUI();
}
