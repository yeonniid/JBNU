import { ExternalLink, RotateCcw } from 'lucide-react';
import { CrowdStatus, EvaluatedSpot, SpotTag } from '../data/campusData';

interface SpotCardProps {
  item: EvaluatedSpot;
  rank: number;
  totalGap: number;
  isSelected: boolean;
  selectedTags: SpotTag[];
  onSelect: () => void;
  onReportCrowd: (spotId: string, status: CrowdStatus, manualWait: number) => void;
  onResetCrowd: (spotId: string) => void;
}

export default function SpotCard({
  item,
  rank,
  totalGap,
  isSelected,
  selectedTags,
  onSelect,
  onReportCrowd,
  onResetCrowd,
}: SpotCardProps) {
  const { spot, walkToSpot, walkToEnd, wait, peakPenalty, usable, crowdStatus, isUserReported } =
    item;

  const safeTotal = Math.max(totalGap, walkToSpot + wait + usable + walkToEnd);
  const pctToSpot = Math.max(4, Math.round((walkToSpot / safeTotal) * 100));
  const pctWait = wait > 0 ? Math.max(4, Math.round((wait / safeTotal) * 100)) : 0;
  const pctToEnd = Math.max(4, Math.round((walkToEnd / safeTotal) * 100));
  const pctUsable = Math.max(10, 100 - pctToSpot - pctWait - pctToEnd);

  const crowdColorClass =
    crowdStatus === '여유'
      ? 'text-emerald-300'
      : crowdStatus === '보통'
        ? 'text-amber-300'
        : 'text-rose-300';

  const crowdLabelText =
    crowdStatus === '여유'
      ? '여유'
      : crowdStatus === '보통'
        ? '보통'
        : '만석/혼잡';

  const naverMapUrl = `https://map.naver.com/p/search/${encodeURIComponent(
    `전북대학교 ${spot.name}`
  )}`;

  return (
    <article
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      tabIndex={0}
      role="button"
      aria-pressed={isSelected}
      className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
        isSelected
          ? 'border-sky-400 bg-slate-800/80 ring-1 ring-sky-400/25'
          : 'border-slate-800 bg-slate-900/75 hover:border-slate-700 hover:bg-slate-800/50'
      }`}
    >
      <div>
        {/* Header Row: Rank + Title + Pure Usable Minutes */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-mono-num text-xs font-bold text-sky-400 tabular-nums">
                {String(rank).padStart(2, '0')}
              </span>
              <h3 className="text-base font-semibold leading-snug text-slate-100">
                {spot.name}
              </h3>
            </div>
            {/* Unboxed Metadata with typographic separators */}
            <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-400">
              <span>{spot.category}</span>
              <span aria-hidden="true">·</span>
              <span>콘센트 {spot.plug ? '있음' : '없음'}</span>
              <span aria-hidden="true">·</span>
              <span>{spot.area}</span>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <div className="font-mono-num text-base font-bold text-emerald-300 tabular-nums whitespace-nowrap">
              순수 체류 {usable}분
            </div>
            <div className="text-[11px] text-slate-400 tabular-nums">
              총 이동 {walkToSpot + walkToEnd}분
            </div>
          </div>
        </div>

        {/* 4-Stage Visual Timeline Breakdown */}
        <div className="mt-4">
          <div
            className="flex h-2 w-full overflow-hidden rounded-full bg-slate-950"
            aria-hidden="true"
          >
            <div
              style={{ width: `${pctToSpot}%` }}
              className="bg-blue-400/90"
              title={`출발→스팟 이동 ${walkToSpot}분`}
            />
            {wait > 0 && (
              <div
                style={{ width: `${pctWait}%` }}
                className="bg-amber-400/90"
                title={`웨이팅 약 ${wait}분`}
              />
            )}
            <div
              style={{ width: `${pctUsable}%` }}
              className="bg-emerald-400"
              title={`순수 체류 ${usable}분`}
            />
            <div
              style={{ width: `${pctToEnd}%` }}
              className="bg-rose-400/90"
              title={`스팟→다음수업 이동 ${walkToEnd}분`}
            />
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-300 tabular-nums">
            <span>
              이동 <strong className="font-semibold text-blue-300">{walkToSpot}분</strong>
            </span>
            <span className="text-slate-600" aria-hidden="true">
              →
            </span>
            <span>
              대기{' '}
              <strong className="font-semibold text-amber-300">
                {wait}분
                {peakPenalty > 0 ? ` (피크 +${peakPenalty})` : ''}
              </strong>
            </span>
            <span className="text-slate-600" aria-hidden="true">
              →
            </span>
            <span>
              체류 <strong className="font-semibold text-emerald-300">{usable}분</strong>
            </span>
            <span className="text-slate-600" aria-hidden="true">
              →
            </span>
            <span>
              다음수업 <strong className="font-semibold text-rose-300">{walkToEnd}분</strong>
            </span>
          </div>
        </div>

        {/* Unboxed Tags */}
        <div className="mt-3 flex flex-wrap gap-x-2.5 gap-y-1 text-xs">
          {spot.tags.map((tag) => {
            const matched = selectedTags.includes(tag);
            return (
              <span
                key={tag}
                className={
                  matched ? 'font-semibold text-sky-300' : 'text-slate-500'
                }
              >
                {tag}
              </span>
            );
          })}
        </div>

        {/* Tip */}
        <p className="mt-3 border-t border-slate-800/80 pt-3 text-xs leading-relaxed text-slate-300">
          {spot.tip}
        </p>
      </div>

      {/* Footer: Crowd Reporting + Naver Map Link */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">
            혼잡도:{' '}
            <strong className={`font-semibold ${crowdColorClass}`}>
              {crowdLabelText}
            </strong>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onReportCrowd(spot.id, '여유', 0);
              }}
              className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                crowdStatus === '여유' && isUserReported
                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                  : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-200'
              }`}
            >
              자리 여유
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onReportCrowd(spot.id, '혼잡', 10);
              }}
              className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                crowdStatus === '혼잡' && isUserReported
                  ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                  : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-rose-500/50 hover:text-rose-200'
              }`}
            >
              만석 제보
            </button>
            {isUserReported && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onResetCrowd(spot.id);
                }}
                title="제보 초기화"
                className="rounded-md p-1 text-slate-500 transition-colors hover:text-slate-300"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <a
          href={naverMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 transition-colors hover:text-emerald-200 whitespace-nowrap"
        >
          네이버지도 확인
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
