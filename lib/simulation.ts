import {
  exceedsThreshold,
  hasPendingThreshold,
  metrics,
  simulatedEnvironment,
  stationLimit,
  sensorFor,
  validThreshold,
  type EnvironmentalMetric,
} from './environment';
import {
  assets,
  initial,
  time,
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
  | {
      type: 'configure-threshold';
      stationId: string;
      metric: EnvironmentalMetric;
      limit: number;
    }
  | { type: 'threshold'; stationId: string; metric: EnvironmentalMetric }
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
        const evidence = event.thresholdEvidence;
        const logs = [log('Incident created from a human-verified alert')];
        if (evidence) {
          const { label, unit } = metrics[evidence.metric];
          logs.push(
            log(
              `Simulated observation at ${time(evidence.observedAt)} PHT. ${label} ${evidence.value} ${unit}, demo limit ${evidence.limit} ${unit}.`,
            ),
          );
        }
        const incident: Incident = {
          id: incidentId(event.id),
          title: event.title,
          category: event.category,
          place: event.place,
          source: event.source,
          created: at,
          status: 'Verified',
          severity: action.severity,
          logs,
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
      case 'configure-threshold': {
        const { stationId, metric, limit } = action;
        if (
          !validThreshold(metric, limit) ||
          !simulatedEnvironment
            .stations()
            .some((station) => station.id === stationId)
        )
          return state;
        return {
          ...state,
          stationThresholds: {
            ...state.stationThresholds,
            [stationId]: {
              ...state.stationThresholds[stationId],
              [metric]: limit,
            },
          },
        };
      }
      case 'threshold': {
        const { stationId, metric } = action;
        const station = simulatedEnvironment
          .stations()
          .find((asset) => asset.id === stationId);
        const sample = simulatedEnvironment.history(stationId).at(-1);
        const limit = stationLimit(
          stationId,
          metric,
          state.stationThresholds,
          state.thresholds,
        );
        if (!station || station.status === 'Offline' || !sample) return state;
        const sensor = sensorFor(station, metric);
        if (sensor?.connectivity !== 'Connected') return state;
        const value = sample.values[metric];
        const evidence = {
          stationId,
          sensorId: sensor.id,
          metric,
          value,
          limit,
          observedAt: sample.observedAt,
        };
        if (
          !exceedsThreshold(metric, value, limit) ||
          hasPendingThreshold(state.events, station, evidence)
        )
          return state;
        const id =
          'EV-S' +
          (state.events.filter((event) => event.id.startsWith('EV-S')).length +
            1);
        const title =
          metrics[metric].label +
          (metrics[metric].direction === 'above'
            ? ' threshold exceeded'
            : ' below threshold');
        return update(
          {
            events: [
              {
                id,
                title,
                category:
                  metric === 'water'
                    ? 'Rising water level'
                    : 'Environmental threshold',
                place: station.place,
                source: station.name,
                timestamp: at,
                thresholdEvidence: evidence,
                state: 'Pending',
              },
              ...state.events,
            ],
          },
          'Environmental threshold alert queued: ' +
            title +
            ' · ' +
            station.name,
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
