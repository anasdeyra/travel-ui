import { DEFAULT_LOCALE, formatMessage, formatMoney, formatPlural, mergeMessages } from '@travel-ui/core';
import type { LocaleProps, Money, Offer, PluralMessage, PriceLine, TravelerType, TravelerTypePrice } from '@travel-ui/core';
import type { ComponentPropsWithoutRef } from 'react';

import { Price } from '../../atoms/Price/Price';
import type { PriceMessages } from '../../atoms/Price/Price';
import './PriceBreakdown.css';

/** One flat set: the Price keys plus this component's own. Shared keys keep one meaning. */
export type PriceBreakdownMessages = PriceMessages & {
  /** Label of the total row, e.g. "Total". */
  total: string;
  /** Spoken at the end of the collapsed row, e.g. "Price details". */
  priceDetails: string;
  /** One sentence with the unit price, e.g. "{price} each". */
  perTraveler: string;
  /** A line of a Traveler type with several Travelers: the amount is for one Traveler. Placeholder: `{label}`. */
  perTravelerLine: string;
  baseFare: string;
  taxes: string;
  fees: string;
  discount: string;
  /** Heading of the charges that are not part of the total, e.g. "Not included in the total". */
  notIncluded: string;
  adultCount: PluralMessage;
  childCount: PluralMessage;
  infantCount: PluralMessage;
};

export type PriceBreakdownProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> &
  LocaleProps<PriceBreakdownMessages> & {
    /** Reads `price` and `priceBreakdown` only. A FlightOffer and a RoomOffer both fit. */
    offer: Offer;
    /** Open the details on first render. The traveler toggles it afterwards (native `<details>`, no state). */
    defaultOpen?: boolean | undefined;
  };

// Only the keys this component renders itself: Price merges its own defaults.
const ownDefaults: Omit<PriceBreakdownMessages, keyof PriceMessages> = {
  total: 'Total',
  priceDetails: 'Price details',
  perTraveler: '{price} each',
  perTravelerLine: '{label} per traveler',
  baseFare: 'Base fare',
  taxes: 'Taxes',
  fees: 'Fees',
  discount: 'Discount',
  notIncluded: 'Not included in the total',
  adultCount: { one: '{count} adult', other: '{count} adults' },
  childCount: { one: '{count} child', other: '{count} children' },
  infantCount: { one: '{count} infant', other: '{count} infants' },
};

const countKey = { adult: 'adultCount', child: 'childCount', infant: 'infantCount' } as const satisfies Record<TravelerType, string>;

/**
 * The price of an Offer as the provider built it: per Traveler type, per line, then the total, with the charges that
 * are not part of the total listed apart. Every amount is shown as sent: nothing is added, multiplied or rounded
 * (ADR 0002, ADR 0008). Native `<details>`: no hooks, no state, keyboard and expanded state from the browser.
 */
export function PriceBreakdown({ offer, defaultOpen, locale = DEFAULT_LOCALE, messages, className, ...rest }: PriceBreakdownProps) {
  const m = mergeMessages({ ...ownDefaults }, messages as Partial<typeof ownDefaults> | undefined);
  const shared = { locale, messages };
  const breakdown = offer.priceBreakdown;
  const root = className ? `tui-price-breakdown ${className}` : 'tui-price-breakdown';
  const label = <span className="tui-price-breakdown__label">{m.total}</span>;

  if (!breakdown) {
    return (
      <div {...rest} className={`${root} tui-price-breakdown--static`}>
        <div className="tui-price-breakdown__static">
          {label}
          <Price value={offer.price} {...shared} />
        </div>
      </div>
    );
  }

  const included = (lines: readonly PriceLine[] | undefined) => (lines ?? []).filter((l) => !l.excludedFromTotal);
  // A per-Traveler line of a group with several Travelers is for one of them: its label says so, also when it is listed apart.
  const perTravelerLines = (t: TravelerTypePrice) => (t.lines ?? []).map((line) => ({ line, each: t.count > 1 }));
  const excluded = [
    ...(breakdown.travelerTypes ?? []).flatMap(perTravelerLines).filter((x) => x.line.excludedFromTotal),
    ...(breakdown.lines ?? []).filter((l) => l.excludedFromTotal).map((line) => ({ line, each: false })),
  ];

  const row = (key: string, mod: string, term: React.ReactNode, value: Money | undefined, kind?: string) => (
    <div key={key} className={`tui-price-breakdown__row tui-price-breakdown__row--${mod}`} data-kind={kind}>
      <dt className="tui-price-breakdown__term">{term}</dt>
      <dd className="tui-price-breakdown__amount">
        <Price value={value} {...shared} />
      </dd>
    </div>
  );
  // The provider's label is shown as sent; without one the label comes from the messages, by kind.
  const lineRow = (line: PriceLine, key: string, mod: 'line' | 'offer', each = false) => {
    const label = line.label ?? m[line.kind];
    return row(key, mod, each ? formatMessage(m.perTravelerLine, { label }, locale) : label, line.amount, line.kind);
  };
  const typeRows = (t: TravelerTypePrice, i: number) => {
    const each = t.perTraveler ? formatMoney(t.perTraveler, locale) : undefined;
    return [
      row(
        `t${i}`,
        'type',
        <>
          {formatPlural(m[countKey[t.travelerType]], t.count, locale)}
          {each === undefined ? null : (
            <>
              {' '}
              <span className="tui-price-breakdown__each">{formatMessage(m.perTraveler, { price: each }, locale)}</span>
            </>
          )}
        </>,
        t.total,
      ),
      ...included(t.lines).map((l, j) => lineRow(l, `t${i}l${j}`, 'line', t.count > 1)),
    ];
  };

  return (
    <div {...rest} className={root}>
      <details {...(defaultOpen ? { open: true } : {})} className="tui-price-breakdown__details">
        <summary className="tui-price-breakdown__summary">
          {label}
          <Price className="tui-price-breakdown__total" value={offer.price} {...shared} />
          <span className="tui-visually-hidden">{m.priceDetails}</span>
          <span className="tui-price-breakdown__chevron" aria-hidden="true" />
        </summary>
        <div className="tui-price-breakdown__panel">
          <dl className="tui-price-breakdown__list">
            {(breakdown.travelerTypes ?? []).flatMap(typeRows)}
            {included(breakdown.lines).map((l, i) => lineRow(l, `o${i}`, 'offer'))}
            {row('total', 'total', m.total, offer.price)}
          </dl>
          {excluded.length ? (
            <div className="tui-price-breakdown__excluded">
              <p className="tui-price-breakdown__excluded-label">{m.notIncluded}</p>
              <dl className="tui-price-breakdown__list">{excluded.map((x, i) => lineRow(x.line, `x${i}`, 'offer', x.each))}</dl>
            </div>
          ) : null}
        </div>
      </details>
    </div>
  );
}
