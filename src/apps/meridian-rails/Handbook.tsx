import type { ReactNode } from 'react';
import { ROUTE_LENGTH_POINTS, TRAIN_CARD_HEX } from './data.ts';
import { LONGEST_ROUTE_BONUS_POINTS } from './engine.ts';
import { Button, Modal } from './ui.tsx';

/** Small card glyph used by the figures. */
function Card({ x, y, color, star = false }: { x: number; y: number; color: string; star?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="22" height="32" rx="3" fill={color} stroke="#0b1014" strokeWidth="1.2" />
      {star && <path d="M11 9l2 5.2 5 1-4 3.4 1.2 5.2L11 21l-4.2 2.8L8 18.6 4 15.2l5-1z" fill="#fff" />}
    </g>
  );
}

function Slot({ x, y, color, star = false, dashed = false }: { x: number; y: number; color: string; star?: boolean; dashed?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {dashed && <rect x="-3" y="-3" width="40" height="20" rx="5" fill="none" stroke="#e9e2d3" strokeWidth="1.4" strokeDasharray="4 2.5" />}
      <rect width="34" height="14" rx="3" fill={color} stroke="#0b1014" strokeWidth="1" />
      {star && <path d="M17 2.5l1.3 3.4 3.4 1.1-3.4 1.1L17 11.5l-1.3-3.4-3.4-1.1 3.4-1.1z" fill="#fff" />}
    </g>
  );
}

function City({ x, y, label }: { x: number; y: number; label?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r="7" fill="#fff" stroke="#0b1014" strokeWidth="2" />
      <circle cx={x} cy={y} r="2.8" fill="#0b1014" />
      {label && (
        <text x={x} y={y + 20} fill="#d8d0bf" fontSize="11" textAnchor="middle">
          {label}
        </text>
      )}
    </g>
  );
}

const C = TRAIN_CARD_HEX;

const FIGURES: Record<string, ReactNode> = {
  turn: (
    <svg viewBox="0 0 200 92" className="w-full">
      <Card x={10} y={14} color={C.RED} />
      <Card x={36} y={14} color={C.BLUE} />
      <Card x={62} y={14} color={C.LOCOMOTIVE} star />
      <rect x={96} y={14} width="22" height="32" rx="3" fill="#3a2f2a" stroke="#0b1014" strokeWidth="1.2" />
      <rect x={100} y={18} width="14" height="24" rx="2" fill="none" stroke="#c9a76a" strokeWidth="1" />
      <text x="107" y="62" fill="#a59c8b" fontSize="10" textAnchor="middle">
        공개 카드
      </text>
      <text x="48" y="62" fill="#a59c8b" fontSize="10" textAnchor="middle">
        2장 가져가기
      </text>
      <path d="M140 30h40" stroke="#d8d0bf" strokeWidth="1.5" markerEnd="url(#hb-arrow)" />
      <text x="160" y="22" fill="#d8d0bf" fontSize="10" textAnchor="middle">
        3칸 = 4점
      </text>
      <defs>
        <marker id="hb-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0L8 4 0 8z" fill="#d8d0bf" />
        </marker>
      </defs>
    </svg>
  ),
  claim: (
    <svg viewBox="0 0 200 92" className="w-full">
      <City x={16} y={26} />
      <Slot x={30} y={19} color={C.GREEN} />
      <Slot x={68} y={19} color={C.GREEN} />
      <Slot x={106} y={19} color={C.GREEN} />
      <City x={154} y={26} />
      <Card x={40} y={52} color={C.GREEN} />
      <Card x={66} y={52} color={C.GREEN} />
      <Card x={92} y={52} color={C.LOCOMOTIVE} star />
      <text x="166" y="72" fill="#d8d0bf" fontSize="11" textAnchor="middle">
        주황 2장 내고,
      </text>
    </svg>
  ),
  tunnel: (
    <svg viewBox="0 0 200 92" className="w-full">
      <Slot x={14} y={14} color={C.ORANGE} dashed />
      <Slot x={56} y={14} color={C.ORANGE} dashed />
      <text x="104" y="19" fill="#d8d0bf" fontSize="9.5">
        더미에서 3장 더 뒤집기
      </text>
      <text x="104" y="32" fill="#d8d0bf" fontSize="9.5">
        주황 1장이 나오면,
      </text>
      <Card x={14} y={48} color={C.BLUE} />
      <Card x={40} y={48} color={C.ORANGE} />
      <Card x={66} y={48} color={C.WHITE} />
      <text x="104" y="62" fill="#f2b28c" fontSize="9.5">
        1장 더 내야 합니다
      </text>
      <text x="104" y="75" fill="#f2b28c" fontSize="9.5">
        별 표시 칸에는 와일드 카드
      </text>
    </svg>
  ),
  ferry: (
    <svg viewBox="0 0 200 92" className="w-full">
      <rect x="0" y="6" width="200" height="40" rx="6" fill="#2b4a57" opacity="0.6" />
      <Slot x={20} y={19} color="#A7A39A" star />
      <Slot x={60} y={19} color="#A7A39A" />
      <Slot x={100} y={19} color="#A7A39A" />
      <Card x={30} y={54} color={C.LOCOMOTIVE} star />
      <Card x={56} y={54} color={C.YELLOW} />
      <Card x={82} y={54} color={C.YELLOW} />
      <text x="164" y="74" fill="#d8d0bf" fontSize="10.5" textAnchor="middle">
        갑
      </text>
    </svg>
  ),
  station: (
    <svg viewBox="0 0 200 92" className="w-full">
      <City x={22} y={46} label="을" />
      <path d="M30 46h48" stroke={C.RED} strokeWidth="9" strokeLinecap="round" />
      <City x={92} y={46} label="병" />
      <path d="M100 46h60" stroke="#3B82C4" strokeWidth="9" strokeLinecap="round" opacity="0.85" />
      <City x={174} y={46} label="상대의 이 구간 빌리기" />
      <path d="M92 20l9 7v10H83V27z" fill={C.RED} stroke="#0b1014" strokeWidth="1.2" />
      <text x="130" y="28" fill="#d8d0bf" fontSize="10" textAnchor="middle">
        갑 → 병
      </text>
    </svg>
  ),
  ticket: (
    <svg viewBox="0 0 200 92" className="w-full">
      <rect x="8" y="10" width="92" height="56" rx="4" fill="#efe5cf" stroke="#9c8158" />
      <text x="54" y="34" fill="#33251c" fontSize="12" fontWeight="700" textAnchor="middle">
        연결 +8
      </text>
      <circle cx="54" cy="52" r="9" fill="#B4472E" />
      <text x="54" y="56" fill="#fff" fontSize="11" fontWeight="700" textAnchor="middle">
        8
      </text>
      <text x="150" y="34" fill="#8fd6a8" fontSize="11" textAnchor="middle">
        미연결 −8
      </text>
      <text x="150" y="56" fill="#f19a8c" fontSize="11" textAnchor="middle">
        한 턴에 한 가지만 하기
      </text>
    </svg>
  ),
};

interface Section {
  figure: keyof typeof FIGURES;
  title: string;
  body: string;
  points: string[];
}

const SECTIONS: Section[] = [
  {
    figure: 'turn',
    title: '당신 차례에는 아래 네 가지 중 하나를 고르세요: 객차 카드 뽑기, 노선 하나 점령, 새 승차권 뽑기, 역 하나 짓기.',
    body: '카드 뽑기는 모두 2장을 가져가며, 공개 카드와 더미를 마음대로 섞어도 됩니다.',
    points: [
      '공개 카드의 와일드 카드는 인기가 많습니다: 첫 장으로 가져가면 이번 턴은 거기서 끝나고, 두 번째 장으로는 공개된 와일드 카드를 가져갈 수 없습니다. 더미에서 뽑은 와일드 카드는 해당하지 않습니다.',
      '공개 카드에 와일드 카드가 동시에 3장 놓이면 줄 전체를 새로 갈아 줍니다.',
      '노선 점령',
    ],
  },
  {
    figure: 'claim',
    title: '노선이 몇 칸이든 같은 색 카드를 그만큼 냅니다. 색 노선은 자기 색만 받고, 회색 노선은 어떤 색이든 되며, 와일드 카드는 어떤 색이든 대신할 수 있습니다.',
    body: '점령하면 바로 점수: 1/2/3/4/6/8칸은 각각 1/2/4/7/15/21점.',
    points: [
      '나란한 복선 둘: 2~3인 판에서는 그중 하나만 쓸 수 있고, 인원이 더 많아도 한 사람이 둘 다 점령할 수는 없습니다.',
      '터널: 점선 테두리가 있는 노선',
    ],
  },
  {
    figure: 'tunnel',
    title: '먼저 평소처럼 카드를 낸 뒤 더미에서 3장을 뒤집습니다. 낸 색과 같은 카드 (또는 와일드 카드)가 몇 장 나오면 그만큼 더 내야 합니다.',
    body: '못 내거나 내고 싶지 않으면 방금 낸 카드를 되찾을 수 있지만 이번 턴은 쓴 것으로 칩니다.',
    points: ['전부 와일드 카드로 냈다면 뒤집힌 와일드 카드만 보충하면 되고, 보충도 와일드 카드로만 할 수 있습니다.', '여객선: 별 표시가 있는 노선'],
  },
  {
    figure: 'ferry',
    title: '바다를 건너는 노선에는 별 표시가 있고, 별 칸마다 와일드 카드 1장을 내야 하며 나머지 칸은 평소처럼 같은 색으로 냅니다.',
    body: '여객선은 모두 회색 선이며, 별이 아닌 칸의 색은 직접 고릅니다.',
    points: ['사람마다 역이 3개 있어, 아직 역이 없는 도시에 지을 수 있으며 1/2/3번째 역은 각각 같은 색 카드 1/2/3장을 냅니다.'],
  },
  {
    figure: 'station',
    title: '최장 간선 보너스 +10',
    body: '종국 승차권 정산 때 역마다 상대가 이 도시까지 이은 노선 하나를 빌려 쓸 수 있습니다.',
    points: ['하나도 쓰지 않은 역은 하나당 +4점입니다.', '승차권과 종국'],
  },
  {
    figure: 'ticket',
    title: '승차권에는 두 도시와 점수가 적혀 있습니다. 자신의 노선 (역으로 빌린 길 포함)으로 두 도시를 이으면 종국에 그 점수를 더하고, 잇지 못하면 뺍니다.',
    body: '시작할 때 사람마다 장거리 승차권 1장과 일반 승차권 3장을 받고 최소 2장을 남기며, 이후에는 한 번에 3장을 뽑아 최소 1장을 남깁니다.',
    points: [
      '누군가의 남은 객차가 2량 이하가 되면 모두가 한 턴씩 더 진행한 뒤 정산합니다.',
      '이어진 노선이 가장 긴 플레이어가 최장 간선 보너스 +',
      `를 받으며, 동점이면 모두 받습니다.${LONGEST_ROUTE_BONUS_POINTS}동점이면 차례로 비교: 완성한 승차권이 많은 쪽, 쓴 역이 적은 쪽, 최장 간선 보너스를 받은 쪽.`,
      '노선 점수:',
    ],
  },
];

export function Handbook({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="다시 시작 또는 설정 조정"
      subtitle={`알겠어요${Object.entries(ROUTE_LENGTH_POINTS)
        .map(([length, points]) => `${length} 의 승차권 ${points} 점`)
        .join(' · ')}`}
      size="xl"
      footer={
        <div className="flex justify-end">
          <Button onClick={onClose}>남은 작은 기차 (객차)</Button>
        </div>
      }
    >
      <div className="grid gap-3 md:grid-cols-2">
        {SECTIONS.map((section) => (
          <section key={section.title} className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
            <div className="rounded-lg bg-black/25 px-3 py-2" aria-hidden="true">
              {FIGURES[section.figure]}
            </div>
            <h3 className="mt-3 mer-display text-base text-(--mer-paper-50)">{section.title}</h3>
            <p className="mt-1 text-xs leading-6 text-(--mer-paper-200)">{section.body}</p>
            <ul className="mt-2 grid gap-1 text-[11px] leading-5 text-(--mer-paper-400)">
              {section.points.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-(--mer-brass-400)/70" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Modal>
  );
}
