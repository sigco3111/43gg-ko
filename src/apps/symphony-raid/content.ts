import type {
  DifficultyDef,
  EncounterDef,
  HeroClassDef,
  HeroClassId,
  RaidDifficulty,
} from './types.ts';

export const ARENA_SIZE = 1000;
export const ARENA_CENTER = 500;
export const ARENA_RADIUS = 432;
export const FIXED_DT = 1 / 60;
export const LOOP_DURATION_SEC = 16;
export const MAX_LOOP_TICKS = LOOP_DURATION_SEC * 60; // 960 ticks = 8 bars @ 120 BPM
export const MAX_ACTIVE_ECHOES = 3; // 3 past Echoes + 1 live Hero = 4-Hero Full Raid Party

export const DIFFICULTY_ORDER: ReadonlyArray<RaidDifficulty> = [
  'casual',
  'standard',
  'master',
];

export const DIFFICULTY_DEFS: Record<RaidDifficulty, DifficultyDef> = {
  casual: {
    id: 'casual',
    name: '쉬움',
    badge: '7트랙 여유 · 성스러운 가호 실수 허용',
    description: '넉넉한 7회 회귀 예산과 140% 생명 상한, 더 여유로운 경고, 첫 치명 피해 시 성스러운 가호가 자동으로 죽음을 막아 줍니다.',
    loopBudget: 7,
    heroHpMult: 1.4,
    bossHpMult: 0.8,
    telegraphMult: 1.3,
    concurrentAttackerCap: 2,
    freeAegisSave: true,
  },
  standard: {
    id: 'standard',
    name: '표준',
    badge: '5트랙 표준 · 클래식 레이드',
    description: '표준 5회 회귀 예산 (실수 보충 1트랙 포함), 이중 인장 파갑, 굴절, 프리즘 문 연계로 보스를 격파하는 것을 권장합니다.',
    loopBudget: 5,
    heroHpMult: 1.0,
    bossHpMult: 1.0,
    telegraphMult: 1.0,
    concurrentAttackerCap: 3,
    freeAegisSave: false,
  },
  master: {
    id: 'master',
    name: '마스터',
    badge: '4트랙 극한 · 무실수 합주',
    description: '엄격히 4트랙으로 제한되며 (네 직업이 한 트랙씩 운명을 정함), 보스의 생명과 공세가 강화되어 시공을 넘는 정밀한 배치를 시험합니다.',
    loopBudget: 4,
    heroHpMult: 0.88,
    bossHpMult: 1.2,
    telegraphMult: 0.88,
    concurrentAttackerCap: 4,
    freeAegisSave: false,
  },
};

export const HERO_CLASS_ORDER: ReadonlyArray<HeroClassId> = [
  'bastion',
  'marksman',
  'cantor',
  'arcanist',
];

export const HERO_DEFS: Record<HeroClassId, HeroClassDef> = {
  bastion: {
    id: 'bastion',
    name: '반음 성위',
    title: '저음 성부 · 도발 파세',
    instrumentLabel: '첼로 / 호른',
    roleTag: '메인 탱커 · 굴절 사광',
    color: '#F59E0B',
    accentSoft: '#FDE68A',
    maxHp: 260,
    moveSpeed: 218,
    radius: 22,
    attackInterval: 0.58,
    attackRange: 138,
    attackDamage: 26,
    skillName: '굴절 성방패',
    skillCooldown: 5.0,
    skillDuration: 2.6,
    skillDesc: '부채꼴 금방패를 세워 피해를 80% 줄이고 적 탄막을 막으며 보스의 사광을 고피해 황금 관통 광선으로 굴절시킵니다.',
    passiveDesc: '중망치가 명중할 때마다 큰 어그로를 만들어 보스를 돌려세우고, 다른 시간선 동료에게 보스의 등 약점을 비춰 줍니다.',
    spawnPos: { x: 425, y: 745 },
  },
  marksman: {
    id: 'marksman',
    name: '현우 사냥꾼',
    title: '발현 성부 · 등 뒤 구름 관통',
    instrumentLabel: '하프 / 리듬 아르페지오',
    roleTag: '레인저 · 등 찌르기 취약',
    color: '#38BDF8',
    accentSoft: '#BAE6FD',
    maxHp: 155,
    moveSpeed: 256,
    radius: 18,
    attackInterval: 0.33,
    attackRange: 490,
    attackDamage: 15,
    skillName: '순보 못진',
    skillCooldown: 4.4,
    skillDuration: 0.24,
    skillDesc: '무적 구르기로 순간이동하며 구름을 꿰뚫는 5연발 화살을 쏘고, 전방에 파갑 음 못진을 깝니다 (보스 피해 +35%).',
    passiveDesc: '보스의 등 부채꼴 약점에 맞히면 반드시 2.2배 황금 등 찌르기 치명타가 발동합니다.',
    spawnPos: { x: 575, y: 745 },
  },
  cantor: {
    id: 'cantor',
    name: '성가 사제',
    title: '합창 성부 · 역명 회춘',
    instrumentLabel: '성가 합창 / 종 글로켄슈필',
    roleTag: '치유 · 생사 고쳐 쓰기',
    color: '#10B981',
    accentSoft: '#A7F3D0',
    maxHp: 180,
    moveSpeed: 232,
    radius: 19,
    attackInterval: 0.52,
    attackRange: 450,
    attackDamage: 18,
    skillName: '역명 회춘진',
    skillCooldown: 5.8,
    skillDuration: 4.5,
    skillDesc: '비취 음률 성역을 펼쳐 원 안의 모든 시간선 동료를 지속 치유하고 공속 +38%를 주며, 부상당한 영체를 곧바로 되살립니다!',
    passiveDesc: '일반 공격마다 체력이 가장 낮은 아군 잔상에게 회춘 성광 한 줄기를 보내 과거에 쓰러진 탱커의 결말을 고쳐 씁니다.',
    spawnPos: { x: 350, y: 690 },
  },
  arcanist: {
    id: 'arcanist',
    name: '별길잡이 연주자',
    title: '파이프오르간 성부 · 프리즘 분열',
    instrumentLabel: '성당 파이프오르간',
    roleTag: '폭딜 · 탄도 삼분열',
    color: '#F43F5E',
    accentSoft: '#FECDD3',
    maxHp: 150,
    moveSpeed: 222,
    radius: 19,
    attackInterval: 0.64,
    attackRange: 480,
    attackDamage: 30,
    skillName: '분열 프리즘 문',
    skillCooldown: 5.6,
    skillDuration: 5.2,
    skillDesc: '별계 분열 프리즘 문을 설치합니다: 어떤 시간선 동료든 문을 통과한 화살과 광구는 셋으로 갈라지고 피해 ×1.45!',
    passiveDesc: '중형 별 낙하 펄스는 대상을 관통하며, [방어 파괴 취약] 상태의 보스에게 +40% 처형 피해를 추가로 줍니다.',
    spawnPos: { x: 650, y: 690 },
  },
};

export const ENCOUNTER_DEFS: ReadonlyArray<EncounterDef> = [
  {
    index: 0,
    id: 'warden',
    chapterLabel: '제1악장 · 서곡',
    name: '추 심문관',
    subtitle: '이중 인장 동조와 사광 굴절 교학전',
    description:
      '성당 앞뜰을 지키는 청요 거상입니다. 초반 워밍업에는 잡몹 방해가 없으며, 두 트랙의 영웅이 동서 이중 인장을 동시에 밝게 밟으면 중갑이 부서지고, 이후 성방패로 심문 사광을 굴절시키세요.',
    bossMaxHp: 2150,
    bossRadius: 48,
    bossMoveSpeed: 88,
    primaryColor: '#EAB308',
    secondaryColor: '#38BDF8',
    mechanicSummary: [
      '쌍생 공명 인장: 두 트랙의 자신이 서쪽·동쪽 이중 인장을 동시에 0.8초 밟으면 보스 갑옷이 곧바로 부서집니다 (받는 피해 ×2.0)',
      '심문 사광: 어그로가 가장 높은 대상을 고정해 레이저를 쏘며, [반음 성위]의 기술로 정면에서 굴절시켜 되받아칠 수 있습니다',
    ],
  },
  {
    index: 1,
    id: 'siren',
    chapterLabel: '제2악장 · 스케르초',
    name: '삭망 쌍현 가희',
    subtitle: '순간이동 카이팅, 성운 분담, 시공 구원',
    description:
      '사방 음계 대 사이를 순간이동하며 노래하는 환률 가희가 추격 음령과 궤도 부유종을 불러내고, 중반에 여럿이 한 원에 모여 나눠 맞아야 하는 종언의 성운을 떨어뜨립니다.',
    bossMaxHp: 2950,
    bossRadius: 44,
    bossMoveSpeed: 112,
    primaryColor: '#38BDF8',
    secondaryColor: '#F43F5E',
    mechanicSummary: [
      '종언 분담 성운: 혼자 맞으면 큰 피해이며, 2~3트랙의 자신이 제때 원에 모이면 피해를 나눠 받고 팀 전체가 광열을 얻습니다',
      '추격과 부유종: 호법 음기둥을 먼저 처리하고, [성가 사제]의 회춘진으로 과거 시간선의 체력이 낮은 동료를 살리세요',
    ],
  },
  {
    index: 2,
    id: 'archon',
    chapterLabel: '제3악장 · 피날레',
    name: '만뢰 파이프오르간 황제',
    subtitle: '2단계 사중주 최종 레이드 보스',
    description:
      '성가 회랑의 지고한 주재자. 전반에는 세 줄기 음파 홍수와 이중 인장 시련을 몰고 오며, 체력 절반에 모습이 깨지면 중앙으로 뛰어들어 회전 십자 사광과 분담 성운을 펼칩니다. 네 사람이 군대를 이뤄야 비로소 마지막 장을 연주할 수 있습니다!',
    bossMaxHp: 3900,
    bossRadius: 54,
    bossMoveSpeed: 96,
    primaryColor: '#F43F5E',
    secondaryColor: '#F59E0B',
    mechanicSummary: [
      '1단계 음파 홍수: 바닥의 금색 안전 회랑을 보고 전 화면 음파를 피하며, 함께 인장을 밟아 파갑하세요',
      '2단계 만뢰 합창: 절반 체력 이후 회전 십자 사광 + 분담 성운이 함께 쏟아지니, [분열 프리즘 문]을 세워 사중주 필살기를 퍼부으세요',
    ],
  },
];

export type OnboardingStep = 1 | 2 | 3 | 4 | null;

export const ONBOARDING_STEPS: Record<
  Exclude<OnboardingStep, null>,
  { title: string; detail: string; actionLabel: string }
> = {
  1: {
    title: '실전 튜토리얼 1/4 · 이동해 서쪽 공명 인장을 밝히고 어그로 잡기',
    detail:
      'WASD / 방향키 (터치는 왼쪽 조이스틱 드래그)로 [반음 성위]를 왼쪽 금색 「서쪽 인장」 원으로 옮기세요. 보스에 가까이 가면 자동으로 망치를 휘둘러 돌려세웁니다.',
    actionLabel: '이동 시범',
  },
  2: {
    title: '실전 튜토리얼 2/4 · 「굴절 성방패」를 써서 기술 프레임 녹화',
    detail:
      'Space / E / 우클릭 (또는 오른쪽 아래 「기술」 키)으로 금빛 굴절 성방패를 세우세요. 피해를 80% 줄일 뿐 아니라 적 탄도와 사광을 되돌려 보냅니다!',
    actionLabel: '방패 시범',
  },
  3: {
    title: '실전 튜토리얼 3/4 · 되감아 겹치기! 2번 트랙으로 들어가 과거의 자신과 합공',
    detail:
      '「되감아 겹치기 [R]」을 누르거나 (또는 16초 악장이 끝나길 기다려) 방금 조작을 금색 잔상으로 저장하고, 2번 트랙 [현우 사냥꾼]으로 변신해 동시에 등장하세요!',
    actionLabel: '바로 겹치기',
  },
  4: {
    title: '실전 튜토리얼 4/4 · 이중 인장 동조 파갑 + 등 뒤 치명타로 보스 토벌',
    detail:
      '보세요! 1번 트랙의 당신이 서쪽에서 몹을 끌며 인장을 밟고 있습니다. 사냥꾼으로 오른쪽 「동쪽 인장」을 밝게 밟으면 보스의 갑옷이 부서지고, 등 뒤로 돌아 2.2배 황금 치명타를 날리세요!',
    actionLabel: '합공 시범',
  },
};
