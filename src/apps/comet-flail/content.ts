import type { BoonId, Difficulty, EnemyKind } from './types.ts';

export const ARENA_R = 540;
export const HERO_R = 15;
export const STAR_R = 17;
export const CHAIN_LEN = 172;

export interface DifficultyDef {
  label: string;
  note: string;
  heroHp: number;
  damageTaken: number;
  enemyHp: number;
  /** Multiplier on enemy wind-up durations; higher is more readable */
  telegraph: number;
  concurrent: number;
  attackers: number;
  /** Half-angle (radians) of the sweet release arc */
  sweet: number;
  /** Seconds a slightly early release is held until the star reaches the arc */
  releaseBuffer: number;
  /** Seconds before arrival in which pressing again catches the star hot */
  catchWindow: number;
  heal: number;
}

export const DIFFICULTY_DEFS: Record<Difficulty, DifficultyDef> = {
  casual: {
    label: '쉬움',
    note: '적이 더 느리고 기세와 별 받기 타이밍이 더 넓습니다',
    heroHp: 140,
    damageTaken: 0.6,
    enemyHp: 0.8,
    telegraph: 1.3,
    concurrent: 9,
    attackers: 2,
    sweet: 0.8,
    releaseBuffer: 0.16,
    catchWindow: 0.34,
    heal: 0.45,
  },
  standard: {
    label: '표준',
    note: '처음 하기에 추천',
    heroHp: 110,
    damageTaken: 1,
    enemyHp: 1,
    telegraph: 1,
    concurrent: 13,
    attackers: 3,
    sweet: 0.62,
    releaseBuffer: 0.1,
    catchWindow: 0.24,
    heal: 0.3,
  },
  master: {
    label: '마스터',
    note: '적 무리가 더 빽빽하고 공격이 빠르며 실수 여유가 적습니다',
    heroHp: 90,
    damageTaken: 1.3,
    enemyHp: 1.3,
    telegraph: 0.82,
    concurrent: 19,
    attackers: 5,
    sweet: 0.46,
    releaseBuffer: 0.07,
    catchWindow: 0.18,
    heal: 0.2,
  },
};

export const DIFFICULTY_ORDER: Difficulty[] = ['casual', 'standard', 'master'];

export interface EnemyDef {
  name: string;
  hp: number;
  r: number;
  mass: number;
  speed: number;
}

export const ENEMY_DEFS: Record<EnemyKind, EnemyDef> = {
  dummy: { name: '짚 나례 인형', hp: 40, r: 18, mass: 1.2, speed: 0 },
  imp: { name: '나례 가면 창귀', hp: 38, r: 16, mass: 1, speed: 112 },
  lantern: { name: '불등 귀신', hp: 14, r: 17, mass: 0.8, speed: 146 },
  shield: { name: '호랑이 방패 역사', hp: 110, r: 22, mass: 2.2, speed: 74 },
  archer: { name: '올빼미 머리 궁수', hp: 40, r: 16, mass: 0.9, speed: 96 },
  brute: { name: '감산 산도깨비', hp: 300, r: 34, mass: 4.4, speed: 70 },
  lion: { name: '진악 석사자', hp: 2700, r: 58, mass: 14, speed: 84 },
  hound: { name: '월식 천구', hp: 5400, r: 66, mass: 18, speed: 130 },
};

export interface Encounter {
  title: string;
  place: string;
  boss?: 'lion' | 'hound';
  /** Spawn composition; the engine interleaves these */
  spawns: Array<[EnemyKind, number]>;
  /** Cap multiplier over the difficulty's concurrent limit */
  pace: number;
}

export const ENCOUNTERS: Encounter[] = [
  { title: '산문 첫 접전', place: '산문', spawns: [['imp', 14]], pace: 0.5 },
  { title: '등불 창귀 행렬', place: '산문', spawns: [['imp', 22], ['lantern', 9]], pace: 0.8 },
  { title: '호랑이 방패 길잡이', place: '산문', spawns: [['imp', 20], ['shield', 6], ['lantern', 7]], pace: 0.85 },
  { title: '진악 석사자', place: '산문', boss: 'lion', spawns: [], pace: 1 },
  { title: '올빼미 우는 구름 계단', place: '구름 계단', spawns: [['imp', 24], ['archer', 10], ['lantern', 8], ['shield', 3]], pace: 0.95 },
  { title: '산도깨비 무대 흔들기', place: '구름 계단', spawns: [['brute', 5], ['imp', 20], ['shield', 5], ['archer', 6]], pace: 1 },
  { title: '백 나례 야행', place: '구름 계단', spawns: [['imp', 54], ['lantern', 18], ['archer', 8], ['brute', 3], ['shield', 6]], pace: 1.35 },
  { title: '천구 식월', place: '달 무대', boss: 'hound', spawns: [], pace: 1 },
];

export interface BoonDef {
  name: string;
  text: string;
  max: number;
}

export const BOON_DEFS: Record<BoonId, BoonDef> = {
  twin: { name: '쌍둥이 별', text: '사슬 끝에서 동반성이 갈라져 반대편에서 동시에 짓이깁니다', max: 1 },
  long: { name: '긴 끈', text: '사슬이 두 할 늘어나 더 넓게 휘두르고 더 멀리 던집니다', max: 2 },
  heavy: { name: '천균', text: '별이 커지고 무거워져 피해와 날려 보내는 힘이 오릅니다', max: 2 },
  tail: { name: '혜성 꼬리', text: '고속으로 나는 별이 땅에 불타는 빛 자국을 남깁니다', max: 2 },
  tide: { name: '조류 끌기', text: '별을 휘두를 때 주변 적을 천천히 별 궤도로 끌어당깁니다', max: 1 },
  binding: { name: '속성삭', text: '사슬 자체에 전기가 흘러 스치면 피해를 주고 적을 느리게 합니다', max: 2 },
  shard: { name: '별 부스러기', text: '처치하면 적을 쫓는 별 조각이 튀어 나갑니다', max: 2 },
  return: { name: '회란', text: '사슬을 거두는 도중의 피해가 크게 오릅니다', max: 2 },
  nova: { name: '합장 광휘', text: '별 받기에 성공하면 충격파가 한 바퀴 퍼집니다', max: 2 },
  stride: { name: '강보', text: '스텝이 더 빨리 회복되고 발 디딘 곳에서 적을 밀어냅니다', max: 1 },
  aegis: { name: '호신 성광', text: '기세 투척이 보호막 한 겹을 만들어 피해를 한 번 막아 줍니다', max: 1 },
  moondew: { name: '달 마시기', text: '적 열 마리를 격파할 때마다 생명을 회복합니다', max: 2 },
  mars: { name: '형혹', text: '별 낙하 범위가 넓어지고 충전이 빨라집니다', max: 2 },
  thunder: { name: '자전', text: '기세 투척이 적중하면 전기 호가 주변 적에게 튑니다', max: 2 },
};

export const BOON_IDS = Object.keys(BOON_DEFS) as BoonId[];

export interface TutorialStep {
  title: string;
  desktop: string;
  touch: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: '이동',
    desktop: 'W A S D 로 몇 걸음 걸으면 사슬 위의 별이 따라서 흔들립니다.',
    touch: '왼쪽 아래 조이스틱을 끌어 몇 걸음 걸으면 사슬 위의 별이 따라서 흔들립니다.',
  },
  {
    title: '별 휘두르기',
    desktop: '마우스 왼쪽 버튼을 누르고 별을 휘두르다가 별의 불꽃이 금색에서 주황으로 바뀔 때까지 기다리세요.',
    touch: '오른쪽 아래 「별 휘두르기」 키를 누르고 별의 불꽃이 금색에서 주황으로 바뀔 때까지 기다리세요.',
  },
  {
    title: '기세 투척',
    desktop: '포인터를 짚 나례 인형에 맞추고 별이 금색 호 구간에 들어갈 때 왼쪽 버튼을 놓으세요.',
    touch: '「별 휘두르기」를 누른 채 나례 인형 쪽으로 끌고, 별이 금색 호 구간에 들어갈 때 손을 떼세요.',
  },
  {
    title: '별 받기',
    desktop: '던진 뒤 별이 손 곁으로 돌아오는 순간 왼쪽 버튼을 다시 눌러 남은 열기를 이어 휘두르세요.',
    touch: '던진 뒤 별이 손 곁으로 돌아오는 순간 「별 휘두르기」를 다시 누르세요.',
  },
];
