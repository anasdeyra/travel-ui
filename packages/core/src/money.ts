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
