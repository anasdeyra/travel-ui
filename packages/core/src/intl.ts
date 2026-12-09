// Internal helpers shared by the formatters. Not re-exported from index.ts.
export const DEFAULT_LOCALE = 'en';

/** An invalid BCP 47 tag (e.g. 'en_US') makes Intl constructors throw; fall back to the default locale. */
export function safeIntl<T>(make: (locale: string) => T, locale: string): T {
  try {
    return make(locale);
  } catch {
    return make(DEFAULT_LOCALE);
  }
}
