import type {
  EnvironmentalReading,
  MonitoringStation,
  StationSensor,
} from './environment';
import type { Category, Place } from './fixtures';

type DeviceStatus = 'online' | 'degraded' | 'offline' | 'unknown';
type SourceKind =
  | 'esp32'
  | 'mqtt'
  | 'lorawan'
  | 'cellular'
  | 'http-gateway'
  | 'water-level'
  | 'rtsp'
  | 'onvif'
  | 'edge'
  | 'weather';

export interface ProviderSource {
  id: string;
  kind: SourceKind;
  place: Place;
  status: DeviceStatus;
}

export interface ObservationWindow {
  from: string;
  to: string;
}

// External adapters may perform I/O. The demo uses a synchronous fixture implementation.
export interface EnvironmentalProvider {
  stations(): MonitoringStation[];
  history(stationId: string): EnvironmentalReading[];
}

type SourceReading = Omit<EnvironmentalReading, 'values'> & {
  values: Partial<EnvironmentalReading['values']>;
};

export interface EnvironmentalIngestProvider {
  discover(signal?: AbortSignal): Promise<ProviderSource[]>;
  read(
    sourceId: string,
    window: ObservationWindow,
    signal?: AbortSignal,
  ): Promise<SourceReading[]>;
}

export interface StationIngestProvider extends EnvironmentalIngestProvider {
  discoverStations(signal?: AbortSignal): Promise<MonitoringStation[]>;
  readSensor(
    stationId: string,
    sensorId: StationSensor['id'],
    window: ObservationWindow,
    signal?: AbortSignal,
  ): Promise<SourceReading[]>;
}

export interface AuthorizedWeatherProvider {
  read(
    place: Place,
    window: ObservationWindow,
    signal?: AbortSignal,
  ): Promise<SourceReading[]>;
}

export interface CameraProvider {
  discover(signal?: AbortSignal): Promise<ProviderSource[]>;
  // Returns an opaque reference to a server-authorized stream session.
  openSession(
    sourceId: string,
    signal?: AbortSignal,
  ): Promise<{ reference: string; expiresAt: string }>;
}

export interface EdgeEventProvider {
  read(
    sourceId: string,
    window: ObservationWindow,
    signal?: AbortSignal,
  ): Promise<
    {
      id: string;
      observedAt: string;
      category: Category;
      evidenceReference?: string;
    }[]
  >;
}
