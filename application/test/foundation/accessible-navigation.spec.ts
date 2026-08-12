import { expect, test } from '@playwright/test';

import { ROUTES, readLocale, translate } from './support';

const locale = readLocale();

// BT-0001-09 / AC-0001-06
test('exposes banner, navigation, and main landmarks', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByRole('navigation', { name: translate(locale, 'layout.primaryNavigation') })).toBeVisible();
  await expect(page.getByRole('main')).toBeVisible();
});

// BT-0001-09 / AC-0001-06
test('reaches the skip link and every navigation target by keyboard alone', async ({ page }) => {
  await page.goto('/');

  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: translate(locale, 'layout.skipToContent') });
  await expect(skipLink).toBeFocused();

  for (const route of ROUTES) {
    await page.keyboard.press('Tab');
    await expect(page.getByRole('navigation').getByRole('link', { name: route.label, exact: true })).toBeFocused();
  }
});

// BT-0001-09 / AC-0001-06
test('activates a keyboard-focused navigation target with Enter', async ({ page }) => {
  await page.goto('/');

  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(ROUTES[0].label);
});

// BT-0001-09 / AC-0001-06
test('moves focus into main content when the skip link is activated', async ({ page }) => {
  await page.goto('/');

  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');

  await expect(page.getByRole('main')).toBeFocused();
});
