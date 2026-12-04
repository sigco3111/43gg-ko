import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Bot,
  Check,
  GraduationCap,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings2,
  Sparkles,
  Trophy,
  Undo2,
  User,
} from 'lucide-react';
import { coordKey, type Action, type GameEvent, type Rotation } from './engine/index.ts';
import { getCatalog } from './lib/catalog.ts';
import {
  COLOR_HEX,
  FIGURE_NAMES,
  GOOD_NAMES,
  describeAction,
  describeEvent,
  describePending,
  type LabelContext,
} from './lib/labels.ts';
import type { ClientView, LocalSeat } from './lib/types.ts';
import { BoardCanvas, type FeatureTarget, type SquareTarget } from './BoardCanvas.tsx';
import { FigureGlyph } from './FigureGlyph.tsx';
import { GuideBar } from './GuideBar.tsx';
import type { FcGuideStep } from './guide.ts';
import { SoundControl } from './SoundControl.tsx';
import { TileArt } from './TileArt.tsx';
import { sound } from './sound.ts';

const cat = getCatalog();

type MobileTab = 'play' | 'players' | 'log';

interface Props {
  view: ClientView;
  seats: LocalSeat[];
  humanSeat: number;
  legal: Action[];
  log: GameEvent[];
  seq: number;
  error: string | null;
  busy: boolean;
  onAction: (action: Action) => void;
  onOpenTour: () => void;
  onOpenRules: () => void;
  onRematch: () => void;
  onNewSetup: () => void;
  /** Current guided step, or null when the guide is off. */
  guideStep: FcGuideStep | null;
  /** A placement that scores right away for the active human, if any (used by the guide demo). */
  suggestedPlacement: Action | null;
  onSkipGuide: () => void;
  /** Only used in 0-human AI spectate mode. */
  spectatePaused?: boolean;
  onToggleSpectatePause?: () => void;
}

function actionSpot(a: Action, view: ClientView): { x: number; y: number; feature: number } | null {
  const fig = (id: number | undefined) => view.figures.find((f) => f.id === id) ?? null;
  switch (a.type) {
    case 'PLACE_FIGURE':
      return { x: view.turn.part.x, y: view.turn.part.y, feature: a.feature };
    case 'LAND':
      return view.pending?.type === 'LAND' ? { x: view.pending.x, y: view.pending.y, feature: a.feature } : null;
    case 'PLACE_MAGIC':
      return { x: a.x, y: a.y, feature: a.feature };
    case 'RESOLVE_MESSAGE':
    case 'CROP_REMOVE': {
      const f = fig(a.figureId);
      return f && { x: f.x, y: f.y, feature: f.feature };
    }
    case 'CROP_ADD': {
      const f = fig(a.nextTo);
      return f && { x: f.x, y: f.y, feature: f.feature };
    }
    default:
      return null;
  }
}

export function GameScreen({
  view,
  seats,
  humanSeat,
  legal,
  log,
  seq,
  error,
  busy,
  onAction,
  onOpenTour,
  onOpenRules,
  onRematch,
  onNewSetup,
  guideStep,
  suggestedPlacement,
  onSkipGuide,
  spectatePaused = false,
  onToggleSpectatePause,
}: Props) {
  const orderedSeats = useMemo(() => [...seats].sort((a, b) => a.seatIndex - b.seatIndex), [seats]);
  const humanSeats = useMemo(() => orderedSeats.filter((s) => !s.isBot), [orderedSeats]);
  const isSingleHuman = humanSeats.length === 1;
  const isMultiHuman = humanSeats.length > 1;
  const isAllBots = humanSeats.length === 0;
  const soleHumanSeat = isSingleHuman ? humanSeats[0].seatIndex : humanSeat;

  const names = orderedSeats.map((p) => p.displayName);
  const colors = orderedSeats.map((p) => COLOR_HEX[p.color]);
  const ctx: LabelContext = { view, names, cat };
  const pending = view.pending;
  const pendingSeat = pending ? orderedSeats[pending.player] ?? null : null;

  const [sel, setSel] = useState<{ x: number; y: number; rotation: Rotation } | null>(null);
  const [preferredRotation, setPreferredRotation] = useState<Rotation>(0);
  const [spot, setSpot] = useState<string | null>(null);
  const [showLog, setShowLog] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('play');
  const [hint, setHint] = useState<string | null>(null);
  // Touch and pen taps first select a spot (preview), a second tap or the confirm button acts.
  const pointerType = useRef<string>('mouse');

  useEffect(() => {
    setSel(null);
    setSpot(null);
    setHint(null);
  }, [seq]);

  const rotationsBySquare = useMemo(() => {
    const m = new Map<string, { x: number; y: number; rotations: Rotation[] }>();
    for (const a of legal) {
      if (a.type !== 'PLACE_TILE') continue;
      const k = coordKey(a.x, a.y);
      if (!m.has(k)) m.set(k, { x: a.x, y: a.y, rotations: [] });
      m.get(k)!.rotations.push(a.rotation);
    }
    return m;
  }, [legal]);

  const placing = pending?.type === 'PLACE_TILE' && rotationsBySquare.size > 0;
  const rotsForSel = sel ? (rotationsBySquare.get(coordKey(sel.x, sel.y))?.rotations ?? []) : [];
  const isLegal = sel ? rotsForSel.includes(sel.rotation) : false;

  const rotate = useCallback(
    (dir: 1 | -1 = 1) => {
      if (sel) {
        const next = (((sel.rotation + dir * 90 + 360) % 360) as Rotation);
        setSel({ ...sel, rotation: next });
        setPreferredRotation(next);
      } else {
        setPreferredRotation((r) => (((r + dir * 90 + 360) % 360) as Rotation));
      }
    },
    [sel],
  );

  const confirmTile = useCallback(() => {
    if (!sel || !pending || pending.type !== 'PLACE_TILE' || !isLegal) return;
    onAction({ type: 'PLACE_TILE', player: pending.player, x: sel.x, y: sel.y, rotation: sel.rotation });
  }, [sel, pending, onAction, isLegal]);

  useEffect(() => {
    if (!placing) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === 'r' || e.key === 'R') rotate(e.shiftKey ? -1 : 1);
      if (e.key === 'Enter') confirmTile();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [placing, rotate, confirmTile]);

  const squares: SquareTarget[] = [];
  if (placing) {
    for (const [k, s] of rotationsBySquare) {
      squares.push({
        key: `p${k}`,
        x: s.x,
        y: s.y,
        selected: sel !== null && coordKey(sel.x, sel.y) === k,
        onClick: () => {
          sound.play('click');
          if (sel && coordKey(sel.x, sel.y) === k) {
            const i = s.rotations.indexOf(sel.rotation);
            const next = s.rotations[(i + 1) % s.rotations.length];
            setSel({ ...sel, rotation: next });
            setPreferredRotation(next);
          } else {
            const rotation = s.rotations.includes(preferredRotation) ? preferredRotation : s.rotations[0];
            setSel({ x: s.x, y: s.y, rotation });
          }
        },
      });
    }
  }
  for (const a of legal) {
    if (a.type === 'PLACE_GOLD' || a.type === 'PICK_GOLD') {
      const key = `g${a.x},${a.y}`;
      squares.push({
        key,
        x: a.x,
        y: a.y,
        label: '은',
        selected: spot === key,
        onClick: () => {
          if (pointerType.current === 'mouse' || spot === key) onAction(a);
          else setSpot(key);
        },
      });
    }
  }

  const bySpot = useMemo(() => {
    const m = new Map<string, { x: number; y: number; feature: number; actions: Action[] }>();
    for (const a of legal) {
      const s = actionSpot(a, view);
      if (!s) continue;
      const k = `${s.x},${s.y}#${s.feature}`;
      if (!m.has(k)) m.set(k, { ...s, actions: [] });
      m.get(k)!.actions.push(a);
    }
    return m;
  }, [legal, view]);

  const features: FeatureTarget[] = [...bySpot.entries()].map(([k, s]) => ({
    key: k,
    x: s.x,
    y: s.y,
    feature: s.feature,
    selected: spot === k,
    label: s.actions.map((a) => describeAction(a, ctx)).join(' / '),
    onClick: () => {
      if (s.actions.length === 1 && (pointerType.current === 'mouse' || spot === k)) onAction(s.actions[0]);
      else setSpot(k);
    },
  }));

  const inHand = view.turn.part.tileId && !view.turn.part.placed ? view.turn.part.tileId : null;
  const ghost = placing && sel && pending?.type === 'PLACE_TILE' ? { tileId: pending.tileId, ...sel, legal: isLegal } : null;
  const focus = sel ?? (view.turn.part.placed ? { x: view.turn.part.x, y: view.turn.part.y } : null);

  const otherActions = legal.filter((a) => a.type !== 'PLACE_TILE');
  const goldSpot = spot?.startsWith('g') ? legal.find((a) => (a.type === 'PLACE_GOLD' || a.type === 'PICK_GOLD') && `g${a.x},${a.y}` === spot) : undefined;
  const spotActions = spot ? (goldSpot ? [goldSpot] : (bySpot.get(spot)?.actions ?? [])) : [];

  const runGuideDemo = () => {
    sound.play('click');
    setMobileTab('play');
    if (guideStep === 'figure') {
      const first = [...bySpot.keys()][0];
      if (first) {
        setSpot(first);
        setHint('위치 하나를 골랐습니다. 아래 버튼을 보고 확정하세요. 지도에서 다른 점을 눌러도 됩니다.');
      } else if (legal.some((a) => a.type === 'SKIP_FIGURE')) {
        setHint('이 땅에는 수하를 보낼 곳이 없습니다. 「이번 턴 보내지 않기」를 눌러 계속하세요.');
      } else {
        setHint('먼저 타일을 놓으세요. 점이 방금 놓은 타일 위에 나타납니다.');
      }
      return;
    }
    if (!placing) {
      setHint(isMultiHuman ? '사람 플레이어가 타일을 뽑을 때까지 기다린 뒤 시도하세요.' : '당신이 타일을 뽑을 때까지 기다린 뒤 시도하세요.');
      return;
    }
    const fallback = legal.find((a) => a.type === 'PLACE_TILE');
    const pick = (guideStep === 'score' ? suggestedPlacement : null) ?? suggestedPlacement ?? fallback;
    if (pick?.type === 'PLACE_TILE') {
      setSel({ x: pick.x, y: pick.y, rotation: pick.rotation });
      setHint(
        guideStep === 'score' && !suggestedPlacement
          ? '이 타일은 지금 닫을 수 없습니다. 수하가 있는 지형 옆에 먼저 이어 두고 다음 타일에서 마무리하세요.'
          : '미리보기를 배치해 두었습니다. 놓기만 확정하세요.',
      );
    }
  };
  const events = log
    .map((e, i) => ({ i, text: describeEvent(e, { names, cat }) }))
    .filter((e): e is { i: number; text: string } => e.text !== null)
    .reverse()
    .slice(0, 60);
  const finished = view.finished && view.final;

  const myState = isSingleHuman && soleHumanSeat >= 0 ? view.players[soleHumanSeat] : null;
  const remainingTiles = view.drawPileCount + view.riverPileCount;

  const winnerTitle = useMemo(() => {
    if (!finished || !view.final) return '';
    const winnerNames = view.final.winners.map((i) => names[i] ?? `플레이어 ${i + 1}`).join('、');
    if (isSingleHuman && soleHumanSeat >= 0) {
      return view.final.winners.includes(soleHumanSeat) ? '승리를 축하합니다!' : `${winnerNames} 승리 달성`;
    }
    return view.final.winners.length > 1 ? `동점 승리:${winnerNames}` : `${winnerNames} 승리했습니다!`;
  }, [finished, view.final, names, isSingleHuman, soleHumanSeat]);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      <header className="fc-topbar select-none">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-semibold text-amber-200 tabular-nums">
            제 {view.turn.number} 라운드 · 남은 {remainingTiles} 장
          </span>
          {isSingleHuman && myState && (
            <span className="hidden sm:inline text-xs text-slate-300 tabular-nums">
              내 점수:<b className="text-amber-300">{myState.score}</b> 점
            </span>
          )}
          {!isSingleHuman && !finished && pendingSeat && (
            <span
              data-testid="active-turn-badge"
              className="hidden sm:inline-flex min-w-0 items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-xs font-semibold text-amber-100"
            >
              <span className="fc-swatch" style={{ background: COLOR_HEX[pendingSeat.color] }} />
              <span className="truncate">
                {pendingSeat.isBot ? `${pendingSeat.displayName} 생각 중` : `현재:${pendingSeat.displayName}`}
              </span>
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {!isAllBots && (
            <button
              type="button"
              onClick={() => {
                sound.play('toggle');
                onOpenTour();
              }}
              className="fc-btn secondary py-1 px-2.5 text-xs"
              title="튜토리얼 다시 보기"
              aria-label="튜토리얼 다시 보기"
            >
              <GraduationCap className="size-3.5" />
              <span className="hidden sm:inline">튜토리얼</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenRules}
            className="fc-btn py-1 px-2.5 text-xs"
            title="그림 설명서"
            aria-label="그림 설명서"
          >
            <BookOpen className="size-3.5" />
            <span className="hidden sm:inline">설명서</span>
          </button>
          <SoundControl />
          <button
            type="button"
            onClick={onNewSetup}
            className="fc-btn py-1 px-2.5 text-xs"
            title="대국 설정으로 돌아가기"
            aria-label="대국 설정으로 돌아가기"
          >
            <Settings2 className="size-3.5" />
          </button>
        </div>
      </header>

      {guideStep && !view.finished && <GuideBar step={guideStep} onDemo={runGuideDemo} onSkip={onSkipGuide} />}

      <div
        className="fc-game"
        onPointerDownCapture={(event) => {
          pointerType.current = event.pointerType || 'mouse';
        }}
        onKeyDownCapture={() => {
          pointerType.current = 'mouse';
        }}
      >
        <BoardCanvas
          view={view}
          cat={cat}
          colors={colors}
          squares={squares}
          ghost={ghost}
          features={features}
          focus={focus}
        />

        <aside className="fc-sidebar">
          {pending && !finished && (
            <div className={`fc-pending flex items-center justify-between gap-2 ${legal.length ? 'mine' : ''}`}>
              <span className="flex min-w-0 items-center gap-2">
                {pendingSeat && (
                  <span className="fc-swatch" style={{ background: COLOR_HEX[pendingSeat.color] }} />
                )}
                <span className="min-w-0 truncate">
                  {legal.length
                    ? isSingleHuman
                      ? `당신 차례:${describePending(pending, ctx)}`
                      : `차례: ${describePending(pending, ctx)}`
                    : `대기:${describePending(pending, ctx)}`}
                </span>
              </span>
              {isAllBots && onToggleSpectatePause && (
                <button
                  type="button"
                  onClick={onToggleSpectatePause}
                  className="fc-btn shrink-0 px-2 py-0.5 text-[11px]"
                >
                  {spectatePaused ? <Play className="size-3" /> : <Pause className="size-3" />}
                  {spectatePaused ? '계속' : '일시정지'}
                </button>
              )}
            </div>
          )}

          {finished && view.final && (
            <div className="fc-panel border-amber-400/40 bg-amber-400/10">
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-1.5 fc-display text-base font-bold text-amber-200">
                  <Trophy className="size-4 shrink-0" />
                  <span className="truncate">{winnerTitle}</span>
                </span>
                <button type="button" onClick={onRematch} className="fc-btn primary shrink-0 py-1 px-3 text-xs">
                  한 판 더
                </button>
              </div>
            </div>
          )}

          <div className="flex shrink-0 gap-1 rounded-xl border border-white/10 bg-black/25 p-1 min-[901px]:hidden">
            {(
              [
                ['play', '조작'],
                ['players', '플레이어'],
                ['log', '기록'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setMobileTab(key)}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition cursor-pointer ${
                  mobileTab === key ? 'bg-amber-400/20 text-amber-200' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className={`space-y-3 ${mobileTab !== 'play' ? 'hidden min-[901px]:block' : ''}`}>
            {inHand && (
              <section className="fc-panel flex items-start gap-3" data-coach="tile-hand">
                <div className="rounded-xl border border-amber-400/25 bg-black/40 p-1.5 shrink-0">
                  <svg viewBox="-4 -4 108 108" width={82} height={82}>
                    <TileArt def={cat.tiles[inHand]} rotation={sel?.rotation ?? preferredRotation} />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                    {isMultiHuman && pendingSeat && !pendingSeat.isBot ? (
                      <>
                        <span className="fc-swatch" style={{ background: COLOR_HEX[pendingSeat.color] }} />
                        <span className="truncate">{pendingSeat.displayName} 뽑은 타일</span>
                      </>
                    ) : (
                      <span>뽑은 타일</span>
                    )}
                  </div>
                  {placing ? (
                    <>
                      <p className="mt-1 text-[11px] leading-4 text-slate-300">
                        지도의 점선 칸을 눌러 놓는 방식을 미리 보고, 같은 칸을 다시 누르거나 회전 키 (키보드 R)로 방향을 바꾸세요.
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          className="fc-btn text-xs py-1 px-2.5"
                          onClick={() => {
                            sound.play('click');
                            rotate(-1);
                          }}
                          disabled={busy}
                          title="반시계 방향으로 90도 회전"
                          aria-label="반시계 방향 회전"
                        >
                          <RotateCcw className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          className="fc-btn text-xs py-1 px-2.5"
                          onClick={() => {
                            sound.play('click');
                            rotate(1);
                          }}
                          disabled={busy}
                          title="시계 방향으로 90도 회전"
                          aria-label="시계 방향 회전"
                        >
                          <RotateCw className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          className="fc-btn primary text-xs py-1 px-3"
                          disabled={!sel || !isLegal || busy}
                          onClick={confirmTile}
                          style={!isLegal && sel ? { background: '#7f1d1d', borderColor: '#ef4444', color: '#fca5a5' } : undefined}
                        >
                          {isLegal || !sel ? <Check className="size-3.5" /> : null}
                          {!sel ? '먼저 위치 선택' : isLegal ? '놓기 확정' : '가장자리가 맞지 않습니다'}
                        </button>
                      </div>
                      {sel && !isLegal && (
                        <p className="mt-1.5 text-[11px] font-semibold text-red-400">
                          이 방향은 맞지 않는 변이 있습니다. 조금 더 돌려 보세요.
                        </p>
                      )}
                      {sel && isLegal && (
                        <p className="mt-1.5 text-[11px] font-semibold text-amber-300">
                          네 변이 모두 맞습니다. 놓기를 확정할 수 있습니다.
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="mt-1 text-xs text-slate-400">
                      {spectatePaused ? '관전 일시정지됨' : `${names[view.turn.player]} 생각 중…`}
                    </p>
                  )}
                </div>
              </section>
            )}

            {otherActions.length > 0 && (
              <section className="fc-panel space-y-2" data-coach="figure-actions">
                {isMultiHuman && pendingSeat && !pendingSeat.isBot && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                    <span className="fc-swatch" style={{ background: COLOR_HEX[pendingSeat.color] }} />
                    <span>{pendingSeat.displayName} 선택해 주세요</span>
                  </div>
                )}
                {spotActions.length > 0 && (
                  <div className="space-y-1.5 pb-2 border-b border-white/10">
                    <div className="text-xs font-semibold text-amber-300">이 수 확정</div>
                    {spotActions.map((a, i) => (
                      <button
                        key={`s${i}`}
                        type="button"
                        className="fc-btn primary w-full justify-start text-left"
                        disabled={busy}
                        onClick={() => onAction(a)}
                      >
                        <Check className="size-3.5 shrink-0" />
                        {describeAction(a, ctx)}
                      </button>
                    ))}
                    <button type="button" className="fc-btn ghost w-full text-xs" onClick={() => setSpot(null)}>
                      다른 위치 선택
                    </button>
                  </div>
                )}
                {bySpot.size > 0 && (
                  <p className="text-[11px] text-slate-400">지도의 점을 눌러 위치를 미리 고르거나 아래에서 바로 고르세요:</p>
                )}
                <div className="flex flex-col gap-1.5">
                  {otherActions.map((a, i) => (
                    <button
                      key={i}
                      type="button"
                      className="fc-btn w-full justify-start text-left"
                      disabled={busy}
                      onClick={() => onAction(a)}
                    >
                      {describeAction(a, ctx)}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {hint && !error && (
              <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-100" role="status">
                {hint}
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-400/35 bg-red-500/15 px-3 py-2 text-xs text-red-200">
                {error}
              </div>
            )}

            {finished && view.final && (
              <section className="fc-panel space-y-3">
                <h3 className="fc-display text-sm font-bold text-amber-200">종국 점수 내역</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/10 text-[11px] text-slate-400">
                      <tr>
                        <th className="py-1.5 pr-2">플레이어</th>
                        <th className="py-1.5 px-1 text-right">총점</th>
                        <th className="py-1.5 px-1 text-right">성</th>
                        <th className="py-1.5 px-1 text-right">길</th>
                        <th className="py-1.5 px-1 text-right">사찰</th>
                        <th className="py-1.5 px-1 text-right">밭</th>
                        <th className="py-1.5 pl-1 text-right">기타</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orderedSeats
                        .map((p) => ({
                          p,
                          s: view.final!.scores[p.seatIndex],
                          b: view.final!.breakdown[p.seatIndex],
                        }))
                        .sort((a, b) => b.s - a.s)
                        .map(({ p, s, b }) => (
                          <tr
                            key={p.id}
                            className={`border-b border-white/[0.06] ${
                              view.final!.winners.includes(p.seatIndex) ? 'bg-amber-400/10 font-semibold text-amber-100' : ''
                            }`}
                          >
                            <td className="py-1.5 pr-2">
                              <span className="inline-flex items-center gap-1.5">
                                <span className="fc-swatch" style={{ background: COLOR_HEX[p.color] }} />
                                <span className="truncate max-w-20">{p.displayName}</span>
                              </span>
                            </td>
                            <td className="py-1.5 px-1 text-right tabular-nums font-bold">{s}</td>
                            <td className="py-1.5 px-1 text-right tabular-nums">{b.cities}</td>
                            <td className="py-1.5 px-1 text-right tabular-nums">{b.roads}</td>
                            <td className="py-1.5 px-1 text-right tabular-nums">{b.monasteries + b.gardens}</td>
                            <td className="py-1.5 px-1 text-right tabular-nums">{b.fields}</td>
                            <td className="py-1.5 pl-1 text-right tabular-nums">{b.goods + b.gold + b.robbers}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex gap-2">
                  <button type="button" className="fc-btn flex-1" onClick={onNewSetup}>
                    <Undo2 className="size-3.5" /> 플레이어와 모듈 조정
                  </button>
                  <button type="button" className="fc-btn primary flex-1" onClick={onRematch}>
                    <Sparkles className="size-3.5" /> 한 판 더
                  </button>
                </div>
              </section>
            )}
          </div>

          <section
            className={`fc-panel space-y-2 ${mobileTab !== 'players' ? 'hidden min-[901px]:block' : ''}`}
            data-coach="player-hud"
          >
            {orderedSeats.map((p) => {
              const st = view.players[p.seatIndex];
              if (!st) return null;
              const active = !finished && pending?.player === p.seatIndex;
              return (
                <div key={p.id} className={`fc-player ${active ? 'active' : ''}`}>
                  <span className="fc-swatch" style={{ background: COLOR_HEX[p.color] }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-white">
                        <span className="truncate">{p.displayName}</span>
                        {!p.isBot && isSingleHuman && <span className="fc-tag">나</span>}
                        {!p.isBot && isMultiHuman && (
                          <span className="fc-tag">
                            <User className="size-3" />
                            <span>사람</span>
                          </span>
                        )}
                        {p.isBot && (
                          <span className="fc-tag">
                            <Bot className="size-3" />
                          </span>
                        )}
                        {active && isMultiHuman && (
                          <span className="fc-tag">행동 중</span>
                        )}
                      </span>
                      <span className="shrink-0 text-sm font-bold text-amber-200 tabular-nums">
                        {st.score} <small className="text-[10px] font-normal text-slate-400">점</small>
                        {view.config.expansions.includes('COURIERS') && (
                          <small className="text-[10px] font-normal text-slate-400"> + 역사 {st.messengerScore}</small>
                        )}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] text-slate-400">
                      {(Object.keys(FIGURE_NAMES) as (keyof typeof FIGURE_NAMES)[])
                        .filter((k) => st.supply[k] > 0 || k === 'MEEPLE')
                        .map((k) => (
                          <span key={k} className="inline-flex items-center gap-0.5" title={FIGURE_NAMES[k]}>
                            <svg width={14} height={16} viewBox="-10 -14 20 24">
                              <FigureGlyph kind={k} color={COLOR_HEX[p.color]} x={0} y={0} scale={k === 'LARGE' ? 0.75 : 1} />
                            </svg>
                            {st.supply[k]}
                          </span>
                        ))}
                      {view.config.expansions.includes('MARKETS') &&
                        (Object.keys(GOOD_NAMES) as (keyof typeof GOOD_NAMES)[]).map((g) => (
                          <span key={g}>
                            {GOOD_NAMES[g]}
                            {st.goods[g]}
                          </span>
                        ))}
                      {view.config.expansions.includes('SILVER') && <span>은괴 {st.gold}</span>}
                      {st.robber !== null && <span>중개인이 있는 곳 {st.robber} 칸</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </section>

          <section className={`fc-panel ${mobileTab !== 'log' ? 'hidden min-[901px]:block' : ''}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">이벤트 기록</span>
              <button
                type="button"
                onClick={() => setShowLog((v) => !v)}
                className="hidden min-[901px]:inline text-xs text-amber-300 hover:underline cursor-pointer"
              >
                {showLog ? '접기' : '펼치기'}
              </button>
            </div>
            <ol
              className={`mt-2 list-decimal space-y-1 pl-5 text-xs text-slate-400 overflow-y-auto ${
                showLog ? 'max-h-96' : 'max-h-40 min-[901px]:max-h-36'
              }`}
            >
              {events.map((e) => (
                <li key={e.i}>{e.text}</li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}
