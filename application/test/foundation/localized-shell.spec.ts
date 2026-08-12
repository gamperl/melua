import { expect, test } from '@playwright/test';

import { ROUTES, readLocale, translate } from './support';

const locale = readLocale();

/** Rejected working names; the shell must never display one. */
const FORBIDDEN_NAMES = ['Mila', 'Numa'];

// BT-0001-11 / AC-0001-08
test('displays the product name from the locale resource in the shell and the document title', async ({ page }) => {
  await page.goto('/');

  const productName = translate(locale, 'app.name');
  await expect(page.getByRole('banner')).toContainText(productName);
  await expect(page).toHaveTitle(new RegExp(productName));
});

// BT-0001-11 / AC-0001-08
test('takes every navigation label and route heading from the locale resource', async ({ page }) => {
  await page.goto('/');

  for (const route of ROUTES) {
    expect(translate(locale, `routes.${route.key}.label`)).toBe(route.label);
    await expect(page.getByRole('navigation').getByRole('link', { name: route.label, exact: true })).toBeVisible();
  }

  for (const route of ROUTES) {
    await page.goto(route.path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(route.label);
  }
});

// BT-0001-11 / AC-0001-08
test('renders no rejected working name anywhere in the shell', async ({ page }) => {
  await page.goto('/');

  const text = await page.locator('body').innerText();
  for (const name of FORBIDDEN_NAMES) {
    expect(text).not.toContain(name);
  }
});
