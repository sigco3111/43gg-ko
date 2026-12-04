/** 《叮咚大厦》的全部数值与文案：难度、乘客、升级、楼层主题、每日事件与带教步骤。 */

import type { DayEventId, Difficulty, PassengerKind, UpgradeId } from './types.ts';

export const DAY_COUNT = 7;
export const DAY_START_HOUR = 8;
export const DAY_HOURS = 12;

/** 轿厢基础参数 */
export const BASE_SPEED = 2.3;
export const BASE_ACCEL = 7;
export const BASE_CAPACITY = 4;
export const OPEN_TIME = 0.3;
export const CLOSE_TIME = 0.28;
export const BOARD_TIME = 0.2;
export const ALIGHT_TIME = 0.2;
export const COMBO_WINDOW = 3.6;
/** 连续送达的连击加成的上限 */
export const COMBO_CAP = 12;
/** 智能调度接手前的发呆时间 */
export const AUTO_DELAY = 0.45;

export interface DifficultyDef {
  id: Difficulty;
  name: string;
  blurb: string;
  cars: number;
  floors: number;
  maxCars: number;
  maxFloors: number;
  hearts: number;
  dayLen: number;
  /** 客流倍率 */
  rate: number;
  /** 耐心倍率 */
  patience: number;
  /** 小费倍率 */
  tip: number;
}

export const DIFFICULTY_ORDER: ReadonlyArray<Difficulty> = ['casual', 'standard', 'hard'];

export const DIFFICULTY_DEFS: Readonly<Record<Difficulty, DifficultyDef>> = {
  casual: {
    id: 'casual',
    name: '쉬움',
    blurb: '손님이 느리고 모두 성격이 좋으며 평판 하트는 여섯 개입니다. 처음 문을 열 때 알맞습니다.',
    cars: 2,
    floors: 5,
    maxCars: 4,
    maxFloors: 10,
    hearts: 6,
    dayLen: 80,
    rate: 0.86,
    patience: 1.35,
    tip: 1,
  },
  standard: {
    id: 'standard',
    name: '표준',
    blurb: '아침·점심·저녁 세 번의 피크가 평소처럼 몰아치며 평판 하트는 다섯 개입니다.',
    cars: 2,
    floors: 6,
    maxCars: 4,
    maxFloors: 12,
    hearts: 5,
    dayLen: 84,
    rate: 1,
    patience: 1,
    tip: 1,
  },
  hard: {
    id: 'hard',
    name: '하드코어',
    blurb: '손님은 두 배, 인내심은 더 짧고 하트는 네 개, 팁도 더 높습니다.',
    cars: 2,
    floors: 7,
    maxCars: 4,
    maxFloors: 12,
    hearts: 4,
    dayLen: 88,
    rate: 1.25,
    patience: 0.88,
    tip: 1.15,
  },
};

export interface PassengerDef {
  kind: PassengerKind;
  name: string;
  blurb: string;
  /** 基础耐心（秒） */
  patience: number;
  /** 基础小费 */
  tip: number;
  slots: number;
  /** 气走时扣几点信誉 */
  heartLoss: number;
  /** 老板要独享一梯 */
  solo: boolean;
}

export const PASSENGER_KINDS: ReadonlyArray<PassengerKind> = ['worker', 'courier', 'boss', 'mover'];

export const PASSENGER_DEFS: Readonly<Record<PassengerKind, PassengerDef>> = {
  worker: {
    kind: 'worker',
    name: '직장인',
    blurb: '성격이 가장 좋고 사람도 가장 많습니다.',
    patience: 26,
    tip: 10,
    slots: 1,
    heartLoss: 1,
    solo: false,
  },
  courier: {
    kind: 'courier',
    name: '배달원',
    blurb: '몇 초도 못 기다리지만 팁은 가장 시원하게 줍니다.',
    patience: 13,
    tip: 30,
    slots: 1,
    heartLoss: 1,
    solo: false,
  },
  boss: {
    kind: 'boss',
    name: '사장님',
    blurb: '합승 안 함: 빈 칸에만 탑니다. 팁은 두둑하고, 화나서 떠나면 하트가 둘 깎입니다.',
    patience: 21,
    tip: 46,
    slots: 1,
    heartLoss: 2,
    solo: true,
  },
  mover: {
    kind: 'mover',
    name: '이삿짐 일꾼',
    blurb: '종이상자를 메고 두 자리를 차지합니다.',
    patience: 30,
    tip: 26,
    slots: 2,
    heartLoss: 1,
    solo: false,
  },
};

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  desc: string;
  max: number;
}

export const UPGRADE_IDS: ReadonlyArray<UpgradeId> = [
  'shaft',
  'speed',
  'capacity',
  'door',
  'patience',
  'tips',
  'chain',
  'auto',
  'rep',
];

export const UPGRADE_DEFS: Readonly<Record<UpgradeId, UpgradeDef>> = {
  shaft: { id: 'shaft', name: '엘리베이터 증설', desc: '엘리베이터 샤프트 하나 추가 (최대 네 대).', max: 2 },
  speed: { id: 'speed', name: '고속 권상기', desc: '엘리베이터 속도 +18%.', max: 4 },
  capacity: { id: 'capacity', name: '넓은 승강기', desc: '엘리베이터마다 1명 더 탑승합니다.', max: 3 },
  door: { id: 'door', name: '감응 셔터', desc: '문 여닫기와 승하차가 한결 빨라집니다.', max: 3 },
  patience: { id: 'patience', name: '중앙 에어컨', desc: '모든 승객의 인내심 +18%.', max: 3 },
  tips: { id: 'tips', name: 'QR 팁', desc: '모든 팁 +25%.', max: 4 },
  chain: { id: 'chain', name: '가는 길 보너스', desc: '한 엘리베이터에 탄 사람이 많을수록 보너스가 두둑합니다.', max: 3 },
  auto: { id: 'auto', name: '스마트 배차', desc: '놀고 있는 엘리베이터가 알아서 가장 급한 승객에게 갑니다.', max: 1 },
  rep: { id: 'rep', name: '위기 홍보', desc: '즉시 평판 1점을 채웁니다.', max: 99 },
};

export type DayPhase = 'morning' | 'noon' | 'evening' | 'overtime';

export interface SpawnBias {
  fromLobby: number;
  toLobby: number;
  weights: Readonly<Record<PassengerKind, number>>;
}

export const PHASE_BIAS: Readonly<Record<DayPhase, SpawnBias>> = {
  morning: {
    fromLobby: 0.78,
    toLobby: 0.05,
    weights: { worker: 0.74, courier: 0.14, boss: 0.04, mover: 0.08 },
  },
  noon: {
    fromLobby: 0.32,
    toLobby: 0.32,
    weights: { worker: 0.7, courier: 0.16, boss: 0.06, mover: 0.08 },
  },
  evening: {
    fromLobby: 0.05,
    toLobby: 0.78,
    weights: { worker: 0.74, courier: 0.1, boss: 0.08, mover: 0.08 },
  },
  overtime: {
    fromLobby: 0.3,
    toLobby: 0.45,
    weights: { worker: 0.6, courier: 0.22, boss: 0.1, mover: 0.08 },
  },
};

export function phaseAt(u: number): DayPhase {
  if (u < 0.34) return 'morning';
  if (u < 0.6) return 'noon';
  if (u < 0.86) return 'evening';
  return 'overtime';
}

/** 第一天的客流只有上班族和外卖员，先让新手爽到第一波正反馈 */
export function kindWeights(day: number, phase: DayPhase): Readonly<Record<PassengerKind, number>> {
  if (day > 1) return PHASE_BIAS[phase].weights;
  const w = PHASE_BIAS[phase].weights;
  return { worker: w.worker + w.boss + w.mover, courier: w.courier, boss: 0, mover: 0 };
}

const PEAKS: ReadonlyArray<{ c: number; w: number; a: number }> = [
  { c: 0.17, w: 0.11, a: 1.25 },
  { c: 0.47, w: 0.07, a: 0.55 },
  { c: 0.74, w: 0.12, a: 1.35 },
];

function rawShape(u: number): number {
  let v = 0.42;
  for (const p of PEAKS) {
    const x = (u - p.c) / p.w;
    v += p.a * Math.exp(-x * x);
  }
  return v;
}

const SHAPE_SAMPLES = 400;
const SHAPE_AREA = (() => {
  let sum = 0;
  for (let i = 0; i < SHAPE_SAMPLES; i += 1) sum += rawShape((i + 0.5) / SHAPE_SAMPLES);
  return sum / SHAPE_SAMPLES;
})();

/** 当天客流曲线：早高峰、午休、晚高峰三座山，平均值恒为 1 */
export function dayShape(u: number): number {
  if (u <= 0) return rawShape(0) / SHAPE_AREA;
  if (u >= 1) return rawShape(1) / SHAPE_AREA;
  return rawShape(u) / SHAPE_AREA;
}

/** 第 day 天平均每分钟来多少位乘客 */
export function passengersPerMinute(day: number): number {
  return 15 + 5 * day;
}

/** 每天的营业时长（秒）：越往后越忙，但有上限 */
export function dayLength(difficulty: Difficulty, day: number): number {
  const base = DIFFICULTY_DEFS[difficulty].dayLen;
  return base + Math.min(20, 4 * (day - 1));
}

export function floorsForDay(difficulty: Difficulty, day: number): number {
  const def = DIFFICULTY_DEFS[difficulty];
  return Math.min(def.maxFloors, def.floors + (day - 1));
}

export interface DayEventWave {
  count: number;
  from: 'lobby' | 'random' | 'top';
  to: 'lobby' | 'random' | 'top';
  kind: PassengerKind;
  spread: number;
}

export interface DayEventDef {
  id: DayEventId;
  name: string;
  blurb: string;
  waves: ReadonlyArray<DayEventWave>;
}

export const DAY_EVENTS: ReadonlyArray<DayEventDef> = [
  {
    id: 'lobby-rush',
    name: '로비 줄서기',
    blurb: '한 무리가 동시에 로비로 몰려듭니다.',
    waves: [{ count: 6, from: 'lobby', to: 'random', kind: 'worker', spread: 3 }],
  },
  {
    id: 'rooftop-party',
    name: '옥상 파티',
    blurb: '꼭대기 층에서 파티가 열려 엘리베이터가 최고층까지 사람을 실어 날라야 합니다.',
    waves: [{ count: 5, from: 'random', to: 'top', kind: 'worker', spread: 3 }],
  },
  {
    id: 'parcel-wave',
    name: '택배 피크',
    blurb: '배달원 한 무리가 건물로 뛰어들고, 모두 몹시 급합니다.',
    waves: [{ count: 4, from: 'random', to: 'random', kind: 'courier', spread: 3 }],
  },
  {
    id: 'vip-visit',
    name: 'VIP 방문',
    blurb: '사장님 두 분이 로비에서 올라가며 각자 엘리베이터를 독차지하려 합니다.',
    waves: [{ count: 2, from: 'lobby', to: 'top', kind: 'boss', spread: 2 }],
  },
  {
    id: 'moving-day',
    name: '이삿날',
    blurb: '이삿짐 일꾼들이 종이상자를 메고 오는데 각자 두 자리를 차지합니다.',
    waves: [{ count: 3, from: 'random', to: 'random', kind: 'mover', spread: 4 }],
  },
];

export interface FloorTheme {
  id: string;
  name: string;
  wall: string;
  trim: string;
  accent: string;
}

export const FLOOR_THEMES: ReadonlyArray<FloorTheme> = [
  { id: 'lobby', name: '로비', wall: '#f3d9b8', trim: '#c9853f', accent: '#e0563b' },
  { id: 'cafe', name: '카페', wall: '#f6e3c5', trim: '#9c6b43', accent: '#3f9c8f' },
  { id: 'office', name: '사무실', wall: '#dfe8ee', trim: '#6d8ba3', accent: '#3d6fb8' },
  { id: 'gym', name: '헬스장', wall: '#e6e0f2', trim: '#7a63b8', accent: '#e8567f' },
  { id: 'flat', name: '아파트', wall: '#f7dfd6', trim: '#c9785f', accent: '#e9a23b' },
  { id: 'books', name: '서점', wall: '#e9e1cf', trim: '#7c6248', accent: '#b5443c' },
  { id: 'clinic', name: '진료소', wall: '#dff0ec', trim: '#4f9c8f', accent: '#e2574c' },
  { id: 'studio', name: '녹음실', wall: '#e3e0f0', trim: '#5b55a8', accent: '#f0a93a' },
  { id: 'gallery', name: '갤러리', wall: '#f2f0ea', trim: '#8b8474', accent: '#d2452f' },
  { id: 'bar', name: '옥상 바', wall: '#f4dccf', trim: '#b0596b', accent: '#2fb7a8' },
];

const MIDDLE_THEMES = FLOOR_THEMES.filter((t) => t.id !== 'lobby' && t.id !== 'bar');

/** 楼层主题：大堂固定在一楼，最高层是天台酒吧，中间轮换 */
export function floorTheme(floor: number, floors: number): FloorTheme {
  if (floor <= 0) return FLOOR_THEMES[0];
  if (floor >= floors - 1 && floors >= 3) return FLOOR_THEMES[FLOOR_THEMES.length - 1];
  return MIDDLE_THEMES[(floor - 1) % MIDDLE_THEMES.length];
}

export function floorLabel(floor: number): string {
  return `${floor + 1}F`;
}

/** 把当天进度换算成挂钟时刻，例如「09:30」 */
export function clockLabel(clock: number, dayLen: number): string {
  const u = Math.max(0, Math.min(1, clock / Math.max(1, dayLen)));
  const minutes = Math.floor((DAY_START_HOUR + DAY_HOURS * u) * 60 + 1e-6);
  const hh = Math.floor(minutes / 60);
  const mm = minutes % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export interface TutorialStep {
  title: string;
  body: string;
  hint: string;
}

export const TUTORIAL_STEPS: ReadonlyArray<TutorialStep> = [
  {
    title: '엘리베이터를 끌어 가세요',
    body: '손님이 3층에서 엘리베이터를 기다립니다. 왼쪽 엘리베이터 샤프트를 누른 채 3층까지 위아래로 끌어 놓으세요.',
    hint: '층을 한 번 눌러도 됩니다. 가장 가까운 빈 엘리베이터가 태우러 갑니다.',
  },
  {
    title: '내려 주는 건 신경 쓰지 마세요',
    body: '손님이 타면 엘리베이터가 알아서 원하는 층에 내려 줍니다. 빠를수록 팁이 많아집니다.',
    hint: '엘리베이터 안에 손님이 많을수록 가는 길 보너스가 두둑합니다.',
  },
  {
    title: '머리 위 원을 보세요',
    body: '머리 위 원은 인내심입니다. 원이 비면 손님이 화나서 떠나고 평판 하트가 하나 깎입니다.',
    hint: '평판이 0이 되면 폐업이며, 하루 종일 화나서 떠난 사람이 없으면 하트가 하나 채워집니다.',
  },
  {
    title: '네 종류의 손님',
    body: '배달원은 가장 급하지만 팁이 높고, 사장님은 엘리베이터를 독차지하려 하며, 이삿짐 일꾼은 두 자리를 차지합니다.',
    hint: '이 두 분을 모셔다 드리면 오늘부터 정식으로 문을 열 수 있습니다.',
  },
];

export const TUTORIAL_DONE = TUTORIAL_STEPS.length;
