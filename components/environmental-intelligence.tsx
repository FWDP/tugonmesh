'use client';

import { useMemo, useState } from 'react';
import { ArrowRight, Waves } from 'lucide-react';
import {
  belongsToStation,
  exceedsThreshold,
  hasPendingThreshold,
  metricKeys,
  metrics,
  simulatedEnvironment,
  sensorFor,
  stationLimit,
  type EnvironmentalMetric,
} from '@/lib/environment';
import { time, type Asset } from '@/lib/fixtures';
import { Areas } from './charts';
import { useDemo } from './state';
import { OpsMap } from './ops-map';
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
  onAlert,
}: {
  inventory: Asset[];
  onQueue: () => void;
  onAlert: (id: string) => void;
}) {
  const { data, dispatch } = useDemo();
  const [selectedStation, setStation] = useState('');
  const [metric, setMetric] = useState<EnvironmentalMetric>('water');
  const stations = useMemo(
    () =>
      simulatedEnvironment
        .stations()
        .filter((station) =>
          inventory.some((asset) => asset.id === station.id),
        ),
    [inventory],
  );
  const station =
    stations.find((asset) => asset.id === selectedStation) ?? stations[0];
  const history = station ? simulatedEnvironment.history(station.id) : [];
  const sample = history.at(-1);
  const definition = metrics[metric];
  const limitFor = (key: EnvironmentalMetric) =>
    stationLimit(
      station?.id ?? '',
      key,
      data.stationThresholds,
      data.thresholds,
    );
  const limit = limitFor(metric);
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
  const usable =
    station.status !== 'Offline' &&
    sensorFor(station, metric)?.connectivity === 'Connected';
  const alerts = data.events.filter(
    (event) =>
      (event.thresholdEvidence || event.id.startsWith('EV-S')) &&
      stations.some((node) => belongsToStation(event, node)),
  );
  const connected = station.sensors.filter(
    (sensor) => sensor.connectivity === 'Connected',
  ).length;

  return (
    <>
      <div className="station-workspace">
        <Panel
          title="Monitoring station directory"
          aside={<Badge>{stations.length} simulated</Badge>}
        >
          <div className="toolbar">
            <label>
              Station{' '}
              <select
                aria-label="Station"
                value={station.id}
                onChange={(event) => setStation(event.target.value)}
              >
                {stations.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.name} · {node.place}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <ul
            className="station-directory"
            aria-label="Monitoring nodes"
          >
            {stations.map((node) => (
              <li key={node.id}>
                <button
                  className="asset-row"
                  aria-pressed={node.id === station.id}
                  onClick={() => setStation(node.id)}
                >
                  <span className="status-line">
                    <strong>{node.name}</strong>
                    <Badge
                      tone={
                        node.status === 'Online'
                          ? 'teal'
                          : node.status === 'Offline'
                            ? 'red'
                            : 'amber'
                      }
                    >
                      {node.status}
                    </Badge>
                  </span>
                  <small>
                    {node.id} · {node.place} · {node.maintenance}
                  </small>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel
          title="Laguna Lake station map"
          aside={<Badge>Fictional locations</Badge>}
        >
          <OpsMap
            points={stations}
            compact
            onSelect={setStation}
            availableLayers={['Sensors']}
          />
        </Panel>
      </div>
      <Panel
        title={station.name + ' inspection'}
        aside={<Badge tone="teal">Simulated station</Badge>}
      >
        <p className="panel-pad muted">
          {station.id} · {station.place} · {station.location}
        </p>
        <dl className="operational-strip station-telemetry">
          <div>
            <dt>Simulated uplink</dt>
            <dd>
              {station.uplink} · {station.status}
            </dd>
          </div>
          <div>
            <dt>Power</dt>
            <dd>
              {station.power.source} · {station.power.batteryPercent}% ·{' '}
              {station.power.state}
            </dd>
          </div>
          <div>
            <dt>Last transmission</dt>
            <dd>{time(station.lastTransmission)} PHT</dd>
          </div>
          <div>
            <dt>Maintenance</dt>
            <dd>{station.maintenance}</dd>
          </div>
        </dl>
        <div className="panel-pad">
          <h3>Sensor inventory</h3>
          <p className="muted">
            {connected} of {station.sensors.length} sensors connected in this
            simulation. Latest retained sample · {time(sample.observedAt)} PHT.
          </p>
        </div>
        <div className="table-wrap station-table">
          <table>
            <thead>
              <tr>
                <th scope="col">Sensor</th>
                <th scope="col">Simulated connection</th>
                <th scope="col">Latest simulated measurements</th>
              </tr>
            </thead>
            <tbody>
              {station.sensors.map((sensor) => (
                <tr key={sensor.id}>
                  <td>
                    <strong>{sensor.name}</strong>
                    <small>{sensor.id}</small>
                  </td>
                  <td>
                    <Badge
                      tone={
                        sensor.connectivity === 'Connected' ? 'teal' : 'red'
                      }
                    >
                      {sensor.connectivity}
                    </Badge>
                  </td>
                  <td>
                    {sensor.metrics
                      .map(
                        (key) =>
                          metrics[key].label +
                          ' ' +
                          sample.values[key] +
                          ' ' +
                          metrics[key].unit,
                      )
                      .join(' · ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="metrics weather-metrics panel-pad">
          {metricKeys.map((key) => (
            <article className="metric" key={key}>
              <div>{metrics[key].label}</div>
              <strong>
                {sample.values[key]} {metrics[key].unit}
              </strong>
              <small>
                {exceedsThreshold(key, sample.values[key], limitFor(key))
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
                    exceedsThreshold(key, sample.values[key], limitFor(key))
                      ? 'amber'
                      : 'neutral'
                  }
                >
                  {exceedsThreshold(key, sample.values[key], limitFor(key))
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
              threshold={limitFor('rainfall')}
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
        <Panel
          title="Environmental alert history"
          aside={<Badge>{alerts.length} in scope</Badge>}
        >
          {alerts.length ? (
            <div className="event-queue">
              {alerts.map((alert) => (
                <button key={alert.id} onClick={() => onAlert(alert.id)}>
                  <span>
                    <strong>{alert.title}</strong>
                    <small>
                      {alert.source} · {time(alert.timestamp)} PHT
                    </small>
                  </span>
                  <Badge tone={alert.state === 'Pending' ? 'amber' : 'neutral'}>
                    {alert.state}
                  </Badge>
                </button>
              ))}
            </div>
          ) : (
            <Empty>
              No simulated threshold alerts have been recorded for these
              stations.
            </Empty>
          )}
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
              key={station.id + ':' + metric + ':' + limit}
              onSubmit={(event) => {
                event.preventDefault();
                const input = new FormData(event.currentTarget).get('limit');
                dispatch({
                  type: 'configure-threshold',
                  stationId: station.id,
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
              Saved demo limit for this station · {limit} {definition.unit}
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
            {!usable && (
              <p className="muted">
                The station or selected sensor is disconnected. Retained
                readings cannot generate new alerts.
              </p>
            )}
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
