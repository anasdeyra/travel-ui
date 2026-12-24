import { DEFAULT_LOCALE, safeIntl } from './intl';
import type { CountryCode } from './model';
import { countryCodes } from './phone';

const names = new Map<string, Intl.DisplayNames>();

/** The country's name in the locale's language. */
export function countryName(code: CountryCode, locale: string = DEFAULT_LOCALE): string {
  let format = names.get(locale);
  if (!format) {
    format = safeIntl((l) => new Intl.DisplayNames(l, { type: 'region' }), locale);
    names.set(locale, format);
  }
  try {
    return format.of(code) ?? code;
  } catch {
    return code; // Not a region code: shown as sent.
  }
}

/** Every country, sorted by name in the locale's language. */
export function countryList(locale: string = DEFAULT_LOCALE): { code: CountryCode; name: string }[] {
  const { compare } = safeIntl((l) => new Intl.Collator(l), locale);
  return countryCodes()
    .map((code) => ({ code, name: countryName(code, locale) }))
    .sort((a, b) => compare(a.name, b.name));
}
