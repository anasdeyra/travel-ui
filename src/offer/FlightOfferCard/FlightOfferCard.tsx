import { Fragment, useId, useState, type HTMLAttributes, type ReactNode } from 'react';
import {
  DEFAULT_LOCALE,
  dayOffset,
  describeConnection,
  elapsedMinutes,
  formatDayOffset,
  formatDuration,
  formatFlightNumber,
  formatMessage,
  formatMoney,
  formatPlaceLocalTime,
  formatPlural,
  mergeMessages,
  offerState,
  parseIsoDuration,
  repriceDirection,
  type AudienceProps,
  type BagQuantity,
  type FareRule,
  type FlightOffer,
  type Leg,
  type LocaleProps,
  type Money,
  type PluralMessage,
  type Segment,
} from '@travel-ui/core';
import { Button } from '../../shared/Button';
import { HoverTip } from '../../shared/HoverTip';
import { Icon } from '../../shared/Icon';
import { SpecGroup, type Spec, type SpecDetail } from '../../shared/Specs';
import { cabinSpecs, segmentRoute } from '../../itinerary/ItineraryTimeline/cabin';
import { DEFAULT_MESSAGES as ITINERARY_MESSAGES, ItineraryTimeline, type ItineraryTimelineMessages } from '../../itinerary/ItineraryTimeline/ItineraryTimeline';
import { PriceBreakdown, type PriceBreakdownMessages } from '../PriceBreakdown/PriceBreakdown';
import '../../shared/controls.css';
import './FlightOfferCard.css';

export interface FlightOfferCardMessages {
  /** `{route}` and `{price}` name the card for screen readers. */
  cardName: string;
  nonstop: string;
  stops: PluralMessage;
  selfTransfer: string;
  shortConnection: string;
  airportChange: string;
  overnight: string;
  operatedBy: string;
  carryOn: PluralMessage;
  bagsTitle: string;
  noCarryOn: string;
  checked: PluralMessage;
  noChecked: string;
  changeIncluded: string;
  changeWithFee: string;
  changeNotAllowed: string;
  refundIncluded: string;
  refundWithFee: string;
  refundNotAllowed: string;
  notIncluded: string;
  seatsLeft: PluralMessage;
  onRequest: string;
  soldOut: string;
  expired: string;
  priceUp: string;
  priceDown: string;
  priceChanged: string;
  select: string;
  details: string;
}

export const DEFAULT_MESSAGES: FlightOfferCardMessages = {
  cardName: '{route}, {price}',
  nonstop: 'Nonstop',
  stops: { one: '{count} stop', other: '{count} stops' },
  selfTransfer: 'Self-transfer',
  shortConnection: 'Short connection',
  airportChange: 'Change of airport',
  overnight: 'Overnight connection',
  operatedBy: 'Operated by {carrier}',
  carryOn: { one: '{count} carry-on', other: '{count} carry-ons' },
  bagsTitle: 'Bags per traveler',
  noCarryOn: 'No carry-on',
  checked: { one: '{count} checked bag', other: '{count} checked bags' },
  noChecked: 'No checked bag',
  changeIncluded: 'Free changes',
  changeWithFee: 'Changes for a fee',
  changeNotAllowed: 'No changes',
  refundIncluded: 'Free refund',
  refundWithFee: 'Refund for a fee',
  refundNotAllowed: 'No refund',
  notIncluded: 'Plus {amount} not included',
  seatsLeft: { one: '{count} seat left', other: '{count} seats left' },
  onRequest: 'On request',
  soldOut: 'Sold out',
  expired: 'Offer expired',
  priceUp: 'Price went up',
  priceDown: 'Price went down',
  priceChanged: 'Price changed',
  select: 'Select',
  details: 'Flight details',
};

const CHANGE = { included: 'changeIncluded', withFee: 'changeWithFee', notAllowed: 'changeNotAllowed' } as const satisfies Record<FareRule, string>;
const REFUND = { included: 'refundIncluded', withFee: 'refundWithFee', notAllowed: 'refundNotAllowed' } as const satisfies Record<FareRule, string>;
const RISKS = ['selfTransfer', 'shortConnection', 'airportChange', 'overnight'] as const;
const PRICE = { up: 'priceUp', down: 'priceDown', changed: 'priceChanged' } as const;
const ARROW = { up: '↑', down: '↓', changed: '↕' } as const;

export interface FlightOfferCardProps extends AudienceProps, LocaleProps<FlightOfferCardMessages>, Omit<HTMLAttributes<HTMLElement>, 'children' | 'onSelect'> {
  offer: FlightOffer;
  /** Absent: no Select button. */
  onSelect?: ((offer: FlightOffer) => void) | undefined;
  /** The app's ranking labels ("Cheapest"). */
  badges?: ReactNode;
  /** The app's own controls (save, share, compare). */
  actions?: ReactNode;
  /** ISO 8601 instant used to tell an expired Offer. Absent: nothing expires. */
  now?: string | undefined;
  /** Folder with `{IATA}.svg` carrier logos (ADR 0005). Absent: the carrier code shows. */
  logoBaseUrl?: string | undefined;
  itineraryMessages?: Partial<ItineraryTimelineMessages> | undefined;
  priceMessages?: Partial<PriceBreakdownMessages> | undefined;
}

const ends = (leg: Leg) => [leg.segments[0], leg.segments[leg.segments.length - 1]!] as const;
const route = (leg: Leg) => `${ends(leg)[0].departure.location.iataCode}–${ends(leg)[1].arrival.location.iataCode}`;
const unique = <T,>(list: readonly T[]) => [...new Set(list)];
// Each Connection of a Leg with its risks, in RISKS order.
const connectionRisks = (leg: Leg) =>
  leg.segments.slice(1).map((next, i) => {
    const landing = leg.segments[i]!.arrival.location.iataCode;
    const takeoff = next.departure.location.iataCode;
    const found = describeConnection(leg.segments[i]!, next, leg.connections?.[i]);
    const flags = { selfTransfer: found.selfTransfer, shortConnection: found.short, airportChange: found.airportChange, overnight: found.overnight };
    return {
      // Where the Stop is. An airport change names both ends, and may only wrap after the arrow.
      at:
        landing === takeoff ? (
          landing
        ) : (
          <>
            {landing}→<wbr />
            {takeoff}
          </>
        ),
      risks: RISKS.filter((risk) => flags[risk]),
    };
  });

/** One FlightOffer as a result row: each Leg, then the price with what it includes and its risks, and the full Offer in a fold. */
export function FlightOfferCard({
  offer,
  onSelect,
  badges,
  actions,
  now,
  logoBaseUrl,
  itineraryMessages,
  priceMessages,
  audience = 'traveler',
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: FlightOfferCardProps) {
  const m = mergeMessages(DEFAULT_MESSAGES, messages);
  // Cabin, Amenity and "not stated" words live with the timeline, so one override covers the row and the fold.
  const it = mergeMessages(ITINERARY_MESSAGES, itineraryMessages);
  const agent = audience === 'agent';
  const priceId = useId();
  const foldId = useId();
  // Closed in both views. The fold reports back, so find-in-page keeps the button right.
  const [open, setOpen] = useState(false);
  const money = (value: Money) => formatMoney(value, locale) ?? `${value.amount} ${value.currency}`;
  const state = offerState(offer, now);
  const moved = state === 'repriced' ? repriceDirection(offer) : undefined;
  const blocked = state === 'soldOut' || state === 'expired';
  const status = state === 'soldOut' ? m.soldOut : state === 'expired' ? m.expired : offer.availability.status === 'onRequest' ? m.onRequest : undefined;
  // Seats left is a warning, beside the risks. An Offer that cannot be booked has none.
  const seats = !blocked && offer.availability.status === 'limited' ? formatPlural(m.seatsLeft, offer.availability.remaining, locale) : undefined;

  // Bags per Segment and Traveler. An allowance with no scope covers all. Unsent stays unknown: never "no bag".
  const travelerIds = offer.travelers.length ? offer.travelers.map((t) => t.id) : [''];
  const allowance = (segment: Segment, travelerId: string, kind: 'carryOn' | 'checked'): BagQuantity | undefined =>
    offer.baggage?.find((b) => b[kind] && (b.segmentIds?.includes(segment.id) ?? true) && (b.travelerIds?.includes(travelerId) ?? true))?.[kind];
  const bagLabel = (kind: 'carryOn' | 'checked', bag: BagQuantity | undefined) =>
    bag && (bag.quantity === 0 ? m[kind === 'carryOn' ? 'noCarryOn' : 'noChecked'] : formatPlural(m[kind], bag.quantity, locale));
  // The lowest count per kind stands for the Segments; the detail lists each when they differ.
  const bagSpecs = (segments: readonly Segment[]): { specs: Spec[]; title: string; detail: SpecDetail | undefined; variesTag: string } => {
    const specs = (['carryOn', 'checked'] as const).flatMap((kind): Spec[] => {
      const all = segments.flatMap((segment) => travelerIds.map((id) => allowance(segment, id, kind)));
      const [lowest] = all.filter((bag) => bag !== undefined).sort((a, b) => a.quantity - b.quantity);
      // An unsent allowance is unknown, so only "no bag" may stand for a Segment that sent nothing.
      if (!lowest || (all.includes(undefined) && lowest.quantity > 0)) return [];
      return [
        {
          key: kind,
          icon: kind,
          label: bagLabel(kind, lowest)!,
          count: lowest.quantity,
          state: lowest.quantity === 0 ? 'none' : undefined,
          varies: all.some((bag) => bag?.quantity !== lowest.quantity),
        },
      ];
    });
    const sent = (segment: Segment, id: string) =>
      (['carryOn', 'checked'] as const).flatMap((kind): Spec[] => {
        const bag = allowance(segment, id, kind);
        return bag ? [{ key: kind, icon: kind, label: bagLabel(kind, bag)!, state: bag.quantity === 0 ? 'none' : undefined }] : [];
      });
    // Travelers with the same bags share one set.
    const sets = (segment: Segment) => [...new Map(travelerIds.map((id) => sent(segment, id)).map((set) => [set.map((spec) => spec.label).join(), set])).values()];
    const detail = specs.some((spec) => spec.varies)
      ? { caption: it.varies, notStated: it.notStated, flights: segments.map((segment) => ({ route: segmentRoute(segment), sets: sets(segment) })) }
      : undefined;
    return { specs, title: m.bagsTitle, detail, variesTag: it.variesTag };
  };

  const { fareBrand } = offer;
  // Fare rules are money facts: their words show, with a shape for included, fee or not allowed.
  const rules = [
    fareBrand?.change && { icon: 'change' as const, rule: fareBrand.change, label: m[CHANGE[fareBrand.change]] },
    fareBrand?.refund && { icon: 'refund' as const, rule: fareBrand.refund, label: m[REFUND[fareBrand.refund]] },
  ].filter((rule) => !!rule);
  const segments = offer.legs.flatMap((leg) => leg.segments);
  // One summary for the whole Offer: the flight details in the fold give each flight's own values.
  const cabin = cabinSpecs(segments, it, locale);
  // The cabin is a word on the fare line; the Amenities stay shapes.
  const cabinClass = cabin.specs.find((spec) => spec.key === 'cabin');
  const amenities = cabin.specs.filter((spec) => spec !== cabinClass);
  const excluded = [...(offer.priceBreakdown?.lines ?? []), ...(offer.priceBreakdown?.travelerTypes ?? []).flatMap((t) => t.lines ?? [])].filter(
    (line) => line.excludedFromTotal,
  );

  // Bags and Amenities of the whole Offer. A one-way on a wide card has room for them under its Leg, so CSS shows one of the two places.
  const oneWay = offer.legs.length === 1;
  const included = (place: string) => (
    <div className={`tui-specs tui-fo-summary ${place}`}>
      <SpecGroup {...bagSpecs(segments)} overlap />
      <SpecGroup specs={amenities} caption={amenities.some((spec) => spec.varies) ? cabin.detail?.caption : undefined} variesTag={it.variesTag} />
    </div>
  );

  // One airline on every flight: its logo and name show once, above the Legs.
  const brand = unique(segments.map((s) => s.marketingCarrier.iataCode)).length === 1 ? segments[0]!.marketingCarrier : undefined;
  const logo = (code: string) => (
    <span className="tui-fo-logo" aria-hidden="true">
      {code}
      {/* shortcut: always the light mark on a light tile; add ADR 0005's dark-file swap when the logo code lists exist. */}
      {logoBaseUrl === undefined ? null : <img src={`${logoBaseUrl}${code}.svg`} alt="" loading="lazy" onError={(e) => e.currentTarget.remove()} />}
    </span>
  );

  const time = (value: Segment['departure']['time']) => formatPlaceLocalTime(value, 'time', locale) ?? value.dateTime;
  const number = (s: Segment) => formatFlightNumber(s.marketingCarrier.iataCode, s.marketingFlightNumber);

  // The airport and the date of one end, under its time.
  const place = ({ location, time: at }: Segment['departure']) => {
    const date = formatPlaceLocalTime(at, 'date', locale);
    return (
      <span className="tui-fo-muted">
        {location.iataCode}
        {date ? (
          <>
            <span className="tui-fo-sep"> · </span>
            <span className="tui-fo-date">{date}</span>
          </>
        ) : null}
      </span>
    );
  };

  const summary = (leg: Leg) => {
    const [first, last] = ends(leg);
    const offset = dayOffset(first.departure.time, last.arrival.time);
    const minutes = (leg.duration === undefined ? undefined : parseIsoDuration(leg.duration)) ?? elapsedMinutes(first.departure.time, last.arrival.time);
    const stops = leg.segments.length - 1;
    const connections = connectionRisks(leg);
    const risky = connections.filter((c) => c.risks.length);
    const carriers = unique(
      leg.segments.map((s) => (agent ? number(s) : (s.marketingCarrier.name ?? s.marketingCarrier.iataCode))),
    );
    const operators = unique(
      leg.segments.flatMap((s) =>
        s.operatingCarrier && s.operatingCarrier.iataCode !== s.marketingCarrier.iataCode
          ? [agent ? s.operatingCarrier.iataCode : (s.operatingCarrier.name ?? s.operatingCarrier.iataCode)]
          : [],
      ),
    );
    // The header already names the one airline, so the traveler view does not repeat it on each Leg.
    const flownBy = [...(brand && !agent ? [] : [carriers.join(', ')]), ...operators.map((carrier) => formatMessage(m.operatedBy, { carrier }, locale))];
    return (
      <li className="tui-fo-leg" key={leg.id}>
        <div className="tui-fo-journey">
          <p>
            <span className="tui-fo-time">{time(first.departure.time)}</span>
            {place(first.departure)}
          </p>
          <div className="tui-fo-path" data-risk={risky.length ? '' : undefined}>
            {minutes === undefined ? null : <p className="tui-fo-muted">{formatDuration(minutes, locale)}</p>}
            <span className="tui-fo-line" aria-hidden="true">
              {connections.map((c, at) => (c.risks.length ? <Icon key={at} name="warning" /> : <i key={at} />))}
            </span>
            <p className="tui-fo-muted tui-fo-stops">
              {stops ? (
                <>
                  <span>{formatPlural(m.stops, stops, locale)} ·</span>{' '}
                  {connections.map((c, at) => (
                    <Fragment key={at}>
                      <span>
                        {c.at}
                        {at < connections.length - 1 ? ',' : null}
                      </span>{' '}
                    </Fragment>
                  ))}
                </>
              ) : (
                m.nonstop
              )}
            </p>
            {/* Over the whole path, so the Stop is easy to tap. */}
            {risky.length ? (
              <HoverTip
                className="tui-fo-stop-risk"
                label={unique(risky.flatMap((c) => c.risks))
                  .map((risk) => m[risk])
                  .join(' · ')}
                tip={
                  <ul className="tui-fo-risk-list">
                    {risky.map((c, at) => (
                      <li key={at}>
                        <strong>{c.at}</strong>
                        <ul>
                          {c.risks.map((risk) => (
                            <li key={risk}>{m[risk]}</li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                }
              >
                {null}
              </HoverTip>
            ) : null}
          </div>
          <p>
            <span className="tui-fo-time">
              {time(last.arrival.time)}
              {offset ? <sup>{formatDayOffset(offset, locale)}</sup> : null}
            </span>
            {place(last.arrival)}
          </p>
        </div>
        {/* One line while it fits. The dot stays with the part before it, so no line starts with one. */}
        {flownBy.length ? (
          <p className="tui-fo-muted tui-fo-meta">
            {brand ? null : logo(first.marketingCarrier.iataCode)}
            {flownBy.map((part, i) => (
              <Fragment key={part}>
                <span>
                  {part}
                  {i < flownBy.length - 1 ? ' ·' : null}
                </span>{' '}
              </Fragment>
            ))}
          </p>
        ) : null}
      </li>
    );
  };

  return (
    <article
      {...rest}
      className={['tui-flight-offer', className].filter(Boolean).join(' ')}
      data-audience={audience}
      data-state={state}
      aria-label={formatMessage(m.cardName, { route: offer.legs.map(route).join(', '), price: money(offer.price) }, locale)}
    >
      <div className="tui-fo-top">
        <div className="tui-fo-main">
          {badges || actions ? (
            <div className="tui-fo-slots">
              <div>{actions}</div>
              <div>{badges}</div>
            </div>
          ) : null}
          {brand ? (
            <p className="tui-fo-brand">
              {logo(brand.iataCode)}
              <span className="tui-fo-strong">{brand.name ?? brand.iataCode}</span>
              {fareBrand ? (
                <>
                  <span className="tui-fo-muted tui-fo-brand-fare" aria-hidden="true">
                    ·
                  </span>
                  <span className="tui-fo-brand-fare">{fareBrand.name}</span>
                </>
              ) : null}
            </p>
          ) : null}
          <ul className="tui-fo-legs">{offer.legs.map(summary)}</ul>
          {oneWay ? included('tui-fo-summary-legs') : null}
        </div>
        <div className="tui-fo-buy">
          <div className="tui-fo-price-row">
            <p className="tui-fo-price" id={priceId} data-moved={moved}>
              {/* The arrow and the colour show a reprice; the words are for screen readers. */}
              {moved ? (
                <>
                  <span className="tui-fo-arrow" aria-hidden="true" title={m[PRICE[moved]]}>
                    {ARROW[moved]}{' '}
                  </span>
                  <span className="tui-visually-hidden">{m[PRICE[moved]]}</span>
                </>
              ) : null}
              {money(offer.price)}
            </p>
            {seats ? <p className="tui-fo-seats">{seats}</p> : null}
          </div>
          {excluded.map((line, i) => (
            <p className="tui-fo-muted" key={i}>
              {formatMessage(m.notIncluded, { amount: money(line.amount) }, locale)}
            </p>
          ))}
          {included(oneWay ? 'tui-fo-summary-moves' : '')}
          {cabinClass || fareBrand ? (
            <div className="tui-fo-fare">
              {cabinClass ? (
                <p>
                  {cabinClass.label}
                  {/* A mixed Offer shows its lowest cabin, so it says so. */}
                  {cabinClass.varies ? <span className="tui-fo-muted"> {it.variesTag}</span> : null}
                </p>
              ) : null}
              {fareBrand ? (
                <>
                  {/* The airline row names the fare family. Without that row, or on a phone, it is named here: CSS shows one of the two. */}
                  <p className={brand ? 'tui-fo-strong tui-fo-fare-name' : 'tui-fo-strong'}>{fareBrand.name}</p>
                  <ul>
                    {rules.map(({ icon, rule, label }) => (
                      <li key={icon} data-rule={rule}>
                        <Icon name={icon} />
                        {label}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          ) : null}
          {status ? <p className="tui-fo-status">{status}</p> : null}
          <div className="tui-fo-actions tui-controls">
            {onSelect ? (
              <Button variant="primary" disabled={blocked} aria-describedby={priceId} onClick={() => onSelect(offer)}>
                {m.select}
              </Button>
            ) : null}
            <Button variant="icon" aria-label={m.details} title={m.details} aria-expanded={open} aria-controls={foldId} onClick={() => setOpen(!open)}>
              <Icon name="down" />
            </Button>
          </div>
        </div>
      </div>
      <details className="tui-fo-details" id={foldId} open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
        {/* The button beside Select is the toggle. Without a summary the browser would draw its own. */}
        <summary hidden />
        <div className="tui-fo-fold">
          {offer.legs.map((leg) => (
            <section key={leg.id}>
              <h4 className="tui-fo-strong">{route(leg)}</h4>
              <ItineraryTimeline
                leg={leg}
                audience={audience}
                locale={locale}
                messages={itineraryMessages}
                segmentExtra={(segment) => <SpecGroup {...bagSpecs([segment])} />}
              />
            </section>
          ))}
          <PriceBreakdown breakdown={offer.priceBreakdown} total={offer.price} audience={audience} locale={locale} messages={priceMessages} />
        </div>
      </details>
    </article>
  );
}
