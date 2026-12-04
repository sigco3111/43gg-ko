import React, { useState } from 'react';
import { Award, RotateCcw, X } from 'lucide-react';
import { ACHIEVEMENTS, CRUCIBLE_CHAMBERS, ERAS, MODULE_DEFS } from './content.ts';
import { getUnlockedAchievementCount } from './engine.ts';
import { formatDuration, formatNum } from './format.ts';
import { ModuleGlyphSvg } from './icons.tsx';
import type { OrreryMetaState, OrreryRunState } from './types.ts';

interface CodexModalProps {
  run: OrreryRunState;
  meta: OrreryMetaState;
  onHardReset: () => void;
  onClose: () => void;
}

export const CodexModal: React.FC<CodexModalProps> = ({
  run,
  meta,
  onHardReset,
  onClose,
}) => {
  const [confirmWipe, setConfirmWipe] = useState(false);
  const unlockedAchCount = getUnlockedAchievementCount(meta);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="혼천 법칙과 성궁 도감"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
    >
      <div className="w-full max-w-3xl bg-[#0B1222] border border-[#C89B54] rounded-xl shadow-2xl overflow-hidden text-[#F8FAFC] flex flex-col max-h-[88vh]">
        <div className="px-6 py-4 bg-[#070C18] border-b border-[#243452] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#FDE68A]">
              사천감 전적 · 혼천 법칙, 별 화로 도감과 업적 명문
            </h2>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              사천 업적을 하나 달성할 때마다 회차를 넘어 영구히 +12% 전체 별빛 보너스를 줍니다
            </p>
          </div>
          <button
            type="button"
            aria-label="전적 창 닫기"
            onClick={onClose}
            className="p-2 rounded-lg bg-[#131F36] hover:bg-[#1E2F52] border border-[#334155] text-[#F8FAFC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Horological Achievements Grid */}
          <section>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h3 className="text-sm font-bold text-[#F8FAFC] inline-flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#F59E0B]" />
                <span>사천 업적록</span>
              </h3>
              <span className="text-xs font-mono-num font-semibold text-[#FDE68A]">
                새김됨 {unlockedAchCount} / {ACHIEVEMENTS.length} · 전체 별빛 +{unlockedAchCount * 12}%
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = Boolean(meta.achievements[ach.id]);
                return (
                  <div
                    key={ach.id}
                    className={`p-3 rounded-lg border flex items-start justify-between gap-3 ${
                      unlocked
                        ? 'bg-[#121E36] border-[#C89B54]'
                        : 'bg-[#090F1C] border-[#1D2942] opacity-70'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#F8FAFC]">
                        {ach.name}
                      </div>
                      <p className="text-xs text-[#94A3B8] mt-0.5 leading-relaxed">
                        {ach.conditionText}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-mono-num font-semibold shrink-0 ${
                        unlocked ? 'text-[#FDE68A]' : 'text-[#64748B]'
                      }`}
                    >
                      {unlocked ? '달성함 +12%' : '미달성'}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Crucible Three Chambers */}
          <section>
            <h3 className="text-sm font-bold text-[#F8FAFC] mb-2.5">
              받침 에테르 별 화로 · 3상태 반응가마 원리
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {CRUCIBLE_CHAMBERS.map((ch) => (
                <div
                  key={ch.id}
                  className="p-3.5 rounded-lg bg-[#101A2E] border border-[#243452]"
                >
                  <div
                    className="text-xs font-bold"
                    style={{ color: ch.accentHex }}
                  >
                    {ch.name}
                  </div>
                  <p className="text-xs text-[#CBD5E1] leading-relaxed mt-1">
                    {ch.summary}
                  </p>
                  <p className="text-[11px] font-mono-num text-[#94A3B8] mt-1.5">
                    {ch.formulaHint}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Four Unfolding Eras */}
          <section>
            <h3 className="text-sm font-bold text-[#F8FAFC] mb-2.5">
              네 번의 기원 전개 맥락
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ERAS.map((e) => {
                const reached = run.era >= e.era;
                return (
                  <div
                    key={e.era}
                    className={`p-3.5 rounded-lg border ${
                      reached
                        ? 'bg-[#121E36] border-[#C89B54]'
                        : 'bg-[#090F1C] border-[#1D2942] opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#FDE68A]">{e.title}</span>
                      <span className="font-mono-num text-[#94A3B8]">
                        {e.unlockLuminance === 0
                          ? '처음부터 열림'
                          : `${formatNum(e.unlockLuminance)} 별빛`}
                      </span>
                    </div>
                    <p className="text-xs text-[#CBD5E1] mt-1">{e.summary}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Module Catalog */}
          <section>
            <h3 className="text-sm font-bold text-[#F8FAFC] mb-2.5">
              황도 십이궁 비석 장치 도감
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MODULE_DEFS.map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-lg bg-[#101A2E] border border-[#243452] flex items-start gap-3"
                >
                  <ModuleGlyphSvg typeId={m.id} className="w-6 h-6 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#F8FAFC]">
                      {m.name} · 제 {m.unlockEra} 기 해금
                    </div>
                    <p className="text-xs text-[#CBD5E1] mt-0.5 leading-relaxed">
                      {m.roleSummary}
                    </p>
                    <p className="text-[11px] text-[#FDE68A] mt-1">
                      협동:{m.synergyHint}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Lifetime Records & Reset */}
          <section className="pt-4 border-t border-[#243452] flex flex-wrap items-center justify-between gap-4 text-xs text-[#94A3B8]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-num">
              <span>이번 판 시간 {formatDuration(run.runSeconds)}</span>
              <span aria-hidden="true">·</span>
              <span>자오 충돌 {formatNum(run.totalMeridianStrikes)} 회</span>
              <span aria-hidden="true">·</span>
              <span>합삭 연주 {formatNum(run.totalSyzygies)} 회</span>
              <span aria-hidden="true">·</span>
              <span>지능 실행 {formatNum(run.automator.totalActionsExecuted)} 회</span>
              <span aria-hidden="true">·</span>
              <span>최고 연주 {meta.bestSyzygyEver} 요</span>
              {meta.fastestPrimeSec !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>가장 빠른 귀일 {formatDuration(meta.fastestPrimeSec)}</span>
                </>
              )}
            </div>

            {!confirmWipe ? (
              <button
                type="button"
                onClick={() => setConfirmWipe(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#131F36] hover:bg-[#3B1219] border border-[#334155] text-xs font-medium text-[#CBD5E1] hover:text-[#FCA5A5] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>모든 저장 지우기</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmWipe(false);
                    onHardReset();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#DC2626] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  영구 초기화 확인
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmWipe(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#131F36] border border-[#334155] text-xs text-[#CBD5E1] cursor-pointer whitespace-nowrap"
                >
                  취소
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
