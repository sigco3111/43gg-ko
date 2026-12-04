import type {
  AchievementId,
  AscensionNodeId,
  AutomatorActionId,
  AutomatorConditionId,
  AutomatorPresetId,
  AutomatorRule,
  CameraPresetId,
  CrucibleChamberId,
  DirectiveId,
  EraIndex,
  ModuleTypeId,
  OrbitalRingId,
  RingGearMode,
} from './types.ts';

export interface OrbitalRingDef {
  id: OrbitalRingId;
  index: number;
  name: string;
  shortName: string;
  subtitle: string;
  unlockCost: number;
  baseUpgradeCost: number;
  costGrowth: number;
  /** Base Meridian strike payout at Lv.1 */
  baseYield: number;
  /** Base angular speed in radians/sec */
  baseOmega: number;
  /** Normalized radius fraction [0.24 .. 0.76] & 3D world radius */
  radiusFrac: number;
  worldRadius: number;
  /** 3D Gyroscopic inclination angles in radians when gimbal3dMode is active */
  tiltX: number;
  tiltZ: number;
  colorHex: string;
  glowHex: string;
}

export const ORBITAL_RINGS: readonly OrbitalRingDef[] = [
  {
    id: 'mercury',
    index: 0,
    name: '제1궤도 · 수성 신진자',
    shortName: '신진자',
    subtitle: '고주파 내환 탈진기로 기초 자오 박자와 통량 펌프를 다집니다',
    unlockCost: 0,
    baseUpgradeCost: 14,
    costGrowth: 1.22,
    baseYield: 1.6,
    baseOmega: 1.45,
    radiusFrac: 0.24,
    worldRadius: 1.72,
    tiltX: 0.26,
    tiltZ: -0.18,
    colorHex: '#D97706',
    glowHex: '#FBBF24',
  },
  {
    id: 'venus',
    index: 1,
    name: '제2궤도 · 태백 현륜',
    shortName: '태백',
    subtitle: '신진자와 3:2 배음 톱니비를 이루며 쌍요 입체 교차 연주를 해금합니다',
    unlockCost: 140,
    baseUpgradeCost: 180,
    costGrowth: 1.225,
    baseYield: 8.0,
    baseOmega: 0.98,
    radiusFrac: 0.37,
    worldRadius: 2.52,
    tiltX: -0.31,
    tiltZ: 0.22,
    colorHex: '#EAB308',
    glowHex: '#FEF08A',
  },
  {
    id: 'terra',
    index: 2,
    name: '제3궤도 · 선기 지의',
    shortName: '선기',
    subtitle: '청동록 비취 균형 자이로로 삼요 연주와 에테르 석출 코어를 구축합니다',
    unlockCost: 9500,
    baseUpgradeCost: 12000,
    costGrowth: 1.23,
    baseYield: 72,
    baseOmega: 0.6,
    radiusFrac: 0.5,
    worldRadius: 3.34,
    tiltX: 0.22,
    tiltZ: 0.34,
    colorHex: '#0D9488',
    glowHex: '#5EEAD4',
  },
  {
    id: 'mars',
    index: 3,
    name: '제4궤도 · 형혹 적륜',
    shortName: '형혹',
    subtitle: '중형 주사 관성 플라이휠로, 교차 충격이 방대한 별빛 통량을 방출합니다',
    unlockCost: 850000,
    baseUpgradeCost: 1050000,
    costGrowth: 1.235,
    baseYield: 820,
    baseOmega: 0.4,
    radiusFrac: 0.63,
    worldRadius: 4.18,
    tiltX: -0.27,
    tiltZ: -0.29,
    colorHex: '#DC2626',
    glowHex: '#FCA5A5',
  },
  {
    id: 'jupiter',
    index: 4,
    name: '제5궤도 · 세성 천관',
    shortName: '세성',
    subtitle: '외환 거대 황실 천관으로, 오요 공면 연주가 고차 특이점을 터뜨립니다',
    unlockCost: 480000000,
    baseUpgradeCost: 600000000,
    costGrowth: 1.24,
    baseYield: 52000,
    baseOmega: 0.27,
    radiusFrac: 0.76,
    worldRadius: 5.02,
    tiltX: 0.19,
    tiltZ: -0.24,
    colorHex: '#2563EB',
    glowHex: '#93C5FD',
  },
] as const;

export const RINGS_BY_ID: Record<OrbitalRingId, OrbitalRingDef> = {
  mercury: ORBITAL_RINGS[0],
  venus: ORBITAL_RINGS[1],
  terra: ORBITAL_RINGS[2],
  mars: ORBITAL_RINGS[3],
  jupiter: ORBITAL_RINGS[4],
};

export const RING_ORDER: readonly OrbitalRingId[] = [
  'mercury',
  'venus',
  'terra',
  'mars',
  'jupiter',
];

export interface RingGearModeDef {
  id: RingGearMode;
  label: string;
  shortLabel: string;
  effectText: string;
}

export const RING_GEAR_MODES: readonly RingGearModeDef[] = [
  {
    id: 'harmonic',
    label: '안정 중추 톱니비',
    shortLabel: '중추',
    effectText: '자오 산출 ×1.40 · 별빛 통량 ×1.35 · 회전 ×0.92',
  },
  {
    id: 'syzygy',
    label: '자기 위상 고정 톱니비',
    shortLabel: '위상 고정',
    effectText: '선도 궤도에 자기 결합 ×2.2 · 연주 판정 각도 +35%',
  },
  {
    id: 'blitz',
    label: '질속 성궁 순회 톱니비',
    shortLabel: '성궁 순회',
    effectText: '공전 각속도 ×1.38 · 십이성궁 통과 장치 효능 ×1.45',
  },
] as const;

export interface CrucibleChamberDef {
  id: CrucibleChamberId;
  name: string;
  shortName: string;
  accentHex: string;
  baseFluxCost: number;
  costGrowth: number;
  summary: string;
  formulaHint: string;
}

export const CRUCIBLE_CHAMBERS: readonly CrucibleChamberDef[] = [
  {
    id: 'fusion',
    name: '요화 융합 가마',
    shortName: '요화 융합',
    accentHex: '#F59E0B',
    baseFluxCost: 30,
    costGrowth: 1.95,
    summary: '별빛 통량을 항성 플라스마 흐름으로 압축해 모든 별궤도의 자오와 프리즘 별빛 산출을 지수적으로 증폭합니다.',
    formulaHint: '단계마다 독립 ×1.18 복합 별빛 배율 구역 제공',
  },
  {
    id: 'dilation',
    name: '시간 틈 곡률 가마',
    shortName: '시간 틈 곡률',
    accentHex: '#10B981',
    baseFluxCost: 40,
    costGrowth: 2.0,
    summary: '천구의 국소 중력장을 비틀어 모든 공전, 태엽 충전, 태엽 지능 폴링 주파수를 가속합니다.',
    formulaHint: '단계마다 전 궤도 회전 +6% · 태엽 축적 충전 +15% · 펄스 쿨다운 단축',
  },
  {
    id: 'crystallizer',
    name: '공진 결정화 가마',
    shortName: '공진 결정화',
    accentHex: '#06B6D4',
    baseFluxCost: 52,
    costGrowth: 2.05,
    summary: '합삭 연주 팩토리얼 파고와 별빛 통량 석출률을 증폭하며, 2단계를 채우면 화로 바닥에서 에테르 결정이 자발적으로 응결됩니다.',
    formulaHint: '단계마다 연주 배율 +10% · 통량 획득 +15% · Lv.2+ 에테르 자동 응축',
  },
] as const;

export const CRUCIBLE_BY_ID: Record<CrucibleChamberId, CrucibleChamberDef> = {
  fusion: CRUCIBLE_CHAMBERS[0],
  dilation: CRUCIBLE_CHAMBERS[1],
  crystallizer: CRUCIBLE_CHAMBERS[2],
};

export interface CameraPresetDef {
  id: CameraPresetId;
  label: string;
  hint: string;
}

export const CAMERA_PRESETS: readonly CameraPresetDef[] = [
  { id: 'overview', label: '전경 천구', hint: '고전적인 45° 혼천 전경으로 자유롭게 끌고 확대·축소할 수 있습니다' },
  { id: 'meridian', label: '자오 탈진', hint: '12시 황금 자오 레이저 문과 연주 교차를 가까이서 응시합니다' },
  { id: 'crucible', label: '에테르 별 화로', hint: '받침의 3상태 연금 별 화로와 에너지 도관으로 내려갑니다' },
  { id: 'zenith', label: '천구 내려다보기', hint: '정북이 위를 향한 수직 성반 부감으로, 십이성궁 배치에 알맞습니다' },
] as const;

export const ZODIAC_PALACES = [
  { index: 0, branch: '자', name: '현효 · 정북 자오' },
  { index: 1, branch: '축', name: '성기 · 북북동' },
  { index: 2, branch: '인', name: '석목 · 동북동' },
  { index: 3, branch: '묘', name: '대화 · 정동 춘분' },
  { index: 4, branch: '진', name: '수성 · 동남동' },
  { index: 5, branch: '사', name: '순미 · 남남동' },
  { index: 6, branch: '오', name: '순화 · 정남 천정' },
  { index: 7, branch: '미', name: '순수 · 남남서' },
  { index: 8, branch: '신', name: '실침 · 서남서' },
  { index: 9, branch: '유', name: '대량 · 정서 추분' },
  { index: 10, branch: '술', name: '강루 · 서북서' },
  { index: 11, branch: '해', name: '추자 · 북북서' },
] as const;

export interface ModuleDef {
  id: ModuleTypeId;
  name: string;
  shortName: string;
  unlockEra: EraIndex;
  baseCostLuminance: number;
  baseCostAether: number;
  accentHex: string;
  roleSummary: string;
  synergyHint: string;
}

export const MODULE_DEFS: readonly ModuleDef[] = [
  {
    id: 'prism',
    name: '집광 프리즘',
    shortName: '프리즘',
    unlockEra: 2,
    baseCostLuminance: 650,
    baseCostAether: 0,
    accentHex: '#F59E0B',
    roleSummary: '별이 이 궁을 스칠 때 자오선 별빛 산출의 24% (단계마다 +12%)를 즉시 굴절합니다',
    synergyHint: '인접한 프리즘이나 소리굽쇠가 하나 있을 때마다 굴절 배율이 추가로 +20%',
  },
  {
    id: 'mainspring',
    name: '태엽 증압륜',
    shortName: '증압',
    unlockEra: 2,
    baseCostLuminance: 1100,
    baseCostAether: 0,
    accentHex: '#EA580C',
    roleSummary: '모든 궤도 각속도가 단계마다 상시 +9% 오르며 자오 충돌과 궁 통과 빈도가 빨라집니다',
    synergyHint: '시간 틈 축적 닻과 인접하면 이 증압륜의 속도 보너스가 다시 ×1.20',
  },
  {
    id: 'resonator',
    name: '공명 소리굽쇠',
    shortName: '소리굽쇠',
    unlockEra: 2,
    baseCostLuminance: 1800,
    baseCostAether: 0,
    accentHex: '#0D9488',
    roleSummary: '별이 스칠 때 공진 충전이 쌓이고, 다음 합삭 연주 때 충전 한 겹마다 +10% 폭발 배율 구역을 줍니다',
    synergyHint: '단계를 올리면 소리굽쇠 충전 상한 (단계마다 +3 상한)과 한 번의 충전량이 함께 늘어납니다',
  },
  {
    id: 'lens',
    name: '중력 렌즈',
    shortName: '렌즈',
    unlockEra: 2,
    baseCostLuminance: 4200,
    baseCostAether: 0,
    accentHex: '#6366F1',
    roleSummary: '인접한 별을 동위상으로 자동 끌어당기고, 자오 연주 판정 범위를 단계마다 +1.8° 넓힙니다',
    synergyHint: '중력 렌즈를 2개 이상 설치하면 다성 자연 연주 확률이 크게 오릅니다',
  },
  {
    id: 'condenser',
    name: '에테르 승화기',
    shortName: '승화',
    unlockEra: 3,
    baseCostLuminance: 320000,
    baseCostAether: 0,
    accentHex: '#06B6D4',
    roleSummary: '별이 고속으로 스칠 때 희귀한 【에테르 결정】이 석출되고, 연주 에테르 드롭이 단계마다 +25%',
    synergyHint: '집광 프리즘과 인접하면 에테르 석출 효율이 두 배가 됩니다',
  },
  {
    id: 'chrono',
    name: '시간 틈 축적 닻',
    shortName: '시간 닻',
    unlockEra: 3,
    baseCostLuminance: 950000,
    baseCostAether: 5,
    accentHex: '#10B981',
    roleSummary: '온라인 플레이 중에도 초마다 +0.20초/단계의 태엽 축적을 추가로 충전해 펄스 오버클럭 가동을 뒷받침합니다',
    synergyHint: '동시에 태엽 축적 풀 용량 상한을 단계마다 +100초 올립니다',
  },
] as const;

export const MODULES_BY_ID: Record<ModuleTypeId, ModuleDef> = {
  prism: MODULE_DEFS[0],
  mainspring: MODULE_DEFS[1],
  resonator: MODULE_DEFS[2],
  lens: MODULE_DEFS[3],
  condenser: MODULE_DEFS[4],
  chrono: MODULE_DEFS[5],
};

export interface DirectiveDef {
  id: DirectiveId;
  name: string;
  era: EraIndex;
  costLuminance: number;
  costAether: number;
  description: string;
}

export const DIRECTIVES: readonly DirectiveDef[] = [
  {
    id: 'meridian_chime',
    name: '자오 황동 중추',
    era: 1,
    costLuminance: 320,
    costAether: 0,
    description: '모든 별궤도가 정북 자오선을 넘을 때의 기본 별빛 산출이 곧바로 ×1.6이 됩니다.',
  },
  {
    id: 'auto_impulse',
    name: '항동 탈진 진자',
    era: 1,
    costLuminance: 720,
    costAether: 0,
    description: '2.4초마다 자동으로 탈진기를 튕기고 유성 혜성을 자동 요격하며, 지능 【정밀 탈진 명령】을 활성화합니다.',
  },
  {
    id: 'quadrant_unlock_8',
    name: '팔방 성반 확장',
    era: 2,
    costLuminance: 28000,
    costAether: 0,
    description: '네 모서리 궁 (총 8개 성궁 슬롯)을 열고 이미 장착한 모든 모듈의 효능을 ×1.15로 만듭니다.',
  },
  {
    id: 'phase_coupler',
    name: '자기 위상 고정 실',
    era: 2,
    costLuminance: 95000,
    costAether: 0,
    description: '각 별고리에 위상 결합 자력을 주입해 별이 동기 각도로 자동으로 가까워지며 다요 연주가 잦아집니다.',
  },
  {
    id: 'syzygy_cascade',
    name: '합삭 팩토리얼 공명',
    era: 3,
    costLuminance: 3200000,
    costAether: 12,
    description: '연주 배율 공식에 1.28^(연주 수-1)이 추가로 곱해지며, 연주할 때마다 에테르 결정이 추가로 응결됩니다.',
  },
  {
    id: 'quadrant_unlock_12',
    name: '주천 십이궁 전개',
    era: 3,
    costLuminance: 35000000,
    costAether: 35,
    description: '12개 황도 성궁 슬롯을 모두 해금합니다. 12궁을 모두 채우면 전체 별빛 산출 ×2.0.',
  },
  {
    id: 'auto_architect',
    name: '고주파 차분 지능 코어',
    era: 3,
    costLuminance: 160000000,
    costAether: 75,
    description: '【태엽 지능】을 만편성 6개 논리 명령 궤도, 폴링 3배 속도로 확장하고 성궁 자동 장착과 자동 재주조를 해금합니다!',
  },
  {
    id: 'prime_ignition',
    name: '혼천 본원 특이점 점화',
    era: 4,
    costLuminance: 1_000_000_000_000,
    costAether: 360,
    description: '1조 별빛과 에테르 진수를 모아 중앙 천추 특이점을 점화하고 종장 【혼천귀일】을 달성합니다!',
  },
] as const;

export const DIRECTIVES_BY_ID: Record<DirectiveId, DirectiveDef> = {
  meridian_chime: DIRECTIVES[0],
  auto_impulse: DIRECTIVES[1],
  quadrant_unlock_8: DIRECTIVES[2],
  phase_coupler: DIRECTIVES[3],
  syzygy_cascade: DIRECTIVES[4],
  quadrant_unlock_12: DIRECTIVES[5],
  auto_architect: DIRECTIVES[6],
  prime_ignition: DIRECTIVES[7],
};

export interface AutomatorConditionDef {
  id: AutomatorConditionId;
  label: string;
  hasThreshold: boolean;
  thresholdUnit: string;
  thresholdOptions: readonly number[];
}

export const AUTOMATOR_CONDITIONS: readonly AutomatorConditionDef[] = [
  {
    id: 'always',
    label: '상시 무조건 (박마다 준비되면 확인)',
    hasThreshold: false,
    thresholdUnit: '',
    thresholdOptions: [0],
  },
  {
    id: 'milestone_affordable',
    label: '어느 별궤도든 【궤도 주파수 돌파】에 바로 도달할 수 있을 때',
    hasThreshold: false,
    thresholdUnit: '',
    thresholdOptions: [0],
  },
  {
    id: 'ring_roi_ready',
    label: '최고 가성비 (ROI) 별궤도를 살 수 있을 때',
    hasThreshold: false,
    thresholdUnit: '',
    thresholdOptions: [0],
  },
  {
    id: 'planets_near_meridian',
    label: '자오 금선 구역에 들어온 별이 ≥',
    hasThreshold: true,
    thresholdUnit: '개일 때',
    thresholdOptions: [1, 2, 3, 4],
  },
  {
    id: 'tension_above_pct',
    label: '태엽 축적 풀 잔량 비율이 ≥',
    hasThreshold: true,
    thresholdUnit: '%',
    thresholdOptions: [40, 60, 75, 90],
  },
  {
    id: 'tension_below_pct',
    label: '태엽 축적 풀 잔량 비율이 ≤',
    hasThreshold: true,
    thresholdUnit: '%',
    thresholdOptions: [10, 20, 35, 50],
  },
  {
    id: 'crucible_affordable',
    label: '별빛 통량이 【에테르 별 화로】를 승급하기에 충분할 때',
    hasThreshold: false,
    thresholdUnit: '',
    thresholdOptions: [0],
  },
  {
    id: 'stardust_ready',
    label: '재주조로 얻을 천추 성진이 ≥',
    hasThreshold: true,
    thresholdUnit: '성진',
    thresholdOptions: [2, 5, 12, 25],
  },
] as const;

export const AUTOMATOR_CONDITIONS_BY_ID: Record<
  AutomatorConditionId,
  AutomatorConditionDef
> = {
  always: AUTOMATOR_CONDITIONS[0],
  milestone_affordable: AUTOMATOR_CONDITIONS[1],
  ring_roi_ready: AUTOMATOR_CONDITIONS[2],
  planets_near_meridian: AUTOMATOR_CONDITIONS[3],
  tension_above_pct: AUTOMATOR_CONDITIONS[4],
  tension_below_pct: AUTOMATOR_CONDITIONS[5],
  crucible_affordable: AUTOMATOR_CONDITIONS[6],
  stardust_ready: AUTOMATOR_CONDITIONS[7],
};

export interface AutomatorActionDef {
  id: AutomatorActionId;
  label: string;
  unlockHint?: string;
}

export const AUTOMATOR_ACTIONS: readonly AutomatorActionDef[] = [
  { id: 'unlock_next_ring', label: '다음 미개방 별궤도를 자동으로 깨우기' },
  { id: 'buy_milestone_ring', label: '【궤도 주파수 돌파】 별궤도를 곧바로 저격' },
  { id: 'buy_best_roi_ring', label: '최적 Δ산출률/비용 (ROI) 순으로 승급' },
  {
    id: 'fire_perfect_impulse',
    label: '【정밀 탈진】 위상 고정 치명타 발동',
    unlockHint: '칙령 필요: 항동 탈진 진자 (또는 제2기)',
  },
  { id: 'trigger_supernova', label: '【초신성 붕괴 펄스】를 발동해 별들을 모으기' },
  { id: 'upgrade_lowest_crucible', label: '【에테르 별 화로】 반응가마를 균형 있게 승급' },
  { id: 'engage_overdrive_max', label: '가장 높은 【태엽 오버클럭】까지 올리기' },
  { id: 'fallback_overdrive_1x', label: '태엽을 【1× 상시 축적】으로 되돌리기' },
  {
    id: 'install_or_upgrade_zodiac',
    label: '황금 협동 도감에 따라 성궁 장착/승급',
    unlockHint: '제2기 진입 필요',
  },
  {
    id: 'auto_ascend',
    label: '【성반 재주조】 환생을 자동 실행',
    unlockHint: '칙령 필요: 고주파 차분 지능 코어 또는 환생 ≥1회',
  },
] as const;

export const AUTOMATOR_ACTIONS_BY_ID: Record<
  AutomatorActionId,
  AutomatorActionDef
> = {
  unlock_next_ring: AUTOMATOR_ACTIONS[0],
  buy_milestone_ring: AUTOMATOR_ACTIONS[1],
  buy_best_roi_ring: AUTOMATOR_ACTIONS[2],
  fire_perfect_impulse: AUTOMATOR_ACTIONS[3],
  trigger_supernova: AUTOMATOR_ACTIONS[4],
  upgrade_lowest_crucible: AUTOMATOR_ACTIONS[5],
  engage_overdrive_max: AUTOMATOR_ACTIONS[6],
  fallback_overdrive_1x: AUTOMATOR_ACTIONS[7],
  install_or_upgrade_zodiac: AUTOMATOR_ACTIONS[8],
  auto_ascend: AUTOMATOR_ACTIONS[9],
};

export interface AutomatorPresetDef {
  id: AutomatorPresetId;
  name: string;
  tagline: string;
  reserveRatio: number;
  rules: Array<{
    enabled: boolean;
    condition: AutomatorConditionId;
    threshold: number;
    action: AutomatorActionId;
  }>;
}

export const AUTOMATOR_PRESETS: readonly AutomatorPresetDef[] = [
  {
    id: 'breakthrough_sniper',
    name: '궤도 주파수 저격 · 정산 유파',
    tagline: '새 궤도와 Lv.10/25/50 질적 돌파를 우선 깨우고, 20% 풀을 보존하며 별 화로도 함께 담금질합니다',
    reserveRatio: 0.2,
    rules: [
      { enabled: true, condition: 'always', threshold: 0, action: 'unlock_next_ring' },
      { enabled: true, condition: 'milestone_affordable', threshold: 0, action: 'buy_milestone_ring' },
      { enabled: true, condition: 'crucible_affordable', threshold: 0, action: 'upgrade_lowest_crucible' },
      { enabled: true, condition: 'ring_roi_ready', threshold: 0, action: 'buy_best_roi_ring' },
      { enabled: true, condition: 'planets_near_meridian', threshold: 2, action: 'fire_perfect_impulse' },
      { enabled: false, condition: 'always', threshold: 0, action: 'install_or_upgrade_zodiac' },
    ],
  },
  {
    id: 'syzygy_detonator',
    name: '합삭 위상 고정 · 폭발 유파',
    tagline: '초신성 붕괴 모으기 + 쌍성 자오 정밀 탈진 + 75%/20% 태엽 이력 오버클럭 펄스를 자동 발동합니다',
    reserveRatio: 0.2,
    rules: [
      { enabled: true, condition: 'always', threshold: 0, action: 'trigger_supernova' },
      { enabled: true, condition: 'planets_near_meridian', threshold: 2, action: 'fire_perfect_impulse' },
      { enabled: true, condition: 'tension_above_pct', threshold: 75, action: 'engage_overdrive_max' },
      { enabled: true, condition: 'tension_below_pct', threshold: 20, action: 'fallback_overdrive_1x' },
      { enabled: true, condition: 'crucible_affordable', threshold: 0, action: 'upgrade_lowest_crucible' },
      { enabled: true, condition: 'ring_roi_ready', threshold: 0, action: 'buy_best_roi_ring' },
    ],
  },
  {
    id: 'handsfree_overclock',
    name: '전체 자동 · 한가 유파',
    tagline: '50% 풀을 보존하며 프리즘+소리굽쇠 협동 성궁을 자동 구축하고 별 화로 담금질과 가성비 승급을 자동으로 합니다',
    reserveRatio: 0.5,
    rules: [
      { enabled: true, condition: 'always', threshold: 0, action: 'unlock_next_ring' },
      { enabled: true, condition: 'always', threshold: 0, action: 'install_or_upgrade_zodiac' },
      { enabled: true, condition: 'milestone_affordable', threshold: 0, action: 'buy_milestone_ring' },
      { enabled: true, condition: 'crucible_affordable', threshold: 0, action: 'upgrade_lowest_crucible' },
      { enabled: true, condition: 'tension_above_pct', threshold: 60, action: 'engage_overdrive_max' },
      { enabled: true, condition: 'ring_roi_ready', threshold: 0, action: 'buy_best_roi_ring' },
    ],
  },
  {
    id: 'speedrun_ascender',
    name: '성진 속성 · 순환 유파',
    tagline: '보존 0으로 자원을 전속력으로 쏟아 산출을 올리고, 천추 성진 5개가 모이면 자동 재주조로 다음 회차를 엽니다',
    reserveRatio: 0,
    rules: [
      { enabled: true, condition: 'stardust_ready', threshold: 5, action: 'auto_ascend' },
      { enabled: true, condition: 'always', threshold: 0, action: 'trigger_supernova' },
      { enabled: true, condition: 'always', threshold: 0, action: 'unlock_next_ring' },
      { enabled: true, condition: 'milestone_affordable', threshold: 0, action: 'buy_milestone_ring' },
      { enabled: true, condition: 'crucible_affordable', threshold: 0, action: 'upgrade_lowest_crucible' },
      { enabled: true, condition: 'ring_roi_ready', threshold: 0, action: 'buy_best_roi_ring' },
    ],
  },
] as const;

export function buildAutomatorRulesFromPreset(
  presetId: AutomatorPresetId,
): AutomatorRule[] {
  const preset =
    AUTOMATOR_PRESETS.find((p) => p.id === presetId) ?? AUTOMATOR_PRESETS[0];
  return preset.rules.map((r, idx) => ({
    id: `rule_${idx + 1}`,
    enabled: r.enabled,
    condition: r.condition,
    threshold: r.threshold,
    action: r.action,
    triggerCount: 0,
    lastTriggeredAt: -10,
  }));
}

export interface EraMeta {
  era: EraIndex;
  title: string;
  subtitle: string;
  unlockLuminance: number;
  summary: string;
}

export const ERAS: readonly EraMeta[] = [
  {
    era: 1,
    title: '제1기 · 구리 자의 첫 울림',
    subtitle: '3차원 자이로 보정과 탈진기 진동 시작',
    unlockLuminance: 0,
    summary: '첫 입체 황동 신진자를 깨우고 배음 톱니비를 조정하며 별빛 통량을 쌓아 받침 별 화로를 점화합니다.',
  },
  {
    era: 2,
    title: '제2기 · 합삭 공진',
    subtitle: '공면 연주, 십이성궁, 지능 확장',
    unlockLuminance: 800,
    summary: '십이성궁 비석 장착, 초신성 붕괴 펄스, 4궤도 태엽 지능 프로그래밍 어레이를 엽니다.',
  },
  {
    era: 3,
    title: '제3기 · 에테르 연금',
    subtitle: '3상태 반응로와 전체 차분 지능',
    unlockLuminance: 220000,
    summary: '에테르 결정을 응축하고 결정 가마 자가 합성과 만편성 6궤도 고주파 차분 지능을 활성화해 지수 도약에 들어갑니다.',
  },
  {
    era: 4,
    title: '제4기 · 혼천 특이점',
    subtitle: '조 단위 별빛, 천구 재주조',
    unlockLuminance: 180_000_000,
    summary: '제5궤도 세성 천관을 깨우고 1.00T 별빛을 향해 달려 3차원 본원 특이점을 터뜨리거나, 영원한 성수 별자리를 새깁니다.',
  },
] as const;

export interface TutorialQuestDef {
  step: number;
  title: string;
  instruction: string;
  whyItMatters: string;
  rewardText: string;
  rewardLuminance: number;
  rewardAether: number;
  rewardFlux: number;
  rewardTensionSec: number;
  targetArea: 'impulse' | 'venus' | 'overdrive' | 'zodiac' | 'mercury10';
}

export const TUTORIAL_QUESTS: readonly TutorialQuestDef[] = [
  {
    step: 0,
    title: '초급 가이드 1/5 · 3차원 탈진기 코어 튕기기',
    instruction: '【Space】를 누르거나 아래 【탈진기 튕기기】를 누르거나 3D 중앙 태양 코어를 직접 3번 누르세요',
    whyItMatters: '튕길 때마다 운동 에너지가 들어가 별빛과 별빛 통량이 나오며, 별이 12시 황금 레이저 문에 들어왔을 때 튕기면 ×3 정밀 치명타가 발동합니다!',
    rewardText: '보상 +15 별빛 · +6 별빛 통량',
    rewardLuminance: 15,
    rewardAether: 0,
    rewardFlux: 6,
    rewardTensionSec: 0,
    targetArea: 'impulse',
  },
  {
    step: 1,
    title: '초급 가이드 2/5 · 쌍요 자이로 별궤도 깨우기',
    instruction: '아래 【오요 별궤도】 패널에서 【제2궤도 · 태백 현륜】을 눌러 해금하세요',
    whyItMatters: '입체 경사의 여러 별궤도가 자오문에서 자동으로 공면 교차하면 높은 배율의 팩토리얼 【합삭 연주】 레이저 충격파가 터집니다!',
    rewardText: '보상 +45 별빛 · +10 별빛 통량',
    rewardLuminance: 45,
    rewardAether: 0,
    rewardFlux: 10,
    rewardTensionSec: 6,
    targetArea: 'venus',
  },
  {
    step: 2,
    title: '초급 가이드 3/5 · 시간 틈 태엽 오버클럭 켜기',
    instruction: '아래 컨트롤 바에서 오버클럭 단계를 【2×】 또는 【4×】로 전환하세요',
    whyItMatters: '상시 1×와 오프라인에서는 태엽 초가 자동으로 쌓이며, 【태엽 지능】의 이력 조건 규칙으로 자동 펄스 오버클럭도 구현할 수 있습니다!',
    rewardText: '보상 +90 별빛 · +10 별빛 통량',
    rewardLuminance: 90,
    rewardAether: 0,
    rewardFlux: 10,
    rewardTensionSec: 10,
    targetArea: 'overdrive',
  },
  {
    step: 3,
    title: '초급 가이드 4/5 · 황도 성궁 비석 활성화',
    instruction: '누적 800 별빛으로 제2기원을 연 뒤 【십이성궁】에 【집광 프리즘】을 하나 장착하세요',
    whyItMatters: '별이 비석을 스치면 별빛이 굴절되거나 소리굽쇠가 충전되며, 인접한 협동 비석 사이에는 3D 별하늘에 황금 에너지 광교가 놓입니다!',
    rewardText: '보상 +280 별빛 · +16 별빛 통량',
    rewardLuminance: 280,
    rewardAether: 0,
    rewardFlux: 16,
    rewardTensionSec: 0,
    targetArea: 'zodiac',
  },
  {
    step: 4,
    title: '초급 가이드 5/5 · 10레벨 돌파와 지능 계몽',
    instruction: '【오요 별궤도】에서 【신진자】를 Lv.10까지 올리세요 (「돌파」로 한 번에 사거나 【태엽 지능】을 켜 자동 저격해도 됩니다)',
    whyItMatters: '별궤도는 Lv.10 / 25 / 50에서 질적 배가를 얻습니다. 【에테르 별 화로】 3상태 반응가마와 【태엽 지능】 논리 프로그래밍을 곁들이면 손을 놓은 채로 꾸준히 도약할 수 있습니다!',
    rewardText: '졸업 선물 +550 별빛 · +1 에테르 · +24 통량',
    rewardLuminance: 550,
    rewardAether: 1,
    rewardFlux: 24,
    rewardTensionSec: 14,
    targetArea: 'mercury10',
  },
] as const;

export interface AchievementDef {
  id: AchievementId;
  name: string;
  conditionText: string;
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  {
    id: 'first_perfect',
    name: '털끝만큼의 오차도 없음',
    conditionText: '별이 정북 황금 레이저 문에 가까워질 때 【정밀 탈진】 치명타를 1회 발동하세요',
  },
  {
    id: 'first_syzygy_2',
    name: '일월동휘',
    conditionText: '처음으로 【쌍요 연주】를 발동하세요 (별 2개가 공면으로 자오선을 넘음)',
  },
  {
    id: 'first_syzygy_3',
    name: '삼성고조',
    conditionText: '【삼요 연주】를 발동하고 에테르 결정을 응결하세요',
  },
  {
    id: 'grand_syzygy_5',
    name: '오성연주',
    conditionText: '다섯 궤도를 모두 열고 웅장한 【오요 동휘】 대만관 연주를 달성하세요',
  },
  {
    id: 'first_module',
    name: '성궁 개벽',
    conditionText: '황도 십이궁 비석에 첫 태엽 장치를 장착하세요',
  },
  {
    id: 'octagon_grid',
    name: '팔방 선기',
    conditionText: '성반에 8개 이상의 성궁 장치를 동시에 장착하세요',
  },
  {
    id: 'milestone_25',
    name: '공진 배가',
    conditionText: '아무 별궤도 하나를 Lv.25까지 올려 2단계 궤도 주파수 돌파를 달성하세요',
  },
  {
    id: 'overdrive_burst',
    name: '시간 틈 접기',
    conditionText: '4× 이상 배율의 태엽 오버클럭 가동을 시작하세요',
  },
  {
    id: 'crucible_ignited',
    name: '별 화로 연금술사',
    conditionText: '받침의 【에테르 별 화로】 3상태 반응가마 총 단계를 5단계 이상으로 올리세요',
  },
  {
    id: 'smart_automator',
    name: '차분기 대가',
    conditionText: '【태엽 지능】 조건 프로그래밍 어레이로 명령을 누적 15회 이상 자동 실행하세요',
  },
  {
    id: 'first_ascension',
    name: '성반 재주조',
    conditionText: '첫 성반 환생을 완료하고 천추 성진을 얻으세요',
  },
  {
    id: 'prime_singularity',
    name: '혼천귀일',
    conditionText: '1조 별빛의 중앙 본원 특이점을 밝혀 종장을 달성하세요',
  },
] as const;

export interface AscensionNodeDef {
  id: AscensionNodeId;
  name: string;
  costStardust: number;
  /** Normalized SVG star-map coordinates [0..100] */
  x: number;
  y: number;
  requires: AscensionNodeId | null;
  description: string;
}

export const ASCENSION_NODES: readonly AscensionNodeDef[] = [
  {
    id: 'star_seed',
    name: '새벽별 첫 불',
    costStardust: 1,
    x: 50,
    y: 78,
    requires: null,
    description: '새 회차 시작과 동시에 제2궤도 【태백 현륜】이 해금되고, 보너스로 900 별빛, 32 별빛 통량, 40초 오버클럭 축적을 받습니다.',
  },
  {
    id: 'golden_ratio',
    name: '황금 톱니비',
    costStardust: 2,
    x: 26,
    y: 58,
    requires: 'star_seed',
    description: '모든 별궤도 승급 비용 증가 기울기가 10% 줄고, 구간마다 궤도 주파수 돌파 배율이 추가로 ×1.15.',
  },
  {
    id: 'wide_meridian',
    name: '넓은 자오',
    costStardust: 2,
    x: 74,
    y: 58,
    requires: 'star_seed',
    description: '자오 연주 판정 범위가 +40% 넓어지고, 수동과 지능 【정밀 탈진】 치명타 배율이 ×3에서 ×4.2로 오릅니다.',
  },
  {
    id: 'aether_fountain',
    name: '에테르 별샘',
    costStardust: 5,
    x: 20,
    y: 34,
    requires: 'golden_ratio',
    description: '모든 에테르 결정과 별빛 통량 획득 ×2.0, 시작과 동시에 팔방 8개 성궁 비석이 열립니다.',
  },
  {
    id: 'perpetual_spring',
    name: '영구 동력 태엽함',
    costStardust: 5,
    x: 80,
    y: 34,
    requires: 'wide_meridian',
    description: '오프라인과 온라인 태엽 축적 충전 효율 ×1.8, 【8× 초고속 오버클럭】 단계를 해금합니다!',
  },
  {
    id: 'harmonic_overtone',
    name: '천구 배음 계단',
    costStardust: 9,
    x: 50,
    y: 44,
    requires: 'star_seed',
    description: '합삭 연주가 발동할 때마다 이번 판 전체 별빛에 +0.6%×(연주 수-1) 배음 배율 구역이 쌓입니다 (상한 +150%).',
  },
  {
    id: 'zodiac_memory',
    name: '성궁 새김',
    costStardust: 14,
    x: 35,
    y: 16,
    requires: 'aether_fountain',
    description: '성반을 재주조할 때 지난 회차의 모든 성궁 비석 장치를 (1단계 형태로) 다음 회차에 물려줍니다.',
  },
  {
    id: 'cosmic_architect',
    name: '사천감 총합',
    costStardust: 18,
    x: 65,
    y: 16,
    requires: 'perpetual_spring',
    description: '전체 별빛 ×2.5, 전 궤도 회전 ×1.20, 시작과 동시에 만편성 6궤도 【고주파 차분 지능】을 열고 모듈 효능 ×1.30.',
  },
] as const;

export const ASCENSION_NODES_BY_ID: Record<AscensionNodeId, AscensionNodeDef> = {
  star_seed: ASCENSION_NODES[0],
  golden_ratio: ASCENSION_NODES[1],
  wide_meridian: ASCENSION_NODES[2],
  aether_fountain: ASCENSION_NODES[3],
  perpetual_spring: ASCENSION_NODES[4],
  harmonic_overtone: ASCENSION_NODES[5],
  zodiac_memory: ASCENSION_NODES[6],
  cosmic_architect: ASCENSION_NODES[7],
};

export const LEVEL_MILESTONES: ReadonlyArray<{ level: number; mult: number }> = [
  { level: 10, mult: 1.8 },
  { level: 25, mult: 2.2 },
  { level: 50, mult: 2.6 },
  { level: 75, mult: 3.0 },
  { level: 100, mult: 3.5 },
  { level: 125, mult: 4.0 },
  { level: 150, mult: 4.5 },
];
