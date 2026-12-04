import { APP_ID_ALIASES } from '../apps/registry.ts';

export interface StorageReader {
  getItem(key: string): string | null;
}

export interface StorageWriter extends StorageReader {
  setItem(key: string, value: string): void;
}

export interface HubProgressSnapshot {
  lastPlayedAppId: string | null;
  progressByAppId: Record<string, string>;
}

export const HUB_LAST_PLAYED_KEY = '43gg.hub.last_played.v1';

const XUANJI_META_KEY = '43gg.xuanji_breach.meta.v1';
const INK_BLADE_META_KEY = '43gg.ink_blade.meta.v1';
const ORRERY_RUN_KEY = '43gg.astral_orrery.run.v1';
const ORRERY_META_KEY = '43gg.astral_orrery.meta.v1';
const LANDLORD_RUN_KEY = '43gg.lucky_landlord.active_run.v1';
const LANDLORD_META_KEY = '43gg.lucky_landlord.meta.v1';
const RALLY_RECORDS_KEY = '43gg.chrono_stage.records.v1';
const MERIDIAN_META_KEY = '43gg.meridian_rails.meta.v1';
const MERIDIAN_RUN_KEY = '43gg.meridian_rails.active_run.v1';
const FANGCUN_META_KEY = '43gg.fangcun_realms.meta.v1';
const FANGCUN_RUN_KEY = '43gg.fangcun_realms.active_run.v1';
/**
 * Saves written under an app's retired id (see APP_ID_ALIASES). The game migrates them to the new
 * keys the first time it opens; until then the hub keeps reading the old ones.
 */
const LEGACY_SAVE_KEYS: Readonly<Record<string, string>> = {
  [MERIDIAN_META_KEY]: '43gg.ticket_to_ride_europe.meta.v1',
  [MERIDIAN_RUN_KEY]: '43gg.ticket_to_ride_europe.active_run.v1',
  [FANGCUN_META_KEY]: '43gg.carcassonne_bigbox.meta.v1',
  [FANGCUN_RUN_KEY]: '43gg.carcassonne_bigbox.active_run.v1',
};

function readWithLegacy(storage: StorageReader, key: string): string | null {
  const current = storage.getItem(key);
  if (current !== null) return current;
  const legacy = LEGACY_SAVE_KEYS[key];
  return legacy ? storage.getItem(legacy) : null;
}
const INCH_OF_SHADE_META_KEY = '43gg.inch_of_shade.meta.v1';
const INCH_OF_SHADE_LEVEL_COUNT = 20;

function safeParseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      return parsed as T;
    }
    return null;
  } catch {
    return null;
  }
}

function getBrowserStorage(): StorageWriter | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function recordLastPlayedApp(
  appId: string,
  storage: StorageWriter | null = getBrowserStorage(),
): void {
  if (!storage || !appId) return;
  try {
    storage.setItem(
      HUB_LAST_PLAYED_KEY,
      JSON.stringify({
        appId,
        playedAt: Date.now(),
      }),
    );
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

function summarizeXuanji(storage: StorageReader): string | null {
  const meta = safeParseJson<{
    runsPlayed?: unknown;
    victories?: unknown;
    bestScore?: unknown;
    highestSectorReached?: unknown;
  }>(storage.getItem(XUANJI_META_KEY));
  if (!meta) return null;

  const victories = typeof meta.victories === 'number' ? Math.floor(meta.victories) : 0;
  const runsPlayed = typeof meta.runsPlayed === 'number' ? Math.floor(meta.runsPlayed) : 0;
  const bestScore = typeof meta.bestScore === 'number' ? Math.floor(meta.bestScore) : 0;
  const highestSector =
    typeof meta.highestSectorReached === 'number' ? Math.floor(meta.highestSectorReached) : 0;

  if (victories > 0) {
    return `파진 클리어 ${victories} 회 · 최고 ${bestScore} 점`;
  }
  if (runsPlayed > 0 || highestSector > 0) {
    return `최고 도달 제 ${Math.max(1, highestSector)} 진 · 누적 ${Math.max(1, runsPlayed)} 판`;
  }
  return null;
}

function summarizeInkBlade(storage: StorageReader): string | null {
  const meta = safeParseJson<{
    highestUnlockedStage?: unknown;
    bestScore?: unknown;
    totalKills?: unknown;
    totalVictories?: unknown;
  }>(storage.getItem(INK_BLADE_META_KEY));
  if (!meta) return null;

  const victories =
    typeof meta.totalVictories === 'number' ? Math.floor(meta.totalVictories) : 0;
  const bestScore = typeof meta.bestScore === 'number' ? Math.floor(meta.bestScore) : 0;
  const totalKills = typeof meta.totalKills === 'number' ? Math.floor(meta.totalKills) : 0;
  const unlockedStage =
    typeof meta.highestUnlockedStage === 'number'
      ? Math.max(0, Math.floor(meta.highestUnlockedStage))
      : 0;

  if (victories > 0) {
    return `검이 부순 종막 ${victories} 회 · 최고 ${bestScore} 점`;
  }
  if (totalKills > 0 || bestScore > 0 || unlockedStage > 0) {
    return `해금 제 ${unlockedStage + 1} 막 · 누적 처치 ${totalKills}`;
  }
  return null;
}

function summarizeAstralOrrery(storage: StorageReader): string | null {
  const meta = safeParseJson<{
    ascensionCount?: unknown;
    completedFinale?: unknown;
  }>(storage.getItem(ORRERY_META_KEY));
  const run = safeParseJson<{
    totalLuminanceEarned?: unknown;
    syzygyCount?: unknown;
  }>(storage.getItem(ORRERY_RUN_KEY));

  const ascensions =
    meta && typeof meta.ascensionCount === 'number' ? Math.floor(meta.ascensionCount) : 0;
  const completedFinale = Boolean(meta?.completedFinale);
  const totalLum =
    run && typeof run.totalLuminanceEarned === 'number' ? run.totalLuminanceEarned : 0;
  const syzygyCount =
    run && typeof run.syzygyCount === 'number' ? Math.floor(run.syzygyCount) : 0;

  if (completedFinale) {
    return `천추 종장 달성 · 재주조 ${ascensions} 회`;
  }
  if (ascensions > 0) {
    return `성반 재주조 ${ascensions} 회 · 합삭 연주 ${syzygyCount} 회`;
  }
  if (totalLum > 0 || syzygyCount > 0) {
    return syzygyCount > 0
      ? `별궤도 가동 중 · 합삭 연주 ${syzygyCount} 회`
      : '별궤도 공방 저장 진행 중';
  }
  return null;
}

function summarizeLuckyLandlord(storage: StorageReader): string | null {
  const activeRun = safeParseJson<{
    phase?: unknown;
    cycle?: unknown;
    coins?: unknown;
  }>(storage.getItem(LANDLORD_RUN_KEY));
  const meta = safeParseJson<{
    totalRuns?: unknown;
    totalVictories?: unknown;
    highestCycle?: unknown;
  }>(storage.getItem(LANDLORD_META_KEY));

  if (
    activeRun &&
    activeRun.phase !== 'gameover' &&
    typeof activeRun.cycle === 'number' &&
    activeRun.cycle >= 1
  ) {
    const coins = typeof activeRun.coins === 'number' ? Math.floor(activeRun.coins) : 0;
    return `제 ${Math.floor(activeRun.cycle)} 주기 월세 수금 진행 중 · 장부 ${coins} 금`;
  }

  if (!meta) return null;
  const totalVictories =
    typeof meta.totalVictories === 'number' ? Math.floor(meta.totalVictories) : 0;
  const totalRuns = typeof meta.totalRuns === 'number' ? Math.floor(meta.totalRuns) : 0;
  const highestCycle =
    typeof meta.highestCycle === 'number' ? Math.floor(meta.highestCycle) : 1;

  if (totalVictories > 0) {
    return `완납 클리어 ${totalVictories} 회 · 최고 제 ${highestCycle} 주기`;
  }
  if (totalRuns > 0 || highestCycle > 1) {
    return `최고 도달 제 ${highestCycle} 주기 · 누적 ${Math.max(1, totalRuns)} 판`;
  }
  return null;
}

function summarizeChronoStage(storage: StorageReader): string | null {
  const records = safeParseJson<Record<string, { bestTimeSec?: unknown }>>(
    storage.getItem(RALLY_RECORDS_KEY),
  );
  if (!records) return null;

  const validCount = Object.values(records).filter(
    (entry) => entry && typeof entry.bestTimeSec === 'number' && entry.bestTimeSec > 0,
  ).length;

  if (validCount > 0) {
    return `갱신 ${validCount} / 6개 스테이지 최고 기록`;
  }
  return null;
}

function summarizeMeridianRails(storage: StorageReader): string | null {
  const activeRun = safeParseJson<{
    state?: { status?: unknown; turnNumber?: unknown };
  }>(readWithLegacy(storage, MERIDIAN_RUN_KEY));
  if (
    activeRun?.state &&
    activeRun.state.status !== 'GAME_OVER' &&
    activeRun.state.status !== 'ABANDONED'
  ) {
    const turn = typeof activeRun.state.turnNumber === 'number' ? Math.floor(activeRun.state.turnNumber) : 1;
    return `제 ${Math.max(1, turn)} 라운드 철도 부설 중`;
  }

  const meta = safeParseJson<{
    gamesPlayed?: unknown;
    victories?: unknown;
    bestScore?: unknown;
  }>(readWithLegacy(storage, MERIDIAN_META_KEY));
  if (!meta) return null;
  const victories = typeof meta.victories === 'number' ? Math.floor(meta.victories) : 0;
  const gamesPlayed = typeof meta.gamesPlayed === 'number' ? Math.floor(meta.gamesPlayed) : 0;
  const bestScore = typeof meta.bestScore === 'number' ? Math.floor(meta.bestScore) : 0;

  if (victories > 0) {
    return `승리 ${victories} 판 · 최고 ${bestScore} 점`;
  }
  if (gamesPlayed > 0) {
    return `완주 ${gamesPlayed} 판 · 최고 ${bestScore} 점`;
  }
  return null;
}

function summarizeFangcunRealms(storage: StorageReader): string | null {
  const activeRun = safeParseJson<{
    state?: { finished?: unknown; turn?: { number?: unknown } };
  }>(readWithLegacy(storage, FANGCUN_RUN_KEY));
  if (activeRun?.state && activeRun.state.finished === false) {
    const turn =
      typeof activeRun.state.turn?.number === 'number' ? Math.floor(activeRun.state.turn.number) : 1;
    return `제 ${Math.max(1, turn)} 라운드 타일 맞추는 중`;
  }

  const meta = safeParseJson<{
    gamesPlayed?: unknown;
    victories?: unknown;
    bestScore?: unknown;
  }>(readWithLegacy(storage, FANGCUN_META_KEY));
  if (!meta) return null;
  const victories = typeof meta.victories === 'number' ? Math.floor(meta.victories) : 0;
  const gamesPlayed = typeof meta.gamesPlayed === 'number' ? Math.floor(meta.gamesPlayed) : 0;
  const bestScore = typeof meta.bestScore === 'number' ? Math.floor(meta.bestScore) : 0;

  if (victories > 0) {
    return `승리 ${victories} 판 · 최고 ${bestScore} 점`;
  }
  if (gamesPlayed > 0) {
    return `완주 ${gamesPlayed} 판 · 최고 ${bestScore} 점`;
  }
  return null;
}

function summarizeInchOfShade(storage: StorageReader): string | null {
  const meta = safeParseJson<{ records?: unknown }>(storage.getItem(INCH_OF_SHADE_META_KEY));
  if (!meta || !meta.records || typeof meta.records !== 'object') return null;
  let solved = 0;
  let seals = 0;
  for (const rec of Object.values(meta.records as Record<string, unknown>)) {
    if (!rec || typeof rec !== 'object') continue;
    const r = rec as { solved?: unknown; seal?: unknown };
    if (r.solved === true) {
      solved++;
      if (r.seal === true) seals++;
    }
  }
  if (solved === 0) return null;
  const capped = Math.min(solved, INCH_OF_SHADE_LEVEL_COUNT);
  return seals > 0
    ? `물어온 생선 ${capped} / ${INCH_OF_SHADE_LEVEL_COUNT} 마리 · 「묘」 인장 ${seals}`
    : `물어온 생선 ${capped} / ${INCH_OF_SHADE_LEVEL_COUNT} 마리`;
}

function summarizeMoonMirror(storage: StorageReader): string | null {
  const validLevelIds = new Set([
    'first-light',
    'twin-dew',
    'far-near',
    'two-rivers',
    'moving-stars',
    'color-chorus',
    'echo-court',
    'three-colors',
    'full-moon',
  ]);
  const save = safeParseJson<{
    records?: Record<string, {
      bestMoves?: unknown;
      stars?: unknown;
      completed?: Record<string, unknown>;
    }>;
  }>(storage.getItem('43gg.moon_mirror.progress.v1'));
  if (!save?.records || typeof save.records !== 'object') return null;
  const completed = Object.entries(save.records).filter(
    ([levelId, record]) =>
      validLevelIds.has(levelId) &&
      record &&
      typeof record.bestMoves === 'number' &&
      Number.isFinite(record.bestMoves) &&
      record.bestMoves > 0 &&
      typeof record.stars === 'number' &&
      Number.isFinite(record.stars) &&
      ['casual', 'standard', 'master'].some((tier) => record.completed?.[tier] === true),
  ).length;
  return completed > 0 ? `깨운 정원 ${completed} / 9개 밤 정원` : null;
}

function summarizeMistlight(storage: StorageReader): string | null {
  const save = safeParseJson<{ version?: unknown; records?: unknown }>(
    storage.getItem('43gg.mistlight_voyage.progress.v1'),
  );
  if (save?.version !== 1 || !save.records || typeof save.records !== 'object' || Array.isArray(save.records)) return null;
  const records = Object.values(save.records).filter(
    (record): record is { stars: number } => record && Number.isInteger(record.stars) && record.stars >= 1 && record.stars <= 3,
  );
  if (!records.length) return null;
  return `개통한 해역 ${records.length} 곳 · 수집 ${records.reduce((sum, record) => sum + record.stars, 0)} 개 별`;
}

function summarizeEmberForge(storage: StorageReader): string | null {
  const active = safeParseJson<{
    phase?: unknown;
    stageIndex?: unknown;
    score?: unknown;
  }>(storage.getItem('43gg.ember_forge.run.v1'));
  if (
    active &&
    active.phase !== 'defeat' &&
    active.phase !== 'victory' &&
    typeof active.stageIndex === 'number' &&
    Number.isFinite(active.stageIndex) &&
    active.stageIndex >= 0
  ) {
    const score = typeof active.score === 'number' ? Math.floor(active.score) : 0;
    return `제 ${Math.floor(active.stageIndex) + 1} 진 단련 중 · ${score} 점`;
  }

  const meta = safeParseJson<{
    runsPlayed?: unknown;
    victories?: unknown;
    bestScore?: unknown;
    highestStageReached?: unknown;
  }>(storage.getItem('43gg.ember_forge.meta.v1'));
  if (!meta) return null;
  const victories = typeof meta.victories === 'number' ? Math.floor(meta.victories) : 0;
  const bestScore = typeof meta.bestScore === 'number' ? Math.floor(meta.bestScore) : 0;
  const runsPlayed = typeof meta.runsPlayed === 'number' ? Math.floor(meta.runsPlayed) : 0;
  const highest = typeof meta.highestStageReached === 'number' ? Math.floor(meta.highestStageReached) : 1;

  if (victories > 0) {
    return `클리어 ${victories} 회 · 최고 ${bestScore} 점`;
  }
  if (runsPlayed > 0 || bestScore > 0 || highest > 1) {
    return `최고 제 ${Math.max(1, highest)} 진 · 최고 ${bestScore} 점`;
  }
  return null;
}

function summarizeSymphonyRaid(storage: StorageReader): string | null {
  const meta = safeParseJson<{
    highestUnlockedEncounter?: unknown;
    runsPlayed?: unknown;
    victories?: unknown;
    bestScore?: unknown;
    bestEncore?: unknown;
  }>(storage.getItem('43gg.symphony_raid.meta.v1'));
  if (!meta) return null;

  const victories = typeof meta.victories === 'number' ? Math.floor(meta.victories) : 0;
  const bestScore = typeof meta.bestScore === 'number' ? Math.floor(meta.bestScore) : 0;
  const runsPlayed = typeof meta.runsPlayed === 'number' ? Math.floor(meta.runsPlayed) : 0;
  const bestEncore = typeof meta.bestEncore === 'number' ? Math.floor(meta.bestEncore) : 0;
  const unlocked =
    typeof meta.highestUnlockedEncounter === 'number'
      ? Math.max(0, Math.floor(meta.highestUnlockedEncounter))
      : 0;

  if (victories > 0) {
    return bestEncore > 0
      ? `토벌 클리어 ${victories} 회 · 종곡 앙코르 +${bestEncore}`
      : `토벌 클리어 ${victories} 회 · 최고 ${bestScore} 점`;
  }
  if (runsPlayed > 0 || bestScore > 0 || unlocked > 0) {
    return `해금 제 ${unlocked + 1} 악장 · 최고 ${bestScore} 점`;
  }
  return null;
}

function summarizeCometFlail(storage: StorageReader): string | null {
  const meta = safeParseJson<{ runs?: unknown; victories?: unknown; bestScore?: unknown; furthest?: unknown }>(
    storage.getItem('43gg.comet_flail.meta.v1'),
  );
  if (!meta) return null;
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
  const victories = num(meta.victories);
  if (victories > 0) return `되찾은 밝은 달 ${victories} 회 · 최고 ${num(meta.bestScore)} 점`;
  const furthest = num(meta.furthest);
  if (furthest > 0) return `최대 도달 제 ${furthest} 진 · 최고 ${num(meta.bestScore)} 점`;
  return null;
}

function summarizeJiJiFeng(storage: StorageReader): string | null {
  const meta = safeParseJson<{ runs?: unknown; victories?: unknown; bestScore?: unknown; furthest?: unknown }>(
    storage.getItem('43gg.ji_ji_feng.meta.v1'),
  );
  if (!meta) return null;
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
  const victories = num(meta.victories);
  if (victories > 0) return `세 마당 완창 ${victories} 회 · 최고 ${num(meta.bestScore)} 점`;
  const furthest = num(meta.furthest);
  if (furthest > 0) return `최대 도달 제 ${furthest} 마당 · 최고 ${num(meta.bestScore)} 점`;
  return null;
}

function summarizeDingDongTower(storage: StorageReader): string | null {
  const run = safeParseJson<{ day?: unknown; tips?: unknown }>(
    storage.getItem('43gg.ding_dong_tower.run.v1'),
  );
  if (run && typeof run.day === 'number' && run.day >= 1) {
    const tips = typeof run.tips === 'number' ? Math.floor(run.tips) : 0;
    return `제 ${Math.floor(run.day)} 일차 영업 중 · 팁 ${tips}`;
  }

  const meta = safeParseJson<{
    runs?: unknown;
    victories?: unknown;
    bestTips?: unknown;
    bestDay?: unknown;
  }>(storage.getItem('43gg.ding_dong_tower.meta.v1'));
  if (!meta) return null;
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
  const victories = num(meta.victories);
  if (victories > 0) return `한 주 버티기 ${victories} 회 · 최고 팁 ${num(meta.bestTips)}`;
  const bestDay = num(meta.bestDay);
  if (bestDay > 0) return `최대 영업 제 ${bestDay} 일차 · 최고 팁 ${num(meta.bestTips)}`;
  return null;
}

export function readHubSnapshot(
  validAppIds: ReadonlyArray<string>,
  storage: StorageReader | null = getBrowserStorage(),
): HubProgressSnapshot {
  if (!storage) {
    return { lastPlayedAppId: null, progressByAppId: {} };
  }

  const validSet = new Set(validAppIds);
  const lastRaw = safeParseJson<{ appId?: unknown }>(
    storage.getItem(HUB_LAST_PLAYED_KEY),
  );
  const rawId = lastRaw && typeof lastRaw.appId === 'string' ? lastRaw.appId : null;
  const candidateId = rawId ? APP_ID_ALIASES[rawId] ?? rawId : null;
  const lastPlayedAppId =
    candidateId && validSet.has(candidateId) ? candidateId : null;

  const progressByAppId: Record<string, string> = {};

  const summaries: Array<[string, string | null]> = [
    ['moon-mirror', summarizeMoonMirror(storage)],
    ['mistlight-voyage', summarizeMistlight(storage)],
    ['xuanji-breach', summarizeXuanji(storage)],
    ['ink-blade', summarizeInkBlade(storage)],
    ['astral-orrery', summarizeAstralOrrery(storage)],
    ['lucky-landlord', summarizeLuckyLandlord(storage)],
    ['chrono-stage', summarizeChronoStage(storage)],
    ['meridian-rails', summarizeMeridianRails(storage)],
    ['fangcun-realms', summarizeFangcunRealms(storage)],
    ['inch-of-shade', summarizeInchOfShade(storage)],
    ['ember-forge', summarizeEmberForge(storage)],
    ['symphony-raid', summarizeSymphonyRaid(storage)],
    ['comet-flail', summarizeCometFlail(storage)],
    ['ji-ji-feng', summarizeJiJiFeng(storage)],
    ['ding-dong-tower', summarizeDingDongTower(storage)],
  ];

  for (const [id, text] of summaries) {
    if (text && validSet.has(id)) {
      progressByAppId[id] = text;
    }
  }

  return {
    lastPlayedAppId,
    progressByAppId,
  };
}
