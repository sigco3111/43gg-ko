import React from 'react';
import { ArrowLeftRight, Hammer, Lock, RefreshCw, Sparkles, X } from 'lucide-react';
import { RoomBadgeSvg, SymbolArtSvg } from './icons.tsx';

interface TutorialModalProps {
  onClose: () => void;
  onStartGuidedPractice?: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({
  onClose,
  onStartGuidedPractice,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="길성 임대왕 초보 가이드"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/50"
    >
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col bg-[#FAF8F4] border border-[#D6D0C4] rounded-xl overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E4DFD5] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-[#1C1917]">
              초보 가이드 · 30초 만에 《길성 임대왕》 이해하기
            </h2>
            <p className="text-xs text-[#57534E] mt-0.5">
              이것은 운에만 맡기는 룰렛이 아닙니다. "인접 연계 + 능동 교환 통제 + 3장 합성 승급"을 익히면 금메달 임대왕이 됩니다.
            </p>
          </div>
          <button
            type="button"
            aria-label="초보 가이드 닫기"
            onClick={onClose}
            className="p-2 rounded-lg bg-[#F2EFE9] hover:bg-[#E7E2D8] text-[#1C1917] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-[#1C1917]">
          {/* Step 1: Core Loop */}
          <section className="p-4 rounded-xl bg-white border border-[#E4DFD5] space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#C2410C]">
                1단계: 제한 라운드 안에 이번 기 월세 모으기
              </h3>
              <span className="font-mono-num text-[11px] text-[#78716C]">
                클리어 조건: 12기 건물 청구서 전부 납부
              </span>
            </div>
            <p className="text-[#57534E] leading-relaxed">
              왼쪽 위에 표시되는<strong>현재 골드 / 이번 기 월세 목표</strong>그리고<strong>납부까지 남은 라운드</strong>. 장부를 한 번 돌릴 때마다 1라운드를 쓰며, 라운드가 끝나기 전에 목표 골드를 모으면 월세를 내고 강력한 【가보 도장】을 무료로 1개 골라 다음 기로 넘어갑니다. 처음에는 타이틀 화면에서<strong>「난이도 0 · 편하게 즐기기」</strong>(월세 18% 감면, 매 기 능동 조도령 추가 증정)를 고르세요.
            </p>
          </section>

          {/* Step 2: Two-Stage Turn & Adjacency Synergies */}
          <section className="p-4 rounded-xl bg-white border border-[#E4DFD5] space-y-3">
            <h3 className="text-sm font-bold text-[#1C1917]">
              2단계: 라운드마다 두 동작 — 먼저 장부를 돌리고, 다음 세입자 3택 1
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-[#FAF8F4] border border-[#E4DFD5] space-y-1.5">
                <div className="font-bold text-[#1C1917]">1단계: 장부를 돌려 연계 자동 계산</div>
                <p className="text-[#57534E] leading-relaxed">
                  주황 버튼 【장부 돌려 월세 걷기】 (단축키 <kbd className="px-1 bg-white border border-[#D6D0C4] rounded">Space</kbd>)를 누르면 덱의 세입자가 무작위로 4×5 방에 들어갑니다. 호흡이 맞는 심볼이<strong>상하좌우와 대각선 인접 8칸</strong>에 놓이면 높은 배율의 연계 수익이 터집니다!
                </p>
                <div className="flex items-center gap-2 pt-1 text-[11px] text-[#15803D] font-semibold">
                  <SymbolArtSvg defId="worker_tenant" stars={1} className="w-6 h-6" />
                  <span>+</span>
                  <SymbolArtSvg defId="milk_tea" stars={1} className="w-6 h-6" />
                  <span>예: 직장인이 옆의 아이스 밀크티를 마시면 즉시 큰 야근 수당이 터집니다!</span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-[#FAF8F4] border border-[#E4DFD5] space-y-1.5">
                <div className="font-bold text-[#1C1917]">2단계: 후보 3택 1 (욕심내지 마세요!)</div>
                <p className="text-[#57534E] leading-relaxed">
                  돌려서 정산하면 아래에 새 심볼 3장이 나와 1장을 덱에 영입할 수 있습니다.<strong>팁:</strong>보드는 모두 20칸뿐이니 잡카드를 다 가져가지 마세요! 지금 계열과 맞는 좋은 카드가 없으면 과감히<strong>【영입 건너뛰고 +2 보조금】</strong>을 눌러 덱을 간결하게 유지하세요.
                </p>
              </div>
            </div>
          </section>

          {/* Step 3: Active Board Control */}
          <section className="p-4 rounded-xl bg-white border border-[#E4DFD5] space-y-3">
            <h3 className="text-sm font-bold text-[#1C1917]">
              3단계: 「능동 조도령」과 「칸 인테리어」로 판을 통제하기
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-lg bg-[#FAF8F4] border border-[#E4DFD5] flex items-start gap-2.5">
                <ArrowLeftRight className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">인접 교환 [S] (돌린 뒤 사용 가능)</div>
                  <p className="text-[#57534E] mt-0.5 leading-relaxed">
                    돌려 보니 "직장인"과 "밀크티"가 딱 한 칸 떨어져 발동하지 않았나요? 【인접 교환】으로 붙이세요.<strong>시스템이 그 자리에서 차액을 다시 정산해 골드를 보충해 줍니다!</strong>
                  </p>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-[#FAF8F4] border border-[#E4DFD5] flex items-start gap-2.5">
                <RefreshCw className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">단일 열 재굴림 [R] &amp; 칸 잠금 [L]</div>
                  <p className="text-[#57534E] mt-0.5 leading-relaxed">
                    한 열이 전부 빈 칸이면 【단일 열 재굴림】으로 그 열을 다시 뽑고, 핵심 고수익 세입자가 좋은 자리에 떨어지면 【칸 잠금】으로 다음 라운드까지 유지하세요.
                  </p>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-[#FAF8F4] border border-[#E4DFD5] flex items-start gap-2.5">
                <Hammer className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">칸 인테리어 [B] (바닥 영구 개조)</div>
                  <p className="text-[#57534E] mt-0.5 leading-relaxed">
                    인테리어권이나 골드로 일반 칸을
                    <span className="inline-flex items-center gap-0.5 mx-1 font-semibold text-[#B45309]">
                      <RoomBadgeSvg room="gold_shop" className="w-3 h-3" />
                      명당 가게(수익×2)
                    </span>
                    또는 햇살 온실로 바꾸세요. 이번 판 내내 영구 적용됩니다!
                  </p>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-[#FAF8F4] border border-[#E4DFD5] flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">3장 합성 승급 (3장 합쳐 2★ 고급)</div>
                  <p className="text-[#57534E] mt-0.5 leading-relaxed">
                    같은 이름의 1★ 심볼 3장을 모으면 한 번에 1장의 <strong>2★ 고급 카드</strong>로 합성됩니다. 수익이 두 배가 되고 귀한 방 자리도 2개 비워집니다!
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Quick Lock Tip */}
          <div className="px-4 py-2.5 rounded-lg bg-[#F2EFE9] text-[#57534E] flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#1C1917] shrink-0" />
              <span>데스크톱은 마우스 오버와 전체 키보드 단축키 (Space / 1-3 / S / R / L / B / H)를 지원하며, 휴대폰과 태블릿은 칸을 직접 눌러 연계 상세를 보고 자리를 바꿀 수 있습니다.</span>
            </span>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-3.5 bg-white border-t border-[#E4DFD5] flex flex-wrap items-center justify-between gap-3 shrink-0">
          {onStartGuidedPractice ? (
            <button
              type="button"
              data-testid="replay-landlord-guide-btn"
              onClick={onStartGuidedPractice}
              className="px-4 py-2.5 rounded-lg bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              4단계 실전 안내 시작
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            data-testid="close-tutorial-btn"
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            알겠어요, 월세 벌러 갑니다!
          </button>
        </div>
      </div>
    </div>
  );
};
