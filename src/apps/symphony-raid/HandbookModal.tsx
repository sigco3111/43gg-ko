import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { HERO_CLASS_ORDER, HERO_DEFS } from './content.ts';
import { HeroClassIconSvg } from './icons.tsx';

interface HandbookModalProps {
  onClose: () => void;
  onReplayTutorial: () => void;
}

export const HandbookModal: React.FC<HandbookModalProps> = ({
  onClose,
  onReplayTutorial,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
    return () => {
      if (dialog?.open) dialog.close();
      prevFocus?.focus?.();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label="회향성가 전술 총보"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[min(92vw,780px)] max-h-[86dvh] rounded-xl bg-[#111726] text-[#F8FAFC] border border-[#334155] p-0 overflow-hidden shadow-2xl backdrop:bg-black/75"
    >
      <div className="flex flex-col max-h-[86dvh]">
        <div className="px-5 py-4 border-b border-[#1E293B] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-[#F8FAFC]">
              회향성가 · 시공 레이드 총보
            </h2>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              한 라운드 16초의 회귀가 당신의 이동과 기술을 진짜 잔상으로 녹화하며, 혼자서 탱·딜·힐·마법 사중주를 지휘해 보스를 토벌합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="전술 총보 닫기"
            className="w-8 h-8 rounded-lg bg-[#1E293B] hover:bg-[#334155] border border-[#334155] focus:outline-none focus-visible:border-[#F59E0B] flex items-center justify-center text-[#CBD5E1] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-xs sm:text-sm leading-relaxed">
          {/* Diagram 1: Causal Time-Loop Mechanics */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <article className="rounded-lg bg-[#161F33] border border-[#26334D] p-3.5">
              <svg viewBox="0 0 200 76" className="w-full h-16 mb-2" fill="none" aria-hidden="true">
                <circle cx="52" cy="38" r="20" stroke="#F59E0B" strokeDasharray="4 3" strokeWidth="1.8" />
                <circle cx="148" cy="38" r="20" stroke="#38BDF8" strokeDasharray="4 3" strokeWidth="1.8" />
                <line x1="72" y1="38" x2="128" y2="38" stroke="#FDE047" strokeWidth="2.2" />
                <circle cx="52" cy="38" r="6" fill="#F59E0B" />
                <circle cx="148" cy="38" r="6" fill="#38BDF8" />
                <circle cx="100" cy="38" r="9" fill="#EF4444" stroke="#FDE047" strokeWidth="2" />
              </svg>
              <h3 className="font-bold text-[#FDE68A]">쌍생 공명 파갑</h3>
              <p className="mt-1 text-xs text-[#CBD5E1]">
                1번 트랙이 서쪽 인장을, 2번 트랙이 동쪽 인장을 동시에 0.65초 밟으면 보스의 갑옷이 곧바로 부서져 팀 전체 피해를 2.0배로 받습니다!
              </p>
            </article>

            <article className="rounded-lg bg-[#161F33] border border-[#26334D] p-3.5">
              <svg viewBox="0 0 200 76" className="w-full h-16 mb-2" fill="none" aria-hidden="true">
                <circle cx="100" cy="40" r="27" fill="#78350F" fillOpacity="0.35" stroke="#F59E0B" strokeWidth="2" />
                <circle cx="88" cy="42" r="5.5" fill="#F59E0B" />
                <circle cx="112" cy="42" r="5.5" fill="#38BDF8" />
                <circle cx="100" cy="28" r="5.5" fill="#10B981" />
              </svg>
              <h3 className="font-bold text-[#BAE6FD]">성운 같은 원 분담</h3>
              <p className="mt-1 text-xs text-[#CBD5E1]">
                거대한 호박 운석 원은 혼자 맞으면 큰 피해를 입습니다. 2~3개 시간선의 자신이 제때 원에 들어가면 피해를 나눠 받고 전원의 기술 쿨다운도 줄어듭니다.
              </p>
            </article>

            <article className="rounded-lg bg-[#161F33] border border-[#26334D] p-3.5">
              <svg viewBox="0 0 200 76" className="w-full h-16 mb-2" fill="none" aria-hidden="true">
                <line x1="100" y1="14" x2="100" y2="62" stroke="#F43F5E" strokeWidth="4" strokeLinecap="round" />
                <line x1="34" y1="38" x2="100" y2="38" stroke="#38BDF8" strokeWidth="2.2" />
                <line x1="100" y1="38" x2="168" y2="18" stroke="#FDE047" strokeWidth="2.2" />
                <line x1="100" y1="38" x2="170" y2="38" stroke="#F472B6" strokeWidth="2.2" />
                <line x1="100" y1="38" x2="168" y2="58" stroke="#FDE047" strokeWidth="2.2" />
              </svg>
              <h3 className="font-bold text-[#FDA4AF]">트랙 간 프리즘 문 & 역명 구원</h3>
              <p className="mt-1 text-xs text-[#CBD5E1]">
                [별길잡이]의 프리즘 문은 모든 시간선 동료의 탄도를 셋으로 가르고, [사제]의 회춘진은 과거에 쓰러진 자신까지 곧바로 살릴 수 있습니다!
              </p>
            </article>
          </section>

          {/* Four Specialist Classes */}
          <section>
            <h3 className="text-sm font-bold text-[#F8FAFC] mb-2.5">
              네 교향 성부 전문화 (모두 모으면 등장하며 자동으로 사성부 성가를 합주)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {HERO_CLASS_ORDER.map((cls) => {
                const def = HERO_DEFS[cls];
                return (
                  <div
                    key={cls}
                    className="rounded-lg bg-[#161F33] border border-[#26334D] p-3 flex items-start gap-3"
                  >
                    <div className="w-9 h-9 rounded-lg bg-[#0F172A] border border-[#334155] flex items-center justify-center shrink-0 mt-0.5">
                      <HeroClassIconSvg heroClass={cls} className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm" style={{ color: def.accentSoft }}>
                          {def.name}
                        </span>
                        <span className="text-[11px] text-[#94A3B8]">
                          · {def.instrumentLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#E2E8F0]">
                        <span className="font-semibold text-[#FDE68A]">[{def.skillName}]</span>{' '}
                        {def.skillDesc}
                      </p>
                      <p className="mt-1 text-[11px] text-[#94A3B8]">{def.passiveDesc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Controls Quick Reference */}
          <section className="rounded-lg bg-[#0F172A] border border-[#1E293B] p-3.5 text-xs text-[#CBD5E1] flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-semibold text-[#F8FAFC]">조작 빠른 안내:</span>
              데스크톱 <kbd className="px-1.5 py-0.5 rounded bg-[#1E293B] text-[#F8FAFC]">WASD / 방향키</kbd> 이동 (일반 공격 자동 조준),
              <kbd className="px-1.5 py-0.5 rounded bg-[#1E293B] text-[#F8FAFC]">Space / E / 우클릭</kbd> 직업 기술,
              <kbd className="px-1.5 py-0.5 rounded bg-[#1E293B] text-[#F8FAFC]">R</kbd> 미리 되감아 잔상 겹치기,
              <kbd className="px-1.5 py-0.5 rounded bg-[#1E293B] text-[#F8FAFC]">Z</kbd> 이전 트랙 취소 후 다시 녹화; 모바일은 두 엄지 조이스틱과 기술 키를 사용합니다.
            </div>
            <button
              type="button"
              onClick={onReplayTutorial}
              className="px-3 py-1.5 rounded-md bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
            >
              실전 튜토리얼 다시 보기
            </button>
          </section>
        </div>
      </div>
    </dialog>
  );
};
