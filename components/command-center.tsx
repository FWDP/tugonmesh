'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Camera,
  ChartNoAxesCombined,
  ChevronRight,
  CircleHelp,
  CloudRain,
  House,
  LayoutGrid,
  Map,
  Menu,
  Navigation,
  Network,
  PanelLeftClose,
  Play,
  Plug,
  RotateCcw,
  Search,
  Shield,
  Siren,
  Users,
  X,
} from 'lucide-react';
import { scopes, visible, type Scope } from '@/lib/fixtures';
import { simulation } from '@/lib/simulation';
import { Brand, Prototype } from './brand';
import { useDemo } from './state';
import { Badge, Dialog, Timeline, Empty } from './ui';
import { IncidentDetail, IncidentModule } from './incidents';
import {
  Aero,
  Analytics,
  Cameras,
  Help,
  Integrations,
  LiveOps,
  NetworkModule,
  Overview,
  Responders,
  Weather,
} from './modules';
import { Guide } from './guide';

const modules = [
  {
    id: 'overview',
    title: 'Overview',
    icon: LayoutGrid,
    description:
      'Shared situational awareness across the Laguna demonstration area.',
  },
  {
    id: 'live',
    title: 'Live Operations',
    icon: Map,
    description:
      'Explore illustrative asset locations and open incidents on the operations map.',
  },
  {
    id: 'cctv',
    title: 'CCTV & Edge AI',
    icon: Camera,
    description:
      'Review synthetic camera feeds and verify environmental alerts.',
  },
  {
    id: 'aero',
    title: 'Aerial Intelligence',
    icon: Navigation,
    description: 'Request, approve, and review simulated aerial assessments.',
  },
  {
    id: 'weather',
    title: 'IoT & Weather',
    icon: CloudRain,
    description:
      'Track seeded environmental readings and simulate threshold crossings.',
  },
  {
    id: 'incidents',
    title: 'Incident Management',
    icon: Siren,
    description:
      'Coordinate verification, assignment, escalation, and resolution.',
  },
  {
    id: 'responders',
    title: 'Responders',
    icon: Shield,
    description:
      'Acknowledge assignments, update field activity, and record outcomes.',
  },
  {
    id: 'citizen',
    title: 'Citizen Portal',
    icon: Users,
    description:
      'Read verified public advisories or submit a simulated report.',
  },
  {
    id: 'network',
    title: 'LGU Network',
    icon: Network,
    description:
      'Review illustrative organizational scopes and shared incident summaries.',
  },
  {
    id: 'analytics',
    title: 'Analytics & Reports',
    icon: ChartNoAxesCombined,
    description:
      'Explore counts and session metrics from simulated operational records.',
  },
  {
    id: 'integrations',
    title: 'Integrations',
    icon: Plug,
    description: 'Explore the proposed interoperability catalog.',
  },
  {
    id: 'help',
    title: 'Help & Tutorial',
    icon: CircleHelp,
    description: 'Learn the workflow and manage the demo state.',
  },
];
const roles = ['Command operator', 'Field responder', 'Citizen observer'];

export function CommandCenter() {
  const query = useSearchParams();
  const selected =
    modules.find((m) => m.id === query.get('view') && m.id !== 'citizen') ??
    modules[0];
  const { data, dispatch } = useDemo();
  const [scope, setScope] = useState<Scope>(scopes[0]);
  const [role, setRole] = useState(roles[0]);
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [overlay, setOverlay] = useState<
    'search' | 'notifications' | 'reset' | null
  >(null);
  const [search, setSearch] = useState('');
  const [lastRead, setLastRead] = useState('');
  const id = query.get('incident') ?? '';
  const inventory = useMemo(
    () =>
      simulation.inventory.filter((a) =>
        scope === 'Citizen'
          ? a.layer === 'Evacuation'
          : scope === 'Field responder'
            ? ['Teams', 'Evacuation'].includes(a.layer)
            : visible(a.place, scope) &&
              (scope !== 'Barangay • Bay' ||
                !['Aircraft', 'Teams'].includes(a.layer)),
      ),
    [scope],
  );
  const incidents = useMemo(
    () =>
      data.incidents.filter((i) => {
        if (scope === 'Citizen')
          return Boolean(i.advisory) || i.source === 'Citizen report';
        if (scope === 'Field responder') return Boolean(i.assigned);
        return visible(i.place, scope);
      }),
    [data.incidents, scope],
  );
  const events = useMemo(
    () =>
      data.events.filter(
        (e) =>
          !['Citizen', 'Field responder'].includes(scope) &&
          visible(e.place, scope),
      ),
    [data.events, scope],
  );
  const incident = incidents.find((i) => i.id === id);
  const scopeActivity =
    scope === 'Provincial command'
      ? data.activity
      : data.activity.filter(
          (entry) =>
            incidents.some((incident) => entry.text.includes(incident.id)) ||
            events.some((event) => entry.text.includes(event.title)) ||
            inventory.some((asset) => entry.text.includes(asset.name)),
        );
  const unread = Boolean(
    scopeActivity.length && scopeActivity[0].at !== lastRead,
  );
  const isGuide = query.get('guide') === '1';
  function navigate(
    view: string,
    extra: Record<string, string> = {},
    replace = false,
  ) {
    const [page, rest] = view.split('&');
    const next = new URLSearchParams(rest);
    if (page !== 'overview') next.set('view', page);
    Object.entries(extra).forEach(([key, value]) => next.set(key, value));
    const url = '/demo' + (next.size ? '?' + next.toString() : '');
    if (replace) window.history.replaceState(null, '', url);
    else window.history.pushState(null, '', url);
    setMobile(false);
  }
  const openIncident = (target: string) =>
    navigate('incidents', { incident: target });
  const guide = () => {
    setOverlay(null);
    navigate(selected.id, { guide: '1' });
  };
  const reset = () => setOverlay('reset');
  const find = search.trim().toLowerCase();
  const menuGroups = [
    ['Command center', modules.slice(0, 2)],
    ['Intelligence', modules.slice(2, 5)],
    ['Response', modules.slice(5, 9)],
    ['Workspace', modules.slice(9)],
  ] as const;
  return (
    <div className={'command-shell ' + (collapsed ? 'collapsed' : '')}>
      {mobile && (
        <button
          className="mobile-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={'sidebar ' + (mobile ? 'mobile-open' : '')}>
        <div className="side-brand">
          <Brand />
          <button
            className="icon-button collapse-button"
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <PanelLeftClose size={17} />
          </button>
          <button
            className="icon-button mobile-close"
            onClick={() => setMobile(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>
        <div className="side-scroll">
          <div className="workspace-mark">
            <div>
              <Network size={17} />
            </div>
            <span>
              <strong>Laguna Demo</strong>
              <small>Command workspace</small>
            </span>
          </div>
          <nav aria-label="Demo modules">
            {menuGroups.map(([label, items]) => (
              <div className="side-group" key={label}>
                <p>{label}</p>
                {items.map(({ id, title, icon: Icon }) =>
                  id === 'citizen' ? (
                    <Link href="/citizen" key={id} title={title}>
                      <Icon size={18} />
                      <span>{title}</span>
                      <ArrowUpRight className="side-out" size={13} />
                    </Link>
                  ) : (
                    <Link
                      key={id}
                      href={id === 'overview' ? '/demo' : '/demo?view=' + id}
                      onClick={() => setMobile(false)}
                      aria-current={selected.id === id ? 'page' : undefined}
                      title={title}
                    >
                      <Icon size={18} />
                      <span>{title}</span>
                    </Link>
                  ),
                )}
              </div>
            ))}
          </nav>
        </div>
        <div className="sidebar-footer">
          <a href="https://www.fwdp.org" target="_blank" rel="noreferrer">
            <span>Supported by the FWDP builder ecosystem</span>
            <ArrowUpRight size={13} />
          </a>
          <Link href="/">
            <ArrowLeft size={16} />
            <span>Back to landing page</span>
          </Link>
        </div>
      </aside>
      <div className="command-main">
        <header className="command-top">
          <button
            className="icon-button mobile-menu"
            aria-label="Open navigation"
            onClick={() => setMobile(true)}
          >
            <Menu size={21} />
          </button>
          <div className="breadcrumbs">
            <House size={15} />
            <span>Command Center</span>
            <ChevronRight size={14} />
            <strong>{selected.title}</strong>
          </div>
          <div className="spacer" />
          <button
            className="top-search"
            aria-label="Search workspace"
            onClick={() => setOverlay('search')}
          >
            <Search size={16} />
            <span>Search workspace</span>
          </button>
          <button
            className="icon-button notification-button"
            aria-label="Notifications"
            onClick={() => {
              setOverlay('notifications');
              setLastRead(scopeActivity[0]?.at ?? '');
            }}
          >
            <Bell size={18} />
            {unread && <i />}
          </button>
          <button
            className="icon-button header-help"
            aria-label="Open guided tutorial"
            onClick={guide}
          >
            <CircleHelp size={18} />
          </button>
        </header>
        <main className="command-content">
          <div className="command-heading">
            <div>
              <Prototype />
              <h1>
                {selected.id === 'overview'
                  ? 'Command Center Overview'
                  : selected.title}
              </h1>
              <p>{selected.description}</p>
            </div>
            <div className="command-actions">
              <button className="button ghost small" onClick={reset}>
                <RotateCcw size={15} /> Reset demo
              </button>
              <button className="button small" onClick={guide}>
                <Play size={14} /> Guided demo
              </button>
            </div>
          </div>
          <div className="scope-bar">
            <div className="scope-controls">
              <label>
                LGU scope{' '}
                <select
                  value={scope}
                  onChange={(e) => setScope(e.target.value as Scope)}
                >
                  {scopes.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Demo role{' '}
                <select
                  value={role}
                  onChange={(e) => {
                    const value = e.target.value;
                    setRole(value);
                    setScope(
                      value === roles[1]
                        ? 'Field responder'
                        : value === roles[2]
                          ? 'Citizen'
                          : scopes[0],
                    );
                    if (value === roles[1]) navigate('responders');
                    if (value === roles[2]) navigate('network');
                  }}
                >
                  {roles.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <Badge tone="teal">
              <i className="status-dot" /> Simulation active
            </Badge>
          </div>
          {selected.id === 'overview' && (
            <Overview
              inventory={inventory}
              incidents={incidents}
              events={events}
              onNav={navigate}
              onGuide={guide}
            />
          )}
          {selected.id === 'live' && (
            <LiveOps inventory={inventory} incidents={incidents} />
          )}
          {selected.id === 'cctv' && (
            <Cameras
              key={query.get('event') ?? ''}
              inventory={inventory}
              events={events}
              selected={query.get('event') ?? ''}
              onOpenIncident={openIncident}
            />
          )}
          {selected.id === 'aero' && (
            <Aero
              inventory={inventory}
              incidents={incidents}
              onOpen={openIncident}
            />
          )}
          {selected.id === 'weather' && (
            <Weather
              inventory={inventory}
              onQueue={() => {
                setScope('Municipal • Bay');
                navigate('cctv');
              }}
            />
          )}
          {selected.id === 'incidents' && (
            <IncidentModule items={incidents} onOpen={openIncident} />
          )}
          {selected.id === 'responders' && (
            <Responders
              incidents={incidents}
              onOpen={(target) => navigate('responders', { incident: target })}
            />
          )}
          {selected.id === 'network' && (
            <NetworkModule
              incidents={data.incidents}
              localIncidents={incidents}
              scope={scope}
              onOpen={openIncident}
            />
          )}
          {selected.id === 'analytics' && (
            <Analytics
              incidents={incidents}
              inventory={inventory}
              events={events}
            />
          )}
          {selected.id === 'integrations' && <Integrations />}
          {selected.id === 'help' && <Help onGuide={guide} onReset={reset} />}
        </main>
      </div>
      {incident && !isGuide && (
        <IncidentDetail
          key={incident.id}
          incident={incident}
          responder={selected.id === 'responders' || role === roles[1]}
          onClose={() => navigate(selected.id, {}, true)}
          onAero={() => navigate('aero')}
        />
      )}
      {isGuide && (
        <Guide
          onClose={() => navigate(selected.id, {}, true)}
          onAudit={(target) => {
            setScope(scopes[0]);
            openIncident(target);
          }}
        />
      )}
      {overlay === 'reset' && (
        <Dialog title="Reset demo?" onClose={() => setOverlay(null)}>
          <div className="detail-content">
            <p>
              Restore the original demonstration data and clear updates and
              reports stored in this browser.
            </p>
            <div className="button-row">
              <button
                className="button primary"
                onClick={() => {
                  dispatch({ type: 'reset' });
                  setScope(scopes[0]);
                  setRole(roles[0]);
                  setLastRead('');
                  setOverlay(null);
                  navigate('overview', {}, true);
                }}
              >
                Confirm reset
              </button>
              <button className="button ghost" onClick={() => setOverlay(null)}>
                Cancel
              </button>
            </div>
          </div>
        </Dialog>
      )}
      {overlay === 'notifications' && (
        <Dialog title="Notifications" onClose={() => setOverlay(null)}>
          <div className="detail-content">
            <Timeline logs={scopeActivity.slice(0, 12)} />
          </div>
        </Dialog>
      )}
      {overlay === 'search' && (
        <Dialog title="Search workspace" onClose={() => setOverlay(null)}>
          <div className="detail-content">
            <label>
              Module, incident, or alert{' '}
              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Try flooding or Aerial Intelligence"
              />
            </label>
            <div className="event-queue">
              {modules
                .filter((m) => m.title.toLowerCase().includes(find))
                .map((m) =>
                  m.id === 'citizen' ? (
                    <Link
                      key={m.id}
                      href="/citizen"
                      onClick={() => setOverlay(null)}
                    >
                      <span>Citizen Portal</span>
                      <ArrowUpRight size={15} />
                    </Link>
                  ) : (
                    <button
                      key={m.id}
                      onClick={() => {
                        setOverlay(null);
                        navigate(m.id);
                      }}
                    >
                      <span>{m.title}</span>
                      <ArrowRight size={16} />
                    </button>
                  ),
                )}
              {find &&
                incidents
                  .filter((i) =>
                    (i.title + ' ' + i.id).toLowerCase().includes(find),
                  )
                  .map((i) => (
                    <button
                      key={i.id}
                      onClick={() => {
                        setOverlay(null);
                        openIncident(i.id);
                      }}
                    >
                      <span>
                        {i.title}
                        <small>{i.id}</small>
                      </span>
                      <ArrowRight size={16} />
                    </button>
                  ))}
              {find &&
                events
                  .filter((e) =>
                    (e.title + ' ' + e.id).toLowerCase().includes(find),
                  )
                  .map((e) => (
                    <button
                      key={e.id}
                      onClick={() => {
                        setOverlay(null);
                        navigate('cctv', { event: e.id });
                      }}
                    >
                      <span>
                        {e.title}
                        <small>{e.id}</small>
                      </span>
                      <ArrowRight size={16} />
                    </button>
                  ))}
              {find &&
                ![
                  ...modules.map((m) => m.title),
                  ...incidents.map((i) => i.title + ' ' + i.id),
                  ...events.map((e) => e.title + ' ' + e.id),
                ].some((title) => title.toLowerCase().includes(find)) && (
                  <Empty>No matching modules, incidents, or alerts.</Empty>
                )}
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
