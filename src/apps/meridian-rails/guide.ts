/**
 * First-game guide for 经纬铁道: three hands-on steps that advance when the player actually
 * does the thing (plan with a ticket → draw cards → claim a route). Pure, so it is unit tested.
 */
export type MerGuideStep = 'ticket' | 'draw' | 'claim';

export const MER_GUIDE_STEPS: readonly MerGuideStep[] = ['ticket', 'draw', 'claim'];

export const MER_GUIDE_TEXT: Readonly<Record<MerGuideStep, { title: string; body: string; demo: string }>> = {
  ticket: {
    title: '먼저 승차권 보기',
    body: '승차권을 하나 누르면 지도에 두 도시를 가장 적은 객차로 잇는 노선이 파란색으로 표시됩니다. 이것이 이번 판의 목표입니다.',
    demo: '하나 대신 눌러 줘',
  },
  draw: {
    title: '객차 카드 뽑기',
    body: '당신 차례에 공개 카드나 더미를 눌러 한 턴에 2장을 가져가세요. 목표 노선에 필요한 색을 최대한 모으세요.',
    demo: '한 장 대신 뽑아 줘',
  },
  claim: {
    title: '노선 하나 점령',
    body: '같은 색 카드가 충분하면 지도에서 점령할 수 있는 노선이 빛납니다. 노선을 누르고, 어떤 카드로 낼지 고르고, 확정하면 바로 점수를 얻습니다.',
    demo: '하나 대신 골라 줘',
  },
};

/** What the app observed since the guide (re)started. */
export interface MerGuideSignals {
  /** A ticket is pinned on the board. */
  ticketPinned: boolean;
  /** Train cards the human drew since the guide started. */
  draws: number;
  /** Routes the human owns now minus routes owned when the guide started. */
  claims: number;
}

/** Returns the first step still unmet at or after `step`, or `'done'`. Steps never go backwards. */
export function advanceGuide(step: MerGuideStep | 'done', signals: MerGuideSignals): MerGuideStep | 'done' {
  if (step === 'done') return 'done';
  const met: Record<MerGuideStep, boolean> = {
    ticket: signals.ticketPinned,
    draw: signals.draws > 0,
    claim: signals.claims > 0,
  };
  for (let i = MER_GUIDE_STEPS.indexOf(step); i < MER_GUIDE_STEPS.length; i++) {
    const s = MER_GUIDE_STEPS[i];
    if (!met[s]) return s;
  }
  return 'done';
}
