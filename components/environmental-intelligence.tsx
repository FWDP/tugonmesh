'use client';

import { useState } from 'react';
import { ArrowRight, Waves } from 'lucide-react';
import {
  exceedsThreshold,
  hasPendingThreshold,
  metricKeys,
  metrics,
  simulatedEnvironment,
  thresholdFor,
  type EnvironmentalMetric,
} from '@/lib/environment';
import { time, type Asset } from '@/lib/fixtures';
import { Areas } from './charts';
import { useDemo } from './state';
import { Badge, Empty, Panel } from './ui';

const floodContext = [
  ['rainfall', 'Recent rainfall adds water to the catchment.'],
  ['soil', 'Wetter soil can leave less capacity for additional infiltration.'],
  ['water', 'A rising gauge shows how the monitored waterway is responding.'],
] as const;

const chartTime = new Intl.DateTimeFormat('en-PH', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Manila',
});

export function Weather({
  inventory,
  onQueue,
}: {
  inventory: Asset[];
  onQueue: () => void;
}) {
  const { data, dispatch } = useDemo();
  const [selectedStation, setStation] = useState('');
  const [metric, setMetric] = useState<EnvironmentalMetric>('water');
  const stations = inventory.filter((asset) => asset.layer === 'Sensors');
  const station =
    stations.find((asset) => asset.id === selectedStation) ?? stations[0];
  const history = station ? simulatedEnvironment.history(station.id) : [];
  const sample = history.at(-1);
  const definition = metrics[metric];
  const limit = thresholdFor(metric, data.thresholds);
  const chartData = history.map((reading) => ({
    time: chartTime.format(new Date(reading.observedAt)),
    ...reading.values,
  }));

  if (!station || !sample) {
    return (
      <Panel title="Environmental intelligence">
        <Empty>No simulated sensor readings in this scope.</Empty>
      </Panel>
    );
  }

  const breached = exceedsThreshold(metric, sample.values[metric], limit);
  const pending = hasPendingThreshold(data.events, station, {
    metric,
    value: sample.values[metric],
    limit,
    observedAt: sample.observedAt,
  });
  const usable = station.status !== 'Offline';

  return (
    <>
      <Panel
        title="Environmental intelligence"
        aside={<Badge tone="teal">Simulated observations</Badge>}
      >
        <div className="toolbar">
          <label>
            Station{' '}
            <select
              value={station.id}
              onChange={(event) => setStation(event.target.value)}
            >
              {stations.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.name} · {asset.place}
                </option>
              ))}
            </select>
          </label>
          <span className="muted">
            Latest seeded observation · {time(sample.observedAt)} PHT
          </span>
        </div>
        <div className="metrics weather-metrics panel-pad">
          {metricKeys.map((key) => (
            <article className="metric" key={key}>
              <div>{metrics[key].label}</div>
              <strong>
                {sample.values[key]} {metrics[key].unit}
              </strong>
              <small>
                {exceedsThreshold(
                  key,
                  sample.values[key],
                  thresholdFor(key, data.thresholds),
                )
                  ? 'Outside demo threshold'
                  : 'Within demo threshold'}
              </small>
            </article>
          ))}
        </div>
      </Panel>

      <Panel
        title="How observations inform flood assessment"
        aside={<Waves size={19} className="text-teal" />}
      >
        <div className="stack panel-pad">
          <p className="muted">
            Compare rainfall, soil moisture, and water level when deciding what
            to verify in the field. Humidity, temperature, pressure, and wind
            add weather context.
          </p>
          <div className="card-grid">
            {floodContext.map(([key, description]) => (
              <article key={key} className="inner-card">
                <Badge
                  tone={
                    exceedsThreshold(
                      key,
                      sample.values[key],
                      thresholdFor(key, data.thresholds),
                    )
                      ? 'amber'
                      : 'neutral'
                  }
                >
                  {exceedsThreshold(
                    key,
                    sample.values[key],
                    thresholdFor(key, data.thresholds),
                  )
                    ? 'Outside demo threshold'
                    : 'Within demo threshold'}
                </Badge>
                <h3>
                  {metrics[key].label} · {sample.values[key]}{' '}
                  {metrics[key].unit}
                </h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
          <p className="muted">
            These readings use fictional data and demonstration thresholds. They
            provide no scientifically validated flood prediction or risk score.
          </p>
        </div>
      </Panel>

      <Panel
        title="Historical environmental trends"
        aside={<Badge>Hourly · PHT</Badge>}
      >
        <div className="toolbar">
          <label>
            Observation metric{' '}
            <select
              value={metric}
              onChange={(event) =>
                setMetric(event.target.value as EnvironmentalMetric)
              }
            >
              {metricKeys.map((key) => (
                <option key={key} value={key}>
                  {metrics[key].label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="chart-key panel-pad">
          <span>Seeded observations</span>
          <span>Saved threshold</span>
        </div>
        <div className="two-grid panel-pad">
          <Panel title="Hourly rainfall · mm">
            <Areas
              data={chartData}
              keys={['rainfall']}
              seriesLabel="Rainfall"
              unit="mm"
              threshold={thresholdFor('rainfall', data.thresholds)}
            />
          </Panel>
          {metric !== 'rainfall' && (
            <Panel title={definition.label + ' · ' + definition.unit}>
              <Areas
                data={chartData}
                keys={[metric]}
                unit={definition.unit}
                seriesLabel={definition.label}
                threshold={limit}
                fitDomain
              />
            </Panel>
          )}
        </div>
      </Panel>

      <div className="two-grid">
        <Panel title="Sensor availability">
          <div className="stack panel-pad">
            {stations.map((asset) => (
              <div className="status-line" key={asset.id}>
                <span>
                  {asset.name} · {asset.place}
                </span>
                <Badge
                  tone={
                    asset.status === 'Online'
                      ? 'teal'
                      : asset.status === 'Offline'
                        ? 'red'
                        : 'amber'
                  }
                >
                  {asset.status}
                </Badge>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Weather advisories & thresholds">
          <div className="stack panel-pad">
            <Badge tone={breached ? 'amber' : 'neutral'}>
              {breached ? 'Illustrative advisory' : 'Within demo threshold'}
            </Badge>
            <p className="muted">
              Latest {definition.label.toLowerCase()} is {sample.values[metric]}{' '}
              {definition.unit}. A reading strictly {definition.direction} the
              saved limit is eligible for human verification.
            </p>
            <form
              className="detail-form"
              key={metric + ':' + limit}
              onSubmit={(event) => {
                event.preventDefault();
                const input = new FormData(event.currentTarget).get('limit');
                dispatch({
                  type: 'configure-threshold',
                  metric,
                  limit: Number(input),
                });
              }}
            >
              <label>
                {definition.label} threshold ({definition.unit})
                <input
                  name="limit"
                  type="number"
                  required
                  min={definition.min}
                  max={definition.max}
                  step={definition.step}
                  defaultValue={limit}
                />
              </label>
              <button className="button ghost small" type="submit">
                Save threshold
              </button>
            </form>
            <p className="muted" aria-live="polite">
              Saved demo limit across stations · {limit} {definition.unit}
            </p>
            <div className="button-row">
              <button
                className="button primary small"
                disabled={!breached || !usable || pending}
                onClick={() =>
                  dispatch({ type: 'threshold', stationId: station.id, metric })
                }
              >
                Simulate threshold event
              </button>
              {pending && (
                <button className="text-button" onClick={onQueue}>
                  View queued alert <ArrowRight size={15} />
                </button>
              )}
            </div>
            {pending && (
              <p role="status" className="muted">
                Threshold event awaiting human verification in the shared queue.
              </p>
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}
