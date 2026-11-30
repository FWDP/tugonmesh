# Architecture

Next.js App Router renders the static routes. Interactive command-center modules, dialogs, and the citizen experience use React client components. Tailwind loads the design styling, Lucide supplies icons, and Recharts draws the operational summaries.

`lib/fixtures.ts` defines synthetic operational data. `lib/simulation.ts` exposes the simulation provider contract and a deterministic action reducer. Commands create records and update the incident, mission, and activity histories. Timestamp generation and browser persistence live in `components/state.tsx`. The shared React store uses versioned localStorage and syncs updates across tabs on the same origin. Separate browsers and deployments have independent state.

The guided workflow calls the same reducer as verification, air operations, and incident management. On reopen, guide progress is derived from recorded workflow outcomes. Demo reset reseeds all records. Municipal scopes see their own records and selected summaries shared to them. Cross-scope summaries show incident ID, location, and severity. These views model workflow, with all fixtures stored in the browser.

The GIS module defaults to the in-repository SVG schematic. MapLibre is loaded on demand and renders local illustrative GeoJSON with no external tiles or style service. The dev and build scripts copy the installed MapLibre worker and license into the generated public assets so the worker resolves on the same origin. WebGL or package initialization failure keeps the schematic available. The landing visual and synthetic camera illustrations are local assets.

Future provider integrations would require separately validated event ingestion, real authentication and authorization, server-side audit logging and persistence, municipal data-sharing agreements, and policy-compliant operational procedures.
