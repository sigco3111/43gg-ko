import {
  coordKey,
  featureDirections,
  type Action,
  type ExpansionId,
  type FeatureKind,
  type FigureKind,
  type GameEvent,
  type Pending,
  type TileCatalog,
} from '../engine/index.ts';
import type { ClientView, PlayerColor } from './types.ts';

export type ModuleId = Exclude<ExpansionId, 'BASE'>;

export const EXPANSION_INFO: Record<ModuleId, { name: string; hint: string }> = {
  STREAM: { name: '시냇물 시작', hint: '먼저 강줄기 타일 12장으로 시냇물 하나를 깐 뒤 평소처럼 타일을 뽑습니다' },
  HERMIT: { name: '은자와 정원', hint: '사람마다 은자 한 명이 더 생기며, 사찰이나 정원에만 들어가고 미리 불러들여 점수를 낼 수 있습니다' },
  PAVILIONS: { name: '찻집과 종루', hint: '찻집은 역참길에, 종루는 성에 점수를 더하고, 대장 한 명은 2인으로 칩니다' },
  MARKETS: { name: '시장과 장인', hint: '성을 완성하면 술, 곡식, 비단을 얻습니다. 장인은 타일을 하나 더 놓고, 소는 밭에 점수를 더합니다' },
  KITES: { name: '종이연', hint: '종이연 타일을 놓을 때 수하가 바람을 타고 1~3칸 날아 다른 곳에 내릴 수 있습니다' },
  COURIERS: { name: '역사 밀서', hint: '두 번째 점수 말 역사는 5의 배수 칸에 멈추면 밀서를 하나 뜯습니다' },
  CROSSINGS: { name: '나루', hint: '호수 위의 나룻배가 역참길을 이어 주며 이후 옮길 수도 있습니다' },
  SILVER: { name: '은 창고', hint: '은 창고가 은괴를 내놓고, 지형이 완성되면 다수 쪽에 돌아가며 종국에 점수로 바꿉니다' },
  OMENS: { name: '복성과 살성', hint: '복성은 지형 타일마다 1점을 더하고, 살성은 점수를 절반으로 줍니다' },
  BROKERS: { name: '중개인', hint: '중개인을 다른 사람의 점수 칸에 걸면 상대가 점수를 얻을 때 당신이 절반을 나눠 받습니다' },
  BANNERS: { name: '호령기', hint: '호령기 타일은 모두가 같은 종류의 수하를 증원하거나 철수하게 합니다' },
};

/** How the setup screen groups the modules: by what they change. */
export const MODULE_GROUPS: ReadonlyArray<{ label: string; modules: readonly ModuleId[] }> = [
  { label: '지형', modules: ['STREAM', 'CROSSINGS', 'SILVER', 'KITES'] },
  { label: '인물', modules: ['HERMIT', 'PAVILIONS', 'MARKETS'] },
  { label: '점수', modules: ['COURIERS', 'BROKERS', 'OMENS', 'BANNERS'] },
];

export const MAGIC_NAMES = { MAGE: '복성', WITCH: '살성' } as const;

export const COLOR_HEX: Record<PlayerColor, string> = {
  RED: '#d63b2f',
  BLUE: '#2f6fd6',
  GREEN: '#2f9e44',
  YELLOW: '#f2c230',
  BLACK: '#2b2b2b',
  PINK: '#e46fb4',
};

export const COLOR_NAMES: Record<PlayerColor, string> = {
  RED: '빨강',
  BLUE: '파랑',
  GREEN: '초록',
  YELLOW: '노랑',
  BLACK: '검정',
  PINK: '분홍',
};

export const FIGURE_NAMES: Record<FigureKind, string> = {
  MEEPLE: '수하',
  LARGE: '대장',
  ABBOT: '은자',
  BUILDER: '장인',
  PIG: '소',
};

export const FEATURE_NAMES: Record<FeatureKind, string> = {
  CITY: '성',
  ROAD: '역참길',
  FIELD: '밭',
  MONASTERY: '사찰',
  GARDEN: '정원',
  RIVER: '강줄기',
};

export const GOOD_NAMES = { WINE: '술', WHEAT: '곡', CLOTH: '실' } as const;

/** The eight sealed letters of 驿使密函 (numbered 1–8 in the engine). */
export const MESSAGE_TEXT: Record<number, string> = {
  1: '당신의 수하가 있는 역참길을 골라 종국 방식으로 먼저 한 번 점수를 냅니다 (수하는 거두지 않음)',
  2: '당신의 수하가 있는 성을 골라 종국 방식으로 먼저 한 번 점수를 냅니다 (수하는 거두지 않음)',
  3: '당신의 수하가 있는 사찰을 골라 종국 방식으로 먼저 한 번 점수를 냅니다 (수하는 거두지 않음)',
  4: '즉시 타일을 한 장 더 뽑아 한 턴을 온전히 더 진행합니다',
  5: '당신의 수하가 있는 성에서 깃발마다 2점입니다',
  6: '성 안의 당신의 수하마다 2점입니다',
  7: '밭 안의 당신의 수하마다 2점입니다',
  8: '당신의 수하 한 명을 고르세요: 그가 있는 지형에서 당신이 다수라면 종국 방식으로 점수를 내고 거둡니다',
};

const DIR_NAMES = ['북', '동', '남', '서'];

export interface LabelContext {
  view: ClientView;
  names: string[];
  cat: TileCatalog;
}

export function featureKindAt(ctx: LabelContext, x: number, y: number, feature: number): FeatureKind | null {
  const p = ctx.view.board.tiles[coordKey(x, y)];
  return p ? (ctx.cat.tiles[p.tileId]?.features[feature]?.kind ?? null) : null;
}

function featureLabel(ctx: LabelContext, x: number, y: number, feature: number): string {
  const kind = featureKindAt(ctx, x, y, feature);
  return kind ? FEATURE_NAMES[kind] : `지형 ${feature}`;
}

function figureLabel(ctx: LabelContext, id: number | undefined): string {
  const f = ctx.view.figures.find((g) => g.id === id);
  if (!f) return `말 #${id}`;
  return `${featureLabel(ctx, f.x, f.y, f.feature)} (${f.x}, ${f.y}) 의${FIGURE_NAMES[f.kind]}`;
}

function pierLabel(ctx: LabelContext, x: number, y: number, feature: number): string {
  const p = ctx.view.board.tiles[coordKey(x, y)];
  if (!p) return String(feature);
  return featureDirections(ctx.cat, p, feature)
    .map((d) => DIR_NAMES[d])
    .join('');
}

export function describeAction(a: Action, ctx: LabelContext): string {
  switch (a.type) {
    case 'PLACE_ROBBER':
      return `중개인을 점수 칸에 걸기 ${a.space}（${ctx.names
        .filter((_, i) => {
          const p = ctx.view.players[i];
          return i !== a.player && (p.score % 50 === a.space || p.messengerScore % 50 === a.space);
        })
        .join('、')}）`;
    case 'KEEP_ROBBER':
      return '중개인을 제자리에 두기';
    case 'PLACE_TILE':
      return `타일 놓기 (${a.x}, ${a.y}) 회전 ${a.rotation}°`;
    case 'PLACE_MAGIC':
      return `${MAGIC_NAMES[a.figure]} → ${featureLabel(ctx, a.x, a.y, a.feature)} (${a.x}, ${a.y})`;
    case 'REMOVE_MAGIC':
      return `치우기${MAGIC_NAMES[a.figure]}(갈 수 있는 지형 없음)`;
    case 'PLACE_GOLD':
      return `두 번째 은괴를 놓는 곳 (${a.x}, ${a.y})`;
    case 'PLACE_FIGURE':
    {
      const { x, y } = ctx.view.turn.part;
      const where = pierLabel(ctx, x, y, a.feature);
      const side = /^[북동남서]+$/.test(where) ? `（${where}쪽)` : '';
      return `${FIGURE_NAMES[a.kind]} → ${featureLabel(ctx, x, y, a.feature)}${side}`;
    }
    case 'FLY':
      return `하게${FIGURE_NAMES[a.kind]}종이연을 타고 날아가기`;
    case 'LAND': {
      const p = ctx.view.pending;
      return p?.type === 'LAND' ? `착지:${featureLabel(ctx, p.x, p.y, a.feature)}` : '착지';
    }
    case 'RECALL_ABBOT':
      return '은자를 불러들이고 즉시 점수 내기';
    case 'SKIP_FIGURE':
      return '이번 턴 보내지 않기';
    case 'PLACE_FERRY':
    case 'MOVE_FERRY': {
      const p = ctx.view.pending;
      if (!p || (p.type !== 'PLACE_FERRY' && p.type !== 'MOVE_FERRY')) return '나룻배';
      const fr = ctx.view.board.ferries.find((f) => f.x === p.x && f.y === p.y);
      const same = fr && ((fr.a === a.a && fr.b === a.b) || (fr.a === a.b && fr.b === a.a));
      const label = `${pierLabel(ctx, p.x, p.y, a.a)} ↔ ${pierLabel(ctx, p.x, p.y, a.b)}`;
      return a.type === 'MOVE_FERRY' && same ? `나룻배 머무는 곳 ${label}` : `나룻배가 나루터를 연결 ${label}`;
    }
    case 'CHOOSE_SCORE_FIGURE':
      return a.figure === 'SCORE' ? '점수 말 옮기기' : '역사 옮기기';
    case 'PICK_GOLD':
      return `가져가기 (${a.x}, ${a.y}) 위의 은괴`;
    case 'CHOOSE_VICTIM':
      return `에서 ${ctx.names[a.victim] ?? a.victim} 그곳에서 나누어`;
    case 'RESOLVE_MESSAGE':
      if (!a.perform) return '밀서를 뜯지 않고 2점 받기';
      return a.figureId !== undefined ? `밀서 뜯기:${figureLabel(ctx, a.figureId)}` : '밀서 뜯기';
    case 'CHOOSE_CROP_MODE':
      return a.mode === 'ADD' ? '증원: 사람마다 같은 종류 수하를 하나 더 보낼 수 있음' : '철수: 사람마다 같은 종류 수하를 하나 거둬야 함';
    case 'CROP_ADD':
      return `에${figureLabel(ctx, a.nextTo)}옆에 하나 증원${FIGURE_NAMES[a.kind]}`;
    case 'CROP_SKIP':
      return '증원하지 않음';
    case 'CROP_REMOVE':
      return `거두기${figureLabel(ctx, a.figureId)}`;
  }
}

export function describePending(p: Pending, ctx: LabelContext): string {
  const who = ctx.names[p.player] ?? `플레이어 ${p.player + 1}`;
  switch (p.type) {
    case 'PLACE_ROBBER':
      return `${who} 중개인 걸기`;
    case 'PLACE_TILE':
      return `${who} 타일 놓기`;
    case 'MAGIC':
      return p.reason === 'SYMBOL' ? `${who} 복성 또는 살성 옮기기` : `${who} 복성과 살성은 떨어뜨려 놓아야 합니다`;
    case 'PLACE_GOLD':
      return `${who} 두 번째 은괴 놓기`;
    case 'FIGURE':
      return `${who} 수하 보내기`;
    case 'LAND':
      return `${who} 착지 지형 선택`;
    case 'PLACE_FERRY':
      return `${who} 나룻배 놓기`;
    case 'MOVE_FERRY':
      return `${who} 나룻배를 옮길 수 있음`;
    case 'SCORE_FIGURE':
      return `${who} 획득 ${p.points} 점: 어느 점수 말을 옮길지 선택`;
    case 'PICK_GOLD':
      return `${who} 은괴 가져가기`;
    case 'CHOOSE_VICTIM':
      return `${who} 나눌 대상 선택`;
    case 'MESSAGE':
      return `${who} 밀서 뜯기 제 ${p.message} 밀서 봉인:${MESSAGE_TEXT[p.message]}`;
    case 'CROP_MODE':
      return `${who} 호령 선택: 증원 또는 철수`;
    case 'CROP_ACTION':
      return p.mode === 'ADD' ? `${who} 수하를 하나 증원할 수 있음` : `${who} 수하를 하나 거둬야 함`;
  }
}

export function describeEvent(e: GameEvent, ctx: Omit<LabelContext, 'view'>): string | null {
  const who = (i: unknown) => (typeof i === 'number' ? (ctx.names[i] ?? `플레이어 ${i + 1}`) : '');
  const list = (v: unknown) => (Array.isArray(v) ? v.map(who).join('、') : '');
  const feature = (k: unknown) => FEATURE_NAMES[k as FeatureKind] ?? String(k);
  switch (e.type) {
    case 'GAME_STARTED':
      return '게임 시작';
    case 'TILE_DRAWN':
      return null;
    case 'TILE_DISCARDED':
      return `${who(e.player)} 놓을 수 없는 타일을 뽑으면 버리고 다시 뽑습니다`;
    case 'TILE_PLACED':
      return `${who(e.player)} 에 (${e.x}, ${e.y}) 타일 놓기`;
    case 'FIGURE_PLACED':
      return `${who(e.player)} 보냄${FIGURE_NAMES[e.kind as FigureKind] ?? e.kind}`;
    case 'FIGURE_RETURNED':
      return null;
    case 'FEATURE_COMPLETED':
      return `${feature(e.kind)}완성 (${e.tiles} 장,${e.points} 점)${Array.isArray(e.owners) && e.owners.length ? `：${list(e.owners)}` : ''}`;
    case 'POINTS':
      return `${who(e.player)} +${e.points} 점${e.figure === 'MESSENGER' ? '(역사)' : ''}`;
    case 'ROBBER_PLACED':
      return `${who(e.player)} 중개인을 점수 칸에 걸기 ${e.space}`;
    case 'ROBBER_STOLE':
      return `${who(e.player)} 의 중개인이 ${who(e.victim)} 에서 얻은 점수 ${e.points} 점`;
    case 'ROBBER_MOVED_ALONG':
      return null;
    case 'MAGIC_PLACED':
    case 'MAGIC_MOVED':
      return `${who(e.player)} 이동함${e.figure === 'WITCH' ? '살성' : '복성'}`;
    case 'MAGIC_REMOVED':
      return `${e.figure === 'WITCH' ? '살성' : '복성'}지도를 벗어남`;
    case 'MAGIC_NO_TARGET':
      return '복성/살성이 갈 지형이 없음';
    case 'GOLD_PLACED':
      return `${who(e.player)} 은괴 놓기`;
    case 'GOLD_TAKEN':
      return `${who(e.player)} 은괴 하나를 얻음`;
    case 'GOLD_DISCARDED':
      return `${e.ingots} 개의 주인 없는 은괴가 회수됨`;
    case 'FLIGHT':
      return `${who(e.player)} 의 종이연이 날아감 ${e.distance} 칸${e.canLand ? '' : ', 내릴 곳 없음'}`;
    case 'ABBOT_RECALLED':
      return `${who(e.player)} 은자를 불러들임 (${e.points} 점)`;
    case 'FERRY_PLACED':
      return `${who(e.player)} 나룻배 놓기`;
    case 'FERRY_MOVED':
      return `${who(e.player)} 나룻배 옮기기`;
    case 'FERRY_KEPT':
      return null;
    case 'GOODS_TAKEN':
      return `${who(e.player)} 얻은 물품:${GOOD_NAMES[e.good as keyof typeof GOOD_NAMES] ?? e.good}`;
    case 'MESSAGE_DRAWN':
      return `${who(e.player)} 밀서 뜯기 제 ${e.message} 밀서 봉인`;
    case 'MESSAGE_RESOLVED':
      return `${who(e.player)} ${e.performed ? '밀서대로 행동' : '밀서를 포기하고 2점 받기'}`;
    case 'CROP_CIRCLE':
      return `호령기:${e.mode === 'ADD' ? '증원' : '철수'}`;
    case 'BUILDER_EXTRA_TILE':
      return `${who(e.player)} 의 장인이 타일을 한 장 더 놓음`;
    case 'GAME_END_REACHED':
      return '타일이 모두 소진되어 종국 정산을 시작합니다';
    case 'FINAL_FEATURE':
      return Array.isArray(e.owners) && e.owners.length ? `종국:${feature(e.kind)} ${e.points} 점 → ${list(e.owners)}` : null;
    case 'GAME_OVER':
      return `게임 종료, 승자:${list(e.winners)}`;
    default:
      return e.type;
  }
}
