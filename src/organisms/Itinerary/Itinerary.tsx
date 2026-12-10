import { DEFAULT_LOCALE, formatMessage, mergeMessages, tripKind } from '@travel-ui/core';
import type { BaggageAllowance as BaggageAllowanceData, FlightOffer, LocaleProps } from '@travel-ui/core';
import { Fragment } from 'react';
import type { ComponentPropsWithoutRef } from 'react';

import { BaggageAllowance } from '../../atoms/BaggageAllowance/BaggageAllowance';
import type { BaggageAllowanceMessages } from '../../atoms/BaggageAllowance/BaggageAllowance';
import { LegSummary } from '../../molecules/LegSummary/LegSummary';
import type { LegSummaryMessages } from '../../molecules/LegSummary/LegSummary';
import { PriceBreakdown } from '../../molecules/PriceBreakdown/PriceBreakdown';
import type { PriceBreakdownMessages } from '../../molecules/PriceBreakdown/PriceBreakdown';
import { TravelerRow } from '../../molecules/TravelerRow/TravelerRow';
import type { TravelerRowMessages } from '../../molecules/TravelerRow/TravelerRow';
import './Itinerary.css';

/** One flat set: the keys of every component Itinerary composes, plus its own. Shared keys keep one meaning. */
export type ItineraryMessages = LegSummaryMessages &
  TravelerRowMessages &
  BaggageAllowanceMessages &
  PriceBreakdownMessages & {
    /** Heading of the first Leg of a round trip or open-jaw trip, and of a one-way Leg. */
    outbound: string;
    /** Heading of the second Leg of a round trip or open-jaw trip. */
    inbound: string;
    /** Heading of a Leg of a multi-city trip. Placeholder: `{index}` (1-based). */
    legHeading: string;
    /** Heading of the Travelers list. */
    travelersHeading: string;
    /** Heading of the baggage list. */
    baggageHeading: string;
    /** Label of an allowance that applies to one Segment. Placeholders: `{from}` and `{to}` (IATA codes). */
    route: string;
    /** Spoken while the Itinerary loads. */
    loading: string;
  };

export type ItineraryProps = Omit<ComponentPropsWithoutRef<'section'>, 'children'> &
  LocaleProps<ItineraryMessages> & {
    /** Where the logo files are served, passed to every LegSummary. Default '/carriers/'. Must end with '/'. */
    logoBaseUrl?: string | undefined;
    /** Level of the Leg, Travelers and baggage headings. Default 3. */
    headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
  } & (
    | {
        /** Normalized FlightOffer: Legs, Travelers, baggage, price and its breakdown. */
        offer: FlightOffer;
        loading?: false | undefined;
      }
    | {
        /** A same-layout placeholder: `aria-busy`, one hidden "Loading…" and no live region. */
        loading: true;
        offer?: undefined;
      }
  );

// Only the keys this component renders itself: the composed components merge their own defaults.
const ownDefaults = (): Pick<ItineraryMessages, 'outbound' | 'inbound' | 'legHeading' | 'travelersHeading' | 'baggageHeading' | 'route' | 'loading'> => ({
  outbound: 'Outbound',
  inbound: 'Return',
  legHeading: 'Flight {index}',
  travelersHeading: 'Travelers',
  baggageHeading: 'Baggage',
  route: '{from} – {to}',
  loading: 'Loading…',
});

/** A text-sized bone: a space in the real text's classes, painted by CSS. Hidden from assistive technology with its parent. */
const bone = (className: string) => <span className={`tui-itinerary__bone ${className}`}>{'\u00a0'}</span>;

/**
 * A whole FlightOffer for checkout or confirmation: every Leg with its Connections, the Travelers, baggage scoped to a
 * Traveler or a Segment, and the price breakdown. Native disclosures give the keyboard model. No state, no clock reads.
 */
export function Itinerary({
  offer,
  loading,
  headingLevel = 3,
  logoBaseUrl,
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: ItineraryProps) {
  const m = mergeMessages(ownDefaults(), messages);
  const Heading = `h${headingLevel}` as 'h3';
  const root = className ? `tui-itinerary ${className}` : 'tui-itinerary';
  if (loading || !offer) {
    return (
      <section {...rest} className={root} aria-busy="true" data-state="loading">
        <span className="tui-visually-hidden">{m.loading}</span>
        <div aria-hidden="true" className="tui-itinerary__stack">
          {['leg', 'travelers', 'baggage'].map((kind) => (
            <div key={kind} className="tui-itinerary__group">
              <div className="tui-itinerary__heading">{bone('tui-itinerary__bone--heading')}</div>
              <div className={`tui-itinerary__placeholder tui-itinerary__placeholder--${kind}`}>{bone('')}</div>
            </div>
          ))}
        </div>
      </section>
    );
  }
  const shared = { locale, ...(messages ? { messages } : {}) };
  const kind = tripKind(offer.legs);
  const paired = kind === 'roundTrip' || kind === 'openJaw';
  const legTitle = (i: number) =>
    paired || offer.legs.length === 1 ? (i === 0 ? m.outbound : m.inbound) : formatMessage(m.legHeading, { index: i + 1 }, locale);
  const bags = offer.baggage ?? [];
  const scoped = (b: BaggageAllowanceData) => Boolean(b.travelerIds?.length);
  const whole = bags.filter((b) => !b.travelerIds?.length && !b.segmentIds?.length);
  const segmentCodes = new Map(
    offer.legs.flatMap((leg) => leg.segments.map((s) => [s.id, { from: s.departure.location.iataCode, to: s.arrival.location.iataCode }] as const)),
  );
  // One entry per (allowance, Segment): a Segment-scoped allowance with no Traveler scope.
  const bySegment = bags.filter((b) => !scoped(b)).flatMap((b) => (b.segmentIds ?? []).flatMap((id) => (segmentCodes.has(id) ? [{ b, id }] : [])));
  const routeOf = (b: BaggageAllowanceData) =>
    (b.segmentIds ?? []).flatMap((id) => (segmentCodes.has(id) ? [formatMessage(m.route, segmentCodes.get(id)!, locale)] : [])).join(', ');
  const brand = offer.fareBrand?.name.trim();
  return (
    <section {...rest} className={root} data-state="loaded">
      {brand ? <p className="tui-itinerary__brand">{brand}</p> : null}
      {offer.legs.map((leg, i) => (
        <div key={leg.id} className="tui-itinerary__group">
          <Heading className="tui-itinerary__heading">{legTitle(i)}</Heading>
          <LegSummary leg={leg} defaultOpen {...shared} {...(logoBaseUrl ? { logoBaseUrl } : {})} />
        </div>
      ))}
      <div className="tui-itinerary__group">
        <Heading className="tui-itinerary__heading">{m.travelersHeading}</Heading>
        <ul role="list" className="tui-itinerary__list">
          {offer.travelers.map((t, i) => (
            <li key={t.id} className="tui-itinerary__item">
              <TravelerRow traveler={t} index={i + 1} {...shared} />
              {bags
                .filter((b) => b.travelerIds?.includes(t.id))
                .map((b, j) => (
                  <Fragment key={j}>
                    {/* An allowance scoped to this Traveler and some Segments keeps its Segment scope. */}
                    {routeOf(b) ? <span className="tui-itinerary__route">{routeOf(b)}</span> : null}
                    <BaggageAllowance className="tui-itinerary__bags" allowance={b} {...shared} />
                  </Fragment>
                ))}
            </li>
          ))}
        </ul>
      </div>
      {whole.length || bySegment.length ? (
        <div className="tui-itinerary__group">
          <Heading className="tui-itinerary__heading">{m.baggageHeading}</Heading>
          <ul role="list" className="tui-itinerary__list">
            {whole.map((b, j) => (
              <li key={`w${j}`} className="tui-itinerary__item">
                <BaggageAllowance className="tui-itinerary__bags" allowance={b} {...shared} />
              </li>
            ))}
            {bySegment.map(({ b, id }, j) => (
              <li key={`s${j}`} className="tui-itinerary__item">
                <span className="tui-itinerary__route">{formatMessage(m.route, segmentCodes.get(id)!, locale)}</span>
                <BaggageAllowance className="tui-itinerary__bags" allowance={b} {...shared} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {offer.priceBreakdown ? <PriceBreakdown offer={offer} {...shared} /> : null}
    </section>
  );
}
