import type { ComponentType } from 'react';

export type AppRuntimeKind = 'react-lazy' | 'iframe';

export type AppAccent = 'amber' | 'cyan' | 'emerald' | 'rose';

export type AppCategory =
  | 'strategy'
  | 'action'
  | 'incremental'
  | 'racing'
  | 'puzzle'
  | 'roguelike'
  | 'rhythm'
  | 'simulation'
  | 'arcade';

export const APP_CATEGORY_ORDER: ReadonlyArray<AppCategory> = [
  'strategy',
  'action',
  'incremental',
  'racing',
  'puzzle',
  'roguelike',
  'rhythm',
  'simulation',
  'arcade',
];

export const APP_CATEGORY_LABELS: Record<AppCategory, string> = {
  strategy: '전략',
  action: '액션',
  incremental: '방치형',
  racing: '레이싱',
  puzzle: '퍼즐',
  roguelike: '로그라이크',
  rhythm: '리듬',
  simulation: '시뮬레이션',
  arcade: '아케이드',
};

export interface WorkspaceAppEntry {
  /** Stable slug used in URL routing (`?app=<id>`) and directory naming */
  id: string;
  /** Primary display title shown on the Home Hub card and top nav bar */
  title: string;
  /** Concise secondary label */
  subtitle: string;
  /** Short description for the Home Hub card */
  description: string;
  /** Creator credited on the Home Hub card (GitHub handle or display name) */
  author: string;
  /** AI model(s) used to build the game, credited on the Home Hub card, e.g. `Gemini 4 Carbon` */
  model: string;
  /**
   * Author-written selling points shown on the card footer (joined with " · "), e.g.
   * `['单局 3 分钟', '物理连锁', '触屏可玩']`. Keep it to 2–3 short items so it fits one line.
   */
  highlights: string[];
  /** Stack badge shown on the card */
  techLabel: string;
  /** Compact feature descriptors */
  tags: string[];
  /** Functional domain category for directory filtering */
  category: AppCategory;
  /** Visual accent token */
  accent: AppAccent;
  /** Runtime isolation strategy */
  kind: AppRuntimeKind;
  /** Lazy dynamic importer for React sub-apps (`kind: 'react-lazy'`) */
  loader?: () => Promise<{ default: ComponentType }>;
  /** Relative HTML entry path for isolated static/sandboxed apps (`kind: 'iframe'`) */
  entryPath?: string;
  /** Repository directory where the app lives */
  sourceDir: string;
  /**
   * Date the game went live (`YYYY-MM-DD`). Drives the hub's「最新」sort.
   * APP_REGISTRY is append-only in this order: add new games at the END of the list.
   * Registry order is NOT the hub display order (the hub shuffles daily by default).
   */
  addedAt: string;
}

/**
 * Single registration list for all games hosted inside the 43gg 大游戏 portal shell.
 *
 * Adding a new game:
 * - React game: place component under `src/apps/<slug>/`, then add one entry with `kind: 'react-lazy'` and `loader`.
 * - Static HTML/JS game: place folder under `apps/<slug>/` with `index.html`, then add one entry with `kind: 'iframe'` and `entryPath`.
 * The 43gg HomeHub automatically derives category tabs, search indexing, grid/list layout, and a procedural cover fallback.
 * Always append new entries at the end (sorted by `addedAt`); the hub decides display order on its own
 * (daily per-visitor shuffle by default, or newest first), so moving an entry up does not promote it.
 */
export const APP_REGISTRY: WorkspaceAppEntry[] = [
  {
    id: 'chrono-stage',
    title: 'CHRONO STAGE',
    subtitle: '3D 사실주의 월드 랠리 챔피언십',
    description: '여섯 개 월드 스테이지, WRC 챔피언십 모드, 4륜 서스펜션 물리와 시퀀셜 수동 변속.',
    author: 'JerryLiu369',
    model: 'Gemini 4 Carbon',
    highlights: ['4단계 코드라이버 튜토리얼', '페이스노트 도해', '3단계 난이도'],
    techLabel: '3D 레이싱',
    tags: ['사실적 레이싱'],
    category: 'racing',
    accent: 'amber',
    kind: 'react-lazy',
    loader: () => import('./chrono-stage/ChronoStageApp.tsx'),
    sourceDir: 'src/apps/chrono-stage',
    addedAt: '2026-11-11',
  },
  {
    id: 'lucky-landlord',
    title: '길성 임대왕',
    subtitle: '데스크톱 월세 수금 빌드 게임',
    description: '4×5 장부 운영, 칸 인테리어, 3장 합성 별 승급 빌드.',
    author: 'JerryLiu369',
    model: 'Gemini 4 Carbon',
    highlights: ['4단계 실전 튜토리얼', '다단계 난이도', '전체 도감'],
    techLabel: '전략 빌드',
    tags: ['데스크톱 전략'],
    category: 'strategy',
    accent: 'rose',
    kind: 'react-lazy',
    loader: () => import('./lucky-landlord/LuckyLandlordApp.tsx'),
    sourceDir: 'src/apps/lucky-landlord',
    addedAt: '2026-11-11',
  },
  {
    id: 'astral-orrery',
    title: '천추혼의',
    subtitle: '태엽 별궤도 공명 방치형 공방',
    description: '오요 자오선 교차, 12성궁 프리즘 빌드, 합삭 연주 팩토리얼 폭발, 성반 환생.',
    author: 'JerryLiu369',
    model: 'Gemini 4 Carbon',
    highlights: ['5단계 실전 튜토리얼', '3차원 성반 설명서', '데스크톱 / 터치 양쪽 지원'],
    techLabel: '물리 방치형',
    tags: ['방치 빌드'],
    category: 'incremental',
    accent: 'amber',
    kind: 'react-lazy',
    loader: () => import('./astral-orrery/AstralOrreryApp.tsx'),
    sourceDir: 'src/apps/astral-orrery',
    addedAt: '2026-11-12',
  },
  {
    id: 'ink-blade',
    title: '묵인: 일섬',
    subtitle: '수묵 순간이동 패링 검극 액션 공방',
    description: '심안 슬로모션 칼길 추론, 처치 즉시 일섬 갱신, 찰나 패링 방어 파괴, 열두 칼 새김 비전.',
    author: 'JerryLiu369',
    model: 'Gemini 4 Carbon',
    highlights: ['3단계 실전 튜토리얼', '3단계 난이도', '가상 조이스틱 터치 조작'],
    techLabel: '순간이동 액션',
    tags: ['검극 액션'],
    category: 'action',
    accent: 'rose',
    kind: 'react-lazy',
    loader: () => import('./ink-blade/InkBladeApp.tsx'),
    sourceDir: 'src/apps/ink-blade',
    addedAt: '2026-11-12',
  },
  {
    id: 'xuanji-breach',
    title: '선기파진',
    subtitle: '청동 나침반 이성 · 전체 공개 입체 모래판 전략 게임',
    description: '청동 신기 셋의 협동, 중앙 선기 내환 90° 회전으로 적 탄도 꺾기, 수맥 전도와 지형 연쇄 결정타.',
    author: 'JerryLiu369',
    model: 'Gemini 4 Carbon',
    highlights: ['4단계 실전 가이드', '3단계 난이도', '키보드·마우스 / 터치 양쪽 지원'],
    techLabel: '모래판 전략',
    tags: ['전략 시뮬레이션'],
    category: 'strategy',
    accent: 'emerald',
    kind: 'react-lazy',
    loader: () => import('./xuanji-breach/XuanjiBreachApp.tsx'),
    sourceDir: 'src/apps/xuanji-breach',
    addedAt: '2026-11-12',
  },
  {
    id: 'meridian-rails',
    title: '경위철도',
    subtitle: '유럽 철도 연결 · 싱글 대전',
    description: '같은 색 객차 카드를 모아 철도를 놓고, 터널을 뚫고 여객선을 띄우고 역을 세워 손에 든 승차권의 도시들을 이으세요. 1~4명의 컴퓨터 상대와 노선망을 겨룹니다.',
    author: 'JerryLiu369',
    model: 'Claude Opus 5.5',
    highlights: ['3단계 실전 안내', '3단계 컴퓨터 난이도', '터치 재확인'],
    techLabel: '영토 전략',
    tags: ['철도 계획', '노선 연결', '싱글 대전'],
    category: 'strategy',
    accent: 'amber',
    kind: 'react-lazy',
    loader: () => import('./meridian-rails/MeridianRailsApp.tsx'),
    sourceDir: 'src/apps/meridian-rails',
    addedAt: '2026-11-13',
  },
  {
    id: 'fangcun-realms',
    title: '방촌산하',
    subtitle: '작은 타일로 산하를 맞추기 · 한 화면 다인/AI 대전',
    description: '타일을 하나씩 맞춰 성곽, 역참길, 사찰과 밭을 만들고 수하를 보내 땅을 차지하세요. 11개 규칙 모듈을 자유롭게 조합하며 2~6명의 사람과 컴퓨터가 한 화면에서 맞붙습니다.',
    author: 'JerryLiu369',
    model: 'Claude Opus 5.5',
    highlights: ['한 화면 다인/AI 혼전', '11개 규칙 모듈', '3단계 실전 안내'],
    techLabel: '타일 맞추기',
    tags: ['타일 맞추기', '영역 장악', '한 화면 다인', '싱글 대전'],
    category: 'strategy',
    accent: 'emerald',
    kind: 'react-lazy',
    loader: () => import('./fangcun-realms/FangcunRealmsApp.tsx'),
    sourceDir: 'src/apps/fangcun-realms',
    addedAt: '2026-11-13',
  },
  {
    id: 'inch-of-shade',
    title: '촌음',
    subtitle: '해시계 빛과 그림자 · 주황 고양이는 그늘만 걷는 퍼즐',
    description: '시간을 밀어 그림자의 방향을 돌리고, 화분을 밀고 구름 그림자를 빌려 주황 고양이가 그늘을 밟으며 해지기 전에 말린 생선을 물어 오게 하세요.',
    author: 'JerryLiu369',
    model: 'Claude Opus 5.5',
    highlights: ['20단계 퍼즐', '4단계 실전 가이드', '3단계 난이도'],
    techLabel: '빛과 그림자 퍼즐',
    tags: ['두뇌 퍼즐', '상자 밀기'],
    category: 'puzzle',
    accent: 'amber',
    kind: 'react-lazy',
    loader: () => import('./inch-of-shade/InchOfShadeApp.tsx'),
    sourceDir: 'src/apps/inch-of-shade',
    addedAt: '2026-11-13',
  },
  {
    id: 'moon-mirror',
    title: '월경정',
    subtitle: '달빛 굴절 장치 · 9정원 광학 퍼즐',
    description: '은거울을 밀고 빛길을 꺾어, 분광·도약·삼색 합성으로 잠든 꽃방울을 깨우세요.',
    author: 'JerryLiu369',
    model: 'Kimi K3.1 Pro',
    highlights: ['9정원 수제 퍼즐', '실제 최적해 힌트', '3단계 난이도와 터치 미리보기'],
    techLabel: '광학 퍼즐',
    tags: ['광로 퍼즐', '스테이지'],
    category: 'puzzle',
    accent: 'cyan',
    kind: 'react-lazy',
    loader: () => import('./moon-mirror/MoonMirrorApp.tsx'),
    sourceDir: 'src/apps/moon-mirror',
    addedAt: '2026-11-13',
  },
  {
    id: 'mistlight-voyage',
    title: '안개바다 굴절',
    subtitle: '거울탑을 돌려 군도에 귀항길을 밝히세요',
    description: '작은 섬들 사이에서 두 가지 색 빛줄기를 반사·분기·합류시키고, 조수로 항로를 바꿔 열두 해역을 풀어내세요.',
    author: 'JerryLiu369',
    model: 'GPT 6 Astra',
    highlights: ['12개 광로 퍼즐', '조수와 이색 합광', '전체 판 인과 미리보기'],
    techLabel: '광로 퍼즐',
    tags: ['광로 퍼즐', '섬', '거울탑', '조수'],
    category: 'puzzle',
    accent: 'cyan',
    kind: 'react-lazy',
    loader: () => import('./mistlight-voyage/MistlightVoyageApp.tsx'),
    sourceDir: 'src/apps/mistlight-voyage',
    addedAt: '2026-11-13',
  },
  {
    id: 'ember-forge',
    title: '치궁탄로',
    subtitle: '물리 튕기기 × 공중 송풍 공 컨트롤 로그라이크',
    description: '청동 부적 못을 겨냥해 달군 쇠공을 쏘고, 공중에서 송풍 자기 충격으로 콤보를 띄우며 불꽃 금동이를 받아내세요. 여덟 종류의 탄환과 열두 성물을 단련해 현철 도철을 토벌합니다.',
    author: 'JerryLiu369',
    model: 'Gemini 4 Neon',
    highlights: ['실제 물리 튕기기 미리보기', '공중 송풍 능동 공 컨트롤', '8구 12성물 빌드'],
    techLabel: '물리 로그라이크',
    tags: ['물리 튕기기', '로그라이크 빌드', '타철화', '송풍 공 컨트롤'],
    category: 'roguelike',
    accent: 'amber',
    kind: 'react-lazy',
    loader: () => import('./ember-forge/EmberForgeApp.tsx'),
    sourceDir: 'src/apps/ember-forge',
    addedAt: '2026-11-18',
  },
  {
    id: 'symphony-raid',
    title: '회향성가',
    subtitle: '시공 중첩 · 일인 군대 사중주 보스전',
    description:
      '한 라운드 16초의 악장이 이동과 기술을 진짜 잔상으로 녹화합니다. 혼자서 성방패, 사냥꾼, 사제, 별길잡이 사중주를 모아 이중 인장 파갑, 프리즘 문 분열, 역명 구원으로 성당의 거상을 토벌하세요.',
    author: 'JerryLiu369',
    model: 'Gemini 4 Carbon',
    highlights: ['4트랙 시공 자기 협동 레이드', '4성부 동적 교향곡', '역명으로 역사 다시 쓰기'],
    techLabel: '시공 레이드',
    tags: ['시공 회귀', '보스 토벌', '자기 협동 액션', '동적 교향곡'],
    category: 'action',
    accent: 'amber',
    kind: 'react-lazy',
    loader: () => import('./symphony-raid/SymphonyRaidApp.tsx'),
    sourceDir: 'src/apps/symphony-raid',
    addedAt: '2026-11-25',
  },
  {
    id: 'comet-flail',
    title: '예성',
    subtitle: '천구가 달을 먹는 밤 · 사슬별 휘두르기 액션 로그라이크',
    description:
      '쇠사슬로 떨어지는 별을 휘두르세요. 열을 모으고, 기세를 타 던지고, 공중에서 되받아, 나례 가면 귀신 무리를 연쇄로 날려 보냅니다. 별의 재능으로 무기를 바꾸고 무대에 올라 진악 석사자와 월식 천구를 토벌하세요.',
    author: 'JerryLiu369',
    model: 'Claude Sonnet 5.5 (Sonnet 5.6 추정)',
    highlights: ['진짜 사슬철퇴 손맛', '휘두르기·던지기·받기 연계', '두 보스와 달 추격'],
    techLabel: '사슬별 액션',
    tags: ['액션 로그라이크', '유성추', '보스 토벌', '물리 날려버리기'],
    category: 'action',
    accent: 'amber',
    kind: 'react-lazy',
    loader: () => import('./comet-flail/CometFlailApp.tsx'),
    sourceDir: 'src/apps/comet-flail',
    addedAt: '2026-12-02',
  },
  {
    id: 'ji-ji-feng',
    title: '급급풍',
    subtitle: '전통극 징과 북 · 네 가지 악기의 리듬 대결',
    description:
      '당신은 극단의 고수: 박자에 맞춰 판, 북, 징, 바라를 치면 무대 위 무생이 대신 창을 휘두릅니다. 살기를 막고, 헛기세를 치고, 환호로 급급풍을 일으켜 세 마당을 연달아 불러 순산 야차, 청린 구렁이, 금시 붕왕을 토벌하세요.',
    author: 'JerryLiu369',
    model: 'MiniMax-M4',
    highlights: ['4단계 실전 튜토리얼', '3단계 박자 난이도', '터치 4키 타격'],
    techLabel: '리듬 액션',
    tags: ['전통극 징과 북', '리듬 대결', '보스 토벌', '연타'],
    category: 'rhythm',
    accent: 'rose',
    kind: 'react-lazy',
    loader: () => import('./ji-ji-feng/JiJiFengApp.tsx'),
    sourceDir: 'src/apps/ji-ji-feng',
    addedAt: '2026-12-04',
  },
  {
    id: 'ding-dong-tower',
    title: '딩동 빌딩',
    subtitle: '엘리베이터 배차 로그라이크 · 이레 만에 건물 하나 평정하기',
    description:
      '엘리베이터를 끌고 층을 눌러, 성격이 제각각인 네 부류의 손님을 문 앞까지 데려다주세요. 배달원은 가장 급하고, 사장님은 엘리베이터를 독차지하고, 이삿짐 일꾼은 두 자리를 차지합니다. 매일 영업이 끝나면 업그레이드를 하나 고르고, 이레를 버티면 클리어, 이후엔 무한 영업입니다.',
    author: 'JerryLiu369',
    model: 'Qoder',
    highlights: ['4단계 실전 튜토리얼', '3단계 영업 난이도', '끌기 / 층 누르기 이중 조작'],
    techLabel: '배차 로그라이크',
    tags: ['엘리베이터 배차', '시간 관리', '로그라이크 업그레이드', '연타 팁'],
    category: 'simulation',
    accent: 'cyan',
    kind: 'react-lazy',
    loader: () => import('./ding-dong-tower/DingDongTowerApp.tsx'),
    sourceDir: 'src/apps/ding-dong-tower',
    addedAt: '2026-12-04',
  },
];

/**
 * Retired app ids that must keep working (old links `?app=<old>`, last-played records).
 * Maps old id -> current id. Append only; an alias never points to another alias and never
 * shadows a live id. See docs/compatibility.md「应用 id 改名与别名」.
 */
export const APP_ID_ALIASES: Readonly<Record<string, string>> = {
  'ticket-to-ride-europe': 'meridian-rails',
  'carcassonne-bigbox': 'fangcun-realms',
};

/** Normalizes an id from a URL or storage and follows a retired alias to the current id. */
export function resolveAppId(id: string | null | undefined): string | null {
  if (!id) return null;
  const normalized = id.trim().toLowerCase();
  const target = APP_ID_ALIASES[normalized] ?? normalized;
  return APP_REGISTRY.some((entry) => entry.id === target) ? target : null;
}

export function getAppById(id: string | null | undefined): WorkspaceAppEntry | null {
  const resolved = resolveAppId(id);
  return resolved ? APP_REGISTRY.find((entry) => entry.id === resolved) ?? null : null;
}

export function filterWorkspaceApps(
  apps: ReadonlyArray<WorkspaceAppEntry>,
  category: 'all' | AppCategory,
  query: string,
): ReadonlyArray<WorkspaceAppEntry> {
  const byCategory =
    category === 'all' ? apps : apps.filter((app) => app.category === category);
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return byCategory;

  return byCategory.filter((app) => {
    const categoryLabel = APP_CATEGORY_LABELS[app.category] ?? '';
    const haystack = [
      app.id,
      app.title,
      app.subtitle,
      app.description,
      app.techLabel,
      app.author,
      app.model,
      ...app.highlights,
      categoryLabel,
      ...app.tags,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(trimmed);
  });
}
