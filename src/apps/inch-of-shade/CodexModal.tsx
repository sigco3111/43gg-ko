import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { DIFFICULTY_DEFS, DIFFICULTY_ORDER, FIXTURES, MOVABLES, PHASES } from './content.ts';
import { PawIcon } from './icons.tsx';
import { shadowRuleText } from './SunDial.tsx';

interface CodexModalProps {
  onClose: () => void;
}

/** 一格示意：物件 + 影子 */
const PhaseDiagram: React.FC<{ phase: number }> = ({ phase }) => {
  const def = PHASES[phase];
  const cell = 14;
  const cols = 7;
  const rows = 4;
  const ox = 3;
  const oy = 3;
  const obj = { x: 3, y: 3 };
  const len = 2 + def.lengthDelta; // 높이 2짜리 석등 예시
  const cells: Array<[number, number]> = [];
  for (let k = 1; k <= len; k++) cells.push([obj.x + def.shadowDir[0] * k, obj.y + def.shadowDir[1] * k]);
  return (
    <svg viewBox={`0 0 ${cols * cell + 6} ${rows * cell + 6}`} className="w-full h-auto" aria-hidden="true">
      {Array.from({ length: rows }).map((_, y) =>
        Array.from({ length: cols }).map((__, x) => (
          <rect
            key={`${x}-${y}`}
            x={ox + x * cell + 0.5}
            y={oy + y * cell + 0.5}
            width={cell - 1}
            height={cell - 1}
            rx="1.5"
            fill="#EAD9B8"
          />
        )),
      )}
      {cells.map(([x, y]) => (
        <rect
          key={`s${x}-${y}`}
          x={ox + x * cell + 0.5}
          y={oy + y * cell + 0.5}
          width={cell - 1}
          height={cell - 1}
          rx="1.5"
          fill="#7B819A"
        />
      ))}
      <rect x={ox + obj.x * cell + 3} y={oy + obj.y * cell + 1} width={cell - 6} height={cell - 3} rx="1.5" fill="#8D887F" />
      <rect x={ox + obj.x * cell + 2} y={oy + obj.y * cell} width={cell - 4} height="3" rx="1" fill="#5B606B" />
    </svg>
  );
};

export const CodexModal: React.FC<CodexModalProps> = ({ onClose }) => {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  return (
    <div
      className="absolute inset-0 z-40 flex items-end sm:items-center justify-center bg-[#2B2118]/45 p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ios-codex-title"
        className="ios-scroll w-full sm:max-w-2xl max-h-[88%] sm:max-h-full overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[#FFFBF3] border border-[#E5D9C3] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5 bg-[#FFFBF3] border-b border-[#EFE5D3]">
          <h2 id="ios-codex-title" className="text-lg font-bold text-[#2B2118] ios-serif">
            플레이 설명서
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="플레이 설명서 닫기"
            className="ios-btn-ghost w-9 h-9 inline-flex items-center justify-center rounded-lg"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="px-5 sm:px-6 py-5 space-y-7 text-sm leading-relaxed text-[#4A3F31]">
          <section>
            <h3 className="font-bold text-[#2B2118] mb-2">주황 고양이는 그늘만 걷는다</h3>
            <p>
              한여름 정오 무렵, 마당의 바닥돌이 뜨겁게 달아오릅니다. 주황 고양이는 그림자 속으로만 걷습니다. 처마 밑은 온종일 그늘이고, 놓인 물건이 드리우는 그림자는 시진에 따라 돌아갑니다. 말린 생선 선반이 도착점이며, 햇볕이 들든 말든 바로 올라설 수 있습니다.
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg bg-[#EFD9AE] px-3 py-2 text-[#6B4E1F]">햇볕 바닥돌: 걸을 수 없음</div>
              <div className="rounded-lg bg-[#7F86A3] px-3 py-2 text-white">그림자: 걸을 수 있음</div>
              <div className="rounded-lg bg-[#9C7A55] px-3 py-2 text-white">처마: 항상 그늘</div>
            </div>
          </section>

          <section>
            <h3 className="font-bold text-[#2B2118] mb-2">시진과 그림자</h3>
            <p className="mb-3">
              「해 기다리기」를 누르면 해가 한 시진 움직입니다. 하루는 진시에서 신시까지 다섯 시진이며, 신시가 지나면 해가 지고 말린 생선은 치워집니다. 해를 기다리기 전에, 고양이 발밑 칸은 다음 시진에도 그림자가 있어야 합니다.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {PHASES.map((p) => (
                <div key={p.index} className="rounded-lg border border-[#EFE5D3] bg-white p-2">
                  <PhaseDiagram phase={p.index} />
                  <div className="mt-1.5 font-semibold text-[#2B2118] ios-serif">{p.name}</div>
                  <div className="text-xs text-[#7A6A55]">{shadowRuleText(p.index)}</div>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#7A6A55]">도해는 두 칸 높이의 석등을 예로 든 것입니다.</p>
          </section>

          <section>
            <h3 className="font-bold text-[#2B2118] mb-2">물건 높이</h3>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5">
              {Object.values(FIXTURES).map((f) => (
                <li key={f.kind} className="flex items-center justify-between border-b border-dashed border-[#EFE5D3] py-1">
                  <span>{f.name}</span>
                  <span className="font-mono-num text-[#7A6A55]">높음 {f.height}</span>
                </li>
              ))}
              {Object.values(MOVABLES).map((m) => (
                <li key={m.kind} className="flex items-center justify-between border-b border-dashed border-[#EFE5D3] py-1">
                  <span>{m.name}(밀 수 있음)</span>
                  <span className="font-mono-num text-[#7A6A55]">높음 {m.height}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="font-bold text-[#2B2118] mb-2">화분 밀기와 흐르는 구름</h3>
            <p>
              화분이나 물독을 머리에 이고 한 걸음 걸으면 밀 수 있으며, 앞은 빈 땅이어야 합니다. 그림자도 함께 움직입니다. 구름 그림자는 해를 따르지 않고 한 시진마다 화살표 방향으로 한 칸씩 흘러가며, 마당 밖으로 나가면 사라집니다.
            </p>
          </section>

          <section>
            <h3 className="font-bold text-[#2B2118] mb-2">조작</h3>
            <ul className="space-y-1">
              <li>
                <span className="font-semibold text-[#2B2118]">마우스:</span>
                올려 두면 경로가 보이고 클릭하면 이동합니다. 「해 기다리기」에 올려 두면 다음 시진의 그림자를 미리 볼 수 있습니다.
              </li>
              <li>
                <span className="font-semibold text-[#2B2118]">터치:</span>
                처음 칸을 누르면 경로가 보이고, 한 번 더 누르거나 「이동」을 눌러야 출발합니다. 판 위에서 밀면 한 걸음 걷고, 「해 기다리기」도 먼저 미리 보고 확정합니다.
              </li>
              <li>
                <span className="font-semibold text-[#2B2118]">키보드:</span>
                방향키 / WASD 로 한 걸음, Space로 해 기다리기, Q로 미리보기 전환, Z로 되돌리기, R로 다시 시작, H로 힌트.
              </li>
              <li className="flex items-start gap-1.5">
                <PawIcon className="w-4 h-4 mt-0.5 text-[#4C5F8F] shrink-0" />
                <span>미리보기에서 흰 발자국이 있는 칸은 지금과 다음 시진 모두 그림자가 있어 안심하고 해를 기다릴 수 있는 곳이며, 주황 칸은 다음 시진에 햇볕을 받습니다.</span>
              </li>
            </ul>
          </section>

          <section>
            <h3 className="font-bold text-[#2B2118] mb-2">난이도</h3>
            <ul className="space-y-1.5">
              {DIFFICULTY_ORDER.map((d) => (
                <li key={d}>
                  <span className="font-semibold text-[#2B2118]">{DIFFICULTY_DEFS[d].label}：</span>
                  {DIFFICULTY_DEFS[d].desc}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-[#7A6A55]">
              서늘한 발을 쓰지 않고 최소 단계 이하로 클리어하면 스테이지에 「묘」 자 인장이 찍힙니다.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
