import React from 'react';
import { Compass, Play, X } from 'lucide-react';

interface TutorialModalProps {
  isTitleScreen: boolean;
  onClose: () => void;
  onStartFromTutorial?: () => void;
  onReplayInteractiveGuide?: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({
  isTitleScreen,
  onClose,
  onStartFromTutorial,
  onReplayInteractiveGuide,
}) => {
  const handlePrimaryConfirm = () => {
    if (isTitleScreen && onStartFromTutorial) {
      onStartFromTutorial();
    } else {
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="천추혼의 초보 가이드"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
    >
      <div className="w-full max-w-3xl bg-[#0B1222] border border-[#C89B54] rounded-xl shadow-2xl overflow-hidden text-[#F8FAFC] flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#070C18] border-b border-[#243452] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#FDE68A]">
              천추혼의 · 3차원 천문대와 지능 입문 안내
            </h2>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              드래그/두 손가락 터치로 3D 천구의를 돌리고 네 관측 시점을 전환하며, 톱니비·별 화로·프로그래밍 가능한 태엽 지능으로 지수 성장 엔진을 구축하세요
            </p>
          </div>
          <button
            type="button"
            aria-label="초보 가이드 닫기"
            onClick={onClose}
            className="p-2 rounded-lg bg-[#131F36] hover:bg-[#1E2F52] border border-[#334155] text-[#F8FAFC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {/* Step 1: 3D Gyroscopic Meridian & Gear Modes */}
          <section className="p-4 rounded-xl bg-[#101A2E] border border-[#243452] grid grid-cols-1 sm:grid-cols-[116px_minmax(0,1fr)] gap-4 items-center">
            <div className="w-24 h-24 mx-auto rounded-lg bg-[#070B14] border border-[#C89B54] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 100 100" className="w-20 h-20" aria-hidden="true">
                <ellipse cx="50" cy="52" rx="40" ry="18" transform="rotate(-22 50 52)" fill="none" stroke="#38BDF8" strokeOpacity="0.6" strokeWidth="1.5" />
                <ellipse cx="50" cy="52" rx="30" ry="14" transform="rotate(24 50 52)" fill="none" stroke="#F59E0B" strokeOpacity="0.8" strokeWidth="1.5" />
                <line x1="50" y1="6" x2="50" y2="52" stroke="#FDE047" strokeWidth="2.4" />
                <polygon points="50,4 45,12 55,12" fill="#FDE047" />
                <circle cx="50" cy="18" r="4.6" fill="#14B8A6" stroke="#F8FAFC" strokeWidth="1.3" />
                <circle cx="50" cy="31" r="4.2" fill="#F59E0B" stroke="#F8FAFC" strokeWidth="1.3" />
                <circle cx="50" cy="52" r="7.5" fill="#F59E0B" stroke="#FEF9C3" strokeWidth="1.6" />
                <text x="50" y="90" textAnchor="middle" fill="#FDE047" fontSize="10" fontWeight="700">
                  오요 연주 ×45+
                </text>
              </svg>
            </div>
            <div className="space-y-1.5">
              <div className="text-sm font-bold text-[#F8FAFC]">
                1단계: 3차원 자이로 공면 연주 · 3상태 톱니비 미세 조정
              </div>
              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                다섯 별궤도가 3D 공간에서 각자 경사 세차 운동을 하며, 별이 정북 12시 방향의<span className="font-semibold text-[#FDE047]">「황금 자오 레이저 문」</span>에 다가갈 때마다 자동으로 공면이 보정되어<strong>별빛</strong>과<strong>별빛 통량</strong>이(가) 생산됩니다. 여러 별이 동시에 문을 지나가면 팩토리얼급<strong>【합삭 연주】</strong>가 터집니다!
              </p>
              <div className="text-xs text-[#38BDF8]">
                고급 메커니즘: 별궤도마다 따로<strong>「중추 (고산출 통량) / 위상 고정 (자기 흡착 연주) / 성궁 순회 (속도 성궁 순회)」</strong>세 가지 기계 톱니비로 전환할 수 있습니다!
              </div>
            </div>
          </section>

          {/* Step 2: Alchemical Crucible & Supernova Collapse */}
          <section className="p-4 rounded-xl bg-[#101A2E] border border-[#243452] grid grid-cols-1 sm:grid-cols-[116px_minmax(0,1fr)] gap-4 items-center">
            <div className="w-24 h-24 mx-auto rounded-lg bg-[#070B14] border border-[#C89B54] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 100 100" className="w-20 h-20" aria-hidden="true">
                <polygon points="50,14 68,46 50,78 32,46" fill="#EA580C" stroke="#FDE047" strokeWidth="2" />
                <circle cx="24" cy="64" r="8" fill="#10B981" fillOpacity="0.85" />
                <circle cx="76" cy="64" r="8" fill="#06B6D4" fillOpacity="0.85" />
                <line x1="24" y1="64" x2="50" y2="36" stroke="#6EE7B7" strokeWidth="2" />
                <line x1="76" y1="64" x2="50" y2="36" stroke="#67E8F9" strokeWidth="2" />
                <text x="50" y="92" textAnchor="middle" fill="#67E8F9" fontSize="9.5" fontWeight="700">
                  에테르 3상태 별 화로
                </text>
              </svg>
            </div>
            <div className="space-y-1.5">
              <div className="text-sm font-bold text-[#F8FAFC]">
                2단계: 받침 에테르 별 화로 · 초신성 붕괴 펄스 [E]
              </div>
              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                천구 받침에는 연금 반응가마 세 개가 떠 있습니다: <strong>별빛 통량</strong>을(를) 주입하면 다음으로 승급합니다: <strong>【요화 융합】</strong>(지수 별빛 배율 구역),<strong>【시간 틈 곡률】</strong>(전체 가속 + 태엽 충전) 그리고<strong>【공진 결정화】</strong>(연주 증폭 + 에테르 자가 합성).
              </p>
              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                언제든 누르면 <kbd className="px-1.5 py-0.5 rounded bg-[#1B2A47] border border-[#C89B54] font-mono-num text-[11px] text-[#FDE68A]">E</kbd>(또는 하단 바의 【초신성 펄스】 클릭) 능동 기술이 발동해 순식간에 모든 별을 자오문 앞으로 모아 대만관 연주를 터뜨리고 8초 ×2.0 별빛 과부하를 줍니다!
              </p>
            </div>
          </section>

          {/* Step 3: Programmable Clockwork Logic Automator */}
          <section className="p-4 rounded-xl bg-[#101A2E] border border-[#243452] grid grid-cols-1 sm:grid-cols-[116px_minmax(0,1fr)] gap-4 items-center">
            <div className="w-24 h-24 mx-auto rounded-lg bg-[#070B14] border border-[#C89B54] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 100 100" className="w-20 h-20" aria-hidden="true">
                <rect x="16" y="20" width="68" height="16" rx="3" fill="#1E293B" stroke="#F59E0B" strokeWidth="1.6" />
                <rect x="16" y="42" width="68" height="16" rx="3" fill="#1E293B" stroke="#14B8A6" strokeWidth="1.6" />
                <rect x="16" y="64" width="68" height="16" rx="3" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.6" />
                <circle cx="26" cy="28" r="3.5" fill="#FDE047" />
                <circle cx="26" cy="50" r="3.5" fill="#2DD4BF" />
                <circle cx="26" cy="72" r="3.5" fill="#38BDF8" />
                <text x="54" y="31" textAnchor="middle" fill="#FDE68A" fontSize="8.5" fontWeight="700">IF 돌파 → 저격</text>
                <text x="54" y="53" textAnchor="middle" fill="#99F6E4" fontSize="8.5" fontWeight="700">IF 축적≥75%→4×</text>
                <text x="54" y="75" textAnchor="middle" fill="#BAE6FD" fontSize="8.5" fontWeight="700">IF ROI → 승급</text>
              </svg>
            </div>
            <div className="space-y-1.5">
              <div className="text-sm font-bold text-[#F8FAFC]">
                3단계: 프로그래밍 가능한 【태엽 지능】 · 리듬을 직접 정하는 방치형 두뇌
              </div>
              <p className="text-xs text-[#CBD5E1] leading-relaxed">
                아래의<strong>【태엽 지능】</strong>을 열면 4가지 유파 프리셋 (완전 자동 재주조 한가 위탁, 돌파 저격 정산 유파 포함)을 원터치로 적용할 수 있고, 최대 6개 궤도를 우선순위와 함께 직접 짜 넣을 수도 있습니다 <span className="font-mono-num text-[#FDE68A]">만약(IF) → 그러면(THEN)</span> 차분기 논리, 모바일 터치와 데스크톱 키보드·마우스 모두 편하게 즐길 수 있습니다.
              </p>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#070C18] border-t border-[#243452] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-[#94A3B8]">
            팁: <kbd className="px-1.5 py-0.5 rounded bg-[#131F36] border border-[#334155] font-mono-num text-[11px] text-[#F8FAFC]">Tab</kbd> 또는 「접기」를 눌러 아래 콘솔을 숨기면 전체 화면으로 3D 혼천의 가동을 감상할 수 있습니다
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {onReplayInteractiveGuide && (
              <button
                type="button"
                data-testid="replay-orrery-guide-btn"
                onClick={onReplayInteractiveGuide}
                className="px-3.5 py-2 rounded-lg bg-[#131F36] hover:bg-[#1E2F52] border border-[#C89B54]/70 text-[#FDE68A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>5단계 실전 튜토리얼 다시 보기</span>
              </button>
            )}
            <button
              type="button"
              data-testid="close-tutorial-btn"
              onClick={handlePrimaryConfirm}
              className="px-5 py-2 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#090D16] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isTitleScreen ? '알겠어요, 3차원 혼의를 시동합니다!' : '알겠어요, 계속 조정합니다'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
