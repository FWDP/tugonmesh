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
  Droplets,
  Gauge,
  Navigation,
  Network,
  RadioTower,
  Shield,
  Siren,
  Thermometer,
  Wind,
} from 'lucide-react';
import {
  assets,
  categories,
  layers,
  severities,
  statuses,
  time,
  weather,
  type Asset,
  type Event,
  type Incident,
  type Scope,
} from '@/lib/fixtures';
import { observation } from '@/lib/simulation';
import { skywalker } from '@/app/about/content';
import { useDemo } from './state';
import { Badge, Dialog, Empty, Panel, Timeline } from './ui';
import { Areas, Bars, Donut } from './charts';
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
}: {
  inventory: Asset[];
  incidents: Incident[];
  events: Event[];
  onNav: (value: string) => void;
  onGuide: () => void;
}) {
  const { data } = useDemo();
  const cameras = inventory.filter((a) => a.layer === 'CCTV');
  const active = incidents.filter((i) => i.status !== 'Resolved');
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
  const trend = ['Flooding', 'Water level', 'Obstruction', 'Smoke'].map(
    (name, index) => ({
      name,
      value: incidents.filter(
        (i) =>
          i.category ===
          [
            'Flooding',
            'Rising water level',
            'Road obstruction',
            'Smoke indicator',
          ][index],
      ).length,
    }),
  );
  return (
    <>
      <div className="scenario-banner">
        <div className="scenario-icon">
          <Network size={24} />
        </div>
        <div>
          <strong>Experience a coordinated flood response</strong>
          <p>
            Follow a camera alert through verification, aerial assessment, and
            response.
          </p>
        </div>
        <button className="button primary small" onClick={onGuide}>
          Start guided scenario <ArrowRight size={16} />
        </button>
      </div>
      <div className="metrics">
        {metrics.map(({ title, value, caption, icon: Icon, color }) => (
          <article className="metric" key={title}>
            <div>
              <span>{title}</span>
              <div className={'metric-icon ' + color}>
                <Icon size={17} />
              </div>
            </div>
            <strong>{value}</strong>
            <small>{caption}</small>
          </article>
        ))}
      </div>
      <div className="overview-grid">
        <Panel
          title="Operations map"
          aside={
            <button className="text-button" onClick={() => onNav('live')}>
              Live Operations <ArrowUpRight size={15} />
            </button>
          }
        >
          <OpsMap points={points} compact />
        </Panel>
        <Panel
          title="AI event queue"
          aside={<Badge tone="amber">{pending.length} pending</Badge>}
        >
          <div className="event-queue">
            {pending.length ? (
              pending.slice(0, 4).map((e) => (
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
      <div className="secondary-grid">
        <Panel title="Incidents by category" aside={<Badge>Simulated</Badge>}>
          <Bars data={trend} />
        </Panel>
        <Panel title="Incident severity">
          <Donut data={severityCounts(incidents)} />
        </Panel>
        <Panel title="Recent activity">
          <Timeline
            logs={[...data.activity]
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
        <Panel title="Incident trend" aside={<Badge>By day</Badge>}>
          <Bars data={incidentTrend(incidents)} />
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
}: {
  inventory: Asset[];
  incidents: Incident[];
}) {
  const [kind, setKind] = useState('All types');
  const [severity, setSeverity] = useState('All severities');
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
          (status === 'All statuses' || p.status === status),
      ),
    [inventory, incidents, kind, severity, status],
  );
  return (
    <Panel
      title="Laguna operations map"
      aside={<Badge tone="teal">{points.length} records</Badge>}
    >
      <div className="toolbar">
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
      <OpsMap points={points} />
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
  const [device, setDevice] = useState<Asset>();
  const [eventId, setEventId] = useState(selected);
  const [severity, setSeverity] = useState<(typeof severities)[number]>('High');
  const cameraList = inventory.filter(
    (a) =>
      a.layer === 'CCTV' &&
      a.name.toLowerCase().includes(search.trim().toLowerCase()) &&
      (filter === 'All connectivity' || a.status === filter),
  );
  const event = events.find((e) => e.id === eventId);
  return (
    <>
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
        <div className="card-grid panel-pad">
          {cameraList.map((a) => (
            <button
              className="camera-card"
              key={a.id}
              onClick={() => setDevice(a)}
            >
              <CameraImage name={a.name} />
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
      {device && (
        <Dialog title={device.name} onClose={() => setDevice(undefined)}>
          <div className="detail-content">
            <CameraImage name={device.name} />
            <div className="status-line">
              <span>Connectivity</span>
              <Badge tone={tone(device.status)}>{device.status}</Badge>
            </div>
            <p className="muted">
              Simulated uplink ·{' '}
              {device.status === 'Offline'
                ? 'unavailable'
                : 'low-bandwidth event summaries'}
            </p>
            <p className="muted">
              Edge processing ·{' '}
              {device.status === 'Offline'
                ? 'offline'
                : 'illustrative local processing'}
            </p>
          </div>
        </Dialog>
      )}
      {event && (
        <Dialog title={event.title} onClose={() => setEventId('')}>
          <div className="detail-content">
            <CameraImage name={event.source} />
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
    </>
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
  const fleet = inventory.filter((a) => a.layer === 'Aircraft');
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
        <div className="card-grid panel-pad">
          {fleet.map((a) => {
            const [kind, battery, connection] = aeroDetails[a.id];
            return (
              <article className="inner-card aero-card" key={a.id}>
                <div className="status-line">
                  <span className="metric-icon blue">
                    <Navigation size={19} />
                  </span>
                  <Badge tone={tone(a.status)}>{a.status}</Badge>
                </div>
                <h3>{a.name}</h3>
                <p>
                  {kind} · {a.place}
                </p>
                <div className="status-line">
                  <span>
                    <BatteryMedium size={17} /> {battery}% battery
                  </span>
                  <span>
                    <RadioTower size={17} /> {connection}
                  </span>
                </div>
                <progress
                  aria-label={a.name + ' simulated battery'}
                  value={battery}
                  max={100}
                />
              </article>
            );
          })}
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

export function Weather({
  inventory,
  onQueue,
}: {
  inventory: Asset[];
  onQueue: () => void;
}) {
  const { dispatch } = useDemo();
  const [queued, setQueued] = useState(false);
  return (
    <>
      <div className="metrics weather-metrics">
        {[
          { title: 'Rainfall', value: '18 mm', icon: CloudRain },
          { title: 'Water level', value: '1.9 m', icon: Droplets },
          { title: 'Temperature', value: '27 °C', icon: Thermometer },
          { title: 'Wind', value: '12 km/h', icon: Wind },
        ].map(({ title, value, icon: Icon }) => (
          <article className="metric" key={title}>
            <div>
              <span>{title}</span>
              <span className="metric-icon teal">
                <Icon size={17} />
              </span>
            </div>
            <strong>{value}</strong>
            <small>Seeded reading</small>
          </article>
        ))}
      </div>
      <div className="two-grid">
        <Panel title="Hourly rainfall · mm">
          <Areas data={weather} keys={['rainfall']} />
        </Panel>
        <Panel title="Water level · m">
          <Areas data={weather} keys={['water']} />
        </Panel>
      </div>
      <div className="two-grid">
        <Panel title="Sensor availability">
          <div className="stack panel-pad">
            {inventory
              .filter((a) => a.layer === 'Sensors')
              .map((a) => (
                <div className="status-line" key={a.id}>
                  <span>{a.name}</span>
                  <Badge tone={tone(a.status)}>{a.status}</Badge>
                </div>
              ))}
          </div>
        </Panel>
        <Panel title="Weather advisories & thresholds">
          <div className="panel-pad stack">
            <Badge tone="amber">Illustrative advisory</Badge>
            <p className="muted">
              The seeded model shows elevated water levels around Bay. Simulate
              a threshold crossing to send an alert to human verification.
            </p>
            <div className="button-row">
              <button
                className="button primary small"
                onClick={() => {
                  dispatch({ type: 'threshold' });
                  setQueued(true);
                }}
              >
                Simulate threshold event
              </button>
              {queued && (
                <button className="text-button" onClick={onQueue}>
                  View queued alert <ArrowRight size={15} />
                </button>
              )}
            </div>
            {queued && (
              <p role="status" className="muted">
                Threshold event added to the shared queue.
              </p>
            )}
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
            data={categories.map((name) => ({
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
      <IncidentTable
        items={incidents.filter(
          (i) => i.assigned && (team === 'All teams' || team === i.assigned),
        )}
        onOpen={onOpen}
      />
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
  ['IoT / MQTT', 'Simulated', 'Seeded sensor readings and threshold events.'],
  ['Weather data providers', 'Planned', 'Weather inputs and advisory context.'],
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
    <div className="card-grid">
      {integrations.map(([name, status, text]) => (
        <article key={name} className="inner-card">
          <div className="status-line">
            <span className="metric-icon blue">
              <RadioTower size={18} />
            </span>
            <Badge tone={status === 'Simulated' ? 'teal' : 'neutral'}>
              {status}
            </Badge>
          </div>
          <h3>{name}</h3>
          <p>{text}</p>
        </article>
      ))}
    </div>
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
