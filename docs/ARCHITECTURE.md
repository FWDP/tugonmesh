# Architecture

Next.js App Router renders the static routes. Interactive command-center modules, dialogs, and the citizen experience use React client components. Tailwind loads the design styling, Lucide supplies icons, and Recharts draws the operational summaries.

`lib/fixtures.ts` defines synthetic operational data. `lib/simulation.ts` exposes the simulation provider contract and a deterministic action reducer. Commands create records and update the incident, mission, and activity histories. Timestamp generation and browser persistence live in `components/state.tsx`. The shared React store uses versioned localStorage and syncs updates across tabs on the same origin. Separate browsers and deployments have independent state.

The guided workflow calls the same reducer as verification, air operations, and incident management. On reopen, guide progress is derived from recorded workflow outcomes. Demo reset reseeds all records. Municipal scopes see their own records and selected summaries shared to them. Cross-scope summaries show incident ID, location, and severity. These views model workflow, with all fixtures stored in the browser.

The GIS module defaults to the in-repository SVG schematic. MapLibre is loaded on demand and renders local illustrative GeoJSON with no external tiles or style service. The dev and build scripts copy the installed MapLibre worker and license into the generated public assets so the worker resolves on the same origin. WebGL or package initialization failure keeps the schematic available. The landing visual and synthetic camera illustrations are local assets.

Future provider integrations would require separately validated event ingestion, real authentication and authorization, server-side audit logging and persistence, municipal data-sharing agreements, and policy-compliant operational procedures.

## Environmental observations and adapter boundaries

`lib/environment.ts` provides deterministic station histories. Each sample has an observation timestamp and normalized metric values. The browser displays local time in PHT. Demonstration limits are browser-local per station and metric. Reset restores the defaults, and snapshots without saved limits load the fixture defaults. The simulation evaluates a station's latest seeded sample against the saved limit. A qualifying action captures the observation time, value, and threshold in an alert that enters the existing human verification queue. Queue time is stored separately. A repeated check of the same pending observation and limit does not create a duplicate alert.

`lib/providers.ts` defines future adapter contracts. These interfaces are extension points and currently run no external integrations.

| Future source | Proposed approach |
| --- | --- |
| ESP32 devices, MQTT sensors, HTTP gateways, and water-level monitors | A server-side ingestion service would authenticate each source, normalize units and time, retain source identifiers, account for missing readings, and expose observation windows and connectivity. ESP32 is a device platform and could use MQTT or an HTTP gateway as transport. |
| RTSP and ONVIF cameras | A server-side adapter would discover authorized devices and provide short-lived stream references for approved sessions. Device credentials and raw connection strings would stay server-side. |
| Edge compute | A gateway would upload timestamped observations with stable IDs and authorized evidence references. Verification remains a human decision in the incident workflow. |
| Authorized weather providers | Normalize permitted station or regional observations and preserve provenance, timestamps, and licensing. Potential PAGASA use depends on obtaining authorized access and meeting applicable terms. |

A production implementation would need device identity, provisioning, calibration, validation, monitoring, replay protection, and equipment-specific deployment review. Start with observation ingestion and review. Treat any future predictive model as a separate effort requiring local hydrological calibration and scientific validation.

### Distributed station network

The Laguna Lake station directory uses fictional schematic locations and fixed station profiles. Each node owns a sensor inventory and reports illustrative uplink, battery, power, maintenance, and last-transmission metadata. An atmospheric probe demonstrates a single device reporting multiple metrics. Offline history remains inspectable. The reducer refuses to queue alerts from a disconnected node or sensor.

New threshold overrides are keyed by station and metric. Earlier browser snapshots retain their previous global threshold values as fallbacks. A fresh browser or reset uses the fixture defaults. New alert evidence records station and sensor IDs, and older alerts remain discoverable by their stored source and location. Alert history links to the existing verification view.

The station ingest contract describes source discovery and reads scoped to station, sensor, and time window. Future ESP32 nodes could send observations through MQTT, a LoRaWAN network server, or a cellular gateway. A server-side adapter would normalize their observations and station health into the same shape. Authorized weather data remains an independent input. This release ships fixture data only and makes no hardware or weather service connections.
