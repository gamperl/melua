import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import { DIST_ROOT, readLocale, translate } from './support';

const locale = readLocale();

interface WebAppManifest {
  name?: string;
  short_name?: string;
  start_url?: string;
  display?: string;
  icons?: { src: string; sizes: string }[];
}

// BT-0001-07 / AC-0001-04
test('the production build emits a web app manifest naming the localized product', () => {
  const manifestPath = path.join(DIST_ROOT, 'manifest.webmanifest');
  expect(existsSync(manifestPath), 'dist/manifest.webmanifest is missing').toBe(true);

  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as WebAppManifest;
  expect(manifest.name).toBe(translate(locale, 'app.name'));
  expect(manifest.start_url).toBe('/');
  expect(manifest.display).toBe('standalone');

  const sizes = (manifest.icons ?? []).map((icon) => icon.sizes);
  expect(sizes).toContain('192x192');
  expect(sizes).toContain('512x512');
  for (const icon of manifest.icons ?? []) {
    expect(existsSync(path.join(DIST_ROOT, icon.src.replace(/^\//, ''))), `${icon.src} is missing`).toBe(true);
  }
});

// BT-0001-07 / AC-0001-04
test('the generated service worker precaches the build content-hashed asset filenames', () => {
  const serviceWorkerPath = path.join(DIST_ROOT, 'sw.js');
  expect(existsSync(serviceWorkerPath), 'dist/sw.js is missing').toBe(true);
  const serviceWorker = readFileSync(serviceWorkerPath, 'utf8');

  const hashedAssets = readdirSync(path.join(DIST_ROOT, 'assets')).filter((entry) =>
    /-[A-Za-z0-9_-]{8,}\./.test(entry),
  );
  expect(hashedAssets.length, 'the build emitted no content-hashed assets').toBeGreaterThan(0);

  for (const asset of hashedAssets) {
    expect(serviceWorker, `${asset} is absent from the precache manifest`).toContain(asset);
  }
  expect(serviceWorker).toContain('manifest.webmanifest');
});

// BT-0001-07 / AC-0001-04
test('the shell document links the manifest and registers the service worker', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', /manifest\.webmanifest/);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 15_000 });
});
