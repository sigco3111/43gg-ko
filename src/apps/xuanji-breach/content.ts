import type {
  DifficultyDef,
  DifficultyTier,
  EnemyArchetypeId,
  EnemyDef,
  MechClassId,
  MechDef,
  RelicDef,
  RelicId,
  SectorDef,
} from './types.ts';

export const BOARD_SIZE = 7;
export const LUOPAN_CENTER = { r: 3, c: 3 } as const;
export const BATTLE_MAX_TURNS = 4;

export const DIFFICULTY_ORDER: DifficultyTier[] = [
  'casual',
  'standard',
  'master',
];

export const DIFFICULTY_DEFS: Record<DifficultyTier, DifficultyDef> = {
  casual: {
    id: 'casual',
    label: '연무 · 쉬움',
    shortTag: '높은 오차 허용 · 추론을 즐기기',
    desc: '영맥 전력 7칸, 전투마다 나침반 3회 회전·2회 되감기, 신기 전원 생명 +1에 시작 시 보호막 보유, 같은 화면의 황수가 줄어듭니다.',
    gridPower: 7,
    luopanCharges: 3,
    resets: 2,
    mechBonusHp: 1,
    startShielded: true,
    maxConcurrentEnemiesBase: 3,
    scoreMult: 0.9,
  },
  standard: {
    id: 'standard',
    label: '파진 · 표준',
    shortTag: '추천 · 알맞은 리듬',
    desc: '영맥 전력 6칸, 전투마다 나침반 2회 회전·1회 되감기. 첫 전장은 차근차근 워밍업, 전장 클리어 시 영맥 1칸이 자동 수리됩니다.',
    gridPower: 6,
    luopanCharges: 2,
    resets: 1,
    mechBonusHp: 0,
    startShielded: false,
    maxConcurrentEnemiesBase: 4,
    scoreMult: 1.0,
  },
  master: {
    id: 'master',
    label: '천겁 · 마스터',
    shortTag: '고압 · 극한 연산',
    desc: '영맥 전력 5칸, 황수의 공세가 조밀하고 보스 내구도가 강화되며 전공 점수 ×1.25로, 기문 이성에 능숙한 노련한 통솔자에게 알맞습니다.',
    gridPower: 5,
    luopanCharges: 2,
    resets: 1,
    mechBonusHp: 0,
    startShielded: false,
    maxConcurrentEnemiesBase: 5,
    scoreMult: 1.25,
  },
};

export const MECH_DEFS: Record<MechClassId, MechDef> = {
  titan: {
    id: 'titan',
    name: '진악 · 파군갑',
    title: '중장 현철 선봉',
    roleLabel: '근접 중망치 · 강력 이동',
    maxHp: 5,
    moveRange: 3,
    flying: false,
    armor: 1,
    accentHex: '#10B981',
    primaryWeapon: {
      id: 'seismic_hammer',
      name: '감산 중망치',
      slot: 'primary',
      pattern: 'melee_cleave_push',
      rangeMin: 1,
      rangeMax: 1,
      baseDamage: 2,
      shortDesc: '근접 2 피해 + 방향대로 1칸 밀치기',
      detailDesc:
        '인접 대상을 강타해 2 피해를 주고 공격 방향으로 강제로 1칸 밀어냅니다 (산에 부딪히거나 적과 부딪히면 모두 +1 충돌 피해가 나며, 심연에 밀어 넣으면 즉사).',
      cooldownTurns: 0,
    },
    secondaryWeapon: {
      id: 'polarity_grapple',
      name: '현철 자석 갈고리',
      slot: 'secondary',
      pattern: 'grapple_pull',
      rangeMin: 2,
      rangeMax: 4,
      baseDamage: 1,
      shortDesc: '직선으로 적을 앞으로 끌어당김 + 1 피해',
      detailDesc:
        '직선으로 2~4칸 자기 갈고리를 쏘아 처음 닿는 유닛에 1 피해를 주고 진악 바로 앞까지 끌어당깁니다. 대상이 산이나 성벽이면 자신이 그쪽으로 끌려갑니다.',
      cooldownTurns: 1,
    },
  },
  arbalest: {
    id: 'arbalest',
    name: '경홍 · 뇌음 석궁',
    title: '곡사 뇌화 기관 수레',
    roleLabel: '투사 통제 · 수맥 전도',
    maxHp: 4,
    moveRange: 3,
    flying: false,
    armor: 0,
    accentHex: '#F59E0B',
    primaryWeapon: {
      id: 'meteor_mortar',
      name: '유성 화포',
      slot: 'primary',
      pattern: 'mortar_cross_push',
      rangeMin: 2,
      rangeMax: 5,
      baseDamage: 2,
      shortDesc: '장애물 넘는 투사 2 피해 + 사방 십자 밀치기',
      detailDesc:
        '지형과 유닛을 넘어 화약탄을 던지며 (사거리 2~5칸), 착탄점에 2 피해를 주고 착탄점 상하좌우 4개 인접 칸의 유닛을 모두 바깥으로 1칸 밀어냅니다.',
      cooldownTurns: 0,
    },
    secondaryWeapon: {
      id: 'arc_thunder_bolt',
      name: '자전 분뢰 화살',
      slot: 'secondary',
      pattern: 'arc_lightning',
      rangeMin: 1,
      rangeMax: 4,
      baseDamage: 2,
      shortDesc: '뇌전이 수맥과 연결된 대상에 전도',
      detailDesc:
        '1~4칸 안의 대상에게 고압 뇌전 화살을 쏘아 2 피해를 주며, 전류가 연결된 모든 유닛과 「창란 수맥」을 따라 끝없이 전도되고 감전 파갑을 더합니다.',
      cooldownTurns: 1,
    },
  },
  geomancer: {
    id: 'geomancer',
    name: '천공 · 사남의',
    title: '공중 혼천 기문의',
    roleLabel: '공중 위치 교환 · 철옹성',
    maxHp: 4,
    moveRange: 4,
    flying: true,
    armor: 0,
    accentHex: '#06B6D4',
    primaryWeapon: {
      id: 'qiankun_swap',
      name: '건곤 이성',
      slot: 'primary',
      pattern: 'swap_teleport',
      rangeMin: 1,
      rangeMax: 4,
      baseDamage: 1,
      shortDesc: '4칸 안 임의의 유닛과 위치 교환',
      detailDesc:
        '지형과 상관없이 1~4칸 안의 모든 적·아군과 좌표를 맞바꿉니다 (비행 불가 적을 심연에 바꿔 넣으면 즉사하고, 적 탄도 위로 바꾸면 차도살인), 적에게는 추가로 진동 피해 1을 줍니다.',
      cooldownTurns: 0,
    },
    secondaryWeapon: {
      id: 'aegis_pulse',
      name: '철옹 진동 방벽',
      slot: 'secondary',
      pattern: 'aegis_pulse',
      rangeMin: 0,
      rangeMax: 3,
      baseDamage: 1,
      shortDesc: '성스러운 방패 수리 + 주변 적 밀치기',
      detailDesc:
        '0~3칸 안의 아군이나 영맥 성벽에 「옥장 성방패」(다음 피해를 막고 내구도 1 회복)를 씌우고, 대상 주변 인접한 적을 바깥으로 1칸 밀어냅니다.',
      cooldownTurns: 1,
    },
  },
};

export const MECH_ORDER: MechClassId[] = ['titan', 'arbalest', 'geomancer'];

export const ENEMY_DEFS: Record<EnemyArchetypeId, EnemyDef> = {
  juggernaut: {
    id: 'juggernaut',
    name: '만우 · 식철 충차',
    subtitle: '직선 돌진 파성수',
    maxHp: 3,
    moveRange: 3,
    damage: 2,
    flying: false,
    frontShielded: false,
    attackDesc: '직선으로 첫 장애물까지 고속 돌진해 2 피해를 주고 대상을 밀쳐 냅니다.',
    aiPolicyDesc: '영맥 성벽이나 신기와 일직선인 돌진 회랑을 우선 찾습니다.',
    accentHex: '#EF4444',
  },
  scorpion: {
    id: 'scorpion',
    name: '적갈 · 용화 투석',
    subtitle: '원거리 곡사 공성수',
    maxHp: 2,
    moveRange: 2,
    damage: 2,
    flying: false,
    frontShielded: false,
    attackDesc: '장애물을 넘어 원거리로 용화탄을 던져 대상 칸에 2 피해를 줍니다.',
    aiPolicyDesc: '후방 거리를 유지하며 내구도가 높은 영맥 성벽을 우선 노립니다.',
    accentHex: '#F97316',
  },
  bastion: {
    id: 'bastion',
    name: '현갑 · 중방패 거병',
    subtitle: '정면 무피해 휩쓸기 호위',
    maxHp: 4,
    moveRange: 2,
    damage: 2,
    flying: false,
    frontShielded: true,
    attackDesc: '거대한 칼날을 휘둘러 정면 3칸 폭 부채꼴을 쓸어 2 중타 피해를 줍니다.',
    aiPolicyDesc: '정면 장갑이 직격 피해 1을 줄이며, 이동 충돌, 뇌전, 또는 방향 회전으로 갑옷을 깨뜨릴 수 있습니다.',
    accentHex: '#A855F7',
  },
  stormwing: {
    id: 'stormwing',
    name: '뇌복 · 천운 기관',
    subtitle: '공중 관통 광선 날개',
    maxHp: 3,
    moveRange: 4,
    damage: 1,
    flying: true,
    frontShielded: false,
    attackDesc: '지형을 무시하고 떠다니며 직선 3칸을 관통하는 고에너지 붉은 전광 빔을 쏩니다.',
    aiPolicyDesc: '심연과 수맥을 날아 넘을 수 있으며, 회전되거나 끌려가면 관통 빔이 경로의 아군 황수까지 함께 맞힙니다.',
    accentHex: '#EC4899',
  },
  taotie_boss: {
    id: 'taotie_boss',
    name: '도철 · 진연 모기',
    subtitle: '왕정 종장 거대 보스',
    maxHp: 7,
    moveRange: 2,
    damage: 3,
    flying: false,
    frontShielded: true,
    isBoss: true,
    attackDesc: '진연 십자 중타: 정면과 좌우 3칸 핵심 구역에 파멸 피해 3을 주고 바깥으로 날려 보냅니다.',
    aiPolicyDesc: '내구도 높은 보스급 기관으로 정면 중방패가 있으며, 차도살인과 충돌 연타로 갑옷을 깎아 내세요.',
    accentHex: '#DC2626',
  },
};

export const RELIC_DEFS: Record<RelicId, RelicDef> = {
  thunder_conductor: {
    id: 'thunder_conductor',
    name: '뇌택 공명반',
    category: '원소 증폭',
    desc: '「자전 분뢰 화살」과 수맥 전도 피해 +1, 아군 신기가 수맥 위에 있어도 합선되지 않고 오히려 옥장 보호막을 얻습니다.',
  },
  seismic_shock: {
    id: 'seismic_shock',
    name: '붕산 천균 망치',
    category: '이동 강공',
    desc: '모든 충돌 피해 (산 충돌, 성 충돌, 적끼리 충돌)가 1에서 2로 오릅니다.',
  },
  jade_aegis: {
    id: 'jade_aegis',
    name: '구정 철옹 인장',
    category: '영맥 수비',
    desc: '전투 시작 때마다 세 신기 모두 자동으로 「옥장 성방패」 1겹을 얻고 영맥 상한 +1.',
  },
  double_luopan: {
    id: 'double_luopan',
    name: '쌍선회 기문 축',
    category: '선기 판 통제',
    desc: '전투마다 쓸 수 있는 「선기 회전판」 횟수 상한 +2, 나침반을 돌릴 때마다 나침반 위 아군의 내구도 1 회복.',
  },
  fissure_spikes: {
    id: 'fissure_spikes',
    name: '진맥 복룡 못',
    category: '봉맥 반격',
    desc: '아군 신기 또는 밀려 온 적이 「지맥 솟는 구멍」을 막으면 신기는 더 이상 반동 피해를 받지 않고, 오히려 지하 황수를 곧바로 부수며 성철 +2를 얻습니다.',
  },
  overclock_thrusters: {
    id: 'overclock_thrusters',
    name: '신행 풍화륜',
    category: '기동 엔진',
    desc: '신기 전원 이동력 +1, 진악과 경홍은 턴에 처음 맞은 뒤 자동으로 보호막을 얻습니다.',
  },
  vampiric_bronze: {
    id: 'vampiric_bronze',
    name: '식철 회춘로',
    category: '지속 단련',
    desc: '「심연 추락, 물 빠짐, 적끼리 자멸」로 적을 없앨 때마다 즉시 영맥 전력 1칸을 회복하고 팀 전체의 내구도 1을 치료합니다.',
  },
  artillery_echo: {
    id: 'artillery_echo',
    name: '연환 화룡총',
    category: '화력 과부하',
    desc: '모든 보조무기 (현철 자석 갈고리, 자전 분뢰 화살, 철옹 진동 방벽)의 쿨다운이 0이 되어 매 턴 연속으로 쓸 수 있습니다.',
  },
};

export const RELIC_LIST: RelicDef[] = Object.values(RELIC_DEFS);

export const SECTORS: SectorDef[] = [
  {
    id: 'canglan_waterway',
    index: 0,
    name: '제1전장 · 창란 수채',
    subtitle: '아홉 굽이 수맥과 뇌택 전도 방어선',
    terrainTheme: 'waterway',
    description:
      '창란강이 성을 가로질러 흐릅니다. 밀치기로 비행 불가 황수를 깊은 물에 밀어 넣어 시동을 끄거나, 「자전 분뢰 화살」로 수맥 전체를 터뜨리세요.',
    enemyWaveBudget: 3,
  },
  {
    id: 'ronglu_foundry',
    index: 1,
    name: '제2전장 · 용광로 철성',
    subtitle: '단애 심연과 지화 주조대',
    terrainTheme: 'foundry',
    description:
      '양쪽 모두 만 길 단애와 용암 불구덩이입니다. 중앙 「청동 선기환」을 돌리거나 건곤 위치 교환으로 중갑 거병을 곧바로 심연에 보내세요.',
    enemyWaveBudget: 4,
  },
  {
    id: 'tianshu_citadel',
    index: 2,
    name: '종장 전장 · 천추 왕정',
    subtitle: '진연 모기와의 결전 · 도철 강림',
    terrainTheme: 'imperial',
    description:
      '진연 모기 「도철」이 정예 식철 군단을 이끌고 왕정 영맥을 포위합니다. 힘을 빌려 치고 판세를 뒤집어 마지막 4턴을 버티고 봉인을 완성하세요!',
    enemyWaveBudget: 4,
    bossArchetype: 'taotie_boss',
  },
];

export const TERRAIN_META: Record<
  string,
  {
    name: string;
    desc: string;
    badgeColor: string;
  }
> = {
  plain: {
    name: '청석 네모 벽돌',
    desc: '견고한 평지로, 모든 유닛이 정상적으로 통행하고 주둔할 수 있습니다.',
    badgeColor: '#A8A29E',
  },
  water: {
    name: '창란 수맥',
    desc: '비행 불가 적이 물에 빠지면 즉시 「합선 시동 꺼짐」으로 이번 턴 공격이 취소되며, 번개를 맞으면 모든 물 구역이 전도됩니다!',
    badgeColor: '#0EA5E9',
  },
  chasm: {
    name: '천 길 심연',
    desc: '비행 불가 유닛이 심연에 밀려 들어가거나 바뀌어 들어가면 즉시 추락해 즉사합니다! 공중 유닛은 자유롭게 날아 넘을 수 있습니다.',
    badgeColor: '#EF4444',
  },
  mountain: {
    name: '현무암 산',
    desc: '지날 수 없는 높은 산바위로, 직선 돌진을 가리며 산에 밀려 부딪히면 추가 충돌 피해를 받습니다.',
    badgeColor: '#78716C',
  },
  magma: {
    name: '용암 지화',
    desc: '뜨거운 불구덩이로, 들어가거나 밀려 들어간 유닛은 즉시 불이 붙어 매 턴 초 화상 피해 1을 받습니다.',
    badgeColor: '#F97316',
  },
  citadel: {
    name: '구주 영맥탑',
    desc: '아군 핵심 수호 건물! 황수에게 공격당하면 「영맥 전력」이 깎이며, 전력이 0이 되면 방어선이 무너집니다.',
    badgeColor: '#F59E0B',
  },
};
