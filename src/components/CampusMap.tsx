import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { Building, EvaluatedSpot } from '../data/campusData';

interface CampusMapProps {
  startBuilding: Building;
  endBuilding: Building;
  viableSpots: EvaluatedSpot[];
  selectedSpotId: string | null;
  onSelectSpot: (spotId: string) => void;
}

type MapTheme = 'osm' | 'dark';

function createPinIcon(kind: 'start' | 'end' | 'spot' | 'spot-active') {
  const className =
    kind === 'start'
      ? 'jbnu-pin jbnu-pin-start'
      : kind === 'end'
        ? 'jbnu-pin jbnu-pin-end'
        : kind === 'spot-active'
          ? 'jbnu-pin jbnu-pin-spot-active'
          : 'jbnu-pin jbnu-pin-spot';

  const size = kind === 'spot-active' ? 24 : 20;
  return L.divIcon({
    className: 'custom-marker',
    html: `<div class="${className}"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export default function CampusMap({
  startBuilding,
  endBuilding,
  viableSpots,
  selectedSpotId,
  onSelectSpot,
}: CampusMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const hasInitializedViewRef = useRef<boolean>(false);
  const [mapTheme, setMapTheme] = useState<MapTheme>('osm');

  // Slight visual offset for spots sharing exact building coordinates (e.g., Central Library floors)
  const displayCoordsById = useMemo(() => {
    const seen = new Map<string, number>();
    const coords = new Map<string, [number, number]>();

    viableSpots.forEach(({ spot }) => {
      const key = `${spot.lat.toFixed(5)},${spot.lng.toFixed(5)}`;
      const count = seen.get(key) ?? 0;
      seen.set(key, count + 1);

      if (count === 0) {
        coords.set(spot.id, [spot.lat, spot.lng]);
      } else {
        const angle = (count * 2 * Math.PI) / 5;
        const radius = 0.00014;
        coords.set(spot.id, [
          spot.lat + Math.sin(angle) * radius,
          spot.lng + Math.cos(angle) * radius,
        ]);
      }
    });

    return coords;
  }, [viableSpots]);

  // Initialize Leaflet map once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    const map = L.map(container, {
      scrollWheelZoom: false,
      zoomControl: true,
    }).setView([35.8463, 127.1286], 16);

    const group = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = group;
    hasInitializedViewRef.current = false;

    const handleResize = () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize({ animate: false });
      }
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(handleResize)
        : null;
    resizeObserver?.observe(container);

    const timer = window.setTimeout(handleResize, 150);

    return () => {
      window.clearTimeout(timer);
      resizeObserver?.disconnect();
      map.stop();
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
      tileLayerRef.current = null;
      hasInitializedViewRef.current = false;
    };
  }, []);

  // Update tile layer when theme changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const tileUrl =
      mapTheme === 'dark'
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

    const attribution =
      mapTheme === 'dark'
        ? '&copy; OpenStreetMap &copy; CARTO'
        : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

    const tileLayer = L.tileLayer(tileUrl, {
      maxZoom: 19,
      attribution,
    }).addTo(map);

    tileLayerRef.current = tileLayer;
  }, [mapTheme]);

  // Draw markers and route
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    map.stop();
    map.invalidateSize({ animate: false });
    group.clearLayers();

    const startLatLng: [number, number] = [startBuilding.lat, startBuilding.lng];
    const endLatLng: [number, number] = [endBuilding.lat, endBuilding.lng];

    const startMarker = L.marker(startLatLng, {
      icon: createPinIcon('start'),
      zIndexOffset: 400,
    }).bindPopup(`<strong>출발 강의실</strong><br/>${startBuilding.name}`);

    const endMarker = L.marker(endLatLng, {
      icon: createPinIcon('end'),
      zIndexOffset: 400,
    }).bindPopup(`<strong>다음 수업</strong><br/>${endBuilding.name}`);

    group.addLayer(startMarker);
    group.addLayer(endMarker);

    let activeEval: EvaluatedSpot | undefined;
    let activeMarker: L.Marker | undefined;

    viableSpots.forEach((item) => {
      const isActive = item.spot.id === selectedSpotId;
      const pos = displayCoordsById.get(item.spot.id) ?? [item.spot.lat, item.spot.lng];

      const marker = L.marker(pos, {
        icon: createPinIcon(isActive ? 'spot-active' : 'spot'),
        zIndexOffset: isActive ? 900 : 200,
      }).bindPopup(
        `<div style="min-width:165px">
          <strong style="color:#38bdf8">${item.spot.name}</strong><br/>
          <span>순수 체류 <b style="color:#34d399">${item.usable}분</b> · 이동 ${item.totalWalk}분 · 대기 ${item.wait}분</span><br/>
          <span style="color:#94a3b8">혼잡도: ${item.crowdStatus}</span>
        </div>`
      );

      marker.on('click', () => {
        onSelectSpot(item.spot.id);
      });

      group.addLayer(marker);

      if (isActive) {
        activeEval = item;
        activeMarker = marker;
      }
    });

    const size = map.getSize();
    const hasValidSize = size.x > 0 && size.y > 0;

    if (activeEval) {
      const activePos = displayCoordsById.get(activeEval.spot.id) ?? [
        activeEval.spot.lat,
        activeEval.spot.lng,
      ];

      if (Number.isFinite(activePos[0]) && Number.isFinite(activePos[1])) {
        const routeLine = L.polyline([startLatLng, activePos, endLatLng], {
          color: '#38bdf8',
          weight: 3.5,
          dashArray: '7, 8',
          opacity: 0.92,
        });
        group.addLayer(routeLine);

        if (!hasInitializedViewRef.current || !hasValidSize) {
          map.setView(activePos, 17, { animate: false });
        } else {
          map.setView(activePos, 17, { animate: true });
        }

        hasInitializedViewRef.current = true;
        if (activeMarker && hasValidSize) {
          activeMarker.openPopup();
        }
      }
    } else {
      const points: [number, number][] = [
        startLatLng,
        endLatLng,
        ...viableSpots.map(
          (item) =>
            displayCoordsById.get(item.spot.id) ??
            ([item.spot.lat, item.spot.lng] as [number, number])
        ),
      ].filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng));

      if (points.length > 0 && hasValidSize) {
        map.fitBounds(L.latLngBounds(points), {
          padding: [36, 36],
          maxZoom: 16,
          animate: false,
        });
        hasInitializedViewRef.current = true;
      }
    }
  }, [
    startBuilding,
    endBuilding,
    viableSpots,
    selectedSpotId,
    displayCoordsById,
    onSelectSpot,
  ]);

  return (
    <section
      id="campus-map"
      className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 backdrop-blur-md"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="text-sm font-semibold text-slate-100">캠퍼스 동선 미리보기</h2>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-400" aria-hidden="true" />
              출발
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-400" aria-hidden="true" />
              추천 스팟
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" aria-hidden="true" />
              다음 수업
            </span>
          </div>
        </div>

        <div
          className="inline-flex items-center rounded-lg border border-slate-800 bg-slate-950 p-0.5 text-xs"
          role="group"
          aria-label="지도 스타일 전환"
        >
          <button
            type="button"
            onClick={() => setMapTheme('osm')}
            className={`rounded-md px-2.5 py-1 font-medium whitespace-nowrap transition-colors ${
              mapTheme === 'osm'
                ? 'bg-slate-800 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            캠퍼스 상세
          </button>
          <button
            type="button"
            onClick={() => setMapTheme('dark')}
            className={`rounded-md px-2.5 py-1 font-medium whitespace-nowrap transition-colors ${
              mapTheme === 'dark'
                ? 'bg-slate-800 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            다크 모드
          </button>
        </div>
      </div>

      <div
        ref={mapContainerRef}
        className="h-[340px] w-full overflow-hidden rounded-xl border border-slate-800 sm:h-[380px]"
      />

      <p className="mt-2.5 px-1 text-xs text-slate-500">
        점선은 출발 강의실 → 선택 스팟 → 다음 수업 강의실의 직선 개략 동선입니다. 마커나 카드를 클릭하면 동선이 표시됩니다.
      </p>
    </section>
  );
}
