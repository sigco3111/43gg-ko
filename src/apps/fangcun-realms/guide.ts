/**
 * First-game guide for 方寸山河: three hands-on steps that advance when the player actually does
 * them (place a tile → send a follower or pass → score points). Pure, so it is unit tested.
 */
import { applyAction, legalActions, type Action, type GameState, type TileCatalog } from './engine/index.ts';

export type FcGuideStep = 'tile' | 'figure' | 'score';

export const FC_GUIDE_STEPS: readonly FcGuideStep[] = ['tile', 'figure', 'score'];

export const FC_GUIDE_TEXT: Readonly<Record<FcGuideStep, { title: string; body: string; demo: string }>> = {
  tile: {
    title: '타일 놓기',
    body: '지도의 점선 칸을 눌러 놓는 방식을 미리 보고, 네 변이 맞도록 돌린 뒤 「놓기 확정」을 누르세요.',
    demo: '한 장 대신 놓아 줘',
  },
  figure: {
    title: '수하 한 명 보내기',
    body: '방금 놓은 타일에 점이 나타납니다. 하나를 눌러 수하를 성, 역참길, 사찰 또는 밭에 보내고, 보내고 싶지 않으면 「이번 턴 보내지 않기」를 고르세요.',
    demo: '위치 골라 줘',
  },
  score: {
    title: '첫 점수 얻기',
    body: '성이 닫히거나, 역참길 양 끝이 막히거나, 사찰 주변이 채워지면 다수를 차지한 쪽이 점수를 얻고 수하도 손으로 돌아옵니다.',
    demo: '점수가 나는 타일 찾기',
  },
};

export interface FcGuideSignals {
  /** Tiles the human placed since the guide started. */
  tiles: number;
  /** Follower decisions (sent or passed) the human made since the guide started. */
  figureChoices: number;
  /** Points the human gained since the guide started. */
  points: number;
}

/** Returns the first step still unmet at or after `step`, or `'done'`. Steps never go backwards. */
export function advanceFcGuide(step: FcGuideStep | 'done', signals: FcGuideSignals): FcGuideStep | 'done' {
  if (step === 'done') return 'done';
  const met: Record<FcGuideStep, boolean> = {
    tile: signals.tiles > 0,
    figure: signals.figureChoices > 0,
    score: signals.points > 0,
  };
  for (let i = FC_GUIDE_STEPS.indexOf(step); i < FC_GUIDE_STEPS.length; i++) {
    if (!met[FC_GUIDE_STEPS[i]]) return FC_GUIDE_STEPS[i];
  }
  return 'done';
}

/** Counts guide-relevant actions in `state.actions` from index `from` across one or more human seats. */
export function fcGuideSignals(
  state: GameState,
  seat: number | readonly number[],
  from: number,
  scoreAtStart: number,
): FcGuideSignals {
  const seats = typeof seat === 'number' ? [seat] : seat;
  const seatSet = new Set(seats);
  const recent = state.actions.slice(from).filter((a) => seatSet.has(a.player));
  let totalScore = 0;
  for (const s of seats) {
    const p = state.players[s];
    if (p) totalScore += p.score + p.messengerScore;
  }
  return {
    tiles: recent.filter((a) => a.type === 'PLACE_TILE').length,
    figureChoices: recent.filter((a) => a.type === 'PLACE_FIGURE' || a.type === 'SKIP_FIGURE').length,
    points: totalScore - scoreAtStart,
  };
}

/**
 * Finds a legal tile placement that scores for `seat` this turn even without sending a new
 * follower (it closes a feature the seat already holds). Returns null when none exists.
 */
export function findScoringPlacement(state: GameState, cat: TileCatalog, seat: number): Action | null {
  if (state.pending?.type !== 'PLACE_TILE' || state.pending.player !== seat) return null;
  const before = state.players[seat].score + state.players[seat].messengerScore;
  let best: { action: Action; gain: number } | null = null;
  for (const action of legalActions(state, cat)) {
    if (action.type !== 'PLACE_TILE') continue;
    try {
      let next = applyAction(state, action, cat);
      // Pass on the follower step so only the tile itself decides the score.
      for (let guard = 0; guard < 4 && next.pending?.player === seat && next.pending.type === 'FIGURE'; guard++) {
        const skip = legalActions(next, cat).find((a) => a.type === 'SKIP_FIGURE');
        if (!skip) break;
        next = applyAction(next, skip, cat);
      }
      const gain = next.players[seat].score + next.players[seat].messengerScore - before;
      if (gain > 0 && (!best || gain > best.gain)) best = { action, gain };
    } catch {
      // A placement that needs further choices first is simply not suggested.
    }
  }
  return best?.action ?? null;
}
