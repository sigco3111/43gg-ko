import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { ORB_LIST, PEG_META } from './content.ts';
import { OrbGlyphSvg, PegGlyphSvg } from './icons.tsx';
import type { PegKind } from './types.ts';

interface HandbookModalProps {
  open: boolean;
  onClose: () => void;
  onReplayTutorial: () => void;
}

const PEG_ORDER: PegKind[] = [
  'bronze',
  'crit',
  'mult',
  'bomb',
  'wind',
  'prism',
  'shield',
];

export const HandbookModal: React.FC<HandbookModalProps> = ({
  open,
  onClose,
  onReplayTutorial,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ef-handbook-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[86dvh] flex flex-col rounded-xl bg-[#1A1412] border border-[#4D3D34] text-[#FAF5EE] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#342923] flex items-center justify-between gap-4">
          <div>
            <h2
              id="ef-handbook-title"
              className="text-base font-bold text-[#FAF5EE]"
            >
              단련 설명서 · 플레이 방법과 못 도감
            </h2>
            <p className="text-xs text-[#C7B8AC] mt-0.5">
              물리 튕기기로 콤보를 쌓고, 공중에서 송풍으로 공을 조종하며, 바닥에 떨어지면 일제 사격으로 적을 쓰러뜨립니다
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="단련 설명서 닫기"
            className="w-8 h-8 flex items-center justify-center rounded-md bg-[#28201C] hover:bg-[#3A2E28] border border-[#4D3D34] focus:outline-none focus-visible:border-[#F59E0B] text-[#E6DAD0] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-sm">
          {/* Controls */}
          <section>
            <h3 className="text-xs font-bold text-[#F59E0B] mb-2">
              핵심 조작 (데스크톱 키보드·마우스 + 모바일 터치)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#E6DAD0]">
              <div className="p-3 rounded-lg bg-[#221B18] border border-[#382C26]">
                <div className="font-semibold text-[#FAF5EE]">조준과 발사</div>
                <p className="mt-1 text-[#C7B8AC] leading-relaxed">
                  데스크톱은 마우스를 움직여 포물선과 첫 반사 예측을 보고 좌클릭으로 발사합니다. 터치는 화로 안에서 드래그로 조준하고 손을 떼거나 아래 「발사」를 눌러 공을 내보냅니다. 위쪽 적군을 누르면 고정 대상이 바뀝니다.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[#221B18] border border-[#382C26]">
                <div className="font-semibold text-[#2DD4BF]">
                  송풍 자기 충격 (공중 공 컨트롤)
                </div>
                <p className="mt-1 text-[#C7B8AC] leading-relaxed">
                  쇠공이 날아가는 동안 <kbd className="px-1 py-0.5 rounded bg-[#14100E] border border-[#4D3D34] font-mono">Space</kbd> / 우클릭 또는 아래 「송풍 자기 충격」을 누르면 즉시 기류를 터뜨려 쇠공을 고가치 못 구역으로 띄우고 주변 못을 울립니다.
                </p>
              </div>
            </div>
          </section>

          {/* Peg legend */}
          <section>
            <h3 className="text-xs font-bold text-[#F59E0B] mb-2">
              일곱 종류의 화로 벽 못과 불꽃 금동이
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PEG_ORDER.map((kind) => {
                const meta = PEG_META[kind];
                return (
                  <div
                    key={kind}
                    className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#221B18] border border-[#342923]"
                  >
                    <div className="mt-0.5 shrink-0">
                      <PegGlyphSvg kind={kind} size={22} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#FAF5EE]">
                        {meta.name}
                        <span className="ml-1.5 font-normal text-[#F59E0B]">
                          · {meta.short}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#C7B8AC] mt-0.5 leading-snug">
                        {meta.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-[#D6C7B9]">
              화로 바닥을 오가는 「불꽃 금동이」가 떨어지는 공을 받으면 이번 발 일제 사격 피해가 추가로 +35%, 화로 중심 보호막이 +6 생깁니다.
            </p>
          </section>

          {/* Orbs */}
          <section>
            <h3 className="text-xs font-bold text-[#F59E0B] mb-2">
              단련할 수 있는 여덟 가지 탄환
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ORB_LIST.map((orb) => (
                <div
                  key={orb.id}
                  className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#221B18] border border-[#342923]"
                >
                  <div className="mt-0.5 shrink-0">
                    <OrbGlyphSvg orbId={orb.id} size={24} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#FAF5EE]">
                      {orb.name}
                      <span className="ml-1.5 font-normal text-[#C7B8AC]">
                        · {orb.tag}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#C7B8AC] mt-0.5 leading-snug">
                      {orb.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="px-5 py-3 border-t border-[#342923] bg-[#15100E] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onReplayTutorial();
            }}
            className="px-3 py-1.5 rounded-md bg-[#28201C] hover:bg-[#382C26] border border-[#4D3D34] focus:outline-none focus-visible:border-[#F59E0B] text-xs font-medium text-[#FAF5EE] cursor-pointer"
          >
            실전 가이드 다시 보기
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-md bg-[#E85D26] hover:bg-[#C2410C] text-xs font-semibold text-white cursor-pointer"
          >
            용광로로 돌아가기
          </button>
        </div>
      </div>
    </div>
  );
};
