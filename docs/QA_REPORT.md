# QA report

Validated on Node.js 24 with the committed npm lockfile and Chromium against a Next.js production server.

| Check | Result |
| --- | --- |
| Clean `npm ci` | Passed |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run build` | Passed. Next.js prerendered the landing page, command center, Citizen Portal, and About page. |
| `npm test` | 14 Chromium scenarios passed across the suite and targeted rerun |
| Robots metadata | Observed `noindex, nofollow` in the production response. |
| Vercel compatibility | Production build completed with no application environment variables. Hosted deployment was outside this validation. |

The browser suite verified the guided flood response through audit completion, persistence after navigation and refresh, restoration of seeded data after reset, citizen submission and tracking, responder updates, CSV export, environmental station scoping, threshold persistence and reset, alert evidence and incident conversion, and summary-only cross-LGU visibility. It also checked the local MapLibre worker and markers, schematic fallback with WebGL and external requests disabled, and layout fit at 1920 × 1080, 1440 × 900, 1280 × 800, 1024 × 768, 820 × 1024, and 390 × 844.

The initial mobile run exposed a wide incident table. The mobile layout now reflows the rows. MapLibre worker tests also exposed a bundler-dependent URL. The build now serves its worker as a same-origin static asset. Both fixes are covered by the browser suite.

To use a system browser in this cloud image, run `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium npm test` after the production build.

The operations redesign adds a browser check that searches the schematic, operates zoom and fit controls, opens an incident in-place, and then filters the incident workspace by query and status. Before-and-after screenshots were visually reviewed for nine public and operational views. See the [design system](DESIGN_SYSTEM.md).

Distributed network coverage checks map-based inspection, offline station telemetry, station-specific threshold isolation, and retained alert history after dismissal. The verification scenario also confirms a threshold alert can become an incident with its original evidence.
