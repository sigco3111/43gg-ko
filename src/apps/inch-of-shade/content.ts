import type {
  Difficulty,
  DifficultyDef,
  FixtureKind,
  MovableKind,
  PhaseIndex,
} from './types.ts';

export interface PhaseDef {
  index: PhaseIndex;
  /** 时辰名 */
  name: string;
  /** 对应钟点 */
  clock: string;
  /** 太阳方位 */
  sunSide: string;
  /** 影子朝向（格坐标增量） */
  shadowDir: readonly [number, number];
  /** 影子朝向的中文 */
  shadowSide: string;
  /** 影长 = 高度 + lengthDelta */
  lengthDelta: number;
}

/**
 * 坐北朝南的庭院：太阳从东边升起、经南天、在西边落下。
 * 早晚影子比高度长一格，巳未两时与高度相同，正午向北缩短一格。
 */
export const PHASES: ReadonlyArray<PhaseDef> = [
  { index: 0, name: '진시', clock: '오전 7시', sunSide: '동', shadowDir: [-1, 0], shadowSide: '서', lengthDelta: 1 },
  { index: 1, name: '사시', clock: '오전 9시', sunSide: '남동', shadowDir: [-1, 0], shadowSide: '서', lengthDelta: 0 },
  { index: 2, name: '오시', clock: '정오', sunSide: '남', shadowDir: [0, -1], shadowSide: '북', lengthDelta: -1 },
  { index: 3, name: '미시', clock: '오후 1시', sunSide: '남서', shadowDir: [1, 0], shadowSide: '동', lengthDelta: 0 },
  { index: 4, name: '신시', clock: '오후 3시', sunSide: '서', shadowDir: [1, 0], shadowSide: '동', lengthDelta: 1 },
];

export const LAST_PHASE: PhaseIndex = 4;

export function shadowLength(phase: PhaseIndex, height: number): number {
  return Math.max(0, height + PHASES[phase].lengthDelta);
}

export interface FixtureDef {
  kind: FixtureKind;
  name: string;
  height: number;
}

export const FIXTURES: Record<FixtureKind, FixtureDef> = {
  stool: { kind: 'stool', name: '석돈', height: 1 },
  hedge: { kind: 'hedge', name: '화단', height: 1 },
  lantern: { kind: 'lantern', name: '석등', height: 2 },
  wall: { kind: 'wall', name: '흰 담', height: 2 },
  rock: { kind: 'rock', name: '가산', height: 2 },
  tree: { kind: 'tree', name: '회화나무', height: 3 },
  bamboo: { kind: 'bamboo', name: '대숲', height: 3 },
};

export const FIXTURE_CHARS: Record<string, FixtureKind> = {
  s: 'stool',
  h: 'hedge',
  l: 'lantern',
  w: 'wall',
  r: 'rock',
  T: 'tree',
  b: 'bamboo',
};

export interface MovableDef {
  kind: MovableKind;
  name: string;
  height: number;
}

export const MOVABLES: Record<MovableKind, MovableDef> = {
  pot: { kind: 'pot', name: '화분', height: 1 },
  vat: { kind: 'vat', name: '물독', height: 2 },
};

export const MOVABLE_CHARS: Record<string, MovableKind> = {
  o: 'pot',
  v: 'vat',
};

export const DIFFICULTY_ORDER: ReadonlyArray<Difficulty> = ['casual', 'standard', 'master'];

export const DIFFICULTY_DEFS: Record<Difficulty, DifficultyDef> = {
  casual: {
    id: 'casual',
    label: '쉬움',
    tagline: '스테이지마다 서늘한 발 2회 · 힌트 무제한',
    desc: '스테이지마다 햇볕에 2번 들어갈 수 있고 힌트는 마음대로 쓰며, 막다른 길에 들어서면 바로 알려줍니다.',
    paws: 2,
    hints: -1,
    stepSlack: null,
    instantDeadEndNotice: true,
  },
  standard: {
    id: 'standard',
    label: '표준',
    tagline: '그늘만 걷기 · 스테이지마다 힌트 3회',
    desc: '고양이는 그림자 속으로만 걷고 스테이지마다 힌트가 3회이며, 막다른 길에 들어서면 바로 알려줍니다.',
    paws: 0,
    hints: 3,
    stepSlack: null,
    instantDeadEndNotice: true,
  },
  master: {
    id: 'master',
    label: '마스터',
    tagline: '단계 제한 · 힌트 없음',
    desc: '힌트가 없고 단계 한도가 최소 단계보다 조금만 많으며, 해지기 전까지는 막다른 길에 들어섰는지 알려주지 않습니다.',
    paws: 0,
    hints: 0,
    stepSlack: (par: number) => Math.max(2, Math.ceil(par * 0.2)),
    instantDeadEndNotice: false,
  },
};

export function stepBudget(difficulty: Difficulty, par: number): number | null {
  const slack = DIFFICULTY_DEFS[difficulty].stepSlack;
  return slack ? par + slack(par) : null;
}

export interface ChapterDef {
  index: number;
  name: string;
  /** 本章新登场的机制 */
  lesson: string;
}

export const CHAPTERS: ReadonlyArray<ChapterDef> = [
  { index: 0, name: '처마 밑', lesson: '그림자가 시진에 따라 돌아갑니다' },
  { index: 1, name: '화분', lesson: '화분을 밀어 그림자 만들기' },
  { index: 2, name: '흐르는 구름', lesson: '구름 그림자가 바람에 흘러갑니다' },
  { index: 3, name: '물독', lesson: '더 높은 그림자' },
];
