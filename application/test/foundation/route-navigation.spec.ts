import { expect, test } from '@playwright/test';

import { ROUTES, readLocale, translate } from './support';

const locale = readLocale();

// BT-0001-10 / AC-0001-07
test('activating each navigation item renders its own heading without a document reload', async ({ page }) => {
  await page.goto('/');
  // A reload would reset this marker, so its survival proves client-side routing.
  await page.evaluate(() => {
    (window as unknown as { __documentGeneration?: number }).__documentGeneration = 1;
  });

  for (const route of ROUTES) {
    const link = page.getByRole('navigation').getByRole('link', { name: route.label, exact: true });
    await link.click();

    await expect(page).toHaveURL(new RegExp(`${route.path.replace(/\//g, '\\/')}$`));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(route.label);
    await expect(link).toHaveAttribute('aria-current', 'page');
    expect(
      await page.evaluate(() => (window as unknown as { __documentGeneration?: number }).__documentGeneration),
    ).toBe(1);
  }
});

// BT-0001-13 / EDGE-0001-05
test('each route placeholder renders its documented empty state and no fabricated content', async ({ page }) => {
  for (const route of ROUTES) {
    await page.goto(route.path);

    const main = page.getByRole('main');
    await expect(main).toContainText(translate(locale, 'layout.emptyState'));
    // Any list the placeholder renders must be empty; a populated one would be fabricated.
    expect(await main.getByRole('listitem').count()).toBe(0);
  }
});
