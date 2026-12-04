import React, { useEffect } from 'react';
import { Sparkles, Trash2, X } from 'lucide-react';
import { STREAMS_BY_ID, SYMBOLS_BY_ID } from './content.ts';
import { getMergeableDefIds, getSymbolBaseCoins } from './engine.ts';
import { SymbolArtSvg } from './icons.tsx';
import type { RunState } from './types.ts';

interface DeckAndMergeModalProps {
  run: RunState;
  onMergeDefId: (defId: string) => void;
  onRemoveSymbolUid: (uid: string) => void;
  onClose: () => void;
}

export const DeckAndMergeModal: React.FC<DeckAndMergeModalProps> = ({
  run,
  onMergeDefId,
  onRemoveSymbolUid,
  onClose,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const mergeableIds = getMergeableDefIds(run);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="현재 장부 덱과 3장 합성 승급 관리"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1C1917]/45"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[86dvh] bg-[#FAF8F4] border border-[#D6D0C4] rounded-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="px-6 py-4 bg-white border-b border-[#E4DFD5] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-[#1C1917]">
              현재 덱 명부 (총 {run.deck.length} 장 · 보드 용량 20칸)
            </h2>
            <p className="text-xs text-[#78716C] mt-0.5 tabular-nums">
              사용 가능한 제거권:{run.removeTokens} 장 · 같은 이름의 1★ 심볼 3장을 모으면 2★ 고급 금카드로 합성되어 칸 2개가 비워집니다
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="덱 패널 닫기"
            className="p-2 rounded-lg border border-[#E4DFD5] text-[#57534E] hover:text-[#1C1917] hover:bg-[#F2EFE9] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Triple Merge Banner if available */}
          {mergeableIds.length > 0 && (
            <div className="p-4 rounded-lg bg-[#FFFBEB] border border-[#F59E0B] flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-sm font-bold text-[#92400E]">
                  3장 합성 승급 가능한 심볼 (총 {mergeableIds.length} 조)
                </div>
                <p className="text-xs text-[#78350F]">
                  1★ 심볼 3장을 합치면 쌓인 영구 보너스를 모두 유지한 채 산출이 크게 늘고 덱이 간결해집니다.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {mergeableIds.map((defId) => (
                  <button
                    key={defId}
                    type="button"
                    onClick={() => onMergeDefId(defId)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>승급 합성 {SYMBOLS_BY_ID[defId]?.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Deck Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {run.deck.map((inst) => {
              const def = SYMBOLS_BY_ID[inst.defId];
              if (!def) return null;
              const st = STREAMS_BY_ID[def.stream];
              const baseVal = getSymbolBaseCoins(def.id, inst.stars) + inst.permBonus;
              const canRemove = run.removeTokens > 0 && run.deck.length > 3;

              return (
                <div
                  key={inst.uid}
                  className="p-3.5 rounded-lg bg-white border border-[#E4DFD5] flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-[#FAF8F4] border border-[#E4DFD5] flex items-center justify-center shrink-0">
                      <SymbolArtSvg defId={def.id} stars={inst.stars} className="w-7 h-7" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-[#1C1917] truncate">
                          {def.name}
                        </span>
                        <span className="text-xs font-mono-num font-bold text-[#B45309] shrink-0">
                          {inst.stars === 2 ? '2★' : '1★'}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#78716C] tabular-nums">
                        <span style={{ color: st.colorHex }} className="font-semibold">
                          {st.shortName}
                        </span>
                        <span> · 기준 </span>
                        <span className="font-mono-num font-semibold text-[#1C1917]">
                          {baseVal >= 0 ? `+${baseVal}` : baseVal}
                        </span>
                        {inst.permBonus > 0 && (
                          <span className="text-[#15803D]"> (성장+{inst.permBonus})</span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#57534E] mt-1 line-clamp-2">
                        {inst.stars === 2 ? def.star2Desc : def.desc}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!canRemove}
                    onClick={() => onRemoveSymbolUid(inst.uid)}
                    title={
                      canRemove
                        ? `제거권 1장 소모, 돌려주세요 ${def.name}`
                        : '제거권이 부족하거나 덱이 최소 3장 하한에 도달했습니다'
                    }
                    aria-label={`제거 ${def.name}`}
                    className={`p-1.5 rounded border text-xs transition-colors shrink-0 ${
                      canRemove
                        ? 'border-[#E4DFD5] text-[#57534E] hover:border-[#C2410C] hover:text-[#C2410C] cursor-pointer'
                        : 'border-transparent text-[#D6D0C4] cursor-not-allowed'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
