import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { ASCENSION_NODES, ASCENSION_NODES_BY_ID } from './content.ts';
import { ASCENSION_MIN_LUMINANCE } from './engine.ts';
import { formatNum } from './format.ts';
import { ResourceGlyphSvg } from './icons.tsx';
import type {
  AscensionNodeId,
  OrreryMetaState,
  OrreryRunState,
} from './types.ts';

interface AstrolabeModalProps {
  run: OrreryRunState;
  meta: OrreryMetaState;
  pendingStardust: number;
  onUnlockNode: (nodeId: AscensionNodeId) => void;
  onPerformAscension: () => void;
  onClose: () => void;
}

export const AstrolabeModal: React.FC<AstrolabeModalProps> = ({
  run,
  meta,
  pendingStardust,
  onUnlockNode,
  onPerformAscension,
  onClose,
}) => {
  const [selectedNodeId, setSelectedNodeId] =
    useState<AscensionNodeId>('star_seed');
  const [confirmingReset, setConfirmingReset] = useState(false);

  const selectedDef = ASCENSION_NODES_BY_ID[selectedNodeId];
  const isUnlocked = meta.ascensionNodes[selectedNodeId];
  const reqMet =
    !selectedDef.requires || meta.ascensionNodes[selectedDef.requires];
  const canAfford =
    !isUnlocked && reqMet && meta.stardust >= selectedDef.costStardust;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="성반 천구 · 환생 성수 재능"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
    >
      <div className="w-full max-w-3xl bg-[#0B1222] border border-[#C89B54] rounded-xl shadow-2xl overflow-hidden text-[#F8FAFC] flex flex-col max-h-[88vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#070C18] border-b border-[#243452] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#FDE68A]">
              천추 성반 · 성수 재주조와 영원 새김
            </h2>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              쓰지 않은 천추 성진 하나마다 상시 +12% 전체 별빛 산출을 주며 · 재주조는 당신의 【태엽 지능】 프로그래밍 규칙을 온전히 유지합니다 · 재주조함 {meta.ascensionCount} 회
            </p>
          </div>
          <button
            type="button"
            aria-label="성반 천구 창 닫기"
            onClick={onClose}
            className="p-2 rounded-lg bg-[#131F36] hover:bg-[#1E2F52] border border-[#334155] text-[#F8FAFC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Interactive SVG Constellation Map */}
          <div className="md:col-span-7 bg-[#060A14] border border-[#243452] rounded-xl p-4 flex flex-col justify-between min-h-[300px]">
            <div className="flex items-center justify-between text-xs text-[#CBD5E1] mb-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#E0E7FF]">
                <ResourceGlyphSvg kind="stardust" className="w-4 h-4" />
                현재 사용 가능한 성진:
                <span className="font-mono-num text-sm text-white">
                  {formatNum(meta.stardust)}
                </span>
              </span>
              <span className="text-[#94A3B8]">성수 노드를 눌러 상세 보기</span>
            </div>

            <div className="relative w-full aspect-[4/3]">
              <svg
                viewBox="0 0 100 92"
                className="w-full h-full"
                aria-hidden="true"
              >
                <circle
                  cx="50"
                  cy="48"
                  r="38"
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth="0.5"
                />
                <circle
                  cx="50"
                  cy="48"
                  r="24"
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth="0.5"
                  strokeDasharray="2 2"
                />

                {ASCENSION_NODES.map((node) => {
                  if (!node.requires) return null;
                  const parent = ASCENSION_NODES_BY_ID[node.requires];
                  const activeEdge =
                    meta.ascensionNodes[node.id] &&
                    meta.ascensionNodes[parent.id];
                  return (
                    <line
                      key={`${parent.id}-${node.id}`}
                      x1={parent.x}
                      y1={parent.y}
                      x2={node.x}
                      y2={node.y}
                      stroke={activeEdge ? '#FBBF24' : '#334155'}
                      strokeWidth={activeEdge ? '1.1' : '0.7'}
                    />
                  );
                })}
              </svg>

              {ASCENSION_NODES.map((node) => {
                const unlocked = meta.ascensionNodes[node.id];
                const parentOk =
                  !node.requires || meta.ascensionNodes[node.requires];
                const selected = selectedNodeId === node.id;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    style={{
                      left: `${node.x}%`,
                      top: `${(node.y / 92) * 100}%`,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap border ${
                      unlocked
                        ? 'bg-[#F59E0B] text-[#090D16] border-[#FEF08A]'
                        : parentOk
                          ? 'bg-[#172542] text-[#F8FAFC] border-[#818CF8]'
                          : 'bg-[#0D1426] text-[#64748B] border-[#26344F]'
                    } ${selected ? 'ring-2 ring-white scale-105' : ''}`}
                  >
                    {node.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Panel: Selected Node & Ascension Action */}
          <div className="md:col-span-5 flex flex-col justify-between gap-4">
            <div className="p-4 rounded-xl bg-[#101A2E] border border-[#243452]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#F8FAFC]">
                  {selectedDef.name}
                </h3>
                <span className="text-xs font-mono-num font-semibold text-[#A5B4FC]">
                  {isUnlocked ? '새김됨' : `${selectedDef.costStardust} 성진`}
                </span>
              </div>

              <p className="text-sm text-[#CBD5E1] leading-relaxed mt-2">
                {selectedDef.description}
              </p>

              {selectedDef.requires &&
                !meta.ascensionNodes[selectedDef.requires] && (
                  <p className="text-xs text-[#FBBF24] mt-2">
                    선행 성수:{ASCENSION_NODES_BY_ID[selectedDef.requires].name}
                  </p>
                )}

              <button
                type="button"
                disabled={!canAfford}
                onClick={() => onUnlockNode(selectedNodeId)}
                className={`mt-4 w-full py-2 px-4 rounded-lg text-xs font-bold whitespace-nowrap ${
                  isUnlocked
                    ? 'bg-[#1B2842] text-[#94A3B8] cursor-default'
                    : canAfford
                      ? 'bg-[#6366F1] hover:bg-[#4F46E5] text-white cursor-pointer'
                      : 'bg-[#0D1528] text-[#475569] border border-[#1E293B] cursor-not-allowed'
                }`}
              >
                {isUnlocked
                  ? '이 성수는 영구히 활성화되었습니다'
                  : canAfford
                    ? `새기기 【${selectedDef.name}】`
                    : '성진이 부족하거나 선행 조건이 해금되지 않았습니다'}
              </button>
            </div>

            {/* Ascension Prestige Trigger Box */}
            <div className="p-4 rounded-xl bg-[#09101E] border border-[#293B5C]">
              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>이번 판 누적 별빛</span>
                <span className="font-mono-num font-semibold text-[#F8FAFC]">
                  {formatNum(run.totalLuminanceRun)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#94A3B8] mt-1.5">
                <span>재주조로 얻을 천추 성진</span>
                <span className="font-mono-num font-bold text-[#A5B4FC] text-sm">
                  +{formatNum(pendingStardust)}
                </span>
              </div>

              {pendingStardust <= 0 ? (
                <p className="text-xs text-[#64748B] mt-3">
                  이번 판 누적이 {formatNum(ASCENSION_MIN_LUMINANCE)} 별빛에 도달하면 성반 재주조를 열 수 있습니다.
                </p>
              ) : !confirmingReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmingReset(true)}
                  className="mt-3 w-full py-2.5 px-4 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#090D16] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>성반 재주조 (획득 +{formatNum(pendingStardust)} 성진)</span>
                </button>
              ) : (
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingReset(false);
                      onPerformAscension();
                    }}
                    className="flex-1 py-2 px-3 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    재주조 확인 후 새 회차 시작
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingReset(false)}
                    className="py-2 px-3 rounded-lg bg-[#162136] border border-[#334155] text-xs font-medium text-[#CBD5E1] cursor-pointer whitespace-nowrap"
                  >
                    취소
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
