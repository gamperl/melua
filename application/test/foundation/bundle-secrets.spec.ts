import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import { DIST_ROOT, REPOSITORY_ROOT, readLocale } from './support';

const TEXT_ASSET = /\.(js|css|html|json|webmanifest|txt|map)$/;

/**
 * Key names are unambiguous, values are not: `filesystem` and `melua` occur in library code
 * and in the locale resource. A value is only attributable to configuration when it is long
 * enough and is not a plain word — a URI, a path, or a token rather than `local` or `melua`.
 */
const DISTINCTIVE_VALUE_LENGTH = 6;
const PLAIN_WORD = /^[A-Za-z0-9]+$/;

function isDistinctive(value: string, publishedText: string): boolean {
  return value.length >= DISTINCTIVE_VALUE_LENGTH && !PLAIN_WORD.test(value) && !publishedText.includes(value);
}

interface ConfigurationEntry {
  key: string;
  value: string;
}

function readEnvExample(): ConfigurationEntry[] {
  return readFileSync(path.join(REPOSITORY_ROOT, '.env.example'), 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'))
    .map((line) => {
      const separator = line.indexOf('=');
      return { key: line.slice(0, separator), value: line.slice(separator + 1) };
    });
}

/**
 * Reports every server-only configuration key or distinctive value found in bundle
 * content, including a server-only key that was wrongly given a VITE_ prefix.
 */
function findLeakedConfiguration(content: string, serverOnly: ConfigurationEntry[], publishedText: string): string[] {
  return serverOnly.flatMap(({ key, value }) => {
    const findings: string[] = [];
    if (new RegExp(`\\bVITE_${key}\\b`).test(content)) {
      findings.push(`${key} is exposed with a VITE_ prefix`);
    } else if (new RegExp(`\\b${key}\\b`).test(content)) {
      findings.push(`${key} is exposed`);
    }
    if (isDistinctive(value, publishedText) && content.includes(value)) {
      findings.push(`the value of ${key} is exposed`);
    }
    return findings;
  });
}

function bundleFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const full = path.join(directory, entry);
    if (statSync(full).isDirectory()) return bundleFiles(full);
    return TEXT_ASSET.test(entry) ? [full] : [];
  });
}

const serverOnly = readEnvExample().filter(({ key }) => !key.startsWith('VITE_'));
const publishedText = JSON.stringify(readLocale());

// BT-0001-17 / AC-0001-11
test('the production bundle contains no configuration that is not VITE_-prefixed', () => {
  expect(serverOnly.length, '.env.example declares no server-only key to check').toBeGreaterThan(0);

  const findings = bundleFiles(DIST_ROOT).flatMap((file) => {
    const content = readFileSync(file, 'utf8');
    return findLeakedConfiguration(content, serverOnly, publishedText).map(
      (finding) => `${path.relative(DIST_ROOT, file)}: ${finding}`,
    );
  });

  expect(findings).toEqual([]);
});

// BT-0001-18 / EDGE-0001-07
test('the bundle check fails naming a server-only key that was given a VITE_ prefix', () => {
  const findings = findLeakedConfiguration(
    'const uri=import.meta.env.VITE_MONGODB_URI;',
    [{ key: 'MONGODB_URI', value: 'mongodb://localhost:27017' }],
    publishedText,
  );

  expect(findings).toEqual(['MONGODB_URI is exposed with a VITE_ prefix']);
});

// BT-0001-18 / EDGE-0001-07
test('the bundle check fails naming a server-only value that reached the bundle', () => {
  const findings = findLeakedConfiguration(
    'const uri="mongodb://localhost:27017";',
    [{ key: 'MONGODB_URI', value: 'mongodb://localhost:27017' }],
    publishedText,
  );

  expect(findings).toEqual(['the value of MONGODB_URI is exposed']);
});
