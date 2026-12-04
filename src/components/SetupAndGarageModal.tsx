import React, { useState } from 'react';
import {
  REPAIR_COSTS_MIN,
  applyDrivingPreset,
  getDrivingPreset,
} from '../game/physics.ts';
import type {
  DamageState,
  DrivetrainType,
  InputSettings,
  TireCompound,
  TuningSetup,
} from '../game/types.ts';

interface SetupAndGarageModalProps {
  tuning: TuningSetup;
  presets: TuningSetup[];
  inputSettings: InputSettings;
  damage: DamageState;
  serviceMinutesLeft: number;
  showServiceTab?: boolean;
  onUpdateTuning: (next: TuningSetup) => void;
  onSavePreset: (preset: TuningSetup) => void;
  onUpdateInputSettings: (next: InputSettings) => void;
  onRepairZone: (
    zone: 'steering' | 'engine' | 'gearbox' | 'suspension' | 'tires' | 'lights',
    costMin: number
  ) => void;
  onClose: () => void;
}

export const SetupAndGarageModal: React.FC<SetupAndGarageModalProps> = ({
  tuning,
  presets,
  inputSettings,
  damage,
  serviceMinutesLeft,
  showServiceTab = false,
  onUpdateTuning,
  onSavePreset,
  onUpdateInputSettings,
  onRepairZone,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'tuning' | 'input' | 'service'>(
    showServiceTab ? 'service' : 'tuning'
  );
  const [customName, setCustomName] = useState(tuning.name);

  // Calculate live mechanical handling balance index (-100 Understeer to +100 Oversteer)
  // Stiffer rear springs, rearward AWD split, or RWD shift balance toward Oversteer;
  // Stiffer front springs, forward brake bias, or FWD shift balance toward Understeer.
  const springBalance = ((tuning.rearSpringRate - tuning.frontSpringRate) / 50) * 45;
  const drivetrainBalance =
    tuning.drivetrain === 'RWD'
      ? 38
      : tuning.drivetrain === 'FWD'
        ? -42
        : (0.5 - tuning.awdFrontTorqueSplit) * 95;
  const brakeBalance = (0.62 - tuning.brakeBiasFront) * 80;
  const handlingScore = Math.max(
    -100,
    Math.min(100, Math.round(springBalance + drivetrainBalance + brakeBalance))
  );

  const handlingLabel =
    handlingScore < -18
      ? `언더스티어 / 안정적 진입 (${handlingScore})`
      : handlingScore > 18
        ? `오버스티어 / 유연한 차 뒷부분 (+${handlingScore})`
        : `뉴트럴 균형 / 4륜 제어 가능 (${handlingScore >= 0 ? `+${handlingScore}` : handlingScore})`;

  const damageZones: Array<
    'steering' | 'suspension' | 'engine' | 'gearbox' | 'tires' | 'lights'
  > = ['steering', 'suspension', 'engine', 'gearbox', 'tires', 'lights'];

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-[#090b0e]/92 p-4 pointer-events-auto"
      role="dialog"
      aria-label="차량 세팅과 정비 작업장"
    >
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-[#0f1319] border border-slate-800 rounded-lg shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0b0e13]">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-wide text-slate-100">
              경기 정비 구역과 기계 세팅대 (SERVICE PARK &amp; SETUP)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              모든 기계 파라미터는 물리 엔진의 하중 이동, 타이어 슬립률, 디퍼렌셜 잠금 특성을 직접 바꿉니다
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-[#161b22] p-1 rounded border border-slate-800">
              {showServiceTab && (
                <button
                  type="button"
                  onClick={() => setActiveTab('service')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === 'service'
                      ? 'bg-[#f59e0b] text-black'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  긴급 수리 작업장 ({serviceMinutesLeft} min)
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveTab('tuning')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'tuning'
                    ? 'bg-[#f59e0b] text-black'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                섀시와 구동 세팅
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('input')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'input'
                    ? 'bg-[#f59e0b] text-black'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                입력 장치 곡선과 코드라이버
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 rounded transition-colors whitespace-nowrap shrink-0"
            >
              돌아가기 (Esc)
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'service' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-[#141922] border border-slate-800 rounded">
                <div>
                  <div className="text-sm font-semibold text-slate-200">
                    스테이지 간 제한 정비 예산 (Service Time Budget)
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    총 정비 시간이 한정(45분)되어 있으니 다음 구간 노면에 맞춰 치명적인 부위를 우선 수리하세요 (야간 스테이지에서는 반드시 라이트를 지키고, 고속 스테이지에서는 조향과 서스펜션을 먼저 수리).
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">남은 사용 가능 작업 시간</div>
                  <div className="font-mono-num text-2xl font-bold text-[#f59e0b]">
                    {serviceMinutesLeft} / 45 MIN
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {damageZones.map((zone) => {
                  const info = REPAIR_COSTS_MIN[zone];
                  const dmgPct = Math.round(damage[zone] * 100);
                  const healthPct = 100 - dmgPct;
                  const canRepair = dmgPct > 0 && serviceMinutesLeft >= info.costMin;

                  return (
                    <div
                      key={zone}
                      className="p-4 bg-[#131820] border border-slate-800 rounded flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-slate-100">
                            {info.labelZh}
                          </span>
                          <span
                            className={`font-mono-num text-xs font-bold ${
                              healthPct > 75
                                ? 'text-emerald-400'
                                : healthPct > 40
                                  ? 'text-amber-400'
                                  : 'text-rose-400'
                            }`}
                          >
                            상태 {healthPct}% (손상 {dmgPct}%)
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{info.descZh}</p>
                        <div className="w-full h-2 bg-slate-900 rounded overflow-hidden mt-2.5">
                          <div
                            className={`h-full transition-all ${
                              healthPct > 75
                                ? 'bg-emerald-500'
                                : healthPct > 40
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                            }`}
                            style={{ width: `${healthPct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                        <span className="font-mono-num text-xs text-slate-400">
                          소요:{info.costMin} 분
                        </span>
                        <button
                          type="button"
                          disabled={!canRepair}
                          onClick={() => onRepairZone(zone, info.costMin)}
                          className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                            canRepair
                              ? 'bg-[#f59e0b] hover:bg-[#d97706] text-black'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {dmgPct === 0 ? '상태 양호' : `즉시 긴급 수리 (-${info.costMin}m)`}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'tuning' && (
            <div className="space-y-6">
              {/* Presets & Balance Preview Bar */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 bg-[#131820] border border-slate-800 rounded">
                <div className="lg:col-span-7 space-y-2">
                  <label className="block text-xs font-semibold text-slate-400">
                    세팅 저장과 워크스 팀 프리셋 (Setup Presets)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {presets.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => {
                          onUpdateTuning({ ...p });
                          setCustomName(p.name);
                        }}
                        className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
                          tuning.name === p.name
                            ? 'bg-[#f59e0b]/15 border-[#f59e0b] text-[#f59e0b]'
                            : 'bg-[#0d1117] border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="text"
                      aria-label="사용자 세팅 이름"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="사용자 세팅 이름 입력..."
                      className="px-3 py-1.5 text-xs bg-[#090b0e] border border-slate-700 rounded text-slate-100 w-60"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = customName.trim() || '사용자 스테이지 세팅';
                        const next = { ...tuning, name: clean };
                        onUpdateTuning(next);
                        onSavePreset(next);
                      }}
                      className="px-3.5 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 rounded transition-colors whitespace-nowrap shrink-0"
                    >
                      현재 세팅을 저장
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-slate-800 pt-3 lg:pt-0 lg:pl-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">동적 조향 성향 예측</span>
                    <span className="font-mono-num font-semibold text-[#f59e0b]">
                      {handlingLabel}
                    </span>
                  </div>
                  <div className="relative w-full h-3 bg-slate-900 rounded-full mt-2 overflow-hidden border border-slate-800">
                    <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-slate-500" />
                    <div
                      className="absolute top-0.5 bottom-0.5 w-3 bg-[#f59e0b] rounded-full transition-all"
                      style={{
                        left: `calc(${50 + handlingScore * 0.45}% - 6px)`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                    <span>언더스티어 안정 (Understeer)</span>
                    <span>뉴트럴 (Neutral)</span>
                    <span>공격적 오버스티어 (Oversteer)</span>
                  </div>
                </div>
              </div>

              {/* Drivetrain & Tire Compound Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#131820] border border-slate-800 rounded space-y-2.5">
                  <div className="text-sm font-semibold text-slate-100">
                    구동 방식 (Drivetrain Architecture)
                  </div>
                  <p className="text-xs text-slate-400">
                    4륜은 무게 이동과 탈출 견인에 의존하고, 후륜은 가속 시 동력 오버스티어가 쉽게 나며, 전륜은 탈출 때 언더스티어가 뚜렷해 가속을 늦추거나 왼발 브레이크로 꼬리를 돌려 진입해야 합니다.
                  </p>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {(['AWD', 'RWD', 'FWD'] as DrivetrainType[]).map((dt) => (
                      <button
                        key={dt}
                        type="button"
                        onClick={() => onUpdateTuning({ ...tuning, drivetrain: dt })}
                        className={`py-2 px-3 text-xs font-bold rounded border transition-colors whitespace-nowrap shrink-0 ${
                          tuning.drivetrain === dt
                            ? 'bg-[#f59e0b] text-black border-[#f59e0b]'
                            : 'bg-[#0b0e13] text-slate-300 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        {dt === 'AWD'
                          ? 'AWD 상시 4륜'
                          : dt === 'RWD'
                            ? 'RWD 클래식 후륜'
                            : 'FWD 경기용 전륜'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-[#131820] border border-slate-800 rounded space-y-2.5">
                  <div className="text-sm font-semibold text-slate-100">
                    타이어 컴파운드 선택 (Tire Compound)
                  </div>
                  <p className="text-xs text-slate-400">
                    잘못 고르면 그립이 크게 떨어집니다 (마른 노면 타이어로 빙판에 들어가면 거의 멈출 수 없고, 눈길 스터드 타이어로 마른 아스팔트를 달리면 노면에서 뜹니다).
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {(
                      [
                        { id: 'gravel', label: '자갈 랠리 타이어' },
                        { id: 'tarmac_dry', label: '마른 노면 아스팔트 타이어' },
                        { id: 'tarmac_wet', label: '젖은 노면 배수 타이어' },
                        { id: 'snow', label: '북유럽 스터드 타이어 (Snow)' },
                      ] as Array<{ id: TireCompound; label: string }>
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onUpdateTuning({ ...tuning, tireCompound: t.id })}
                        className={`py-2 px-2.5 text-xs font-bold rounded border transition-colors whitespace-nowrap shrink-0 ${
                          tuning.tireCompound === t.id
                            ? 'bg-[#f59e0b] text-black border-[#f59e0b]'
                            : 'bg-[#0b0e13] text-slate-300 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mechanical Sliders Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Final Drive Ratio */}
                <div className="p-4 bg-[#131820] border border-slate-800 rounded space-y-2">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="slider-final-drive" className="font-semibold text-slate-200">
                      최종 감속비 / 기어비 촘촘함 (Final Drive Ratio)
                    </label>
                    <span className="font-mono-num text-[#f59e0b]">
                      {tuning.finalDriveRatio.toFixed(2)}x (
                      {tuning.finalDriveRatio > 1.05
                        ? '촘촘한 기어 가속형'
                        : tuning.finalDriveRatio < 0.95
                          ? '넓은 기어 최고속형'
                          : '표준 기어비'}
                      )
                    </span>
                  </div>
                  <input
                    id="slider-final-drive"
                    type="range"
                    min="0.82"
                    max="1.22"
                    step="0.02"
                    value={tuning.finalDriveRatio}
                    onChange={(e) =>
                      onUpdateTuning({ ...tuning, finalDriveRatio: parseFloat(e.target.value) })
                    }
                    className="w-full accent-[#f59e0b]"
                  />
                  <p className="text-[11px] text-slate-400">
                    높이면 (촘촘한 기어): 급경사와 헤어핀 탈출 폭발력이 오르지만 최고 속도는 줄어듭니다. 낮추면 (넓은 기어): 스웨덴/웨일스의 고속 직선에 적합합니다.
                  </p>
                </div>

                {/* AWD Front/Rear Torque Split */}
                <div className="p-4 bg-[#131820] border border-slate-800 rounded space-y-2">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="slider-torque-split" className="font-semibold text-slate-200">
                      센터 디퍼렌셜 앞뒤 토크 배분 (AWD Torque Split)
                    </label>
                    <span className="font-mono-num text-[#f59e0b]">
                      앞 {Math.round(tuning.awdFrontTorqueSplit * 100)}% / 뒤{' '}
                      {Math.round((1 - tuning.awdFrontTorqueSplit) * 100)}%
                    </span>
                  </div>
                  <input
                    id="slider-torque-split"
                    type="range"
                    min="0.25"
                    max="0.65"
                    step="0.01"
                    disabled={tuning.drivetrain !== 'AWD'}
                    value={tuning.awdFrontTorqueSplit}
                    onChange={(e) =>
                      onUpdateTuning({
                        ...tuning,
                        awdFrontTorqueSplit: parseFloat(e.target.value),
                      })
                    }
                    className="w-full accent-[#f59e0b]"
                  />
                  <p className="text-[11px] text-slate-400">
                    뒷바퀴 비율이 높을수록: 가속으로 차 뒷부분을 흔들며 코너를 돌기 쉽습니다. 앞바퀴 비율이 높을수록: 탈출 때 앞쪽이 끌어당기는 느낌이 강하고 안정적입니다.
                  </p>
                </div>

                {/* Front & Rear Springs */}
                <div className="p-4 bg-[#131820] border border-slate-800 rounded space-y-2">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="slider-front-spring" className="font-semibold text-slate-200">
                      전륜 서스펜션 스프링 강성 (Front Spring Rate)
                    </label>
                    <span className="font-mono-num text-[#f59e0b]">{tuning.frontSpringRate} kN/m</span>
                  </div>
                  <input
                    id="slider-front-spring"
                    type="range"
                    min="26"
                    max="74"
                    step="2"
                    value={tuning.frontSpringRate}
                    onChange={(e) =>
                      onUpdateTuning({ ...tuning, frontSpringRate: parseFloat(e.target.value) })
                    }
                    className="w-full accent-[#f59e0b]"
                  />
                  <div className="flex justify-between text-xs pt-2">
                    <label htmlFor="slider-rear-spring" className="font-semibold text-slate-200">
                      후륜 서스펜션 스프링 강성 (Rear Spring Rate)
                    </label>
                    <span className="font-mono-num text-[#f59e0b]">{tuning.rearSpringRate} kN/m</span>
                  </div>
                  <input
                    id="slider-rear-spring"
                    type="range"
                    min="26"
                    max="74"
                    step="2"
                    value={tuning.rearSpringRate}
                    onChange={(e) =>
                      onUpdateTuning({ ...tuning, rearSpringRate: parseFloat(e.target.value) })
                    }
                    className="w-full accent-[#f59e0b]"
                  />
                  <p className="text-[11px] text-slate-400">
                    “앞은 부드럽게 뒤는 단단하게”는 차 뒷부분이 더 활발해 오버스티어가 쉬워지고, “앞은 단단하게 뒤는 부드럽게”는 앞쪽 피치 지지력이 늘지만 언더스티어가 나기 쉽습니다. 거친 길에서는 부드럽게 해 충격을 흡수하세요.
                  </p>
                </div>

                {/* Suspension Travel & Damper */}
                <div className="p-4 bg-[#131820] border border-slate-800 rounded space-y-2">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="slider-susp-travel" className="font-semibold text-slate-200">
                      서스펜션 유효 행정과 차고 (Suspension Travel)
                    </label>
                    <span className="font-mono-num text-[#f59e0b]">
                      {Math.round(tuning.suspensionTravel * 1000)} mm
                    </span>
                  </div>
                  <input
                    id="slider-susp-travel"
                    type="range"
                    min="0.14"
                    max="0.28"
                    step="0.01"
                    value={tuning.suspensionTravel}
                    onChange={(e) =>
                      onUpdateTuning({ ...tuning, suspensionTravel: parseFloat(e.target.value) })
                    }
                    className="w-full accent-[#f59e0b]"
                  />
                  <div className="flex justify-between text-xs pt-2">
                    <label htmlFor="slider-damping" className="font-semibold text-slate-200">
                      댐퍼 압축/리바운드 감쇠 (Damper Stiffness)
                    </label>
                    <span className="font-mono-num text-[#f59e0b]">
                      {tuning.dampingStiffness.toFixed(2)}x
                    </span>
                  </div>
                  <input
                    id="slider-damping"
                    type="range"
                    min="0.6"
                    max="1.45"
                    step="0.05"
                    value={tuning.dampingStiffness}
                    onChange={(e) =>
                      onUpdateTuning({ ...tuning, dampingStiffness: parseFloat(e.target.value) })
                    }
                    className="w-full accent-[#f59e0b]"
                  />
                  <p className="text-[11px] text-slate-400">
                    큰 점프 언덕과 자갈 스테이지에서는 착지 때 바닥에 닿아 제어를 잃지 않도록 행정을 늘리세요 (220~260mm). 아스팔트 스테이지에서는 차고를 낮춰 롤 반응을 높이세요.
                  </p>
                </div>

                {/* Brake Bias */}
                <div className="p-4 bg-[#131820] border border-slate-800 rounded space-y-2">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="slider-brake-bias" className="font-semibold text-slate-200">
                      앞뒤 브레이크 제동력 배분 (Front Brake Bias)
                    </label>
                    <span className="font-mono-num text-[#f59e0b]">
                      앞 {Math.round(tuning.brakeBiasFront * 100)}% / 뒤{' '}
                      {Math.round((1 - tuning.brakeBiasFront) * 100)}%
                    </span>
                  </div>
                  <input
                    id="slider-brake-bias"
                    type="range"
                    min="0.50"
                    max="0.76"
                    step="0.01"
                    value={tuning.brakeBiasFront}
                    onChange={(e) =>
                      onUpdateTuning({ ...tuning, brakeBiasFront: parseFloat(e.target.value) })
                    }
                    className="w-full accent-[#f59e0b]"
                  />
                  <p className="text-[11px] text-slate-400">
                    제동력을 뒤로 옮기면 (52%~56%) 강한 코너 진입 브레이킹에서 뒷바퀴가 살짝 잠겨 차 머리가 코너 중심을 향하도록 도와줍니다 (트레일 브레이킹 드리프트).
                  </p>
                </div>

                {/* Tire Pressure & Center Diff Lock */}
                <div className="p-4 bg-[#131820] border border-slate-800 rounded space-y-2">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="slider-tire-psi" className="font-semibold text-slate-200">
                      타이어 냉간 공기압 (Tire Pressure)
                    </label>
                    <span className="font-mono-num text-[#f59e0b]">{tuning.tirePressurePsi} PSI</span>
                  </div>
                  <input
                    id="slider-tire-psi"
                    type="range"
                    min="17"
                    max="35"
                    step="1"
                    value={tuning.tirePressurePsi}
                    onChange={(e) =>
                      onUpdateTuning({ ...tuning, tirePressurePsi: parseFloat(e.target.value) })
                    }
                    className="w-full accent-[#f59e0b]"
                  />
                  <div className="flex justify-between text-xs pt-2">
                    <label htmlFor="slider-diff-lock" className="font-semibold text-slate-200">
                      디퍼렌셜 잠금률 (Differential Lock)
                    </label>
                    <span className="font-mono-num text-[#f59e0b]">
                      {Math.round(tuning.diffLock * 100)}%
                    </span>
                  </div>
                  <input
                    id="slider-diff-lock"
                    type="range"
                    min="0.2"
                    max="0.95"
                    step="0.05"
                    value={tuning.diffLock}
                    onChange={(e) =>
                      onUpdateTuning({ ...tuning, diffLock: parseFloat(e.target.value) })
                    }
                    className="w-full accent-[#f59e0b]"
                  />
                  <p className="text-[11px] text-slate-400">
                    눈얼음·진흙 노면에서는 공기압을 낮추고 (18~22 PSI) 디퍼렌셜 잠금률을 높이세요. 마른 아스팔트에는 높은 공기압 (29~33 PSI)이 맞습니다.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'input' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#131820] border border-slate-800 rounded space-y-3">
                  <div className="text-sm font-semibold text-slate-100">
                    조향 입력 곡선과 민감도 (Steering Calibration)
                  </div>
                  <div>
                    <div className="flex justify-between text-xs">
                      <label htmlFor="in-sens" className="text-slate-300">조향 민감도 (Sensitivity)</label>
                      <span className="font-mono-num text-[#f59e0b]">
                        {inputSettings.steerSensitivity.toFixed(2)}x
                      </span>
                    </div>
                    <input
                      id="in-sens"
                      type="range"
                      min="0.6"
                      max="1.6"
                      step="0.05"
                      value={inputSettings.steerSensitivity}
                      onChange={(e) =>
                        onUpdateInputSettings({
                          ...inputSettings,
                          steerSensitivity: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-[#f59e0b]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs">
                      <label htmlFor="in-lin" className="text-slate-300">조향 비선형 지수 (Linearity)</label>
                      <span className="font-mono-num text-[#f59e0b]">
                        {inputSettings.steerLinearity.toFixed(2)}
                      </span>
                    </div>
                    <input
                      id="in-lin"
                      type="range"
                      min="1.0"
                      max="2.5"
                      step="0.05"
                      value={inputSettings.steerLinearity}
                      onChange={(e) =>
                        onUpdateInputSettings({
                          ...inputSettings,
                          steerLinearity: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-[#f59e0b]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs">
                      <label htmlFor="in-dz" className="text-slate-300">스틱 중앙 데드존 (Deadzone)</label>
                      <span className="font-mono-num text-[#f59e0b]">
                        {Math.round(inputSettings.steerDeadzone * 100)}%
                      </span>
                    </div>
                    <input
                      id="in-dz"
                      type="range"
                      min="0.0"
                      max="0.2"
                      step="0.01"
                      value={inputSettings.steerDeadzone}
                      onChange={(e) =>
                        onUpdateInputSettings({
                          ...inputSettings,
                          steerDeadzone: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-[#f59e0b]"
                    />
                  </div>
                </div>

                <div className="p-4 bg-[#131820] border border-slate-800 rounded space-y-3">
                  <div className="text-sm font-semibold text-slate-100">
                    선형 트리거 곡선과 코드라이버 안내 (Pedals &amp; Co-Driver)
                  </div>
                  <div>
                    <div className="flex justify-between text-xs">
                      <label htmlFor="in-thr" className="text-slate-300">스로틀 페달 선형도 (Throttle Gamma)</label>
                      <span className="font-mono-num text-[#f59e0b]">
                        {inputSettings.throttleGamma.toFixed(2)}
                      </span>
                    </div>
                    <input
                      id="in-thr"
                      type="range"
                      min="0.7"
                      max="2.0"
                      step="0.05"
                      value={inputSettings.throttleGamma}
                      onChange={(e) =>
                        onUpdateInputSettings({
                          ...inputSettings,
                          throttleGamma: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-[#f59e0b]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs">
                      <label htmlFor="in-brk" className="text-slate-300">브레이크 페달 선형도 (Brake Gamma)</label>
                      <span className="font-mono-num text-[#f59e0b]">
                        {inputSettings.brakeGamma.toFixed(2)}
                      </span>
                    </div>
                    <input
                      id="in-brk"
                      type="range"
                      min="0.7"
                      max="2.0"
                      step="0.05"
                      value={inputSettings.brakeGamma}
                      onChange={(e) =>
                        onUpdateInputSettings({
                          ...inputSettings,
                          brakeGamma: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-[#f59e0b]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs">
                      <label htmlFor="in-lead" className="text-slate-300">
                        코드라이버 페이스노트 선행 계수 (Pacenote Lead Time)
                      </label>
                      <span className="font-mono-num text-[#f59e0b]">
                        {inputSettings.pacenoteLeadScale.toFixed(2)}x
                      </span>
                    </div>
                    <input
                      id="in-lead"
                      type="range"
                      min="0.65"
                      max="1.45"
                      step="0.05"
                      value={inputSettings.pacenoteLeadScale}
                      onChange={(e) =>
                        onUpdateInputSettings({
                          ...inputSettings,
                          pacenoteLeadScale: parseFloat(e.target.value),
                        })
                      }
                      className="w-full accent-[#f59e0b]"
                    />
                  </div>
                </div>
              </div>

              {/* Co-Driver & Mechanical Assists + Quick Sport/Pro Preset Switch */}
              <div className="p-4 bg-[#131820] border border-slate-800 rounded space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-100">
                      변속 모드 프리셋과 주행 보조 (Transmission &amp; Assists)
                    </div>
                    <p className="text-xs text-slate-400">
                      물리 엔진에는 숨겨진 차체 안정 장치(ESP)가 전혀 없습니다. 「스포츠 시퀀셜」과 「하드코어 수동+클러치」를 한 번에 전환할 수 있으며, 스테이지 중에도 G 키로 즉시 바꿀 수 있습니다.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateInputSettings(applyDrivingPreset(inputSettings, 'sport'))
                      }
                      className={`px-3 py-1.5 text-xs font-bold rounded border transition-colors whitespace-nowrap ${
                        getDrivingPreset(inputSettings) === 'sport'
                          ? 'bg-[#f59e0b] text-black border-[#f59e0b]'
                          : 'bg-[#0b0e13] text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      스포츠 시퀀셜 (자동 변속+시동 꺼짐 방지)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateInputSettings(applyDrivingPreset(inputSettings, 'pro'))
                      }
                      className={`px-3 py-1.5 text-xs font-bold rounded border transition-colors whitespace-nowrap ${
                        getDrivingPreset(inputSettings) === 'pro'
                          ? 'bg-[#f59e0b] text-black border-[#f59e0b]'
                          : 'bg-[#0b0e13] text-slate-300 border-slate-700 hover:border-slate-500'
                      }`}
                    >
                      하드코어 수동 (수동 Q/E + Shift 클러치)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
                  {[
                    {
                      key: 'pacenoteAudioEnabled' as const,
                      label: '코드라이버 음성 안내 (Co-Driver Voice)',
                      desc: '실시간 합성 음성 페이스노트와 무전 알림음',
                    },
                    {
                      key: 'pacenoteVisualEnabled' as const,
                      label: '상단 화면 페이스노트 바 (Visual Pacenotes)',
                      desc: 'FIA 표준 코너 등급 아이콘과 보조 표시를 보여줍니다',
                    },
                    {
                      key: 'autoGearbox' as const,
                      label: '지능형 시퀀셜 자동 변속 (Auto Gearbox)',
                      desc: '켜져 있어도 Q/E로 언제든 수동으로 끼어들어 변속하고 자동 후진할 수 있습니다',
                    },
                    {
                      key: 'autoClutch' as const,
                      label: '자동 클러치 시동 꺼짐 방지 (Auto Clutch)',
                      desc: '꺼두면 급경사나 저회전에서 Shift 클러치를 밟지 않을 때 엔진이 꺼집니다',
                    },
                    {
                      key: 'absAssist' as const,
                      label: 'ABS 브레이크 보조 (ABS)',
                      desc: '꺼두면 강한 브레이킹으로 앞바퀴가 잠겨 코너 진입 조향 능력을 잃습니다',
                    },
                    {
                      key: 'tcsAssist' as const,
                      label: '트랙션 컨트롤 보조 (TCS)',
                      desc: '꺼두면 스로틀 깊이로 드리프트 슬립 각을 자유롭게 조절할 수 있습니다',
                    },
                  ].map((item) => {
                    const checked = inputSettings[item.key];
                    return (
                      <label
                        key={item.key}
                        className="flex items-start gap-3 p-3 bg-[#0c1016] border border-slate-800 rounded cursor-pointer hover:border-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            onUpdateInputSettings({
                              ...inputSettings,
                              [item.key]: e.target.checked,
                            })
                          }
                          className="mt-0.5 accent-[#f59e0b]"
                        />
                        <div>
                          <div className="text-xs font-semibold text-slate-200">{item.label}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">{item.desc}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
