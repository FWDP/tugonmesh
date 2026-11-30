import { chromium, expect, test } from '@playwright/test';

test('guided flood workflow resumes and shares results across modules, reloads, and reset', async ({
  page,
}) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', {
      name: 'Building the intelligence layer for resilient communities.',
    }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Explore Guided Scenario' }).click();
  const guide = page.getByRole('dialog', {
    name: 'Experience a coordinated flood response',
  });
  await expect(guide).toBeVisible();
  const progress = guide.getByRole('progressbar');
  const action = async (name: string, index: number) => {
    await guide.getByRole('button', { name, exact: true }).click();
    await expect(progress).toHaveAttribute('value', String(index));
    await guide.getByRole('button', { name: 'Next', exact: true }).click();
  };
  await action('Review flood alert', 1);
  await action('Verify flood alert', 2);
  await page.reload();
  await expect(guide.getByText('Step 3 of 10')).toBeVisible();
  await action('Create flood incident', 3);
  await guide.getByRole('button', { name: 'Skip', exact: true }).click();
  await page.getByRole('link', { name: 'Aerial Intelligence' }).click();
  await page.getByRole('button', { name: 'Guided demo', exact: true }).click();
  await expect(guide.getByText('Step 4 of 10')).toBeVisible();
  await action('Request aerial assessment', 4);
  await action('Approve simulated assessment', 5);
  await action('Generate aerial observation', 6);
  await expect(
    guide.getByText('Illustrative aerial observation', { exact: true }),
  ).toBeVisible();
  await action('Assign Bay Response Team', 7);
  await action('Escalate to provincial command', 8);
  await action('Publish flood advisory', 9);
  await action('Resolve flood incident', 10);
  await expect(
    guide.getByRole('heading', { name: 'Flood response complete' }),
  ).toBeVisible();
  await expect(
    guide.getByText('Incident resolved after field confirmation'),
  ).toBeVisible();
  await guide.getByRole('button', { name: 'Open incident record' }).click();
  await expect(
    page.getByRole('dialog').getByRole('heading', { name: 'Audit timeline' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await page.getByRole('link', { name: 'Aerial Intelligence' }).click();
  await expect(
    page.getByText('Observation ready', { exact: true }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Analytics & Reports' }).click();
  await expect(
    page.getByRole('heading', { name: 'Cross-LGU information shares' }),
  ).toBeVisible();
  await expect(page.getByText('TM-E101 · Bay · High')).toBeVisible();
  await page.getByRole('button', { name: 'Notifications' }).click();
  await expect(
    page
      .getByRole('dialog')
      .getByText(/TM-E101 · Verified flood advisory published/),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await page.getByRole('link', { name: 'Citizen Portal' }).click();
  await expect(
    page.getByText(/Avoid the illustrative Bay waterfront road/),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText(/Avoid the illustrative Bay waterfront road/),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Command center' }).click();
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await page.getByRole('button', { name: 'Confirm reset' }).click();
  await expect(page.getByText('3 pending', { exact: true })).toBeVisible();
  await page.goto('/citizen');
  await expect(
    page.getByText(/Avoid the illustrative Bay waterfront road/),
  ).toHaveCount(0);
});

test('operational modules share citizen and sensor records and support filters and export', async ({
  page,
}) => {
  await page.goto('/citizen');
  await page.getByLabel('Hazard category').selectOption('Road obstruction');
  await page.getByLabel('Illustrative location').selectOption('Calamba');
  await page
    .getByLabel('Observation (optional)')
    .fill('Synthetic field example');
  await page.getByLabel('Include simulated photo').check();
  await page.getByRole('button', { name: 'Submit demo report' }).click();
  const reference = await page.getByLabel('Report reference').inputValue();
  await expect(
    page.getByText(reference + ' · Awaiting verification'),
  ).toBeVisible();
  await page.goto('/demo?view=incidents');
  await page.getByLabel('LGU scope').selectOption('Municipal • Bay');
  await expect(page.getByText(reference, { exact: false })).toHaveCount(0);
  await page.getByLabel('LGU scope').selectOption('Provincial command');
  await page
    .getByRole('button', { name: 'Road obstruction citizen report' })
    .click();
  await expect(page.getByText('Simulated photo attached')).toBeVisible();
  await page.getByRole('button', { name: 'Verify incident' }).click();
  await page.getByLabel('Assign responder').selectOption('Calamba Field Team');
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await page.getByRole('button', { name: 'Kanban' }).click();
  await expect(
    page.getByRole('button', { name: /Road obstruction citizen report/ }),
  ).toBeVisible();
  const file = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  expect((await file).suggestedFilename()).toBe(
    'tugonmesh-simulated-incidents.csv',
  );
  await page.getByRole('link', { name: 'Responders' }).click();
  await page
    .getByRole('button', { name: 'Road obstruction citizen report' })
    .click();
  await page
    .getByRole('button', { name: 'Acknowledge and start response' })
    .click();
  await page.getByRole('button', { name: 'Attach simulated evidence' }).click();
  await page
    .getByLabel('Resolution report')
    .fill('Illustrative road reopened.');
  await page.getByRole('button', { name: 'Resolve incident' }).click();
  await expect(
    page.getByText('Illustrative road reopened.', { exact: true }),
  ).toBeVisible();
  await page.goto('/citizen');
  await page.getByLabel('Report reference').fill(reference);
  await page.getByRole('button', { name: 'Check status' }).click();
  await expect(page.getByText(reference + ' · Resolved')).toBeVisible();
  await page.goto('/demo?view=weather');
  await page.getByRole('button', { name: 'Simulate threshold event' }).click();
  await page.getByRole('button', { name: 'View queued alert' }).click();
  await expect(
    page.getByRole('button', { name: /Water level threshold exceeded/ }),
  ).toBeVisible();
});

test('navigation and the schematic remain functional without external resources or WebGL', async ({
  page,
}) => {
  await page.route('**/*', (route) =>
    route.request().url().startsWith('http://localhost:3100')
      ? route.continue()
      : route.abort(),
  );
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      kind: string,
      ...options: unknown[]
    ) {
      return kind.includes('webgl')
        ? null
        : Reflect.apply(getContext, this, [kind, ...options]);
    } as typeof getContext;
  });
  await page.goto('/');
  await page.getByRole('link', { name: 'Launch Interactive Demo' }).click();
  await page.getByRole('link', { name: 'Live Operations' }).click();
  await expect(
    page.getByRole('heading', { name: 'Laguna operations map' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Open MapLibre' }).click();
  await expect(
    page.getByText('MapLibre unavailable · local schematic'),
  ).toBeVisible({ timeout: 10000 });
  await page.getByRole('button', { name: 'Bay Road Camera' }).click();
  await expect(page.getByText('Bay · CCTV')).toBeVisible();
  await page.getByRole('button', { name: 'CCTV', exact: true }).click();
  await expect(
    page.getByRole('button', { name: 'Bay Road Camera' }),
  ).toHaveCount(0);
  await page.getByLabel('Device type').selectOption('Aircraft');
  await expect(
    page.getByRole('button', { name: 'Aero Scout 01' }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Laguna operations map' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Search workspace' }).click();
  await page.getByLabel('Module, incident, or alert').fill('flooding');
  await page.getByRole('button', { name: /Potential road flooding/ }).click();
  await expect(
    page.getByRole('dialog', { name: 'Potential road flooding' }),
  ).toBeVisible();
});

for (const [name, width, height] of [
  ['command-center display', 1920, 1080],
  ['desktop', 1440, 900],
  ['laptop', 1280, 800],
  ['landscape tablet', 1024, 768],
  ['portrait tablet', 820, 1024],
  ['mobile', 390, 844],
] as const) {
  test(name + ' layouts fit and navigation works', async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const path of [
      '/',
      '/demo',
      '/demo?view=incidents',
      '/demo?view=live',
      '/demo?view=cctv',
      '/demo?view=responders',
      '/demo?view=aero',
      '/demo?view=weather',
      '/citizen',
      '/about',
    ]) {
      await page.goto(path);
      await expect(page.locator('h1,h2').first()).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path,
      ).toBeLessThanOrEqual(width);
    }
    await page.goto('/demo');
    if (width < 980)
      await page.getByRole('button', { name: 'Open navigation' }).click();
    else await page.getByRole('button', { name: 'Collapse sidebar' }).click();
    await page
      .getByRole('navigation', { name: 'Demo modules' })
      .getByRole('link', { name: 'Environmental Intelligence' })
      .click();
    await expect(
      page.getByRole('heading', {
        name: 'Environmental Intelligence',
        exact: true,
      }),
    ).toBeVisible();
  });
}

test('external LGU receives only the selected summary fields', async ({
  page,
}) => {
  await page.goto('/demo?view=incidents');
  await page.getByRole('button', { name: 'Elevated creek level' }).click();
  await page.getByLabel('Escalate & share').selectOption('Municipal • Bay');
  await page.getByRole('button', { name: 'Share incident summary' }).click();
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await page.getByLabel('LGU scope').selectOption('Municipal • Bay');
  await expect(
    page.getByRole('button', { name: 'Elevated creek level' }),
  ).toHaveCount(0);
  await page.getByRole('link', { name: 'LGU Network' }).click();
  await expect(page.getByText('TM-240 · Los Baños')).toBeVisible();
  await expect(
    page.getByText('High severity · Shared with Municipal • Bay'),
  ).toBeVisible();
  await expect(page.getByText('Elevated creek level')).toHaveCount(0);
});

test('MapLibre renders the local geometry when WebGL is available', async ({
  baseURL,
}) => {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
  const browser = await chromium.launch({
    executablePath,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage();
    await page.goto(baseURL + '/demo?view=live');
    await page.getByRole('button', { name: 'Open MapLibre' }).click();
    await expect(
      page.getByText('MapLibre · local demonstration geometry', {
        exact: true,
      }),
    ).toBeVisible({ timeout: 10000 });
    await expect(
      page.getByRole('button', { name: 'Bay Road Camera' }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Use schematic' }).click();
    await expect(
      page.getByText('Local schematic · illustrative locations', {
        exact: true,
      }),
    ).toBeVisible();
  } finally {
    await browser.close();
  }
});

test('environmental observations use saved thresholds and preserve evidence through verification', async ({
  page,
}) => {
  await page.goto('/demo?view=weather');
  await expect(
    page.getByRole('heading', {
      name: 'How observations inform flood assessment',
    }),
  ).toBeVisible();
  await expect(
    page.getByText(/no scientifically validated flood prediction/),
  ).toBeVisible();
  await page.getByLabel('LGU scope').selectOption('Municipal • Calamba');
  await expect(page.getByLabel('Station', { exact: true })).toHaveValue('S-03');
  await expect(page.getByText('Degraded', { exact: true })).toBeVisible();
  await expect(
    page.getByLabel('Station', { exact: true }).locator('option'),
  ).toHaveCount(1);
  await page.getByLabel('Observation metric').selectOption('pressure');
  await expect(
    page.getByRole('heading', { name: 'Atmospheric pressure · hPa' }),
  ).toBeVisible();
  const simulate = page.getByRole('button', {
    name: 'Simulate threshold event',
  });
  await expect(simulate).toBeDisabled();
  await page.getByLabel('Atmospheric pressure threshold (hPa)').fill('1011');
  await page.getByRole('button', { name: 'Save threshold' }).click();
  await expect(simulate).toBeEnabled();

  await page.reload();
  await page.getByLabel('LGU scope').selectOption('Municipal • Calamba');
  await page.getByLabel('Observation metric').selectOption('pressure');
  await expect(
    page.getByLabel('Atmospheric pressure threshold (hPa)'),
  ).toHaveValue('1011');
  await simulate.click();
  await expect(simulate).toBeDisabled();
  await page.getByRole('button', { name: 'View queued alert' }).click();
  await expect(page.getByLabel('LGU scope')).toHaveValue('Municipal • Calamba');
  await page
    .getByRole('button', { name: /Atmospheric pressure below threshold/ })
    .click();
  const alert = page.getByRole('dialog', {
    name: 'Atmospheric pressure below threshold',
  });
  await expect(alert.getByText('Simulated threshold assessment')).toBeVisible();
  await expect(alert.getByText('Demo limit · 1011 hPa')).toBeVisible();
  await expect(
    alert.getByText('Atmospheric pressure · 1009 hPa'),
  ).toBeVisible();
  await alert.getByRole('button', { name: 'Verify alert' }).click();
  await alert.getByRole('button', { name: 'Create incident' }).click();
  await expect(
    page.getByRole('dialog').getByText('Verified', { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('dialog')
      .getByText(/Atmospheric pressure 1009 hPa, demo limit 1011 hPa/),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await page.getByRole('button', { name: 'Confirm reset' }).click();
  await page.getByRole('link', { name: 'Environmental Intelligence' }).click();
  await page.getByLabel('Observation metric').selectOption('pressure');
  await expect(
    page.getByLabel('Atmospheric pressure threshold (hPa)'),
  ).toHaveValue('1005');
});

test('operator moves from a searched map record into the incident drawer', async ({
  page,
}) => {
  await page.goto('/demo?view=live');
  await page.getByLabel('Find on map').fill('elevated creek');
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await page.getByRole('button', { name: 'Fit map to area' }).click();
  await page
    .getByRole('button', { name: 'Elevated creek level', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Open incident', exact: true })
    .click();
  await expect(
    page.getByRole('dialog', { name: 'Elevated creek level' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await expect(
    page.getByRole('heading', { name: 'Laguna operations map' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Incidents', exact: true }).click();
  await page.getByLabel('Search incidents').fill('Calamba');
  await page.getByLabel('Status', { exact: true }).selectOption('Assigned');
  await expect(
    page.getByRole('button', { name: 'Debris on access road' }),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Elevated creek level' }),
  ).toHaveCount(0);
});

test('distributed stations isolate thresholds and retain environmental alert history', async ({
  page,
}) => {
  await page.goto('/demo?view=weather');
  await expect(
    page.getByRole('heading', { name: 'Monitoring station directory' }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Bay Outer Shore Node', exact: true })
    .click();
  await expect(
    page.getByRole('heading', { name: 'Bay Outer Shore Node inspection' }),
  ).toBeVisible();
  await expect(page.getByText('Battery · 8% · Unavailable')).toBeVisible();
  await expect(page.getByText(/0 of 5 sensors connected/)).toBeVisible();
  const simulate = page.getByRole('button', {
    name: 'Simulate threshold event',
  });
  await expect(simulate).toBeDisabled();

  const station = page.getByLabel('Station', { exact: true });
  await station.selectOption('S-01');
  const waterLimit = page.getByLabel('Water level threshold (m)');
  await waterLimit.fill('1.8');
  await page.getByRole('button', { name: 'Save threshold' }).click();
  await station.selectOption('S-02');
  await expect(waterLimit).toHaveValue('1.5');
  await station.selectOption('S-01');
  await expect(waterLimit).toHaveValue('1.8');
  await simulate.click();
  const alert = page.getByRole('button', {
    name: /Water level threshold exceeded.*Bay Rain Gauge/,
  });
  await alert.click();
  const review = page.getByRole('dialog', {
    name: 'Water level threshold exceeded',
  });
  await expect(review.getByText('Demo limit · 1.8 m')).toBeVisible();
  await review.getByRole('button', { name: 'Dismiss false alert' }).click();
  await page.getByRole('button', { name: 'Close dialog' }).click();
  await page.getByRole('link', { name: 'Environmental Intelligence' }).click();
  await expect(
    page.getByRole('button', {
      name: /Water level threshold exceeded.*Dismissed/,
    }),
  ).toBeVisible();
});
