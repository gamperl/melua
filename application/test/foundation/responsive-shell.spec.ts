import { expect, test } from '@playwright/test';

import { ROUTES } from './support';

/** The mobile floor and the desktop reference from the client baseline. */
const VIEWPORTS = [
  { name: 'mobile floor', width: 360, height: 640 },
  { name: 'desktop reference', width: 1280, height: 800 },
] as const;

for (const viewport of VIEWPORTS) {
  // BT-0001-08 / AC-0001-05
  test(`renders every route placeholder without horizontal page overflow at the ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });

    for (const route of ROUTES) {
      await page.goto(route.path);
      await expect(page.getByRole('main')).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${route.path} overflows horizontally at ${viewport.width}px`).toBeLessThanOrEqual(0);
    }
  });
}
