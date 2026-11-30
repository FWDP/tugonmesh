import {
  assets,
  initial,
  type Category,
  type DemoData,
  type Incident,
  type Mission,
  type Place,
  type Severity,
  type Status,
} from './fixtures';

export type Action =
  | { type: 'reset' }
  | { type: 'review'; id: string; state: 'Verified' | 'Dismissed' }
  | { type: 'convert'; id: string; severity: Severity }
  | { type: 'threshold' }
  | {
      type: 'report';
      id: string;
      category: Category;
      place: Place;
      note: string;
      attachment: boolean;
    }
  | { type: 'mission'; id: string; aircraft: string }
  | { type: 'advance'; id: string }
  | {
      type: 'incident';
      id: string;
      text: string;
      change?: Partial<
        Pick<Incident, 'status' | 'assigned' | 'shared' | 'advisory' | 'report'>
      >;
    };

export interface SimulationProvider {
  inventory: typeof assets;
  seed: DemoData;
  apply(state: DemoData, action: Action, at: string): DemoData;
}

export const incidentId = (eventId: string) => eventId.replace('EV-', 'TM-E');
export const observation =
  'Standing water is visible across the illustrative low-lying road segment. The adjacent route appears accessible in the simulated observation. Field confirmation is recommended.';

export const simulation: SimulationProvider = {
  inventory: assets,
  seed: initial,
  apply(state, action, at) {
    if (action.type === 'reset') return initial;
    const log = (text: string) => ({ text, at });
    const update = (patch: Partial<DemoData>, text: string): DemoData => ({
      ...state,
      ...patch,
      activity: [log(text), ...state.activity],
    });
    switch (action.type) {
      case 'review': {
        const event = state.events.find((e) => e.id === action.id);
        if (!event || event.state !== 'Pending') return state;
        return update(
          {
            events: state.events.map((e) =>
              e.id === event.id ? { ...e, state: action.state } : e,
            ),
          },
          action.state + ' alert: ' + event.title,
        );
      }
      case 'convert': {
        const event = state.events.find((e) => e.id === action.id);
        if (!event || event.state !== 'Verified') return state;
        const incident: Incident = {
          id: incidentId(event.id),
          title: event.title,
          category: event.category,
          place: event.place,
          source: event.source,
          created: at,
          status: 'Verified',
          severity: action.severity,
          logs: [log('Incident created from a human-verified alert')],
        };
        return update(
          {
            events: state.events.map((e) =>
              e.id === event.id ? { ...e, state: 'Converted' } : e,
            ),
            incidents: [incident, ...state.incidents],
          },
          incident.id + ' created',
        );
      }
      case 'threshold': {
        const id =
          'EV-S' +
          (state.events.filter((e) => e.id.startsWith('EV-S')).length + 1);
        return update(
          {
            events: [
              {
                id,
                title: 'Water level threshold exceeded',
                category: 'Rising water level',
                place: 'Bay',
                source: 'Bay Rain Gauge',
                timestamp: at,
                state: 'Pending',
              },
              ...state.events,
            ],
          },
          'Environmental threshold alert queued',
        );
      }
      case 'report': {
        const incident: Incident = {
          id: action.id,
          title: action.category + ' citizen report',
          category: action.category,
          place: action.place,
          source: 'Citizen report',
          created: at,
          status: 'Awaiting verification',
          severity: 'Moderate',
          logs: [
            log('Citizen report received'),
            ...(action.note ? [log(action.note)] : []),
            ...(action.attachment ? [log('Simulated photo attached')] : []),
          ],
        };
        return update(
          { incidents: [incident, ...state.incidents] },
          'Citizen report received: ' + incident.id,
        );
      }
      case 'mission': {
        const incident = state.incidents.find((i) => i.id === action.id);
        if (
          !incident ||
          (
            ['Detected', 'Awaiting verification', 'Resolved'] as Status[]
          ).includes(incident.status) ||
          state.missions.some(
            (m) => m.incident === action.id && m.state !== 'Observation ready',
          )
        )
          return state;
        const entry = log('Aerial assessment requested for ' + incident.id);
        const mission: Mission = {
          id: 'AR-' + (state.missions.length + 1),
          incident: incident.id,
          aircraft: action.aircraft,
          state: 'Requested',
          logs: [entry],
        };
        return update(
          {
            missions: [mission, ...state.missions],
            incidents: state.incidents.map((i) =>
              i.id === incident.id ? { ...i, logs: [...i.logs, entry] } : i,
            ),
          },
          entry.text,
        );
      }
      case 'advance': {
        const mission = state.missions.find((m) => m.id === action.id);
        if (!mission || mission.state === 'Observation ready') return state;
        const next =
          mission.state === 'Requested' ? 'Approved' : 'Observation ready';
        const entry = log(mission.id + ' · ' + next);
        return update(
          {
            missions: state.missions.map((m) =>
              m.id === mission.id
                ? { ...m, state: next, logs: [...m.logs, entry] }
                : m,
            ),
            incidents: state.incidents.map((i) =>
              i.id === mission.incident
                ? { ...i, logs: [...i.logs, entry] }
                : i,
            ),
          },
          entry.text,
        );
      }
      case 'incident': {
        if (!state.incidents.some((i) => i.id === action.id)) return state;
        return update(
          {
            incidents: state.incidents.map((i) =>
              i.id === action.id
                ? {
                    ...i,
                    ...action.change,
                    logs: [...i.logs, log(action.text)],
                  }
                : i,
            ),
          },
          action.id + ' · ' + action.text,
        );
      }
    }
  },
};
