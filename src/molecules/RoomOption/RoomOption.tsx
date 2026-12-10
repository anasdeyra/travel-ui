import { DEFAULT_LOCALE, formatMessage, formatMoney, formatPlaceLocalTime, formatPlural, mergeMessages, offerState, repriceDirection } from '@travel-ui/core';
import type { LocaleProps, PluralMessage, RoomOffer } from '@travel-ui/core';
import { useId } from 'react';
import type { ComponentPropsWithoutRef } from 'react';

import { AvailabilityBadge } from '../../atoms/AvailabilityBadge/AvailabilityBadge';
import type { AvailabilityBadgeMessages } from '../../atoms/AvailabilityBadge/AvailabilityBadge';
import { Price } from '../../atoms/Price/Price';
import type { PriceMessages } from '../../atoms/Price/Price';
import { Rating } from '../../atoms/Rating/Rating';
import type { RatingMessages } from '../../atoms/Rating/Rating';
import './RoomOption.css';

export type RoomOptionMessages = PriceMessages &
  AvailabilityBadgeMessages &
  RatingMessages & {
    roomOnly: string;
    breakfast: string;
    halfBoard: string;
    fullBoard: string;
    allInclusive: string;
    /** Refundable, with no deadline stated. Says nothing about fees: the data does not. */
    refundable: string;
    /** Free cancellation, stated by the provider with a deadline. Placeholder: `{date}`, the deadline in the hotel's local time. */
    freeCancellationUntil: string;
    nonRefundable: string;
    /** Placeholder: `{count}`, the maximum occupancy. */
    sleeps: PluralMessage;
    /** Label of the total price. Placeholder: `{count}`, the number of nights. */
    nights: PluralMessage;
    /** Placeholder: `{price}`, the per-night price. */
    perNight: string;
    /** A charge outside the total. Placeholders: `{price}`, `{label}` (the provider's text, may be empty). */
    extraCharge: string;
    /** Same text, in every locale, in OfferCard and RoomOption (`priceUp`, `priceDown`, `priceChanged`, `select`). */
    priceUp: string;
    priceDown: string;
    priceChanged: string;
    select: string;
    /** Spoken once while `loading`. */
    loading: string;
  };

type RoomOptionBase = Omit<ComponentPropsWithoutRef<'article'>, 'children' | 'onSelect'> &
  LocaleProps<RoomOptionMessages> & {
    /** ISO 8601 instant (offset or Z), compared with `offer.expiresAt`. Without it the offer never shows as expired. */
    now?: string | undefined;
    /** Renders the Select button. It is aria-disabled, and ignores clicks, when the offer is sold out or expired. */
    onSelectOffer?: ((offer: RoomOffer) => void) | undefined;
    selected?: boolean | undefined;
  };

/** `offer` is required unless `loading`: the placeholder needs no data. */
export type RoomOptionProps = RoomOptionBase &
  (
    | { offer: RoomOffer; loading?: false | undefined }
    | {
        /** Renders a same-layout placeholder (`aria-busy`, no live region) instead of the offer. */
        loading: true;
        offer?: undefined;
      }
  );

export const roomOptionDefaultMessages: Omit<RoomOptionMessages, keyof PriceMessages | keyof AvailabilityBadgeMessages | keyof RatingMessages> = {
  roomOnly: 'Room only',
  breakfast: 'Breakfast included',
  halfBoard: 'Half board',
  fullBoard: 'Full board',
  allInclusive: 'All inclusive',
  refundable: 'Refundable',
  freeCancellationUntil: 'Free cancellation until {date}',
  nonRefundable: 'Non-refundable',
  sleeps: { one: 'Sleeps {count}', other: 'Sleeps {count}' },
  nights: { one: 'Total for {count} night', other: 'Total for {count} nights' },
  perNight: '{price} per night',
  extraCharge: '+ {price} {label} not included',
  priceUp: 'Price went up',
  priceDown: 'Price went down',
  priceChanged: 'Price changed',
  select: 'Select',
  loading: 'Loading…',
};

/**
 * One room with one rate plan (ADR 0008). The pricing block is the card's only live region: a repriced or sold-out
 * offer is announced once. Charges outside the total are shown apart, never added.
 */
export function RoomOption({ offer, loading: _loading, now, onSelectOffer, selected, locale = DEFAULT_LOCALE, messages, className, ...rest }: RoomOptionProps) {
  const m = mergeMessages({ ...roomOptionDefaultMessages } as RoomOptionMessages, messages);
  const pricingId = useId();
  if (!offer) {
    // Same classes and font sizes as the loaded option (a rooms.refundable shape), so the swap moves nothing. No live region.
    const bone = (extra: string) => <span className={`tui-room-option__bone ${extra}`}>{' '}</span>;
    return (
      <article
        {...rest}
        className={className ? `tui-room-option ${className}` : 'tui-room-option'}
        data-state="loading"
        aria-busy="true"
      >
        <span className="tui-visually-hidden">{m.loading}</span>
        <div className="tui-room-option__details" aria-hidden="true">
          {bone('tui-room-option__bone--name')}
          {bone('tui-room-option__bone--note tui-room-option__meta')}
          {bone('tui-room-option__bone--rating')}
          {bone('tui-room-option__bone--note tui-room-option__board')}
          {bone('tui-room-option__bone--note tui-room-option__cancellation')}
        </div>
        <div className="tui-room-option__side" aria-hidden="true">
          <div className="tui-room-option__pricing">
            <span className="tui-room-option__notice" />
            {bone('tui-room-option__bone--price')}
            {bone('tui-room-option__bone--badge')}
          </div>
          {bone('tui-room-option__bone--note tui-room-option__note')}
          {bone('tui-room-option__bone--note tui-room-option__note')}
          <span className="tui-room-option__bone tui-room-option__bone--button">{' '}</span>
        </div>
      </article>
    );
  }
  const state = offerState(offer, now);
  const direction = state === 'repriced' ? repriceDirection(offer) : undefined;
  const { room, cancellation, board } = offer;
  const bookable = state === 'bookable' || state === 'repriced';
  const until = cancellation?.refundable && cancellation.freeUntil ? formatPlaceLocalTime(cancellation.freeUntil, 'dateTime', locale) : undefined;
  const perNight = offer.pricePerNight ? formatMoney(offer.pricePerNight, locale) : undefined;
  const excluded = (offer.priceBreakdown?.lines ?? []).filter((l) => l.excludedFromTotal);
  const notice = direction === 'up' ? m.priceUp : direction === 'down' ? m.priceDown : direction === 'changed' ? m.priceChanged : '';
  return (
    <article
      {...rest}
      className={className ? `tui-room-option ${className}` : 'tui-room-option'}
      data-state={state}
      data-reprice={direction}
      data-selected={selected ? '' : undefined}
    >
      <div className="tui-room-option__details">
        <p className="tui-room-option__name">{room.name}</p>
        {room.beds || room.maxOccupancy !== undefined ? (
          <p className="tui-room-option__meta">
            {room.beds ? <span>{room.beds}</span> : null}
            {room.maxOccupancy !== undefined ? <span>{formatPlural(m.sleeps, room.maxOccupancy, locale)}</span> : null}
          </p>
        ) : null}
        {offer.rating ? <Rating value={offer.rating} locale={locale} messages={messages} /> : null}
        {board && m[board] ? <p className="tui-room-option__board">{m[board]}</p> : null}
        {cancellation ? (
          <p className="tui-room-option__cancellation" data-refundable={cancellation.refundable ? '' : undefined}>
            {!cancellation.refundable ? m.nonRefundable : until ? formatMessage(m.freeCancellationUntil, { date: until }, locale) : m.refundable}
          </p>
        ) : null}
      </div>
      <div className="tui-room-option__side">
        <div id={pricingId} className="tui-room-option__pricing" role="status">
          <span className="tui-room-option__notice">{notice}</span>
          {/* Spaces between the parts, so the announced text keeps its word breaks. Flex drops them from layout. */}{' '}
          <Price value={offer.price} previous={direction ? offer.previousPrice : undefined} expired={state === 'expired'} locale={locale} messages={messages} />{' '}
          {state === 'expired' ? null : <AvailabilityBadge availability={offer.availability} locale={locale} messages={messages} />}
        </div>
        {perNight ? <p className="tui-room-option__note">{formatMessage(m.perNight, { price: perNight }, locale)}</p> : null}
        {offer.nights !== undefined ? <p className="tui-room-option__note">{formatPlural(m.nights, offer.nights, locale)}</p> : null}
        {excluded.map((line, i) => (
          <p key={i} className="tui-room-option__note">
            {formatMessage(m.extraCharge, { price: formatMoney(line.amount, locale) ?? line.amount.amount, label: line.label ?? '' }, locale).replace(/ {2,}/g, ' ')}
          </p>
        ))}
        {onSelectOffer ? (
          <button
            type="button"
            className="tui-room-option__select"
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
