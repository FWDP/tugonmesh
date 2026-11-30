import type {
  ThresholdEvidence,
  ThresholdOverrides,
  StationThresholds,
} from './environment';

export const statuses = [
  'Detected',
  'Awaiting verification',
  'Verified',
  'Assigned',
  'In response',
  'Escalated',
  'Resolved',
] as const;
export type Status = (typeof statuses)[number];
export const severities = ['High', 'Moderate', 'Low'] as const;
export type Severity = (typeof severities)[number];
export const places = ['Bay', 'Los Baños', 'Calamba'] as const;
export type Place = (typeof places)[number];
export const categories = [
  'Flooding',
  'Smoke indicator',
  'Road obstruction',
  'Rising water level',
] as const;
export const incidentCategories = [
  ...categories,
  'Environmental threshold',
] as const;
export type Category = (typeof incidentCategories)[number];
export const scopes = [
  'Provincial command',
  'Municipal • Bay',
  'Municipal • Los Baños',
  'Municipal • Calamba',
  'Barangay • Bay',
  'Field responder',
  'Citizen',
] as const;
export type Scope = (typeof scopes)[number];
export const teams = [
  'Bay Response Team',
  'Laguna Rescue Unit',
  'Calamba Field Team',
] as const;
export const layers = [
  'CCTV',
  'Aircraft',
  'Sensors',
  'Incidents',
  'Teams',
  'Evacuation',
] as const;
export type Layer = (typeof layers)[number];
export interface Event {
  id: string;
  title: string;
  category: Category;
  place: Place;
  source: string;
  timestamp: string;
  confidence?: number;
  thresholdEvidence?: ThresholdEvidence;
  state: 'Pending' | 'Verified' | 'Dismissed' | 'Converted';
}
export interface Log {
  text: string;
  at: string;
}
export interface Incident {
  id: string;
  title: string;
  category: Category;
  place: Place;
  source: string;
  created: string;
  status: Status;
  severity: Severity;
  assigned?: string;
  shared?: string;
  advisory?: string;
  report?: string;
  logs: Log[];
}
export interface Mission {
  id: string;
  incident: string;
  aircraft: string;
  state: 'Requested' | 'Approved' | 'Observation ready';
  logs: Log[];
}
export interface Asset {
  id: string;
  name: string;
  layer: Layer;
  place: Place;
  status: string;
  x: number;
  y: number;
}
export interface DemoData {
  events: Event[];
  incidents: Incident[];
  missions: Mission[];
  activity: Log[];
  thresholds: ThresholdOverrides;
  stationThresholds: StationThresholds;
}
export const seedTime = '2026-08-18T00:30:00.000Z';
export const floodId = 'EV-101';
export const initial: DemoData = {
  thresholds: {},
  stationThresholds: {},
  events: [
    {
      id: floodId,
      title: 'Potential road flooding',
      category: 'Flooding',
      place: 'Bay',
      source: 'Bay Road Camera',
      timestamp: seedTime,
      confidence: 92,
      state: 'Pending',
    },
    {
      id: 'EV-102',
      title: 'Possible road obstruction',
      category: 'Road obstruction',
      place: 'Calamba',
      source: 'Calamba Junction Camera',
      timestamp: seedTime,
      confidence: 78,
      state: 'Pending',
    },
    {
      id: 'EV-103',
      title: 'Smoke indicator near a roadside',
      category: 'Smoke indicator',
      place: 'Los Baños',
      source: 'Los Baños Road Camera',
      timestamp: seedTime,
      confidence: 74,
      state: 'Pending',
    },
  ],
  incidents: [
    {
      id: 'TM-240',
      title: 'Elevated creek level',
      category: 'Rising water level',
      place: 'Los Baños',
      source: 'Water Sensor',
      created: seedTime,
      status: 'In response',
      severity: 'High',
      assigned: 'Laguna Rescue Unit',
      logs: [{ text: 'Field team responding', at: seedTime }],
      advisory: 'Avoid low-lying creek crossings in the Los Baños demo area.',
    },
    {
      id: 'TM-241',
      title: 'Debris on access road',
      category: 'Road obstruction',
      place: 'Calamba',
      source: 'Field report',
      created: seedTime,
      status: 'Assigned',
      severity: 'Moderate',
      assigned: 'Calamba Field Team',
      logs: [{ text: 'Field team assigned', at: seedTime }],
    },
    {
      id: 'TM-242',
      title: 'Standing water cleared',
      category: 'Flooding',
      place: 'Bay',
      source: 'Citizen report',
      created: seedTime,
      status: 'Resolved',
      severity: 'Low',
      report: 'Road access restored after inspection.',
      logs: [{ text: 'Field inspection completed', at: seedTime }],
    },
  ],
  missions: [],
  activity: [
    { text: 'Bay Road Camera flagged potential flooding', at: seedTime },
    { text: 'Laguna Rescue Unit acknowledged TM-240', at: seedTime },
    { text: 'Los Baños water-level advisory published', at: seedTime },
  ],
};
export const assets: Asset[] = [
  {
    id: 'C-01',
    name: 'Bay Road Camera',
    layer: 'CCTV',
    place: 'Bay',
    status: 'Online',
    x: 66,
    y: 60,
  },
  {
    id: 'C-02',
    name: 'Los Baños Road Camera',
    layer: 'CCTV',
    place: 'Los Baños',
    status: 'Online',
    x: 48,
    y: 65,
  },
  {
    id: 'C-03',
    name: 'Calamba Junction Camera',
    layer: 'CCTV',
    place: 'Calamba',
    status: 'Degraded',
    x: 24,
    y: 44,
  },
  {
    id: 'C-04',
    name: 'Bay Waterfront Camera',
    layer: 'CCTV',
    place: 'Bay',
    status: 'Offline',
    x: 74,
    y: 74,
  },
  {
    id: 'A-01',
    name: 'Aero Scout 01',
    layer: 'Aircraft',
    place: 'Bay',
    status: 'Ready',
    x: 62,
    y: 79,
  },
  {
    id: 'A-02',
    name: 'Aero Survey 02',
    layer: 'Aircraft',
    place: 'Los Baños',
    status: 'Ready',
    x: 42,
    y: 79,
  },
  {
    id: 'A-03',
    name: 'Aero Traverse 03',
    layer: 'Aircraft',
    place: 'Calamba',
    status: 'Standby',
    x: 17,
    y: 56,
  },
  {
    id: 'S-01',
    name: 'Bay Rain Gauge',
    layer: 'Sensors',
    place: 'Bay',
    status: 'Online',
    x: 80,
    y: 62,
  },
  {
    id: 'S-02',
    name: 'Los Baños Water Sensor',
    layer: 'Sensors',
    place: 'Los Baños',
    status: 'Online',
    x: 55,
    y: 54,
  },
  {
    id: 'S-03',
    name: 'Calamba Weather Station',
    layer: 'Sensors',
    place: 'Calamba',
    status: 'Degraded',
    x: 30,
    y: 56,
  },
  {
    id: 'S-04',
    name: 'Bay Outer Shore Node',
    layer: 'Sensors',
    place: 'Bay',
    status: 'Offline',
    x: 88,
    y: 46,
  },
  {
    id: 'R-01',
    name: teams[0],
    layer: 'Teams',
    place: 'Bay',
    status: 'Available',
    x: 70,
    y: 88,
  },
  {
    id: 'R-02',
    name: teams[1],
    layer: 'Teams',
    place: 'Los Baños',
    status: 'Deployed',
    x: 42,
    y: 88,
  },
  {
    id: 'R-03',
    name: teams[2],
    layer: 'Teams',
    place: 'Calamba',
    status: 'Assigned',
    x: 15,
    y: 70,
  },
  {
    id: 'F-01',
    name: 'Bay Demo Assembly Point',
    layer: 'Evacuation',
    place: 'Bay',
    status: 'Illustrative',
    x: 88,
    y: 79,
  },
];
export const visible = (place: Place, scope: Scope) =>
  !scope.includes(' • ') || scope.endsWith(' • ' + place);
export const time = (value: string) =>
  new Intl.DateTimeFormat('en-PH', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Manila',
  }).format(new Date(value));
