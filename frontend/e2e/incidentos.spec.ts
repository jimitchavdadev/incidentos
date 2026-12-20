import { test, expect } from '@playwright/test';

test.describe('IncidentOS War Room E2E', () => {
  test('logs in, views war room, navigates to incident detail, and checks public status', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'IncidentOS' })).toBeVisible();

    await page.getByRole('button', { name: 'Enter War Room' }).click();
    await expect(page.getByRole('heading', { name: 'Operations War Room' })).toBeVisible();
    await expect(page.getByText('INC-102')).toBeVisible();

    await page.getByText('INC-102').first().click();
    await expect(page.getByRole('heading', { name: /Elevated 502 error rate/i })).toBeVisible();
    await expect(page.getByText('Live Timeline')).toBeVisible();

    await page.goto('/status');
    await expect(page.getByRole('heading', { name: 'IncidentOS System Status' })).toBeVisible();
    await expect(page.getByText('Payments Gateway').first()).toBeVisible();
  });
});
