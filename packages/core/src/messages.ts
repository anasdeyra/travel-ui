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
export interface LocaleProps<M extends MessageSet> {
  locale?: string;
  messages?: Partial<M>;
}

type Values = Readonly<Record<string, string | number>>;

const pluralRules = new Map<string, Intl.PluralRules>();
function getPluralRules(locale: string): Intl.PluralRules {
  let rules = pluralRules.get(locale);
  if (!rules) {
    rules = new Intl.PluralRules(locale);
    pluralRules.set(locale, rules);
  }
  return rules;
}

/** Shallow merge; `undefined` overrides keep the default (exactOptionalPropertyTypes-safe). */
export function mergeMessages<M extends MessageSet>(defaults: M, overrides?: Partial<M>): M {
  const merged: Record<string, Message> = { ...defaults };
  for (const [key, value] of Object.entries(overrides ?? {})) {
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
    return typeof value === 'number' ? new Intl.NumberFormat(locale).format(value) : String(value);
  });
}

/** '=0' wins when count is 0; else the Intl.PluralRules category; a missing category falls back to `other`. */
export function formatPlural(message: PluralMessage, count: number, locale: string = DEFAULT_LOCALE, values?: Values): string {
  const chosen = count === 0 && message['=0'] !== undefined ? message['=0'] : (message[getPluralRules(locale).select(count)] ?? message.other);
  return formatMessage(chosen, { count, ...values }, locale);
}
