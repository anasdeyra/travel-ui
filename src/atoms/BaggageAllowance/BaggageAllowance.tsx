import { DEFAULT_LOCALE, formatPlural, mergeMessages } from '@travel-ui/core';
import type { BagQuantity, BaggageAllowance as BaggageAllowanceData, LocaleProps, PluralMessage } from '@travel-ui/core';
import type { ComponentPropsWithoutRef } from 'react';

import './BaggageAllowance.css';

export interface BaggageAllowanceMessages {
  /** Carry-on bags, no weight limit. '=0' is the "none included" sentence. */
  carryOn: PluralMessage;
  /** Carry-on bags with a maximum weight. `{count}` and `{weight}` (already formatted with its unit) are placeholders: write a whole sentence per locale. */
  carryOnWithWeight: PluralMessage;
  /** Checked bags, no weight limit. '=0' is the "none included" sentence. */
  checked: PluralMessage;
  /** Checked bags with a maximum weight. Placeholders `{count}` and `{weight}`. */
  checkedWithWeight: PluralMessage;
  /** Shown when the provider sent no carry-on data. Never the same as "none included". */
  carryOnUnknown: string;
  /** Shown when the provider sent no checked-bag data. Never the same as "none included". */
  checkedUnknown: string;
}

export type BaggageAllowanceProps = Omit<ComponentPropsWithoutRef<'ul'>, 'children'> &
  LocaleProps<BaggageAllowanceMessages> & {
    /** One allowance entry (one element of `FlightOffer.baggage`). Traveler and segment ids are not shown. */
    allowance: BaggageAllowanceData;
  };

const defaultMessages: BaggageAllowanceMessages = {
  carryOn: { '=0': 'No carry-on bag', one: '{count} carry-on bag', other: '{count} carry-on bags' },
  carryOnWithWeight: { one: '{count} carry-on bag, up to {weight}', other: '{count} carry-on bags, up to {weight} each' },
  checked: { '=0': 'No checked bag', one: '{count} checked bag', other: '{count} checked bags' },
  checkedWithWeight: { one: '{count} checked bag, up to {weight}', other: '{count} checked bags, up to {weight} each' },
  carryOnUnknown: 'Carry-on bag not specified',
  checkedUnknown: 'Checked bags not specified',
};

const UNITS = { kg: 'kilogram', lb: 'pound' } as const;

/** Same fallback as core's internal safeIntl: an invalid BCP 47 tag makes Intl throw. */
function formatWeight({ value, unit }: { value: number; unit: 'kg' | 'lb' }, locale: string) {
  // maximumFractionDigits 20: Intl's default of 3 would round 7.12345 kg; the weight is shown exactly as sent.
  const make = (l: string) =>
    new Intl.NumberFormat(l, { style: 'unit', unit: UNITS[unit], unitDisplay: 'short', maximumFractionDigits: 20 }).format(value);
  try {
    return make(locale);
  } catch {
    return make(DEFAULT_LOCALE);
  }
}

function row(kind: 'carryOn' | 'checked', bag: BagQuantity | undefined, m: BaggageAllowanceMessages, locale: string) {
  // quantity is required in the model, but providers send bad data: anything but a non-negative integer is "not specified".
  if (!bag || !Number.isInteger(bag.quantity) || bag.quantity < 0) {
    return { kind, included: 'unknown', text: m[`${kind}Unknown`] };
  }
  const w = bag.maxWeight;
  // Only kg and lb are modelled: any other unit sent at runtime leaves the weight out instead of throwing in Intl.
  const weight = bag.quantity > 0 && w && (w.unit === 'kg' || w.unit === 'lb') && Number.isFinite(w.value) && w.value > 0 ? formatWeight(w, locale) : undefined;
  const message = weight === undefined ? m[kind] : m[`${kind}WithWeight`];
  return {
    kind,
    included: bag.quantity > 0 ? 'true' : 'false',
    text: formatPlural(message, bag.quantity, locale, weight === undefined ? undefined : { weight }),
  };
}

/** The carry-on and checked rules of one BaggageAllowance. Never renders "none" for missing data; a null or undefined `allowance` renders nothing. */
export function BaggageAllowance({ allowance, locale = DEFAULT_LOCALE, messages, className, ...rest }: BaggageAllowanceProps) {
  if (!allowance) return null;
  const m = mergeMessages(defaultMessages, messages);
  return (
    // role="list" restores list semantics in Safari, which drops them when list-style is none.
    <ul {...rest} role="list" className={className ? `tui-baggage-allowance ${className}` : 'tui-baggage-allowance'}>
      {[row('carryOn', allowance.carryOn, m, locale), row('checked', allowance.checked, m, locale)].map((r) => (
        <li key={r.kind} className="tui-baggage-allowance__item" data-kind={r.kind} data-included={r.included}>
          {r.text}
        </li>
      ))}
    </ul>
  );
}
