import React from 'react';
import { PacenoteSignSvg } from './PacenoteSignSvg.tsx';
import type { PacenoteItem } from '../game/types.ts';

interface RallyTutorialModalProps {
  onClose: () => void;
  onStartGuidedDrive?: () => void;
}

const SAMPLE_NOTES: Array<{
  note: PacenoteItem;
  titleZh: string;
  actionZh: string;
}> = [
  {
    note: {
      id: 'tut_6l',
      triggerDistanceM: 0,
      cornerDistanceM: 100,
      type: 'left_6',
      severity: 6,
      direction: 'left',
      calloutTextZh: '좌 6 풀 스로틀',
      calloutSpeechZh: '좌 6',
    },
    titleZh: '5~6단계 완만한 코너 (초록 표지)',
    actionZh: '고속 코너입니다. 풀 스로틀이나 살짝 가속을 늦춰 코너 중심을 부드럽게 통과하세요.',
  },
  {
    note: {
      id: 'tut_4r',
      triggerDistanceM: 0,
      cornerDistanceM: 100,
      type: 'right_4',
      severity: 4,
      direction: 'right',
      calloutTextZh: '우 4 스로틀 조절',
      calloutSpeechZh: '우 4',
    },
    titleZh: '3~4단계 중속 코너 (노랑·초록/호박색)',
    actionZh: '코너 진입 전 브레이크를 살짝 밟아 무게를 앞바퀴에 싣고, 절반 스로틀로 자세를 잡으며 탈출하세요.',
  },
  {
    note: {
      id: 'tut_2l',
      triggerDistanceM: 0,
      cornerDistanceM: 100,
      type: 'left_2',
      severity: 2,
      direction: 'left',
      calloutTextZh: '좌 2 안쪽 금지',
      calloutSpeechZh: '좌 2 안쪽 금지',
    },
    titleZh: '2단계 급코너 (주황 표지)',
    actionZh: '미리 직선에서 강하게 감속하세요. 속도를 그대로 둔 채 핸들을 꺾어 노견으로 튀어 나가지 마세요.',
  },
  {
    note: {
      id: 'tut_1h',
      triggerDistanceM: 0,
      cornerDistanceM: 100,
      type: 'hairpin_right',
      severity: 1,
      direction: 'right',
      calloutTextZh: '우 헤어핀',
      calloutSpeechZh: '우 헤어핀',
    },
    titleZh: '1단계 헤어핀 (빨강 표지)',
    actionZh: '강하게 브레이크를 밟아 저속으로 줄이고, 핸들을 꺾으며 핸드브레이크를 살짝 당겨 차 머리를 돌린 뒤 가속해 튀어 나가세요.',
  },
  {
    note: {
      id: 'tut_jump',
      triggerDistanceM: 0,
      cornerDistanceM: 100,
      type: 'jump',
      severity: 0,
      direction: 'center',
      calloutTextZh: '언덕 정상 대형 점프',
      calloutSpeechZh: '언덕 정상 대형 점프',
    },
    titleZh: '언덕 정상 점프 / 좁은 다리 (파랑 표지)',
    actionZh: '공중에 뜨기 전 반드시 핸들을 바로 하고 여유를 두세요. 비스듬히 세게 착지해 나무에 부딪히는 것을 막습니다.',
  },
];

export const RallyTutorialModal: React.FC<RallyTutorialModalProps> = ({
  onClose,
  onStartGuidedDrive,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-3 sm:p-5 pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rally-tutorial-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] flex flex-col rounded-lg bg-[#0f1319] border border-slate-700 text-slate-100 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#131922] border-b border-slate-800">
          <div>
            <div className="text-[11px] font-mono-num tracking-wider text-[#f59e0b] font-semibold">
              FIA CO-DRIVER &amp; STAGE DRIVING BRIEFING
            </div>
            <h2
              id="rally-tutorial-title"
              className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-white mt-0.5"
            >
              랠리 코드라이버 페이스노트와 실전 주행 가이드
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="주행 가이드 닫기"
            className="px-3 py-1.5 rounded bg-[#1a2230] hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
          >
            닫기 [Esc]
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-3.5 sm:p-4 overflow-y-auto space-y-3.5 text-sm leading-relaxed">
          {/* Step 1: Pacenote Numbers & Color System */}
          <section className="rounded-lg bg-[#131821] border border-slate-800 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-[#f59e0b]">
                1단계: 코드라이버 페이스노트 이해하기 (숫자가 클수록 완만한 코너, 1이 가장 급함 · 6이 가장 빠름)
              </h3>
              <span className="text-xs text-slate-400">
                랠리 코스에는 반복되는 랩이 없습니다. 코드라이버가 앞에 있는 블라인드 코너의 등급을 미리 알려줍니다
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {SAMPLE_NOTES.map((item) => (
                <div
                  key={item.note.id}
                  className="flex items-center gap-2.5 p-2.5 rounded bg-[#0c1016] border border-slate-800/90"
                >
                  <PacenoteSignSvg note={item.note} size={42} />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      {item.titleZh}
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug mt-0.5">
                      {item.actionZh}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Step 2: Slow-In Fast-Out Weight Transfer Diagram */}
          <section className="rounded-lg bg-[#131821] border border-slate-800 p-3.5 space-y-2.5">
            <h3 className="text-sm sm:text-base font-bold text-emerald-400">
              2단계: 랠리 코너링 3박자 (천천히 들어가 빠르게 나오기 · 무게 이동으로 그립 잡기)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
              <div className="md:col-span-5 rounded bg-[#0b0e14] border border-slate-800 p-2.5 flex items-center justify-center">
                <svg
                  viewBox="0 0 260 132"
                  className="w-full max-w-[250px] h-auto"
                  aria-label="직선 브레이크, 코너 중심 라인 트레이스, 탈출 가속의 3단계 라인도"
                >
                  {/* Road surface */}
                  <path
                    d="M 28 122 L 28 66 Q 28 18 82 18 L 236 18"
                    fill="none"
                    stroke="#1e293b"
                    strokeWidth="36"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 28 122 L 28 66 Q 28 18 82 18 L 236 18"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                  />
                  {/* Zone 1: Straight-line braking (Red) */}
                  <line
                    x1="20"
                    y1="118"
                    x2="20"
                    y2="68"
                    stroke="#ef4444"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  {/* Zone 2: Turn-in & Apex (Amber) */}
                  <path
                    d="M 20 68 Q 24 26 78 24"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  {/* Zone 3: Exit Acceleration (Emerald) */}
                  <path
                    d="M 78 24 Q 130 22 228 14"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <polygon points="224,8 238,13 226,21" fill="#10b981" />

                  <circle cx="20" cy="96" r="5" fill="#ef4444" />
                  <text x="34" y="100" fill="#fca5a5" fontSize="10" fontWeight="700">
                    ① 코너 진입 전 직선 브레이크
                  </text>

                  <circle cx="44" cy="36" r="5" fill="#f59e0b" />
                  <text x="56" y="46" fill="#fcd34d" fontSize="10" fontWeight="700">
                    ② 안쪽 코너 중심에 붙기
                  </text>

                  <circle cx="152" cy="20" r="5" fill="#10b981" />
                  <text x="122" y="42" fill="#6ee7b7" fontSize="10" fontWeight="700">
                    ③ 차를 바로 세우고 풀 스로틀 탈출
                  </text>
                </svg>
              </div>

              <div className="md:col-span-7 space-y-2 text-xs text-slate-300">
                <p>
                  <strong className="text-rose-300">① 직선에서 강하게 브레이크, 앞바퀴 누르기:</strong>
                  주황·빨강 페이스노트 표지나 길가 브레이크 표지가 보이면 먼저 직선에서 브레이크로 감속하세요. 무게가 앞으로 쏠리면 앞바퀴 그립이 크게 늘어 코너 중심으로 더 날카롭게 파고듭니다.
                </p>
                <p>
                  <strong className="text-amber-300">② 자갈·눈얼음에서는 반 박자 일찍 핸들 꺾기:</strong>
                  그립 계수는 다음 순서를 따릅니다 <span className="font-mono-num text-white">마른 아스팔트 &gt; 자갈 &gt; 눈길 &gt; 블랙 아이스</span>. 무른 노면에서는 일찍 부드럽게 진입하고, 약한 미끄러짐을 타며 탈출구를 향해 맞추세요.
                </p>
                <p>
                  <strong className="text-emerald-300">③ 출발이 어긋났을 땐 점화 런치:</strong>
                  출발 카운트다운 <span className="font-mono-num text-white">3–2–1</span> 동안 스로틀을 눌러 터보 정압을 쌓아 두면 초록불이 켜지는 순간 완벽한 런치가 발동합니다!
                </p>
              </div>
            </div>
          </section>

          {/* Step 3: Multi-device Controls & Difficulty */}
          <section className="rounded-lg bg-[#131821] border border-slate-800 p-3.5 space-y-2">
            <h3 className="text-sm sm:text-base font-bold text-sky-400">
              3단계: 다중 기기 조작, 구조 복귀와 3단계 난이도 설명
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-300">
              <div className="p-2.5 rounded bg-[#0c1016] border border-slate-800 space-y-1">
                <div className="font-bold text-white">데스크톱 키보드 / 게임패드 조작</div>
                <p>
                  <span className="font-mono-num text-[#f59e0b]">W/S</span> 또는{' '}
                  <span className="font-mono-num text-[#f59e0b]">↑/↓</span> 스로틀과 브레이크 (정지 후 브레이크를 길게 누르면 자동 후진);
                  <span className="font-mono-num text-[#f59e0b]">A/D</span> 또는{' '}
                  <span className="font-mono-num text-[#f59e0b]">←/→</span> 조향;
                  <span className="font-mono-num text-[#f59e0b]">Space</span> 핸드브레이크;
                  <span className="font-mono-num text-[#f59e0b]">C</span> 4가지 시점;
                  <span className="font-mono-num text-[#f59e0b]">R</span> 원터치 정렬 및 탈출.
                </p>
              </div>
              <div className="p-2.5 rounded bg-[#0c1016] border border-slate-800 space-y-1">
                <div className="font-bold text-white">휴대폰 / 태블릿 터치와 3단계 난이도</div>
                <p>
                  모바일 세로·가로 화면에서 자동으로 왼쪽 엄지 <span className="text-[#f59e0b]">좌/우 조향 버튼</span> 과 오른쪽 엄지{' '}
                  <span className="text-emerald-300">스로틀 / 브레이크 / 핸드브레이크</span>가 표시됩니다. 초보자는 타이틀 화면에서 「편안한 코드라이버」를 켜는 것을 추천합니다 (충돌 손상 절반, 구조 페널티 +8s뿐).
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Footer CTAs */}
        <div className="px-5 py-3.5 bg-[#131922] border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-xs text-slate-400">
            스테이지 중 언제든지 <strong className="text-slate-200 font-mono-num">H</strong> 키 또는 오른쪽 위 「가이드」로 이 설명서를 다시 볼 수 있습니다
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {onStartGuidedDrive && (
              <button
                type="button"
                data-testid="replay-rally-guide-btn"
                onClick={onStartGuidedDrive}
                className="px-4 py-2 rounded bg-[#1b2433] hover:bg-slate-700 border border-[#f59e0b]/60 text-[#fbbf24] text-xs font-bold transition-colors cursor-pointer"
              >
                4단계 코드라이버 실전 튜토리얼 시작
              </button>
            )}
            <button
              type="button"
              data-testid="close-rally-tutorial-btn"
              onClick={onClose}
              className="px-5 py-2 rounded bg-[#f59e0b] hover:bg-[#d97706] text-black text-xs font-bold transition-colors cursor-pointer"
            >
              알겠어요, 핸들 잡고 출발!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
