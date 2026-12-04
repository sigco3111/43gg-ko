/**
 * 静态内容：四件家伙、三档难度、三折戏、曲牌、带教步骤与锣鼓经乐句库。
 * 乐句为本游戏参照传统锣鼓经「板眼」结构原创编排，不逐字照搬任何现成曲谱。
 */
import type { BoonId, BossKind, Difficulty, Lane } from './types.ts';

/** 0 板 · 1 鼓 · 2 锣 · 3 钹 */
export const LANE_COUNT = 4;
export const LANE_NAMES = ['판', '북', '징', '바라'] as const;
export const LANE_MOVES = ['찌르기', '쪼개기', '등장 자세', '막기'] as const;
export const LANE_KEYS = ['D', 'F', 'J', 'K'] as const;
export const LANE_DAMAGE = [10, 16, 14, 12] as const;
export const LANE_POISE = [4, 12, 18, 6] as const;

/** 杀气只会从钹道上冲过来：钹就是「架」 */
export const KILL_LANE: Lane = 3;
export const KILL_DAMAGE = 30;
export const KILL_POISE = 26;
export const ROLL_TICK = 0.14;
export const ROLL_TICK_DAMAGE = 5;

export interface DifficultyDef {
  label: string;
  note: string;
  /** 板式速度倍率 */
  tempo: number;
  /** 正板（完美）判定半窗（秒） */
  perfect: number;
  /** 合拍（好）判定半窗（秒） */
  good: number;
  /** 鼓点在台上露面的时长（秒） */
  approach: number;
  heroHp: number;
  /** 一道杀气打实了掉多少气血 */
  killDamage: number;
  /** 隔几小节必来一句带杀气的乐句 */
  killEvery: number;
  bossHp: number;
  cheer: number;
  /** 稀疏化：eighths 只留八分位，half 砍掉一半十六分，none 原谱 */
  thin: 'eighths' | 'half' | 'none';
  /** 同一件家伙两击之间至少隔几拍（十六分位） */
  minGap: number;
  /** 漏几板就逼出一道杀气 */
  anger: number;
  maxTier: 1 | 2 | 3;
}

export const DIFFICULTY_DEFS: Record<Difficulty, DifficultyDef> = {
  casual: {
    label: '쉬움',
    note: '박자 형식이 느리고 북점이 드물며 판정이 넓어 박을 놓쳐도 잘 맞지 않습니다',
    tempo: 0.88,
    perfect: 0.075,
    good: 0.15,
    approach: 1.9,
    heroHp: 140,
    killDamage: 16,
    killEvery: 5,
    bossHp: 0.6,
    cheer: 1.25,
    thin: 'eighths',
    minGap: 4,
    anger: 8,
    maxTier: 2,
  },
  standard: {
    label: '표준',
    note: '처음 하기에 추천: 원보 박자, 살기는 구절마다',
    tempo: 1,
    perfect: 0.055,
    good: 0.11,
    approach: 1.5,
    heroHp: 110,
    killDamage: 22,
    killEvery: 5,
    bossHp: 0.9,
    cheer: 1,
    thin: 'half',
    minGap: 2,
    anger: 6,
    maxTier: 3,
  },
  master: {
    label: '마스터',
    note: '박자 형식이 빠르고 16분음표가 끊이지 않으며 살기가 더 빽빽해 박을 놓치면 곧바로 반격이 옵니다',
    tempo: 1.08,
    perfect: 0.04,
    good: 0.085,
    approach: 1.2,
    heroHp: 80,
    killDamage: 30,
    killEvery: 3,
    bossHp: 1.2,
    cheer: 0.9,
    thin: 'none',
    minGap: 2,
    anger: 4,
    maxTier: 3,
  },
};

export const DIFFICULTY_ORDER: Difficulty[] = ['casual', 'standard', 'master'];

export interface ActDef {
  title: string;
  place: string;
  boss: BossKind;
  hp: number;
  poise: number;
  /** 三段的板式速度 */
  bpm: [number, number, number];
  /** 三段各自取哪一档乐句 */
  tier: [1 | 2 | 3, 1 | 2 | 3, 1 | 2 | 3];
}

export const ACTS: ActDef[] = [
  { title: '순산', place: '첫 마당', boss: 'yaksha', hp: 8000, poise: 320, bpm: [88, 104, 120], tier: [1, 1, 2] },
  { title: '반사', place: '둘째 마당', boss: 'serpent', hp: 10500, poise: 400, bpm: [100, 120, 140], tier: [1, 2, 2] },
  { title: '붕려', place: '셋째 마당', boss: 'peng', hp: 14000, poise: 500, bpm: [112, 134, 156], tier: [2, 2, 3] },
];

export const BOSS_NAMES: Record<BossKind, string> = {
  dummy: '연습용 목말뚝',
  yaksha: '순산 야차',
  serpent: '청린 구렁이',
  peng: '금시 붕왕',
};

/** 板式名：速度越快叫得越急 */
export function boardName(bpm: number): string {
  if (bpm < 96) return '느린 박';
  if (bpm < 122) return '원박';
  if (bpm < 146) return '빠른 박';
  return '급박';
}

export interface BoonDef {
  name: string;
  text: string;
  max: number;
}

export const BOON_DEFS: Record<BoonId, BoonDef> = {
  heavy: { name: '중추', text: '북과 긴 망치의 피해가 3할 오릅니다', max: 2 },
  crisp: { name: '경쾌한 판', text: '판의 피해가 4할 오르고 명중 시 갈채를 더 쌓습니다', max: 2 },
  gong: { name: '금징', text: '징이 자세를 두 배로 깎고 방어 파괴가 반 더 오래갑니다', max: 1 },
  cymbal: { name: '쌍바라', text: '살기를 막아 내면 체력을 회복합니다', max: 2 },
  steady: { name: '안정 박', text: '단마다 첫 번째 놓친 박은 콤보를 끊지 않습니다', max: 1 },
  tight: { name: '급한 박', text: '급급풍이 네 박 늘고 피해가 1할 더 오릅니다', max: 1 },
  broad: { name: '넓은 박', text: '판정 범위가 2할 넓어집니다', max: 2 },
  guard: { name: '호신 갑옷', text: '마당마다 시작에 호신 한 겹이 있어 살기를 한 번 막아 줍니다', max: 1 },
  cheer: { name: '환호', text: '갈채 축적이 3할 빨라집니다', max: 2 },
};

export const BOON_IDS = Object.keys(BOON_DEFS) as BoonId[];

export interface TutorialStep {
  title: string;
  desktop: string;
  touch: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: '시험 망치',
    desktop: 'D, F, J, K를 한 번씩 쳐서 네 악기를 모두 울리세요.',
    touch: '무대 입구의 판, 북, 징, 바라를 한 번씩 눌러 네 악기를 모두 울리세요.',
  },
  {
    title: '박 치기',
    desktop: '북점이 선에 닿을 때 해당 키를 치고 박자에 맞게 4개를 맞히세요. 긴 막대는 긴 망치이니 누른 채 놓지 마세요.',
    touch: '북점이 선에 닿을 때 해당 악기를 누르고 박자에 맞게 4개를 맞히세요. 긴 막대는 긴 망치이니 누른 채 놓지 마세요.',
  },
  {
    title: '살기 막기',
    desktop: '붉은 살기가 날아올 때 K (바라)로 막으세요.',
    touch: '붉은 살기가 날아올 때 바라를 눌러 막으세요.',
  },
  {
    title: '만당 갈채',
    desktop: '갈채가 가득 찼습니다. Space로 환호해 급급풍 한 대목을 시작하세요.',
    touch: '갈채가 가득 찼습니다. 「환호」를 눌러 급급풍 한 대목을 시작하세요.',
  },
];

/**
 * 乐句库。每小节 16 个十六分位，空格分隔：
 * `.` 空拍 · `1` 板 · `2` 鼓 · `3` 锣 · `4` 钹 · 两位数字为双槌齐奏 ·
 * `K` 杀气（钹道）· `R1`..`R4` 长锤起手，后面的 `=` 是按住的长度。
 */
export interface Phrase {
  id: string;
  name: string;
  tier: 1 | 2 | 3;
  bars: string[];
  kill: boolean;
}

export const PHRASES: Phrase[] = [
  { id: 'qitou', name: '시작', tier: 1, kill: false, bars: ['2 . . . 1 . . . 3 . . . 4 . . .'] },
  { id: 'sijitou', name: '사격두', tier: 1, kill: false, bars: ['2 . 1 . 3 . . . 4 . 3 . 1 . . .'] },
  { id: 'chongtou', name: '충두', tier: 1, kill: false, bars: ['1 . 2 . 1 . 2 . 3 . . . 4 . . .'] },
  { id: 'choutou', name: '추두', tier: 1, kill: false, bars: ['2 . . 1 . . 2 . 3 . . . 4 . 1 .'] },
  { id: 'changchui', name: '긴 망치', tier: 1, kill: false, bars: ['R2 = = = = = = = 3 . . . 4 . . .'] },
  { id: 'jiaoban', name: '규판', tier: 1, kill: true, bars: ['1 . 2 . 3 . . . K . . . 4 . 3 .'] },
  { id: 'shoutou', name: '수두', tier: 1, kill: false, bars: ['2 . 1 . 3 . 4 . 13 . . . . . . .'] },

  { id: 'jijifeng', name: '급급풍', tier: 2, kill: false, bars: ['2 1 2 1 2 1 2 1 3 . 4 . 2 1 2 1'] },
  { id: 'gunxiuqiu', name: '곤수구', tier: 2, kill: false, bars: ['R2 = = = 1 . 2 . R1 = = = 3 . 4 .'] },
  { id: 'dieban', name: '첩판', tier: 2, kill: false, bars: ['2 . 1 2 . 1 2 . 3 . 4 3 . 4 . .'] },
  { id: 'shuangjiaoban', name: '쌍규판', tier: 2, kill: true, bars: ['K . . . 4 . 3 . K . . . 2 . 1 .'] },
  { id: 'guomen', name: '과문', tier: 2, kill: false, bars: ['2 2 . 1 1 . 3 3 . 4 4 . 13 . . .'] },
  { id: 'luanchui', name: '난추', tier: 2, kill: false, bars: ['1 2 3 4 1 2 3 4 2 . 3 . 14 . . .'] },

  { id: 'sibian', name: '사변', tier: 3, kill: false, bars: ['R1 = = = = = = = R2 = = = = = = ='] },
  { id: 'santonggu', name: '삼통고', tier: 3, kill: true, bars: ['2 2 2 . 2 2 2 . 13 . 4 . K . . .'] },
  { id: 'fenghuolun', name: '풍화륜', tier: 3, kill: true, bars: ['2 1 3 1 4 1 3 1 2 1 3 1 4 . K .'] },
  { id: 'shousha', name: '수살', tier: 3, kill: true, bars: ['K . K . 4 . 3 . 2 2 2 2 13 . . .'] },
];

/** 带教局固定轮播：保证杀气与长锤都会出现 */
export const TRAINING_PHRASE_IDS = ['qitou', 'jiaoban', 'changchui', 'sijitou'];

export const PHRASE_BY_ID: ReadonlyMap<string, Phrase> = new Map(PHRASES.map((p) => [p.id, p]));
