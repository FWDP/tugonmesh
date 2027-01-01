'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Flag,
  Play,
  Send,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react';
import {
  categories,
  places,
  time,
  type Category,
  type Place,
} from '@/lib/fixtures';
import { Brand, Prototype, PublicFooter } from './brand';
import { useDemo } from './state';
import { Badge, Empty, Panel } from './ui';

export function Citizen() {
  const { data, dispatch } = useDemo();
  const [category, setCategory] = useState<Category>(categories[0]);
  const [place, setPlace] = useState<Place>(places[0]);
  const [note, setNote] = useState('');
  const [attachment, setAttachment] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [tracking, setTracking] = useState('');
  const [lookedUp, setLookedUp] = useState('');
  const matched = data.incidents.find(
    (i) =>
      i.id === lookedUp &&
      i.source === 'Citizen report' &&
      i.id.startsWith('CR-'),
  );
  const advisories = data.incidents.filter((i) => i.advisory);
  return (
    <div className="citizen">
      <header className="public-nav">
        <div className="public-wrap nav-inner">
          <Brand dark />
          <div className="button-row">
            <Link className="button ghost small" href="/demo">
              <ArrowLeft size={16} /> Command center
            </Link>
            <Link className="button primary small" href="/demo?guide=1">
              <Play size={14} /> Guided demo
            </Link>
          </div>
        </div>
      </header>
      <main className="citizen-main">
        <Prototype />
        <h1>Citizen Portal</h1>
        <p className="citizen-intro">
          Read verified demo advisories and try the citizen reporting workflow.
        </p>
        <div className="citizen-warning">
          <TriangleAlert size={21} />
          <p>
            <strong>Demonstration only.</strong> Reports stay in this browser
            and do not reach an emergency response service.
          </p>
        </div>
        <div className="two-grid">
          <div className="stack">
            <Panel title="Verified public advisories">
              <div className="panel-pad stack">
                {advisories.length ? (
                  advisories.map((i) => (
                    <article key={i.id} className="inner-card stack">
                      <div className="status-line">
                        <Badge tone="teal">
                          <ShieldCheck size={13} /> Verified · simulated
                        </Badge>
                        <small>{i.place}</small>
                      </div>
                      <h3>{i.title}</h3>
                      <p>{i.advisory}</p>
                    </article>
                  ))
                ) : (
                  <Empty>No public advisories have been published.</Empty>
                )}
              </div>
            </Panel>
            <Panel title="Evacuation information">
              <div className="panel-pad stack">
                <Badge>
                  <Flag size={14} /> Illustrative location
                </Badge>
                <p>
                  Bay Demo Assembly Point is a placeholder for showing how
                  evacuation information could appear.
                </p>
              </div>
            </Panel>
          </div>
          <div className="stack">
            <Panel title="Submit a simulated report">
              <form
                className="panel-pad stack citizen-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  const id =
                    'CR-' + crypto.randomUUID().slice(0, 8).toUpperCase();
                  dispatch({
                    type: 'report',
                    id,
                    category,
                    place,
                    note: note.trim(),
                    attachment,
                  });
                  setConfirmation(id);
                  setTracking(id);
                  setLookedUp(id);
                  setNote('');
                  setAttachment(false);
                }}
              >
                <label>
                  Hazard category{' '}
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                  >
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Illustrative location{' '}
                  <select
                    value={place}
                    onChange={(e) => setPlace(e.target.value as Place)}
                  >
                    {places.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Observation (optional)
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={500}
                    placeholder="Describe the hazard. Omit personal information."
                  />
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={attachment}
                    onChange={(e) => setAttachment(e.target.checked)}
                  />
                  <Camera size={16} /> Include simulated photo
                </label>
                <button className="button primary">
                  <Send size={15} /> Submit demo report
                </button>
                {confirmation && (
                  <div className="info-box" role="status">
                    <CheckCircle2 size={18} /> Report received. Reference{' '}
                    <strong>{confirmation}</strong>
                  </div>
                )}
              </form>
            </Panel>
            <Panel title="Track a report">
              <form
                className="panel-pad stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  setLookedUp(tracking.trim().toUpperCase());
                }}
              >
                <label>
                  Report reference{' '}
                  <input
                    value={tracking}
                    onChange={(e) => setTracking(e.target.value)}
                    placeholder="CR-…"
                    required
                  />
                </label>
                <button className="button small">Check status</button>
                {lookedUp &&
                  (matched ? (
                    <div className="info-box" role="status">
                      <strong>
                        {matched.id} · {matched.status}
                      </strong>
                      <p>
                        {matched.place} · {time(matched.created)} PHT
                      </p>
                    </div>
                  ) : (
                    <p role="status">
                      No report with that reference was found in this browser.
                    </p>
                  ))}
              </form>
            </Panel>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
