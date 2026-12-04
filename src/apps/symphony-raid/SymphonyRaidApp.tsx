import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BookOpen,
  Lock,
  Pause,
  Play,
  Rewind,
  RotateCcw,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SymphonyAudioEngine } from './audio.ts';
import {
  DIFFICULTY_DEFS,
  DIFFICULTY_ORDER,
  ENCOUNTER_DEFS,
  HERO_CLASS_ORDER,
  HERO_DEFS,
  LOOP_DURATION_SEC,
  MAX_LOOP_TICKS,
  ONBOARDING_STEPS,
  type OnboardingStep,
} from './content.ts';
import {
  advanceRealTimeSimulation,
  advanceToNextEncounter,
  commitCurrentLoopAndRewind,
  computeOnboardingDemoInput,
  createRaidRun,
  getEncounterDef,
  getLiveHero,
  getRemainingLoopSec,
  switchPreLoopClass,
  undoLastEcho,
} from './engine.ts';
import { HandbookModal } from './HandbookModal.tsx';
import {
  HeroClassIconSvg,
  SymphonyRaidEmblemSvg,
  VitalityPipSvg,
} from './icons.tsx';
import { SymphonyRaidRenderer } from './renderer.ts';
import {
  loadSymphonyMeta,
  recordSymphonyOutcome,
  saveSymphonyMeta,
} from './storage.ts';
import type {
  HeroClassId,
  LivePlayerInput,
  RaidDifficulty,
  RaidOutcome,
  RaidRunState,
  RaidSummarySnapshot,
  ScreenMode,
  SymphonyMetaSave,
} from './types.ts';

function hasAutostartParam(): boolean {
  if (typeof window === 'undefined') return false;
  const search = new URLSearchParams(window.location.search);
  if (search.get('autostart') === '1') return true;
  const hashIdx = window.location.hash.indexOf('?');
  if (hashIdx >= 0) {
    return (
      new URLSearchParams(window.location.hash.slice(hashIdx)).get('autostart') ===
      '1'
    );
  }
  return false;
}

function detectCompactOrTouch(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.innerWidth < 880) return true;
  if (typeof window.matchMedia === 'function') {
    if (window.matchMedia('(pointer: coarse)').matches) return true;
  }
  return navigator.maxTouchPoints > 0 && window.innerWidth < 1080;
}

interface LowFreqHudSnapshot {
  outcome: RaidOutcome;
  encounterIndex: number;
  endlessEncore: number;
  difficulty: RaidDifficulty;
  loopIndex: number;
  loopBudget: number;
  totalLoopsCommitted: number;
  activeClass: HeroClassId;
  echoClasses: HeroClassId[];
  hpPipsFull: number;
  hpPipsDamaged: number;
  heroDowned: boolean;
  skillReady: boolean;
  skillActive: boolean;
  bossPhase: 1 | 2;
  bossArmorBroken: boolean;
  sealsActive: boolean;
  sealsCompleted: boolean;
  summary: RaidSummarySnapshot | null;
}

const TOTAL_VITALITY_PIPS = 5;

function snapshotLowFreqHud(run: RaidRunState): LowFreqHudSnapshot {
  const hero = getLiveHero(run);
  const ratio = hero ? Math.max(0, hero.hp / hero.maxHp) : 1;
  const fullPips = hero?.downed ? 0 : Math.floor(ratio * TOTAL_VITALITY_PIPS);
  const hasPartial =
    !hero?.downed &&
    fullPips < TOTAL_VITALITY_PIPS &&
    ratio * TOTAL_VITALITY_PIPS - fullPips > 0.15;

  return {
    outcome: run.outcome,
    encounterIndex: run.encounterIndex,
    endlessEncore: run.endlessEncore,
    difficulty: run.difficulty,
    loopIndex: run.loopIndex,
    loopBudget: run.loopBudget,
    totalLoopsCommitted: run.totalLoopsCommitted,
    activeClass: run.activeClass,
    echoClasses: run.echoes.map((e) => e.heroClass),
    hpPipsFull: fullPips,
    hpPipsDamaged: hasPartial ? 1 : 0,
    heroDowned: Boolean(hero?.downed),
    skillReady: hero ? hero.skillCooldown <= 0.01 && !hero.downed : false,
    skillActive: hero ? hero.skillActiveTimer > 0.01 : false,
    bossPhase: run.boss.phase,
    bossArmorBroken: run.boss.armorBrokenTimer > 0.05,
    sealsActive: run.boss.sealsActive && !run.boss.sealsCompleted,
    sealsCompleted: run.boss.sealsCompleted,
    summary: run.summary ? { ...run.summary } : null,
  };
}

function hudSnapshotsEqual(a: LowFreqHudSnapshot, b: LowFreqHudSnapshot): boolean {
  return (
    a.outcome === b.outcome &&
    a.encounterIndex === b.encounterIndex &&
    a.endlessEncore === b.endlessEncore &&
    a.difficulty === b.difficulty &&
    a.loopIndex === b.loopIndex &&
    a.loopBudget === b.loopBudget &&
    a.totalLoopsCommitted === b.totalLoopsCommitted &&
    a.activeClass === b.activeClass &&
    a.echoClasses.length === b.echoClasses.length &&
    a.echoClasses.every((c, idx) => c === b.echoClasses[idx]) &&
    a.hpPipsFull === b.hpPipsFull &&
    a.hpPipsDamaged === b.hpPipsDamaged &&
    a.heroDowned === b.heroDowned &&
    a.skillReady === b.skillReady &&
    a.skillActive === b.skillActive &&
    a.bossPhase === b.bossPhase &&
    a.bossArmorBroken === b.bossArmorBroken &&
    a.sealsActive === b.sealsActive &&
    a.sealsCompleted === b.sealsCompleted &&
    a.summary?.outcome === b.summary?.outcome
  );
}

export default function SymphonyRaidApp() {
  const autostart = useMemo(() => hasAutostartParam(), []);
  const [meta, setMeta] = useState<SymphonyMetaSave>(() => loadSymphonyMeta());
  const metaRef = useRef<SymphonyMetaSave>(meta);
  metaRef.current = meta;

  const [selectedEncounter, setSelectedEncounter] = useState<number>(0);
  const selectedEncounterRef = useRef<number>(selectedEncounter);
  selectedEncounterRef.current = selectedEncounter;

  const [screenMode, setScreenMode] = useState<ScreenMode>(() =>
    autostart ? 'playing' : 'title',
  );
  const screenModeRef = useRef<ScreenMode>(screenMode);
  screenModeRef.current = screenMode;

  const [showHandbook, setShowHandbook] = useState<boolean>(false);
  const showHandbookRef = useRef<boolean>(false);
  showHandbookRef.current = showHandbook;

  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep>(() =>
    !autostart && !meta.tutorialCompleted ? 1 : null,
  );
  const onboardingStepRef = useRef<OnboardingStep>(onboardingStep);
  onboardingStepRef.current = onboardingStep;

  const [showTouchControls, setShowTouchControls] = useState<boolean>(() =>
    detectCompactOrTouch(),
  );
  const [joystickVisual, setJoystickVisual] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  const runRef = useRef<RaidRunState>(
    createRaidRun(0, meta.preferredDifficulty, Date.now() >>> 0, 0, 'bastion'),
  );
  const [hud, setHud] = useState<LowFreqHudSnapshot>(() =>
    snapshotLowFreqHud(runRef.current),
  );
  const hudRef = useRef<LowFreqHudSnapshot>(hud);
  hudRef.current = hud;

  // Isolated WebGL container + 2D Tactical Overlay Canvas + High-frequency 60Hz DOM refs
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const webglMountRef = useRef<HTMLDivElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<SymphonyRaidRenderer | null>(null);
  const audioRef = useRef<SymphonyAudioEngine | null>(null);

  const bossHpBarRef = useRef<HTMLDivElement | null>(null);
  const mobileBossHpBarRef = useRef<HTMLDivElement | null>(null);
  const bossHpTrailBarRef = useRef<HTMLDivElement | null>(null);
  const bossHpNumRef = useRef<HTMLSpanElement | null>(null);
  const loopProgressBarRef = useRef<HTMLDivElement | null>(null);
  const loopClockTextRef = useRef<HTMLSpanElement | null>(null);
  const scoreValueRef = useRef<HTMLSpanElement | null>(null);
  const skillCooldownTextRef = useRef<HTMLSpanElement | null>(null);
  const telemetryCacheRef = useRef({
    bossScale: '',
    trailScale: '',
    bossHpText: '',
    loopScale: '',
    clockText: '',
    scoreText: '',
    skillText: '',
  });

  // Input & simulation loop refs
  const keysPressedRef = useRef<Set<string>>(new Set());
  const pointerWorldRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 500,
    y: 285,
    active: false,
  });
  const touchMoveVecRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const joystickPointerIdRef = useRef<number | null>(null);
  const joystickOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pendingSkillEdgeRef = useRef<boolean>(false);
  const demoAutopilotTimerRef = useRef<number>(0);
  const recordedOutcomeKeyRef = useRef<string>('');

  const clearHeldInputs = useCallback(() => {
    keysPressedRef.current.clear();
    touchMoveVecRef.current = { x: 0, y: 0 };
    joystickPointerIdRef.current = null;
    setJoystickVisual({ x: 0, y: 0 });
    pendingSkillEdgeRef.current = false;
  }, []);

  const syncHudFromRun = useCallback((force = false) => {
    const snap = snapshotLowFreqHud(runRef.current);
    if (force || !hudSnapshotsEqual(snap, hudRef.current)) {
      hudRef.current = snap;
      setHud(snap);
    }
  }, []);

  const updateDomTelemetry = useCallback((run: RaidRunState) => {
    const cache = telemetryCacheRef.current;
    const bossRatio = Math.max(0, Math.min(1, run.boss.hp / run.boss.maxHp));
    const trailRatio = Math.max(0, Math.min(1, run.boss.trailHp / run.boss.maxHp));

    const bossScale = `scaleX(${bossRatio.toFixed(3)})`;
    if (cache.bossScale !== bossScale) {
      cache.bossScale = bossScale;
      if (bossHpBarRef.current) bossHpBarRef.current.style.transform = bossScale;
      if (mobileBossHpBarRef.current) mobileBossHpBarRef.current.style.transform = bossScale;
    }

    const trailScale = `scaleX(${trailRatio.toFixed(3)})`;
    if (cache.trailScale !== trailScale) {
      cache.trailScale = trailScale;
      if (bossHpTrailBarRef.current) bossHpTrailBarRef.current.style.transform = trailScale;
    }

    const bossHpText = `${Math.max(0, Math.round(run.boss.hp))} / ${run.boss.maxHp}`;
    if (cache.bossHpText !== bossHpText) {
      cache.bossHpText = bossHpText;
      if (bossHpNumRef.current) bossHpNumRef.current.textContent = bossHpText;
    }

    const loopFrac = Math.max(0, Math.min(1, run.tick / MAX_LOOP_TICKS));
    const loopScale = `scaleX(${loopFrac.toFixed(2)})`;
    if (cache.loopScale !== loopScale) {
      cache.loopScale = loopScale;
      if (loopProgressBarRef.current) loopProgressBarRef.current.style.transform = loopScale;
    }

    const clockText = `${getRemainingLoopSec(run).toFixed(1)}s`;
    if (cache.clockText !== clockText) {
      cache.clockText = clockText;
      if (loopClockTextRef.current) loopClockTextRef.current.textContent = clockText;
    }

    const scoreText = `${Math.round(run.score)}`;
    if (cache.scoreText !== scoreText) {
      cache.scoreText = scoreText;
      if (scoreValueRef.current) scoreValueRef.current.textContent = scoreText;
    }

    const hero = getLiveHero(run);
    if (hero) {
      const skillText = hero.skillCooldown > 0.05 ? `${hero.skillCooldown.toFixed(1)}s` : '준비됨';
      if (cache.skillText !== skillText) {
        cache.skillText = skillText;
        if (skillCooldownTextRef.current) skillCooldownTextRef.current.textContent = skillText;
      }
    }
  }, []);

  const markTutorialCompleted = useCallback(() => {
    demoAutopilotTimerRef.current = 0;
    setOnboardingStep(null);
    onboardingStepRef.current = null;
    setMeta((prev) => {
      if (prev.tutorialCompleted) return prev;
      const next = { ...prev, tutorialCompleted: true };
      saveSymphonyMeta(next);
      return next;
    });
  }, []);

  // Mirror screen state to document.body.dataset.state
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.dataset.state = screenMode;
  }, [screenMode]);

  const startEncounter = useCallback(
    (
      encounterIdx: number,
      difficultyOverride?: RaidDifficulty,
      withTutorial = false,
      endlessEncore = 0,
    ) => {
      const safeIdx = Math.max(0, Math.min(ENCOUNTER_DEFS.length - 1, encounterIdx));
      const diff = difficultyOverride ?? metaRef.current.preferredDifficulty;
      const freshRun = createRaidRun(
        safeIdx,
        diff,
        (Date.now() ^ (safeIdx * 2654435761)) >>> 0,
        endlessEncore,
        'bastion',
      );
      runRef.current = freshRun;
      recordedOutcomeKeyRef.current = '';
      demoAutopilotTimerRef.current = 0;
      clearHeldInputs();
      audioRef.current?.resetMeasureTracking();
      audioRef.current?.playUiSelect();

      if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }

      selectedEncounterRef.current = safeIdx;
      setSelectedEncounter(safeIdx);
      setShowHandbook(false);
      if (withTutorial || (!metaRef.current.tutorialCompleted && safeIdx === 0 && !autostart)) {
        setOnboardingStep(1);
        onboardingStepRef.current = 1;
      } else if (safeIdx !== 0) {
        setOnboardingStep(null);
        onboardingStepRef.current = null;
      }

      screenModeRef.current = 'playing';
      setScreenMode('playing');
      if (typeof document !== 'undefined') {
        document.body.dataset.state = 'playing';
      }
      syncHudFromRun(true);
      updateDomTelemetry(freshRun);
    },
    [autostart, clearHeldInputs, syncHudFromRun, updateDomTelemetry],
  );

  const handleToggleMute = useCallback((e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.currentTarget.blur();
    setMeta((prev) => {
      const next = { ...prev, muted: !prev.muted };
      saveSymphonyMeta(next);
      audioRef.current?.setMuted(next.muted);
      return next;
    });
  }, []);

  const handleSelectDifficulty = useCallback(
    (tier: RaidDifficulty) => {
      setMeta((prev) => {
        const next = { ...prev, preferredDifficulty: tier };
        saveSymphonyMeta(next);
        return next;
      });
      if (screenModeRef.current === 'title') {
        runRef.current = createRaidRun(
          selectedEncounterRef.current,
          tier,
          Date.now() >>> 0,
          0,
          'bastion',
        );
        syncHudFromRun(true);
      }
      audioRef.current?.playUiSelect();
    },
    [syncHudFromRun],
  );

  const handleCommitLoopEarly = useCallback(
    (nextClassOverride?: HeroClassId) => {
      if (screenModeRef.current !== 'playing') return;
      const run = runRef.current;
      if (run.outcome !== 'playing') return;
      demoAutopilotTimerRef.current = 0;
      const nextOutcome = commitCurrentLoopAndRewind(
        run,
        metaRef.current.bestScore,
        nextClassOverride,
      );
      audioRef.current?.playEvents(run.events);
      rendererRef.current?.ingestEvents(run.events);
      run.events.length = 0;

      if (onboardingStepRef.current === 3 && run.loopIndex >= 1) {
        setOnboardingStep(4);
        onboardingStepRef.current = 4;
      }

      if (nextOutcome === 'defeat') {
        const nextMeta = recordSymphonyOutcome(
          metaRef.current,
          run.encounterIndex,
          false,
          run.score,
          run.endlessEncore,
        );
        setMeta(nextMeta);
        screenModeRef.current = 'gameover';
        setScreenMode('gameover');
      }
      syncHudFromRun(true);
      updateDomTelemetry(run);
    },
    [syncHudFromRun, updateDomTelemetry],
  );

  const handleClassSlotAction = useCallback(
    (cls: HeroClassId, e?: React.MouseEvent<HTMLButtonElement>) => {
      e?.currentTarget.blur();
      const run = runRef.current;
      if (screenModeRef.current !== 'playing' || run.outcome !== 'playing') return;

      // Within opening 1.6s of loop: swap active class in-place without spending a loop!
      if (run.tick < 96) {
        switchPreLoopClass(run, cls);
        audioRef.current?.playUiSelect();
        syncHudFromRun(true);
        updateDomTelemetry(run);
        return;
      }
      // Mid-loop: commit current timeline early and launch next timeline as chosen specialist!
      handleCommitLoopEarly(cls);
    },
    [handleCommitLoopEarly, syncHudFromRun, updateDomTelemetry],
  );

  const handleUndoEcho = useCallback((e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.currentTarget.blur();
    const run = runRef.current;
    if (undoLastEcho(run)) {
      audioRef.current?.resetMeasureTracking();
      audioRef.current?.playUiSelect();
      clearHeldInputs();
      screenModeRef.current = 'playing';
      setScreenMode('playing');
      syncHudFromRun(true);
      updateDomTelemetry(run);
    }
  }, [clearHeldInputs, syncHudFromRun, updateDomTelemetry]);

  const handleTriggerSkill = useCallback(() => {
    if (screenModeRef.current !== 'playing') return;
    pendingSkillEdgeRef.current = true;
  }, []);

  const handleRunOnboardingDemo = useCallback(() => {
    const step = onboardingStepRef.current;
    if (!step) return;
    if (step === 3) {
      handleCommitLoopEarly('marksman');
      return;
    }
    demoAutopilotTimerRef.current = 2.6;
  }, [handleCommitLoopEarly]);

  // Ref bridge for latest callbacks so WebGLRenderer mounts strictly ONCE (`useEffect(..., [])`)
  const actionsRef = useRef({
    startEncounter,
    handleToggleMute,
    handleCommitLoopEarly,
    handleClassSlotAction,
    handleUndoEcho,
    clearHeldInputs,
    markTutorialCompleted,
    syncHudFromRun,
    updateDomTelemetry,
  });
  actionsRef.current = {
    startEncounter,
    handleToggleMute,
    handleCommitLoopEarly,
    handleClassSlotAction,
    handleUndoEcho,
    clearHeldInputs,
    markTutorialCompleted,
    syncHudFromRun,
    updateDomTelemetry,
  };

  // Single-mount Three.js 3D WebGL + 2D Tactical Overlay + Audio + Clean Lifecycle Teardown
  useEffect(() => {
    const webglMount = webglMountRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    const container = stageContainerRef.current;
    if (!webglMount || !overlayCanvas || !container) return;

    const renderer = new SymphonyRaidRenderer(webglMount, overlayCanvas);
    rendererRef.current = renderer;

    const audio = new SymphonyAudioEngine(metaRef.current.muted);
    audioRef.current = audio;

    const handleResize = () => {
      const cw = container.clientWidth || window.innerWidth;
      const ch = container.clientHeight || window.innerHeight;
      renderer.resize(cw, ch);
      setShowTouchControls(cw < 880 || detectCompactOrTouch());
    };
    handleResize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);
    window.addEventListener('resize', handleResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (showHandbookRef.current) return;
      const act = actionsRef.current;

      const mode = screenModeRef.current;
      if (mode === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          act.startEncounter(selectedEncounterRef.current);
        }
        return;
      }

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (mode === 'playing') {
          e.preventDefault();
          act.clearHeldInputs();
          screenModeRef.current = 'paused';
          setScreenMode('paused');
        } else if (mode === 'paused') {
          e.preventDefault();
          act.clearHeldInputs();
          screenModeRef.current = 'playing';
          setScreenMode('playing');
        }
        return;
      }

      if (e.code === 'KeyM') {
        act.handleToggleMute();
        return;
      }

      if (mode !== 'playing') return;

      if (!e.repeat) {
        if (e.code === 'Space' || e.code === 'KeyE') {
          e.preventDefault();
          pendingSkillEdgeRef.current = true;
        } else if (e.code === 'KeyR') {
          e.preventDefault();
          act.handleCommitLoopEarly();
        } else if (e.code === 'KeyZ') {
          e.preventDefault();
          act.handleUndoEcho();
        } else if (e.code === 'Digit1') {
          act.handleClassSlotAction('bastion');
        } else if (e.code === 'Digit2') {
          act.handleClassSlotAction('marksman');
        } else if (e.code === 'Digit3') {
          act.handleClassSlotAction('cantor');
        } else if (e.code === 'Digit4') {
          act.handleClassSlotAction('arcanist');
        }
      }

      keysPressedRef.current.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current.delete(e.code);
    };

    const onWindowBlur = () => {
      actionsRef.current.clearHeldInputs();
    };

    const onVisibilityChange = () => {
      if (document.hidden) actionsRef.current.clearHeldInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);
    document.addEventListener('visibilitychange', onVisibilityChange);

    let cancelled = false;
    let rafId = 0;
    let lastNow = performance.now();
    const accumulator = { current: 0 };

    const tick = () => {
      if (cancelled) return;
      const now = performance.now();
      const rawDt = (now - lastNow) / 1000;
      lastNow = now;

      const act = actionsRef.current;
      const mode = screenModeRef.current;
      const run = runRef.current;

      if (mode === 'playing') {
        let liveInput: LivePlayerInput;

        if (demoAutopilotTimerRef.current > 0 && onboardingStepRef.current) {
          demoAutopilotTimerRef.current = Math.max(0, demoAutopilotTimerRef.current - rawDt);
          liveInput = computeOnboardingDemoInput(run, onboardingStepRef.current);
        } else {
          const keys = keysPressedRef.current;
          let mx = touchMoveVecRef.current.x;
          let my = touchMoveVecRef.current.y;
          if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
          if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
          if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
          if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;

          const hero = getLiveHero(run);
          let ax = 0;
          let ay = -1;
          const hasAim = pointerWorldRef.current.active;
          if (hasAim && hero) {
            ax = pointerWorldRef.current.x - hero.x;
            ay = pointerWorldRef.current.y - hero.y;
          }

          liveInput = {
            moveX: mx,
            moveY: my,
            aimX: ax,
            aimY: ay,
            hasExplicitAim: hasAim,
            skillJustPressed: pendingSkillEdgeRef.current,
          };
        }
        pendingSkillEdgeRef.current = false;

        advanceRealTimeSimulation(
          run,
          rawDt,
          accumulator,
          liveInput,
          metaRef.current.bestScore,
        );

        // Sync 4-stem procedural Web Audio orchestra
        if (run.outcome === 'playing') {
          const activeSet = new Set<HeroClassId>();
          for (const h of run.heroes) {
            if (!h.downed) activeSet.add(h.heroClass);
          }
          audio.syncSymphonicStems(run.tick, activeSet);
        }

        // Advance interactive onboarding steps from live gameplay events
        const curStep = onboardingStepRef.current;
        if (curStep === 1 && (run.boss.seals[0].occupied || run.boss.hp < run.boss.maxHp)) {
          demoAutopilotTimerRef.current = 0;
          onboardingStepRef.current = 2;
          setOnboardingStep(2);
        } else if (
          curStep === 2 &&
          run.events.some((ev) => ev.type === 'hero_skill')
        ) {
          demoAutopilotTimerRef.current = 0;
          onboardingStepRef.current = 3;
          setOnboardingStep(3);
        } else if (curStep === 3 && run.loopIndex >= 1) {
          demoAutopilotTimerRef.current = 0;
          onboardingStepRef.current = 4;
          setOnboardingStep(4);
        } else if (
          curStep === 4 &&
          (run.totalSealsBroken >= 1 || run.outcome === 'victory')
        ) {
          act.markTutorialCompleted();
        }

        if (run.events.length > 0) {
          audio.playEvents(run.events);
          renderer.ingestEvents(run.events);
          run.events.length = 0;
        }

        // Handle Victory / Defeat outcome persistence once
        if (run.outcome === 'victory' || run.outcome === 'defeat') {
          const outKey = `${run.seed}_${run.outcome}_${run.totalLoopsCommitted}`;
          if (recordedOutcomeKeyRef.current !== outKey) {
            recordedOutcomeKeyRef.current = outKey;
            const nextMeta = recordSymphonyOutcome(
              metaRef.current,
              run.encounterIndex,
              run.outcome === 'victory',
              run.score,
              run.endlessEncore,
            );
            metaRef.current = nextMeta;
            setMeta(nextMeta);
          }
          screenModeRef.current = 'gameover';
          setScreenMode('gameover');
        }

        act.updateDomTelemetry(run);
        act.syncHudFromRun(false);
        renderer.render(run, rawDt, false);
      } else if (mode === 'title') {
        renderer.render(run, rawDt, true);
      } else {
        // Paused or Gameover: freeze simulation, keep crisp 3D cathedral frame visible
        renderer.render(run, 0, false);
      }

      if (cancelled) return;
      if (renderer.isSoftwareGl) {
        renderer.afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      renderer.cancelPendingAfterDraw();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      audio.dispose();
      renderer.dispose();
      audioRef.current = null;
      rendererRef.current = null;
      if (typeof document !== 'undefined') {
        delete document.body.dataset.state;
      }
    };
  }, []);

  const handleCanvasPointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType !== 'mouse') return;
    const renderer = rendererRef.current;
    if (!renderer) return;
    const world = renderer.screenToWorld(e.clientX, e.clientY);
    pointerWorldRef.current = { x: world.x, y: world.y, active: true };
  }, []);

  const handleCanvasContextMenu = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      if (screenModeRef.current === 'playing') {
        handleTriggerSkill();
      }
    },
    [handleTriggerSkill],
  );

  // Virtual thumb joystick handlers for mobile/tablet
  const handleJoystickDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    joystickPointerIdRef.current = e.pointerId;
    const rect = e.currentTarget.getBoundingClientRect();
    joystickOriginRef.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    pointerWorldRef.current.active = false;
  }, []);

  const handleJoystickMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (joystickPointerIdRef.current !== e.pointerId) return;
    const maxRadius = 40;
    const dx = e.clientX - joystickOriginRef.current.x;
    const dy = e.clientY - joystickOriginRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(maxRadius, dist);
    const nx = dist > 2 ? dx / dist : 0;
    const ny = dist > 2 ? dy / dist : 0;
    touchMoveVecRef.current = {
      x: nx * (clampedDist / maxRadius),
      y: ny * (clampedDist / maxRadius),
    };
    setJoystickVisual({
      x: nx * clampedDist,
      y: ny * clampedDist,
    });
  }, []);

  const handleJoystickUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (joystickPointerIdRef.current !== e.pointerId) return;
    joystickPointerIdRef.current = null;
    touchMoveVecRef.current = { x: 0, y: 0 };
    setJoystickVisual({ x: 0, y: 0 });
  }, []);

  const activeEncounterDef = useMemo(
    () => getEncounterDef(hud.encounterIndex, hud.endlessEncore),
    [hud.encounterIndex, hud.endlessEncore],
  );
  const activeHeroDef = HERO_DEFS[hud.activeClass];
  const activeStemSet = useMemo(() => {
    const s = new Set<HeroClassId>(hud.echoClasses);
    s.add(hud.activeClass);
    return s;
  }, [hud.activeClass, hud.echoClasses]);

  return (
    <div
      ref={stageContainerRef}
      className="relative w-full h-full min-w-0 overflow-hidden bg-[#070B14] text-[#F8FAFC] select-none"
    >
      {/* 1. Isolated Single-Mount Three.js 3D WebGL Cathedral Viewport */}
      <div
        ref={webglMountRef}
        data-testid="symphony-raid-webgl"
        className="absolute inset-0 pointer-events-none"
      />

      {/* 2. Crisp 2D Tactical Projection & Pointer Raycast Surface */}
      <canvas
        ref={overlayCanvasRef}
        data-testid="symphony-raid-canvas"
        onPointerMove={handleCanvasPointerMove}
        onContextMenu={handleCanvasContextMenu}
        className="absolute inset-0 block w-full h-full touch-none"
      />

      {/* =================================================================== */}
      {/* 1. TITLE SCREEN OVERLAY (Asymmetric Left Vignette + Live 3D Stage)  */}
      {/* =================================================================== */}
      {screenMode === 'title' && (
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 sm:p-7 overflow-y-auto bg-[#070B14]/56 lg:bg-transparent lg:bg-gradient-to-r lg:from-[#070B14]/95 lg:via-[#070B14]/72 lg:to-transparent">
          {/* Top-right quiet utility buttons */}
          <div className="pointer-events-auto flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowHandbook(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B101D]/92 hover:bg-[#162036] border border-[#B4823E]/50 focus:outline-none focus-visible:border-[#F59E0B] text-xs font-medium text-[#FEF3C7] cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
              <span>전술 총보</span>
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={meta.muted ? '음소거 해제' : '음소거'}
              className="w-8 h-8 rounded-lg bg-[#0B101D]/92 hover:bg-[#162036] border border-[#B4823E]/50 focus:outline-none focus-visible:border-[#F59E0B] flex items-center justify-center text-[#FEF3C7] cursor-pointer shrink-0"
            >
              {meta.muted ? (
                <VolumeX className="w-4 h-4 text-[#94A3B8]" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Left-Anchored Asymmetric Cinema Command Column (leaves right 58% 3D Stage clear on desktop) */}
          <div className="pointer-events-auto my-auto w-full max-w-md lg:max-w-[450px] mx-auto lg:mx-0 lg:ml-3 flex flex-col items-center lg:items-start text-center lg:text-left py-2">
            <div className="flex items-center gap-3.5">
              <SymphonyRaidEmblemSvg className="w-15 h-15 sm:w-17 sm:h-17 shrink-0" />
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#FEF3C7]">
                  회향성가
                </h1>
                <p className="mt-1 text-xs text-[#D4A359] font-medium">
                  일인 군대 · 3D 성당 사중주 시공 보스 토벌전
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs sm:text-[13px] text-[#CBD5E1] leading-relaxed">
              한 라운드 16초의 악장이 이동과 기술을 금빛 시공 잔상으로 바꿉니다. 성위, 사냥꾼, 사제, 별길잡이 사중주를 모아 함께 합공해 성당의 거상을 격파하세요.
            </p>

            {/* Movement / Boss Encounter Selector */}
            <div
              role="group"
              aria-label="토벌 악장 선택"
              className="mt-4 w-full flex flex-col gap-2 text-left"
            >
              {ENCOUNTER_DEFS.map((enc) => {
                const unlocked = enc.index <= meta.highestUnlockedEncounter;
                const selected = selectedEncounter === enc.index;
                return (
                  <button
                    key={enc.id}
                    type="button"
                    disabled={!unlocked}
                    aria-pressed={selected}
                    onClick={() => {
                      selectedEncounterRef.current = enc.index;
                      setSelectedEncounter(enc.index);
                      runRef.current = createRaidRun(
                        enc.index,
                        meta.preferredDifficulty,
                        Date.now() >>> 0,
                      );
                      audioRef.current?.playUiSelect();
                    }}
                    className={`px-3.5 py-2.5 rounded-xl border transition-colors text-left flex items-center justify-between gap-3 ${
                      !unlocked
                        ? 'bg-[#0A0F1C]/75 border-[#1E293B] text-[#64748B] cursor-not-allowed'
                        : selected
                          ? 'bg-[#151F36]/95 border-[#F59E0B] text-[#FEF3C7] shadow-[0_6px_20px_rgba(0,0,0,0.45)] cursor-pointer'
                          : 'bg-[#0C1323]/88 hover:bg-[#151F36] border-[#B4823E]/35 text-[#CBD5E1] cursor-pointer'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-[#D4A359]">
                        <span>{enc.chapterLabel}</span>
                        <span className="text-[#64748B]">·</span>
                        <span className="text-[#94A3B8] truncate">{enc.subtitle}</span>
                      </div>
                      <div className="mt-0.5 font-bold text-sm truncate">{enc.name}</div>
                    </div>
                    {!unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B] shrink-0">
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>이전 장 해금</span>
                      </span>
                    ) : (
                      <span
                        className={`text-[11px] font-semibold shrink-0 ${
                          selected ? 'text-[#FDE047]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {selected ? '무대 위 미리보기 중' : '전환'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* 3-Tier Difficulty Selector */}
            <div className="mt-3.5 w-full flex flex-col items-center lg:items-start">
              <div
                role="group"
                aria-label="난이도 단계 선택"
                className="inline-flex flex-wrap items-center justify-center gap-1 p-1 rounded-xl bg-[#0B101D]/92 border border-[#B4823E]/40"
              >
                {DIFFICULTY_ORDER.map((tier) => {
                  const def = DIFFICULTY_DEFS[tier];
                  const active = meta.preferredDifficulty === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectDifficulty(tier)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#F59E0B] text-[#090D16] font-bold'
                          : 'text-[#CBD5E1] hover:text-[#FEF3C7]'
                      }`}
                    >
                      {def.name} · {def.loopBudget}트랙
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[11px] text-[#94A3B8]">
                {DIFFICULTY_DEFS[meta.preferredDifficulty].description}
              </p>
            </div>

            {/* Primary Start CTA + Optional Replay Onboarding */}
            <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              <button
                type="button"
                data-start="true"
                data-testid="start-symphony-raid"
                onClick={() => startEncounter(selectedEncounter)}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] focus:outline-none focus-visible:border-[#FEF08A] text-sm sm:text-base font-bold text-[#090D16] shadow-[0_8px_24px_rgba(245,158,11,0.3)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>토벌 시작</span>
              </button>

              {meta.tutorialCompleted && (
                <button
                  type="button"
                  onClick={() => startEncounter(0, meta.preferredDifficulty, true)}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-[#0E1629]/92 hover:bg-[#17223B] border border-[#B4823E]/45 text-xs sm:text-sm font-semibold text-[#FEF3C7] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>실전 튜토리얼 다시 보기</span>
                </button>
              )}
            </div>

            {meta.runsPlayed > 0 && (
              <p className="mt-2.5 text-xs text-[#CBD5E1] tabular-nums">
                개선함 {meta.victories} 회 · 최고 교향 점수 {meta.bestScore}
                {meta.bestEncore > 0 ? ` · 최고 앙코르 +${meta.bestEncore}` : ''}
              </p>
            )}
          </div>

          {/* Flat Single-Line Control Hint in Bottom Safe Margin */}
          <div className="text-center lg:text-left lg:ml-3 text-[11px] text-[#CBD5E1]/85 shrink-0">
            WASD / 방향키 이동 · 마우스 조준 · Space / 우클릭 직업 기술 · R 다음 트랙 미리 겹치기 · Z 이전 트랙 다시 녹화 · P 일시정지
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 2. PLAYING HUD (World-Matched Engraved Obsidian & Cathedral Brass)  */}
      {/* =================================================================== */}
      {screenMode !== 'title' && (
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-2.5 sm:p-4">
          {/* Top Perimeter Row: Boss Bar & Loop Measure + Right Utility Controls */}
          <div className="flex flex-col gap-2">
            <div className="flex items-start justify-between gap-1.5 sm:gap-2.5 min-w-0">
              {/* Top-Left: Compact Player Vitality & Loop Counter */}
              <div className="pointer-events-auto rounded-xl bg-[#0A0F1D]/92 border border-[#B4823E]/48 px-2.5 sm:px-3.5 py-1.5 sm:py-2 flex items-center gap-2 sm:gap-3 shadow-[0_10px_28px_rgba(0,0,0,0.55)] min-w-0">
                <div className="flex flex-col shrink-0">
                  <span className="text-[10px] font-semibold text-[#D4A359] leading-none">
                    시공 악장 트랙
                  </span>
                  <div className="mt-1 flex items-baseline gap-1 sm:gap-1.5 tabular-nums">
                    <span className="text-xs sm:text-lg font-bold text-[#FEF08A] leading-none whitespace-nowrap">
                      제 {Math.min(hud.loopBudget, hud.totalLoopsCommitted + 1)}/{hud.loopBudget} 트랙
                    </span>
                    <span
                      ref={loopClockTextRef}
                      className="text-[11px] sm:text-xs font-mono text-[#38BDF8]"
                    >
                      {LOOP_DURATION_SEC.toFixed(1)}s
                    </span>
                  </div>
                </div>

                <div className="h-6 sm:h-7 w-px bg-[#B4823E]/30 shrink-0" aria-hidden="true" />

                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-semibold text-[#CBD5E1] leading-none truncate">
                    {activeHeroDef.name}
                    {hud.heroDowned ? ' · 영체 구조 대기' : ''}
                  </span>
                  <div
                    className="mt-1 sm:mt-1.5 flex items-center gap-0.5 sm:gap-1"
                    aria-label="현재 영웅 생명 칸"
                  >
                    {Array.from({ length: TOTAL_VITALITY_PIPS }, (_, i) => {
                      const pipState =
                        i < hud.hpPipsFull
                          ? 'full'
                          : i < hud.hpPipsFull + hud.hpPipsDamaged
                            ? 'damaged'
                            : 'empty';
                      return (
                        <VitalityPipSvg
                          key={i}
                          state={pipState}
                          color={activeHeroDef.color}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="hidden sm:flex flex-col pl-1">
                  <span className="text-[10px] font-semibold text-[#D4A359] leading-none">
                    교향 점수
                  </span>
                  <span
                    ref={scoreValueRef}
                    className="mt-1 text-sm font-bold font-mono tabular-nums text-[#FEF3C7] leading-none"
                  >
                    0
                  </span>
                </div>
              </div>

              {/* Top-Center: Boss Health & 16s Measure Bar (Desktop inline, Mobile compact) */}
              <div className="hidden md:flex flex-col flex-1 max-w-md mx-auto rounded-xl bg-[#0A0F1D]/92 border border-[#B4823E]/48 px-3.5 py-2 shadow-[0_10px_28px_rgba(0,0,0,0.55)]">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#FEF3C7] truncate">
                    {activeEncounterDef.name}
                    {hud.bossPhase === 2 ? ' · 2단계' : ''}
                    {hud.bossArmorBroken ? ' · 방어 파괴 취약 ×2.0' : ''}
                  </span>
                  <span
                    ref={bossHpNumRef}
                    className="font-mono text-[11px] tabular-nums text-[#E2E8F0] shrink-0"
                  >
                    {activeEncounterDef.bossMaxHp} / {activeEncounterDef.bossMaxHp}
                  </span>
                </div>
                <div className="mt-1.5 relative h-2.5 w-full rounded-full bg-[#192236] overflow-hidden border border-[#B4823E]/25">
                  <div
                    ref={bossHpTrailBarRef}
                    className="absolute inset-0 origin-left bg-[#FDE047]/65"
                  />
                  <div
                    ref={bossHpBarRef}
                    className={`absolute inset-0 origin-left ${
                      hud.bossArmorBroken ? 'bg-[#FDE047]' : 'bg-[#F43F5E]'
                    }`}
                  />
                </div>
                <div className="mt-1.5 h-1 w-full rounded-full bg-[#192236] overflow-hidden">
                  <div
                    ref={loopProgressBarRef}
                    className="h-full w-full origin-left bg-[#F59E0B]"
                  />
                </div>
              </div>

              {/* Top-Right: Compact Square Utility Controls */}
              <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5 shrink-0">
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setShowHandbook(true);
                  }}
                  aria-label="전술 총보 열기"
                  title="전술 총보"
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#0A0F1D]/92 hover:bg-[#17223B] border border-[#B4823E]/48 flex items-center justify-center text-[#FEF3C7] cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D4A359]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={handleToggleMute}
                  aria-label={meta.muted ? '음소거 해제 [M]' : '음소거 [M]'}
                  title="음소거 전환 [M]"
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#0A0F1D]/92 hover:bg-[#17223B] border border-[#B4823E]/48 flex items-center justify-center text-[#FEF3C7] cursor-pointer"
                >
                  {meta.muted ? (
                    <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#94A3B8]" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F59E0B]" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    startEncounter(hud.encounterIndex, hud.difficulty, false, hud.endlessEncore);
                  }}
                  aria-label="이번 전투 다시 시작"
                  title="이번 전투 다시 시작"
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#0A0F1D]/92 hover:bg-[#17223B] border border-[#B4823E]/48 flex items-center justify-center text-[#FEF3C7] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D4A359]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  data-testid="pause-symphony-raid"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    clearHeldInputs();
                    const next = screenModeRef.current === 'paused' ? 'playing' : 'paused';
                    screenModeRef.current = next;
                    setScreenMode(next);
                  }}
                  aria-label={screenMode === 'paused' ? '전투 계속 [P]' : '전투 일시정지 [P]'}
                  title="일시정지 [P / Esc]"
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#0A0F1D]/92 hover:bg-[#17223B] border border-[#B4823E]/48 flex items-center justify-center text-[#FEF3C7] cursor-pointer"
                >
                  {screenMode === 'paused' ? (
                    <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F59E0B]" aria-hidden="true" />
                  ) : (
                    <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D4A359]" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Compact Boss HP Bar on Mobile Narrow Screens */}
            <div className="md:hidden rounded-lg bg-[#0A0F1D]/92 border border-[#B4823E]/45 px-2.5 py-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-[#FEF3C7] truncate">
                  {activeEncounterDef.name}
                  {hud.bossArmorBroken ? ' · 파갑 ×2.0' : ''}
                </span>
                <span className="text-[#D4A359] tabular-nums shrink-0">
                  녹화됨 {hud.echoClasses.length} 개의 잔상
                </span>
              </div>
              <div className="mt-1 relative h-2 w-full rounded-full bg-[#192236] overflow-hidden">
                <div
                  ref={mobileBossHpBarRef}
                  className={`absolute inset-0 origin-left ${
                    hud.bossArmorBroken ? 'bg-[#FDE047]' : 'bg-[#F43F5E]'
                  }`}
                />
              </div>
            </div>

            {/* Non-Blocking Interactive 4-Step Onboarding Strip */}
            {onboardingStep !== null && screenMode === 'playing' && (
              <div
                role="region"
                aria-label="실전 초보 가이드"
                className="pointer-events-auto max-w-2xl mx-auto w-full rounded-xl bg-[#0D1426]/95 border border-[#F59E0B]/75 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xl"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#FEF08A]">
                    {ONBOARDING_STEPS[onboardingStep].title}
                  </div>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-[#E2E8F0] leading-snug">
                    {ONBOARDING_STEPS[onboardingStep].detail}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleRunOnboardingDemo}
                    className="px-2.5 py-1 rounded-md bg-[#F59E0B] hover:bg-[#D97706] text-[#090D16] text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    {ONBOARDING_STEPS[onboardingStep].actionLabel}
                  </button>
                  <button
                    type="button"
                    onClick={markTutorialCompleted}
                    className="px-2 py-1 rounded-md bg-[#192236] hover:bg-[#273449] text-[#CBD5E1] text-xs cursor-pointer whitespace-nowrap"
                  >
                    건너뛰기
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Area: Mobile Dual-Thumb Controls + Unified 4-Class Raid Dock */}
          <div className="flex flex-col gap-2">
            {/* Mobile / Touch Ergonomic Thumb Zone */}
            {showTouchControls && screenMode === 'playing' && (
              <div className="flex items-end justify-between px-1 pb-1">
                {/* Left Virtual Thumb Joystick */}
                <div
                  data-testid="touch-joystick"
                  onPointerDown={handleJoystickDown}
                  onPointerMove={handleJoystickMove}
                  onPointerUp={handleJoystickUp}
                  onPointerCancel={handleJoystickUp}
                  className="pointer-events-auto w-26 h-26 rounded-full bg-[#0A0F1D]/84 border-2 border-[#B4823E]/55 flex items-center justify-center touch-none"
                >
                  <div
                    style={{
                      transform: `translate(${joystickVisual.x.toFixed(1)}px, ${joystickVisual.y.toFixed(1)}px)`,
                    }}
                    className="w-11 h-11 rounded-full bg-[#F59E0B]/92 border-2 border-[#FEF3C7] shadow-md"
                  />
                </div>

                {/* Right Thumb Skill + Rewind Buttons */}
                <div className="pointer-events-auto flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCommitLoopEarly()}
                    className="h-13 px-3.5 rounded-full bg-[#0E172C]/95 active:bg-[#1E293B] border-2 border-[#38BDF8] text-xs font-bold text-[#BAE6FD] flex flex-col items-center justify-center cursor-pointer whitespace-nowrap"
                  >
                    <span>다음 트랙 겹치기</span>
                    <span className="text-[10px] text-[#94A3B8]">잔상 봉인</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleTriggerSkill}
                    className={`w-18 h-18 rounded-full border-2 flex flex-col items-center justify-center font-bold text-xs shadow-lg cursor-pointer ${
                      hud.skillReady
                        ? 'bg-[#F59E0B] border-[#FEF08A] text-[#090D16]'
                        : 'bg-[#172033]/92 border-[#475569] text-[#94A3B8]'
                    }`}
                  >
                    <span>기술</span>
                    <span className="text-[10px] truncate max-w-15">
                      {activeHeroDef.skillName.slice(0, 4)}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Unified Bottom Raid Specialist & Action Dock */}
            <div className="pointer-events-auto mx-auto w-full max-w-3xl rounded-xl bg-[#0A0F1D]/94 border border-[#B4823E]/48 px-2 sm:px-2.5 py-1.5 sm:py-2 flex flex-wrap items-center justify-between gap-2 shadow-[0_12px_32px_rgba(0,0,0,0.62)]">
              {/* 4 Specialist Class Slots (4-column fit on 390px mobile, flex row on sm+) */}
              <div
                role="group"
                aria-label="사중주 직업 전문화 전환"
                className="grid grid-cols-4 sm:flex items-center gap-1 sm:gap-1.5 w-full sm:w-auto"
              >
                {HERO_CLASS_ORDER.map((cls, idx) => {
                  const def = HERO_DEFS[cls];
                  const isCurrent = hud.activeClass === cls;
                  const inSymphony = activeStemSet.has(cls);
                  const shortName = def.name.slice(-2);
                  return (
                    <button
                      key={cls}
                      type="button"
                      aria-pressed={isCurrent}
                      onClick={(e) => handleClassSlotAction(cls, e)}
                      title={`${def.name} [${idx + 1}] · ${def.roleTag}`}
                      className={`px-1.5 sm:px-2.5 py-1.5 rounded-lg border text-left flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 transition-colors cursor-pointer whitespace-nowrap min-w-0 ${
                        isCurrent
                          ? 'bg-[#18243E] border-[#F59E0B] text-[#FEF3C7]'
                          : inSymphony
                            ? 'bg-[#111A2E] border-[#B4823E]/40 text-[#CBD5E1] hover:border-[#F59E0B]/70'
                            : 'bg-[#090E1A] border-[#1E293B] text-[#94A3B8] hover:text-[#E2E8F0]'
                      }`}
                    >
                      <HeroClassIconSvg heroClass={cls} className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                      <div className="leading-tight min-w-0">
                        <div className="text-[11px] sm:text-xs font-bold flex items-center gap-0.5 sm:gap-1">
                          <span className="hidden sm:inline text-[#D4A359]">[{idx + 1}]</span>
                          <span className="sm:hidden">{shortName}</span>
                          <span className="hidden sm:inline">{def.name}</span>
                        </div>
                        <div className="hidden sm:block text-[10px] text-[#94A3B8]">
                          {def.roleTag}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Skill Readout + Early Loop Commit & Undo */}
              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleTriggerSkill}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    hud.skillReady
                      ? 'bg-[#F59E0B] hover:bg-[#D97706] border-[#FEF08A] text-[#090D16]'
                      : 'bg-[#172033] border-[#334155] text-[#94A3B8]'
                  }`}
                >
                  <span>{activeHeroDef.skillName} [Space]</span>
                  <span
                    ref={skillCooldownTextRef}
                    className="font-mono text-[11px] tabular-nums"
                  >
                    준비됨
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="commit-loop-btn"
                  onClick={() => handleCommitLoopEarly()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#121E36] hover:bg-[#1B2B4B] border border-[#38BDF8]/70 text-xs font-semibold text-[#BAE6FD] cursor-pointer whitespace-nowrap"
                >
                  <Rewind className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>다음 트랙 겹치기 [R]</span>
                </button>

                <button
                  type="button"
                  disabled={hud.echoClasses.length === 0}
                  onClick={handleUndoEcho}
                  title="이전 시간 트랙을 취소하고 다시 녹화 [Z]"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#11192C] hover:bg-[#1B263E] disabled:opacity-40 disabled:cursor-not-allowed border border-[#B4823E]/40 text-xs font-medium text-[#CBD5E1] cursor-pointer whitespace-nowrap"
                >
                  <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>다시 녹화 [Z]</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. PAUSE MODAL                                                      */}
      {/* =================================================================== */}
      {screenMode === 'paused' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="전투 일시정지됨"
          className="absolute inset-0 bg-black/75 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-sm rounded-xl bg-[#0D1322] border border-[#B4823E]/55 p-6 text-center shadow-2xl">
            <h2 className="text-xl font-bold text-[#FEF3C7]">악장 일시정지</h2>
            <p className="mt-1 text-xs text-[#D4A359]">
              {activeEncounterDef.name} · 제 {Math.min(hud.loopBudget, hud.totalLoopsCommitted + 1)} / {hud.loopBudget} 트랙
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  screenModeRef.current = 'playing';
                  setScreenMode('playing');
                }}
                className="w-full py-2.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-sm font-bold text-[#090D16] cursor-pointer"
              >
                토벌 계속
              </button>
              {hud.echoClasses.length > 0 && (
                <button
                  type="button"
                  onClick={handleUndoEcho}
                  className="w-full py-2.5 rounded-lg bg-[#162036] hover:bg-[#1E293B] border border-[#B4823E]/45 text-xs font-semibold text-[#FEF3C7] cursor-pointer"
                >
                  이전 트랙 취소하고 다시 녹화
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  startEncounter(hud.encounterIndex, hud.difficulty, false, hud.endlessEncore)
                }
                className="w-full py-2.5 rounded-lg bg-[#162036] hover:bg-[#1E293B] border border-[#B4823E]/45 text-xs font-semibold text-[#E2E8F0] cursor-pointer"
              >
                1번 트랙부터 다시 전투
              </button>
              <button
                type="button"
                onClick={() => {
                  clearHeldInputs();
                  screenModeRef.current = 'title';
                  setScreenMode('title');
                }}
                className="w-full py-2.5 rounded-lg bg-transparent hover:bg-[#162036] border border-[#334155] text-xs font-medium text-[#94A3B8] hover:text-white cursor-pointer"
              >
                악장 타이틀 화면으로 돌아가기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 4. VICTORY / DEFEAT SUMMARY MODAL                                   */}
      {/* =================================================================== */}
      {screenMode === 'gameover' && hud.summary && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={hud.summary.outcome === 'victory' ? '토벌 성공 결산' : '토벌 미완 결산'}
          className="absolute inset-0 bg-black/78 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-xl bg-[#0D1322] border border-[#B4823E]/55 p-6 shadow-2xl">
            <div className="text-center">
              <h2
                className={`text-2xl font-bold ${
                  hud.summary.outcome === 'victory' ? 'text-[#FDE047]' : 'text-[#FDA4AF]'
                }`}
              >
                {hud.summary.outcome === 'victory' ? '성가 개선 · 거상 격파' : '악장 종료 · 토벌 미완'}
              </h2>
              <p className="mt-1 text-xs text-[#D4A359]">
                {hud.summary.encounterName} · {DIFFICULTY_DEFS[hud.summary.difficulty].name}난이도
              </p>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2.5 text-center tabular-nums">
              <div className="rounded-lg bg-[#131C31] border border-[#B4823E]/35 p-3">
                <div className="text-[11px] text-[#94A3B8]">
                  {hud.summary.outcome === 'victory' ? '사용한 시간 트랙' : '보스 남은 생명'}
                </div>
                <div className="mt-1 text-lg font-bold text-[#F8FAFC]">
                  {hud.summary.outcome === 'victory'
                    ? `${hud.summary.loopsUsed}/${hud.summary.loopBudget}트랙`
                    : `${hud.summary.bossHpRemainingPct}%`}
                </div>
              </div>

              <div className="rounded-lg bg-[#131C31] border border-[#B4823E]/35 p-3">
                <div className="text-[11px] text-[#94A3B8]">이중 인장 파갑 / 역명</div>
                <div className="mt-1 text-lg font-bold text-[#38BDF8]">
                  {hud.summary.sealsBroken} / {hud.summary.causalRevives}
                </div>
              </div>

              <div className="rounded-lg bg-[#131C31] border border-[#B4823E]/35 p-3">
                <div className="text-[11px] text-[#94A3B8]">이번 판 교향 점수</div>
                <div className="mt-1 text-base font-bold text-[#FDE68A]">
                  {hud.summary.score}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              {hud.summary.outcome === 'victory' ? (
                <button
                  type="button"
                  data-start="true"
                  onClick={() => {
                    const nextRun = advanceToNextEncounter(runRef.current);
                    startEncounter(
                      nextRun.encounterIndex,
                      nextRun.difficulty,
                      false,
                      nextRun.endlessEncore,
                    );
                  }}
                  className="w-full py-2.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-sm font-bold text-[#090D16] cursor-pointer"
                >
                  {hud.summary.encounterIndex + 1 < ENCOUNTER_DEFS.length
                    ? '다음 악장으로 진군'
                    : `무한 앙코르 도전 +${hud.summary.endlessEncore + 1}`}
                </button>
              ) : (
                <>
                  {hud.echoClasses.length > 0 && (
                    <button
                      type="button"
                      onClick={handleUndoEcho}
                      className="w-full py-2.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-sm font-bold text-[#090D16] cursor-pointer"
                    >
                      마지막 트랙 취소하고 다시 녹화
                    </button>
                  )}
                  <button
                    type="button"
                    data-start="true"
                    onClick={() =>
                      startEncounter(
                        hud.encounterIndex,
                        hud.difficulty,
                        false,
                        hud.endlessEncore,
                      )
                    }
                    className="w-full py-2.5 rounded-lg bg-[#162036] hover:bg-[#1E293B] border border-[#B4823E]/45 text-sm font-bold text-[#F8FAFC] cursor-pointer"
                  >
                    이 악장 다시 토벌
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  clearHeldInputs();
                  screenModeRef.current = 'title';
                  setScreenMode('title');
                }}
                className="w-full py-2 rounded-lg bg-transparent hover:bg-[#162036] border border-[#334155] text-xs font-medium text-[#94A3B8] hover:text-white cursor-pointer"
              >
                악장 타이틀 화면으로 돌아가기
              </button>
            </div>
          </div>
        </div>
      )}

      {showHandbook && (
        <HandbookModal
          onClose={() => setShowHandbook(false)}
          onReplayTutorial={() => startEncounter(0, meta.preferredDifficulty, true)}
        />
      )}
    </div>
  );
}
