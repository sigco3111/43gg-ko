import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronRight,
  Flower2,
  Lightbulb,
  Lock,
  Moon,
  Move,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Sparkles,
  Star,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { MoonBoard } from './MoonBoard.tsx';
import { TutorialModal } from './TutorialModal.tsx';
import { MoonMirrorAudio } from './audio.ts';
import { CHAPTERS, DIFFICULTY_DEFS, LEVELS } from './content.ts';
import {
  applyPuzzleAction,
  createPuzzleState,
  getHint,
  getLegalActions,
  getMoveLimit,
  getStars,
  simulateLight,
} from './engine.ts';
import {
  loadMoonMirrorSave,
  recordLevelCompletion,
  saveMoonMirrorSave,
} from './storage.ts';
import type {
  Coord,
  DifficultyTier,
  LevelDef,
  PuzzleAction,
  PuzzleState,
} from './types.ts';
import './moon-mirror.css';

type ScreenState = 'title' | 'playing' | 'paused';
type TutorialStep = 1 | 2 | 3 | null;

function isAutostart(): boolean {
  return typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('autostart') === '1';
}

function sameAction(a: PuzzleAction | null, b: PuzzleAction): boolean {
  if (!a || a.kind !== b.kind || a.pieceId !== b.pieceId) return false;
  if (a.kind === 'rotate') return true;
  return a.to?.r === b.to?.r && a.to?.c === b.to?.c;
}

function actionText(action: PuzzleAction): string {
  return action.kind === 'rotate' ? '은거울을 90도 회전' : '은거울을 강조된 위치로 이동';
}

function MoonGardenEmblem() {
  return (
    <svg className="mm-hero-emblem" viewBox="0 0 520 420" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="mm-hero-moon">
          <stop offset="0" stopColor="#fffce8" />
          <stop offset="0.65" stopColor="#efe3b4" />
          <stop offset="1" stopColor="#9e946f" />
        </radialGradient>
        <linearGradient id="mm-hero-metal" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#6d969a" />
          <stop offset="0.45" stopColor="#f4f8df" />
          <stop offset="1" stopColor="#769a9b" />
        </linearGradient>
        <filter id="mm-hero-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <circle cx="265" cy="190" r="142" fill="#d7f4e9" opacity="0.025" />
      <circle cx="265" cy="190" r="112" stroke="#85aaa5" strokeOpacity="0.18" strokeDasharray="2 9" />
      <circle cx="265" cy="190" r="79" fill="url(#mm-hero-moon)" opacity="0.94" />
      <path d="M229 135C252 123 277 129 286 142M238 239C266 249 296 239 307 221" stroke="#a9a17e" strokeOpacity="0.32" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="253" cy="164" rx="16" ry="9" stroke="#aaa27f" strokeOpacity="0.24" strokeWidth="3" transform="rotate(-18 253 164)" />
      <path d="M52 307H224L308 223" stroke="#ffdc8f" strokeWidth="14" strokeOpacity="0.08" filter="url(#mm-hero-glow)" />
      <path d="M52 307H224L308 223" stroke="#ffdc8f" strokeWidth="3" filter="url(#mm-hero-glow)" />
      <path d="M309 223H442" stroke="#8debf2" strokeWidth="12" strokeOpacity="0.08" filter="url(#mm-hero-glow)" />
      <path d="M309 223H442" stroke="#8debf2" strokeWidth="3" filter="url(#mm-hero-glow)" />
      <g transform="translate(266 265) rotate(-45)">
        <circle r="45" fill="#0b2025" stroke="#607f80" strokeWidth="2" />
        <path d="M-35 0H35" stroke="#203d42" strokeWidth="17" strokeLinecap="round" />
        <path d="M-35 0H35" stroke="url(#mm-hero-metal)" strokeWidth="10" strokeLinecap="round" />
        <circle r="6" fill="#f5eac6" />
      </g>
      <g transform="translate(446 223)" filter="url(#mm-hero-glow)">
        {Array.from({ length: 6 }, (_, index) => (
          <ellipse key={index} cx="0" cy="-23" rx="12" ry="24" transform={`rotate(${index * 60})`} fill="#baf3cf" stroke="#fff7d7" strokeOpacity="0.65" />
        ))}
        <circle r="13" fill="#fff8d8" />
        <circle r="5" fill="#8debf2" />
      </g>
      <path d="M36 352Q166 324 282 352T496 348" stroke="#6b9b96" strokeOpacity="0.25" strokeWidth="2" />
      <path d="M68 374Q170 351 274 374T464 371" stroke="#6b9b96" strokeOpacity="0.13" strokeWidth="2" />
      <g fill="#d5eee2">
        <circle cx="75" cy="98" r="2" opacity="0.45" />
        <circle cx="420" cy="91" r="2.5" opacity="0.4" />
        <circle cx="465" cy="142" r="1.5" opacity="0.35" />
        <circle cx="110" cy="181" r="1.5" opacity="0.28" />
      </g>
    </svg>
  );
}

export default function MoonMirrorApp() {
  const autostart = useMemo(isAutostart, []);
  const [save, setSave] = useState(loadMoonMirrorSave);
  const [screen, setScreen] = useState<ScreenState>(autostart ? 'playing' : 'title');
  const [levelIndex, setLevelIndex] = useState(() => Math.min(LEVELS.length - 1, loadMoonMirrorSave().unlockedLevel - 1));
  const [difficulty, setDifficulty] = useState<DifficultyTier>(save.preferredDifficulty);
  const [puzzle, setPuzzle] = useState<PuzzleState>(() => createPuzzleState(LEVELS[Math.min(LEVELS.length - 1, save.unlockedLevel - 1)]));
  const [history, setHistory] = useState<PuzzleState[]>([]);
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [moveMode, setMoveMode] = useState(false);
  const [pendingAction, setPendingAction] = useState<PuzzleAction | null>(null);
  const [hoverAction, setHoverAction] = useState<PuzzleAction | null>(null);
  const [showManual, setShowManual] = useState(false);
  const [tutorialStep, setTutorialStep] = useState<TutorialStep>(
    !autostart && !save.tutorialCompleted ? 1 : null,
  );
  const [notice, setNotice] = useState('은거울을 하나 선택해 빛길을 정리하세요.');
  const audioRef = useRef<MoonMirrorAudio | null>(null);
  const completionRef = useRef<string | null>(null);
  const attemptRef = useRef(0);
  const previousLitCountRef = useRef(0);
  const level = LEVELS[levelIndex];
  const difficultyDef = DIFFICULTY_DEFS[difficulty];

  const clearInteraction = useCallback(() => {
    setSelectedPieceId(null);
    setMoveMode(false);
    setPendingAction(null);
    setHoverAction(null);
  }, []);

  useEffect(() => {
    const audio = new MoonMirrorAudio(save.muted);
    audioRef.current = audio;
    return () => {
      audio.dispose();
      audioRef.current = null;
      delete document.body.dataset.state;
    };
    // Audio lifetime is tied to app mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => saveMoonMirrorSave(save), [save]);
  useEffect(() => audioRef.current?.setMuted(save.muted), [save.muted]);
  useEffect(() => {
    document.body.dataset.state = screen === 'playing' ? puzzle.status : screen;
  }, [puzzle.status, screen]);

  const startLevel = useCallback((index: number, withTutorial = false) => {
    const safeIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    attemptRef.current += 1;
    completionRef.current = null;
    previousLitCountRef.current = 0;
    setLevelIndex(safeIndex);
    setPuzzle(createPuzzleState(LEVELS[safeIndex]));
    setHistory([]);
    clearInteraction();
    setNotice('은거울을 하나 선택해 빛길을 정리하세요.');
    setScreen('playing');
    setShowManual(false);
    setTutorialStep(withTutorial || (!save.tutorialCompleted && safeIndex === 0 && !autostart) ? 1 : null);
    audioRef.current?.playSelect();
  }, [autostart, clearInteraction, save.tutorialCompleted]);

  const commitAction = useCallback((action: PuzzleAction, assisted = false) => {
    if (screen !== 'playing' || puzzle.status !== 'playing') return;
    const next = applyPuzzleAction(level, puzzle, action, difficulty);
    if (next === puzzle) {
      setNotice('여기서는 이 동작을 할 수 없습니다. 강조된 위치를 선택하세요.');
      audioRef.current?.playError();
      return;
    }
    if (assisted) next.hintsUsed += 1;
    setHistory((items) => [...items, puzzle].slice(-80));
    setPuzzle(next);
    clearInteraction();
    setNotice(next.status === 'won' ? '모든 꽃방울이 깨어났습니다.' : action.kind === 'rotate' ? '거울이 돌았고 빛길이 다시 합류합니다.' : '은거울이 옮겨졌습니다. 새 빛길을 확인하세요.');
    if (action.kind === 'rotate') audioRef.current?.playRotate();
    else audioRef.current?.playMove();

    if (tutorialStep === 2 && action.kind === 'rotate') setTutorialStep(3);
    if (tutorialStep === 3 && action.kind === 'move') {
      setTutorialStep(null);
      setSave((previous) => ({ ...previous, tutorialCompleted: true }));
    }
  }, [clearInteraction, difficulty, level, puzzle, screen, tutorialStep]);

  const undo = useCallback(() => {
    const previous = history[history.length - 1];
    if (!previous) {
      setNotice('이 스테이지의 처음 상태로 돌아왔습니다.');
      audioRef.current?.playError();
      return;
    }
    setPuzzle(previous);
    setHistory((items) => items.slice(0, -1));
    clearInteraction();
    completionRef.current = null;
    setNotice('직전 동작을 취소했고 단계 수와 꽃방울 상태도 함께 복원되었습니다.');
    audioRef.current?.playSelect();
  }, [clearInteraction, history]);

  const legalActions = useMemo(() => getLegalActions(level, puzzle), [level, puzzle]);
  const legalTargets = useMemo(() => {
    if (!moveMode || !selectedPieceId) return [];
    return legalActions
      .filter((action) => action.kind === 'move' && action.pieceId === selectedPieceId && action.to)
      .map((action) => action.to as Coord);
  }, [legalActions, moveMode, selectedPieceId]);

  const previewAction = pendingAction ?? hoverAction;
  const previewState = useMemo(() => {
    if (!previewAction || puzzle.status !== 'playing') return null;
    const next = applyPuzzleAction(level, puzzle, previewAction, difficulty);
    return next === puzzle ? null : next;
  }, [difficulty, level, previewAction, puzzle]);
  const displayedPuzzle = previewState ?? puzzle;
  const simulation = useMemo(() => simulateLight(level, displayedPuzzle.pieces), [displayedPuzzle.pieces, level]);
  const baseSimulation = useMemo(() => simulateLight(level, puzzle.pieces), [level, puzzle.pieces]);
  const litCount = baseSimulation.flowers.filter((flower) => flower.lit).length;
  const previewLitCount = simulation.flowers.filter((flower) => flower.lit).length;
  const selectedPiece = puzzle.pieces.find((piece) => piece.id === selectedPieceId && piece.kind === 'mirror') ?? null;
  const remainingMoves = Math.max(0, getMoveLimit(level, difficulty) - puzzle.moves);
  const hintsRemaining = Math.max(0, difficultyDef.hints - puzzle.hintsUsed);

  useEffect(() => {
    if (litCount > previousLitCountRef.current && puzzle.status !== 'won') audioRef.current?.playFlower();
    previousLitCountRef.current = litCount;
  }, [litCount, puzzle.status]);

  useEffect(() => {
    if (puzzle.status !== 'won') return;
    const completionKey = `${level.id}:${attemptRef.current}`;
    if (completionRef.current === completionKey) return;
    completionRef.current = completionKey;
    setSave((previous) => ({
      ...recordLevelCompletion(previous, levelIndex, difficulty, puzzle.moves),
      tutorialCompleted: previous.tutorialCompleted || levelIndex === 0,
    }));
    setTutorialStep(null);
    audioRef.current?.playWin();
  }, [difficulty, level.id, levelIndex, puzzle.moves, puzzle.status]);

  const selectDifficulty = (next: DifficultyTier) => {
    setDifficulty(next);
    setSave((previous) => ({ ...previous, preferredDifficulty: next }));
    audioRef.current?.playSelect();
  };

  const handleCellPress = (r: number, c: number, pointerType: string) => {
    if (screen !== 'playing' || puzzle.status !== 'playing') return;
    const piece = puzzle.pieces.find((item) => item.r === r && item.c === c && item.kind === 'mirror');
    if (piece) {
      if (tutorialStep === 1) setTutorialStep(2);
      if (pointerType !== 'mouse' && pointerType !== 'keyboard') {
        const rotateAction: PuzzleAction = { kind: 'rotate', pieceId: piece.id };
        if (selectedPieceId === piece.id && sameAction(pendingAction, rotateAction)) {
          commitAction(rotateAction);
        } else {
          setSelectedPieceId(piece.id);
          setMoveMode(false);
          setPendingAction(rotateAction);
          setHoverAction(null);
          setNotice('회전 미리보기 중입니다. 같은 은거울을 다시 누르거나 확정 실행을 누르세요.');
          audioRef.current?.playSelect();
        }
      } else {
        setSelectedPieceId(piece.id);
        setMoveMode(false);
        setPendingAction(null);
        setHoverAction(null);
        setNotice(piece.movable ? '거울을 돌리거나 이동 모드로 들어갈 수 있습니다.' : '이 은거울은 위치가 고정되어 있어 거울만 돌릴 수 있습니다.');
        audioRef.current?.playSelect();
      }
      return;
    }

    if (moveMode && selectedPieceId) {
      const target = legalTargets.find((item) => item.r === r && item.c === c);
      if (target) {
        const action: PuzzleAction = { kind: 'move', pieceId: selectedPieceId, to: target };
        if (pointerType !== 'mouse' && pointerType !== 'keyboard') {
          if (sameAction(pendingAction, action)) commitAction(action);
          else {
            setPendingAction(action);
            setNotice('이동 미리보기 중입니다. 같은 칸을 다시 누르거나 확정 실행을 누르세요.');
            audioRef.current?.playSelect();
          }
        } else {
          commitAction(action);
        }
        return;
      }
    }
    setNotice(moveMode ? '인접한 빈 칸으로만 이동할 수 있으며 점선 광환이 가능한 위치를 표시합니다.' : '먼저 은거울을 하나 선택하세요.');
  };

  const handleCellHover = (r: number, c: number) => {
    if (pendingAction || screen !== 'playing') return;
    if (moveMode && selectedPieceId && legalTargets.some((target) => target.r === r && target.c === c)) {
      setHoverAction({ kind: 'move', pieceId: selectedPieceId, to: { r, c } });
      return;
    }
    const piece = puzzle.pieces.find((item) => item.r === r && item.c === c && item.kind === 'mirror');
    if (piece && piece.id === selectedPieceId && piece.rotatable && !moveMode) {
      setHoverAction({ kind: 'rotate', pieceId: piece.id });
    } else {
      setHoverAction(null);
    }
  };

  const requestHint = () => {
    if (hintsRemaining <= 0 || puzzle.status !== 'playing') return;
    const hint = getHint(level, puzzle);
    if (!hint) {
      setNotice('현재 빛길이 복잡합니다. 몇 단계 취소하거나 스테이지를 다시 시작하세요.');
      audioRef.current?.playError();
      return;
    }
    commitAction(hint, true);
  };

  const demonstrateTutorial = () => {
    if (tutorialStep === 1) {
      setSelectedPieceId('a');
      setTutorialStep(2);
      setNotice('금거울이 선택되었습니다. 다음에 회전하세요.');
      audioRef.current?.playSelect();
      return;
    }
    const hint = getHint(level, puzzle);
    if (hint) commitAction(hint);
  };

  const skipTutorial = () => {
    setTutorialStep(null);
    setSave((previous) => ({ ...previous, tutorialCompleted: true }));
    clearInteraction();
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (showManual) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (screen === 'playing') undo();
        return;
      }
      if (event.key === 'Escape') {
        if (puzzle.status !== 'playing') return;
        if (screen === 'playing') setScreen('paused');
        else if (screen === 'paused') setScreen('playing');
        clearInteraction();
        return;
      }
      if (screen !== 'playing' || puzzle.status !== 'playing') return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key.toLowerCase() === 'r' && selectedPiece?.rotatable) {
        event.preventDefault();
        commitAction({ kind: 'rotate', pieceId: selectedPiece.id });
      }
      if (event.key.toLowerCase() === 'm' && selectedPiece?.movable) {
        event.preventDefault();
        setMoveMode(true);
        setPendingAction(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [clearInteraction, commitAction, puzzle.status, screen, selectedPiece, showManual, undo]);

  useEffect(() => {
    if (showManual || screen === 'title' || (screen === 'playing' && puzzle.status === 'playing')) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = document.querySelector<HTMLElement>('.mm-result-modal');
    const focusable = dialog?.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex="0"]');
    focusable?.[0]?.focus();
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', trapFocus);
    return () => {
      document.removeEventListener('keydown', trapFocus);
      previous?.focus();
    };
  }, [puzzle.status, screen, showManual]);

  const completedCount = Object.keys(save.records).filter((id) => LEVELS.some((level) => level.id === id)).length;
  const closeManual = useCallback(() => setShowManual(false), []);

  if (screen === 'title') {
    const continueIndex = Math.min(save.unlockedLevel - 1, LEVELS.length - 1);
    return (
      <main className="mm-app mm-title-screen">
        <header className="mm-title-nav">
          <div className="mm-wordmark"><Moon size={20} /><span>월경정</span></div>
          <div className="mm-nav-actions">
            <button type="button" className="mm-text-button" onClick={() => setShowManual(true)}><BookOpen size={16} />달맞이 설명서</button>
            <button type="button" className="mm-icon-button" onClick={() => setSave((previous) => ({ ...previous, muted: !previous.muted }))} aria-label={save.muted ? '소리 켜기' : '음소거'} title={save.muted ? '소리 켜기' : '음소거'}>{save.muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
          </div>
        </header>

        <div className="mm-title-content">
          <section className="mm-hero">
            <div className="mm-hero-copy">
              <p className="mm-kicker">광학 장치 퍼즐</p>
              <h1>월경정</h1>
              <p className="mm-hero-tagline">달빛 한 줄기를 돌려<br />밤 정원 하나를 깨우세요.</p>
              <p className="mm-hero-description">은거울을 밀고 빛길을 꺾으세요. 수제 장치 정원 아홉 곳, 첫 거울부터 3색 합광까지 모든 변화가 또렷하게 보입니다.</p>
              <div className="mm-hero-actions">
                <button type="button" className="mm-primary-button mm-start-button" onClick={() => startLevel(continueIndex)} data-testid="start-game">
                  <Play size={18} fill="currentColor" />{completedCount > 0 ? `이어하기 · ${LEVELS[continueIndex].name}` : '밤 정원으로 들어가기'}<ChevronRight size={18} />
                </button>
                <button type="button" className="mm-secondary-button" onClick={() => startLevel(0, true)}><Sparkles size={17} />실전 튜토리얼</button>
              </div>
              <div className="mm-difficulty-picker">
                <div className="mm-section-label"><span>정원 산책 리듬</span><span>{difficultyDef.description}</span></div>
                <div className="mm-difficulty-options" role="group" aria-label="난이도 선택">
                  {(Object.keys(DIFFICULTY_DEFS) as DifficultyTier[]).map((tier) => (
                    <button key={tier} type="button" aria-pressed={difficulty === tier} className={difficulty === tier ? 'is-active' : ''} onClick={() => selectDifficulty(tier)}>
                      <span>{DIFFICULTY_DEFS[tier].label}</span>
                      <small>{tier === 'casual' ? '넉넉한 단계 · 힌트 세 번' : tier === 'standard' ? '여유 세 단계 · 힌트 한 번' : '최적 단계 · 힌트 없음'}</small>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mm-hero-art"><MoonGardenEmblem /></div>
          </section>

          <section className="mm-level-atlas" aria-labelledby="mm-atlas-title">
            <header>
              <div><p className="mm-kicker">밤 정원 도감</p><h2 id="mm-atlas-title">아홉 번의 달 뜸</h2></div>
              <span>깨운 정원 {completedCount} / {LEVELS.length} 곳</span>
            </header>
            {CHAPTERS.map((chapter) => (
              <div className="mm-chapter" key={chapter}>
                <h3>{chapter}</h3>
                <div className="mm-level-grid">
                  {LEVELS.filter((item) => item.chapter === chapter).map((item) => {
                    const unlocked = item.index < save.unlockedLevel;
                    const record = save.records[item.id];
                    return (
                      <button key={item.id} type="button" className={`mm-level-card ${record ? 'is-complete' : ''}`} disabled={!unlocked} onClick={() => startLevel(item.index)} data-testid={`level-${item.index}`}>
                        <span className="mm-level-number">제 {item.index + 1} 정원</span>
                        <strong>{unlocked ? item.name : '아직 달이 뜨지 않음'}</strong>
                        <span className="mm-level-subtitle">{unlocked ? item.subtitle : '이전 밤 정원을 깨우면 해금됩니다'}</span>
                        <span className="mm-level-record">
                          {!unlocked ? <><Lock size={14} />잠김</> : record ? <><span className="mm-stars" aria-label={`${record.stars} 별`}>{[1, 2, 3].map((star) => <Star key={star} size={13} fill={star <= record.stars ? 'currentColor' : 'none'} className={star <= record.stars ? 'is-earned' : ''} />)}</span>최고 {record.bestMoves} 단계</> : <><Flower2 size={14} />점등 대기 중</>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
        </div>
        {showManual && <TutorialModal onClose={closeManual} />}
      </main>
    );
  }

  return (
    <main className="mm-app mm-game-screen">
      <header className="mm-game-nav">
        <div className="mm-game-title">
          <button type="button" className="mm-icon-button" onClick={() => { setScreen('title'); clearInteraction(); }} aria-label="밤 정원 도감으로 돌아가기" title="밤 정원 도감으로 돌아가기"><Moon size={18} /></button>
          <div><span>{level.chapter} · 제 {level.index + 1} 정원</span><strong>{level.name}</strong></div>
        </div>
        <div className="mm-nav-actions">
          <button type="button" className="mm-text-button mm-help-button" onClick={() => setShowManual(true)}><BookOpen size={16} />설명서</button>
          <button type="button" className="mm-icon-button" onClick={() => setSave((previous) => ({ ...previous, muted: !previous.muted }))} aria-label={save.muted ? '소리 켜기' : '음소거'} title={save.muted ? '소리 켜기' : '음소거'}>{save.muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
          <button type="button" className="mm-icon-button" onClick={() => { setScreen('paused'); clearInteraction(); }} aria-label="일시정지" title="일시정지"><Pause size={18} /></button>
        </div>
      </header>

      <div className="mm-game-main">
        <div className="mm-game-layout">
          <section className="mm-play-column">
            <div className="mm-board-status">
              <div><Flower2 size={16} /><span>꽃방울</span><strong className="font-mono-num">{previewAction ? previewLitCount : litCount} / {level.flowers.length}</strong></div>
              <div><span>남은 단계</span><strong className="font-mono-num">{remainingMoves}</strong><span className="mm-par-label">최적 {level.par}</span></div>
            </div>
            <div className="mm-board-shell">
              <MoonBoard
                level={level}
                state={displayedPuzzle}
                simulation={simulation}
                selectedPieceId={selectedPieceId}
                legalTargets={legalTargets}
                pendingAction={pendingAction}
                preview={Boolean(previewState)}
                onCellPress={handleCellPress}
                onCellHover={handleCellHover}
                onHoverEnd={() => setHoverAction(null)}
              />
              {previewState && <div className="mm-preview-badge"><Sparkles size={13} />빛길 미리보기</div>}
              {pendingAction && (
                <div className="mm-confirm-bar" role="status">
                  <span>{actionText(pendingAction)}</span>
                  <button type="button" className="mm-confirm-button" onClick={() => commitAction(pendingAction)}><Check size={16} />확정 실행</button>
                  <button type="button" className="mm-icon-button" onClick={() => { setPendingAction(null); setNotice('미리보기를 취소했으며 단계는 소모되지 않았습니다.'); }} aria-label="미리보기 취소" title="미리보기 취소"><X size={17} /></button>
                </div>
              )}
            </div>

            {tutorialStep && (
              <div className="mm-onboarding" data-testid="tutorial-bar">
                <div className="mm-tutorial-icon"><Sparkles size={19} /></div>
                <div><strong>{tutorialStep === 1 ? '먼저 금빛 빛길 위의 은거울을 찾으세요' : tutorialStep === 2 ? '금빛이 꽃방울로 향하게 하세요' : '그다음 청색 은거울을 옮기세요'}</strong><p>{tutorialStep === 1 ? '가운데 은거울을 선택하세요. 거울을 고르는 것은 단계를 소모하지 않습니다.' : tutorialStep === 2 ? '「90도 회전」을 써서 금빛 빛길이 어떻게 바뀌는지 보세요.' : '아래 청거울을 선택해 「이동」으로 들어가 오른쪽으로 한 칸 옮기면 스테이지가 끝납니다.'}</p></div>
                <div className="mm-onboarding-actions"><button type="button" onClick={demonstrateTutorial}>원터치 시범</button><button type="button" onClick={skipTutorial}>건너뛰기</button></div>
              </div>
            )}
            <p className="mm-notice" aria-live="polite">{notice}</p>
          </section>

          <aside className="mm-control-panel">
            <section className="mm-selection-panel">
              <p className="mm-kicker">{moveMode ? '착지 위치 선택' : '거울대'}</p>
              {selectedPiece ? (
                <>
                  <div className="mm-selected-title"><span className={`mm-orientation-swatch ${selectedPiece.orientation === 0 ? 'is-slash' : 'is-backslash'}`} /><div><strong>은거울 · {selectedPiece.orientation === 0 ? '왼쪽 대각' : '오른쪽 대각'}</strong><span>{selectedPiece.movable ? '거울 받침 이동 가능' : '거울 받침 고정됨'}</span></div></div>
                  <div className="mm-piece-actions">
                    <button type="button" className="mm-primary-button" disabled={moveMode || !selectedPiece.rotatable} onMouseEnter={() => setHoverAction({ kind: 'rotate', pieceId: selectedPiece.id })} onMouseLeave={() => setHoverAction(null)} onClick={() => commitAction({ kind: 'rotate', pieceId: selectedPiece.id })} data-testid="rotate-selected"><RotateCw size={17} />90도 회전</button>
                    <button type="button" className={moveMode ? 'mm-secondary-button is-active' : 'mm-secondary-button'} disabled={!selectedPiece.movable} onClick={() => { setMoveMode((value) => !value); setPendingAction(null); setHoverAction(null); setNotice(moveMode ? '이동 모드에서 나왔습니다.' : '인접한 점선 광환을 선택해 이동 결과를 미리 보세요.'); }} data-testid="move-selected"><Move size={17} />{moveMode ? '이동 취소' : '은거울 이동'}</button>
                  </div>
                </>
              ) : (
                <div className="mm-empty-selection"><Moon size={26} /><strong>은거울을 하나 선택하세요</strong><p>거울은 회전할 수 있고, 점선 받침이 있는 은거울은 한 칸씩 이동도 할 수 있습니다.</p></div>
              )}
            </section>

            <section className="mm-utility-controls" aria-label="이번 스테이지 조작">
              <button type="button" onClick={undo} disabled={history.length === 0}><Undo2 size={17} /><span>취소</span></button>
              <button type="button" onClick={() => startLevel(levelIndex, Boolean(tutorialStep))}><RotateCcw size={17} /><span>다시 시작</span></button>
              <button type="button" onClick={requestHint} disabled={hintsRemaining <= 0 || puzzle.status !== 'playing'} data-testid="hint-button"><Lightbulb size={17} /><span>빛 찾기 {difficultyDef.hints > 0 ? `· ${hintsRemaining}` : ''}</span></button>
            </section>

            <section className="mm-level-brief">
              <div><span>이 정원의 목표</span><strong>{level.subtitle}</strong></div>
              <div><span>{difficultyDef.label}난이도</span><span>한도 {getMoveLimit(level, difficulty)} 단계</span></div>
            </section>

            <section className="mm-light-legend">
              <span><i className="is-gold" />금빛</span><span><i className="is-cyan" />청빛</span><span><i className="is-rose" />주홍빛</span>
            </section>
          </aside>
        </div>
      </div>

      {screen === 'paused' && (
        <div className="mm-modal-backdrop">
          <section className="mm-result-modal" role="dialog" aria-modal="true" aria-labelledby="mm-pause-title">
            <Moon size={34} />
            <p className="mm-kicker">달 바퀴 잠시 쉼</p><h2 id="mm-pause-title">빛길이 여기서 기다립니다</h2><p>현재 판은 그대로 남아 있습니다. 밤 정원으로 돌아오면 계속 회전과 이동을 할 수 있습니다.</p>
            <button type="button" className="mm-primary-button" onClick={() => setScreen('playing')}><Play size={17} />정원 산책 계속</button>
            <button type="button" className="mm-secondary-button" onClick={() => startLevel(levelIndex)}><RotateCcw size={17} />처음부터 다시</button>
            <button type="button" className="mm-text-button" onClick={() => setScreen('title')}>밤 정원 도감으로 돌아가기</button>
          </section>
        </div>
      )}

      {puzzle.status === 'lost' && (
        <div className="mm-modal-backdrop">
          <section className="mm-result-modal" role="dialog" aria-modal="true" aria-labelledby="mm-lost-title">
            <Moon size={34} />
            <p className="mm-kicker">달빛이 아직 닿지 않았습니다</p><h2 id="mm-lost-title">빛길이 하나 모자랍니다</h2><p>이 정원의 단계를 모두 썼습니다. 한 단계를 취소해 다시 풀어 보거나 처음 배치로 돌아가세요.</p>
            <button type="button" className="mm-primary-button" onClick={undo} disabled={history.length === 0}><Undo2 size={17} />한 단계 취소</button>
            <button type="button" className="mm-secondary-button" onClick={() => startLevel(levelIndex)}><RotateCcw size={17} />정원 다시 산책</button>
            <button type="button" className="mm-text-button" onClick={() => setScreen('title')}>밤 정원 도감으로 돌아가기</button>
          </section>
        </div>
      )}

      {puzzle.status === 'won' && (
        <div className="mm-modal-backdrop mm-victory-backdrop">
          <section className="mm-result-modal mm-victory-modal" role="dialog" aria-modal="true" aria-labelledby="mm-won-title" data-testid="victory-modal">
            <div className="mm-victory-flower"><Flower2 size={40} /></div>
            <p className="mm-kicker">{level.index === LEVELS.length - 1 ? '보름달이 떴습니다' : '꽃방울이 깨어났습니다'}</p>
            <h2 id="mm-won-title">{level.index === LEVELS.length - 1 ? '아홉 정원의 등불, 함께 달빛 아래' : `${level.name}, 맑은 빛을 다시 보다`}</h2>
            <div className="mm-result-stars" aria-label={`획득 ${getStars(level, puzzle.moves)} 별`}>{[1, 2, 3].map((star) => <Star key={star} size={26} fill={star <= getStars(level, puzzle.moves) ? 'currentColor' : 'none'} className={star <= getStars(level, puzzle.moves) ? 'is-earned' : ''} />)}</div>
            <p> {puzzle.moves} 단계로 완료 · 최적 {level.par} 단계{puzzle.hintsUsed > 0 ? ` · 빛 찾기 ${puzzle.hintsUsed} 회` : ''}</p>
            <button type="button" className="mm-primary-button" onClick={() => level.index < LEVELS.length - 1 ? startLevel(levelIndex + 1) : setScreen('title')} data-testid="next-level">{level.index < LEVELS.length - 1 ? <><Play size={17} />다음 정원으로</> : <><Moon size={17} />밤 정원 도감으로 돌아가기</>}<ChevronRight size={17} /></button>
            <button type="button" className="mm-text-button" onClick={() => setScreen('title')}>이번 스테이지 기록 보기</button>
          </section>
        </div>
      )}

      {showManual && <TutorialModal onClose={closeManual} />}
    </main>
  );
}
