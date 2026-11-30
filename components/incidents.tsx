'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Download,
  List,
  Columns3,
  Navigation,
  Send,
  ShieldCheck,
} from 'lucide-react';
import {
  type Incident,
  type Severity,
  severities,
  statuses,
  teams,
  time,
} from '@/lib/fixtures';
import { useDemo } from './state';
import { Badge, Dialog, Empty, Panel, Timeline } from './ui';

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <Badge
      tone={
        severity === 'High' ? 'red' : severity === 'Moderate' ? 'amber' : 'teal'
      }
    >
      {severity}
    </Badge>
  );
}
export function exportCsv(items: Incident[]) {
  const quote = (value: string) =>
    '"' +
    (/^[=+@\-\t\r]/.test(value) ? "'" + value : value).replaceAll('"', '""') +
    '"';
  const rows = [
    [
      'Demo ID',
      'Title',
      'Category',
      'Illustrative LGU',
      'Severity',
      'Status',
      'Created',
      'Assigned',
      'Shared with',
      'Resolution',
    ],
    ...items.map((i) => [
      i.id,
      i.title,
      i.category,
      i.place,
      i.severity,
      i.status,
      i.created,
      i.assigned ?? '',
      i.shared ?? '',
      i.report ?? '',
    ]),
  ];
  const url = URL.createObjectURL(
    new Blob([rows.map((row) => row.map(quote).join(',')).join('\r\n')], {
      type: 'text/csv;charset=utf-8',
    }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = 'tugonmesh-simulated-incidents.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function IncidentTable({
  items,
  onOpen,
}: {
  items: Incident[];
  onOpen: (id: string) => void;
}) {
  if (!items.length)
    return <Empty>No incidents match the selected filters.</Empty>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Incident</th>
            <th>LGU</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Assigned team</th>
            <th>
              <span className="sr-only">Details</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}>
              <td>
                <button className="table-link" onClick={() => onOpen(i.id)}>
                  {i.title}
                </button>
                <small>
                  {i.id} · {i.source}
                </small>
              </td>
              <td>{i.place}</td>
              <td>
                <SeverityBadge severity={i.severity} />
              </td>
              <td>
                <Badge tone={i.status === 'Resolved' ? 'teal' : 'neutral'}>
                  {i.status}
                </Badge>
              </td>
              <td>{i.assigned ?? 'Unassigned'}</td>
              <td>
                <button
                  className="icon-button"
                  onClick={() => onOpen(i.id)}
                  aria-label={'Open ' + i.id}
                >
                  <ArrowUpRight size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function IncidentModule({
  items,
  onOpen,
}: {
  items: Incident[];
  onOpen: (id: string) => void;
}) {
  const [severity, setSeverity] = useState('All severities');
  const [view, setView] = useState('List');
  const [status, setStatus] = useState('All statuses');
  const [search, setSearch] = useState('');
  const filtered = items.filter(
    (i) =>
      (severity === 'All severities' || i.severity === severity) &&
      (status === 'All statuses' || i.status === status) &&
      [i.title, i.id, i.place, i.assigned]
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  return (
    <Panel
      title="Incident records"
      aside={
        <button
          className="button ghost small"
          onClick={() => exportCsv(filtered)}
        >
          <Download size={15} /> Export CSV
        </button>
      }
    >
      <div className="toolbar">
        <label>
          Search incidents{' '}
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, ID, or location"
          />
        </label>
        <label>
          Status{' '}
          <select
            aria-label="Status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            {['All statuses', ...statuses].map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        <label>
          Severity{' '}
          <select
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
          >
            {['All severities', ...severities].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <div className="segments">
          {['List', 'Kanban'].map((v) => (
            <button
              key={v}
              aria-pressed={view === v}
              onClick={() => setView(v)}
            >
              {v === 'List' ? <List size={15} /> : <Columns3 size={15} />} {v}
            </button>
          ))}
        </div>
      </div>
      {view === 'List' ? (
        <IncidentTable items={filtered} onOpen={onOpen} />
      ) : (
        <div className="kanban">
          {statuses.map((s) => (
            <div key={s}>
              <h3>
                {s}{' '}
                <small>{filtered.filter((i) => i.status === s).length}</small>
              </h3>
              {filtered
                .filter((i) => i.status === s)
                .map((i) => (
                  <button key={i.id} onClick={() => onOpen(i.id)}>
                    <SeverityBadge severity={i.severity} />
                    <strong>{i.title}</strong>
                    <small>
                      {i.place} · {i.id}
                    </small>
                  </button>
                ))}
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}

export function IncidentDetail({
  incident: i,
  onClose,
  onAero,
  responder = false,
}: {
  incident: Incident;
  onClose: () => void;
  onAero: () => void;
  responder?: boolean;
}) {
  const { data, dispatch } = useDemo();
  const [note, setNote] = useState('');
  const [advisory, setAdvisory] = useState(i.advisory ?? '');
  const [report, setReport] = useState(i.report ?? '');
  const [scope, setScope] = useState('Provincial command');
  const mission = data.missions.find((m) => m.incident === i.id);
  const open = i.status !== 'Resolved';
  const verified =
    i.status !== 'Awaiting verification' && i.status !== 'Detected';
  const update = (
    text: string,
    change?: Partial<
      Pick<Incident, 'status' | 'assigned' | 'shared' | 'advisory' | 'report'>
    >,
  ) => dispatch({ type: 'incident', id: i.id, text, change });
  return (
    <Dialog variant="drawer" title={i.title} onClose={onClose}>
      <div className="detail-content">
        <div className="detail-meta">
          <Badge>{i.id}</Badge>
          <SeverityBadge severity={i.severity} />
          <Badge tone={open ? 'neutral' : 'teal'}>{i.status}</Badge>
        </div>
        <p className="muted">
          {i.place} · {i.source} · {time(i.created)} PHT
        </p>
        {open && !verified && !responder && (
          <button
            className="button primary"
            onClick={() =>
              update('Incident verified by a demo operator', {
                status: 'Verified',
              })
            }
          >
            <ShieldCheck size={16} /> Verify incident
          </button>
        )}
        {open && verified && (
          <div className="detail-actions">
            {!responder && (
              <>
                <label>
                  Assign responder{' '}
                  <select
                    value={i.assigned ?? ''}
                    onChange={(e) => {
                      if (e.target.value)
                        update('Assigned to ' + e.target.value, {
                          assigned: e.target.value,
                          status: 'Assigned',
                        });
                    }}
                  >
                    <option value="">Select a team</option>
                    {teams.map((team) => (
                      <option key={team}>{team}</option>
                    ))}
                  </select>
                </label>
                <div className="stack">
                  <span>Aerial assessment</span>
                  {mission ? (
                    <button className="button small" onClick={onAero}>
                      <Navigation size={15} /> {mission.state} · View mission
                    </button>
                  ) : (
                    <button
                      className="button small"
                      onClick={() => {
                        dispatch({
                          type: 'mission',
                          id: i.id,
                          aircraft: 'Aero Scout 01',
                        });
                        onAero();
                      }}
                    >
                      <Navigation size={15} /> Request aerial assessment
                    </button>
                  )}
                </div>
                <label>
                  Escalate & share{' '}
                  <select
                    value={scope}
                    onChange={(e) => setScope(e.target.value)}
                  >
                    <option>Provincial command</option>
                    <option>Municipal • Bay</option>
                    <option>Municipal • Los Baños</option>
                    <option>Municipal • Calamba</option>
                  </select>
                </label>
                <div className="stack">
                  <span>Shared fields · ID, place, severity</span>
                  <button
                    className="button small"
                    onClick={() =>
                      update('Incident summary shared with ' + scope, {
                        shared: scope,
                        status: 'Escalated',
                      })
                    }
                  >
                    <Send size={14} /> Share incident summary
                  </button>
                </div>
              </>
            )}
            {i.assigned && (
              <div className="stack">
                <span>Field response · {i.assigned}</span>
                <button
                  className="button small"
                  disabled={
                    i.status === 'In response' ||
                    i.logs.some(
                      (log) =>
                        log.text === 'Response acknowledged by ' + i.assigned,
                    )
                  }
                  onClick={() =>
                    update('Response acknowledged by ' + i.assigned, {
                      status: 'In response',
                    })
                  }
                >
                  Acknowledge and start response
                </button>
              </div>
            )}
            {responder && (
              <div className="stack">
                <span>Demo evidence</span>
                <button
                  className="button small"
                  disabled={i.logs.some(
                    (log) => log.text === 'Simulated field photo attached',
                  )}
                  onClick={() => update('Simulated field photo attached')}
                >
                  Attach simulated evidence
                </button>
              </div>
            )}
          </div>
        )}
        {i.shared && <p className="muted">Shared with {i.shared}</p>}
        {open && (
          <form
            className="detail-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (note.trim()) {
                update(note.trim());
                setNote('');
              }
            }}
          >
            <label>
              {responder ? 'Field notes' : 'Incident note'}
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={500}
                required
              />
            </label>
            <button className="button small" disabled={!note.trim()}>
              Add note
            </button>
          </form>
        )}
        {verified && !responder && (
          <form
            className="detail-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (advisory.trim())
                update('Verified advisory published', {
                  advisory: advisory.trim(),
                });
            }}
          >
            <label>
              Citizen advisory
              <textarea
                value={advisory}
                onChange={(e) => setAdvisory(e.target.value)}
                maxLength={500}
                required
              />
            </label>
            <button className="button small" disabled={!advisory.trim()}>
              Publish simulated advisory
            </button>
            {i.advisory && (
              <Link className="text-link" href="/citizen">
                View citizen portal <ArrowUpRight size={14} />
              </Link>
            )}
          </form>
        )}
        {open && verified && (
          <form
            className="detail-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (report.trim())
                update('Incident resolved', {
                  status: 'Resolved',
                  report: report.trim(),
                });
            }}
          >
            <label>
              Resolution report
              <textarea
                value={report}
                onChange={(e) => setReport(e.target.value)}
                maxLength={500}
                required
              />
            </label>
            <button className="button primary small" disabled={!report.trim()}>
              Resolve incident
            </button>
          </form>
        )}
        {!open && i.report && (
          <div className="info-box">
            <strong>Resolution report</strong>
            <p>{i.report}</p>
          </div>
        )}
        <h3>Audit timeline</h3>
        <Timeline logs={i.logs} />
      </div>
    </Dialog>
  );
}
