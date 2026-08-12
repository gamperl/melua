import { expect, test } from '@playwright/test';

import { readLocale, translate } from './support';

const locale = readLocale();

// BT-0001-12 / EDGE-0001-04
test('renders the application offline state when the shell is reopened without network', async ({ page, context }) => {
  await page.goto('/');
  // The service worker must control the page before the cached shell can answer a reload.
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 15_000 });

  await context.setOffline(true);
  await page.reload();

  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('status')).toContainText(translate(locale, 'layout.offline'));

  await context.setOffline(false);
});

// BT-0001-12 / EDGE-0001-04
test('hides the offline state again once the network returns', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.getByRole('status')).toHaveCount(0);

  await context.setOffline(true);
  await expect(page.getByRole('status')).toContainText(translate(locale, 'layout.offline'));

  await context.setOffline(false);
  await expect(page.getByRole('status')).toHaveCount(0);
});
