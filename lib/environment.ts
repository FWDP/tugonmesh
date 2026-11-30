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
export interface EnvironmentalReading {
  observedAt: string;
  values: Record<EnvironmentalMetric, number>;
}
export interface ThresholdEvidence {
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

export function hasPendingThreshold(
  events: Event[],
  station: Asset,
  evidence: ThresholdEvidence,
) {
  return events.some(
    (event) =>
      event.place === station.place &&
      event.source === station.name &&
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
};

export const simulatedEnvironment: EnvironmentalProvider = {
  stations: () => assets.filter((asset) => asset.layer === 'Sensors'),
  history(stationId) {
    const offset = offsets[stationId];
    if (!offset) return [];
    return baseline.map((row, index) => ({
      observedAt: new Date(Date.UTC(2026, 7, 17, 22 + index)).toISOString(),
      values: Object.fromEntries(
        metricKeys.map((metric, column) => [
          metric,
          Number((row[column] + offset[column]).toFixed(1)),
        ]),
      ) as EnvironmentalReading['values'],
    }));
  },
};
