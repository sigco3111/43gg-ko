import React from 'react';
import { getPlayerOverallStanding } from '../game/championship.ts';
import { formatRallyTime } from '../game/rallyEngine.ts';
import type { StageFinishSummary } from '../game/rallyEngine.ts';
import type { ChampionshipProgress, RallyEventMode } from '../game/types.ts';

interface StageFinishModalProps {
  summary: StageFinishSummary;
  eventMode: RallyEventMode;
  championship: ChampionshipProgress | null;
  serviceMinutesLeft: number;
  onRetryStage: () => void;
  onNextStage: () => void;
  onOpenSetup: () => void;
  onBackToTitle: () => void;
}

export const StageFinishModal: React.FC<StageFinishModalProps> = ({
  summary,
  eventMode,
  championship,
  serviceMinutesLeft,
  onRetryStage,
  onNextStage,
  onOpenSetup,
  onBackToTitle,
}) => {
  const {
    stage,
    completed,
    retiredReason,
    totalTimeSec,
    penaltyTimeSec,
    sectorTimesSec,
    bestRecord,
    isNewBest,
    mistakes,
  } = summary;

  const deltaVsPar = totalTimeSec - stage.targetParTimeSec;
  const isChamp = eventMode === 'championship' && championship !== null;
  const playerStanding = isChamp ? getPlayerOverallStanding(championship) : null;
  const leaderTotalSec = isChamp ? championship.standings[0]?.totalTimeSec ?? 0 : 0;

  const nextStageLabel = (() => {
    if (!isChamp) return '다음 스테이지로 (Next Stage)';
    if (championship.isFinished) return '새 WRC 챔피언십 시작';
    const nextNum = championship.completedCount + 1;
    return `다음 스테이지 출발 (SS0${nextNum} / 전체 ${championship.stageOrderIds.length} 개 스테이지)`;
  })();

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-[#090b0e]/92 p-4 pointer-events-auto"
      role="dialog"
      aria-label="스테이지 성적 결산표"
    >
      <div className="w-full max-w-5xl max-h-[92vh] flex flex-col bg-[#0f1319] border border-slate-800 rounded-lg shadow-2xl overflow-hidden">
        {/* Top Banner */}
        <div className="px-6 py-4 border-b border-slate-800 bg-[#0b0e13] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-num text-slate-400">
              <span>
                {stage.code} · {stage.country} · {(stage.lengthM / 1000).toFixed(2)} KM
              </span>
              {isChamp && (
                <span className="px-2 py-0.5 rounded bg-[#f59e0b]/15 border border-[#f59e0b]/50 text-[#f59e0b] font-semibold">
                  WRC 챔피언십 제 {championship.completedCount}/{championship.stageOrderIds.length} 전
                </span>
              )}
            </div>
            <h2 className="font-display text-3xl font-bold tracking-wide text-slate-100 mt-0.5">
              {isChamp && championship.isFinished
                ? `WRC 챔피언십 완벽한 피날레 · 종합 순위 P${playerStanding?.rank ?? 1}`
                : completed
                  ? '스테이지 완주 (STAGE COMPLETE)'
                  : '스테이지 리타이어 · 슈퍼 랠리 페널티 완주 (SUPER-RALLY)'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {completed
                ? stage.nameZh
                : retiredReason || '핵심 기계가 파손되어 완주하지 못했습니다 (챔피언십은 기준 기록 +60s 슈퍼 랠리 규정으로 종합 성적에 반영)'}
            </p>
          </div>

          <div className="text-right">
            <div className="text-xs text-slate-400">
              {completed
                ? isNewBest
                  ? '개인 최고 기록 갱신 (NEW PERSONAL BEST)'
                  : '스테이지 최종 총 시간'
                : 'Super-Rally 반영 시간'}
            </div>
            <div className="font-mono-num text-3xl font-bold text-[#f59e0b]">
              {formatRallyTime(completed ? totalTimeSec : stage.targetParTimeSec + 60)}
            </div>
            {completed && (
              <div
                className={`font-mono-num text-xs font-semibold ${
                  deltaVsPar <= 0 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                스테이지 기준 기록 대비 ({formatRallyTime(stage.targetParTimeSec)}):{' '}
                {deltaVsPar <= 0 ? '' : '+'}
                {deltaVsPar.toFixed(2)}s
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Championship Service Park / Finale Banner */}
          {isChamp && championship.isFinished && playerStanding && (
            <div className="p-4 rounded border border-[#f59e0b]/60 bg-[#1a150b] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono-num text-[#f59e0b] font-semibold">
                  FIA WORLD RALLY CHAMPIONSHIP FINAL CLASSIFICATION
                </div>
                <div className="text-base font-bold text-white mt-0.5">
                  {playerStanding.rank === 1
                    ? '종합 우승 대관! 7개 워크스 팀 크루를 모두 꺾고 연간 시리즈 종합 챔피언에 올랐습니다!'
                    : playerStanding.rank <= 3
                      ? `시상대에 올랐습니다! 최종 종합 성적은 전체 ${playerStanding.rank} 위!`
                      : `전체 ${championship.stageOrderIds.length} 개 혹독한 시험을 마치고 종합 성적은 ${playerStanding.rank} 위입니다.`}
                </div>
              </div>
              <div className="font-mono-num text-right">
                <div className="text-xs text-slate-400">누적 총 시간</div>
                <div className="text-xl font-bold text-[#f59e0b]">
                  {formatRallyTime(playerStanding.entry.totalTimeSec)}
                </div>
              </div>
            </div>
          )}

          {isChamp && championship.serviceParkDue && !championship.isFinished && (
            <div className="p-3.5 rounded border border-emerald-700/70 bg-emerald-950/35 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-emerald-200">
                <span className="font-bold text-emerald-400">중앙 정비 구역 개방 (SERVICE PARK OPEN):</span>
                완료한 {championship.completedCount} 개 스테이지, 정비 작업 시간이 다시 가득 찼습니다:{' '}
                <span className="font-mono-num font-bold">{serviceMinutesLeft} 분</span>
                ! 다음 구간 출발 전에 아래 「세팅과 긴급 수리」를 눌러 차를 정비하세요.
              </div>
              <button
                type="button"
                onClick={onOpenSetup}
                className="px-3 py-1.5 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                지금 정비 구역에 들어가 정비
              </button>
            </div>
          )}

          {/* WRC Championship Overall Standings Table */}
          {isChamp && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-slate-300">
                  WRC 챔피언십 종합 성적 순위표 (Overall Classification · 누적 시간순)
                </h3>
                <span className="font-mono-num text-xs text-slate-400">
                  현재 순위: P{playerStanding?.rank ?? 1} / {championship.standings.length} · 남은 작업 시간{' '}
                  {serviceMinutesLeft}m
                </span>
              </div>
              <div className="bg-[#121720] border border-slate-800 rounded overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-[#0d1118] text-[11px] text-slate-400 font-mono-num">
                      <th className="py-2 px-3 w-12">POS</th>
                      <th className="py-2 px-3">크루 (CREW)</th>
                      <th className="py-2 px-3 hidden sm:table-cell">차량 (CAR)</th>
                      <th className="py-2 px-3 text-right">이번 구간 시간</th>
                      <th className="py-2 px-3 text-right">누적 총 시간</th>
                      <th className="py-2 px-3 text-right">차이 (GAP)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 font-mono-num">
                    {championship.standings.map((row, i) => {
                      const gap = row.totalTimeSec - leaderTotalSec;
                      return (
                        <tr
                          key={row.driverId}
                          className={
                            row.isPlayer
                              ? 'bg-[#f59e0b]/14 text-white font-semibold'
                              : 'text-slate-300'
                          }
                        >
                          <td className="py-2 px-3">
                            <span
                              className={`inline-block w-6 text-center rounded py-0.5 text-[11px] font-bold ${
                                i === 0
                                  ? 'bg-[#f59e0b] text-black'
                                  : i <= 2
                                    ? 'bg-slate-700 text-white'
                                    : 'text-slate-400'
                              }`}
                            >
                              {i + 1}
                            </span>
                          </td>
                          <td className="py-2 px-3 font-sans">
                            <span className="font-mono-num text-[10px] text-slate-400 mr-1.5">
                              [{row.nationality}]
                            </span>
                            <span className={row.isPlayer ? 'text-[#f59e0b] font-bold' : ''}>
                              {row.driverName}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-slate-400 hidden sm:table-cell">
                            {row.carName}
                          </td>
                          <td className="py-2 px-3 text-right">
                            {formatRallyTime(row.lastStageTimeSec)}
                          </td>
                          <td className="py-2 px-3 text-right font-bold">
                            {formatRallyTime(row.totalTimeSec)}
                          </td>
                          <td
                            className={`py-2 px-3 text-right ${
                              gap === 0 ? 'text-emerald-400' : 'text-amber-400'
                            }`}
                          >
                            {gap === 0 ? 'LEADER' : `+${gap.toFixed(2)}s`}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3-Sector Telemetry Split Times */}
          <div>
            <h3 className="text-xs font-semibold text-slate-400 mb-2">
              3구간 계측 분할 기록과 최고 고스트 비교 (Sector Split Telemetry)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[0, 1, 2].map((idx) => {
                const secTime = sectorTimesSec[idx];
                const pbSecTime = bestRecord?.sectorTimesSec?.[idx] || 0;
                const diff = pbSecTime > 0 && secTime > 0 ? secTime - pbSecTime : null;

                return (
                  <div
                    key={idx}
                    className="p-3.5 bg-[#131820] border border-slate-800 rounded flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span>SECTOR 0{idx + 1}</span>
                      <span className="font-mono-num">
                        {Math.round(stage.sectorSplitsM[idx])}m
                      </span>
                    </div>
                    <div className="font-mono-num text-xl font-bold text-slate-100 mt-1">
                      {secTime > 0 ? formatRallyTime(secTime) : '--:--.---'}
                    </div>
                    <div className="font-mono-num text-xs mt-1">
                      {diff !== null ? (
                        <span className={diff <= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                          PB 차이: {diff <= 0 ? '' : '+'}
                          {diff.toFixed(2)}s
                        </span>
                      ) : (
                        <span className="text-slate-500">기준 분할 데이터가 기록되었습니다</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mistake & Time Loss Breakdown */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-slate-400">
                스테이지 주행 실수 위치 목록 (Driving Mistake &amp; Penalty Log)
              </h3>
              <span className="font-mono-num text-xs text-slate-400">
                누적 실수 {mistakes.length} 회 · 구조 페널티 +{penaltyTimeSec.toFixed(1)}s
              </span>
            </div>

            {mistakes.length === 0 ? (
              <div className="p-4 bg-[#131820] border border-slate-800 rounded text-center text-xs text-emerald-400 font-medium">
                심각한 실수 없이 스테이지 완주! 처음부터 끝까지 페이스노트 리듬과 그립 한계 범위 안에 머물렀습니다 (Clean Stage Run).
              </div>
            ) : (
              <div className="bg-[#131820] border border-slate-800 rounded divide-y divide-slate-800/80 max-h-40 overflow-y-auto">
                {mistakes.map((m) => (
                  <div
                    key={m.id}
                    className="px-4 py-2 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num text-slate-400">
                        S{m.sector} · {m.distanceM}m ({formatRallyTime(m.timeSec)})
                      </span>
                      <span className="font-medium text-slate-200">{m.label}</span>
                    </div>
                    <span className="font-mono-num font-semibold text-rose-400">
                      약 손실 -{m.timeLossEstSec.toFixed(1)}s
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-800 bg-[#0b0e13] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToTitle}
              className="px-4 py-2.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              대회 로비로 돌아가기
            </button>
            <button
              type="button"
              onClick={onOpenSetup}
              className="px-4 py-2.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              세팅과 긴급 수리 ({serviceMinutesLeft}m)
            </button>
          </div>

          <div className="flex items-center gap-3">
            {!isChamp && (
              <button
                type="button"
                data-start="true"
                onClick={onRetryStage}
                className="px-5 py-2.5 text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                이 스테이지 다시 도전하기, 고스트 카와 대결 (Retry)
              </button>
            )}
            <button
              type="button"
              data-start={isChamp ? 'true' : undefined}
              onClick={onNextStage}
              className="px-6 py-2.5 text-xs font-bold bg-[#f59e0b] hover:bg-[#d97706] text-black rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {nextStageLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
