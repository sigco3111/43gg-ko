import type { LevelDef } from './types.ts';

/**
 * 二十道关卡。每关的 par（最少步数）由 engine.test.ts 用求解器逐一校验；
 * 带花盆、水缸的关必须推动才能过，带流云的关没有云影就过不去。
 *
 * 地图字符见 LevelDef.map 的注释。第 0 行通常是正房的屋檐（常阴）。
 */
export const LEVELS: ReadonlyArray<LevelDef> = [
  /* ---------------- 第一章 · 檐下 ---------------- */
  {
    id: 'yan-xia',
    chapter: 0,
    name: '처마 밑',
    note: '고양이는 그림자 속으로만 걷습니다. 먼저 회화나무 그림자에 들어간 뒤 해가 서쪽으로 기울기를 기다리면 그림자가 길어집니다.',
    startPhase: 3,
    map: ['c===...', '..l....', '..T....', '......F'],
    par: 9,
  },
  {
    id: 'wu-ying',
    chapter: 0,
    name: '정오 그림자',
    note: '오시에는 그림자가 북쪽을 향하고 물건보다 한 칸 짧습니다. 석돈은 정오에 그림자가 없습니다.',
    map: ['.c====', '.~.s..', '.....l', '.....F', '....b.'],
    par: 7,
  },
  {
    id: 'fen-qiang',
    chapter: 0,
    name: '흰 담',
    note: '진시와 신시의 그림자는 물건보다 한 칸 길고, 사시와 미시는 물건과 같은 길이입니다.',
    map: ['====c..', '...w...', '......b', '.ww....', '.s.b...', '....F..'],
    par: 9,
  },
  {
    id: 'shi-deng',
    chapter: 0,
    name: '석등',
    note: '해를 기다리기 전에, 다음 시진에도 그늘인 곳에 먼저 서세요. 미리보기의 작은 발자국이 바로 그런 칸입니다.',
    map: ['..====c', '...h...', '.....ww', 's..T~..', '.l..~..', '..F..l.'],
    par: 11,
  },
  {
    id: 'huai-yin',
    chapter: 0,
    name: '회화나무 그늘',
    note: '오전에는 그림자가 서쪽을, 오후에는 동쪽을 향합니다. 정오가 가장 힘드니 미리 디딜 곳을 찾아 두세요.',
    map: ['=====c=', '.~..T..', '..Tr...', '.T.....', '....T..', 'T......', '...TF..'],
    par: 15,
  },

  /* ---------------- 第二章 · 花盆 ---------------- */
  {
    id: 'mo-li',
    chapter: 1,
    name: '재스민',
    note: '화분을 이고 한 걸음 걸으면 밀 수 있고, 화분의 그림자도 따라서 움직입니다.',
    map: ['=c....', '..~r..', '....w.', '.w.o..', '.wr..F'],
    par: 8,
  },
  {
    id: 'yue-ji',
    chapter: 1,
    name: '월계화',
    note: '화분은 한 칸 높이라 정오에는 그림자가 없습니다. 밀기 전에 오후에 그림자가 어디로 드리울지 생각하세요.',
    map: ['=c==..', '...r..', 'r.o..l', '.T....', '.....~', '..F..~'],
    par: 12,
  },
  {
    id: 'shuang-pen',
    chapter: 1,
    name: '쌍화분',
    note: '잘못 밀면 되돌릴 수 있으니 편하게 시도하세요.',
    map: ['=c====.', '.o.l...', '..o...r', '.......', '....wTF'],
    par: 13,
  },
  {
    id: 'pen-jing',
    chapter: 1,
    name: '분재',
    note: '화분을 담 모퉁이나 물가로 밀면 되돌릴 수 없습니다.',
    map: ['c====..', '....l..', '.o.o...', '...T..F'],
    par: 19,
  },
  {
    id: 'man-ting-fang',
    chapter: 1,
    name: '뜰 가득 향기',
    note: '화분 세 개, 서늘한 오솔길 하나.',
    map: ['.=====c', '..o.s..', '.......', '.w...o.', '.w..o..', '~.h..b.', '~....F.'],
    par: 25,
  },

  /* ---------------- 第三章 · 流云 ---------------- */
  {
    id: 'fu-yun',
    chapter: 2,
    name: '뜬구름',
    note: '구름 그림자는 해를 따르지 않습니다. 한 시진마다 화살표 방향으로 한 칸씩 흘러갑니다.',
    map: ['.=c====', '...b...', '.h.....', '......F'],
    clouds: [{ cells: [[0, 0], [1, 0], [1, 1]], origin: [0, 3], drift: [1, 0] }],
    par: 11,
  },
  {
    id: 'yun-jiao',
    chapter: 2,
    name: '구름 발',
    note: '구름 그림자 아래를 따라가면 햇볕 마당을 건너게 해 줍니다.',
    map: ['===c===', '...l...', '.l.....', '...rw..', '......F'],
    clouds: [{ cells: [[0, 0], [1, 0], [0, 1], [1, 1]], origin: [0, 4], drift: [1, 0] }],
    par: 13,
  },
  {
    id: 'yun-pen',
    chapter: 2,
    name: '구름과 화분',
    note: '구름이 남쪽으로 흐르니, 화분이 첫 구간 길을 놓아 줍니다.',
    map: ['======c', '....o..', '..b.r..', '...T...', '.......', '...F...'],
    clouds: [{ cells: [[0, 0], [1, 0], [1, 1]], origin: [4, 2], drift: [0, 1] }],
    par: 12,
  },
  {
    id: 'xing-yun',
    chapter: 2,
    name: '흐르는 구름',
    note: '구름이 오기 전에 디딜 그림자를 먼저 준비하세요.',
    map: ['c======', 'w....o.', '...ol..', '.......', '.......', '...F...', '..b....'],
    clouds: [{ cells: [[0, 0], [1, 0], [2, 0], [1, 1]], origin: [5, 4], drift: [0, 1] }],
    par: 18,
  },
  {
    id: 'feng-qi',
    chapter: 2,
    name: '바람이 일다',
    note: '구름 두 조각, 하나는 남쪽으로 하나는 동쪽으로.',
    map: ['..===c=', '...o..l', '...o...', '.......', '.......', '.....T.', '.....~F'],
    clouds: [
      { cells: [[0, 0], [1, 0], [1, 1]], origin: [4, -1], drift: [0, 1] },
      { cells: [[0, 0], [1, 0], [2, 0]], origin: [1, -1], drift: [1, 0] },
    ],
    par: 23,
  },

  /* ---------------- 第四章 · 水缸 ---------------- */
  {
    id: 'da-gang',
    chapter: 3,
    name: '큰 독',
    note: '물독은 두 칸 높이라 정오에도 한 칸의 그림자를 드리웁니다.',
    map: ['===c===', '....l..', '..v....', 'l.l....', '.......', '....F..'],
    par: 12,
  },
  {
    id: 'gang-bian',
    chapter: 3,
    name: '독 옆',
    note: '화분과 물독이 함께 막고 있으면 어느 쪽도 밀 수 없습니다.',
    map: ['==c==..', '..o..b.', '.v...~.', 'l....~.', '.wwwF~.'],
    par: 16,
  },
  {
    id: 'gang-yun',
    chapter: 3,
    name: '독 그림자와 구름',
    note: '구름 한 조각이 서쪽에서 흘러옵니다.',
    map: ['====c=.', '..v...b', '...b...', '..~....', '.......', '..s.b..', '.....F.'],
    clouds: [{ cells: [[0, 0], [1, 0], [0, 1], [1, 1]], origin: [-2, 4], drift: [1, 0] }],
    par: 17,
  },
  {
    id: 'chi-qi',
    chapter: 3,
    name: '늦잠',
    note: '늦잠을 자서 이날은 사시부터 시작합니다.',
    startPhase: 1,
    map: ['=c==...', '.o...w.', '~...vw.', '.....w.', '.......', '.......', '.l..hF.'],
    par: 18,
  },
  {
    id: 'cun-yin',
    chapter: 3,
    name: '촌음',
    note: '한 자 구슬은 보배가 아니고, 한 치 시간을 다툰다.',
    map: ['===c==.', '..v...T', '.o.b.~.', '.....o.', '.......', '.......', '.......', '..F....'],
    clouds: [{ cells: [[0, 0], [1, 0], [0, 1], [1, 1]], origin: [-1, 4], drift: [0, -1] }],
    par: 26,
  },
];

export const LEVEL_IDS: ReadonlyArray<string> = LEVELS.map((level) => level.id);

export function levelIndexById(id: string | null | undefined): number {
  if (!id) return -1;
  return LEVELS.findIndex((level) => level.id === id);
}

/**
 * 关卡解锁：前两关始终开放；之后可以先跳过一道未解的关继续往下玩，避免卡死在一关上。
 */
export function isLevelUnlocked(index: number, solvedIds: ReadonlySet<string>): boolean {
  if (index < 2) return true;
  let unsolvedBefore = 0;
  for (let i = 0; i < index; i++) {
    if (!solvedIds.has(LEVELS[i].id)) unsolvedBefore++;
  }
  return unsolvedBefore < 2;
}
