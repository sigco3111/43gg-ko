import React from 'react';
import { Compass, Play, X } from 'lucide-react';

interface TutorialModalProps {
  onClose: () => void;
  onStartGuidedPractice: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({
  onClose,
  onStartGuidedPractice,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="xuanji-tutorial-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 pointer-events-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] flex flex-col bg-[#161310] border border-[#D97706] rounded-lg text-[#F7F3E8] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#1F1A15] border-b border-[#44382C] flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2
              id="xuanji-tutorial-title"
              className="text-lg sm:text-xl font-bold tracking-tight text-[#FEF3C7]"
            >
              선기파진 · 3분 입문 요령
            </h2>
            <p className="text-xs text-[#A8A29E] mt-0.5">
              전체 공개 무작위 없는 전략: 붉은 선 탄도를 확인하고, 청동 나침반을 돌리고, 지형으로 밀어내 사량발천근
            </p>
          </div>
          <button
            type="button"
            aria-label="초보 가이드 닫기"
            onClick={onClose}
            className="p-2 rounded bg-[#292118] hover:bg-[#382D20] border border-[#6B563E] text-[#E7E0D0] cursor-pointer focus:outline-none focus-visible:border-[#F59E0B]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {/* Card 1: Protect Citadels & Read Telegraphs */}
          <section className="p-4 rounded bg-[#1C1814] border border-[#44382C] grid grid-cols-1 sm:grid-cols-[108px_minmax(0,1fr)] gap-4 items-center">
            <div className="w-24 h-24 mx-auto rounded bg-[#120F0D] border border-[#5C4D3C] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 96 96" className="w-20 h-20" aria-hidden="true">
                <polygon
                  points="48,14 70,26 48,38 26,26"
                  fill="#2A1215"
                  stroke="#EF4444"
                  strokeWidth="2"
                />
                <circle cx="48" cy="24" r="4" fill="#FCA5A5" />
                <line
                  x1="48"
                  y1="32"
                  x2="48"
                  y2="64"
                  stroke="#EF4444"
                  strokeWidth="3"
                  strokeDasharray="5 3"
                />
                <polygon points="48,68 42,58 54,58" fill="#EF4444" />
                <polygon
                  points="48,62 72,74 48,86 24,74"
                  fill="#2E2113"
                  stroke="#F59E0B"
                  strokeWidth="2"
                />
                <rect x="42" y="66" width="12" height="10" fill="#FBBF24" />
              </svg>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-[#FEF3C7]">
                1단계 · 황수의 붉은 선을 읽고 「구주 영맥탑」 지키기
              </h3>
              <p className="text-xs text-[#D6D0C4] leading-relaxed">
                적 황수는 매 턴 미리 드러냅니다.<strong className="text-[#FCA5A5]"> 붉은 탄도선과 오른쪽 위 공격 순서 (1, 2, 3)</strong>를 지키세요. 금색<strong>「구주 영맥탑」</strong>이 공격받지 않고 <strong>4턴</strong>을 버티면 대승입니다! 아군 신기는 쓰러져도 다음 턴에 자동으로 수리되어 전장에 돌아옵니다.
              </p>
            </div>
          </section>

          {/* Card 2: Rotate the 3x3 Bronze Luopan Ring */}
          <section className="p-4 rounded bg-[#1C1814] border border-[#44382C] grid grid-cols-1 sm:grid-cols-[108px_minmax(0,1fr)] gap-4 items-center">
            <div className="w-24 h-24 mx-auto rounded bg-[#120F0D] border border-[#5C4D3C] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 96 96" className="w-20 h-20" aria-hidden="true">
                <ellipse
                  cx="48"
                  cy="50"
                  rx="34"
                  ry="20"
                  fill="#231C14"
                  stroke="#F59E0B"
                  strokeWidth="2.2"
                />
                <path
                  d="M24 34 A 30 18 0 0 1 72 34"
                  fill="none"
                  stroke="#FDE047"
                  strokeWidth="2.5"
                />
                <polygon points="75,36 67,30 71,40" fill="#FDE047" />
                <circle cx="48" cy="50" r="6" fill="#10B981" />
                <text
                  x="48"
                  y="86"
                  textAnchor="middle"
                  fill="#FBBF24"
                  fontSize="10"
                  fontWeight="700"
                >
                  90° 이성 방향 전환
                </text>
              </svg>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-[#FDE68A]">
                2단계 · 중앙 3×3 「청동 선기환」을 돌려 차도살인
              </h3>
              <p className="text-xs text-[#D6D0C4] leading-relaxed">
                판 한가운데 금색 눈금이 새겨진 3×3 구역은<strong>「청동 선기환」</strong>입니다. 아래의<strong>[시계 회전]</strong>또는<strong>[반시계 회전]</strong>을 누르면 환 위의 모든 적과 아군이 나침반과 함께 90° 돌고,<strong>황수가 이미 정한 공격 방향도 함께 90° 꺾입니다</strong>공성 위기를 순식간에 풀 수 있고, 황수가 같은 편에게 포격하게 만들 수도 있습니다!
              </p>
            </div>
          </section>

          {/* Card 3: Displacement, Terrain Kills & Dual-Device Controls */}
          <section className="p-4 rounded bg-[#1C1814] border border-[#44382C] grid grid-cols-1 sm:grid-cols-[108px_minmax(0,1fr)] gap-4 items-center">
            <div className="w-24 h-24 mx-auto rounded bg-[#120F0D] border border-[#5C4D3C] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 96 96" className="w-20 h-20" aria-hidden="true">
                <rect
                  x="14"
                  y="36"
                  width="22"
                  height="22"
                  rx="3"
                  fill="#065F46"
                  stroke="#34D399"
                  strokeWidth="2"
                />
                <line
                  x1="38"
                  y1="47"
                  x2="58"
                  y2="47"
                  stroke="#34D399"
                  strokeWidth="3"
                />
                <polygon points="62,47 54,41 54,53" fill="#34D399" />
                <rect
                  x="64"
                  y="36"
                  width="20"
                  height="22"
                  rx="3"
                  fill="#0C4A6E"
                  stroke="#38BDF8"
                  strokeWidth="2"
                />
                <text
                  x="48"
                  y="84"
                  textAnchor="middle"
                  fill="#67E8F9"
                  fontSize="10"
                  fontWeight="700"
                >
                  충돌 · 물 빠짐 · 심연 추락
                </text>
              </svg>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-[#34D399]">
                3단계 · 지형 즉사, 나침 비책과 키보드·마우스/터치 조작
              </h3>
              <p className="text-xs text-[#D6D0C4] leading-relaxed">
                중망치 밀치기, 곡사 진동탄, 건곤 위치 교환을 잘 써 보세요. 황수를 산이나 다른 유닛에 밀어 부딪히면<strong> +1 양방향 충돌 피해</strong>가 나며, 밀어 넣으면<strong>창란 수맥</strong>비행 불가 황수는 즉시<strong>합선 시동 꺼짐</strong>으로 공격이 취소되고, 밀어 넣으면<strong>천 길 심연</strong>에서 즉사합니다!
              </p>
              <p className="text-xs text-[#A7F3D0] leading-relaxed">
                <strong>다중 기기 조작</strong>: PC는 마우스를 올리면 전체 인과 미리보기가 나오며 클릭하면 실행; 모바일/태블릿 터치는 칸을 처음 가볍게 누르면 미리보기가 고정되고, 같은 칸을 다시 누르거나 [확정 실행]을 눌러야 수를 둡니다<strong>, 오터치 없음! 확신이 없을 때는 언제든 오른쪽 위</strong>[나침 추론]<strong>을 눌러 묘수 힌트를 받으세요.</strong>4단계 실전 튜토리얼 시작
              </p>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-[#1F1A15] border-t border-[#44382C] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartGuidedPractice}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#112A26] hover:bg-[#163832] border border-[#10B981] text-xs font-bold text-[#A7F3D0] cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>요령을 알았으니 모래판으로</span>
          </button>

          <button
            type="button"
            data-testid="close-xuanji-tutorial-btn"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded bg-[#D97706] hover:bg-[#B45309] text-xs font-bold text-white cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>실전 튜토리얼 1/4 · 선기 이성</span>
          </button>
        </div>
      </div>
    </div>
  );
};
