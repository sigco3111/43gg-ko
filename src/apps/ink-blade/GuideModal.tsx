import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { BOON_DEFS, ENEMY_ARCHETYPES } from './content.ts';
import { BoonSealSvg } from './icons.tsx';

interface GuideModalProps {
  onClose: () => void;
}

type GuideTab = 'mechanics' | 'enemies' | 'boons';

export const GuideModal: React.FC<GuideModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<GuideTab>('mechanics');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const enemyList = Object.values(ENEMY_ARCHETYPES);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ink-blade-guide-title"
      className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 pointer-events-auto"
      style={{ backgroundColor: 'rgba(28, 25, 23, 0.72)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[82vh] flex flex-col bg-[#FAF8F4] text-[#1C1917] border-2 border-[#1C1917] rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4DFD5] flex items-center justify-between gap-4 bg-[#F3EFE6]">
          <div className="flex items-center gap-4 min-w-0">
            <h2
              id="ink-blade-guide-title"
              className="text-lg font-bold tracking-tight text-[#1C1917] whitespace-nowrap"
            >
              검보 심법
            </h2>
            <div
              role="tablist"
              aria-label="검보 장"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#E6E0D3]"
            >
              {(
                [
                  ['mechanics', '핵심 초식'],
                  ['enemies', '적진 도감'],
                  ['boons', '도명 비전'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    tab === id
                      ? 'bg-[#FAF8F4] border-[#D6CEBE] text-[#1C1917]'
                      : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
                  } focus:outline-none focus-visible:border-[#C2410C]`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            aria-label="검보 닫기"
            onClick={onClose}
            className="w-8 h-8 rounded-md bg-white hover:bg-[#EFECE5] border border-[#D6D0C4] flex items-center justify-center text-[#1C1917] cursor-pointer focus:outline-none focus-visible:border-[#C2410C] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {tab === 'mechanics' && (
            <div className="space-y-4 text-sm leading-relaxed text-[#292524]">
              <div className="p-4 rounded-lg bg-white border border-[#E4DFD5]">
                <h3 className="font-bold text-[#1C1917] mb-1">
                  질참과 일섬 갱신 (좌클릭 / J 키)
                </h3>
                <p className="text-[#57534E]">
                  조준 방향으로 먹빛이 되어 순간이동하며 경로의 모든 적을 벱니다. 질참으로 직접
                  <strong className="text-[#C2410C] font-semibold"> 적 하나를 처치하거나 </strong>
                  또는
                  <strong className="text-[#C2410C] font-semibold"> 적의 중방패를 부수면</strong>
                  질참 쿨다운이 즉시 초기화되고 심안 칼끝이 회복되어, 물 흐르듯 이어지는 연속 일섬으로 수확할 수 있습니다.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-white border border-[#E4DFD5]">
                <h3 className="font-bold text-[#1C1917] mb-1">
                  심안 슬로모션 (좌클릭 길게 / J 키 길게 후 떼면 베기)
                </h3>
                <p className="text-[#57534E]">
                  질참이 준비되었을 때 공격 키를 길게 누르면 「심안 칼끝」을 소모해 전장 시간을 4분의 1로 늦추고, 칼길 끝과 벨 수 있는 대상을 표시합니다 (주사색 고리는 확정 명중, 점선 회색 고리는 정면 중방패에 막힘). 키를 떼면 즉시 베어 냅니다.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-white border border-[#E4DFD5]">
                <h3 className="font-bold text-[#1C1917] mb-1">
                  찰나 패링과 그림자 밟기 (우클릭 / Space / K 키)
                </h3>
                <p className="text-[#57534E]">
                  금색 호신 검진을 펼치며 이동 방향으로 한 걸음 가볍게 내딛습니다 (현갑위를 통과해 등 뒤로 돌 수 있음). 검진이 펼쳐지는 순간 적의 석궁 화살, 화뢰, 근접 붉은 빛 찌르기와 맞으면
                  <strong className="text-[#D97706] font-semibold"> 찰나 패링</strong>
                  이 발동합니다. 화살을 배속으로 돌려보내 갑옷을 부수고 적을 처치하며, 근접 공격자를 기절시키고 즉시 질참 쿨다운을 갱신합니다.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-white border border-[#E4DFD5]">
                <h3 className="font-bold text-[#1C1917] mb-1">
                  뜰 장치와 화약 항아리
                </h3>
                <p className="text-[#57534E]">
                  돌기둥은 석궁수의 시선을 막고, 칼을 휘둘러 지나가며 뜰의 주홍 「화약 항아리」를 터뜨리면 넓은 범위에서 적 무리의 현갑 중방패를 부수고 연쇄 폭발을 일으킵니다.
                </p>
              </div>
            </div>
          )}

          {tab === 'enemies' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {enemyList.map((e) => (
                <div
                  key={e.id}
                  className="p-4 rounded-lg bg-white border border-[#E4DFD5] flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0"
                        style={{ backgroundColor: e.trimHex }}
                        aria-hidden="true"
                      />
                      <span className="font-bold text-sm text-[#1C1917] truncate">
                        {e.name}
                      </span>
                    </div>
                    <span className="text-xs text-[#78716C] font-mono-num whitespace-nowrap">
                      체력 {e.maxHp} · {e.roleLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[#57534E] leading-relaxed">
                    {e.desc}
                  </p>
                </div>
              ))}
            </div>
          )}

          {tab === 'boons' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BOON_DEFS.map((b) => (
                <div
                  key={b.id}
                  className="p-3.5 rounded-lg bg-white border border-[#E4DFD5] flex items-start gap-3"
                >
                  <BoonSealSvg
                    category={b.category}
                    accentHex={b.accentHex}
                    className="w-8 h-8 shrink-0 mt-0.5"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#1C1917]">
                        {b.name}
                      </span>
                      <span className="text-xs text-[#78716C]">
                        · {b.shortTag}
                      </span>
                    </div>
                    <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                      {b.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
