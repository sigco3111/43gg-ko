import { useState } from 'react';
import { BookOpen, Bot, GraduationCap, Play, RotateCcw, SlidersHorizontal, Trophy, Users } from 'lucide-react';
import { BOT_LEVEL_LABELS, BOT_LEVEL_ORDER, type BotLevel } from './engine.ts';
import type { MerLocalMatch, MerMetaSave } from './types.ts';
import { Button, SoundControl } from './ui.tsx';
import { cn } from './utils.ts';

const DIFFICULTY_HINTS: Record<BotLevel, string> = {
  EASY: '컴퓨터는 카드를 많이 뽑고 노선을 덜 빼앗으며 갈 만한 길을 자주 남겨, 처음 하기에 알맞습니다',
  MEDIUM: '컴퓨터가 자기 승차권대로 노선을 놓고, 당신이 지나갈 법한 요충지를 먼저 점령하기도 합니다',
  ADVANCED: '컴퓨터는 장거리 승차권을 계산하고, 복선을 빼앗고, 터널과 역으로 길을 막으니 숙련자에게 알맞습니다',
};

export function SetupScreen({
  meta,
  savedMatch,
  onStartNew,
  onResume,
  onOpenRules,
  onStartGuided,
}: {
  meta: MerMetaSave;
  savedMatch: MerLocalMatch | null;
  onStartNew: (config: { playerName: string; botLevels: BotLevel[]; defaultDifficulty: BotLevel }) => void;
  onResume: () => void;
  onOpenRules: () => void;
  /** Starts a match with the step-by-step guide switched on. */
  onStartGuided: (config: { playerName: string; botLevels: BotLevel[]; defaultDifficulty: BotLevel }) => void;
}) {
  const firstGame = !meta.tutorialCompleted && meta.gamesPlayed === 0;
  const [playerName, setPlayerName] = useState(meta.preferredName || '나그네');
  // A first game starts against a single opponent: fewer rivals, fewer blocked routes.
  const [botCount, setBotCount] = useState(firstGame ? 1 : meta.preferredBotCount);
  const [difficulty, setDifficulty] = useState<BotLevel>(meta.preferredDifficulty);
  const [customBots, setCustomBots] = useState(false);
  const [botLevels, setBotLevels] = useState<BotLevel[]>(() =>
    Array.from({ length: 4 }, () => meta.preferredDifficulty),
  );

  const handleGlobalDifficulty = (level: BotLevel) => {
    setDifficulty(level);
    if (!customBots) {
      setBotLevels(Array.from({ length: 4 }, () => level));
    }
  };

  const effectiveLevels: BotLevel[] = Array.from({ length: botCount }, (_, idx) =>
    customBots ? botLevels[idx] ?? difficulty : difficulty,
  );

  return (
    <div className="h-full w-full overflow-y-auto px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="mer-display text-3xl text-(--mer-paper-50) sm:text-4xl">경위철도</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-(--mer-paper-300)">
              유럽 지도에서 같은 색 객차 카드를 모으고 철도를 놓아, 손에 든 승차권의 두 도시를 이으세요. 1~4명의 컴퓨터 상대와 누구의 노선망이 더 값진지 겨룹니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                onStartGuided({
                  playerName: playerName.trim() || '나그네',
                  botLevels: Array.from({ length: botCount }, (_, idx) => (customBots ? botLevels[idx] ?? difficulty : difficulty)),
                  defaultDifficulty: difficulty,
                })
              }
            >
              <GraduationCap className="size-4" /> 안내와 함께 한 판 시작
            </Button>
            <Button variant="secondary" size="sm" onClick={onOpenRules}>
              <BookOpen className="size-4" /> 그림 설명서
            </Button>
            <SoundControl />
          </div>
        </div>

        {savedMatch && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-(--mer-brass-400)/35 bg-gradient-to-r from-(--mer-brass-400)/[0.12] to-transparent p-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-(--mer-brass-200)">끝내지 않은 싱글 대국이 감지되었습니다</p>
              <p className="mt-0.5 text-xs text-(--mer-paper-300)">
                제 {savedMatch.state.turnNumber} 라운드 · {savedMatch.state.players.length} 명의 플레이어 · 지난 진행을 바로 이어갈 수 있습니다
              </p>
            </div>
            <Button onClick={onResume}>
              <RotateCcw className="size-4" /> 지난 판 이어하기
            </Button>
          </div>
        )}

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="mer-panel rounded-2xl p-5 sm:p-6">
            <h2 className="mer-display text-lg text-(--mer-paper-50)">시작 설정</h2>

            <div className="mt-5 space-y-5">
              <div>
                <label htmlFor="mer-player-name" className="block text-xs font-semibold text-(--mer-paper-200)">
                  당신의 열차장 호칭
                </label>
                <input
                  id="mer-player-name"
                  type="text"
                  maxLength={16}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="나그네"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm text-(--mer-paper-50) placeholder:text-(--mer-paper-500) focus:border-(--mer-brass-400) focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-(--mer-paper-200)">
                    <Users className="size-3.5 text-(--mer-brass-300)" /> 컴퓨터 상대 수
                  </span>
                  <span className="text-[11px] text-(--mer-paper-400)">총 {botCount + 1} 명의 플레이어</span>
                </div>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setBotCount(count)}
                      aria-pressed={botCount === count}
                      className={cn(
                        'rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer',
                        botCount === count
                          ? 'border-(--mer-brass-300)/70 bg-(--mer-brass-400)/15 text-(--mer-brass-100)'
                          : 'border-white/10 bg-white/[0.03] text-(--mer-paper-300) hover:border-white/25',
                      )}
                    >
                      {count} 명의 컴퓨터
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-[11px] text-(--mer-paper-400)">
                  {firstGame && botCount === 1
                    ? '첫 판은 컴퓨터 1명과 연습하고, 익숙해지면 인원을 더하세요.'
                    : botCount <= 2
                      ? '2~3인 판: 복선 중 하나가 점령되면 다른 하나는 쓸 수 없습니다.'
                      : '4~5인 판: 복선 두 줄을 서로 다른 플레이어가 하나씩 점령할 수 있습니다.'}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-(--mer-paper-200)">
                    <Bot className="size-3.5 text-(--mer-brass-300)" /> 상대 난이도
                  </span>
                  <button
                    type="button"
                    onClick={() => setCustomBots((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] text-(--mer-brass-300) hover:text-(--mer-brass-200) cursor-pointer"
                  >
                    <SlidersHorizontal className="size-3" />
                    {customBots ? '통일 난이도로 변경' : '컴퓨터마다 따로 설정'}
                  </button>
                </div>

                {!customBots ? (
                  <>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {BOT_LEVEL_ORDER.map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => handleGlobalDifficulty(level)}
                          aria-pressed={difficulty === level}
                          className={cn(
                            'rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer',
                            difficulty === level
                              ? 'border-(--mer-brass-300)/70 bg-(--mer-brass-400)/15 text-(--mer-brass-100)'
                              : 'border-white/10 bg-white/[0.03] text-(--mer-paper-300) hover:border-white/25',
                          )}
                        >
                          {BOT_LEVEL_LABELS[level]}
                        </button>
                      ))}
                    </div>
                    <p className="mt-1.5 text-[11px] text-(--mer-paper-400)">{DIFFICULTY_HINTS[difficulty]}</p>
                  </>
                ) : (
                  <div className="mt-2 space-y-2">
                    {Array.from({ length: botCount }, (_, idx) => {
                      const current = botLevels[idx] ?? difficulty;
                      return (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.025] px-3 py-2"
                        >
                          <span className="text-xs font-medium text-(--mer-paper-200)">컴퓨터 {idx + 1}</span>
                          <div className="flex gap-1.5">
                            {BOT_LEVEL_ORDER.map((level) => (
                              <button
                                key={level}
                                type="button"
                                onClick={() =>
                                  setBotLevels((prev) => prev.map((item, i) => (i === idx ? level : item)))
                                }
                                aria-pressed={current === level}
                                className={cn(
                                  'rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer',
                                  current === level
                                    ? 'border-(--mer-brass-300)/70 bg-(--mer-brass-400)/20 text-(--mer-brass-100)'
                                    : 'border-white/10 bg-white/[0.02] text-(--mer-paper-400) hover:text-(--mer-paper-200)',
                                )}
                              >
                                {BOT_LEVEL_LABELS[level]}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pt-1">
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() =>
                    onStartNew({
                      playerName: playerName.trim() || '나그네',
                      botLevels: effectiveLevels,
                      defaultDifficulty: difficulty,
                    })
                  }
                >
                  <Play className="size-4" /> 싱글 대국 시작
                </Button>
              </div>
            </div>
          </section>

          <aside className="space-y-4">
            <section className="mer-panel rounded-2xl p-5">
              <h2 className="flex items-center gap-2 mer-display text-base text-(--mer-paper-50)">
                <Trophy className="size-4 text-(--mer-brass-300)" /> 내 전적
              </h2>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-white/[0.07] bg-black/20 p-2.5">
                  <p className="text-[11px] text-(--mer-paper-400)">완주</p>
                  <p className="mt-1 mer-display text-xl text-(--mer-paper-50) tabular-nums">{meta.gamesPlayed}</p>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-black/20 p-2.5">
                  <p className="text-[11px] text-(--mer-paper-400)">승수</p>
                  <p className="mt-1 mer-display text-xl text-emerald-300 tabular-nums">{meta.victories}</p>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-black/20 p-2.5">
                  <p className="text-[11px] text-(--mer-paper-400)">최고 점수</p>
                  <p className="mt-1 mer-display text-xl text-(--mer-brass-200) tabular-nums">{meta.bestScore}</p>
                </div>
              </div>
            </section>

            <section className="mer-panel rounded-2xl p-5">
              <h2 className="mer-display text-base text-(--mer-paper-50)">세 가지 특별한 노선</h2>
              <dl className="mt-3 space-y-2.5 text-xs leading-5 text-(--mer-paper-300)">
                <div>
                  <dt className="font-semibold text-(--mer-paper-100)">터널 (점선 테두리)</dt>
                  <dd>카드를 낸 뒤 3장을 더 뒤집어, 같은 색이나 와일드 카드가 나오면 한 장마다 1장씩 더 냅니다.</dd>
                </div>
                <div>
                  <dt className="font-semibold text-(--mer-paper-100)">여객선 (별 표시)</dt>
                  <dd>별 칸마다 와일드 카드 1장을 내야 합니다.</dd>
                </div>
                <div>
                  <dt className="font-semibold text-(--mer-paper-100)">역</dt>
                  <dd>사람마다 3개. 종국에 상대가 이 도시까지 이은 노선 하나를 빌려 승차권을 완성할 수 있고, 쓰지 않은 역은 하나당 +4점입니다.</dd>
                </div>
              </dl>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
