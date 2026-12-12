import { DEFAULT_LOCALE, formatPlural, isOpenJaw, mergeMessages, offerState, repriceDirection } from '@travel-ui/core';
import type { FlightOffer, LocaleProps, PluralMessage } from '@travel-ui/core';
import { useId } from 'react';
import type { ComponentPropsWithoutRef } from 'react';

import { AvailabilityBadge } from '../../atoms/AvailabilityBadge/AvailabilityBadge';
import type { AvailabilityBadgeMessages } from '../../atoms/AvailabilityBadge/AvailabilityBadge';
import { BaggageAllowance } from '../../atoms/BaggageAllowance/BaggageAllowance';
import type { BaggageAllowanceMessages } from '../../atoms/BaggageAllowance/BaggageAllowance';
import { Price } from '../../atoms/Price/Price';
import type { PriceMessages } from '../../atoms/Price/Price';
import { LegSummary } from '../LegSummary/LegSummary';
import type { LegSummaryMessages } from '../LegSummary/LegSummary';
import './OfferCard.css';

/** One flat set: the keys of every component OfferCard composes, plus its own. Shared keys keep one meaning. */
export type OfferCardMessages = LegSummaryMessages &
  PriceMessages &
  AvailabilityBadgeMessages &
  BaggageAllowanceMessages & {
    /** Reprice notice when the new price is higher, in the same currency. */
    priceUp: string;
    /** Reprice notice when the new price is lower, in the same currency. */
    priceDown: string;
    /** Reprice notice when the two prices cannot be ordered (another currency, or equal). */
    priceChanged: string;
    /** Label before the price. `{count}` is the number of Travelers. */
    totalFor: PluralMessage;
    /** The Select button. */
    select: string;
    /** Chip when the return does not mirror the outbound. */
    openJaw: string;
    /** Spoken once while `loading`. */
    loading: string;
  };

type OfferCardBase = Omit<ComponentPropsWithoutRef<'article'>, 'children' | 'onSelect'> &
  LocaleProps<OfferCardMessages> & {
    /** The current instant (ISO 8601 with offset or Z), updated by the consumer. Without it, the Offer never shows as expired. */
    now?: string | undefined;
    /** Renders the Select button. Not called while the Offer is sold out or expired. */
    onSelectOffer?: ((offer: FlightOffer) => void) | undefined;
    /** The traveler picked this Offer: `aria-pressed` on the button and an accent border. Undefined: no pressed state. */
    selected?: boolean | undefined;
    /** Where the logo files are served, passed to every LegSummary. Default '/carriers/'. Must end with '/'. */
    logoBaseUrl?: string | undefined;
  };

/** `offer` is required unless `loading`: the placeholder needs no data. */
export type OfferCardProps = OfferCardBase &
  (
    | {
        /** Normalized FlightOffer: Legs, Travelers, price, Availability, and optionally `previousPrice` and `expiresAt`. */
        offer: FlightOffer;
        loading?: false | undefined;
      }
    | {
        /** Renders a same-layout placeholder (`aria-busy`, no live region) instead of the Offer. */
        loading: true;
        offer?: undefined;
      }
  );

// Only the keys this component renders itself: the composed components merge their own defaults.
const ownDefaults = (): Pick<OfferCardMessages, 'priceUp' | 'priceDown' | 'priceChanged' | 'totalFor' | 'select' | 'openJaw' | 'loading'> => ({
  priceUp: 'Price went up',
  priceDown: 'Price went down',
  priceChanged: 'Price changed',
  totalFor: { one: 'Total for {count} traveler', other: 'Total for {count} travelers' },
  select: 'Select',
  openJaw: 'Open-jaw',
  loading: 'Loading…',
});

const NOTICE = { up: 'priceUp', down: 'priceDown', changed: 'priceChanged' } as const;

/**
 * A FlightOffer as one card: Legs, bags, the per-Offer total and its state (bookable, repriced, expired, sold out).
 * The pricing block is the card's only live region, so a state change is announced once. No state, no effects, no clock reads.
 */
export function OfferCard({
  offer,
  loading: _loading,
  now,
  onSelectOffer,
  selected,
  logoBaseUrl,
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: OfferCardProps) {
  const m = mergeMessages(ownDefaults(), messages);
  const pricingId = useId();
  if (!offer) {
    // Same classes and font sizes as the loaded card (an offers.basic shape), so the swap moves nothing. No live region.
    const bone = (extra: string) => (
      <span className={`tui-offer-card__bone ${extra}`}>{' '}</span>
    );
    return (
      <article
        {...rest}
        className={className ? `tui-offer-card ${className}` : 'tui-offer-card'}
        data-state="loading"
        aria-busy="true"
      >
        <span className="tui-visually-hidden">{m.loading}</span>
        <div className="tui-offer-card__placeholder" aria-hidden="true">
          <div className="tui-offer-card__header">{bone('tui-offer-card__bone--brand')}</div>
          <div className="tui-offer-card__legs">
            <div className="tui-leg-summary">
              <div className="tui-leg-summary__summary">
                <span className="tui-leg-summary__route">
                  <span className="tui-leg-summary__end">
                    {bone('tui-offer-card__bone--time')}
                    {bone('tui-offer-card__bone--code')}
                  </span>
                  <span className="tui-leg-summary__middle">{bone('tui-offer-card__bone--small')}</span>
                  <span className="tui-leg-summary__end tui-leg-summary__end--arrival">
                    {bone('tui-offer-card__bone--time')}
                    {bone('tui-offer-card__bone--code')}
                  </span>
                </span>
                <span className="tui-leg-summary__meta">{bone('tui-offer-card__bone--leg-meta')}</span>
                <span className="tui-leg-summary__chevron" />
              </div>
            </div>
          </div>
          {bone('tui-offer-card__baggage tui-offer-card__bone--meta')}
          <div className="tui-offer-card__footer">
            {bone('tui-offer-card__total tui-offer-card__bone--total')}
            <div className="tui-offer-card__pricing">{bone('tui-offer-card__bone--price')}</div>
            <span className="tui-offer-card__bone tui-offer-card__bone--button">{' '}</span>
          </div>
        </div>
      </article>
    );
  }
  const state = offerState(offer, now);
  const direction = state === 'repriced' ? repriceDirection(offer) : undefined;
  const bookable = state === 'bookable' || state === 'repriced';
  // Scoped allowances (per Traveler or Segment) belong to the Itinerary; the card shows the whole-Offer one only.
  const allowance = offer.baggage?.find((b) => !b.travelerIds?.length && !b.segmentIds?.length);
  const shared = { locale, ...(messages ? { messages } : {}) };
  const brand = offer.fareBrand?.name.trim();
  const openJaw = isOpenJaw(offer.legs);
  return (
    <article
      {...rest}
      className={className ? `tui-offer-card ${className}` : 'tui-offer-card'}
      data-state={state}
      data-reprice={direction}
      data-selected={selected ? '' : undefined}
    >
      {brand || openJaw ? (
        <div className="tui-offer-card__header">
          {brand ? <span className="tui-offer-card__brand">{brand}</span> : null}
          {openJaw ? <span className="tui-offer-card__chip">{m.openJaw}</span> : null}
        </div>
      ) : null}
      {/* role="list" restores list semantics in Safari, which drops them when list-style is none. */}
      <ol role="list" className="tui-offer-card__legs">
        {offer.legs.map((leg) => (
          <li key={leg.id}>
            <LegSummary leg={leg} {...shared} {...(logoBaseUrl ? { logoBaseUrl } : {})} />
          </li>
        ))}
      </ol>
      {allowance ? <BaggageAllowance className="tui-offer-card__baggage" allowance={allowance} {...shared} /> : null}
      <div className="tui-offer-card__footer">
        <span className="tui-offer-card__total">{formatPlural(m.totalFor, offer.travelers.length, locale)}</span>
        {/* ADR 0008 §10: the one polite region, always rendered, holding only what changes. No hidden copy. */}
        <div id={pricingId} className="tui-offer-card__pricing" role="status">
          <span className="tui-offer-card__notice">{direction ? m[NOTICE[direction]] : null}</span>
          {/* Spaces between the parts, so the announced text keeps its word breaks. Flex drops them from layout. */}{' '}
          <Price
            value={offer.price}
            {...(state === 'repriced' ? { previous: offer.previousPrice } : {})}
            {...(state === 'expired' ? { expired: true } : {})}
            {...shared}
          />{' '}
          {state === 'expired' ? null : <AvailabilityBadge availability={offer.availability} {...shared} />}
        </div>
        {onSelectOffer ? (
          <button
            type="button"
            className="tui-offer-card__select"
            // Names the price and state, so 20 "Select" buttons differ and a disabled one says why.
            aria-describedby={pricingId}
            // Not `disabled`: that would drop focus to <body> if the state flips while the button has focus.
            aria-disabled={bookable ? undefined : 'true'}
            aria-pressed={selected}
            onClick={() => {
              if (bookable) onSelectOffer(offer);
            }}
          >
            {m.select}
          </button>
        ) : null}
      </div>
    </article>
  );
}
