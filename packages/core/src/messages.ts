export const DEFAULT_LOCALE = 'en';

/** Plural message keyed by Intl.PluralRules category; '=0' is an exact-match override ("Nonstop"). */
export interface PluralMessage {
  readonly '=0'?: string;
  readonly zero?: string;
  readonly one?: string;
  readonly two?: string;
  readonly few?: string;
  readonly many?: string;
  readonly other: string;
}
export type Message = string | PluralMessage;
export type MessageSet = Readonly<Record<string, Message>>;

/** Props every component with built-in text or formatted values accepts (FR-L1, FR-L2). No provider, no context (PRD §6.7, §6.8). */
export interface LocaleProps<M extends { readonly [K in keyof M]: Message }> {
  locale?: string | undefined;
  messages?: Partial<M> | undefined;
}

type Values = Readonly<Record<string, string | number>>;

/** An invalid BCP 47 tag (e.g. 'en_US') makes Intl constructors throw; fall back to the default locale. */
function safeIntl<T>(make: (locale: string) => T, locale: string): T {
  try {
    return make(locale);
  } catch {
    return make(DEFAULT_LOCALE);
  }
}

const pluralRules = new Map<string, Intl.PluralRules>();
function getPluralRules(locale: string): Intl.PluralRules {
  let rules = pluralRules.get(locale);
  if (!rules) {
    rules = safeIntl((l) => new Intl.PluralRules(l), locale);
    pluralRules.set(locale, rules);
  }
  return rules;
}

const numberFormats = new Map<string, Intl.NumberFormat>();
function getNumberFormat(locale: string): Intl.NumberFormat {
  let format = numberFormats.get(locale);
  if (!format) {
    format = safeIntl((l) => new Intl.NumberFormat(l), locale);
    numberFormats.set(locale, format);
  }
  return format;
}

/** Shallow merge; `undefined` overrides keep the default (exactOptionalPropertyTypes-safe). */
export function mergeMessages<M extends { readonly [K in keyof M]: Message }>(defaults: M, overrides?: Partial<M>): M {
  const merged: Record<string, Message> = { ...defaults };
  for (const [key, value] of Object.entries(overrides ?? {}) as [string, Message | undefined][]) {
    if (value !== undefined) merged[key] = value;
  }
  return merged as M;
}

/** Replaces `{name}`; numbers are formatted for the locale; unknown `{x}` is left as-is. */
export function formatMessage(template: string, values?: Values, locale: string = DEFAULT_LOCALE): string {
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    if (!Object.hasOwn(values, name)) return match;
    const value = values[name];
    return typeof value === 'number' ? getNumberFormat(locale).format(value) : String(value);
  });
}

/** '=0' wins when count is 0; else the Intl.PluralRules category; a missing category falls back to `other`. */
export function formatPlural(message: PluralMessage, count: number, locale: string = DEFAULT_LOCALE, values?: Values): string {
  const chosen = count === 0 && message['=0'] !== undefined ? message['=0'] : (message[getPluralRules(locale).select(count)] ?? message.other);
  return formatMessage(chosen, { ...values, count }, locale);
}
