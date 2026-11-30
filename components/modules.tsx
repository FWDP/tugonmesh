'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BatteryMedium,
  Camera,
  CloudRain,
  Download,
  Gauge,
  Navigation,
  Network,
  RadioTower,
  Shield,
  Siren,
} from 'lucide-react';
import {
  assets,
  incidentCategories,
  layers,
  severities,
  statuses,
  time,
  type Asset,
  type Event,
  type Incident,
  type Scope,
} from '@/lib/fixtures';
import {
  metrics as metricsDefinition,
  simulatedEnvironment,
} from '@/lib/environment';
import { observation } from '@/lib/simulation';
import { skywalker } from '@/app/about/content';
import { useDemo } from './state';
import { Badge, Dialog, Empty, Panel, Timeline } from './ui';
import { Bars, Donut } from './charts';
import { OpsMap } from './ops-map';
import { exportCsv, IncidentTable } from './incidents';

const pointFor = { Bay: [72, 57], 'Los Baños': [51, 72], Calamba: [27, 62] };
function pointsFor(inventory: Asset[], incidents: Incident[]): Asset[] {
  return [
    ...inventory,
    ...incidents
      .filter((i) => i.status !== 'Resolved')
      .map((i, index) => {
        const [x, y] = pointFor[i.place];
        return {
          id: i.id,
          name: i.title,
          layer: 'Incidents' as const,
          place: i.place,
          status: i.status,
          x: x + (index % 3) * 2,
          y: y + (index % 4) * 2,
        };
      }),
  ];
}
const severityCounts = (records: Incident[]) =>
  severities.map((name) => ({
    name,
    value: records.filter((i) => i.severity === name).length,
  }));
const tone = (state: string) =>
  [
    'Online',
    'Ready',
    'Available',
    'Verified',
    'Observation ready',
    'Converted',
  ].includes(state)
    ? 'teal'
    : ['Offline', 'Dismissed'].includes(state)
      ? 'red'
      : 'amber';

export function Overview({
  inventory,
  incidents,
  events,
  onNav,
  onGuide,
  onOpen,
}: {
  inventory: Asset[];
  incidents: Incident[];
  events: Event[];
  onNav: (value: string) => void;
  onGuide: () => void;
  onOpen: (id: string) => void;
}) {
  const { data } = useDemo();
  const cameras = inventory.filter((a) => a.layer === 'CCTV');
  const active = incidents
    .filter((i) => i.status !== 'Resolved')
    .sort(
      (a, b) => severities.indexOf(a.severity) - severities.indexOf(b.severity),
    );
  const station = inventory.find((asset) => asset.layer === 'Sensors');
  const reading = station && simulatedEnvironment.history(station.id).at(-1);
  const pending = events.filter((e) => e.state === 'Pending');
  const points = useMemo(
    () => pointsFor(inventory, incidents),
    [inventory, incidents],
  );
  const metrics = [
    {
      title: 'Connected cameras',
      value: cameras.filter((a) => a.status !== 'Offline').length,
      caption: cameras.length + ' CCTV devices',
      icon: Camera,
      color: 'teal',
    },
    {
      title: 'Aerial assets',
      value: inventory.filter((a) => a.layer === 'Aircraft').length,
      caption: 'Simulated fleet',
      icon: Navigation,
      color: 'blue',
    },
    {
      title: 'Active incidents',
      value: active.length,
      caption:
        active.filter((i) => i.severity === 'High').length + ' high severity',
      icon: Siren,
      color: 'red',
    },
    {
      title: 'Response teams',
      value: inventory.filter((a) => a.layer === 'Teams').length,
      caption: 'Illustrative roster',
      icon: Shield,
      color: 'purple',
    },
    {
      title: 'Environmental alerts',
      value: pending.length,
      caption: 'Awaiting verification',
      icon: CloudRain,
      color: 'amber',
    },
  ];
  const trend = [
    ['Flooding', 'Flooding'],
    ['Water level', 'Rising water level'],
    ['Obstruction', 'Road obstruction'],
    ['Smoke', 'Smoke indicator'],
    ['Other thresholds', 'Environmental threshold'],
  ].map(([name, category]) => ({
    name,
    value: incidents.filter((incident) => incident.category === category)
      .length,
  }));
  return (
    <>
      <div className="operational-strip" aria-label="Operational status">
        {[metrics[4], metrics[2], metrics[3], metrics[0], metrics[1]].map(
          ({ title, value, caption, icon: Icon }, index) => (
            <div key={title}>
              <span>
                <Icon
                  size={14}
                  className={index === 0 && value ? 'attention' : undefined}
                />{' '}
                {title}
              </span>
              <strong>{value}</strong>
              <small>{caption}</small>
            </div>
          ),
        )}
      </div>
      <div className="overview-grid priority-grid">
        <Panel
          title="Operations map"
          aside={
            <button className="text-button" onClick={() => onNav('live')}>
              Live Operations <ArrowUpRight size={15} />
            </button>
          }
        >
          <OpsMap points={points} compact onOpen={onOpen} />
        </Panel>
        <Panel
          title="Verification queue"
          aside={<Badge tone="amber">{pending.length} pending</Badge>}
        >
          <div className="event-queue">
            {pending.length ? (
              pending.slice(0, 6).map((e) => (
                <button
                  key={e.id}
                  onClick={() =>
                    onNav('cctv&event=' + encodeURIComponent(e.id))
                  }
                >
                  <span className="queue-icon">
                    <Activity size={17} />
                  </span>
                  <span>
                    <strong>{e.title}</strong>
                    <small>
                      {e.place} · {e.source}
                    </small>
                  </span>
                  <ArrowUpRight size={15} />
                </button>
              ))
            ) : (
              <Empty>No alerts awaiting verification.</Empty>
            )}
          </div>
          <button
            className="text-button queue-footer"
            onClick={() => onNav('cctv')}
          >
            Open verification queue <ArrowRight size={15} />
          </button>
        </Panel>
      </div>
      <div className="overview-grid overview-worklist">
        <Panel
          title="Active incidents"
          aside={
            <button className="text-button" onClick={() => onNav('incidents')}>
              All incidents <ArrowUpRight size={14} />
            </button>
          }
        >
          <IncidentTable items={active} onOpen={onOpen} />
        </Panel>
        <Panel title="Recent response activity">
          <Timeline
            logs={data.activity
              .filter(
                (entry) =>
                  events.some((event) => entry.text.includes(event.title)) ||
                  incidents.some((incident) =>
                    entry.text.includes(incident.id),
                  ) ||
                  inventory.some((asset) => entry.text.includes(asset.name)),
              )
              .slice(0, 5)}
          />
        </Panel>
      </div>
      <div className="overview-grid">
        <Panel
          title="Environmental conditions"
          aside={
            <button className="text-button" onClick={() => onNav('weather')}>
              Station readings <ArrowUpRight size={14} />
            </button>
          }
        >
          {station && reading ? (
            <div className="panel-pad stack">
              <p className="muted">
                {station.name} · {time(reading.observedAt)} PHT
              </p>
              <div className="operational-strip environmental-strip">
                {(['rainfall', 'soil', 'water'] as const).map((key) => (
                  <div key={key}>
                    <span>{metricsDefinition[key].label}</span>
                    <strong>
                      {reading.values[key]}{' '}
                      <small>{metricsDefinition[key].unit}</small>
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <Empty>No station readings in this scope.</Empty>
          )}
        </Panel>
        <Panel title="Guided flood response">
          <div className="panel-pad stack">
            <p className="muted">
              Verify a flood alert and coordinate the response from assessment
              to resolution.
            </p>
            <button className="button small" onClick={onGuide}>
              Start guided scenario <ArrowRight size={15} />
            </button>
          </div>
        </Panel>
      </div>
      <details className="panel overview-history">
        <summary>Incident analysis</summary>
        <div className="secondary-grid">
          <Panel title="Incidents by category">
            <Bars data={trend} />
          </Panel>
          <Panel title="Incident severity">
            <Donut data={severityCounts(incidents)} />
          </Panel>
          <Panel title="Incident trend">
            <Bars data={incidentTrend(incidents)} />
          </Panel>
        </div>
      </details>
      <div className="overview-grid">
        <Panel title="Device connectivity">
          <div className="stack panel-pad">
            {cameras.length ? (
              cameras.map((a) => (
                <div className="status-line" key={a.id}>
                  <span>{a.name}</span>
                  <Badge tone={tone(a.status)}>{a.status}</Badge>
                </div>
              ))
            ) : (
              <Empty>No camera records in this scope.</Empty>
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}
function incidentTrend(items: Incident[]) {
  const groups = new Map<string, number>();
  [...items]
    .sort((a, b) => a.created.localeCompare(b.created))
    .forEach((item) => {
      const date = new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        timeZone: 'Asia/Manila',
      }).format(new Date(item.created));
      groups.set(date, (groups.get(date) ?? 0) + 1);
    });
  return [...groups].map(([name, value]) => ({ name, value }));
}

export function LiveOps({
  inventory,
  incidents,
  onOpen,
}: {
  inventory: Asset[];
  incidents: Incident[];
  onOpen: (id: string) => void;
}) {
  const [kind, setKind] = useState('All types');
  const [severity, setSeverity] = useState('All severities');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All statuses');
  const points = useMemo(
    () =>
      pointsFor(
        inventory,
        incidents.filter(
          (i) => severity === 'All severities' || i.severity === severity,
        ),
      ).filter(
        (p) =>
          (kind === 'All types' || p.layer === kind) &&
          (status === 'All statuses' || p.status === status) &&
          [p.name, p.id, p.place]
            .join(' ')
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
      ),
    [inventory, incidents, kind, severity, status, search],
  );
  return (
    <Panel
      title="Laguna operations map"
      aside={<Badge tone="teal">{points.length} records</Badge>}
    >
      <div className="toolbar">
        <label>
          Find on map{' '}
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Asset, incident, or place"
          />
        </label>
        <label>
          Device type{' '}
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            {['All types', ...layers].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Incident severity{' '}
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
          >
            {['All severities', ...severities].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Operational status{' '}
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {[
              'All statuses',
              ...new Set([...assets.map((a) => a.status), ...statuses]),
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <OpsMap points={points} onOpen={onOpen} />
      {!points.length && (
        <Empty>No map records match the selected filters.</Empty>
      )}
    </Panel>
  );
}

function CameraImage({ name }: { name: string }) {
  return (
    <div
      className="camera-image"
      role="img"
      aria-label={'Synthetic environmental camera illustration for ' + name}
    >
      <svg viewBox="0 0 340 140" preserveAspectRatio="none" aria-hidden="true">
        <rect width="340" height="140" fill="#354f5d" />
        <path
          fill="#264847"
          d="M0 62Q60 32 105 62T205 53Q276 36 340 55V140H0Z"
        />
        <path fill="#486065" d="M140 69h39l84 71H51z" />
        <path fill="#31565e" d="M108 89h87l29 27H78z" />
        <path
          stroke="#b6c9c7"
          opacity=".6"
          strokeDasharray="8 12"
          strokeWidth="3"
          d="M159 73v66"
        />
        <path
          d="M8 30h24M8 30v20M332 30h-24m24 0v20M8 130h24m-24 0v-20m324 20h-24m24 0v-20"
          stroke="#a9d3d2"
          fill="none"
        />
      </svg>
      <Badge>Illustrative feed</Badge>
    </div>
  );
}
export function Cameras({
  inventory,
  events,
  selected,
  onOpenIncident,
}: {
  inventory: Asset[];
  events: Event[];
  selected: string;
  onOpenIncident: (id: string) => void;
}) {
  const { dispatch } = useDemo();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All connectivity');
  const [deviceId, setDeviceId] = useState('');
  const [eventId, setEventId] = useState(selected);
  const [severity, setSeverity] = useState<(typeof severities)[number]>('High');
  const cameraList = inventory.filter(
    (a) =>
      a.layer === 'CCTV' &&
      a.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (filter === 'All connectivity' || a.status === filter),
  );
  const event = events.find((e) => e.id === eventId);
  const device =
    cameraList.find((camera) => camera.id === deviceId) ?? cameraList[0];
  return (
    <div className="cctv-workspace">
      <Panel title="Camera inventory" aside={<Badge>Fictional devices</Badge>}>
        <div className="toolbar">
          <label>
            Search cameras{' '}
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Camera name"
            />
          </label>
          <label>
            Connectivity{' '}
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              {['All connectivity', 'Online', 'Degraded', 'Offline'].map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </select>
          </label>
        </div>
        <div className="asset-workspace">
          <div className="asset-list" aria-label="Camera selection">
            {cameraList.map((a) => (
              <button
                className="asset-row"
                aria-pressed={device?.id === a.id}
                key={a.id}
                onClick={() => setDeviceId(a.id)}
              >
                <span className="camera-label">
                  <span>
                    <strong>{a.name}</strong>
                    <small>
                      {a.place} · {a.id}
                    </small>
                  </span>
                  <Badge tone={tone(a.status)}>{a.status}</Badge>
                </span>
              </button>
            ))}
          </div>
          {device && (
            <div className="asset-inspection stack">
              <div className="status-line">
                <h3>{device.name}</h3>
                <Badge tone={tone(device.status)}>{device.status}</Badge>
              </div>
              <CameraImage name={device.name} />
              <small className="muted">
                {device.id} · {device.place} ·{' '}
                {device.status === 'Offline'
                  ? 'Uplink unavailable'
                  : 'Simulated low-bandwidth event summaries'}
              </small>
              <small className="muted">
                Edge processing ·{' '}
                {device.status === 'Offline'
                  ? 'Offline'
                  : 'Simulated local processing'}
              </small>
            </div>
          )}
        </div>
        {!cameraList.length && (
          <Empty>No cameras match the selected filters.</Empty>
        )}
      </Panel>
      <Panel
        title="Environmental verification queue"
        aside={
          <Badge tone="amber">
            {events.filter((e) => e.state === 'Pending').length} pending
          </Badge>
        }
      >
        <div className="event-queue">
          {events.length ? (
            events.map((e) => (
              <button key={e.id} onClick={() => setEventId(e.id)}>
                <span className="queue-icon">
                  <Camera size={17} />
                </span>
                <span>
                  <strong>{e.title}</strong>
                  <small>
                    {e.source} · {time(e.timestamp)} PHT
                  </small>
                </span>
                <Badge tone={tone(e.state)}>{e.state}</Badge>
              </button>
            ))
          ) : (
            <Empty>No alerts in this scope.</Empty>
          )}
        </div>
      </Panel>
      {event && (
        <Dialog
          variant="drawer"
          title={event.title}
          onClose={() => setEventId('')}
        >
          <div className="detail-content">
            {event.thresholdEvidence ? (
              <div className="info-box">
                <strong>Simulated threshold assessment</strong>
                {event.thresholdEvidence.stationId && (
                  <p>
                    Station {event.thresholdEvidence.stationId} · Sensor{' '}
                    {event.thresholdEvidence.sensorId}
                  </p>
                )}
                <p>
                  {metricsDefinition[event.thresholdEvidence.metric].label} ·{' '}
                  {event.thresholdEvidence.value}{' '}
                  {metricsDefinition[event.thresholdEvidence.metric].unit}
                </p>
                <p>
                  Demo limit · {event.thresholdEvidence.limit}{' '}
                  {metricsDefinition[event.thresholdEvidence.metric].unit}
                </p>
                <p>Observed {time(event.thresholdEvidence.observedAt)} PHT</p>
              </div>
            ) : event.confidence !== undefined ? (
              <CameraImage name={event.source} />
            ) : null}
            <p className="muted">
              {event.source} · {event.place} · {time(event.timestamp)} PHT
            </p>
            <div className="detail-meta">
              <Badge tone={tone(event.state)}>{event.state}</Badge>
              {event.confidence !== undefined && (
                <Badge>{event.confidence}% simulated AI confidence</Badge>
              )}
            </div>
            {event.state === 'Pending' && (
              <div className="button-row">
                <button
                  className="button primary"
                  onClick={() =>
                    dispatch({
                      type: 'review',
                      id: event.id,
                      state: 'Verified',
                    })
                  }
                >
                  Verify alert
                </button>
                <button
                  className="button ghost"
                  onClick={() =>
                    dispatch({
                      type: 'review',
                      id: event.id,
                      state: 'Dismissed',
                    })
                  }
                >
                  Dismiss false alert
                </button>
              </div>
            )}
            {event.state === 'Verified' && (
              <div className="button-row">
                <label>
                  Incident severity{' '}
                  <select
                    value={severity}
                    onChange={(e) =>
                      setSeverity(e.target.value as typeof severity)
                    }
                  >
                    {severities.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <button
                  className="button primary"
                  onClick={() => {
                    dispatch({ type: 'convert', id: event.id, severity });
                    onOpenIncident(event.id.replace('EV-', 'TM-E'));
                  }}
                >
                  Create incident
                </button>
              </div>
            )}
          </div>
        </Dialog>
      )}
    </div>
  );
}

const aeroDetails: Record<string, [string, number, string]> = {
  'A-01': ['Simulated multirotor', 82, 'Good'],
  'A-02': ['Simulated fixed-wing', 91, 'Good'],
  'A-03': ['Simulated VTOL', 64, 'Standby'],
};
export function Aero({
  inventory,
  incidents,
  onOpen,
}: {
  inventory: Asset[];
  incidents: Incident[];
  onOpen: (id: string) => void;
}) {
  const { data, dispatch } = useDemo();
  const [request, setRequest] = useState('');
  const [aircraft, setAircraft] = useState('');
  const fleet = useMemo(
    () => inventory.filter((a) => a.layer === 'Aircraft'),
    [inventory],
  );
  const [focusedId, setFocusedId] = useState('');
  const focused = fleet.find((asset) => asset.id === focusedId) ?? fleet[0];
  const telemetry = focused && aeroDetails[focused.id];
  const missions = data.missions.filter((m) =>
    incidents.some((i) => i.id === m.incident),
  );
  const eligible = incidents.filter(
    (i) =>
      !['Detected', 'Awaiting verification', 'Resolved'].includes(i.status) &&
      !missions.some(
        (m) => m.incident === i.id && m.state !== 'Observation ready',
      ),
  );
  return (
    <>
      <Panel
        title="TugonMesh Aero fleet"
        aside={<Badge tone="teal">Fictional aircraft</Badge>}
      >
        <div className="asset-workspace">
          <div className="asset-list" aria-label="Aircraft selection">
            {fleet.map((asset) => (
              <button
                className="asset-row camera-label"
                key={asset.id}
                aria-pressed={focused?.id === asset.id}
                onClick={() => setFocusedId(asset.id)}
              >
                <span>
                  <strong>{asset.name}</strong>
                  <small>
                    {asset.id} · {asset.place}
                  </small>
                </span>
                <Badge tone={tone(asset.status)}>{asset.status}</Badge>
              </button>
            ))}
          </div>
          {focused && telemetry && (
            <div className="asset-inspection stack">
              <div className="status-line">
                <div>
                  <h3>{focused.name}</h3>
                  <small>
                    {telemetry[0]} · {focused.place}
                  </small>
                </div>
                <Badge>Simulated telemetry</Badge>
              </div>
              <div className="operational-strip environmental-strip">
                <div>
                  <span>
                    <BatteryMedium size={15} /> Battery
                  </span>
                  <strong>{telemetry[1]}%</strong>
                  <progress
                    aria-label={focused.name + ' simulated battery'}
                    max={100}
                    value={telemetry[1]}
                  />
                </div>
                <div>
                  <span>
                    <RadioTower size={15} /> Connection
                  </span>
                  <strong>{telemetry[2]}</strong>
                </div>
                <div>
                  <span>Assessments</span>
                  <strong>
                    {
                      missions.filter(
                        (mission) => mission.aircraft === focused.name,
                      ).length
                    }
                  </strong>
                </div>
              </div>
              <OpsMap points={fleet} compact onSelect={setFocusedId} />
            </div>
          )}
        </div>
        {!fleet.length && <Empty>No aircraft in this scope.</Empty>}
      </Panel>
      <Panel
        title="Aerial assessments"
        aside={<Badge>Human approval required</Badge>}
      >
        <form
          className="toolbar"
          onSubmit={(e) => {
            e.preventDefault();
            if (request && aircraft) {
              dispatch({ type: 'mission', id: request, aircraft });
              setRequest('');
            }
          }}
        >
          <label>
            Associate incident{' '}
            <select
              value={request}
              onChange={(e) => setRequest(e.target.value)}
            >
              <option value="">Select incident</option>
              {eligible.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.id} · {i.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Aircraft{' '}
            <select
              value={aircraft}
              onChange={(e) => setAircraft(e.target.value)}
            >
              <option value="">Select aircraft</option>
              {fleet.map((a) => (
                <option key={a.id}>{a.name}</option>
              ))}
            </select>
          </label>
          <button
            className="button primary small"
            disabled={!request || !aircraft}
          >
            Request assessment
          </button>
        </form>
        <div className="card-grid panel-pad">
          {missions.map((m) => (
            <article className="inner-card stack" key={m.id}>
              <div className="status-line">
                <strong>
                  {m.id} · {m.aircraft}
                </strong>
                <Badge tone={tone(m.state)}>{m.state}</Badge>
              </div>
              <button
                className="text-button"
                onClick={() => onOpen(m.incident)}
              >
                Incident {m.incident} <ArrowUpRight size={14} />
              </button>
              <Timeline logs={m.logs} />
              {m.state === 'Observation ready' ? (
                <div className="info-box">
                  <strong>Illustrative observation</strong>
                  <p>{observation}</p>
                </div>
              ) : (
                <button
                  className="button primary small"
                  onClick={() => dispatch({ type: 'advance', id: m.id })}
                >
                  {m.state === 'Requested'
                    ? 'Approve simulated assessment'
                    : 'Generate simulated observation'}
                </button>
              )}
            </article>
          ))}
        </div>
        {!missions.length && (
          <Empty>No aerial assessment history in this scope.</Empty>
        )}
      </Panel>
      <div className="two-grid">
        <Panel title="Flight documentation">
          <p className="panel-pad muted">
            Illustrative records for operator approval, safety review, and
            flight documentation. No certification or operational approvals are
            represented.
          </p>
        </Panel>
        <Panel title="Skywalker technology ecosystem">
          <div className="panel-pad">
            <p className="muted">
              Exploratory technology partnership — not finalized. External
              technology references only.
            </p>
            <div className="reference-links">
              {skywalker.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noreferrer">
                  {name} <ArrowUpRight size={14} />
                </a>
              ))}
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}

export function Analytics({
  incidents,
  inventory,
  events,
}: {
  incidents: Incident[];
  inventory: Asset[];
  events: Event[];
}) {
  const shared = incidents.filter((i) => i.shared);
  const regulated = inventory.filter((a) =>
    ['CCTV', 'Sensors'].includes(a.layer),
  );
  const resolved = incidents.filter((i) => i.status === 'Resolved');
  const durations = resolved.flatMap((i) => {
    const log = i.logs.find((l) => l.text.toLowerCase().includes('resolved'));
    return log ? [(Date.parse(log.at) - Date.parse(i.created)) / 60000] : [];
  });
  return (
    <>
      <div className="scenario-banner">
        <span className="scenario-icon">
          <Gauge size={22} />
        </span>
        <div>
          <strong>Simulation reporting</strong>
          <p>
            Metrics describe seeded records and actions in this prototype
            session.
          </p>
        </div>
        <button
          className="button primary small"
          onClick={() => exportCsv(incidents)}
        >
          <Download size={16} /> Export incidents
        </button>
      </div>
      <div className="metrics weather-metrics">
        {[
          ['Resolved incidents', resolved.length],
          ['Cross-LGU escalations', shared.length],
          [
            'Online devices',
            regulated.filter((a) => a.status === 'Online').length +
              ' / ' +
              regulated.length,
          ],
          [
            'Mean time to resolution',
            durations.length
              ? (
                  durations.reduce((a, b) => a + b, 0) / durations.length
                ).toFixed(1) + ' min'
              : '—',
          ],
        ].map(([name, value]) => (
          <article className="metric" key={name}>
            <div>{name}</div>
            <strong>{value}</strong>
            <small>Illustrative session metric</small>
          </article>
        ))}
      </div>
      <div className="two-grid">
        <Panel title="Incidents by category">
          <Bars
            data={incidentCategories.map((name) => ({
              name,
              value: incidents.filter((i) => i.category === name).length,
            }))}
          />
        </Panel>
        <Panel title="Severity distribution">
          <Donut data={severityCounts(incidents)} />
        </Panel>
        <Panel title="Resolution status">
          <Bars
            data={['Open', 'Resolved'].map((name) => ({
              name,
              value:
                name === 'Resolved'
                  ? resolved.length
                  : incidents.length - resolved.length,
            }))}
          />
        </Panel>
        <Panel title="Environmental alert trends">
          <Bars
            data={['Pending', 'Verified', 'Converted', 'Dismissed'].map(
              (name) => ({
                name,
                value: events.filter((e) => e.state === name).length,
              }),
            )}
          />
        </Panel>
      </div>
      <Panel title="Cross-LGU information shares">
        <div className="panel-pad stack">
          {shared.length ? (
            shared.map((i) => (
              <div className="status-line" key={i.id}>
                <span>
                  {i.id} · {i.place} · {i.severity}
                </span>
                <Badge>{i.shared}</Badge>
              </div>
            ))
          ) : (
            <Empty>No cross-LGU escalations recorded.</Empty>
          )}
        </div>
      </Panel>
    </>
  );
}

export function Responders({
  incidents,
  onOpen,
}: {
  incidents: Incident[];
  onOpen: (id: string) => void;
}) {
  const [team, setTeam] = useState('All teams');
  const assignments = incidents.filter(
    (incident) =>
      incident.assigned && (team === 'All teams' || team === incident.assigned),
  );
  return (
    <Panel title="Assigned field work" aside={<Badge>Simulated</Badge>}>
      <div className="toolbar">
        <label>
          Team{' '}
          <select value={team} onChange={(e) => setTeam(e.target.value)}>
            {[
              'All teams',
              ...new Set(
                incidents.flatMap((i) => (i.assigned ? [i.assigned] : [])),
              ),
            ].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="responders-table">
        <IncidentTable items={assignments} onOpen={onOpen} />
      </div>
      <div className="field-list">
        {assignments.length ? (
          assignments.map((incident) => (
            <button
              className="asset-row"
              key={incident.id}
              onClick={() => onOpen(incident.id)}
            >
              <span className="status-line">
                <strong>{incident.title}</strong>
                <Badge tone={incident.severity === 'High' ? 'red' : 'neutral'}>
                  {incident.severity}
                </Badge>
              </span>
              <small>
                {incident.id} · {incident.place} · {incident.assigned}
              </small>
              <span className="status-line">
                {incident.status}
                <ArrowRight size={14} />
              </span>
            </button>
          ))
        ) : (
          <Empty>No incidents assigned to this team.</Empty>
        )}
      </div>
    </Panel>
  );
}

export function NetworkModule({
  incidents,
  localIncidents,
  scope,
  onOpen,
}: {
  incidents: Incident[];
  localIncidents: Incident[];
  scope: Scope;
  onOpen: (id: string) => void;
}) {
  const localIds = new Set(localIncidents.map((i) => i.id));
  const summaries = incidents.filter(
    (i) => i.shared && (localIds.has(i.id) || i.shared === scope),
  );
  return (
    <>
      <div className="card-grid">
        {[
          [
            'Provincial command center',
            'Coordinates regional incident summaries.',
          ],
          ['Municipal command center', 'Verifies and assigns local incidents.'],
          [
            'Barangay operations center',
            'Records local observations and requests support.',
          ],
          [
            'Field responder',
            'Acknowledges assignments and documents progress.',
          ],
          ['Citizen', 'Submits reports and views verified advisories.'],
        ].map(([title, text]) => (
          <article className="inner-card" key={title}>
            <div className="metric-icon teal">
              <Network size={18} />
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <Panel
        title="Shared incident summaries"
        aside={<Badge tone="teal">{scope}</Badge>}
      >
        <div className="event-queue">
          {summaries.length ? (
            summaries.map((i) =>
              localIds.has(i.id) ? (
                <button key={i.id} onClick={() => onOpen(i.id)}>
                  <span>
                    <strong>
                      {i.id} · {i.place}
                    </strong>
                    <small>
                      {i.severity} severity · Shared with {i.shared}
                    </small>
                  </span>
                  <ArrowUpRight size={15} />
                </button>
              ) : (
                <div key={i.id} className="panel-pad">
                  <strong>
                    {i.id} · {i.place}
                  </strong>
                  <p className="muted">
                    {i.severity} severity · Shared with {i.shared}
                  </p>
                </div>
              ),
            )
          ) : (
            <Empty>
              Escalate an incident to see ID, location, and severity in this
              view.
            </Empty>
          )}
        </div>
      </Panel>
    </>
  );
}

const integrations = [
  [
    'CCTV / RTSP / ONVIF',
    'Simulated',
    'Camera inventory, connectivity, and environmental events.',
  ],
  [
    'Drone telemetry providers',
    'Exploratory',
    'Human-approved assessments and illustrative observations.',
  ],
  [
    'IoT / MQTT',
    'Simulated',
    'Seeded sensor readings and threshold events. Future inputs include ESP32, MQTT, HTTP gateways, and water-level monitors.',
  ],
  [
    'Weather data providers',
    'Planned',
    'Authorized weather inputs. PAGASA is a potential source subject to data access and terms.',
  ],
  ['GIS services', 'Simulated', 'Local schematic and MapLibre geometry.'],
  [
    'Messaging gateways',
    'Planned',
    'Potential advisory and responder delivery.',
  ],
  [
    'Government system APIs',
    'Requires validation',
    'Selective sharing across participating LGUs.',
  ],
  [
    'Edge AI processing',
    'Simulated',
    'Illustrative hazard confidence and verification.',
  ],
];
export function Integrations() {
  return (
    <Panel title="Integration catalog">
      <div className="table-wrap">
        <table className="integration-table">
          <thead>
            <tr>
              <th scope="col">Capability</th>
              <th scope="col">Current status</th>
              <th scope="col">Scope</th>
            </tr>
          </thead>
          <tbody>
            {integrations.map(([name, status, description]) => (
              <tr key={name}>
                <td>
                  <strong>{name}</strong>
                </td>
                <td>
                  <Badge>{status}</Badge>
                </td>
                <td>{description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
export function Help({
  onGuide,
  onReset,
}: {
  onGuide: () => void;
  onReset: () => void;
}) {
  return (
    <div className="two-grid">
      <Panel title="Experience a coordinated flood response">
        <div className="panel-pad stack">
          <p className="muted">
            Follow a camera alert through human verification, aerial assessment,
            and coordinated response in about 90–120 seconds.
          </p>
          <button className="button primary" onClick={onGuide}>
            Start guided scenario <ArrowRight size={16} />
          </button>
        </div>
      </Panel>
      <Panel title="Demo controls">
        <div className="panel-pad stack">
          <p className="muted">
            Demo updates are stored in this browser. Reset restores the original
            fixtures. Scope selections demonstrate visibility workflows.
          </p>
          <button className="button ghost" onClick={onReset}>
            Reset demo
          </button>
          <Link className="text-link" href="/about">
            About TugonMesh <ArrowUpRight size={15} />
          </Link>
        </div>
      </Panel>
    </div>
  );
}
