import type { HTMLAttributes, ReactNode } from 'react';
import {
  DEFAULT_LOCALE,
  dayOffset,
  describeConnection,
  elapsedMinutes,
  formatDayOffset,
  formatDuration,
  formatFlightNumber,
  formatMessage,
  formatPlaceLocalTime,
  mergeMessages,
  parseIsoDuration,
  type AudienceProps,
  type Connection,
  type Leg,
  type LocaleProps,
  type Segment,
  type SegmentEndpoint,
} from '@travel-ui/core';
import { Icon } from '../../shared/Icon';
import { SpecGroup } from '../../shared/Specs';
import { cabinSpecs } from './cabin';
import './ItineraryTimeline.css';

export interface ItineraryTimelineMessages {
  terminal: string;
  operatedBy: string;
  economy: string;
  premiumEconomy: string;
  business: string;
  first: string;
  wifi: string;
  wifiFree: string;
  wifiPaid: string;
  wifiFreeOrPaid: string;
  noWifi: string;
  meal: string;
  mealFree: string;
  mealPaid: string;
  mealFreeOrPaid: string;
  noMeal: string;
  power: string;
  noPower: string;
  lessLegroom: string;
  standardLegroom: string;
  moreLegroom: string;
  standardSeat: string;
  extraLegroomSeat: string;
  skycouchSeat: string;
  reclinerSeat: string;
  angleFlatSeat: string;
  fullFlatSeat: string;
  suiteSeat: string;
  /** Heads the list of flights when one value stands for several. */
  varies: string;
  /** Marks one summed value that differs between flights. */
  variesTag: string;
  /** A flight whose cabin or bags the provider did not send. */
  notStated: string;
  connection: string;
  /** When the Connection time cannot be worked out. */
  connectionUnknown: string;
  shortConnection: string;
  airportChange: string;
  terminalChange: string;
  overnight: string;
  selfTransfer: string;
  /** Agent view only. */
  minimumConnectionTime: string;
}

export const DEFAULT_MESSAGES: ItineraryTimelineMessages = {
  terminal: 'Terminal {terminal}',
  operatedBy: 'Operated by {carrier}',
  economy: 'Economy',
  premiumEconomy: 'Premium economy',
  business: 'Business',
  first: 'First',
  wifi: 'Wi-Fi',
  wifiFree: 'Free Wi-Fi',
  wifiPaid: 'Paid Wi-Fi',
  wifiFreeOrPaid: 'Wi-Fi, free or paid',
  noWifi: 'No Wi-Fi',
  meal: 'Meal or snack',
  mealFree: 'Free meal or snack',
  mealPaid: 'Paid meal or snack',
  mealFreeOrPaid: 'Meal or snack, free or paid',
  noMeal: 'No meal or snack',
  power: 'Power outlet',
  noPower: 'No power outlet',
  lessLegroom: 'Less legroom',
  standardLegroom: 'Standard legroom',
  moreLegroom: 'More legroom',
  standardSeat: 'Standard seat',
  extraLegroomSeat: 'Extra legroom seat',
  skycouchSeat: 'Couch row',
  reclinerSeat: 'Recliner seat',
  angleFlatSeat: 'Angled flat seat',
  fullFlatSeat: 'Flat bed seat',
  suiteSeat: 'Private suite',
  varies: 'Varies. Lowest shown',
  variesTag: 'varies',
  notStated: 'Not stated',
  connection: '{duration} connection in {place}',
  connectionUnknown: 'Connection in {place}',
  shortConnection: 'Short connection',
  airportChange: 'Change of airport: {from} to {to}',
  terminalChange: 'Change of terminal: {from} to {to}',
  overnight: 'Overnight connection',
  selfTransfer: 'Self-transfer: you may need to collect your bags and check in again',
  minimumConnectionTime: 'MCT {duration}',
};

export interface ItineraryTimelineProps extends AudienceProps, LocaleProps<ItineraryTimelineMessages>, Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  /** One Leg, with its Connection facts. Render one timeline per Leg. */
  leg: Leg;
  /** The app's or card's own Specs for one Segment (bags), shown before cabin and Amenities. */
  segmentExtra?: ((segment: Segment) => ReactNode) | undefined;
}

/** One Leg read top to bottom: each Segment, with each Connection and its risks between them. */
export function ItineraryTimeline({ leg, segmentExtra, audience = 'traveler', locale = DEFAULT_LOCALE, messages, className, ...rest }: ItineraryTimelineProps) {
  const m = mergeMessages(DEFAULT_MESSAGES, messages);
  const agent = audience === 'agent';
  const text = (template: string, values: Record<string, string>) => formatMessage(template, values, locale);
  const departure = leg.segments[0].departure.time;
  // A duration never breaks between its hours and minutes.
  const duration = (minutes: number) => formatDuration(minutes, locale).replace(/ /g, '\u00a0');

  const endpoint = ({ location, time, terminal }: SegmentEndpoint) => {
    const offset = dayOffset(departure, time);
    const name = location.name ?? location.cityName;
    return (
      <div className="tui-it-row tui-it-end">
        <span className="tui-it-time">
          <time dateTime={time.dateTime}>{formatPlaceLocalTime(time, 'time', locale) ?? time.dateTime}</time>
          {offset ? <sup>{formatDayOffset(offset, locale)}</sup> : null}
        </span>
        <span className="tui-it-place">
          {agent || !name ? <strong>{location.iataCode}</strong> : <strong>{name}</strong>}
          {name ? <span className="tui-it-muted">{agent ? name : location.iataCode}</span> : null}
          <span className="tui-it-meta">
            {[formatPlaceLocalTime(time, 'date', locale), terminal && text(m.terminal, { terminal })].filter(Boolean).join(' · ')}
          </span>
        </span>
      </div>
    );
  };

  const flight = (segment: Segment) => {
    const { marketingCarrier: marketing, operatingCarrier: operating } = segment;
    const minutes = (segment.duration === undefined ? undefined : parseIsoDuration(segment.duration)) ?? elapsedMinutes(segment.departure.time, segment.arrival.time);
    const codeshare = operating && operating.iataCode !== marketing.iataCode;
    const number = formatFlightNumber(marketing.iataCode, segment.marketingFlightNumber);
    const cabin = cabinSpecs([segment], m, locale);
    const extra = segmentExtra?.(segment);
    return (
      <div className="tui-it-row tui-it-flight">
        <p>
          {(agent ? [number, marketing.name] : [marketing.name ?? marketing.iataCode, number])
            .concat(minutes === undefined ? undefined : duration(minutes))
            .filter(Boolean)
            .join(' · ')}
        </p>
        {codeshare ? (
          <p>
            {text(m.operatedBy, {
              carrier: agent
                ? [segment.operatingFlightNumber ? formatFlightNumber(operating.iataCode, segment.operatingFlightNumber) : operating.iataCode, operating.name].filter(Boolean).join(' ')
                : (operating.name ?? operating.iataCode),
            })}
          </p>
        ) : null}
        {extra || cabin.specs.length ? (
          <div className="tui-specs tui-it-specs">
            {extra}
            <SpecGroup {...cabin} />
          </div>
        ) : null}
      </div>
    );
  };

  const connection = (arriving: Segment, departing: Segment, facts: Connection | undefined) => {
    const found = describeConnection(arriving, departing, facts);
    const { location } = arriving.arrival;
    const place = (agent ? location.iataCode : (location.cityName ?? location.name)) ?? location.iataCode;
    const minimum = facts?.minimumConnectionTime === undefined ? undefined : parseIsoDuration(facts.minimumConnectionTime);
    const risks = [
      found.selfTransfer && m.selfTransfer,
      found.short && m.shortConnection,
      found.airportChange && text(m.airportChange, { from: location.iataCode, to: departing.departure.location.iataCode }),
      found.terminalChange && text(m.terminalChange, found.terminalChange),
      found.overnight && m.overnight,
    ].filter((risk): risk is string => Boolean(risk));
    return (
      <li className="tui-it-connection" key={`c-${departing.id}`} data-risk={risks.length ? '' : undefined}>
        <div className="tui-it-layover">
          <p>
            {found.minutes === undefined ? text(m.connectionUnknown, { place }) : text(m.connection, { duration: duration(found.minutes), place })}
            {agent && minimum !== undefined ? <span className="tui-it-muted">{text(m.minimumConnectionTime, { duration: duration(minimum) })}</span> : null}
          </p>
          {risks.length ? (
            <ul className="tui-it-risks">
              {risks.map((risk) => (
                <li key={risk}>
                  <Icon name="warning" />
                  <span>{risk}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </li>
    );
  };

  return (
    <ol {...rest} className={['tui-itinerary', className].filter(Boolean).join(' ')} data-audience={audience}>
      {leg.segments.flatMap((segment, i) => {
        const previous = leg.segments[i - 1];
        return [
          ...(previous ? [connection(previous, segment, leg.connections?.[i - 1])] : []),
          <li className="tui-it-segment" key={segment.id}>
            {endpoint(segment.departure)}
            {flight(segment)}
            {endpoint(segment.arrival)}
          </li>,
        ];
      })}
    </ol>
  );
}
