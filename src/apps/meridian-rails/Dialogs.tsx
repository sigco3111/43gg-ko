import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CircleDollarSign,
  Flag,
  Info,
  MapPin,
  Mountain,
  Ship,
  Sparkles,
  Ticket,
  TrainFront,
  Trophy,
  Users,
} from 'lucide-react';
import type {
  CardCounts,
  DestinationTicket,
  PlayerFinalScore,
  PrivatePlayerState,
  PublicGameState,
  PublicPlayerState,
  PublicTunnelChallenge,
  RouteDefinition,
  TrainCardColor,
} from './engine.ts';
import {
  countCards,
  routePaymentOptions,
  stationPaymentOptions,
  tunnelExtraOptions,
} from './engine.ts';
import {
  PLAYER_COLOR_HEX,
  ROUTE_BY_ID,
  ROUTE_COLOR_NAME,
  ROUTE_LENGTH_POINTS,
  TICKET_BY_ID,
  cityName,
  routeTitle,
  routeTypeLabel,
  ticketTitle,
} from './data.ts';
import { routeShortfall } from './insights.ts';
import { Badge, Button, LONG_TICKET_HINT, Modal, TicketCard, TrainCard } from './ui.tsx';
import { cn } from './utils.ts';

function PaymentCardRow({ payment, size = 'xs' }: { payment: CardCounts; size?: 'xs' | 'sm' }) {
  const entries = (Object.entries(payment) as [TrainCardColor, number][]).filter(([, n]) => n > 0);
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {entries.map(([color, count]) => (
        <div key={color} className="relative">
          <TrainCard color={color} size={size} />
          {count > 1 && <span className="card-count">{count}</span>}
        </div>
      ))}
    </div>
  );
}

export function ClaimRouteDialog({
  route,
  self,
  me,
  acting,
  blockedReason,
  onClose,
  onConfirm,
}: {
  route: RouteDefinition | null;
  self: PrivatePlayerState | null;
  me: PublicPlayerState | null;
  acting: boolean;
  blockedReason?: string | null;
  onClose: () => void;
  onConfirm: (payment: CardCounts) => void;
}) {
  const options = useMemo(
    () => (route && self && me ? routePaymentOptions(route, self.trainCards, me.trainCarsRemaining) : []),
    [route, self, me],
  );
  const shortfall = useMemo(
    () => (route && self && me ? routeShortfall(route, self.trainCards, me.trainCarsRemaining) : null),
    [route, self, me],
  );
  const [selected, setSelected] = useState(0);
  useEffect(() => setSelected(0), [route?.id]);

  if (!route) return null;
  const payment = options[selected];
  const color = ROUTE_COLOR_NAME[route.color];

  return (
    <Modal
      open={Boolean(route)}
      onClose={onClose}
      title={routeTitle(route)}
      subtitle={`${color}노선 · ${route.length} 량 · 점령 시 ${route.points} 점 · ${routeTypeLabel(route)}`}
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] text-(--mer-paper-500)">{blockedReason ? '' : '낸 카드는 버린 카드 더미로 들어갑니다.'}</p>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              {blockedReason || options.length === 0 ? '닫기' : '취소'}
            </Button>
            {!blockedReason && options.length > 0 && (
              <Button disabled={!payment || acting} loading={acting} onClick={() => payment && onConfirm(payment)}>
                <TrainFront className="size-4" /> {route.type === 'TUNNEL' ? '카드를 내고 터널 뚫기' : '점령 확정'}
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge tone="brass">
          <CircleDollarSign className="size-3" /> {route.points} 점
        </Badge>
        <Badge tone="neutral">{route.length} 량</Badge>
        {route.type === 'TUNNEL' && (
          <Badge tone="red">
            <Mountain className="size-3" /> 터널
          </Badge>
        )}
        {route.type === 'FERRY' && (
          <Badge tone="blue">
            <Ship className="size-3" /> 여객선 · {route.requiredLocomotives} 와일드 카드
          </Badge>
        )}
        {route.pairRouteId && <Badge tone="neutral">복선 노선</Badge>}
      </div>

      {blockedReason && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-xs leading-5 text-(--mer-paper-200)">
          <Info className="mt-0.5 size-4 shrink-0 text-(--mer-brass-300)" />
          <span>{blockedReason}</span>
        </div>
      )}

      {route.type === 'FERRY' && (
        <div className="mb-4 rounded-xl border border-sky-400/20 bg-sky-400/[0.06] p-3 text-xs leading-6 text-sky-100/90">
          <p className="font-semibold text-sky-200">여객선</p>
          이 항로는 최소 {route.requiredLocomotives} 장의 와일드 카드가 필요하며, 나머지 칸은 같은 색 카드로 채우세요.
        </div>
      )}

      {route.type === 'TUNNEL' && (
        <div className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-3 text-xs leading-6 text-amber-100/90">
          <p className="font-semibold text-amber-200">터널은 위험합니다</p>
          카드를 낸 뒤 더미에서 3장을 뒤집습니다: 낸 카드와 같은 색 (또는 와일드 카드)이 나올 때마다 1장씩 더 내야 합니다. 못 내거나 내기 싫으면 포기하고 낸 카드를 되찾을 수 있지만 이번 턴은 끝납니다.
        </div>
      )}

      {!blockedReason && options.length > 0 && (
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold text-(--mer-paper-200)">어떤 카드로 낼지 선택</p>
          <p className="text-[10px] text-(--mer-paper-500)">{options.length} 가지 방법</p>
        </div>
      )}

      {blockedReason ? null : options.length === 0 ? (
        <div className="rounded-xl border border-red-400/20 bg-red-400/[0.05] p-4 text-sm leading-6 text-red-100/90">
          <p className="font-semibold">아직 점령할 수 없습니다</p>
          <p className="mt-1 text-xs text-red-100/80">{shortfall?.message ?? '손패가 부족합니다.'}먼저 카드를 뽑아 모아 보세요.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {options.map((option, index) => {
            const locos = option.LOCOMOTIVE ?? 0;
            return (
              <button
                key={index}
                type="button"
                onClick={() => setSelected(index)}
                className={cn(
                  'flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition cursor-pointer',
                  selected === index
                    ? 'border-(--mer-brass-400)/50 bg-(--mer-brass-400)/[0.08]'
                    : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20',
                )}
              >
                <PaymentCardRow payment={option} />
                <span className="text-[10px] font-semibold text-(--mer-paper-400)">
                  {locos > 0 ? `와일드 카드 ${locos} 장 포함` : '전부 같은 색'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-4 rounded-xl border border-white/[0.06] bg-black/15 p-3">
        <p className="text-[11px] font-semibold text-(--mer-paper-400)">내 손패</p>
        <div className="mt-2">
          {self && countCards(self.trainCards) > 0 ? (
            <PaymentCardRow payment={self.trainCards} size="xs" />
          ) : (
            <p className="text-[11px] text-(--mer-paper-500)">아직 손패가 없습니다</p>
          )}
        </div>
      </div>
    </Modal>
  );
}

export function StationDialog({
  cityId,
  self,
  me,
  pub,
  acting,
  onClose,
  onConfirm,
}: {
  cityId: string | null;
  self: PrivatePlayerState | null;
  me: PublicPlayerState | null;
  pub: PublicGameState;
  acting: boolean;
  onClose: () => void;
  onConfirm: (payment: CardCounts) => void;
}) {
  const options = useMemo(
    () => (self && me ? stationPaymentOptions(me.stationsRemaining, self.trainCards) : []),
    [self, me],
  );
  const [selected, setSelected] = useState(0);
  useEffect(() => setSelected(0), [cityId]);

  if (!cityId || !me) return null;
  const cost = 3 - me.stationsRemaining + 1;
  const payment = options[selected];
  const owner = pub.stations.find((station) => station.cityId === cityId);
  const ownerPlayer = owner ? pub.players.find((player) => player.id === owner.ownerPlayerId) : null;

  return (
    <Modal
      open={Boolean(cityId)}
      onClose={onClose}
      title={`에 ${cityName(cityId)} 역 짓기`}
      subtitle={`당신의 제 ${4 - me.stationsRemaining} 번째 역 · 필요: ${cost} 장의 같은 색 카드 (와일드 카드로 대체 가능)`}
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] text-(--mer-paper-500)">짓지 않은 역은 정산 때 하나당 +4점입니다.</p>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              취소
            </Button>
            <Button disabled={!payment || acting} loading={acting} onClick={() => payment && onConfirm(payment)}>
              역 짓기
            </Button>
          </div>
        </div>
      }
    >
      {ownerPlayer ? (
        <div className="rounded-xl border border-red-400/20 bg-red-400/[0.05] p-4 text-sm text-red-100/90">
          이 도시에는 이미 {ownerPlayer.displayName} 의 역이 있어 중복으로 지을 수 없습니다.
        </div>
      ) : (
        <>
          <div className="mb-4 flex items-center gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.05] p-3">
            <span className="grid size-9 place-items-center rounded-lg bg-emerald-400/10 text-emerald-200">
              <MapPin className="size-4" />
            </span>
            <div className="text-xs leading-5 text-(--mer-paper-300)">
              <p className="font-semibold text-emerald-100">{cityName(cityId)} 아직 역이 없습니다</p>
              <p className="text-(--mer-paper-400)">정산 때 이 역은 상대의 노선 하나를 빌려 쓸 수 있어 승차권 연결을 도와줍니다. {cityName(cityId)} 손패가 부족합니다: 제</p>
            </div>
          </div>
          <p className="mb-2 text-xs font-semibold text-(--mer-paper-200)">어떤 카드로 낼지 선택</p>
          {options.length === 0 ? (
            <div className="rounded-xl border border-red-400/20 bg-red-400/[0.05] p-4 text-sm text-red-100/90">
              번째 역은 {4 - me.stationsRemaining} 장의 같은 색 카드가 필요합니다. {cost} 장
            </div>
          ) : (
            <div className="space-y-2">
              {options.map((option, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelected(index)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition cursor-pointer',
                    selected === index
                      ? 'border-(--mer-brass-400)/50 bg-(--mer-brass-400)/[0.08]'
                      : 'border-white/[0.08] bg-white/[0.02] hover:border-white/20',
                  )}
                >
                  <PaymentCardRow payment={option} />
                  <span className="text-[10px] text-(--mer-paper-400)">{countCards(option)} 목적지 승차권 고르기</span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </Modal>
  );
}

export function TicketDialog({
  open,
  offer,
  current,
  minKeep,
  initial,
  acting,
  noteFor,
  onClose,
  onConfirm,
}: {
  open: boolean;
  offer: DestinationTicket[];
  current: DestinationTicket[];
  minKeep: number;
  initial: boolean;
  acting: boolean;
  noteFor?: (ticket: DestinationTicket) => string | undefined;
  onClose: () => void;
  onConfirm: (kept: string[]) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const offerKey = offer.map((ticket) => ticket.id).join('|');

  useEffect(() => {
    setSelected([]);
  }, [offerKey]);

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const need = Math.min(minKeep, offer.length);
  const long = offer.find((ticket) => ticket.isLong);
  const keptPoints = offer
    .filter((ticket) => selected.includes(ticket.id))
    .reduce((sum, ticket) => sum + ticket.points, 0);
  const sorted = [...offer].sort((a, b) => Number(b.isLong) - Number(a.isLong));

  return (
    <Modal
      open={open && offer.length > 0}
      onClose={onClose}
      closable={!initial}
      title={initial ? '남길 승차권 고르기' : '승차권은 이번 판의 목표입니다: 자신의 철도로 승차권에 적힌 두 도시를 연결하세요.'}
      subtitle={
        initial
          ? '새로 뽑은'
          : `장의 승차권 중 최소 1장을 남기고 나머지는 승차권 더미 맨 아래에 돌려놓으세요. ${offer.length} 선택됨`
      }
      size="lg"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-(--mer-paper-400)">
            (총 <b className="text-(--mer-brass-200)">{selected.length}</b> 목적지 승차권 고르기
            {selected.length > 0 && <>점) {keptPoints} · 최소 더 골라야 함:</>}
            {selected.length < need && <span className="text-(--mer-paper-500)"> 나중에 고르기 {need - selected.length} 목적지 승차권 고르기</span>}
          </p>
          <div className="flex gap-2">
            {!initial && (
              <Button variant="ghost" onClick={onClose}>
                이 승차권 남기기
              </Button>
            )}
            <Button
              disabled={selected.length < need || acting}
              loading={acting}
              onClick={() => onConfirm(selected)}
            >
              <Ticket className="size-4" /> 게임 종료 때 두 도시가 연결되어 있으면 승차권의 점수를 얻습니다. {selected.length} 목적지 승차권 고르기
            </Button>
          </div>
        </div>
      }
    >
      <div className="mb-4 grid gap-2 text-xs leading-5 text-(--mer-paper-300) sm:grid-cols-2">
        <div className="flex gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.05] p-3">
          <span className="font-bold text-emerald-300">+</span>
          <span>연결되지 않으면 같은 점수를 잃습니다. 욕심내지 말고 길이 맞는 것을 고르세요.</span>
        </div>
        <div className="flex gap-2 rounded-xl border border-red-400/20 bg-red-400/[0.05] p-3">
          <span className="font-bold text-red-300">−</span>
          <span>파란색은 장거리 승차권입니다.</span>
        </div>
      </div>

      {initial && long && (
        <div className="mb-4 flex gap-2.5 rounded-xl border border-sky-400/30 bg-sky-400/[0.07] p-3 text-xs leading-5 text-sky-50/90">
          <Info className="mt-0.5 size-4 shrink-0 text-sky-300" />
          <span>
            <b className="text-sky-200">작은 팁: 도시가 가깝고 방향이 같은 승차권이 함께 완성하기 쉽습니다.</b>
            {LONG_TICKET_HINT}
          </span>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {sorted.map((ticket) => (
          <TicketCard
            key={ticket.id}
            ticket={ticket}
            selected={selected.includes(ticket.id)}
            note={noteFor?.(ticket)}
            onClick={() => toggle(ticket.id)}
          />
        ))}
      </div>

      <p className="mt-3 text-[11px] text-(--mer-paper-500)">
        시작 때 남기지 않은 승차권은 게임에서 바로 제외됩니다.
        {initial ? '이미 가진 승차권:' : ''}
      </p>

      {current.length > 0 && (
        <div className="mt-5 border-t border-white/[0.07] pt-4">
          <p className="mb-2 text-[11px] font-semibold text-(--mer-paper-400)">장 {current.length} 터널은 추가로 내야 합니다:</p>
          <div className="flex flex-wrap gap-2">
            {current.map((ticket) => (
              <span
                key={ticket.id}
                className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] text-(--mer-paper-300)"
              >
                {ticketTitle(ticket)} · {ticket.points} 점
              </span>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}

export function TunnelDialog({
  challenge,
  self,
  acting,
  onConfirm,
  onCancel,
  open,
  onClose,
}: {
  challenge: PublicTunnelChallenge | null;
  self: PrivatePlayerState | null;
  acting: boolean;
  onConfirm: (extra: CardCounts) => void;
  onCancel: () => void;
  open: boolean;
  onClose: () => void;
}) {
  const options = useMemo(
    () =>
      challenge && self
        ? tunnelExtraOptions(challenge.setColor, challenge.surcharge, self.trainCards)
        : [],
    [challenge, self],
  );
  const [selected, setSelected] = useState(0);
  useEffect(() => setSelected(0), [challenge?.routeId, challenge?.surcharge]);

  if (!challenge) return null;
  const extra = options[selected];
  const route = ROUTE_COLOR_NAME[challenge.setColor === 'LOCOMOTIVE' ? 'GRAY' : challenge.setColor];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={challenge.surcharge > 0 ? `장 ${challenge.surcharge} 터널이 무사히 뚫렸습니다` : '터널 노선'}
      subtitle={ROUTE_BY_ID.get(challenge.routeId) ? routeTitle(ROUTE_BY_ID.get(challenge.routeId)!) : '포기하고 낸 카드 되찾기'}
      footer={
        <div className="flex items-center justify-between gap-3">
          <Button variant="secondary" onClick={onCancel} disabled={acting}>
            추가로 내기:
          </Button>
          <Button disabled={!extra || acting} loading={acting} onClick={() => extra && onConfirm(extra)}>
            장, 노선 점령 {challenge.surcharge} 더미에서 뒤집은 카드:
          </Button>
        </div>
      }
    >
      <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-amber-100">
          <Mountain className="size-4" /> 더미가 비어서 이번에는 추가로 내지 않아도 됩니다. {challenge.revealed.length} 터널이 무사히 뚫렸습니다
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {challenge.revealed.length === 0 ? (
            <p className="text-xs text-(--mer-paper-400)">+1이 표시된 카드는 당신이 낸</p>
          ) : (
            challenge.revealed.map((card, index) => (
              <div key={index} className="relative">
                <TrainCard color={card} size="md" />
                {(card === 'LOCOMOTIVE' || card === challenge.setColor) && (
                  <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-(--mer-rail-500) text-[10px] font-black text-white shadow">
                    +1
                  </span>
                )}
              </div>
            ))
          )}
        </div>
        <p className="mt-3 text-xs text-(--mer-paper-300)">
          카드{challenge.setColor === 'LOCOMOTIVE' ? '와일드 카드' : <b className="text-(--mer-paper-50)">{route}와 같아서 추가로 내야 합니다:</b>}와일드 카드.{' '}
          <span className="font-bold text-amber-200">{challenge.surcharge} 목적지 승차권 고르기</span>
          {challenge.setColor === 'LOCOMOTIVE' ? '카드 (또는 와일드 카드).' : `${route}이미 낸 카드`}
        </p>
      </div>

      <div className="mt-4 rounded-xl border border-white/[0.07] bg-black/15 p-3">
        <p className="text-[11px] font-semibold text-(--mer-paper-400)">어떤 카드로 추가로 낼지 선택</p>
        <div className="mt-2">
          <PaymentCardRow payment={challenge.laidDown} />
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold text-(--mer-paper-200)">손패가 부족해 추가로 낼 수 없으니 이 터널은 포기해야 합니다. 낸 카드는 손으로 돌아옵니다.</p>
        {options.length === 0 ? (
          <div className="rounded-xl border border-red-400/20 bg-red-400/[0.05] p-3 text-xs text-red-100/90">
            종착역 · 최종 정산
          </div>
        ) : (
          <div className="space-y-2">
            {options.map((option, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setSelected(index)}
                className={cn(
                  'flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition cursor-pointer',
                  selected === index
                    ? 'border-(--mer-brass-400)/50 bg-(--mer-brass-400)/[0.08]'
                    : 'border-white/[0.08] bg-white/[0.02]',
                )}
              >
                <PaymentCardRow payment={option} />
                <span className="text-[10px] text-(--mer-paper-400)">{countCards(option)} 목적지 승차권 고르기</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}

export function FinalScoreDialog({
  open,
  onClose,
  pub,
  selfPlayerId,
  onRematch,
  onNewSetup,
}: {
  open: boolean;
  onClose: () => void;
  pub: PublicGameState;
  selfPlayerId: string | null;
  onRematch: () => void;
  onNewSetup: () => void;
}) {
  const ranked = [...pub.players].sort((a, b) => {
    const ra = a.finalScore?.rank ?? 99;
    const rb = b.finalScore?.rank ?? 99;
    return ra - rb || (b.finalScore?.total ?? 0) - (a.finalScore?.total ?? 0);
  });
  const winners = pub.players.filter((player) => pub.winnerPlayerIds.includes(player.id));
  const mine = pub.players.find((player) => player.id === selfPlayerId)?.finalScore ?? null;
  const iWon = Boolean(selfPlayerId && pub.winnerPlayerIds.includes(selfPlayerId));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="공동 승리"
      subtitle={
        winners.length > 1
          ? `${winners.map((player) => player.displayName).join('、')} 승리 달성`
          : `${winners[0]?.displayName ?? '—'} 상대 설정 조정`
      }
      size="xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" onClick={onNewSetup}>
            지도 보기
          </Button>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              한 판 더
            </Button>
            <Button onClick={onRematch}>
              <TrainFront className="size-4" /> 당신과 상대가 공동 1위입니다!
            </Button>
          </div>
        </div>
      }
    >
      <div className="mb-4 flex items-center gap-3 rounded-xl border border-(--mer-brass-400)/25 bg-gradient-to-r from-(--mer-brass-400)/[0.12] to-transparent p-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-(--mer-brass-400) text-stone-950 shadow-lg">
          <Trophy className="size-5" />
        </span>
        <div>
          <p className="mer-display text-xl text-(--mer-paper-50)">
            {iWon ? (winners.length > 1 ? '당신이 이겼습니다!' : '승리') : winners.length > 1 ? '승리 달성' : `${winners[0]?.displayName ?? ''} 획득 점수:`}
          </p>
          <p className="text-xs text-(--mer-paper-400)">
            {mine
              ? `점, 순위 ${mine.total} 위, 완성한 승차권: ${mine.rank} 장. ${mine.completedTicketCount} 대국 종료`
              : '순위'}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/[0.08]">
        <table className="w-full min-w-[600px] text-left text-xs">
          <thead className="bg-white/[0.04] text-[11px] text-(--mer-paper-400)">
            <tr>
              <th className="px-3 py-2.5">플레이어</th>
              <th className="px-3 py-2.5">점령한 노선 점수</th>
              <th className="px-3 py-2.5 text-right" title="노선">완성한 승차권 점수</th>
              <th className="px-3 py-2.5 text-right" title="완성한 승차권">미완성 승차권 감점</th>
              <th className="px-3 py-2.5 text-right" title="미완성">쓰지 않은 역마다 +4</th>
              <th className="px-3 py-2.5 text-right" title="역">최장 간선 보너스 +10</th>
              <th className="px-3 py-2.5 text-right" title="최장 간선">총점</th>
              <th className="px-3 py-2.5 text-right">컴퓨터</th>
            </tr>
          </thead>
          <tbody>
            {ranked.map((player) => {
              const score = player.finalScore as PlayerFinalScore | null;
              return (
                <tr key={player.id} className={cn('border-t border-white/[0.06]', score?.rank === 1 && 'bg-(--mer-brass-400)/[0.05]')}>
                  <td className="px-3 py-3">
                    <span
                      className={cn(
                        'grid size-6 place-items-center rounded-full text-[10px] font-black',
                        score?.rank === 1 ? 'bg-(--mer-brass-300) text-stone-950' : 'bg-white/[0.06] text-(--mer-paper-300)',
                      )}
                    >
                      {score?.rank ?? '—'}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ background: PLAYER_COLOR_HEX[player.color] }}
                      />
                      <span className="font-semibold text-(--mer-paper-100)">{player.displayName}</span>
                      {player.isBot && <Badge tone="neutral">나</Badge>}
                      {player.id === selfPlayerId && <Badge tone="brass">완성</Badge>}
                      {score?.hasLongestRoute && (
                        <span title="최장 간선">
                          <Sparkles className="size-3.5 text-(--mer-brass-300)" />
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[10px] text-(--mer-paper-500)">
                      장의 승차권 · 최장 노선 {score?.completedTicketCount ?? 0} 칸 {score?.longestPathLength ?? 0} 의 승차권
                    </p>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-(--mer-paper-200)">{score?.routePoints ?? '—'}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-emerald-300">+{score?.ticketPointsGained ?? 0}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-red-300">−{score?.ticketPointsLost ?? 0}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-(--mer-paper-200)">{score?.stationPoints ?? 0}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-(--mer-brass-300)">
                    {score?.longestRouteBonus ? `+${score.longestRouteBonus}` : '—'}
                  </td>
                  <td className="px-3 py-3 text-right">
                    <span className="mer-display text-lg font-bold text-(--mer-paper-50)">{score?.total ?? 0}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {ranked.map((player) => {
          const score = player.finalScore;
          if (!score) return null;
          return (
            <div key={player.id} className="rounded-xl border border-white/[0.07] bg-black/10 p-3">
              <p className="flex items-center gap-2 text-xs font-semibold text-(--mer-paper-200)">
                <span className="size-2 rounded-full" style={{ background: PLAYER_COLOR_HEX[player.color] }} />
                {player.displayName} 가진 승차권 없음
              </p>
              <div className="mt-2 space-y-1">
                {score.ticketOutcomes.map((outcome) => (
                  <div key={outcome.ticketId} className="flex items-center justify-between gap-2 text-[11px]">
                    <span className={outcome.completed ? 'text-(--mer-paper-300)' : 'text-(--mer-paper-500) line-through'}>
                      {ticketTitle(TICKET_BY_ID.get(outcome.ticketId) ?? decodeTicket(outcome.ticketId))}
                    </span>
                    <span className={outcome.completed ? 'font-semibold text-emerald-300' : 'font-semibold text-red-300'}>
                      {outcome.completed ? '+' : '−'}
                      {Math.abs(outcome.points)}
                    </span>
                  </div>
                ))}
                {score.ticketOutcomes.length === 0 && (
                  <p className="text-[10px] text-(--mer-paper-500)">역 빌리기:</p>
                )}
              </div>
              {Object.keys(score.borrowedRouteByCity).length > 0 && (
                <p className="mt-2 text-[10px] text-amber-200/80">
                  역에서 빌림{Object.entries(score.borrowedRouteByCity)
                    .map(([city, routeId]) => {
                      const borrowed = ROUTE_BY_ID.get(String(routeId));
                      return `${cityName(city)}노선 하나 ${borrowed ? routeTitle(borrowed) : '(나)'}`;
                    })
                    .join('、')}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

function decodeTicket(id: string) {
  const parts = id.split('_');
  return {
    id,
    from: parts[0],
    to: parts[1],
    points: Number(parts[parts.length - 1].replace('pts', '')) || 0,
    isLong: false,
  } satisfies DestinationTicket;
}
