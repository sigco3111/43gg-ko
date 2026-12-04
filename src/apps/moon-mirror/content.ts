import type {
  DifficultyDef,
  DifficultyTier,
  Emitter,
  Flower,
  LevelDef,
  LightPiece,
  MirrorOrientation,
  Portal,
  PuzzleAction,
  Wall,
} from './types.ts';
import { LIGHT_CYAN, LIGHT_GOLD, LIGHT_ROSE } from './types.ts';

export const DIFFICULTY_DEFS: Record<DifficultyTier, DifficultyDef> = {
  casual: {
    id: 'casual',
    label: '쉬움',
    description: '단계 여유가 더 많고 빛 찾기 힌트가 세 번이라 밤 정원을 천천히 감상하기 좋습니다.',
    extraMoves: 8,
    hints: 3,
  },
  standard: {
    id: 'standard',
    label: '표준',
    description: '최적해 외에 세 단계 여유와 힌트 한 번을 남겨 둡니다.',
    extraMoves: 3,
    hints: 1,
  },
  master: {
    id: 'master',
    label: '마스터',
    description: '달빛이 최적해를 걷기에 딱 맞고 힌트는 없으며 취소는 계속 쓸 수 있습니다.',
    extraMoves: 0,
    hints: 0,
  },
};

const emitter = (
  id: string,
  r: number,
  c: number,
  dir: Emitter['dir'],
  color: number,
): Emitter => ({ id, r, c, dir, color });

const flower = (id: string, r: number, c: number, color: number): Flower => ({
  id,
  r,
  c,
  color,
});

const mirror = (
  id: string,
  r: number,
  c: number,
  orientation: MirrorOrientation,
  movable = true,
): LightPiece => ({ id, kind: 'mirror', r, c, orientation, movable, rotatable: true });

const splitter = (id: string, r: number, c: number): LightPiece => ({
  id,
  kind: 'splitter',
  r,
  c,
  orientation: 0,
  movable: false,
  rotatable: false,
});

const wall = (r: number, c: number, variant: Wall['variant'] = 'stone'): Wall => ({
  r,
  c,
  variant,
});

const portal = (id: string, pairId: string, r: number, c: number): Portal => ({
  id,
  pairId,
  r,
  c,
});

const rotate = (pieceId: string): PuzzleAction => ({ kind: 'rotate', pieceId });
const move = (pieceId: string, r: number, c: number): PuzzleAction => ({
  kind: 'move',
  pieceId,
  to: { r, c },
});

const rowsCols = { rows: 6, cols: 6 };

export const LEVELS: LevelDef[] = [
  {
    ...rowsCols,
    id: 'first-light',
    index: 0,
    name: '첫 비춤',
    chapter: '월로포',
    subtitle: '은거울을 돌리고 달을 비추는 위치를 옮기세요',
    par: 2,
    emitters: [
      emitter('sun-a', 2, 0, 1, LIGHT_GOLD),
      emitter('sun-b', 4, 0, 1, LIGHT_CYAN),
    ],
    flowers: [flower('gold', 0, 2, LIGHT_GOLD), flower('cyan', 5, 3, LIGHT_CYAN)],
    walls: [wall(0, 5, 'bamboo'), wall(5, 5, 'bamboo')],
    portals: [],
    pieces: [mirror('a', 2, 2, 1, false), mirror('b', 4, 2, 1)],
    solution: [rotate('a'), move('b', 4, 3)],
  },
  {
    ...rowsCols,
    id: 'twin-dew',
    index: 1,
    name: '쌍이슬',
    chapter: '월로포',
    subtitle: '수정 무리가 들어온 빛을 두 날개로 나눕니다',
    par: 2,
    emitters: [emitter('source', 2, 0, 1, LIGHT_GOLD)],
    flowers: [flower('north', 0, 5, LIGHT_GOLD), flower('south', 5, 5, LIGHT_GOLD)],
    walls: [wall(0, 0), wall(5, 0), wall(3, 4, 'bamboo')],
    portals: [],
    pieces: [splitter('prism', 2, 2), mirror('a', 0, 2, 1, false), mirror('b', 5, 2, 0, false)],
    solution: [rotate('a'), rotate('b')],
  },
  {
    ...rowsCols,
    id: 'far-near',
    index: 2,
    name: '원근',
    chapter: '월로포',
    subtitle: '달 고리가 빛줄기를 반대편으로 보냅니다',
    par: 2,
    emitters: [
      emitter('gold-source', 0, 0, 1, LIGHT_GOLD),
      emitter('cyan-source', 5, 1, 0, LIGHT_CYAN),
    ],
    flowers: [flower('gold', 1, 5, LIGHT_GOLD), flower('cyan', 2, 4, LIGHT_CYAN)],
    walls: [wall(3, 3), wall(4, 0, 'bamboo')],
    portals: [portal('ring-a', 'ring-b', 0, 2), portal('ring-b', 'ring-a', 4, 4)],
    pieces: [mirror('a', 4, 5, 1, false), mirror('b', 2, 1, 1, false)],
    solution: [rotate('a'), rotate('b')],
  },
  {
    ...rowsCols,
    id: 'two-rivers',
    index: 3,
    name: '쌍류',
    chapter: '경파사',
    subtitle: '두 색 달빛이 각자 돌아갈 곳을 찾게 하세요',
    par: 3,
    emitters: [
      emitter('gold-source', 1, 0, 1, LIGHT_GOLD),
      emitter('cyan-source', 0, 5, 2, LIGHT_CYAN),
    ],
    flowers: [flower('gold', 4, 0, LIGHT_GOLD), flower('cyan', 3, 1, LIGHT_CYAN)],
    walls: [wall(0, 2), wall(5, 4, 'bamboo')],
    portals: [],
    pieces: [mirror('a', 1, 2, 0), mirror('b', 3, 5, 1), mirror('c', 4, 2, 1)],
    solution: [rotate('a'), rotate('b'), rotate('c')],
  },
  {
    ...rowsCols,
    id: 'moving-stars',
    index: 4,
    name: '이성',
    chapter: '경파사',
    subtitle: '은거울은 빈 칸 사이를 한 칸씩 옮길 수 있습니다',
    par: 4,
    emitters: [
      emitter('gold-source', 2, 0, 1, LIGHT_GOLD),
      emitter('cyan-source', 5, 5, 0, LIGHT_CYAN),
    ],
    flowers: [flower('gold', 0, 3, LIGHT_GOLD), flower('cyan', 4, 2, LIGHT_CYAN)],
    walls: [wall(0, 0), wall(1, 4, 'bamboo'), wall(3, 2)],
    portals: [],
    pieces: [mirror('a', 2, 1, 1), mirror('b', 4, 5, 0)],
    solution: [move('a', 2, 2), move('a', 2, 3), rotate('a'), rotate('b')],
  },
  {
    ...rowsCols,
    id: 'color-chorus',
    index: 5,
    name: '화광',
    chapter: '경파사',
    subtitle: '두 색이 한 송이 꽃에 함께 닿아야 새 색이 깨어납니다',
    par: 3,
    emitters: [
      emitter('gold-source', 0, 0, 2, LIGHT_GOLD),
      emitter('cyan-source', 5, 5, 0, LIGHT_CYAN),
      emitter('rose-source', 0, 2, 2, LIGHT_ROSE),
    ],
    flowers: [flower('chorus', 2, 4, LIGHT_GOLD | LIGHT_CYAN), flower('rose', 4, 0, LIGHT_ROSE)],
    walls: [wall(0, 5), wall(5, 0, 'bamboo')],
    portals: [],
    pieces: [mirror('a', 2, 0, 0, false), mirror('b', 2, 5, 0, false), mirror('c', 4, 2, 1, false)],
    solution: [rotate('a'), rotate('b'), rotate('c')],
  },
  {
    ...rowsCols,
    id: 'echo-court',
    index: 6,
    name: '메아리 정원',
    chapter: '천심대',
    subtitle: '분광, 도약, 이동이 한 밤 정원에서 만납니다',
    par: 3,
    emitters: [
      emitter('gold-source', 0, 0, 1, LIGHT_GOLD),
      emitter('cyan-source', 5, 0, 0, LIGHT_CYAN),
    ],
    flowers: [
      flower('north', 1, 1, LIGHT_GOLD),
      flower('south', 4, 1, LIGHT_GOLD),
      flower('cyan', 2, 4, LIGHT_CYAN),
    ],
    walls: [wall(0, 4, 'bamboo'), wall(5, 5)],
    portals: [portal('ring-a', 'ring-b', 0, 2), portal('ring-b', 'ring-a', 3, 3)],
    pieces: [
      splitter('prism', 3, 5),
      mirror('a', 1, 5, 0, false),
      mirror('b', 4, 5, 1, false),
      mirror('c', 3, 0, 0),
    ],
    solution: [rotate('a'), rotate('b'), move('c', 2, 0)],
  },
  {
    ...rowsCols,
    id: 'three-colors',
    index: 7,
    name: '삼휘',
    chapter: '천심대',
    subtitle: '금, 청, 주홍 세 색이 하나로 모여 달빛 흰 꽃을 피웁니다',
    par: 3,
    emitters: [
      emitter('gold-source', 0, 0, 2, LIGHT_GOLD),
      emitter('cyan-source', 5, 5, 0, LIGHT_CYAN),
      emitter('rose-source', 0, 3, 2, LIGHT_ROSE),
    ],
    flowers: [flower('white', 3, 3, LIGHT_GOLD | LIGHT_CYAN | LIGHT_ROSE)],
    walls: [wall(1, 5), wall(5, 1, 'bamboo')],
    portals: [],
    pieces: [mirror('a', 2, 0, 1), mirror('b', 4, 5, 0)],
    solution: [move('a', 3, 0), move('b', 3, 5), rotate('b')],
  },
  {
    ...rowsCols,
    id: 'full-moon',
    index: 8,
    name: '보름달',
    chapter: '천심대',
    subtitle: '모든 빛길이 같은 달 아래 하나로 모이게 하세요',
    par: 4,
    emitters: [
      emitter('gold-source', 0, 0, 2, LIGHT_GOLD),
      emitter('cyan-source', 5, 5, 0, LIGHT_CYAN),
      emitter('rose-source', 0, 2, 2, LIGHT_ROSE),
      emitter('twin-source', 4, 0, 1, LIGHT_GOLD),
    ],
    flowers: [
      flower('white', 2, 2, LIGHT_GOLD | LIGHT_CYAN | LIGHT_ROSE),
      flower('north', 3, 0, LIGHT_GOLD),
      flower('south', 5, 0, LIGHT_GOLD),
    ],
    walls: [wall(0, 5), wall(5, 3, 'bamboo')],
    portals: [],
    pieces: [
      mirror('a', 1, 0, 1),
      mirror('b', 2, 5, 0, false),
      splitter('prism', 4, 2),
      mirror('c', 3, 2, 0, false),
      mirror('d', 5, 2, 1, false),
    ],
    solution: [move('a', 2, 0), rotate('b'), rotate('c'), rotate('d')],
  },
];

export const LEVELS_BY_ID = Object.fromEntries(LEVELS.map((level) => [level.id, level])) as Record<
  string,
  LevelDef
>;

export const CHAPTERS = Array.from(new Set(LEVELS.map((level) => level.chapter)));
