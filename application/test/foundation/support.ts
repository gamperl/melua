import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WORKSPACE_ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export const REPOSITORY_ROOT = path.join(WORKSPACE_ROOT, '..');

/** Root of the previewed production build the Playwright web server just produced. */
export const DIST_ROOT = path.join(WORKSPACE_ROOT, 'dist');

/**
 * The six route placeholders, restated from the Plan rather than imported from src, so a
 * wrong route table fails instead of agreeing with itself.
 */
export const PLACEHOLDER_RECIPE_ID = 'example';

export const ROUTES = [
  { key: 'login', path: '/login', label: 'Anmelden' },
  { key: 'myRecipes', path: '/', label: 'Meine Rezepte' },
  { key: 'discover', path: '/discover', label: 'Entdecken' },
  { key: 'recipe', path: `/recipes/${PLACEHOLDER_RECIPE_ID}`, label: 'Rezept' },
  { key: 'newRecipe', path: '/recipes/new', label: 'Neues Rezept' },
  { key: 'cook', path: `/recipes/${PLACEHOLDER_RECIPE_ID}/cook`, label: 'Kochmodus' },
] as const;

export function readLocale(): Record<string, unknown> {
  const file = path.join(WORKSPACE_ROOT, 'src', 'locales', 'de.json');
  return JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
}

/** Resolves a dotted locale key the same way the shell's translator does. */
export function translate(locale: Record<string, unknown>, key: string): string {
  const value = key.split('.').reduce<unknown>((current, segment) => {
    if (current !== null && typeof current === 'object' && segment in current) {
      return (current as Record<string, unknown>)[segment];
    }
    return undefined;
  }, locale);

  if (typeof value !== 'string') {
    throw new Error(`locale key ${key} is missing from de.json`);
  }
  return value;
}
