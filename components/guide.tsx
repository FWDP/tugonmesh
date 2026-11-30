'use client';
import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Play,
  RotateCcw,
} from 'lucide-react';
import { floodId, teams, time } from '@/lib/fixtures';
import { incidentId, observation, type Action } from '@/lib/simulation';
import { useDemo } from './state';
import { Badge, Dialog, Timeline } from './ui';

const steps = [
  [
    'Open the flood alert',
    'Bay Road Camera flagged standing water in an illustrative low-lying road segment.',
    'Review flood alert',
  ],
  [
    'Review the evidence',
    'Read the simulated camera evidence and confirm that the event warrants a response.',
    'Verify flood alert',
  ],
  [
    'Create the incident',
    'Convert the verified alert into a high-severity incident with an audit record.',
    'Create flood incident',
  ],
  [
    'Request aerial assessment',
    'Associate a simulated Aero Scout 01 assessment with the incident.',
    'Request aerial assessment',
  ],
  [
    'Approve the assessment',
    'Act as the human operator to approve this simulated request.',
    'Approve simulated assessment',
  ],
  [
    'Review the aerial observation',
    'Generate the illustrative observation for the approved assessment.',
    'Generate aerial observation',
  ],
  [
    'Assign a responder',
    'Send the incident to the Bay Response Team after reviewing the aerial observation.',
    'Assign Bay Response Team',
  ],
  [
    'Escalate across LGU scopes',
    'Share incident ID, location, and severity with the provincial command center.',
    'Escalate to provincial command',
  ],
  [
    'Publish a citizen advisory',
    'Publish verified guidance to the demo citizen portal.',
    'Publish flood advisory',
  ],
  [
    'Resolve and review',
    'Record the field outcome and review the complete audit timeline.',
    'Resolve flood incident',
  ],
];

export function Guide({
  onClose,
  onAudit,
}: {
  onClose: () => void;
  onAudit: (id: string) => void;
}) {
  const { data, dispatch } = useDemo();
  const [cursor, setCursor] = useState<number>();
  const [opened, setOpened] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const event = data.events.find((e) => e.id === floodId);
  const incident = data.incidents.find((i) => i.id === incidentId(floodId));
  const mission = data.missions.find((m) => m.incident === incident?.id);
  const done = [
    opened || event?.state === 'Verified' || Boolean(incident),
    event?.state === 'Verified' || Boolean(incident),
    Boolean(incident),
    Boolean(mission),
    Boolean(mission && mission.state !== 'Requested'),
    mission?.state === 'Observation ready',
    Boolean(incident?.assigned),
    Boolean(incident?.shared),
    Boolean(incident?.advisory),
    incident?.status === 'Resolved',
  ];
  const next = done.findIndex((value) => !value);
  const complete = next === -1;
  const current =
    cursor === undefined
      ? complete
        ? steps.length
        : next
      : Math.min(cursor, complete ? steps.length : next);
  const id = incidentId(floodId);
  const actions: (Action | undefined)[] = [
    undefined,
    { type: 'review', id: floodId, state: 'Verified' },
    { type: 'convert', id: floodId, severity: 'High' },
    { type: 'mission', id, aircraft: 'Aero Scout 01' },
    { type: 'advance', id: mission?.id ?? '' },
    { type: 'advance', id: mission?.id ?? '' },
    {
      type: 'incident',
      id,
      text: 'Assigned to Bay Response Team',
      change: { status: 'Assigned', assigned: teams[0] },
    },
    {
      type: 'incident',
      id,
      text: 'Incident summary shared with Provincial command',
      change: { status: 'Escalated', shared: 'Provincial command' },
    },
    {
      type: 'incident',
      id,
      text: 'Verified flood advisory published',
      change: {
        advisory:
          'Avoid the illustrative Bay waterfront road. Use the alternate route indicated by field responders in this simulation.',
      },
    },
    {
      type: 'incident',
      id,
      text: 'Incident resolved after field confirmation',
      change: {
        status: 'Resolved',
        report:
          'Field responders confirmed water receded and restored access on the illustrative road.',
      },
    },
  ];
  const step = steps[current];
  const needsRestart =
    event?.state === 'Dismissed' ||
    (incident?.status === 'Resolved' && !mission);
  return (
    <Dialog
      variant="docked"
      title="Experience a coordinated flood response"
      onClose={onClose}
    >
      <div
        className="guide-content"
        data-guide-stage={
          current < 3 ? 'alerts' : current < 6 ? 'aerial' : 'incidents'
        }
      >
        <div className="guide-meta">
          <Badge tone="teal">
            <Play size={12} /> Guided scenario
          </Badge>
          <span>
            {current === steps.length
              ? 'Complete'
              : 'Step ' + (current + 1) + ' of ' + steps.length}{' '}
            · 90–120 seconds
          </span>
        </div>
        <progress
          value={done.filter(Boolean).length}
          max={steps.length}
          aria-label="Scenario progress"
        />
        {confirmRestart ? (
          <div className="guide-focus">
            <h3>Reset all demo activity?</h3>
            <p>
              This restores the original fixtures and clears demo reports and
              updates in this browser.
            </p>
            <button
              className="button primary"
              onClick={() => {
                dispatch({ type: 'reset' });
                setCursor(undefined);
                setOpened(false);
                setConfirmRestart(false);
              }}
            >
              Reset and restart
            </button>{' '}
            <button
              className="button ghost"
              onClick={() => setConfirmRestart(false)}
            >
              Cancel
            </button>
          </div>
        ) : needsRestart ? (
          <div className="guide-focus">
            <h3>Restart the flood scenario</h3>
            <p>
              Previous demo activity dismissed the alert or closed the incident
              before its aerial assessment. Restart to replay the full workflow.
            </p>
            <button
              className="button primary"
              onClick={() => setConfirmRestart(true)}
            >
              Restart scenario
            </button>
          </div>
        ) : current === steps.length ? (
          <div className="guide-focus">
            <CheckCircle2 className="text-teal" size={30} />
            <h3>Flood response complete</h3>
            <p>
              The incident, aerial assessment, responder assignment, and citizen
              advisory are recorded in the shared simulation.
            </p>
            <Timeline logs={incident?.logs ?? []} />
            <button className="button primary" onClick={() => onAudit(id)}>
              Open incident record <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className="guide-focus">
            <h3>{step[0]}</h3>
            <p>{step[1]}</p>
            {current <= 2 && event && (
              <div className="guide-evidence">
                <strong>{event.title}</strong>
                <span>
                  {event.source} · {time(event.timestamp)} PHT ·{' '}
                  {event.confidence}% simulated confidence
                </span>
                {event.state === 'Dismissed' && (
                  <p>
                    This alert was dismissed. Restart the scenario to restore
                    the original alert.
                  </p>
                )}
              </div>
            )}
            {current >= 5 && mission?.state === 'Observation ready' && (
              <div className="guide-evidence">
                <strong>Illustrative aerial observation</strong>
                <span>{observation}</span>
              </div>
            )}
            {current === 9 && incident?.advisory && (
              <div className="guide-evidence">
                <strong>Published advisory</strong>
                <span>{incident.advisory}</span>
              </div>
            )}
            <button
              className="button primary"
              disabled={done[current] || event?.state === 'Dismissed'}
              onClick={() => {
                setCursor(current);
                const action = actions[current];
                if (action) dispatch(action);
                else setOpened(true);
              }}
            >
              {done[current] ? (
                <>
                  <CheckCircle2 size={16} /> Completed
                </>
              ) : (
                <>
                  {step[2]} <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        )}
        <div className="guide-footer">
          <button
            className="button ghost small"
            onClick={() => setConfirmRestart(true)}
          >
            <RotateCcw size={14} /> Restart
          </button>
          <button className="button ghost small" onClick={onClose}>
            Skip
          </button>
          <div className="spacer" />
          <button
            className="button ghost small"
            disabled={current === 0 || confirmRestart || needsRestart}
            onClick={() => {
              setOpened(true);
              setCursor(current - 1);
            }}
          >
            <ArrowLeft size={14} /> Back
          </button>
          {current < steps.length && (
            <button
              className="button small"
              disabled={!done[current] || confirmRestart || needsRestart}
              onClick={() => setCursor(current + 1)}
            >
              Next <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
    </Dialog>
  );
}
