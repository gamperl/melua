import { createContext, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';

import de from '../locales/de.json';

/** German is the only shipped language; adding one adds a resource, not a call site. */
export const LANGUAGES = { de } as const;

export type Language = keyof typeof LANGUAGES;

export interface Translation {
  language: Language;
  /** Resolves a dotted key, and fails loud rather than rendering a key as user-facing text. */
  t(key: string): string;
}

const TranslationContext = createContext<Translation | null>(null);

function resolve(resource: unknown, key: string): string {
  const value = key.split('.').reduce<unknown>((current, segment) => {
    if (current !== null && typeof current === 'object' && segment in current) {
      return (current as Record<string, unknown>)[segment];
    }
    return undefined;
  }, resource);

  if (typeof value !== 'string') {
    throw new Error(`Missing translation for key ${key}`);
  }
  return value;
}

export function TranslationProvider({ language = 'de', children }: { language?: Language; children: ReactNode }) {
  const value = useMemo<Translation>(
    () => ({ language, t: (key: string) => resolve(LANGUAGES[language], key) }),
    [language],
  );

  return <TranslationContext.Provider value={value}>{children}</TranslationContext.Provider>;
}

export function useTranslation(): Translation {
  const translation = useContext(TranslationContext);
  if (translation === null) {
    throw new Error('useTranslation requires a TranslationProvider ancestor');
  }
  return translation;
}
