import { ArrowUpDown, Clock, Navigation, RotateCcw } from 'lucide-react';
import {
  BUILDINGS,
  SpotTag,
  TAG_OPTIONS,
  TIME_PRESETS,
} from '../data/campusData';

export type PeakMode = 'auto' | 'peak' | 'normal';

interface RouteControlsProps {
  startId: string;
  endId: string;
  gapMinutes: number;
  selectedTags: SpotTag[];
  peakMode: PeakMode;
  isLunchPeakActive: boolean;
  onChangeStart: (id: string) => void;
  onChangeEnd: (id: string) => void;
  onSwapLocations: () => void;
  onChangeGapMinutes: (mins: number) => void;
  onToggleTag: (tag: SpotTag) => void;
  onChangePeakMode: (mode: PeakMode) => void;
  onFindSpots: () => void;
  onResetFilters: () => void;
}

export default function RouteControls({
  startId,
  endId,
  gapMinutes,
  selectedTags,
  peakMode,
  isLunchPeakActive,
  onChangeStart,
  onChangeEnd,
  onSwapLocations,
  onChangeGapMinutes,
  onToggleTag,
  onChangePeakMode,
  onFindSpots,
  onResetFilters,
}: RouteControlsProps) {
  return (
    <aside
      id="route-controls"
      className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 backdrop-blur-md lg:sticky lg:top-6"
    >
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-100">
          01. 이동 정보 설정
        </h2>
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          초기화
        </button>
      </div>

      {/* Origin & Destination */}
      <div className="space-y-3.5">
        <div>
          <label
            htmlFor="start-building"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            직전 수업 강의실 (출발)
          </label>
          <select
            id="start-building"
            value={startId}
            onChange={(e) => onChangeStart(e.target.value)}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 outline-none transition-colors focus:border-sky-400"
          >
            {BUILDINGS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="h-px flex-1 bg-slate-800" />
          <button
            type="button"
            onClick={onSwapLocations}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-sky-300 whitespace-nowrap shrink-0"
            title="출발과 도착 강의실 맞바꾸기"
          >
            <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
            출발·도착 교대
          </button>
          <div className="h-px flex-1 bg-slate-800" />
        </div>

        <div>
          <label
            htmlFor="end-building"
            className="mb-1.5 block text-xs font-medium text-slate-300"
          >
            다음 수업 강의실 (도착)
          </label>
          <select
            id="end-building"
            value={endId}
            onChange={(e) => onChangeEnd(e.target.value)}
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 outline-none transition-colors focus:border-sky-400"
          >
            {BUILDINGS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Gap Duration: Presets + Continuous Slider */}
      <div className="mt-5 border-t border-slate-800/80 pt-5">
        <div className="mb-2.5 flex items-center justify-between">
          <label
            htmlFor="gap-slider"
            className="text-xs font-medium text-slate-300"
          >
            총 공강 시간
          </label>
          <span className="font-mono-num text-base font-bold text-sky-300 tabular-nums">
            {gapMinutes}분
          </span>
        </div>

        <div className="mb-3 grid grid-cols-5 gap-1.5">
          {TIME_PRESETS.map((preset) => {
            const active = gapMinutes === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => onChangeGapMinutes(preset)}
                className={`rounded-lg border py-2 text-xs font-medium tabular-nums transition-colors whitespace-nowrap ${
                  active
                    ? 'border-sky-400 bg-sky-500/15 font-semibold text-sky-200'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {preset}분
              </button>
            );
          })}
        </div>

        <input
          id="gap-slider"
          type="range"
          min={20}
          max={180}
          step={5}
          value={gapMinutes}
          onChange={(e) => onChangeGapMinutes(Number(e.target.value))}
          className="jbnu-range w-full"
          aria-label="공강 시간 슬라이더"
        />
        <div className="mt-1.5 flex justify-between text-[11px] text-slate-500 tabular-nums">
          <span>20분</span>
          <span>60분</span>
          <span>120분</span>
          <span>180분</span>
        </div>
      </div>

      {/* Peak Time Simulation / Detection */}
      <div className="mt-5 border-t border-slate-800/80 pt-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
            <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            시간대 웨이팅 반영
          </span>
          <span
            className={`text-xs font-medium ${
              isLunchPeakActive ? 'text-amber-300' : 'text-emerald-300'
            }`}
          >
            {isLunchPeakActive ? '피크 +8분 적용' : '일반 대기 적용'}
          </span>
        </div>

        <div
          className="grid grid-cols-3 gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1"
          role="group"
          aria-label="시간대 대기 모드"
        >
          {[
            { id: 'auto' as PeakMode, label: '현재 시각' },
            { id: 'peak' as PeakMode, label: '점심 피크' },
            { id: 'normal' as PeakMode, label: '일반 시간' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangePeakMode(opt.id)}
              className={`rounded-md py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                peakMode === opt.id
                  ? 'bg-slate-800 text-sky-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
          11:40~13:10 점심 피크 시 구정문·교내 상업 카페 웨이팅 +8분이 자동 가산됩니다.
        </p>
      </div>

      {/* Condition Tags */}
      <div className="mt-5 border-t border-slate-800/80 pt-5">
        <h3 className="mb-2.5 text-sm font-semibold text-slate-100">
          02. 컨디션 · 목적 선택
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {TAG_OPTIONS.map((tag) => {
            const active = selectedTags.includes(tag.id);
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => onToggleTag(tag.id)}
                title={tag.description}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {tag.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Action */}
      <button
        type="button"
        onClick={onFindSpots}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-sky-400 px-4 py-3 text-sm font-bold text-slate-950 transition-colors hover:bg-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
      >
        <Navigation className="h-4 w-4" aria-hidden="true" />
        최적 동선 스팟 찾기
      </button>

      <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
        이동 시간은 직선거리에 보행 우회 계수(1.2x)를 적용한 추정치입니다. 순수 체류 15분 이상 스팟만 추천합니다.
      </p>
    </aside>
  );
}
