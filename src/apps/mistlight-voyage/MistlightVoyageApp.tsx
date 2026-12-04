import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Flag,
  Lightbulb,
  Map,
  Play,
  RotateCcw,
  RotateCw,
  Send,
  SkipForward,
  Star,
  Undo2,
  Volume2,
  VolumeX,
  Waves,
  X,
  Lock,
} from 'lucide-react';
import { DIFFICULTY_DEFS, LEVELS, LIGHT_NAMES } from './content.ts';
import {
  act,
  changePosition,
  coordinate,
  createRun,
  hasTide,
  signal,
  solve,
  starRating,
  traceLight,
  undo,
} from './engine.ts';
import { isUnlocked, loadProgress, saveProgress } from './storage.ts';
import { createSound } from './audio.ts';
import { SeaBoard } from './SeaBoard.tsx';
import type { Action, Difficulty, Progress, Run } from './types.ts';
import './mistlight.css';

const sameAction = (a: Action | null, b: Action) =>
  a?.type === b.type &&
  (a.type === 'tide' || (b.type === 'rotate' && a.id === b.id));
const AUTOSTART =
  new URLSearchParams(window.location.search).get('autostart') === '1';
function initialProgress(): Progress {
  const saved = loadProgress();
  if (!saved.active) {
    const next = LEVELS.find((level) => !saved.records[level.id]) ?? LEVELS[0];
    saved.active = { levelId: next.id, run: createRun(next) };
  }
  return saved;
}
function ToolButton({
  label,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      {...props}
      className={`ml-tool ${props.className ?? ''}`}
      aria-label={label}
    >
      <span aria-hidden="true">{children}</span>
      <span className="ml-tooltip">{label}</span>
    </button>
  );
}
function Stars({ count }: { count: number }) {
  return (
    <span className="ml-stars" aria-label={`${count} 개 별`}>
      {[1, 2, 3].map((i) => (
        <Star
          key={i}
          size={18}
          aria-hidden="true"
          fill={i <= count ? 'currentColor' : 'none'}
          opacity={i <= count ? 1 : 0.25}
        />
      ))}
    </span>
  );
}
function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null;
    const dialog = ref.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
      trigger?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="ml-modal"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) {
          const r = ref.current.getBoundingClientRect();
          if (
            event.clientX < r.left ||
            event.clientX > r.right ||
            event.clientY < r.top ||
            event.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <div className="ml-modal-heading">
        <h2>{title}</h2>
        <ToolButton label="닫기" onClick={onClose}>
          <X size={20} />
        </ToolButton>
      </div>
      {children}
    </dialog>
  );
}
function TutorialModal({
  onClose,
  onReplay,
}: {
  onClose: () => void;
  onReplay: () => void;
}) {
  return (
    <Modal title="코드라이버 설명서" onClose={onClose}>
      <p className="ml-muted">
        해당 색의 빛이 모든 등대에 닿게 한 뒤 통항 신호를 보내세요. 카운트다운은 없고 언제든 되돌릴 수 있습니다.
      </p>
      <div className="ml-guide-grid">
        <article>
          <svg viewBox="0 0 180 75" aria-hidden="true">
            <path
              d="M15 58H95V9"
              stroke="#f3c779"
              strokeWidth="2"
              fill="none"
            />
            <path d="m79 72 31-31" stroke="#c2d7c7" strokeWidth="7" />
            <circle cx="95" cy="9" r="5" fill="#f3c779" />
          </svg>
          <h3>거울탑 · 방향 바꾸기</h3>
          <p>
            한 번 돌릴 때마다 거울이 다른 방향을 봅니다. 마우스를 올리면 미리보기, 클릭하면 회전하며, 터치는 먼저 선택하고 같은 탑을 다시 눌러 확정합니다.
          </p>
        </article>
        <article>
          <svg viewBox="0 0 180 75" aria-hidden="true">
            <path
              d="M15 58H165M95 58V9"
              stroke="#f3c779"
              strokeWidth="2"
              fill="none"
            />
            <path d="m79 72 31-31" stroke="#7cddd2" strokeWidth="5" />
            <path d="m86 72 31-31" stroke="#c2d7c7" strokeWidth="2" />
          </svg>
          <h3>분광탑 · 동시에 밝히기</h3>
          <p>
            이중 거울이 빛을 직진과 반사 두 줄기로 나눕니다. 등대를 모두 동시에 연결해야 하며, 켰다 끄는 것은 완료로 치지 않습니다.
          </p>
        </article>
        <article>
          <svg viewBox="0 0 180 75" aria-hidden="true">
            <ellipse
              cx="80"
              cy="37"
              rx="33"
              ry="22"
              stroke="#7cddd2"
              strokeDasharray="4 4"
              fill="none"
            />
            <path
              d="m67 50 26-26M119 50q12-8 24 0t24 0"
              stroke="#7cddd2"
              strokeWidth="3"
              fill="none"
            />
          </svg>
          <h3>조수 · 전체에 영향</h3>
          <p>
            밀물이 되면 조수 암초가 물에 잠겨 빛이 통과하고, 점선 원이 있는 조수 거울은 조수에 따라 뒤집히며 따로 돌릴 수 없습니다.
          </p>
        </article>
        <article>
          <svg viewBox="0 0 180 75" aria-hidden="true">
            <path d="M15 37H90" stroke="#f3c779" strokeWidth="3" />
            <path d="M90 65V37" stroke="#7cddd2" strokeWidth="3" />
            <circle cx="90" cy="30" r="12" fill="#f3c779" />
            <path d="M90 18a12 12 0 0 1 0 24Z" fill="#7cddd2" />
          </svg>
          <h3>쌍휘 · 두 색의 만남</h3>
          <p>
            금색 등대는 금빛에, 청색 등대는 청빛에 연결하세요. 쌍색 등대는 두 색이 동시에 닿아야 하며, 교차하는 빛은 서로 방해하지 않습니다.
          </p>
        </article>
      </div>
      <p className="ml-muted ml-key-help">
        키보드: Tab으로 탑 선택, 엔터로 회전; Z 되돌리기, T 조수 미리보기, Esc로
        미리보기 취소. 힌트를 쓰면 이 스테이지는 별이 최대 두 개입니다.
      </p>
      <button type="button" className="ml-primary" onClick={onReplay}>
        <Play size={17} />
        3단계 실전 다시 보기
      </button>
    </Modal>
  );
}
export default function MistlightVoyageApp() {
  const [progress, setProgress] = useState(initialProgress);
  const [screen, setScreen] = useState<'title' | 'game'>(
    AUTOSTART ? 'game' : 'title',
  );
  const [modal, setModal] = useState<'guide' | 'map' | null>(null);
  const [tutorial, setTutorial] = useState<number | null>(null);
  const [pending, setPending] = useState<Action | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [storageFailed, setStorageFailed] = useState(false);
  const sound = useRef<ReturnType<typeof createSound> | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const levelIndex = Math.max(
    0,
    LEVELS.findIndex((level) => level.id === progress.active?.levelId),
  );
  const level = LEVELS[levelIndex];
  const run = progress.active!.run;
  const difficulty = progress.preferredDifficulty;
  const difficultyDef = DIFFICULTY_DEFS[difficulty];
  const trace = useMemo(() => traceLight(level, run), [level, run]);
  const optimum = useMemo(
    () => solve(level, createRun(level))!.actions.length,
    [level],
  );
  const previewAction = run.won
    ? null
    : (pending ?? (hover ? { type: 'rotate' as const, id: hover } : null));
  const previewPosition = previewAction
    ? changePosition(level, run, previewAction)
    : null;
  const preview = previewPosition ? traceLight(level, previewPosition) : null;
  const completed = LEVELS.filter((level) => progress.records[level.id]).length;
  const totalStars = Object.values(progress.records).reduce(
    (sum, entry) => sum + entry.stars,
    0,
  );

  useEffect(() => {
    sound.current = createSound();
    return () => {
      sound.current?.dispose();
      sound.current = null;
    };
  }, []);
  useEffect(() => {
    setStorageFailed(!saveProgress(progress));
  }, [progress]);
  useEffect(() => {
    if (run.won && screen === 'game') nextRef.current?.focus();
  }, [run.won, screen]);
  const setRun = (next: Run) =>
    setProgress((old) => ({
      ...old,
      active: { levelId: level.id, run: next },
    }));
  const clearPreview = () => {
    setPending(null);
    setHover(null);
  };
  const execute = (action: Action) => {
    if (run.won) return;
    setRun(act(level, run, action));
    clearPreview();
    setMessage('');
    sound.current?.play(
      action.type === 'tide' ? 'tide' : 'turn',
      progress.muted,
    );
    if (tutorial === 1 && action.type === 'rotate') setTutorial(2);
  };
  const selectTower = (id: string, pointer: string) => {
    if (run.won) return;
    const action: Action = { type: 'rotate', id };
    if (tutorial === 0) {
      setPending(action);
      setTutorial(1);
      return;
    }
    if (
      pointer === 'mouse' ||
      pointer === 'keyboard' ||
      sameAction(pending, action)
    )
      execute(action);
    else {
      setPending(action);
      setHover(null);
      setMessage('');
    }
  };
  const selectTide = () => {
    if (!hasTide(level) || run.won) return;
    if (pending?.type === 'tide') execute(pending);
    else {
      setPending({ type: 'tide' });
      setHover(null);
      setMessage('');
    }
  };
  const goToLevel = (index: number) => {
    const target = LEVELS[index];
    setProgress((old) => ({
      ...old,
      active: { levelId: target.id, run: createRun(target) },
    }));
    clearPreview();
    setMessage('');
    setModal(null);
    setTutorial(null);
    setScreen('game');
  };
  const start = () => {
    setScreen('game');
    clearPreview();
    if (!progress.tutorialCompleted && !AUTOSTART) {
      setProgress((old) => ({
        ...old,
        active: { levelId: LEVELS[0].id, run: createRun(LEVELS[0]) },
      }));
      setTutorial(0);
    }
  };
  const replay = () => {
    goToLevel(0);
    setTutorial(0);
  };
  const finishTutorial = () => {
    setTutorial(null);
    setProgress((old) => ({ ...old, tutorialCompleted: true }));
  };
  const sendSignal = () => {
    clearPreview();
    const next = signal(level, run);
    if (!next.won) {
      setMessage(
        `아직 ${level.beacons.length - trace.lit.length} 개 등대가 연결되지 않았습니다. 계속 거울탑을 조정하세요.`,
      );
      return;
    }
    const stars = starRating(level, next, difficulty);
    setProgress((old) => {
      const previous = old.records[level.id];
      const better =
        !previous ||
        stars > previous.stars ||
        (stars === previous.stars && next.moves < previous.moves);
      return {
        ...old,
        tutorialCompleted: old.tutorialCompleted || tutorial !== null,
        active: { levelId: level.id, run: next },
        records: better
          ? {
              ...old.records,
              [level.id]: { stars, moves: next.moves, difficulty },
            }
          : old.records,
      };
    });
    setTutorial(null);
    setMessage('');
    sound.current?.play('signal', progress.muted);
  };
  const hint = () => {
    if (run.hints >= difficultyDef.hints || run.won) return;
    const solution = solve(level, run);
    if (!solution?.actions.length) {
      setMessage('모든 등대가 연결되었습니다. 이제 통항 신호를 보낼 수 있습니다.');
      return;
    }
    const action = solution.actions[0];
    setPending(action);
    setHover(null);
    setRun({ ...run, hints: run.hints + 1 });
    setMessage(
      action.type === 'tide'
        ? '조수를 전환해 보세요. 점선이 바뀐 뒤의 전체 빛길을 보여줍니다.'
        : `회전을 추천합니다: ${coordinate(level.tiles.find((tile) => tile.id === action.id)!)} 거울탑. 점선이 실행 후의 빛길입니다.`,
    );
  };
  const demo = () => {
    if (tutorial === 0) {
      setPending({ type: 'rotate', id: 'a' });
      setTutorial(1);
    } else if (tutorial === 1) execute({ type: 'rotate', id: 'a' });
    else sendSignal();
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        modal ||
        screen !== 'game' ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.target instanceof HTMLSelectElement
      )
        return;
      if (event.key === 'Escape') {
        clearPreview();
      }
      if (event.key.toLowerCase() === 'z' && !run.won) {
        event.preventDefault();
        setRun(undo(run));
        clearPreview();
        setMessage('');
        if (tutorial === 2) setTutorial(1);
      }
      if (event.key.toLowerCase() === 't') {
        event.preventDefault();
        selectTide();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const titleLevel = LEVELS[10];
  const titlePosition = useMemo(
    () => solve(titleLevel, createRun(titleLevel))!.position,
    [],
  );
  const titleTrace = useMemo(() => traceLight(titleLevel, titlePosition), []);
  const actionLabel =
    previewAction?.type === 'tide'
      ? run.tide
        ? '썰물'
        : '밀물'
      : previewAction?.type === 'rotate'
        ? `회전 ${coordinate(level.tiles.find((tile) => tile.id === previewAction.id)!)}`
        : '';
  const shownTrace = preview ?? trace;
  return (
    <main className={`ml-app ${screen === 'title' ? 'ml-title-mode' : ''}`}>
      <div className="ml-frame">
        <header className="ml-header">
          <button
            type="button"
            className="ml-brand"
            onClick={() => {
              setScreen('title');
              clearPreview();
            }}
            aria-label="안개바다 굴절 타이틀 화면으로 돌아가기"
          >
            <Compass size={24} />
            <span>안개바다 굴절</span>
          </button>
          <div className="ml-header-tools">
            {screen === 'game' && (
              <button
                type="button"
                className="ml-text-button"
                onClick={() => setModal('map')}
              >
                <Map size={17} />
                항로도
              </button>
            )}
            <ToolButton label="코드라이버 설명서" onClick={() => setModal('guide')}>
              <BookOpen size={19} />
            </ToolButton>
            <ToolButton
              label={progress.muted ? '소리 켜기' : '소리 끄기'}
              onClick={() => {
                setProgress((old) => ({ ...old, muted: !old.muted }));
                if (progress.muted) sound.current?.play('turn', false);
              }}
            >
              <>
                {progress.muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
              </>
            </ToolButton>
          </div>
        </header>
        {screen === 'title' ? (
          <section className="ml-title-layout">
            <div className="ml-title-copy">
              <div className="ml-title-chapter">열두 퍼즐 · 한 번의 귀항</div>
              <h1>
                안개바다
                <br />
                <span>굴절</span>
                <span className="ml-title-seal" aria-hidden="true">
                  <Compass size={28} />
                </span>
              </h1>
              <p className="ml-intro">
                거울탑을 돌려 빛을 바다 저편으로 보내세요.
                <br />
                조수와 군도 사이에서 집으로 가는 항로를 찾으세요.
              </p>
              <div className="ml-difficulty" role="group" aria-label="항해 난이도">
                {(Object.keys(DIFFICULTY_DEFS) as Difficulty[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={difficulty === key}
                    onClick={() =>
                      setProgress((old) => ({
                        ...old,
                        preferredDifficulty: key,
                      }))
                    }
                  >
                    {DIFFICULTY_DEFS[key].name}
                  </button>
                ))}
              </div>
              <p className="ml-difficulty-note">{difficultyDef.description}</p>
              <button
                type="button"
                className="ml-primary ml-start"
                onClick={start}
              >
                <Play size={18} fill="currentColor" />
                {completed || run.moves ? '항해 이어가기' : '출항'}
                <ArrowRight size={19} />
              </button>
              <div className="ml-title-secondary">
                <button
                  type="button"
                  className="ml-text-button"
                  onClick={() => setModal('map')}
                >
                  <Map size={16} />
                  항로도
                </button>
                <button
                  type="button"
                  className="ml-text-button"
                  onClick={replay}
                >
                  <RotateCw size={16} />
                  실전 코드라이버
                </button>
              </div>
              {completed > 0 && (
                <p className="ml-saved-progress">
                  통항한 {completed} / {LEVELS.length} 해역 · 수집 {totalStars}{' '}
                  개 별
                </p>
              )}
            </div>
            <div className="ml-title-art">
              <SeaBoard
                level={titleLevel}
                position={titlePosition}
                trace={titleTrace}
                cinematic
              />
              <div className="ml-art-caption">
                <span>거울탑이 빛을 먼 곳으로 꺾습니다</span>
                <span>등대가 불을 밝혀 주기를 기다립니다</span>
              </div>
            </div>
          </section>
        ) : (
          <>
            <div className="ml-game-heading">
              <div>
                <p className="ml-section-label">
                  {level.chapter} · 해역{' '}
                  {String(levelIndex + 1).padStart(2, '0')} / {LEVELS.length}
                </p>
                <h1>{level.name}</h1>
              </div>
              <span className="ml-difficulty-label">{difficultyDef.name}</span>
            </div>
            {tutorial !== null && (
              <aside className="ml-onboarding" aria-label="실전 코드라이버">
                <div>
                  <span className="ml-step">{tutorial + 1} / 3</span>
                  <div>
                    <strong>
                      {
                        ['거울탑 하나를 선택하세요', '빛길을 확인하고 거울을 돌리세요', '돌아오는 이를 위해 신호를 보내세요'][
                          tutorial
                        ]
                      }
                    </strong>
                    <p>
                      {
                        [
                          '해도 한가운데 D5의 거울탑을 선택하세요. 빛길 점선이 회전 후의 방향을 보여줍니다.',
                          '거울탑을 다시 누르거나 「확정 실행」을 누르세요. 금빛이 위쪽 D2 등대에 닿게 하세요.',
                          '등대가 연결되었습니다. 「통항 신호 보내기」를 눌러 첫 항해를 마치세요.',
                        ][tutorial]
                      }
                    </p>
                  </div>
                </div>
                <div className="ml-onboard-tools">
                  <button type="button" onClick={demo}>
                    이 단계 시범 보기
                  </button>
                  <ToolButton label="안내 건너뛰기" onClick={finishTutorial}>
                    <SkipForward size={17} />
                  </ToolButton>
                </div>
              </aside>
            )}
            <div className="ml-play-layout">
              <section
                className="ml-sea-region"
                aria-label={`${level.name}해도`}
              >
                <SeaBoard
                  level={level}
                  position={run}
                  trace={trace}
                  preview={preview}
                  previewPosition={previewPosition}
                  selected={
                    previewAction?.type === 'rotate' ? previewAction.id : null
                  }
                  onHover={setHover}
                  onChoose={selectTower}
                  celebrating={run.won}
                />
                <div className="ml-board-caption">
                  <span>
                    <i className="ml-beam-key" />
                    빛길{preview ? ' · 점선은 미리보기' : ''}
                  </span>
                  <span>
                    {hasTide(level)
                      ? run.tide
                        ? '밀물 · 조수 암초 잠김'
                        : '썰물 · 조수 암초 노출'
                      : '거울탑을 선택해 빛의 방향을 바꾸세요'}
                  </span>
                </div>
              </section>
              <aside className="ml-command">
                {run.won ? (
                  <section className="ml-victory" aria-live="polite">
                    <div className="ml-victory-symbol">
                      <Flag size={28} />
                    </div>
                    <p className="ml-section-label">
                      {completed === LEVELS.length
                        ? '군도의 등불이 모두 켜졌습니다'
                        : '이 해역은 통항이 열렸습니다'}
                    </p>
                    <h2>
                      {completed === LEVELS.length
                        ? '귀항을 환영합니다'
                        : '먼 곳에서 응답이 왔습니다'}
                    </h2>
                    <Stars count={starRating(level, run, difficulty)} />
                    <p>
                       {run.moves} 단계로 연결한 {level.beacons.length} 개 등대.
                      {run.hints
                        ? `사용한 힌트 ${run.hints} 회.`
                        : '힌트 없이 풀었습니다.'}
                    </p>
                    <button
                      ref={nextRef}
                      type="button"
                      className="ml-primary"
                      onClick={() => {
                        if (levelIndex + 1 < LEVELS.length)
                          goToLevel(levelIndex + 1);
                        else setModal('map');
                      }}
                    >
                      {levelIndex + 1 < LEVELS.length
                        ? '다음 해역으로 항해'
                        : '전체 항로 돌아보기'}
                      <ArrowRight size={18} />
                    </button>
                    <button
                      type="button"
                      className="ml-text-button"
                      onClick={() => goToLevel(levelIndex)}
                    >
                      <RotateCcw size={16} />
                      더 짧은 길로 다시 가기
                    </button>
                  </section>
                ) : (
                  <>
                    <div className="ml-objective">
                      <span className="ml-section-label">이번 항로</span>
                      <p>{level.description}</p>
                    </div>
                    <div className="ml-status">
                      <span>{preview ? '미리보기 연결' : '연결된 등대'}</span>
                      <strong>
                        {shownTrace.lit.length}
                        <small> / {level.beacons.length}</small>
                      </strong>
                    </div>
                    <div className="ml-beacons">
                      {level.beacons.map((beacon) => (
                        <div
                          key={beacon.id}
                          className={
                            shownTrace.lit.includes(beacon.id) ? 'is-lit' : ''
                          }
                        >
                          <span
                            className={`ml-beacon-dot light-${beacon.color}`}
                          />
                          <span>
                            {coordinate(beacon)} · {LIGHT_NAMES[beacon.color]}
                          </span>
                          {shownTrace.lit.includes(beacon.id) ? (
                            <Check size={15} />
                          ) : (
                            <span className="ml-beacon-wait">
                              {beacon.color === 3 &&
                              shownTrace.received[beacon.id]
                                ? shownTrace.received[beacon.id] === 1
                                  ? '청빛 부족'
                                  : '금빛 부족'
                                : '연결 대기'}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="ml-move-count">
                      <span>
                        거울 회전 / 조수 전환 <b>{run.moves}</b>
                      </span>
                      <span>
                        별 세 개 ≤ {optimum + difficultyDef.allowance} 단계
                      </span>
                    </div>
                    <div
                      className={`ml-preview ${preview ? 'has-preview' : ''}`}
                      aria-live="polite"
                    >
                      <strong>
                        {preview
                          ? `${actionLabel}이후`
                          : trace.solved
                            ? '모든 등대가 연결되었습니다'
                            : '먼저 빛을 보고 나서 움직이세요'}
                      </strong>
                      <p>
                        {message ||
                          (preview
                            ? `연결될 예정 ${preview.lit.length} / ${level.beacons.length} 개 등대.${preview.solved ? '전체 항로 준비 완료.' : '점선이 전체 변화를 보여줍니다.'}`
                            : trace.solved
                              ? '신호를 보내 배가 이 해역을 지나가게 하세요.'
                              : '거울탑을 선택해 미리 보세요. 터치는 한 번 더 누르거나 확정 실행을 누르세요.')}
                      </p>
                      {pending && (
                        <div className="ml-preview-actions">
                          <button
                            type="button"
                            className="ml-confirm"
                            onClick={() => execute(pending)}
                          >
                            <Check size={16} />
                            확정 실행
                          </button>
                          <ToolButton label="미리보기 취소" onClick={clearPreview}>
                            <X size={17} />
                          </ToolButton>
                        </div>
                      )}
                    </div>
                    {hasTide(level) && (
                      <button
                        type="button"
                        className="ml-tide"
                        onClick={selectTide}
                        aria-pressed={pending?.type === 'tide'}
                      >
                        <Waves size={20} />
                        <span>{run.tide ? '썰물 미리보기' : '밀물 미리보기'}</span>
                        <RotateCw size={15} />
                      </button>
                    )}
                    <button
                      type="button"
                      className={`ml-primary ml-signal ${trace.solved ? 'is-ready' : ''}`}
                      onClick={sendSignal}
                    >
                      <Send size={17} />
                      통항 신호 보내기
                      <ArrowRight size={17} />
                    </button>
                    <div className="ml-bottom-tools">
                      <ToolButton
                        label="한 단계 되돌리기 (Z)"
                        disabled={!run.history.length}
                        onClick={() => {
                          setRun(undo(run));
                          clearPreview();
                          setMessage('');
                          if (tutorial === 2) setTutorial(1);
                        }}
                      >
                        <Undo2 size={19} />
                      </ToolButton>
                      <ToolButton
                        label="이 스테이지 다시 시작"
                        disabled={!run.moves && !run.hints}
                        onClick={() => {
                          setRun(createRun(level));
                          clearPreview();
                          setMessage('');
                          if (tutorial !== null) setTutorial(0);
                        }}
                      >
                        <RotateCcw size={18} />
                      </ToolButton>
                      <button
                        type="button"
                        className="ml-hint"
                        disabled={run.hints >= difficultyDef.hints}
                        onClick={hint}
                      >
                        <Lightbulb size={17} />
                        <span>
                          {difficulty === 'expert'
                            ? '전문가 난이도에서는 힌트가 없습니다'
                            : `힌트${Number.isFinite(difficultyDef.hints) ? ` ${Math.max(0, difficultyDef.hints - run.hints)}` : ''}`}
                        </span>
                      </button>
                    </div>
                  </>
                )}
              </aside>
            </div>
          </>
        )}
        <footer className="ml-footer">
          <span>
            {screen === 'title'
              ? '서두를 필요 없이 빛이 기다려 줍니다.'
              : '되돌릴 때마다 또 다른 가능성이 열립니다.'}
          </span>
          <span>
            {storageFailed
              ? '브라우저가 저장할 수 없어 현재 항해는 이번에만 유효합니다'
              : '항해는 이 브라우저에 자동 저장됩니다'}
          </span>
        </footer>
      </div>
      {modal === 'guide' && (
        <TutorialModal onClose={() => setModal(null)} onReplay={replay} />
      )}
      {modal === 'map' && (
        <Modal title="군도 항로도" onClose={() => setModal(null)}>
          <p className="ml-muted">
            통항한 {completed} / {LEVELS.length} 해역 · {totalStars} /{' '}
            {LEVELS.length * 3} 개 별. 앞 해역을 완료하면 계속 나아갈 수 있습니다.
          </p>
          {['첫 항해', '조수 사이', '귀항'].map((chapter) => (
            <section className="ml-map-chapter" key={chapter}>
              <h3>{chapter}</h3>
              <div className="ml-level-grid">
                {LEVELS.map((item, index) =>
                  item.chapter === chapter ? (
                    <button
                      key={item.id}
                      type="button"
                      className="ml-level-card"
                      disabled={!isUnlocked(item.id, progress)}
                      onClick={() => goToLevel(index)}
                    >
                      <span className="ml-level-number">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <strong>{item.name}</strong>
                      {isUnlocked(item.id, progress) ? (
                        <Stars count={progress.records[item.id]?.stars ?? 0} />
                      ) : (
                        <Lock size={15} />
                      )}
                    </button>
                  ) : null,
                )}
              </div>
            </section>
          ))}
        </Modal>
      )}
    </main>
  );
}
