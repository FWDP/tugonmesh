'use client';
import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CloudRain,
  Navigation,
  Shield,
  TriangleAlert,
  Flag,
  Layers,
  Crosshair,
  Plus,
  Minus,
  LocateFixed,
} from 'lucide-react';
import type { Map as MapInstance } from 'maplibre-gl';
import { layers, type Asset, type Layer } from '@/lib/fixtures';
import { Badge } from './ui';

const icons = {
  CCTV: Camera,
  Aircraft: Navigation,
  Sensors: CloudRain,
  Incidents: TriangleAlert,
  Teams: Shield,
  Evacuation: Flag,
};
const lake = [
  [0, 0],
  [100, 0],
  [100, 39],
  [90, 36],
  [78, 48],
  [71, 50],
  [65, 56],
  [57, 47],
  [53, 54],
  [45, 52],
  [40, 46],
  [29, 44],
  [20, 37],
  [12, 41],
  [0, 29],
];
const project = (x: number, y: number): [number, number] => [
  121.06 + x * 0.0033,
  14.37 - y * 0.0021,
];
const shoreline = [...lake, lake[0]].map(([x, y]) => project(x, y));

export function OpsMap({
  points,
  compact = false,
  onOpen,
  onSelect,
  availableLayers = layers,
}: {
  points: Asset[];
  compact?: boolean;
  onOpen?: (id: string) => void;
  availableLayers?: readonly Layer[];
  onSelect?: (id: string) => void;
}) {
  const [enabled, setEnabled] = useState<Layer[]>([...layers]);
  const [mode, setMode] = useState<'schematic' | 'loading' | 'engine'>(
    'schematic',
  );
  const [selected, setSelected] = useState('');
  const [positions, setPositions] = useState<
    Record<string, { x: number; y: number }>
  >({});
  const [failed, setFailed] = useState(false);
  const engine = useRef<MapInstance | null>(null);
  const [scale, setScale] = useState(1);
  const container = useRef<HTMLDivElement>(null);
  const mapRequested = mode !== 'schematic';
  useEffect(() => {
    if (!mapRequested) return;
    let active = true;
    let map: MapInstance | undefined;
    const fallback = () => {
      if (active) {
        setFailed(true);
        setMode('schematic');
      }
    };
    const timeout = window.setTimeout(fallback, 4500);
    import('maplibre-gl')
      .then(({ Map, setWorkerUrl }) => {
        if (!active || !container.current) return;
        setWorkerUrl('/maplibre-worker.mjs');
        map = new Map({
          container: container.current,
          center: project(50, 50),
          zoom: 10.4,
          attributionControl: false,
          style: {
            version: 8,
            sources: {
              lagoon: {
                type: 'geojson',
                data: {
                  type: 'Feature',
                  properties: {},
                  geometry: { type: 'Polygon', coordinates: [shoreline] },
                },
              },
              roads: {
                type: 'geojson',
                data: {
                  type: 'Feature',
                  properties: {},
                  geometry: {
                    type: 'LineString',
                    coordinates: [
                      [0, 54],
                      [25, 48],
                      [45, 70],
                      [65, 66],
                      [100, 78],
                    ].map(([x, y]) => project(x, y)),
                  },
                },
              },
            },
            layers: [
              {
                id: 'land',
                type: 'background',
                paint: { 'background-color': '#183b39' },
              },
              {
                id: 'water',
                type: 'fill',
                source: 'lagoon',
                paint: { 'fill-color': '#15304a' },
              },
              {
                id: 'waterline',
                type: 'line',
                source: 'lagoon',
                paint: { 'line-color': '#387a73', 'line-width': 2 },
              },
              {
                id: 'road',
                type: 'line',
                source: 'roads',
                paint: { 'line-color': '#577368', 'line-width': 2 },
              },
            ],
          },
        });
        engine.current = map;
        const update = () => {
          if (!active || !map) return;
          const bounds = map.getContainer().getBoundingClientRect();
          if (!bounds.width || !bounds.height) return;
          setPositions(
            Object.fromEntries(
              points.map((p) => {
                const position = map!.project(project(p.x, p.y));
                return [
                  p.id,
                  {
                    x: (position.x / bounds.width) * 100,
                    y: (position.y / bounds.height) * 100,
                  },
                ];
              }),
            ),
          );
        };
        map.on('error', fallback);
        map.on('move', update);
        map.on('resize', update);
        map.on('load', () => {
          window.clearTimeout(timeout);
          map!.fitBounds([project(0, 100), project(100, 0)], {
            padding: 16,
            duration: 0,
          });
          update();
          if (active) setMode('engine');
        });
      })
      .catch(fallback);
    return () => {
      active = false;
      window.clearTimeout(timeout);
      map?.remove();
      engine.current = null;
    };
    // The engine stays mounted when loading transitions to ready.
  }, [mapRequested, points]);
  const current = points.find(
    (p) => p.id === selected && enabled.includes(p.layer),
  );
  return (
    <div className={'map-block ' + (compact ? 'compact' : '')}>
      <div className="map-controls">
        <div className="map-layers">
          <Layers size={16} />
          {availableLayers.map((layer) => (
            <button
              key={layer}
              aria-pressed={enabled.includes(layer)}
              onClick={() =>
                setEnabled((old) =>
                  old.includes(layer)
                    ? old.filter((l) => l !== layer)
                    : [...old, layer],
                )
              }
            >
              {(() => {
                const Icon = icons[layer];
                return <Icon size={12} />;
              })()}{' '}
              {layer}
            </button>
          ))}
        </div>
        <button
          className="button small ghost"
          onClick={() => {
            setFailed(false);
            setMode(mode === 'schematic' ? 'loading' : 'schematic');
          }}
        >
          {mode === 'schematic' ? 'Open MapLibre' : 'Use schematic'}
        </button>
      </div>
      <div className="map-stage">
        <div className="map-view-tools" aria-label="Map view controls">
          <button
            className="icon-button"
            aria-label="Zoom in"
            disabled={mode !== 'engine' && scale === 1.6}
            onClick={() =>
              mode === 'engine'
                ? engine.current?.zoomIn({ duration: 0 })
                : setScale(1.6)
            }
          >
            <Plus size={17} />
          </button>
          <button
            className="icon-button"
            aria-label="Zoom out"
            disabled={mode !== 'engine' && scale === 1}
            onClick={() =>
              mode === 'engine'
                ? engine.current?.zoomOut({ duration: 0 })
                : setScale(1)
            }
          >
            <Minus size={17} />
          </button>
          <button
            className="icon-button"
            aria-label="Fit map to area"
            onClick={() => {
              setScale(1);
              setSelected('');
              if (mode === 'engine')
                engine.current?.fitBounds([project(0, 100), project(100, 0)], {
                  padding: 16,
                  duration: 0,
                });
            }}
          >
            <LocateFixed size={17} />
          </button>
        </div>
        <div
          className={'map-engine ' + (mode === 'engine' ? 'shown' : '')}
          ref={container}
        />
        {mode !== 'engine' && (
          <svg
            viewBox="0 0 1000 420"
            preserveAspectRatio="none"
            className="schematic"
            style={{ transform: `scale(${scale})`, transformOrigin: '50% 65%' }}
            aria-hidden="true"
          >
            <defs>
              <pattern
                id="grid"
                width="42"
                height="42"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 42 0 L 0 0 0 42"
                  fill="none"
                  stroke="#8dc3b5"
                  strokeOpacity=".14"
                  strokeWidth="1"
                />
              </pattern>
              <radialGradient id="terrain">
                <stop stopColor="#264a41" />
                <stop offset="1" stopColor="#132d2b" />
              </radialGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#terrain)" />
            <path
              d={
                'M' +
                lake.map(([x, y]) => [x * 10, y * 4.2].join(' ')).join('L') +
                'Z'
              }
              fill="#16374a"
              stroke="#426e70"
              strokeWidth="2"
            />
            <g fill="none" stroke="#628578" opacity=".57">
              <path
                d="M-20 245Q171 166 255 205T430 295Q603 350 673 274T1030 339"
                strokeWidth="3"
              />
              <path
                d="M-20 330Q188 276 276 306T526 359Q663 388 784 333T1030 385M87 420Q96 365 204 332T228 204M405 429Q375 377 428 316T463 245M692 430Q650 403 672 334T730 203M890 429Q899 358 955 316T977 169"
                strokeWidth="1.5"
              />
              <path
                d="M10 400q60-70 140-52t102 56m-80 18q55-58 122-54t95 49m347 4q57-40 151-25t105 7"
                strokeDasharray="4 5"
              />
            </g>
            <rect width="100%" height="100%" fill="url(#grid)" />
            <g
              fill="#b1cad1"
              fontSize="12"
              fontFamily="sans-serif"
              letterSpacing="3"
            >
              <text x="440" y="100">
                LAGUNA DE BAY
              </text>
              <text x="122" y="176">
                CALAMBA
              </text>
              <text x="355" y="240">
                LOS BAÑOS
              </text>
              <text x="690" y="211">
                BAY
              </text>
            </g>
          </svg>
        )}
        {points
          .filter((p) => enabled.includes(p.layer))
          .map((point) => {
            const Icon = icons[point.layer];
            const position =
              mode === 'engine'
                ? positions[point.id]
                : {
                    x: 50 + (point.x - 50) * scale,
                    y: 65 + (point.y - 65) * scale,
                  };
            return position &&
              position.x >= 0 &&
              position.x <= 100 &&
              position.y >= 0 &&
              position.y <= 100 ? (
              <button
                key={point.id}
                className={'map-marker ' + point.layer.toLowerCase()}
                style={{ left: position.x + '%', top: position.y + '%' }}
                onClick={() => {
                  setSelected(point.id);
                  onSelect?.(point.id);
                }}
                title={point.name}
                aria-label={point.name}
              >
                <Icon size={15} />
              </button>
            ) : null;
          })}
        {current && (
          <div className="map-popup">
            <button aria-label="Close marker" onClick={() => setSelected('')}>
              ×
            </button>
            <strong>{current.name}</strong>
            <small>
              {current.place} · {current.layer}
            </small>
            <Badge>{current.status}</Badge>
            {current.layer === 'Incidents' && onOpen && (
              <button
                className="text-button map-record"
                onClick={() => onOpen(current.id)}
              >
                Open incident
              </button>
            )}
          </div>
        )}
        <div className="map-note">
          <Crosshair size={13} />{' '}
          {failed
            ? 'MapLibre unavailable · local schematic'
            : mode === 'loading'
              ? 'Loading MapLibre · local schematic displayed'
              : mode === 'engine'
                ? 'MapLibre · local demonstration geometry'
                : 'Local schematic · illustrative locations'}
        </div>
      </div>
    </div>
  );
}
