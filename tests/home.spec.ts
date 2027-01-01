import { expect, test } from '@playwright/test';

test('homepage fits mobile screens and links to the prototype and contact', async ({
  page,
}) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await expect(
      page.getByRole('link', { name: 'Launch Interactive Demo' }),
    ).toHaveAttribute('href', '/demo');
    await expect(
      page.getByRole('link', { name: 'Explore Guided Scenario' }),
    ).toHaveAttribute('href', '/demo?guide=1');
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('summary').click();
  await page.getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.getByRole('link', { name: 'Email FWDP' })).toHaveAttribute(
    'href',
    /^mailto:/,
  );
});
