import {
  BOT_LEVEL_LABELS,
  PLAYER_COLORS,
  applyAction,
  applyTimeout,
  computeValidActions,
  dealNewGame,
  decideBotAction,
  lowestValueTickets,
  projectState,
  type ActionType,
  type ApiErrorCode,
  type AuthoritativeGameState,
  type AuthoritativePlayer,
  type BotLevel,
  type GameSettings,
  type ProjectedGameState,
  type PublicEvent,
  type Rng,
  type SeatedPlayer,
} from './engine.ts';
import { CARD_COLOR_NAME, DEFS, ROUTE_BY_ID, ROUTE_COLOR_NAME, cityName, routeTitle } from './data.ts';
import type { LocalMatchConfig, StoredLogEntry, MerLocalMatch } from './types.ts';

export const OFFLINE_SETTINGS: GameSettings = {
  minPlayers: 2,
  maxPlayers: 5,
  turnTimeLimitSeconds: 0,
  setupTimeLimitSeconds: 0,
  botStepDelayMs: 550,
};

export function createDefaultRng(): Rng {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    return () => {
      const array = new Uint32Array(1);
      globalThis.crypto.getRandomValues(array);
      return array[0] / 0x1_0000_0000;
    };
  }
  return () => Math.random();
}

export function createSeededRng(seedInput: string | number): Rng {
  const s = String(seedInput);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  let state = h || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 0x1_0000_0000;
  };
}

export function errorMessage(code: ApiErrorCode): string {
  const messages: Partial<Record<ApiErrorCode, string>> = {
    MALFORMED_PAYMENT: '낸 카드의 형식이 올바르지 않습니다',
    INSUFFICIENT_TRAINS: '남은 객차가 부족합니다',
    WRONG_CARD_COUNT: '낸 카드 수가 올바르지 않습니다',
    MIXED_COLORS: '같은 묶음의 지불에 여러 색을 섞을 수 없습니다',
    WRONG_COLOR: '지불한 색이 노선과 맞지 않습니다',
    NOT_ENOUGH_LOCOMOTIVES: '여객선에는 와일드 카드가 더 필요합니다',
    CARDS_NOT_IN_HAND: '손패에 충분한 카드가 없습니다',
    ROUTE_ALREADY_CLAIMED: '이 노선은 이미 점령되었습니다',
    DOUBLE_ROUTE_CLOSED: '복선의 다른 하나가 이미 점령되어 이 노선은 닫혔습니다',
    DOUBLE_ROUTE_SAME_PLAYER: '같은 복선 묶음을 동시에 점령할 수 없습니다',
    NO_STATIONS_REMAINING: '남은 역이 없습니다',
    STATION_CITY_OCCUPIED: '이 도시에는 이미 역이 있습니다',
    INVALID_TICKET_SELECTION: '승차권 선택이 유효하지 않습니다',
    NO_TICKETS_REMAINING: '목적지 승차권이 모두 소진되었습니다',
    NO_CARDS_AVAILABLE: '더미에 뽑을 수 있는 카드가 없습니다',
    FACE_UP_LOCOMOTIVE_NOT_ALLOWED: '두 번째 카드로는 공개된 와일드 카드를 가져갈 수 없습니다',
    NOT_A_PARTICIPANT: '당신은 이 게임의 플레이어가 아닙니다',
    NOT_YOUR_TURN: '지금은 당신 차례가 아닙니다',
    ILLEGAL_PHASE: '현재 단계에서는 이 조작을 할 수 없습니다',
    UNKNOWN_ROUTE: '알 수 없는 노선',
    UNKNOWN_CITY: '알 수 없는 도시',
    INVALID_PAYLOAD: '요청 매개변수가 올바르지 않습니다',
  };
  return messages[code] ?? code;
}

export function summarizeEvent(event: PublicEvent, state: AuthoritativeGameState): string {
  const name = state.players.find((player) => player.id === event.playerId)?.displayName ?? '시스템';
  const route = typeof event.detail.routeId === 'string' ? ROUTE_BY_ID.get(event.detail.routeId) : null;
  switch (event.actionType) {
    case 'CHOOSE_INITIAL_TICKETS':
      return `${name} 남겼습니다 ${event.detail.kept ?? '?'} 장의 초기 승차권`;
    case 'DRAW_TRAIN_CARD': {
      const card = event.detail.card;
      if (typeof card === 'string' && card in CARD_COLOR_NAME) {
        return `${name} 공개 카드 구역에서 한 장 가져갔습니다${CARD_COLOR_NAME[card as keyof typeof CARD_COLOR_NAME]}카드`;
      }
      return `${name} 더미에서 카드 한 장을 뽑았습니다`;
    }
    case 'CLAIM_ROUTE': {
      const title = route ? routeTitle(route) : '(나)';
      const surcharge = typeof event.detail.surcharge === 'number' ? event.detail.surcharge : null;
      if (surcharge !== null && surcharge > 0) {
        return `${name} 터널 뚫기 ${title}, 뒤집은 ${surcharge} 장 추가로 낼 카드`;
      }
      if (surcharge === 0) return `${name} 터널을 무사히 뚫고 점령했습니다 ${title}`;
      return route
        ? `${name} 역을 지었습니다 ${title}（${ROUTE_COLOR_NAME[route.color]} · ${route.length} 량)`
        : `${name} 노선 하나를 점령했습니다`;
    }
    case 'CONFIRM_TUNNEL':
      return route ? `${name} 터널 추가 지불로 점령했습니다 ${routeTitle(route)}` : `${name} 터널을 뚫었습니다`;
    case 'CANCEL_TUNNEL':
      return `${name} 이 터널을 포기하고 손패를 되찾았습니다`;
    case 'BUILD_STATION':
      return `${name} 에${typeof event.detail.cityId === 'string' ? cityName(event.detail.cityId) : '도시'}역을 지었습니다`;
    case 'DRAW_TICKETS':
      return `${name} 뽑았습니다 ${event.detail.offered ?? 3} 장의 목적지 승차권`;
    case 'CHOOSE_TICKETS':
      return `${name} 남겼습니다 ${event.detail.kept ?? '?'} 장의 목적지 승차권`;
    case 'TIMEOUT_PASS':
      return `${name} 할 수 있는 행동이 없어 턴을 자동으로 넘깁니다`;
    default:
      return `${name} 조작을 실행했습니다`;
  }
}

function appendLogEntry(
  log: StoredLogEntry[],
  state: AuthoritativeGameState,
  event: {
    actionType: string;
    playerId: string | null;
    detail: Record<string, string | number | boolean | null> | null;
  },
  actorKind: 'HUMAN' | 'BOT' | 'SYSTEM',
  summary: string,
  nowIso: string,
): StoredLogEntry[] {
  const player = event.playerId ? state.players.find((p) => p.id === event.playerId) : null;
  const id = log.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  const entry: StoredLogEntry = {
    id,
    version: state.version,
    playerId: event.playerId,
    playerName: player?.displayName ?? null,
    actorKind,
    actionType: event.actionType,
    summary,
    detail: event.detail,
    createdAt: nowIso,
  };
  const next = [...log, entry];
  return next.length > 200 ? next.slice(next.length - 200) : next;
}

export function createLocalMatch(
  config: LocalMatchConfig,
  rng: Rng = createDefaultRng(),
  nowIso: string = new Date().toISOString(),
): MerLocalMatch {
  const botLevels = config.botLevels.slice(0, 4);
  if (botLevels.length < 1) {
    throw new Error('At least 1 AI opponent is required');
  }

  const humanPlayerId = 'human-1';
  const humanName = config.playerName.trim() || '경위철도';
  const seated: SeatedPlayer[] = [
    {
      id: humanPlayerId,
      userId: 'local-human',
      isBot: false,
      botLevel: null,
      color: PLAYER_COLORS[0],
      displayName: humanName,
    },
    ...botLevels.map((level, index): SeatedPlayer => ({
      id: `bot-${index + 1}`,
      userId: null,
      isBot: true,
      botLevel: level,
      color: PLAYER_COLORS[index + 1],
      displayName: `나 ${index + 1} (${BOT_LEVEL_LABELS[level]})`,
    })),
  ];

  const state = dealNewGame(
    {
      id: 'local-match',
      roomCode: 'OFFLINE',
      hostUserId: 'local-human',
      version: 0,
      settings: OFFLINE_SETTINGS,
    },
    seated,
    DEFS,
    rng,
    nowIso,
  );

  // Immediately let all bots confirm their initial tickets so the human can focus on picking theirs,
  // or step them deterministically via stepLocalBot. Let's keep them ready to step!
  let log: StoredLogEntry[] = [
    {
      id: 1,
      version: state.version,
      playerId: humanPlayerId,
      playerName: humanName,
      actorKind: 'SYSTEM',
      actionType: 'START_GAME',
      summary: `싱글 대국 시작 (총 ${seated.length} 명의 플레이어), 초기 목적지 승차권을 고르세요`,
      detail: null,
      createdAt: nowIso,
    },
  ];

  let match: MerLocalMatch = {
    state,
    humanPlayerId,
    log,
    updatedAt: nowIso,
  };

  // Pre-resolve bot initial ticket picks right away so the board starts cleanly after human picks tickets.
  while (match.state.status === 'SETUP_TICKETS') {
    const pendingBot = match.state.players.find((p) => p.isBot && !p.setupConfirmed);
    if (!pendingBot) break;
    match = stepLocalBot(match, rng, nowIso) ?? match;
  }

  return match;
}

export function projectLocalMatch(match: MerLocalMatch): ProjectedGameState {
  return projectState(match.state, match.humanPlayerId, DEFS.tickets, (st, pid) =>
    computeValidActions(st, DEFS, pid),
  );
}

export function hasPendingBotTurn(match: MerLocalMatch): boolean {
  const s = match.state;
  if (s.status === 'SETUP_TICKETS') {
    return s.players.some((p) => p.isBot && !p.setupConfirmed);
  }
  if (s.status !== 'IN_PROGRESS') return false;
  const actor = s.players[s.activeSeat];
  return Boolean(actor?.isBot);
}

export function applyHumanAction(
  match: MerLocalMatch,
  actionType: ActionType,
  payload: unknown,
  rng: Rng = createDefaultRng(),
  nowIso: string = new Date().toISOString(),
): { ok: true; match: MerLocalMatch } | { ok: false; error: string } {
  const res = applyAction(match.state, DEFS, match.humanPlayerId, actionType, payload, rng);
  if (!res.ok) {
    return { ok: false, error: errorMessage(res.error) };
  }

  let log = appendLogEntry(
    match.log,
    res.state,
    {
      actionType: res.event.actionType,
      playerId: res.event.playerId,
      detail: res.event.detail,
    },
    'HUMAN',
    summarizeEvent(res.event, res.state),
    nowIso,
  );

  if (res.state.status === 'GAME_OVER') {
    const winners = res.state.players.filter((p) => res.state.winnerPlayerIds.includes(p.id));
    log = appendLogEntry(
      log,
      res.state,
      { actionType: 'GAME_OVER', playerId: null, detail: null },
      'SYSTEM',
      winners.length > 1
        ? `게임 종료,${winners.map((w) => w.displayName).join('、')} 승리 달성`
        : `게임 종료,${winners[0]?.displayName ?? '—'} 획득 점수:`,
      nowIso,
    );
  }

  return {
    ok: true,
    match: {
      ...match,
      state: res.state,
      log,
      updatedAt: nowIso,
    },
  };
}

function playBotStep(
  state: AuthoritativeGameState,
  bot: AuthoritativePlayer,
  rng: Rng,
): { state: AuthoritativeGameState; events: PublicEvent[] } {
  const view = projectState(state, bot.id, DEFS.tickets, (st, pid) => computeValidActions(st, DEFS, pid));
  const decision = decideBotAction(view, bot.botLevel ?? 'MEDIUM', { defs: DEFS, rng });
  if (decision) {
    const r = applyAction(state, DEFS, bot.id, decision.actionType, decision.payload, rng);
    if (r.ok) {
      return { state: r.state, events: [r.event] };
    }
  }
  if (state.status === 'SETUP_TICKETS') {
    const keep = lowestValueTickets(bot.pendingTicketIds, 2, DEFS);
    const r = applyAction(state, DEFS, bot.id, 'CHOOSE_INITIAL_TICKETS', { keptTicketIds: keep }, rng);
    if (!r.ok) throw new Error(`Bot setup fallback failed: ${r.error}`);
    return { state: r.state, events: [r.event] };
  }
  return applyTimeout(state, DEFS, rng);
}

/**
 * Advances one pending bot step (or skips a stuck turn if no legal action exists).
 * Returns null if it is currently the human player's decision or the game is over.
 */
export function stepLocalBot(
  match: MerLocalMatch,
  rng: Rng = createDefaultRng(),
  nowIso: string = new Date().toISOString(),
): MerLocalMatch | null {
  const s = match.state;
  if (s.status === 'SETUP_TICKETS') {
    const bot = s.players.find((p) => p.isBot && !p.setupConfirmed);
    if (!bot) return null;
    const step = playBotStep(s, bot, rng);
    let log = match.log;
    for (const ev of step.events) {
      log = appendLogEntry(
        log,
        step.state,
        { actionType: ev.actionType, playerId: ev.playerId, detail: ev.detail },
        'BOT',
        summarizeEvent(ev, step.state),
        nowIso,
      );
    }
    return { ...match, state: step.state, log, updatedAt: nowIso };
  }

  if (s.status !== 'IN_PROGRESS') return null;
  const actor = s.players[s.activeSeat];
  if (!actor) return null;

  const validActions = computeValidActions(s, DEFS, actor.id);
  if (!actor.isBot && validActions.length > 0) {
    return null;
  }

  const step =
    validActions.length === 0
      ? applyTimeout(s, DEFS, rng)
      : playBotStep(s, actor, rng);

  let log = match.log;
  for (const ev of step.events) {
    log = appendLogEntry(
      log,
      step.state,
      { actionType: ev.actionType, playerId: ev.playerId, detail: ev.detail },
      actor.isBot ? 'BOT' : 'SYSTEM',
      summarizeEvent(ev, step.state),
      nowIso,
    );
  }

  if (step.state.status === 'GAME_OVER') {
    const winners = step.state.players.filter((p) => step.state.winnerPlayerIds.includes(p.id));
    log = appendLogEntry(
      log,
      step.state,
      { actionType: 'GAME_OVER', playerId: null, detail: null },
      'SYSTEM',
      winners.length > 1
        ? `게임 종료,${winners.map((w) => w.displayName).join('、')} 승리 달성`
        : `게임 종료,${winners[0]?.displayName ?? '—'} 획득 점수:`,
      nowIso,
    );
  }

  return {
    ...match,
    state: step.state,
    log,
    updatedAt: nowIso,
  };
}
