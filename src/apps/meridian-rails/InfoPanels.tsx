import { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, Layers, MapPin, ScrollText, Ticket, TrainFront } from 'lucide-react';
import type { DestinationTicket, PrivatePlayerState, PublicGameState, PublicPlayerState, TrainCardColor } from './engine.ts';
import { PLAYER_COLOR_HEX } from './data.ts';
import { planTicket, sortedHand } from './insights.ts';
import type { StoredLogEntry } from './types.ts';
import { Button, TicketCard, TrainCard } from './ui.tsx';
import { cn, formatClock } from './utils.ts';

export function HandTray({
  self,
  me,
  className,
}: {
  self: PrivatePlayerState | null;
  me: PublicPlayerState | null;
  className?: string;
}) {
  const entries = useMemo(() => (self ? sortedHand(self.trainCards) : []), [self]);
  const total = entries.reduce((sum, [, count]) => sum + count, 0);

  const previous = useRef<Partial<Record<TrainCardColor, number>> | null>(null);
  const [fresh, setFresh] = useState<Set<TrainCardColor>>(new Set());
  const freshTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (freshTimer.current) window.clearTimeout(freshTimer.current);
    },
    [],
  );
  useEffect(() => {
    if (!self) return;
    const before = previous.current;
    previous.current = { ...self.trainCards };
    if (!before) return;
    const grown = new Set<TrainCardColor>();
    for (const [color, count] of Object.entries(self.trainCards) as [TrainCardColor, number][]) {
      if (count > (before[color] ?? 0)) grown.add(color);
    }
    if (grown.size === 0) return;
    setFresh(grown);
    if (freshTimer.current) window.clearTimeout(freshTimer.current);
    freshTimer.current = window.setTimeout(() => setFresh(new Set()), 1800);
  }, [self]);

  return (
    <section data-coach="hand" className={cn('mer-panel rounded-2xl px-4 py-3', className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 className="flex items-center gap-2 mer-display text-base text-(--mer-paper-50)">
          <Layers className="size-4 text-(--mer-brass-300)" /> 내 손패
          <span className="font-sans text-xs font-semibold text-(--mer-paper-400)">{total} 목적지 승차권 고르기</span>
        </h2>
        {me && (
          <div className="flex items-center gap-3 text-[11px] text-(--mer-paper-400)">
            <span className="flex items-center gap-1" title="남은 역">
              <TrainFront className="size-3.5 text-(--mer-paper-300)" />
              <b className={cn('tabular-nums', me.trainCarsRemaining <= 6 ? 'text-red-300' : 'text-(--mer-paper-100)')}>
                {me.trainCarsRemaining}
              </b>
              량
            </span>
            <span className="flex items-center gap-1" title="아직 손패가 없습니다.">
              <MapPin className="size-3.5 text-(--mer-paper-300)" />
              <b className="tabular-nums text-(--mer-paper-100)">{me.stationsRemaining}</b> 누군가의 객차가 2량 이하라서, 모두 한 번씩 더 행동할 수 있습니다
            </span>
          </div>
        )}
      </div>
      <div className="mt-2.5 min-h-16">
        {!self ? (
          <p className="text-xs text-(--mer-paper-400)">손에 객차 카드가 아직 없습니다. 카드 뽑기 구역에서 몇 장 가져오세요.</p>
        ) : entries.length === 0 ? (
          <p className="pt-4 text-xs text-(--mer-paper-400)">신규</p>
        ) : (
          <div className="flex flex-wrap items-end gap-2">
            {entries.map(([color, count]) => (
              <div
                key={color}
                className={cn('relative transition-transform', fresh.has(color) && 'animate-card-in -translate-y-1')}
              >
                <TrainCard
                  color={color}
                  size="md"
                  count={count}
                  label={`${count} 목적지 승차권 고르기${color === 'LOCOMOTIVE' ? '와일드 카드' : ''}`}
                />
                {fresh.has(color) && (
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-emerald-500 px-1.5 text-[9px] font-black text-white shadow">
                    내 승차권
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export function TicketsPanel({
  self,
  pub,
  focusedTicketId,
  onFocusTicket,
  onOpenTickets,
}: {
  self: PrivatePlayerState | null;
  pub: PublicGameState;
  focusedTicketId: string | null;
  onFocusTicket: (ticket: DestinationTicket | null, pinned?: boolean) => void;
  onOpenTickets: () => void;
}) {
  const plans = useMemo(() => {
    const map = new Map<string, ReturnType<typeof planTicket>>();
    if (!self) return map;
    for (const ticket of self.tickets) {
      map.set(ticket.id, planTicket(ticket, pub.claims, self.playerId, pub.players.length));
    }
    return map;
  }, [self, pub.claims, pub.players.length]);

  const tickets = useMemo(() => {
    if (!self) return [];
    return [...self.tickets].sort((a, b) => {
      const da = plans.get(a.id)?.connected ? 1 : 0;
      const db = plans.get(b.id)?.connected ? 1 : 0;
      return da - db || b.points - a.points;
    });
  }, [self, plans]);

  const done = tickets.filter((ticket) => plans.get(ticket.id)?.connected);
  const gained = done.reduce((sum, ticket) => sum + ticket.points, 0);
  const atRisk = tickets
    .filter((ticket) => !plans.get(ticket.id)?.connected)
    .reduce((sum, ticket) => sum + ticket.points, 0);

  return (
    <section data-coach="tickets" className="mer-panel rounded-2xl p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 mer-display text-base text-(--mer-paper-50)">
          <Ticket className="size-4 text-(--mer-brass-300)" /> 완성됨
        </h2>
        {tickets.length > 0 && (
          <p className="text-[11px] text-(--mer-paper-400)">
            있음 <b className="text-emerald-300">+{gained}</b>
            <span className="mx-1 text-(--mer-paper-600)">·</span>
            쓰지 않은 역마다 +4 <b className="text-red-300">−{atRisk}</b>
          </p>
        )}
      </div>

      {self && self.pendingTicketOffer.length > 0 && (
        <Button size="sm" className="mb-3 w-full animate-attention" onClick={onOpenTickets}>
          <Ticket className="size-3.5" /> 장의 승차권이 선택을 기다립니다 {self.pendingTicketOffer.length} 고른 승차권이 여기에 나타납니다.
        </Button>
      )}

      {tickets.length === 0 ? (
        <p className="text-xs leading-5 text-(--mer-paper-400)">
          {pub.status === 'SETUP_TICKETS' ? '아직 승차권이 없습니다.' : '승차권에 마우스를 올리면 (모바일은 한 번 누르기) 지도에서 추천 노선을 볼 수 있습니다.'}
        </p>
      ) : (
        <>
          <p className="mb-2 text-[11px] text-(--mer-paper-500)">연결됨, 정산 때 점수 획득</p>
          <div className="space-y-2">
            {tickets.map((ticket) => {
              const plan = plans.get(ticket.id);
              const note = !plan
                ? undefined
                : plan.connected
                  ? '길이 막혔습니다: 역을 지어 상대의 노선을 빌릴 수 있습니다'
                  : !plan.reachable
                    ? '최소 더 필요:'
                    : `량 ( ${plan.trainsNeeded} 개 노선)${plan.routeIds.length} 대국 기록`;
              return (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  compact
                  completed={plan?.connected}
                  note={note}
                  selected={focusedTicketId === ticket.id}
                  onHover={(hovering) => onFocusTicket(hovering ? ticket : null)}
                  onClick={() => onFocusTicket(focusedTicketId === ticket.id ? null : ticket, true)}
                />
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

export function LogPanel({ log, pub }: { log: StoredLogEntry[]; pub: PublicGameState }) {
  const entries = [...log].reverse().slice(0, 40);
  const colorOf = new Map(pub.players.map((player) => [player.id, PLAYER_COLOR_HEX[player.color]]));
  return (
    <section className="mer-panel rounded-2xl p-4">
      <h2 className="mb-3 flex items-center gap-2 mer-display text-base text-(--mer-paper-50)">
        <ScrollText className="size-4 text-(--mer-brass-300)" /> 아직 아무 행동도 없습니다.
      </h2>
      {entries.length === 0 ? (
        <p className="text-xs text-(--mer-paper-400)">마지막 라운드!</p>
      ) : (
        <ol className="space-y-2">
          {entries.map((entry) => (
            <li key={entry.id} className="flex gap-2 text-[11px] leading-5">
              <span
                className="mt-1.5 size-2 shrink-0 rounded-full"
                style={{ background: (entry.playerId && colorOf.get(entry.playerId)) || '#8a7a62' }}
              />
              <div className="min-w-0 flex-1">
                <p className="text-(--mer-paper-200)">
                  {entry.summary}
                  {entry.actorKind === 'BOT' && <Bot className="ml-1 inline size-3 -translate-y-px text-(--mer-paper-500)" />}
                </p>
                <p className="text-[10px] text-(--mer-paper-500)">{formatClock(entry.createdAt)}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
