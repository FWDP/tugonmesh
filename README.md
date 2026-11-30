# TugonMesh

**Connected intelligence. Coordinated response.**

TugonMesh is an investor-facing prototype for public safety and disaster resilience coordination across existing cameras, drones, sensors, local government units, responders, and citizens. All operational data and actions are simulated. Supported by the [FWDP builder ecosystem](https://www.fwdp.org).

## Run locally

Use Node.js 24 and npm. The application requires zero environment variables.

```sh
npm ci
npm run dev
```

Open the address printed by Next.js. Start on the landing page or open `/demo?guide=1` for the flood scenario.

| Route | Purpose |
| --- | --- |
| `/` | Platform, team, and demo entry |
| `/demo` | Command center and operational modules |
| `/demo?guide=1` | Guided flood response |
| `/demo?view=aero` | Fleet, human approvals, observations, and mission history |
| `/demo?view=weather` | Environmental observations, historical trends, and configurable simulated thresholds |
| `/citizen` | Public advisories, simulated reporting, and status tracking |
| `/about` | Team and exploratory technology references |

## Verify and deploy

```sh
npm run typecheck
npm run lint
npm run build
npx playwright install chromium
npm test
```

Playwright starts the existing production build. Set the optional test harness override `PLAYWRIGHT_CHROMIUM_EXECUTABLE` when using an installed Chromium binary. For deployment, import the repository into Vercel with the Next.js preset and Node.js 24.x. See the [deployment guide](docs/VERCEL_DEPLOYMENT.md).

- [Guided demo and screenshot checklist](docs/DEMO_GUIDE.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Product scope and simulation boundaries](docs/PRODUCT_SCOPE.md)
- [QA report](docs/QA_REPORT.md)
