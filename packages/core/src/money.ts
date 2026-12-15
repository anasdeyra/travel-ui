import { safeIntl } from './intl';
import type { Money } from './model';

const AMOUNT = /^-?\d+(?:\.(\d+))?$/;
// ES2023 caps maximumFractionDigits at 100.
const MAX_FRACTION_DIGITS = 100;

/**
 * Formats Money exactly as sent: never rounds a significant digit, pads to the currency's minor unit.
 * Returns undefined when `amount` is not a plain decimal string or `currency` is not a valid ISO 4217 code.
 * The amount string goes straight to Intl (never through a float), so values beyond 2^53 stay exact.
 */
export function formatMoney(money: Money, locale?: string): string | undefined {
  const match = AMOUNT.exec(money.amount);
  if (!match) return undefined;
  try {
    const currencyDigits = safeIntl(
      (l) => new Intl.NumberFormat(l, { style: 'currency', currency: money.currency }),
      locale ?? 'en',
    ).resolvedOptions().maximumFractionDigits ?? 2;
    const significant = (match[1] ?? '').replace(/0+$/, '').length;
    const format = safeIntl(
      (l) =>
        new Intl.NumberFormat(l, {
          style: 'currency',
          currency: money.currency,
          signDisplay: 'negative',
          minimumFractionDigits: currencyDigits,
          maximumFractionDigits: Math.min(Math.max(currencyDigits, significant), MAX_FRACTION_DIGITS),
        }),
      locale ?? 'en',
    );
    return format.format(money.amount as Intl.StringNumericLiteral);
  } catch {
    // RangeError: malformed currency code.
    return undefined;
  }
}

/**
 * Adds amounts of one currency, exactly: the strings become scaled integers, never floats. The result keeps the
 * longest scale it was given ("45.00" + "12.4" is "57.40"). Returns undefined when the list is empty, an amount is
 * not a plain decimal string, or the currencies differ: it never guesses. The one place the library adds money (ADR 0002).
 */
export function sumMoney(list: readonly Money[]): Money | undefined {
  const first = list[0];
  if (!first) return undefined;
  const parts = list.map((m) => (m.currency === first.currency ? AMOUNT.exec(m.amount) : null));
  if (parts.some((p) => !p)) return undefined;
  const scale = Math.max(...parts.map((p) => p![1]?.length ?? 0));
  let sum = 0n;
  for (const m of list) {
    const [int = '', frac = ''] = m.amount.replace('-', '').split('.');
    const scaled = BigInt(int + frac.padEnd(scale, '0'));
    sum += m.amount.startsWith('-') ? -scaled : scaled;
  }
  const digits = (sum < 0n ? -sum : sum).toString().padStart(scale + 1, '0');
  const point = digits.length - scale;
  const amount = `${sum < 0n ? '-' : ''}${digits.slice(0, point)}${scale ? `.${digits.slice(point)}` : ''}`;
  return { amount, currency: first.currency };
}
