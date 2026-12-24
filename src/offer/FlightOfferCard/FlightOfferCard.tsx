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
import { HoverTip } from '../../shared/HoverTip';
import { Icon, SpecGroup, type Spec, type SpecDetail } from '../../shared/Specs';
import { cabinSpecs, segmentRoute } from '../../itinerary/ItineraryTimeline/cabin';
import { DEFAULT_MESSAGES as ITINERARY_MESSAGES, ItineraryTimeline, type ItineraryTimelineMessages } from '../../itinerary/ItineraryTimeline/ItineraryTimeline';
import { PriceBreakdown, type PriceBreakdownMessages } from '../PriceBreakdown/PriceBreakdown';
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
const legRisks = (leg: Leg) => {
  const connections = leg.segments.slice(1).map((s, i) => describeConnection(leg.segments[i]!, s, leg.connections?.[i]));
  const found = {
    selfTransfer: connections.some((c) => c.selfTransfer),
    shortConnection: connections.some((c) => c.short),
    airportChange: connections.some((c) => c.airportChange),
    overnight: connections.some((c) => c.overnight),
  };
  return RISKS.filter((risk) => found[risk]);
};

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
  // Closed in both views (ADR 0012). The fold reports back, so find-in-page keeps the button right.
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
  const bagSpecs = (segments: readonly Segment[]): { specs: Spec[]; title: string; detail: SpecDetail | undefined } => {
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
    return { specs, title: m.bagsTitle, detail };
  };

  const { fareBrand } = offer;
  // Fare rules are money facts: their words show, with a shape for included, fee or not allowed.
  const rules = [
    fareBrand?.change && { icon: 'change' as const, rule: fareBrand.change, label: m[CHANGE[fareBrand.change]] },
    fareBrand?.refund && { icon: 'refund' as const, rule: fareBrand.refund, label: m[REFUND[fareBrand.refund]] },
  ].filter((rule) => !!rule);
  // One summary for the whole Offer, beside the price. The warning's tip lists the risks of each Leg and the seats left.
  const segments = offer.legs.flatMap((leg) => leg.segments);
  const risksByLeg = offer.legs.map((leg) => ({ leg, risks: legRisks(leg) })).filter((l) => l.risks.length);
  const risks = RISKS.filter((risk) => risksByLeg.some((l) => l.risks.includes(risk)));
  // One summary for the whole Offer: the flight details in the fold give each flight's own values.
  const cabin = cabinSpecs(segments, it, locale);
  const excluded = [...(offer.priceBreakdown?.lines ?? []), ...(offer.priceBreakdown?.travelerTypes ?? []).flatMap((t) => t.lines ?? [])].filter(
    (line) => line.excludedFromTotal,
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
    const via = leg.segments.slice(0, -1).map((s) => s.arrival.location.iataCode);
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
    const code = first.marketingCarrier.iataCode;
    const flownBy = [carriers.join(', '), ...operators.map((carrier) => formatMessage(m.operatedBy, { carrier }, locale))];
    return (
      <li className="tui-fo-leg" key={leg.id}>
        <span className="tui-fo-logo" aria-hidden="true">
          {code}
          {/* shortcut: always the light mark on a light tile; add ADR 0005's dark-file swap when the logo code lists exist. */}
          {logoBaseUrl === undefined ? null : <img src={`${logoBaseUrl}${code}.svg`} alt="" loading="lazy" onError={(e) => e.currentTarget.remove()} />}
        </span>
        <div className="tui-fo-journey">
          <p>
            <span className="tui-fo-time">{time(first.departure.time)}</span>
            {place(first.departure)}
          </p>
          <div className="tui-fo-path">
            {minutes === undefined ? null : <p className="tui-fo-muted">{formatDuration(minutes, locale)}</p>}
            <span className="tui-fo-line" aria-hidden="true">
              {via.map((code, i) => (
                <i key={i} />
              ))}
            </span>
            <p className="tui-fo-muted">{stops ? `${formatPlural(m.stops, stops, locale)} · ${via.join(', ')}` : m.nonstop}</p>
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
        <p className="tui-fo-meta tui-fo-muted">
          {flownBy.map((part, i) => (
            <Fragment key={part}>
              <span>
                {part}
                {i < flownBy.length - 1 ? ' ·' : null}
              </span>{' '}
            </Fragment>
          ))}
        </p>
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
          <ul className="tui-fo-legs">{offer.legs.map(summary)}</ul>
        </div>
        <div className="tui-fo-buy">
          <div className="tui-fo-price-row">
            <p className="tui-fo-price" id={priceId}>
              {money(offer.price)}
            </p>
            {moved ? (
              <p className="tui-fo-moved">
                <span aria-hidden="true">{moved === 'up' ? '↑ ' : moved === 'down' ? '↓ ' : ''}</span>
                {m[PRICE[moved]]}
              </p>
            ) : null}
          </div>
          {excluded.map((line, i) => (
            <p className="tui-fo-muted" key={i}>
              {formatMessage(m.notIncluded, { amount: money(line.amount) }, locale)}
            </p>
          ))}
          <div className="tui-specs tui-fo-summary">
            {risks.length || seats ? (
              <HoverTip
                className="tui-spec-group tui-fo-warning"
                label={[...risks.map((risk) => m[risk]), seats].filter(Boolean).join(' · ')}
                tip={
                  <ul className="tui-fo-risk-list">
                    {risksByLeg.map((l) => (
                      <li key={l.leg.id}>
                        <strong>{route(l.leg)}</strong>
                        <ul>
                          {l.risks.map((risk) => (
                            <li key={risk}>{m[risk]}</li>
                          ))}
                        </ul>
                      </li>
                    ))}
                    {seats ? <li>{seats}</li> : null}
                  </ul>
                }
              >
                <Icon name="warning" />
              </HoverTip>
            ) : null}
            <SpecGroup {...bagSpecs(segments)} />
            <SpecGroup specs={cabin.specs} caption={cabin.detail?.caption} variesTag={it.variesTag} />
          </div>
          {fareBrand ? (
            <div className="tui-fo-fare">
              <p className="tui-fo-strong">{fareBrand.name}</p>
              <ul>
                {rules.map(({ icon, rule, label }) => (
                  <li key={icon} data-rule={rule}>
                    <Icon name={icon} />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {status ? <p className="tui-fo-status">{status}</p> : null}
          <div className="tui-fo-actions">
            {onSelect ? (
              <button type="button" className="tui-fo-select" disabled={blocked} aria-describedby={priceId} onClick={() => onSelect(offer)}>
                {m.select}
              </button>
            ) : null}
            <button type="button" className="tui-fo-more" aria-label={m.details} title={m.details} aria-expanded={open} aria-controls={foldId} onClick={() => setOpen(!open)}>
              <span className="tui-fo-chevron" aria-hidden="true" />
            </button>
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
