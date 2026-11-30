import { assets, type Asset, type Event } from './fixtures';
import type { EnvironmentalProvider } from './providers';

export const metrics = {
  rainfall: {
    label: 'Rainfall',
    unit: 'mm',
    min: 0,
    max: 300,
    step: 1,
    limit: 15,
    direction: 'above',
  },
  soil: {
    label: 'Soil moisture',
    unit: '% VWC',
    min: 0,
    max: 100,
    step: 1,
    limit: 65,
    direction: 'above',
  },
  humidity: {
    label: 'Atmospheric humidity',
    unit: '% RH',
    min: 0,
    max: 100,
    step: 1,
    limit: 90,
    direction: 'above',
  },
  temperature: {
    label: 'Temperature',
    unit: '°C',
    min: -50,
    max: 70,
    step: 1,
    limit: 35,
    direction: 'above',
  },
  pressure: {
    label: 'Atmospheric pressure',
    unit: 'hPa',
    min: 800,
    max: 1100,
    step: 1,
    limit: 1005,
    direction: 'below',
  },
  water: {
    label: 'Water level',
    unit: 'm',
    min: 0,
    max: 30,
    step: 0.1,
    limit: 1.5,
    direction: 'above',
  },
  wind: {
    label: 'Wind speed',
    unit: 'km/h',
    min: 0,
    max: 350,
    step: 1,
    limit: 35,
    direction: 'above',
  },
} as const;

export type EnvironmentalMetric = keyof typeof metrics;
export type ThresholdOverrides = Partial<Record<EnvironmentalMetric, number>>;
export type StationThresholds = Record<string, ThresholdOverrides>;
export interface StationSensor {
  id: string;
  name: string;
  metrics: readonly EnvironmentalMetric[];
  connectivity: 'Connected' | 'Disconnected';
}
export interface MonitoringStation extends Asset {
  layer: 'Sensors';
  location: string;
  power: {
    source: 'Solar + battery' | 'Battery';
    batteryPercent: number;
    state: 'Charging' | 'Discharging' | 'Unavailable';
  };
  uplink: 'LoRaWAN' | 'Cellular' | 'MQTT gateway';
  lastTransmission: string;
  maintenance: 'Current' | 'Inspection due' | 'Service required';
  sensors: StationSensor[];
}
export interface EnvironmentalReading {
  observedAt: string;
  values: Record<EnvironmentalMetric, number>;
}
export interface ThresholdEvidence {
  stationId?: string;
  sensorId?: string;
  metric: EnvironmentalMetric;
  value: number;
  limit: number;
  observedAt: string;
}

export const metricKeys = Object.keys(metrics) as EnvironmentalMetric[];
export const thresholdFor = (
  metric: EnvironmentalMetric,
  overrides: ThresholdOverrides,
) => overrides[metric] ?? metrics[metric].limit;
export const exceedsThreshold = (
  metric: EnvironmentalMetric,
  value: number,
  limit: number,
) => (metrics[metric].direction === 'above' ? value > limit : value < limit);

export function validThreshold(
  metric: EnvironmentalMetric,
  value: unknown,
): value is number {
  const { min, max, step } = metrics[metric];
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max &&
    Math.abs(value / step - Math.round(value / step)) < 1e-8
  );
}

export function readThresholds(value: unknown): ThresholdOverrides {
  const thresholds: ThresholdOverrides = {};
  if (!value || typeof value !== 'object') return thresholds;
  const stored = value as Record<string, unknown>;
  for (const metric of metricKeys) {
    const limit = stored[metric];
    if (validThreshold(metric, limit)) thresholds[metric] = limit;
  }
  return thresholds;
}

export const stationLimit = (
  stationId: string,
  metric: EnvironmentalMetric,
  stationThresholds: StationThresholds,
  legacyThresholds: ThresholdOverrides,
) =>
  stationThresholds[stationId]?.[metric] ??
  thresholdFor(metric, legacyThresholds);

export function readStationThresholds(value: unknown): StationThresholds {
  if (!value || typeof value !== 'object') return {};
  const stored = value as Record<string, unknown>;
  return Object.fromEntries(
    stations.flatMap(({ id }) => {
      const overrides = readThresholds(stored[id]);
      return Object.keys(overrides).length ? [[id, overrides]] : [];
    }),
  );
}

export const sensorFor = (
  station: MonitoringStation,
  metric: EnvironmentalMetric,
) => station.sensors.find((sensor) => sensor.metrics.includes(metric));

export const belongsToStation = (event: Event, station: Asset) =>
  event.thresholdEvidence?.stationId
    ? event.thresholdEvidence.stationId === station.id
    : event.place === station.place && event.source === station.name;

export function hasPendingThreshold(
  events: Event[],
  station: Asset,
  evidence: ThresholdEvidence,
) {
  return events.some(
    (event) =>
      belongsToStation(event, station) &&
      event.state === 'Pending' &&
      event.thresholdEvidence?.metric === evidence.metric &&
      event.thresholdEvidence.limit === evidence.limit &&
      event.thresholdEvidence.observedAt === evidence.observedAt,
  );
}

const baseline = [
  [4, 48, 79, 24, 1010, 0.7, 6],
  [8, 52, 82, 25, 1009, 0.9, 8],
  [7, 55, 84, 25, 1009, 1.1, 9],
  [16, 59, 87, 26, 1008, 1.3, 10],
  [13, 63, 88, 26, 1008, 1.5, 14],
  [23, 68, 92, 26, 1007, 1.8, 15],
  [18, 71, 93, 27, 1006, 1.9, 12],
];
const offsets: Record<string, number[]> = {
  'S-01': [0, 0, 0, 0, 0, 0, 0],
  'S-02': [-2, -5, -4, 1, 1, -0.2, -1],
  'S-03': [-4, -10, -8, 2, 3, -0.4, 3],
  'S-04': [1, 2, 1, 0, 0, 0.1, 1],
};

const profiles: Record<
  string,
  Pick<MonitoringStation, 'location' | 'power' | 'uplink' | 'maintenance'>
> = {
  'S-01': {
    location: 'Illustrative southeast lake shore',
    power: { source: 'Solar + battery', batteryPercent: 86, state: 'Charging' },
    uplink: 'LoRaWAN',
    maintenance: 'Current',
  },
  'S-02': {
    location: 'Illustrative southwest lake inlet',
    power: {
      source: 'Solar + battery',
      batteryPercent: 68,
      state: 'Discharging',
    },
    uplink: 'MQTT gateway',
    maintenance: 'Current',
  },
  'S-03': {
    location: 'Illustrative western lake shore',
    power: { source: 'Battery', batteryPercent: 34, state: 'Discharging' },
    uplink: 'Cellular',
    maintenance: 'Inspection due',
  },
  'S-04': {
    location: 'Illustrative outer Bay shore',
    power: { source: 'Battery', batteryPercent: 8, state: 'Unavailable' },
    uplink: 'LoRaWAN',
    maintenance: 'Service required',
  },
};

const instruments = [
  { suffix: 'WL', name: 'Water-level probe', metrics: ['water'] },
  { suffix: 'RG', name: 'Rain gauge', metrics: ['rainfall'] },
  {
    suffix: 'AT',
    name: 'Atmospheric probe',
    metrics: ['temperature', 'humidity', 'pressure'],
  },
  { suffix: 'SM', name: 'Soil moisture probe', metrics: ['soil'] },
  { suffix: 'WS', name: 'Anemometer', metrics: ['wind'] },
] as const satisfies readonly {
  suffix: string;
  name: string;
  metrics: readonly EnvironmentalMetric[];
}[];

const timestamp = (index: number) =>
  new Date(Date.UTC(2026, 7, 17, 22 + index)).toISOString();

const stations: MonitoringStation[] = assets
  .filter((asset) => asset.layer === 'Sensors')
  .map((asset) => ({
    ...asset,
    ...profiles[asset.id],
    layer: 'Sensors',
    lastTransmission: timestamp(asset.status === 'Offline' ? 3 : 6),
    sensors: instruments.map(({ suffix, name, metrics }) => ({
      id: asset.id + '-' + suffix,
      name,
      metrics,
      connectivity:
        asset.status === 'Offline' || (asset.id === 'S-03' && suffix === 'WS')
          ? 'Disconnected'
          : 'Connected',
    })),
  }));

export const simulatedEnvironment: EnvironmentalProvider = {
  stations: () => stations,
  history(stationId) {
    const offset = offsets[stationId];
    if (!offset) return [];
    return baseline
      .slice(0, stationId === 'S-04' ? 4 : baseline.length)
      .map((row, index) => ({
        observedAt: timestamp(index),
        values: Object.fromEntries(
          metricKeys.map((metric, column) => [
            metric,
            Number((row[column] + offset[column]).toFixed(1)),
          ]),
        ) as EnvironmentalReading['values'],
      }));
  },
};
