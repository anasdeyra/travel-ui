'use client';

import { DEFAULT_LOCALE, formatMessage, mergeMessages, offerState, repriceDirection, tripKind } from '@travel-ui/core';
import type { FareRule, FlightOffer, Leg, LocaleProps } from '@travel-ui/core';
import { useId, useState } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { AvailabilityBadge } from '../../atoms/AvailabilityBadge/AvailabilityBadge';
import type { AvailabilityBadgeMessages } from '../../atoms/AvailabilityBadge/AvailabilityBadge';
import { BaggageAllowance } from '../../atoms/BaggageAllowance/BaggageAllowance';
import type { BaggageAllowanceMessages } from '../../atoms/BaggageAllowance/BaggageAllowance';
import { DateTime } from '../../atoms/DateTime/DateTime';
import type { DateTimeMessages } from '../../atoms/DateTime/DateTime';
import { Duration } from '../../atoms/Duration/Duration';
import { Price } from '../../atoms/Price/Price';
import type { PriceMessages } from '../../atoms/Price/Price';
import { StopsIndicator } from '../../atoms/StopsIndicator/StopsIndicator';
import type { StopsIndicatorMessages } from '../../atoms/StopsIndicator/StopsIndicator';
import './OfferComparison.css';

/** One flat set: the keys of every component OfferComparison composes, plus its own. Shared keys keep one meaning. */
export type OfferComparisonMessages = PriceMessages &
  AvailabilityBadgeMessages &
  BaggageAllowanceMessages &
  StopsIndicatorMessages &
  DateTimeMessages & {
    /** Accessible name of the table and its scroll region. */
    caption: string;
    /** Column header of an Offer with no fare brand. Placeholder: `{index}` (1-based). */
    offerN: string;
    /** Label of the checkbox that hides the rows where every Offer is the same. */
    differencesOnly: string;
    /** Spoken in a cell that differs from the other Offers. */
    differs: string;
    rowPrice: string;
    rowCarryOn: string;
    rowChecked: string;
    rowChange: string;
    rowRefund: string;
    rowAvailability: string;
    /** Fare rule: the change or refund is free. */
    included: string;
    /** Fare rule: the change or refund costs a fee. */
    withFee: string;
    /** Fare rule: the change or refund is not allowed. */
    notAllowed: string;
    /** The provider sent no value for this cell. Never the same as "not allowed". */
    notSpecified: string;
    /** Row header of the first Leg of a round trip or open-jaw trip, and of a one-way Leg. */
    outbound: string;
    /** Row header of the second Leg of a round trip or open-jaw trip. */
    inbound: string;
    /** Row header of a Leg of a multi-city trip. Placeholder: `{index}` (1-based). */
    legHeading: string;
    /** Reprice notice when the new price is higher, in the same currency. */
    priceUp: string;
    /** Reprice notice when the new price is lower, in the same currency. */
    priceDown: string;
    /** Reprice notice when the two prices cannot be ordered (another currency, or equal). */
    priceChanged: string;
    /** The Select button. */
    select: string;
    /** Spoken while the comparison loads. */
    loading: string;
  };

export type OfferComparisonProps = Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'onSelect'> &
  LocaleProps<OfferComparisonMessages> & {
    /** Normalized FlightOffers to compare. Only the first 3 are shown. */
    offers: readonly FlightOffer[];
    /** The current instant (ISO 8601 with offset or Z), updated by the consumer. Without it, an Offer never shows as expired. */
    now?: string | undefined;
    /** Renders a Select button per column. Not called while that Offer is sold out or expired. */
    onSelectOffer?: ((offer: FlightOffer) => void) | undefined;
    /** The id of the Offer the traveler picked: `aria-pressed` on its button. Undefined: no pressed state. */
    selectedOfferId?: string | undefined;
    /** Three placeholder columns with the same layout. */
    loading?: boolean | undefined;
  };

// Only the keys this component renders itself: the composed components merge their own defaults.
const ownDefaults = (): Omit<OfferComparisonMessages, keyof PriceMessages | keyof AvailabilityBadgeMessages | keyof BaggageAllowanceMessages | keyof StopsIndicatorMessages | keyof DateTimeMessages> => ({
  caption: 'Compare offers',
  offerN: 'Offer {index}',
  differencesOnly: 'Show differences only',
  differs: 'Differs',
  rowPrice: 'Price',
  rowCarryOn: 'Carry-on',
  rowChecked: 'Checked bags',
  rowChange: 'Changes',
  rowRefund: 'Refunds',
  rowAvailability: 'Availability',
  included: 'Included',
  withFee: 'For a fee',
  notAllowed: 'Not allowed',
  notSpecified: 'Not specified',
  outbound: 'Outbound',
  inbound: 'Return',
  legHeading: 'Flight {index}',
  priceUp: 'Price went up',
  priceDown: 'Price went down',
  priceChanged: 'Price changed',
  select: 'Select',
  loading: 'Loading…',
});

const LIMIT = 3;
const NOTICE = { up: 'priceUp', down: 'priceDown', changed: 'priceChanged' } as const;
const RULE = { included: 'included', withFee: 'withFee', notAllowed: 'notAllowed' } as const satisfies Record<FareRule, string>;

interface Row {
  key: string;
  label: string;
  /** The row header is spoken but not shown: the button already shows the name. */
  hideLabel?: boolean;
  /** One value per column, compared as JSON. Absent: the row never counts as "the same" (price, select). */
  values?: readonly unknown[];
  cells: readonly ReactNode[];
}

/** Up to three FlightOffers as columns, fare brand rules and baggage as rows, with a differences-only view. */
export function OfferComparison({
  offers,
  now,
  onSelectOffer,
  selectedOfferId,
  loading,
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: OfferComparisonProps) {
  const m = mergeMessages(ownDefaults(), messages);
  const captionId = useId();
  const regionBase = useId();
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const root = className ? `tui-offer-comparison ${className}` : 'tui-offer-comparison';
  const shared = { locale, ...(messages ? { messages } : {}) };

  if (loading) {
    // The loaded layout in bones: the same table, one bone row per loaded row (no live region, no animation).
    const bone = (className = '') => <span className={`tui-offer-comparison__bone ${className}`}>{'\u00a0'}</span>;
    const rowCount = 7 + (onSelectOffer ? 1 : 0);
    return (
      <div {...rest} className={root} aria-busy="true" data-state="loading">
        <span className="tui-visually-hidden">{m.loading}</span>
        <div aria-hidden="true" className="tui-offer-comparison__placeholder">
          {bone('tui-offer-comparison__bone--toggle')}
          <div className="tui-offer-comparison__scroll">
            <table className="tui-offer-comparison__table" data-columns={LIMIT}>
              <thead>
                <tr>
                  <td />
                  {[0, 1, 2].map((i) => (
                    <th key={i}>{bone()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: rowCount }, (_, r) => (
                  <tr key={r}>
                    <th>{bone()}</th>
                    {[0, 1, 2].map((i) => (
                      <td key={i}>{bone()}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  const shown = offers.slice(0, LIMIT);
  const many = shown.length > 1;
  const states = shown.map((o) => offerState(o, now));
  const whole = shown.map((o) => o.baggage?.find((b) => !b.travelerIds?.length && !b.segmentIds?.length));
  const legCount = Math.max(0, ...shown.map((o) => o.legs.length));
  // The trip type only when every Offer has the same number of Legs; otherwise the neutral "Flight n" headings.
  const sameLegs = shown.every((o) => o.legs.length === shown[0]!.legs.length);
  const kind = shown[0] && sameLegs ? tripKind(shown[0].legs) : undefined;
  const paired = kind === 'roundTrip' || kind === 'openJaw';
  const header = many ? (
    <label className="tui-offer-comparison__toggle">
      <input type="checkbox" checked={onlyDifferences} onChange={(e) => setOnlyDifferences(e.target.checked)} />
      <span>{m.differencesOnly}</span>
    </label>
  ) : null;
  const legLabel = (i: number) =>
    paired || legCount === 1 ? (i === 0 ? m.outbound : m.inbound) : formatMessage(m.legHeading, { index: i + 1 }, locale);
  const rule = (o: FlightOffer, key: 'change' | 'refund') => o.fareBrand?.[key];
  const ruleCell = (r: FareRule | undefined) => (r ? m[RULE[r]] : m.notSpecified);
  const legCell = (leg: Leg | undefined) => {
    if (!leg) return m.notSpecified;
    const first = leg.segments[0];
    const last = leg.segments[leg.segments.length - 1]!;
    return (
      <span className="tui-offer-comparison__leg">
        <span className="tui-offer-comparison__times">
          <DateTime value={first.departure.time} {...shared} />
          <DateTime value={last.arrival.time} relativeTo={first.departure.time} {...shared} />
        </span>
        {leg.duration ? <Duration value={leg.duration} locale={locale} /> : null}
        <StopsIndicator leg={leg} {...shared} />
      </span>
    );
  };
  const legValue = (leg: Leg | undefined) =>
    leg && [
      leg.segments[0].departure.time,
      leg.segments[leg.segments.length - 1]!.arrival.time,
      leg.duration,
      // Every stop counts: one stop via DXB is not one stop via DOH.
      leg.segments.map((s) => s.arrival.location.iataCode),
    ];

  const rows: Row[] = [
    {
      key: 'price',
      label: m.rowPrice,
      cells: shown.map((o, i) => {
        const direction = states[i] === 'repriced' ? repriceDirection(o) : undefined;
        return (
          // One live region per column, always rendered, holding only what changes (ADR 0008).
          <div key={o.id} id={`${regionBase}-${i}`} className="tui-offer-comparison__pricing" role="status" data-reprice={direction}>
            <span className="tui-offer-comparison__notice">{direction ? m[NOTICE[direction]] : null}</span>{' '}
            <Price
              value={o.price}
              {...(states[i] === 'repriced' ? { previous: o.previousPrice } : {})}
              {...(states[i] === 'expired' ? { expired: true } : {})}
              {...shared}
            />
          </div>
        );
      }),
    },
    ...Array.from({ length: legCount }, (_, i): Row => ({
      key: `leg${i}`,
      label: legLabel(i),
      values: shown.map((o) => legValue(o.legs[i])),
      cells: shown.map((o) => legCell(o.legs[i])),
    })),
    ...(['carryOn', 'checked'] as const).map(
      (bag): Row => ({
        key: bag,
        label: bag === 'carryOn' ? m.rowCarryOn : m.rowChecked,
        // No allowance and an allowance without this bag both show "Not specified", so both compare as the same.
        values: whole.map((a) => a?.[bag]),
        cells: whole.map((a) =>
          a?.[bag] ? <BaggageAllowance className="tui-offer-comparison__bag" data-only={bag} allowance={a} {...shared} /> : m.notSpecified,
        ),
      }),
    ),
    ...(['change', 'refund'] as const).map(
      (key): Row => ({
        key,
        label: key === 'change' ? m.rowChange : m.rowRefund,
        values: shown.map((o) => rule(o, key)),
        cells: shown.map((o) => ruleCell(rule(o, key))),
      }),
    ),
    {
      key: 'availability',
      label: m.rowAvailability,
      values: shown.map((o) => o.availability),
      cells: shown.map((o) => <AvailabilityBadge availability={o.availability} {...shared} />),
    },
    ...(onSelectOffer
      ? [
          {
            key: 'select',
            label: m.select,
            hideLabel: true,
            cells: shown.map((o, i) => {
              const bookable = states[i] === 'bookable' || states[i] === 'repriced';
              return (
                <button
                  type="button"
                  className="tui-offer-comparison__select"
                  // Names the price and state, so three "Select" buttons differ and a disabled one says why.
                  aria-describedby={`${regionBase}-${i}`}
                  // Not `disabled`: that would drop focus to <body> if the state flips while the button has focus.
                  aria-disabled={bookable ? undefined : 'true'}
                  aria-pressed={selectedOfferId === undefined ? undefined : selectedOfferId === o.id}
                  onClick={() => {
                    if (bookable) onSelectOffer(o);
                  }}
                >
                  {m.select}
                </button>
              );
            }),
          } satisfies Row,
        ]
      : []),
  ];

  return (
    <div {...rest} className={root} data-state="loaded">
      {header}
      <div className="tui-offer-comparison__scroll" role="region" aria-labelledby={captionId} tabIndex={0}>
        <table className="tui-offer-comparison__table" data-columns={shown.length}>
          <caption id={captionId} className="tui-visually-hidden">
            {m.caption}
          </caption>
          <thead>
            <tr>
              <td />
              {shown.map((o, i) => (
                <th key={o.id} scope="col" data-selected={selectedOfferId === o.id ? '' : undefined}>
                  {o.fareBrand?.name.trim() || formatMessage(m.offerN, { index: i + 1 }, locale)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const values = row.values?.map((v) => JSON.stringify(v ?? null));
              const same = many && values !== undefined && values.every((v) => v === values[0]);
              const differs = many && values !== undefined && !same;
              return (
                <tr key={row.key} data-same={same ? '' : undefined} hidden={same && onlyDifferences}>
                  <th scope="row">{row.hideLabel ? <span className="tui-visually-hidden">{row.label}</span> : row.label}</th>
                  {row.cells.map((cell, i) => (
                    <td key={shown[i]!.id} data-differs={differs ? '' : undefined}>
                      {differs ? (
                        <>
                          <span className="tui-offer-comparison__mark" aria-hidden="true" />
                          <span className="tui-visually-hidden">{m.differs}</span>
                        </>
                      ) : null}
                      {cell}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
