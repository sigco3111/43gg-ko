import React, { useState } from 'react';
import { X } from 'lucide-react';
import {
  ENEMY_DEFS,
  MECH_DEFS,
  MECH_ORDER,
  RELIC_LIST,
  TERRAIN_META,
} from './content.ts';
import { MechClassIconSvg } from './icons.tsx';

interface CodexModalProps {
  onClose: () => void;
}

type CodexTab = 'tactics' | 'mechs' | 'enemies' | 'relics';

export const CodexModal: React.FC<CodexModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<CodexTab>('tactics');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="xuanji-codex-title"
    >
      <div className="w-full max-w-3xl max-h-[85vh] flex flex-col bg-[#161310] border border-[#6B563E] rounded-lg text-[#F7F3E8] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#382E26] flex items-center justify-between gap-4">
          <div>
            <h2 id="xuanji-codex-title" className="text-lg font-bold tracking-tight text-[#FEF3C7]">
              선기 병법과 신기 도감
            </h2>
            <p className="text-xs text-[#A8A29E] mt-0.5">
              전체 공개 탄도 미리보기 · 힘 빌려 치기 · 회전 나침반으로 판세 뒤집기
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="전술 서적 닫기"
            className="p-1.5 rounded bg-[#26201B] hover:bg-[#382E26] border border-[#5C4D3C] text-[#E7E0D0] focus:outline-none focus-visible:border-[#F59E0B] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 py-2.5 bg-[#1C1814] border-b border-[#382E26] flex items-center gap-2">
          {(
            [
              ['tactics', '파진 법칙과 지형'],
              ['mechs', '청동 신기 셋'],
              ['enemies', '식철 황수 도감'],
              ['relics', '기문 비보 명문'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`px-3 py-1.5 rounded text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === id
                  ? 'bg-[#3B2D1E] border-[#F59E0B] text-[#FEF3C7]'
                  : 'bg-transparent border-transparent text-[#A8A29E] hover:text-[#F7F3E8]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-sm leading-relaxed">
          {activeTab === 'tactics' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded bg-[#1F1A15] border border-[#44382C]">
                  <h3 className="text-sm font-bold text-[#FBBF24] mb-1.5">
                    선기 이성 (내환 90° 회전)
                  </h3>
                  <p className="text-xs text-[#D6D0C4]">
                    판 한가운데 3×3 구역은 「청동 선기환」입니다. 시계·반시계 회전 버튼을 누르면 환 위의 모든 적과 아군 유닛이 톱니와 함께 90° 돌고, 황수가 이미 정한 공격 방향도 함께 꺾여 여러 갈래 공성 위기를 한꺼번에 풀거나 적군끼리 서로 해치게 할 수 있습니다.
                  </p>
                </div>
                <div className="p-4 rounded bg-[#1F1A15] border border-[#44382C]">
                  <h3 className="text-sm font-bold text-[#34D399] mb-1.5">
                    충돌 연타와 차도살인
                  </h3>
                  <p className="text-xs text-[#D6D0C4]">
                    황수를 산이나 성벽, 다른 유닛에 밀어 부딪히면 양쪽 모두 추가 충돌 피해를 입습니다. 황수를 다른 황수의 붉은 공격 예고 칸으로 밀어 넣으면 적 턴 정산 때 같은 편이 직접 피해를 입습니다!
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#A8A29E] mb-3">
                  입체 모래판 지형 장치
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Object.entries(TERRAIN_META).map(([key, meta]) => (
                    <div
                      key={key}
                      className="p-3 rounded bg-[#1C1814] border border-[#382E26] flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="text-xs font-bold"
                          style={{ color: meta.badgeColor }}
                        >
                          {meta.name}
                        </span>
                      </div>
                      <p className="text-xs text-[#A8A29E]">{meta.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'mechs' && (
            <div className="space-y-4">
              {MECH_ORDER.map((mechId) => {
                const m = MECH_DEFS[mechId];
                return (
                  <div
                    key={mechId}
                    className="p-4 rounded bg-[#1F1A15] border border-[#44382C] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <MechClassIconSvg mechId={mechId} className="w-8 h-8" />
                        <div>
                          <div className="text-base font-bold text-[#FEF3C7]">
                            {m.name}
                          </div>
                          <div className="text-xs text-[#A8A29E]">
                            {m.title} · {m.roleLabel}
                          </div>
                        </div>
                      </div>
                      <div className="text-xs font-mono-num text-[#D6D0C4]">
                        내구 {m.maxHp} · 이동 {m.moveRange} 칸
                        {m.flying ? ' · 공중' : ''}
                        {m.armor > 0 ? ` · 중갑 피해 감소 ${m.armor}` : ''}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="p-3 rounded bg-[#161310] border border-[#382E26]">
                        <div className="text-xs font-bold text-[#34D399]">
                          주무기 [Q]:{m.primaryWeapon.name}
                        </div>
                        <p className="text-xs text-[#A8A29E] mt-1">
                          {m.primaryWeapon.detailDesc}
                        </p>
                      </div>
                      <div className="p-3 rounded bg-[#161310] border border-[#382E26]">
                        <div className="text-xs font-bold text-[#FBBF24]">
                          보조무기 [E]:{m.secondaryWeapon.name}
                        </div>
                        <p className="text-xs text-[#A8A29E] mt-1">
                          {m.secondaryWeapon.detailDesc}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'enemies' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.values(ENEMY_DEFS).map((e) => (
                <div
                  key={e.id}
                  className="p-4 rounded bg-[#1F1A15] border border-[#44382C] space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#FCA5A5]">
                      {e.name}
                    </span>
                    <span className="text-xs font-mono-num text-[#A8A29E]">
                      HP {e.maxHp} · 피해 {e.damage}
                    </span>
                  </div>
                  <div className="text-xs text-[#FBBF24]">{e.subtitle}</div>
                  <p className="text-xs text-[#D6D0C4]">{e.attackDesc}</p>
                  <p className="text-xs text-[#78716C]">{e.aiPolicyDesc}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'relics' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {RELIC_LIST.map((r) => (
                <div
                  key={r.id}
                  className="p-3.5 rounded bg-[#1F1A15] border border-[#44382C] space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#FDE68A]">
                      {r.name}
                    </span>
                    <span className="text-xs text-[#A8A29E]">{r.category}</span>
                  </div>
                  <p className="text-xs text-[#D6D0C4]">{r.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#1C1814] border-t border-[#382E26] flex items-center justify-between text-xs text-[#A8A29E]">
          <span>단축키: [1/2/3] 신기 전환 · [Q/E] 무기 조준 · [R/T] 선기 회전 · [H] 나침 추론 힌트</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-[#D97706] hover:bg-[#B45309] text-white font-semibold cursor-pointer"
          >
            병법 숙지
          </button>
        </div>
      </div>
    </div>
  );
};
