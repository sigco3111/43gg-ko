import type {
  DifficultyDef,
  EnemyArchetypeId,
  EnemyIntent,
  ForgeDifficulty,
  OrbDef,
  OrbTypeId,
  PegKind,
  RelicDef,
  RelicId,
  StageDef,
} from './types.ts';

export const WORLD_W = 540;
export const WORLD_H = 680;
export const LAUNCHER_X = WORLD_W / 2;
export const LAUNCHER_Y = 158;
export const BOARD_LEFT = 24;
export const BOARD_RIGHT = WORLD_W - 24;
export const BOARD_TOP = 148;
export const BOARD_BOTTOM = 656;
export const CRUCIBLE_Y = 638;

export const CAMPAIGN_STAGE_COUNT = 6;

export const DIFFICULTY_ORDER: ReadonlyArray<ForgeDifficulty> = [
  'casual',
  'standard',
  'master',
];

export const DIFFICULTY_DEFS: Record<ForgeDifficulty, DifficultyDef> = {
  casual: {
    id: 'casual',
    name: '온화한 불',
    tagline: '화로 중심 90 HP · 발당 송풍 3회 · 적 기세 완만',
    startHp: 90,
    baseBellowsCharges: 3,
    enemyHpScale: 0.82,
    enemyDmgScale: 0.78,
    scoreMult: 0.9,
  },
  standard: {
    id: 'standard',
    name: '이글거리는 불',
    tagline: '화로 중심 75 HP · 발당 송풍 2회 · 표준 곡선',
    startHp: 75,
    baseBellowsCharges: 2,
    enemyHpScale: 1.0,
    enemyDmgScale: 1.0,
    scoreMult: 1.0,
  },
  master: {
    id: 'master',
    name: '겁화',
    tagline: '화로 중심 60 HP · 강적 고압 · 점수 1.35배',
    startHp: 60,
    baseBellowsCharges: 2,
    enemyHpScale: 1.24,
    enemyDmgScale: 1.24,
    scoreMult: 1.35,
  },
};

export const PEG_META: Record<
  PegKind,
  {
    name: string;
    short: string;
    description: string;
    baseColor: string;
    litColor: string;
    rimColor: string;
    radius: number;
    basePower: number;
  }
> = {
  bronze: {
    name: '청동 못',
    short: '충전',
    description: '부딪힌 뒤 달아올라 충전되며, 이번 탄환의 기본 단련 피해를 누적합니다.',
    baseColor: '#5C4B3E',
    litColor: '#F59E0B',
    rimColor: '#C2956B',
    radius: 11.5,
    basePower: 4,
  },
  crit: {
    name: '금방울 치명 못',
    short: '치명타 ×2',
    description: '맑은 편종을 울려 이번 발 최종 일제 사격을 2배 치명타 상태로 만듭니다.',
    baseColor: '#B45309',
    litColor: '#FDE047',
    rimColor: '#FBBF24',
    radius: 13.5,
    basePower: 7,
  },
  mult: {
    name: '불북 배율 못',
    short: '배율 +0.5',
    description: '한 번 울릴 때마다 이번 발 총 배율이 +0.5x 오르며, 콤보를 눈덩이처럼 불리는 핵심입니다.',
    baseColor: '#9A3412',
    litColor: '#FB923C',
    rimColor: '#F97316',
    radius: 13,
    basePower: 5,
  },
  bomb: {
    name: '붉은 약 폭렬 못',
    short: '폭파',
    description: '주변 92px 안의 모든 못을 순간 폭발시키고, 범위 폭발 화염 피해 18을 더합니다.',
    baseColor: '#991B1B',
    litColor: '#FF4D4D',
    rimColor: '#F87171',
    radius: 13.5,
    basePower: 8,
  },
  wind: {
    name: '바람결 회오리 못',
    short: '송풍 +1',
    description: '쇠공을 강하게 위로 띄우고 곧바로 「송풍 자기 충격」 충전을 1회 회복합니다.',
    baseColor: '#0F766E',
    litColor: '#2DD4BF',
    rimColor: '#5EEAD4',
    radius: 13,
    basePower: 4,
  },
  prism: {
    name: '분광 프리즘 못',
    short: '분열',
    description: '닿는 즉시 빠른 자(子) 쇠공이 갈라져 나와, 두 배의 충돌로 콤보를 미친 듯이 쌓습니다.',
    baseColor: '#3730A3',
    litColor: '#818CF8',
    rimColor: '#A5B4FC',
    radius: 13,
    basePower: 5,
  },
  shield: {
    name: '모루 보호막 못',
    short: '보호막 +5',
    description: '부딪힐 때마다 화로 중심에 보호막 5를 단련하여 적의 강타를 든든하게 막습니다.',
    baseColor: '#1E40AF',
    litColor: '#60A5FA',
    rimColor: '#93C5FD',
    radius: 12.5,
    basePower: 3,
  },
};

export const ORB_DEFS: Record<OrbTypeId, OrbDef> = {
  iron_core: {
    id: 'iron_core',
    name: '붉은 쇠알',
    tag: '균형 강타',
    description: '고전적인 단련 탄환으로 손맛이 묵직하며, 치명타 발동 시 기본 피해 +10을 추가로 붙입니다.',
    baseDamage: 6,
    critBonus: 10,
    gravityScale: 1.0,
    bounciness: 0.84,
    radius: 10.5,
    color: '#E85D26',
    coreColor: '#FDE68A',
    aoe: false,
  },
  twin_spark: {
    id: 'twin_spark',
    name: '자모 쌍성탄',
    tag: '이중 탄',
    description: '한 번 발사로 달군 쇠 자모탄 두 개를 동시에 던져 화로 전체에 콤보를 쉽게 깝니다.',
    baseDamage: 4,
    critBonus: 6,
    gravityScale: 0.96,
    bounciness: 0.86,
    radius: 9.2,
    color: '#F59E0B',
    coreColor: '#FEF9C3',
    aoe: false,
  },
  thunder_mag: {
    id: 'thunder_mag',
    name: '인뢰 자석탄',
    tag: '자기 흡인 광역 피해',
    description: '비행 중 가까운 미점등 못을 자력으로 끌어당기며, 일제 사격이 낙뢰가 되어 적 전체를 타격합니다.',
    baseDamage: 5,
    critBonus: 8,
    gravityScale: 0.92,
    bounciness: 0.85,
    radius: 10.2,
    color: '#0EA5E9',
    coreColor: '#E0F2FE',
    aoe: true,
  },
  meteor_pierce: {
    id: 'meteor_pierce',
    name: '운철 관통탄',
    tag: '관통 중압',
    description: '처음 4번의 충돌은 못을 그대로 관통해 되돌아오지 않으므로 깊은 곳의 금방울과 폭렬 못으로 곧장 파고듭니다.',
    baseDamage: 8,
    critBonus: 12,
    gravityScale: 1.12,
    bounciness: 0.78,
    radius: 11.2,
    color: '#D97706',
    coreColor: '#FEF3C7',
    aoe: false,
  },
  blast_cinder: {
    id: 'blast_cinder',
    name: '염폭 화약탄',
    tag: '연쇄 폭파',
    description: '못 4개를 칠 때마다 자체에서 뜨거운 기류를 폭발시켜 주변 못에 불을 붙이고 적진에 광역 피해를 줍니다.',
    baseDamage: 5,
    critBonus: 8,
    gravityScale: 1.02,
    bounciness: 0.82,
    radius: 10.8,
    color: '#DC2626',
    coreColor: '#FECACA',
    aoe: true,
  },
  frost_echo: {
    id: 'frost_echo',
    name: '한상 부유탄',
    tag: '느린 낙하 공격 감소',
    description: '저중력으로 가볍게 떠다녀 송풍 컨트롤이 쉽고, 명중하면 대상을 서리로 얼려 다음 턴 공격을 절반으로 줍니다.',
    baseDamage: 5,
    critBonus: 8,
    gravityScale: 0.68,
    bounciness: 0.9,
    radius: 10.2,
    color: '#14B8A6',
    coreColor: '#CCFBF1',
    aoe: false,
  },
  bell_chime: {
    id: 'bell_chime',
    name: '금종 공명탄',
    tag: '음파 공진',
    description: '부딪힐 때마다 가까운 미점등 못 1개를 함께 울려 콤보와 배율이 매우 빠르게 오릅니다.',
    baseDamage: 5,
    critBonus: 10,
    gravityScale: 0.95,
    bounciness: 0.88,
    radius: 10.5,
    color: '#EAB308',
    coreColor: '#FEF9C3',
    aoe: false,
  },
  crimson_leech: {
    id: 'crimson_leech',
    name: '담금질 사이펀탄',
    tag: '흡혈 지속',
    description: '이번 발 일제 사격 피해의 15%를 열 흐름으로 바꿔 화로 중심 체력을 회복하며, 장기전에 좋습니다.',
    baseDamage: 6,
    critBonus: 8,
    gravityScale: 0.98,
    bounciness: 0.85,
    radius: 10.2,
    color: '#E11D48',
    coreColor: '#FFE4E6',
    aoe: false,
  },
};

export const ORB_LIST: ReadonlyArray<OrbDef> = Object.values(ORB_DEFS);

export const RELIC_DEFS: Record<RelicId, RelicDef> = {
  bellows_heart: {
    id: 'bellows_heart',
    name: '송풍의 심장',
    tag: '조작 강화',
    description: '발마다 쇠공의 처음 「송풍 자기 충격」 충전 상한이 +1 늘어납니다.',
  },
  double_anvil: {
    id: 'double_anvil',
    name: '쌍모루 보호벽',
    tag: '안정 방어',
    description: '매 턴 시작 시 화로 중심에 보호막 7을 자동으로 단련합니다.',
  },
  ember_chain: {
    id: 'ember_chain',
    name: '불꽃 사슬 공명',
    tag: '콤보 배율',
    description: '한 발의 콤보가 10회에 이를 때마다 최종 피해 배율이 추가로 +0.6x 오릅니다.',
  },
  crucible_magnet: {
    id: 'crucible_magnet',
    name: '금동이 유도',
    tag: '바닥 폭발',
    description: '화로 바닥 불꽃 금동이가 35% 넓어지며, 쇠공이 금동이에 들어가면 일제 사격 피해가 추가로 +50% 됩니다.',
  },
  spark_rebound: {
    id: 'spark_rebound',
    name: '바닥 반동',
    tag: '목숨 이어 콤보',
    description: '발마다 화로 바닥으로 처음 떨어진 쇠공이 자동으로 강하게 한 번 튕겨 올라 못판으로 돌아갑니다.',
  },
  crit_resonance: {
    id: 'crit_resonance',
    name: '금방울 합창',
    tag: '치명타 연계',
    description: '금방울 치명 못을 울리면 추가로 보호막 +5를 얻고 송풍 충전 1회를 회복합니다.',
  },
  powder_keg: {
    id: 'powder_keg',
    name: '유황 화약',
    tag: '폭파 전문',
    description: '폭렬 못과 염폭탄의 폭발 반경이 +35%, 폭발 피해가 추가로 +14 됩니다.',
  },
  heavy_quench: {
    id: 'heavy_quench',
    name: '담금질 재단련',
    tag: '패널 직접 피해',
    description: '모든 탄환이 못에 부딪힐 때마다 기본 피해가 추가로 +2 됩니다.',
  },
  prism_bloom: {
    id: 'prism_bloom',
    name: '프리즘 만개',
    tag: '분열 폭풍',
    description: '전투를 시작할 때마다 추가로 청동 못 2개가 분광 프리즘 못으로 바뀝니다.',
  },
  phoenix_ash: {
    id: 'phoenix_ash',
    name: '열반 화로 재',
    tag: '절체절명 방어',
    description: '판마다 처음으로 화로 중심이 위태로워 0이 되는 순간 즉시 체력 35%를 회복하고 적의 보호막을 부숩니다.',
  },
  overheat_core: {
    id: 'overheat_core',
    name: '과열 화로 심장',
    tag: '고콤보 폭발',
    description: '한 발의 콤보가 14회를 넘으면 이후 부딪힐 때마다 주는 기본 피해가 두 배가 됩니다.',
  },
  master_smith: {
    id: 'master_smith',
    name: '마스터 망치 인장',
    tag: '기류 화상',
    description: '「송풍 자기 충격」을 직접 쓸 때마다 현재 고정된 적에게 화상 피해 14를 바로 줍니다.',
  },
};

export const RELIC_LIST: ReadonlyArray<RelicDef> = Object.values(RELIC_DEFS);

export interface EnemyArchetypeDef {
  id: EnemyArchetypeId;
  name: string;
  role: string;
  baseHp: number;
  radius: number;
  color: string;
  accent: string;
  intents: EnemyIntent[];
}

export const ENEMY_DEFS: Record<EnemyArchetypeId, EnemyArchetypeDef> = {
  cinder_mask: {
    id: 'cinder_mask',
    name: '회색 얼굴 나례 인형',
    role: '꾸준한 돌진',
    baseHp: 56,
    radius: 26,
    color: '#443630',
    accent: '#E85D26',
    intents: [
      { kind: 'attack', value: 8, label: '돌진 8' },
      { kind: 'defend', value: 8, label: '갑옷 들기 8' },
      { kind: 'heavy_attack', value: 12, label: '중망치 12' },
    ],
  },
  frost_weaver: {
    id: 'frost_weaver',
    name: '한상 괴뢰',
    role: '동결 못',
    baseHp: 64,
    radius: 25,
    color: '#1E3A4C',
    accent: '#38BDF8',
    intents: [
      { kind: 'freeze', value: 2, label: '동결 2못' },
      { kind: 'attack', value: 9, label: '서리 가시 9' },
      { kind: 'freeze', value: 3, label: '한파 3못' },
    ],
  },
  bronze_guard: {
    id: 'bronze_guard',
    name: '철벽 진수',
    role: '중방패 느린 망치',
    baseHp: 88,
    radius: 29,
    color: '#3A3A38',
    accent: '#D97706',
    intents: [
      { kind: 'defend', value: 14, label: '철벽 14' },
      { kind: 'heavy_attack', value: 15, label: '충격 15' },
      { kind: 'attack', value: 9, label: '충돌 9' },
    ],
  },
  ember_archer: {
    id: 'ember_archer',
    name: '요화 궁 인형',
    role: '고피해 점사',
    baseHp: 52,
    radius: 23,
    color: '#4C1D24',
    accent: '#FB7185',
    intents: [
      { kind: 'attack', value: 11, label: '화살 11' },
      { kind: 'heavy_attack', value: 16, label: '관일 16' },
    ],
  },
  mirror_warden: {
    id: 'mirror_warden',
    name: '동경 제관',
    role: '지속 보호',
    baseHp: 74,
    radius: 26,
    color: '#1F3D36',
    accent: '#2DD4BF',
    intents: [
      { kind: 'heal', value: 14, label: '보수 14' },
      { kind: 'attack', value: 10, label: '작열광 10' },
      { kind: 'defend', value: 12, label: '동막 12' },
    ],
  },
  taotie_boss: {
    id: 'taotie_boss',
    name: '현철 도철',
    role: '종막 거수 · 2단계',
    baseHp: 240,
    radius: 38,
    color: '#2B1918',
    accent: '#F59E0B',
    intents: [
      { kind: 'attack', value: 13, label: '화염 삼킴 13' },
      { kind: 'freeze', value: 3, label: '검은 서리 3못' },
      { kind: 'defend', value: 18, label: '현갑 18' },
      { kind: 'heavy_attack', value: 21, label: '분궁 21' },
    ],
  },
};

export const STAGE_DEFS: ReadonlyArray<StageDef> = [
  {
    index: 0,
    act: 1,
    name: '숯불 첫 점화',
    subtitle: '제1막 · 시련 워밍업 화로',
    layoutKind: 'hearth',
    enemies: ['cinder_mask'],
  },
  {
    index: 1,
    act: 1,
    name: '쌍륜 동공방',
    subtitle: '제1막 · 회전 동봉과 폭렬 못',
    layoutKind: 'twin_mills',
    enemies: ['cinder_mask', 'ember_archer'],
  },
  {
    index: 2,
    act: 2,
    name: '별고리 금고',
    subtitle: '제2막 · 궤도 순회 금방울 진',
    layoutKind: 'vault_ring',
    enemies: ['bronze_guard', 'mirror_warden'],
  },
  {
    index: 3,
    act: 2,
    name: '한상 천장',
    subtitle: '제2막 · 얼음 깨기와 양면 협공',
    layoutKind: 'frost_arch',
    enemies: ['frost_weaver', 'ember_archer'],
  },
  {
    index: 4,
    act: 3,
    name: '백련 바람개비',
    subtitle: '제3막 · 회오리 콤보 대용광로',
    layoutKind: 'wheel_forge',
    enemies: ['bronze_guard', 'frost_weaver', 'mirror_warden'],
  },
  {
    index: 5,
    act: 3,
    name: '녹은 금 하늘',
    subtitle: '제3막 종장 · 현철 도철',
    layoutKind: 'taotie_kiln',
    enemies: ['taotie_boss'],
    isBoss: true,
  },
];

export const ACT_NAMES: Record<1 | 2 | 3, string> = {
  1: '제1막 · 초화방',
  2: '제2막 · 서리 구리전',
  3: '제3막 · 녹은 금 천장',
};
