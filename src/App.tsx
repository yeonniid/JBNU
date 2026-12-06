import { useCallback, useEffect, useMemo, useState } from 'react';
import { Clock, Search } from 'lucide-react';
import CampusMap from './components/CampusMap';
import RouteControls, { PeakMode } from './components/RouteControls';
import SpotCard from './components/SpotCard';
import {
  BUILDINGS,
  calcWalkMinutes,
  CrowdReport,
  CrowdStatus,
  EvaluatedSpot,
  isRealTimeLunchPeak,
  SPOTS,
  SpotArea,
  SpotTag,
} from './data/campusData';

type AreaFilter = '전체' | SpotArea;
type SortMode = 'recommended' | 'usable' | 'walk';

const CROWD_STORAGE_KEY = 'jbnu_gap_crowd_reports_v1';

function loadSavedCrowdReports(): Record<string, CrowdReport> {
  try {
    const raw = window.localStorage.getItem(CROWD_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, CrowdReport>;
  } catch {
    return {};
  }
}

export default function App() {
  const [startId, setStartId] = useState<string>('edu');
  const [endId, setEndId] = useState<string>('lib');
  const [gapMinutes, setGapMinutes] = useState<number>(45);
  const [selectedTags, setSelectedTags] = useState<SpotTag[]>(['#조용한카공']);
  const [peakMode, setPeakMode] = useState<PeakMode>('auto');
  const [areaFilter, setAreaFilter] = useState<AreaFilter>('전체');
  const [sortMode, setSortMode] = useState<SortMode>('recommended');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);
  const [crowdReports, setCrowdReports] = useState<Record<string, CrowdReport>>(
    loadSavedCrowdReports
  );
  const [now, setNow] = useState<Date>(() => new Date());

  // Refresh clock every minute for live lunch peak detection
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(new Date());
    }, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CROWD_STORAGE_KEY, JSON.stringify(crowdReports));
    } catch {
      // Ignore storage quota errors
    }
  }, [crowdReports]);

  const realLunchPeak = isRealTimeLunchPeak(now);
  const isLunchPeakActive =
    peakMode === 'auto' ? realLunchPeak : peakMode === 'peak';

  const startBuilding = useMemo(
    () => BUILDINGS.find((b) => b.id === startId) ?? BUILDINGS[0],
    [startId]
  );
  const endBuilding = useMemo(
    () => BUILDINGS.find((b) => b.id === endId) ?? BUILDINGS[BUILDINGS.length - 1],
    [endId]
  );

  const evaluatedSpots = useMemo<EvaluatedSpot[]>(() => {
    return SPOTS.map((spot) => {
      const walkToSpot = calcWalkMinutes(
        startBuilding.lat,
        startBuilding.lng,
        spot.lat,
        spot.lng
      );
      const walkToEnd = calcWalkMinutes(
        spot.lat,
        spot.lng,
        endBuilding.lat,
        endBuilding.lng
      );
      const totalWalk = walkToSpot + walkToEnd;
      const report = crowdReports[spot.id];
      const baseWait = report ? report.manualWait : spot.baseWait;
      const peakPenalty = isLunchPeakActive && spot.isCommercial ? 8 : 0;
      const wait = baseWait + peakPenalty;
      const usable = gapMinutes - (totalWalk + wait);
      const matchCount = selectedTags.filter((tag) =>
        spot.tags.includes(tag)
      ).length;

      return {
        spot,
        walkToSpot,
        walkToEnd,
        totalWalk,
        baseWait,
        peakPenalty,
        wait,
        usable,
        matchCount,
        crowdStatus: report ? report.status : spot.defaultCrowd,
        isUserReported: Boolean(report),
      };
    });
  }, [
    startBuilding,
    endBuilding,
    gapMinutes,
    selectedTags,
    isLunchPeakActive,
    crowdReports,
  ]);

  const viableSpots = useMemo<EvaluatedSpot[]>(() => {
    const query = searchQuery.trim().toLowerCase();

    return evaluatedSpots
      .filter((item) => item.usable >= 15)
      .filter((item) =>
        areaFilter === '전체' ? true : item.spot.area === areaFilter
      )
      .filter((item) => {
        if (!query) return true;
        return (
          item.spot.name.toLowerCase().includes(query) ||
          item.spot.category.toLowerCase().includes(query) ||
          item.spot.tip.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (sortMode === 'usable') {
          return b.usable - a.usable || b.matchCount - a.matchCount;
        }
        if (sortMode === 'walk') {
          return a.totalWalk - b.totalWalk || b.usable - a.usable;
        }
        return b.matchCount - a.matchCount || b.usable - a.usable;
      });
  }, [evaluatedSpots, areaFilter, searchQuery, sortMode]);

  // Keep selectedSpotId valid when results change
  const activeSelectedId = useMemo(() => {
    if (selectedSpotId && viableSpots.some((item) => item.spot.id === selectedSpotId)) {
      return selectedSpotId;
    }
    return viableSpots.length > 0 ? viableSpots[0].spot.id : null;
  }, [selectedSpotId, viableSpots]);

  const bestSpot = viableSpots[0] ?? null;

  const formattedTime = useMemo(() => {
    return now.toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }, [now]);

  const handleToggleTag = useCallback((tag: SpotTag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
    setSelectedSpotId(null);
  }, []);

  const handleSwapLocations = useCallback(() => {
    setStartId(endId);
    setEndId(startId);
    setSelectedSpotId(null);
  }, [startId, endId]);

  const handleReportCrowd = useCallback(
    (spotId: string, status: CrowdStatus, manualWait: number) => {
      setCrowdReports((prev) => ({
        ...prev,
        [spotId]: {
          status,
          manualWait,
          updatedAt: Date.now(),
        },
      }));
    },
    []
  );

  const handleResetCrowd = useCallback((spotId: string) => {
    setCrowdReports((prev) => {
      const next = { ...prev };
      delete next[spotId];
      return next;
    });
  }, []);

  const handleResetFilters = useCallback(() => {
    setStartId('edu');
    setEndId('lib');
    setGapMinutes(45);
    setSelectedTags(['#조용한카공']);
    setPeakMode('auto');
    setAreaFilter('전체');
    setSortMode('recommended');
    setSearchQuery('');
    setSelectedSpotId(null);
  }, []);

  const handleScrollToResults = useCallback(() => {
    setSelectedSpotId(null);
    const el = document.getElementById('spot-results');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const reportedCount = Object.keys(crowdReports).length;

  return (
    <div className="min-h-screen text-slate-100">
      {/* Top Bar Contract: 3 zones */}
      <header className="border-b border-slate-800/80 bg-slate-950/60 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-5 py-4 sm:px-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-sky-300 whitespace-nowrap shrink-0"
          >
            JBNU GAP
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400"
            aria-label="주요 섹션 이동"
          >
            <a
              href="#route-controls"
              className="transition-colors hover:text-slate-100 whitespace-nowrap shrink-0"
            >
              동선 설정
            </a>
            <a
              href="#campus-map"
              className="transition-colors hover:text-slate-100 whitespace-nowrap shrink-0"
            >
              캠퍼스 지도
            </a>
            <a
              href="#spot-results"
              className="transition-colors hover:text-slate-100 whitespace-nowrap shrink-0"
            >
              추천 스팟
            </a>
          </nav>

          <button
            type="button"
            onClick={handleScrollToResults}
            className="rounded-lg bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-sky-300 whitespace-nowrap shrink-0"
          >
            추천 스팟 보기
          </button>
        </div>
      </header>

      <div id="top" className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 sm:py-9">
        {/* Hero */}
        <section className="mb-7 flex flex-col justify-between gap-5 border-b border-slate-800/70 pb-7 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="mb-2 text-xs font-semibold tracking-wider text-sky-400">
              전북대학교 전주캠퍼스 · {SPOTS.length}개 교내·구정문 스팟
            </p>
            <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight text-slate-50 sm:text-4xl">
              공강을 낭비하지 않는 가장 똑똑한 캠퍼스 동선
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-400 sm:text-base">
              단과대 독서실·도서관·구정문 스팟의 도보 이동 시간과 점심 피크 웨이팅을 역산해
              실제로 15분 이상 머물 수 있는 장소만 골라드립니다.
            </p>
          </div>

          <div className="flex flex-col items-start gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-xs lg:items-end lg:text-right shrink-0">
            <div className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
              <Clock
                className={`h-3.5 w-3.5 ${
                  isLunchPeakActive ? 'text-amber-300' : 'text-emerald-300'
                }`}
                aria-hidden="true"
              />
              <span
                className={
                  isLunchPeakActive ? 'text-amber-300' : 'text-emerald-300'
                }
              >
                {isLunchPeakActive
                  ? '점심 피크(11:40~13:10): 구정문·상업 스팟 웨이팅 +8분 반영 중'
                  : '일반 시간대: 교내·구정문 정상 웨이팅 반영 중'}
              </span>
            </div>
            <div className="text-slate-400 tabular-nums">
              현재 시각 {formattedTime} · 기준 모드{' '}
              {peakMode === 'auto'
                ? '자동 감지'
                : peakMode === 'peak'
                  ? '피크 미리보기'
                  : '일반 시간 고정'}
            </div>
          </div>
        </section>

        {/* Main Workspace Grid */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          <RouteControls
            startId={startId}
            endId={endId}
            gapMinutes={gapMinutes}
            selectedTags={selectedTags}
            peakMode={peakMode}
            isLunchPeakActive={isLunchPeakActive}
            onChangeStart={(id) => {
              setStartId(id);
              setSelectedSpotId(null);
            }}
            onChangeEnd={(id) => {
              setEndId(id);
              setSelectedSpotId(null);
            }}
            onSwapLocations={handleSwapLocations}
            onChangeGapMinutes={(mins) => {
              setGapMinutes(mins);
              setSelectedSpotId(null);
            }}
            onToggleTag={handleToggleTag}
            onChangePeakMode={(mode) => {
              setPeakMode(mode);
              setSelectedSpotId(null);
            }}
            onFindSpots={handleScrollToResults}
            onResetFilters={handleResetFilters}
          />

          <main className="min-w-0 space-y-6">
            <CampusMap
              startBuilding={startBuilding}
              endBuilding={endBuilding}
              viableSpots={viableSpots}
              selectedSpotId={activeSelectedId}
              onSelectSpot={(id) => setSelectedSpotId(id)}
            />

            {/* Summary KPI Strip */}
            <section
              aria-label="공강 시간 요약"
              className="grid grid-cols-3 divide-x divide-slate-800 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75"
            >
              <div className="p-4">
                <div className="text-xs text-slate-400">총 공강 시간</div>
                <div className="font-mono-num mt-1 text-xl font-bold text-slate-100 tabular-nums sm:text-2xl">
                  {gapMinutes}분
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-slate-400">최대 순수 체류</div>
                <div className="font-mono-num mt-1 text-xl font-bold text-emerald-300 tabular-nums sm:text-2xl">
                  {bestSpot ? `${bestSpot.usable}분` : '없음'}
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-slate-400">최적 이동·대기</div>
                <div className="font-mono-num mt-1 text-xl font-bold text-sky-300 tabular-nums sm:text-2xl">
                  {bestSpot ? `${bestSpot.totalWalk + bestSpot.wait}분` : '—'}
                </div>
              </div>
            </section>

            {/* Results Section */}
            <section id="spot-results" className="space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h2 className="text-lg font-semibold text-slate-100">
                    맞춤 추천 스팟 리스트
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                    총 {viableSpots.length}곳 이용 가능 (15분 이상 체류 기준)
                    {selectedTags.length > 0 &&
                      ` · 선택 조건 ${selectedTags.length}개 우선 반영`}
                    {reportedCount > 0 && ` · 실시간 제보 ${reportedCount}건 적용 중`}
                  </p>
                </div>

                {reportedCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setCrowdReports({})}
                    className="self-start rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-700 hover:text-slate-100 whitespace-nowrap sm:self-auto"
                  >
                    전체 혼잡도 제보 초기화
                  </button>
                )}
              </div>

              {/* Filter & Search Toolbar */}
              <div className="flex flex-col gap-3 rounded-xl border border-slate-800/90 bg-slate-900/60 p-3 sm:flex-row sm:items-center sm:justify-between">
                <div
                  className="flex flex-wrap gap-1"
                  role="tablist"
                  aria-label="구역 필터"
                >
                  {(
                    [
                      '전체',
                      '교내 독서실·도서관',
                      '교내 라운지·휴식',
                      '구정문·상권',
                    ] as AreaFilter[]
                  ).map((area) => (
                    <button
                      key={area}
                      type="button"
                      role="tab"
                      aria-selected={areaFilter === area}
                      onClick={() => {
                        setAreaFilter(area);
                        setSelectedSpotId(null);
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        areaFilter === area
                          ? 'bg-slate-800 text-sky-300'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {area}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-44 sm:flex-none">
                    <Search
                      className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="스팟명 검색..."
                      aria-label="스팟 이름 검색"
                      className="w-full rounded-lg border border-slate-800 bg-slate-950 py-1.5 pl-8 pr-2.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none focus:border-sky-400"
                    />
                  </div>

                  <select
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                    aria-label="정렬 기준"
                    className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-sky-400"
                  >
                    <option value="recommended">태그+효율 추천순</option>
                    <option value="usable">순수 체류 긴 순</option>
                    <option value="walk">도보 이동 짧은 순</option>
                  </select>
                </div>
              </div>

              {/* Spot Cards Grid or Empty State */}
              {viableSpots.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 px-6 py-12 text-center">
                  <p className="text-sm font-semibold text-amber-300">
                    입력하신 공강 시간({gapMinutes}분) 내에 15분 이상 머물 수 있는 스팟이 없습니다.
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    이동 시간과 대기 시간을 제외하면 체류 시간이 부족합니다. 공강 시간을 늘리거나 구역·검색어 필터를 초기화해 보세요.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    {gapMinutes < 180 && (
                      <button
                        type="button"
                        onClick={() =>
                          setGapMinutes((prev) => Math.min(180, prev + 15))
                        }
                        className="rounded-lg bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-sky-300"
                      >
                        공강 시간 +15분 늘리기
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setAreaFilter('전체');
                        setSearchQuery('');
                      }}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600"
                    >
                      구역·검색 필터 초기화
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {viableSpots.map((item, idx) => (
                    <SpotCard
                      key={item.spot.id}
                      item={item}
                      rank={idx + 1}
                      totalGap={gapMinutes}
                      isSelected={item.spot.id === activeSelectedId}
                      selectedTags={selectedTags}
                      onSelect={() => setSelectedSpotId(item.spot.id)}
                      onReportCrowd={handleReportCrowd}
                      onResetCrowd={handleResetCrowd}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-800/80 pt-5 text-xs leading-relaxed text-slate-500">
              ※ 장소별 좌표, 기본 웨이팅, 콘센트 유무 및 이용 팁은 전북대학교 전주캠퍼스 시설 안내와 구정문 일대 데이터를 기반으로 구성된 참고 정보입니다. 실제 보행 경로·신호·운영 시간에 따라 차이가 있을 수 있으니 방문 전 개방 여부를 확인하세요. 지도 © OpenStreetMap contributors · Leaflet
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
}
