import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Hand,
  Layers,
  MapPin,
  Mountain,
  Ticket,
  TrainFront,
  Trophy,
  Warehouse,
} from 'lucide-react';
import type { PrivatePlayerState, PublicGameState, PublicPlayerState, TrainCardColor } from './engine.ts';
import { canDrawAnyCard, canTakeFaceUp } from './engine.ts';
import { CARD_COLOR_NAME, PLAYER_COLOR_HEX, ROUTE_BY_ID, routeTitle } from './data.ts';
import { Button, TrainCard } from './ui.tsx';
import { cn } from './utils.ts';

export interface GuideContext {
  pub: PublicGameState;
  self: PrivatePlayerState | null;
  me: PublicPlayerState | null;
  isMyTurn: boolean;
  acting: boolean;
  stationMode: boolean;
  affordableCount: number;
}

function anyCardDrawable(pub: PublicGameState): boolean {
  return canDrawAnyCard(
    {
      deck: new Array(pub.trainDeckCount).fill('RED' as TrainCardColor),
      discard: new Array(pub.trainDiscardCount).fill('RED' as TrainCardColor),
      faceUp: pub.faceUpTrainCards,
    },
    pub.turnPhase,
  );
}

export function ActionGuide({
  ctx,
  onOpenTickets,
  onOpenTunnel,
  onShowScores,
  onRematch,
}: {
  ctx: GuideContext;
  onOpenTickets: () => void;
  onOpenTunnel: () => void;
  onShowScores: () => void;
  onRematch: () => void;
}) {
  const { pub, self, me, isMyTurn, stationMode, affordableCount } = ctx;
  const active = pub.players.find((player) => player.id === pub.activePlayerId) ?? null;
  const phase = pub.turnPhase;

  if (pub.status === 'GAME_OVER') {
    const winners = pub.players.filter((player) => pub.winnerPlayerIds.includes(player.id));
    const iWon = Boolean(me && pub.winnerPlayerIds.includes(me.id));
    return (
      <GuideShell
        tone="brass"
        icon={Trophy}
        eyebrow="순위"
        title={iWon ? '모든 승차권이 공개되어 점수가 매겨졌습니다. 각자의 점수 내역을 보거나 바로 한 판 더 하세요.' : `${winners.map((p) => p.displayName).join('、')} 획득 점수:`}
      >
        <p>정산 보기</p>
        <div className="mt-3 flex gap-2">
          <Button size="sm" onClick={onShowScores} className="flex-1">
            <Trophy className="size-3.5" /> 준비 단계
          </Button>
          <Button size="sm" variant="secondary" onClick={onRematch} className="flex-1">
            <TrainFront className="size-3.5" /> 당신과 상대가 공동 1위입니다!
          </Button>
        </div>
      </GuideShell>
    );
  }

  if (pub.status === 'SETUP_TICKETS') {
    const pending = self?.pendingTicketOffer.length ?? 0;
    return (
      <GuideShell tone="sky" icon={Ticket} eyebrow="먼저 목적지 승차권을 고르세요" title={pending > 0 ? '시작 준비' : '승차권의 두 도시가 이번 판의 목표입니다. 시작할 때 승차권을 4장 뽑으며 최소 2장을 남깁니다.'}>
        <p>승차권 고르기 (</p>
        {pending > 0 && (
          <Button size="sm" className="mt-3 w-full animate-attention" onClick={onOpenTickets}>
            <Ticket className="size-3.5" /> 장){pending} 라운드
          </Button>
        )}
      </GuideShell>
    );
  }

  if (!isMyTurn) {
    return (
      <GuideShell
        tone="neutral"
        icon={active?.isBot ? Bot : Hand}
        eyebrow={`단계, 총 ${pub.turnNumber} 생각 중…`}
        title={`${active?.displayName ?? '의 차례이며, 당신 차례가 되어야 점령할 수 있습니다.'} 기다리는 동안 노선을 계획해 보세요: 승차권에 마우스를 올리면 (모바일은 한 번 누르기) 지도에 최단 연결안이 표시됩니다.`}
        accent={active ? PLAYER_COLOR_HEX[active.color] : undefined}
      >
        <p>최소 1장을 남기고 나머지는 승차권 더미 맨 아래에 돌려놓으세요.</p>
      </GuideShell>
    );
  }

  if (phase === 'SELECTING_TICKETS') {
    return (
      <GuideShell tone="sky" icon={Ticket} eyebrow="이번이 마지막 행동입니다" title="승차권은 이번 판의 목표입니다: 자신의 철도로 승차권에 적힌 두 도시를 연결하세요.">
        <p>승차권 보기</p>
        <Button size="sm" className="mt-3 w-full animate-attention" onClick={onOpenTickets}>
          <Ticket className="size-3.5" /> 추가로 내야 함:
        </Button>
      </GuideShell>
    );
  }

  if (phase === 'AWAITING_TUNNEL_PAYMENT') {
    const challenge = pub.tunnelChallenge;
    const route = challenge ? ROUTE_BY_ID.get(challenge.routeId) : null;
    return (
      <GuideShell tone="amber" icon={Mountain} eyebrow="터널" title={`이 터널 ${challenge?.surcharge ?? 0} 터널이 무사히 뚫렸습니다`}>
        <p>{route ? routeTitle(route) : '에서 같은 색 카드가 나왔습니다. 추가로 내면 점령할 수 있고, 포기하고 낸 카드를 되찾을 수도 있습니다.'} 터널 처리</p>
        <Button size="sm" className="mt-3 w-full animate-attention" onClick={onOpenTunnel}>
          <Mountain className="size-3.5" /> 카드 1장 더 뽑기
        </Button>
      </GuideShell>
    );
  }

  if (phase === 'DRAWING_SECOND_CARD') {
    return (
      <GuideShell tone="brass" icon={Layers} eyebrow="이번이 마지막 행동입니다" title="아래 공개 카드나 더미에서 한 장 더 가져가세요. 두 번째 장으로는 공개된 와일드 카드를 가져갈 수 없습니다.">
        <p>지도에서 빛나는 도시 누르기</p>
      </GuideShell>
    );
  }

  if (stationMode) {
    return (
      <GuideShell tone="green" icon={Warehouse} eyebrow="역 짓기" title="역은 상대의 노선 하나를 빌려 승차권을 잇게 해 줍니다. “역 짓기 취소”를 한 번 더 누르면 나갈 수 있습니다.">
        <p>넷 중 하나: 카드 뽑기, 빛나는 노선 점령 (</p>
      </GuideShell>
    );
  }

  const canDraw = anyCardDrawable(pub);
  const canTickets = self?.validActions.includes('DRAW_TICKETS') ?? false;
  const canStation = self?.validActions.includes('BUILD_STATION') ?? false;
  const nextStationCost = me ? 4 - me.stationsRemaining : 1;

  return (
    <GuideShell tone="brass" icon={TrainFront} eyebrow="이번이 마지막 행동입니다" title="승차권 완성:" highlight>
      <p className="lg:hidden">
        개 가능), 새 승차권 받기, 역 짓기.{affordableCount} 객차 카드 2장 뽑기
      </p>
      <ul className="mt-1 hidden space-y-1.5 lg:block">
        <GuideOption icon={Layers} ok={canDraw} title="아래 공개 카드나 더미를 누르세요" body={canDraw ? '뽑을 카드가 없습니다' : '노선 하나 점령'} />
        <GuideOption
          icon={TrainFront}
          ok={affordableCount > 0}
          title="지도에서 빛나는"
          body={affordableCount > 0 ? `개 노선을 지금 점령할 수 있습니다 ${affordableCount} 손패가 아직 모자라니 먼저 카드를 뽑아 같은 색 카드를 모으세요` : '새 승차권 받기'}
        />
        <GuideOption icon={Ticket} ok={canTickets} title="3장 뽑고 최소 1장 남기기" body={canTickets ? '승차권이 모두 소진되었습니다' : '역 짓기'} />
        <GuideOption
          icon={Warehouse}
          ok={canStation}
          title="역 3개를 모두 지었습니다"
          body={
            me && me.stationsRemaining === 0
              ? '이번에는'
              : canStation
                ? `장의 같은 색 카드가 ${nextStationCost} 필요:`
                : `카드 뽑기 구역 ${nextStationCost} 필요:`
          }
        />
      </ul>
    </GuideShell>
  );
}

function GuideOption({ icon: Icon, ok, title, body }: { icon: typeof Layers; ok: boolean; title: string; body: string }) {
  return (
    <li className={cn('flex items-center gap-2.5 rounded-lg px-2 py-1.5', ok ? 'bg-white/[0.04]' : 'opacity-45')}>
      <Icon className={cn('size-4 shrink-0', ok ? 'text-(--mer-brass-300)' : 'text-(--mer-paper-500)')} />
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-(--mer-paper-100)">{title}</span>
        <span className="block truncate text-[11px] text-(--mer-paper-400)">{body}</span>
      </span>
    </li>
  );
}

const TONES = {
  brass: 'border-(--mer-brass-400)/40 bg-gradient-to-br from-(--mer-brass-400)/[0.14] via-(--mer-brass-400)/[0.04] to-transparent',
  sky: 'border-sky-400/35 bg-gradient-to-br from-sky-400/[0.12] to-transparent',
  amber: 'border-amber-400/40 bg-gradient-to-br from-amber-400/[0.14] to-transparent',
  green: 'border-emerald-400/35 bg-gradient-to-br from-emerald-400/[0.12] to-transparent',
  neutral: 'border-white/[0.08] bg-white/[0.025]',
} as const;

function GuideShell({
  tone,
  icon: Icon,
  eyebrow,
  title,
  accent,
  highlight,
  children,
}: {
  tone: keyof typeof TONES;
  icon: typeof Layers;
  eyebrow: string;
  title: string;
  accent?: string;
  highlight?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      data-coach="guide"
      aria-live="polite"
      className={cn('relative overflow-hidden rounded-2xl border p-3.5 sm:p-4 shadow-xl', TONES[tone], highlight && 'animate-attention')}
    >
      <div className="flex items-start gap-3">
        <span
          className="grid size-9 sm:size-10 shrink-0 place-items-center rounded-xl bg-black/25 text-(--mer-brass-200)"
          style={accent ? { background: accent, color: '#fff' } : undefined}
        >
          <Icon className="size-4 sm:size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold text-(--mer-paper-400)">{eyebrow}</p>
          <h2 className="mer-display text-base sm:text-lg leading-snug text-(--mer-paper-50)">{title}</h2>
        </div>
      </div>
      <div className="mt-2 text-xs leading-5 text-(--mer-paper-300)">{children}</div>
    </section>
  );
}

export function Market({
  ctx,
  onDrawCard,
  onDrawTickets,
  onToggleStation,
}: {
  ctx: GuideContext;
  onDrawCard: (source: 'FACE_UP' | 'DECK', slotIndex?: number) => void;
  onDrawTickets: () => void;
  onToggleStation: () => void;
}) {
  const { pub, self, me, isMyTurn, acting, stationMode } = ctx;
  const phase = pub.turnPhase;
  const valid = new Set(self?.validActions ?? []);
  const drawPhase = isMyTurn && (phase === 'STANDBY' || phase === 'DRAWING_SECOND_CARD') && !stationMode;
  const canDraw = drawPhase && valid.has('DRAW_TRAIN_CARD');
  const deckAvailable = pub.trainDeckCount + pub.trainDiscardCount > 0;
  const standby = isMyTurn && phase === 'STANDBY';
  const canTickets = standby && !stationMode && valid.has('DRAW_TICKETS');
  const canStation = standby && valid.has('BUILD_STATION');
  const live = canDraw && !acting;

  // Touch and pen: the first tap only selects (shows what will happen), a second tap on the same
  // card or the confirm button takes it. Mouse clicks and keyboard activation act at once.
  const pointerType = useRef<string>('mouse');
  const [armed, setArmed] = useState<{ key: string; label: string; run: () => void } | null>(null);
  useEffect(() => setArmed(null), [pub.version, phase, isMyTurn]);
  const armedRef = useRef<HTMLDivElement>(null);
  // On phones the market sits at the bottom of a scrolling panel: bring the confirm bar into view.
  useEffect(() => {
    if (armed) armedRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [armed]);
  const tap = (key: string, label: string, run: () => void) => {
    if (pointerType.current === 'mouse' || armed?.key === key) {
      setArmed(null);
      run();
      return;
    }
    setArmed({ key, label, run });
  };

  return (
    <section
      data-coach="market"
      className="mer-panel overflow-hidden rounded-2xl"
      onPointerDownCapture={(event) => {
        pointerType.current = event.pointerType || 'mouse';
      }}
      onKeyDownCapture={() => {
        pointerType.current = 'mouse';
      }}
    >
      <header className="flex items-center justify-between gap-2 px-4 pt-3.5">
        <h2 className="flex items-center gap-2 mer-display text-base text-(--mer-paper-50)">
          <Layers className="size-4 text-(--mer-brass-300)" /> 1장 더 가져가기
        </h2>
        <p className={cn('text-[11px]', live ? 'font-semibold text-(--mer-brass-200)' : 'text-(--mer-paper-500)')}>
          {live
            ? phase === 'DRAWING_SECOND_CARD'
              ? '카드 한 장을 눌러 가져가세요'
              : '한 턴에 2장 뽑을 수 있습니다'
            : '비어 있음'}
        </p>
      </header>

      <div className={cn('mx-3 mt-2.5 rounded-xl p-2.5 transition', live ? 'bg-(--mer-brass-400)/[0.07] ring-1 ring-(--mer-brass-400)/40' : 'bg-black/15')}>
        <div className="grid grid-cols-6 items-end gap-1.5">
          {pub.faceUpTrainCards.map((card, index) => {
            const legal = Boolean(canDraw && card && canTakeFaceUp(phase, card));
            if (!card) {
              return (
                <div
                  key={`empty-${index}`}
                  className="grid h-16 place-items-center rounded-md border border-dashed border-white/10 text-[10px] text-(--mer-paper-500)"
                >
                  이 와일드 카드를 가져가기 (이번 턴은 이 1장만 가져감)
                </div>
              );
            }
            const blockedLoco = canDraw && card === 'LOCOMOTIVE' && phase === 'DRAWING_SECOND_CARD';
            return (
              <div
                key={`${index}-${card}`}
                className={cn(
                  'relative animate-card-in rounded-md transition',
                  armed?.key === `face-${index}` && '-translate-y-1.5 ring-2 ring-(--mer-brass-300)',
                )}
              >
                <TrainCard
                  color={card}
                  size="md"
                  fullWidth
                  disabled={(!legal && canDraw) || acting}
                  onClick={
                    legal && !acting
                      ? () =>
                          tap(
                            `face-${index}`,
                            card === 'LOCOMOTIVE' ? '이것 가져가기' : `이 와일드 카드를 가져가기 (가져가면 이번 턴은 이 1장만 가져갈 수 있음)${CARD_COLOR_NAME[card]}와 같아서 추가로 내야 합니다:`,
                            () => onDrawCard('FACE_UP', index),
                          )
                      : undefined
                  }
                  label={
                    legal
                      ? card === 'LOCOMOTIVE'
                        ? '두 번째 장으로는 공개된 와일드 카드를 가져갈 수 없습니다'
                        : `이 와일드 카드를 가져가기 (가져가면 이번 턴은 이 1장만 가져갈 수 있음)${CARD_COLOR_NAME[card]}와 같아서 추가로 내야 합니다:`
                      : blockedLoco
                        ? '가져갈 수 없음'
                        : CARD_COLOR_NAME[card]
                  }
                />
                {card === 'LOCOMOTIVE' && (
                  <span className="pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-(--mer-ink-950)/90 px-1 text-[9px] font-bold text-(--mer-brass-200)">
                    {blockedLoco ? '2장으로 계산' : '더미에서 한 장 뽑기'}
                  </span>
                )}
              </div>
            );
          })}
          <button
            type="button"
            disabled={!canDraw || !deckAvailable || acting}
            onClick={() => tap('deck', '더미에서 카드 한 장 뽑기 (남은', () => onDrawCard('DECK'))}
            className={cn(
              'card-back group flex h-16 w-full flex-col items-center justify-center text-[10px] font-bold text-(--mer-brass-100) transition',
              armed?.key === 'deck' && '-translate-y-1.5 ring-2 ring-(--mer-brass-300)',
              canDraw && deckAvailable && !acting ? 'hover:-translate-y-1 cursor-pointer' : 'cursor-default opacity-80',
            )}
            aria-label={`더미에서 색을 모르는 카드를 한 장 뽑습니다. 더미에 남은 ${pub.trainDeckCount} 라운드`}
            title={`장, 버린 카드 ${pub.trainDeckCount} 장은 더미가 다 떨어지면 다시 섞여 들어갑니다. ${pub.trainDiscardCount} 확정`}
          >
            <span className="relative z-[1] text-sm tabular-nums">{pub.trainDeckCount}</span>
            <span className="relative z-[1]">공개 카드</span>
          </button>
        </div>
        {armed && (
          <div ref={armedRef} className="mt-2.5 flex items-center justify-between gap-2 rounded-lg bg-black/30 px-2.5 py-1.5" role="status">
            <span className="min-w-0 truncate text-[11px] text-(--mer-paper-200)">{armed.label}？</span>
            <span className="flex shrink-0 gap-1.5">
              <Button size="sm" variant="ghost" onClick={() => setArmed(null)}>
                취소
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  const run = armed.run;
                  setArmed(null);
                  run();
                }}
              >
                <Check className="size-3.5" /> 뽑을 수 있는 카드가 없으니 다른 행동을 고르세요.
              </Button>
            </span>
          </div>
        )}
        {canDraw && !deckAvailable && !pub.faceUpTrainCards.some((card) => canTakeFaceUp(phase, card)) && (
          <p className="mt-2 text-[11px] leading-5 text-amber-200/90">새 승차권 3장 뽑기 (이번 턴 사용)</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 p-3">
        <button
          type="button"
          disabled={!canTickets || acting}
          onClick={() => tap('tickets', '승차권 더미에서 목적지 승차권 3장을 뽑아 최소 1장을 남깁니다', onDrawTickets)}
          className={cn(
            'flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition cursor-pointer disabled:cursor-default',
            armed?.key === 'tickets' && 'ring-2 ring-(--mer-brass-300)',
            canTickets && !acting
              ? 'border-sky-400/30 bg-sky-400/[0.06] hover:border-sky-300/60 hover:bg-sky-400/[0.12]'
              : 'border-white/[0.06] bg-white/[0.015] opacity-60',
          )}
          title="3장 뽑고 ≥1 남기기"
        >
          <span className="ticket-back card-back relative grid h-10 w-8 shrink-0 place-items-center rounded-md text-[10px] font-bold text-white">
            <span className="relative z-[1] tabular-nums">{pub.ticketDeckCount}</span>
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-(--mer-paper-100)">3장 뽑고 최소 1장 남기기</span>
            <span className="block text-[10px] text-(--mer-paper-400)">역이 없는 도시에 역을 하나 지으면, 정산 때 상대의 노선 하나를 빌려 쓸 수 있습니다</span>
          </span>
        </button>
        <button
          type="button"
          disabled={(!canStation && !stationMode) || acting}
          onClick={onToggleStation}
          className={cn(
            'flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition cursor-pointer disabled:cursor-default',
            stationMode
              ? 'border-emerald-300/60 bg-emerald-400/[0.16]'
              : canStation && !acting
                ? 'border-emerald-400/30 bg-emerald-400/[0.05] hover:border-emerald-300/60 hover:bg-emerald-400/[0.1]'
                : 'border-white/[0.06] bg-white/[0.015] opacity-60',
          )}
          title="역 짓기 취소"
        >
          <span className="grid h-10 w-8 shrink-0 place-items-center rounded-md bg-black/25 text-emerald-200">
            <MapPin className="size-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-semibold text-(--mer-paper-100)">{stationMode ? '남음' : '역 3개를 모두 지었습니다'}</span>
            <span className="block text-[10px] text-(--mer-paper-400)">개 {me?.stationsRemaining ?? 0} 개</span>
          </span>
        </button>
      </div>
    </section>
  );
}
