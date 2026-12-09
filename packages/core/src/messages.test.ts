import { describe, expect, it } from 'vitest';

import { DEFAULT_LOCALE, formatMessage, formatPlural, mergeMessages, type LocaleProps, type PluralMessage } from './messages';

const stops: PluralMessage = { '=0': 'Nonstop', one: '{count} stop', other: '{count} stops' };

describe('formatPlural', () => {
  it('en: one and other', () => {
    expect(formatPlural(stops, 1, 'en')).toBe('1 stop');
    expect(formatPlural(stops, 2, 'en')).toBe('2 stops');
  });

  it("'=0' wins over the locale category", () => {
    expect(formatPlural(stops, 0, 'en')).toBe('Nonstop');
  });

  it('without =0, 0 uses the locale category', () => {
    expect(formatPlural({ one: '{count} stop', other: '{count} stops' }, 0, 'en')).toBe('0 stops');
  });

  it('fr: 0 is category one', () => {
    const m: PluralMessage = { one: '{count} escale', other: '{count} escales' };
    expect(formatPlural(m, 0, 'fr')).toBe('0 escale');
    expect(formatPlural(m, 2, 'fr')).toBe('2 escales');
  });

  it('ar: 3 is few, 11 is many, 100 is other', () => {
    const m: PluralMessage = { zero: 'z', one: 'o', two: 'tw', few: 'f {count}', many: 'm {count}', other: 'ot {count}' };
    expect(formatPlural(m, 0, 'ar')).toBe('z');
    expect(formatPlural(m, 1, 'ar')).toBe('o');
    expect(formatPlural(m, 2, 'ar')).toBe('tw');
    expect(formatPlural(m, 3, 'ar')).toBe(`f ${new Intl.NumberFormat('ar').format(3)}`);
    expect(formatPlural(m, 11, 'ar')).toBe(`m ${new Intl.NumberFormat('ar').format(11)}`);
    expect(formatPlural(m, 100, 'ar')).toBe(`ot ${new Intl.NumberFormat('ar').format(100)}`);
  });

  it('ja: always other', () => {
    const m: PluralMessage = { one: 'ONE', other: '{count}回' };
    expect(formatPlural(m, 1, 'ja')).toBe('1回');
    expect(formatPlural(m, 5, 'ja')).toBe('5回');
  });

  it('missing category falls back to other', () => {
    const m: PluralMessage = { one: 'one', other: 'other {count}' };
    expect(formatPlural(m, 3, 'ar')).toContain('other');
  });

  it('formats {count} with the locale', () => {
    const m: PluralMessage = { other: '{count} Zwischenstopps' };
    expect(formatPlural(m, 1000, 'de')).toBe('1.000 Zwischenstopps');
  });

  it('defaults to en when locale is omitted', () => {
    expect(DEFAULT_LOCALE).toBe('en');
    expect(formatPlural(stops, 2)).toBe('2 stops');
    expect(formatPlural({ other: '{count}' }, 1000)).toBe('1,000');
  });

  it('extra values are available to the template', () => {
    expect(formatPlural({ other: '{count} stops via {city}' }, 2, 'en', { city: 'DXB' })).toBe('2 stops via DXB');
  });
});

describe('formatMessage', () => {
  it('replaces known placeholders', () => {
    expect(formatMessage('{a} to {b}', { a: 'CDG', b: 'DXB' })).toBe('CDG to DXB');
  });

  it('leaves unknown placeholders as-is', () => {
    expect(formatMessage('{a} and {x}', { a: 'one' })).toBe('one and {x}');
  });

  it('does not read inherited properties', () => {
    expect(formatMessage('{toString}', {})).toBe('{toString}');
  });

  it('returns the template when no values are given', () => {
    expect(formatMessage('{a}')).toBe('{a}');
  });
});

describe('mergeMessages', () => {
  type Msgs = { soldOut: string; stops: PluralMessage };
  const defaults: Msgs = { soldOut: 'Sold out', stops };

  it('override keeps the other keys', () => {
    expect(mergeMessages(defaults, { soldOut: 'Complet' })).toEqual({ soldOut: 'Complet', stops });
  });

  it('ignores undefined overrides (exactOptionalPropertyTypes)', () => {
    expect(mergeMessages(defaults, { soldOut: undefined } as unknown as Partial<Msgs>).soldOut).toBe('Sold out');
  });

  it('works without overrides and does not mutate defaults', () => {
    const merged = mergeMessages(defaults);
    expect(merged).toEqual(defaults);
    mergeMessages(defaults, { soldOut: 'x' });
    expect(defaults.soldOut).toBe('Sold out');
  });
});

describe('invalid locale', () => {
  it('falls back to the default locale instead of throwing', () => {
    expect(formatPlural(stops, 1, 'en_US')).toBe('1 stop');
    expect(formatMessage('{n}', { n: 1234 }, 'en_US')).toBe('1,234');
  });
});

describe('formatPlural values', () => {
  it('count wins over values.count', () => {
    expect(formatPlural({ other: '{count}' }, 5, 'en', { count: 9 })).toBe('5');
  });
});

describe('interface-declared message types', () => {
  it('satisfies LocaleProps and mergeMessages', () => {
    interface Msgs {
      title: string;
      stops: PluralMessage;
    }
    const props: LocaleProps<Msgs> = { locale: undefined, messages: { title: 'x' } };
    const defaults: Msgs = { title: 't', stops };
    expect(mergeMessages(defaults, props.messages).title).toBe('x');
  });
});
