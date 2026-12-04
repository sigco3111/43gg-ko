import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { EXPANSION_INFO, MODULE_GROUPS } from './lib/labels.ts';

const FIELD = '#b3c69a';
const CITY = '#ece6d8';
const WALL = '#4a5866';
const ROAD = '#eadcbd';
const ROAD_EDGE = '#6b5a42';

function Tile({ x, y, children }: { x: number; y: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="40" height="40" rx="2" fill={FIELD} stroke="#4d6243" strokeWidth="1" />
      {children}
    </g>
  );
}

function Pawn({ x, y, color = '#e0533f' }: { x: number; y: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(0.7)`}>
      <path d="M-5,-3.5 H5 L7.5,9 H-7.5 Z" fill={color} stroke="#141414" strokeWidth="1.2" />
      <circle cx="0" cy="-5.5" r="3" fill={color} stroke="#141414" strokeWidth="1.1" />
      <path d="M-8.5,-7 L0,-13.5 L8.5,-7 Z" fill={color} stroke="#141414" strokeWidth="1.2" />
    </g>
  );
}

const road = (d: string) => (
  <>
    <path d={d} stroke={ROAD_EDGE} strokeWidth="6" fill="none" />
    <path d={d} stroke={ROAD} strokeWidth="4" fill="none" />
  </>
);

const FIGURES: Record<string, ReactNode> = {
  turn: (
    <svg viewBox="0 0 200 70" className="w-full">
      <Tile x={20} y={15}>{road('M0 20H40')}</Tile>
      <Tile x={60} y={15}>{road('M0 20H20V40')}</Tile>
      <rect x="100" y="15" width="40" height="40" rx="2" fill="none" stroke="#ecc878" strokeWidth="1.6" strokeDasharray="4 3" />
      <text x="120" y="40" fill="#ecc878" fontSize="10" textAnchor="middle">
        여기에 놓기
      </text>
      <Pawn x={170} y={36} />
      <text x="170" y="64" fill="#cbd5e1" fontSize="9" textAnchor="middle">
        선택: 수하 보내기
      </text>
    </svg>
  ),
  city: (
    <svg viewBox="0 0 200 70" className="w-full">
      <Tile x={20} y={15}>
        <path d="M40 0V40Q22 20 40 0Z" fill={CITY} stroke={WALL} strokeWidth="2" />
      </Tile>
      <Tile x={60} y={15}>
        <path d="M0 0V40Q18 20 0 0Z" fill={CITY} stroke={WALL} strokeWidth="2" />
      </Tile>
      <Pawn x={60} y={35} />
      <text x="150" y="32" fill="#e2e8f0" fontSize="10" textAnchor="middle">
        완성: 타일당 2점
      </text>
      <text x="150" y="48" fill="#94a3b8" fontSize="9" textAnchor="middle">
        깃발마다 +2
      </text>
    </svg>
  ),
  road: (
    <svg viewBox="0 0 200 70" className="w-full">
      <Tile x={20} y={15}>
        {road('M20 20H40')}
        <rect x="13" y="13" width="14" height="14" fill="#efe6d2" stroke="#5b5146" />
      </Tile>
      <Tile x={60} y={15}>{road('M0 20H40')}</Tile>
      <Tile x={100} y={15}>
        {road('M0 20H20')}
        <circle cx="22" cy="20" r="5" fill="#5d9bb0" stroke="#2f5f73" />
      </Tile>
      <Pawn x={80} y={30} />
      <text x="170" y="38" fill="#e2e8f0" fontSize="10" textAnchor="middle">
        타일당 1점
      </text>
    </svg>
  ),
  temple: (
    <svg viewBox="0 0 200 70" className="w-full">
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <rect key={`${r}${c}`} x={62 + c * 20} y={5 + r * 20} width="19" height="19" rx="1" fill={FIELD} stroke="#4d6243" />
        )),
      )}
      <path d="M86 32Q92 31 93 27H99Q100 31 106 32Z" fill="#3e4a55" />
      <rect x="88" y="32" width="16" height="8" fill="#efe6d2" />
      <text x="160" y="38" fill="#e2e8f0" fontSize="10" textAnchor="middle">
        9칸 모두 채우면 9점
      </text>
    </svg>
  ),
  field: (
    <svg viewBox="0 0 200 70" className="w-full">
      <rect x="14" y="10" width="96" height="50" rx="3" fill={FIELD} stroke="#4d6243" />
      <path d="M14 10H60Q37 32 14 10Z" fill={CITY} stroke={WALL} strokeWidth="2" />
      <path d="M74 60H110V36Q86 40 74 60Z" fill={CITY} stroke={WALL} strokeWidth="2" />
      <g transform="translate(58 42) rotate(-90)">
        <Pawn x={0} y={0} />
      </g>
      <text x="156" y="32" fill="#e2e8f0" fontSize="10" textAnchor="middle">
        종국 정산
      </text>
      <text x="156" y="48" fill="#94a3b8" fontSize="9" textAnchor="middle">
        완성된 성 하나당 3점
      </text>
    </svg>
  ),
};

const SECTIONS: { figure: keyof typeof FIGURES; title: string; body: string }[] = [
  {
    figure: 'turn',
    title: '한 턴: 뽑고, 놓고, 보내기',
    body: '타일 한 장을 뽑아 지도에 있는 타일 옆에 놓되, 네 변이 모두 맞아야 합니다. 성벽은 성벽, 역참길은 역참길, 밭은 밭끼리 이어집니다. 놓은 뒤에는 그 땅에 수하를 한 명 보낼 수도, 보내지 않을 수도 있습니다.',
  },
  {
    figure: 'city',
    title: '성',
    body: '성벽이 성 하나를 완전히 둘러싸면 완성이며, 타일당 2점에 깃발마다 2점을 더합니다. 종국까지 닫히지 않은 성은 타일과 깃발이 각각 1점만 됩니다.',
  },
  {
    figure: 'road',
    title: '역참길',
    body: '역참길의 양 끝이 마을 집, 성문, 호숫가 또는 갈림길에 닿으면 완성이며 타일당 1점입니다. 종국에 완성되지 않아도 타일당 1점은 똑같이 받습니다.',
  },
  {
    figure: 'temple',
    title: '사찰',
    body: '사찰 자신과 주변 8칸이 모두 채워지면 9점이며, 종국에 다 채워지지 않으면 이미 깐 칸 수만큼 계산합니다.',
  },
  {
    figure: 'field',
    title: '밭',
    body: '밭에 보낸 수하는 누워서 종국까지 머무릅니다. 그 밭에 맞닿은 완성된 성의 수만큼 사람이 많은 쪽이 3점씩 가져갑니다.',
  },
];

export function Handbook({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="fc-handbook-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fc-dialog"
    >
      <div className="flex max-h-[min(86dvh,760px)] flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div>
            <h2 id="fc-handbook-title" className="fc-display text-xl font-bold text-white">
              그림 설명서
            </h2>
            <p className="mt-1 text-xs text-slate-400">수하가 많은 쪽이 지형을 차지하며, 같으면 모두 만점을 받습니다.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="설명서 닫기" title="닫기" className="fc-btn ghost p-1.5">
            <X className="size-4" />
          </button>
        </header>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4 text-xs leading-6 text-slate-300">
          <div className="grid gap-3 md:grid-cols-2">
            {SECTIONS.map((section) => (
              <section key={section.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="rounded-lg bg-black/25 px-2 py-1" aria-hidden="true">
                  {FIGURES[section.figure]}
                </div>
                <h3 className="mt-2 fc-display text-sm font-bold text-amber-200">{section.title}</h3>
                <p className="mt-1">{section.body}</p>
              </section>
            ))}
            <section className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <h3 className="fc-display text-sm font-bold text-amber-200">땅을 차지하는 요령</h3>
              <p className="mt-1">
                이미 사람이 있는 성, 역참길, 밭에는 수하를 더 보낼 수 없습니다. 하지만 옆에 따로 새 지형을 시작해 두 지형이 이어지면 수하가 더 많은 쪽이 모든 점수를 혼자 가져가며, 같으면 모두 만점을 받습니다.
              </p>
              <p className="mt-2">수하는 모두 7명이며, 내보낸 수하는 지형이 완성되어야 돌아오니 밭에 한꺼번에 걸지 마세요.</p>
            </section>
          </div>

          <section>
            <h3 className="fc-display text-sm font-bold text-amber-200">규칙 모듈</h3>
            <p className="mt-1 text-slate-400">시작 전에 설정에서 자유롭게 고르세요. 기본 규칙에 익숙해진 뒤 한두 개씩 더하는 편이 가장 쉽습니다.</p>
            <div className="mt-2 space-y-3">
              {MODULE_GROUPS.map((group) => (
                <div key={group.label}>
                  <p className="text-[11px] font-semibold text-slate-400">{group.label}</p>
                  <div className="mt-1 grid gap-2 sm:grid-cols-2">
                    {group.modules.map((id) => (
                      <div key={id} className="rounded-lg border border-white/[0.08] bg-black/20 px-3 py-2">
                        <p className="font-semibold text-white">{EXPANSION_INFO[id].name}</p>
                        <p className="text-[11px] leading-5 text-slate-400">{EXPANSION_INFO[id].hint}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
        <footer className="flex justify-end border-t border-white/10 px-5 py-3">
          <button type="button" onClick={onClose} className="fc-btn primary px-4 py-1.5">
            알겠어요
          </button>
        </footer>
      </div>
    </dialog>
  );
}
