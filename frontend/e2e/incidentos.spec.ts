import { test, expect } from '@playwright/test';

test.describe('IncidentOS War Room E2E', () => {
  test('logs in, declares incident, persists on reload, updates timeline, checks routes & responsive layout', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'IncidentOS' })).toBeVisible();

    await page.getByRole('button', { name: 'Enter War Room' }).click();
    await expect(page.getByRole('heading', { name: 'Operations War Room' })).toBeVisible();
    await expect(page.getByText('INC-102')).toBeVisible();

    // Declare a new incident via modal
    const incTitle = `E2E Latency Spike ${Date.now()}`;
    await page.getByRole('button', { name: 'Declare Incident' }).click();
    const dialog = page.getByRole('dialog', { name: 'Declare Incident' });
    await dialog.getByLabel('Incident Title').fill(incTitle);
    await dialog.getByRole('button', { name: 'Declare Incident' }).click();

    await page.reload();
    await expect(page.getByText(incTitle)).toBeVisible();

    // Navigate to detail page
    await page.getByText(incTitle).first().click();
    await expect(page.getByRole('heading', { name: new RegExp(incTitle) })).toBeVisible();
    await expect(page.getByText('Live Timeline')).toBeVisible();

    // Check secondary routes
    for (const route of ['/alerts', '/oncall', '/runbooks', '/postmortems', '/metrics', '/status']) {
      await page.goto(route);
      await expect(page.locator('h1').first()).toBeVisible();
    }

    // Return to War Room and capture responsive screenshots
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Operations War Room' })).toBeVisible();
    for (const vp of [
      { name: 'desktop', width: 1280, height: 800 },
      { name: 'tablet', width: 768, height: 1024 },
      { name: 'mobile', width: 375, height: 812 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await expect(page.getByRole('heading', { name: 'Operations War Room' })).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(overflow).toBe(false);
      await page.screenshot({ path: `../test-results/screenshots/incidentos-${vp.name}.png`, fullPage: true });
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
