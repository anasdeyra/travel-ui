import { DEFAULT_LOCALE, describeConnection, elapsedMinutes, formatMessage, mergeMessages, minutesToIsoDuration } from '@travel-ui/core';
import type { Carrier, LocaleProps, Leg } from '@travel-ui/core';
import type { ComponentPropsWithoutRef } from 'react';

import { CarrierLogo } from '../../atoms/CarrierLogo/CarrierLogo';
import { DateTime } from '../../atoms/DateTime/DateTime';
import { Duration } from '../../atoms/Duration/Duration';
import { LocationCode } from '../../atoms/LocationCode/LocationCode';
import { StopsIndicator } from '../../atoms/StopsIndicator/StopsIndicator';
import type { StopsIndicatorMessages } from '../../atoms/StopsIndicator/StopsIndicator';
import { ConnectionInfo, connectionInfoDefaultMessages } from '../ConnectionInfo/ConnectionInfo';
import type { ConnectionInfoMessages } from '../ConnectionInfo/ConnectionInfo';
import { Segment } from '../Segment/Segment';
import type { SegmentMessages } from '../Segment/Segment';
import './LegSummary.css';

/** One flat set: the keys of every component LegSummary composes, plus its own. Shared keys keep one meaning. */
export type LegSummaryMessages = SegmentMessages &
  ConnectionInfoMessages &
  StopsIndicatorMessages & {
    /** Spoken at the end of the collapsed row, e.g. "Flight details". */
    details: string;
  };

export type LegSummaryProps = Omit<ComponentPropsWithoutRef<'details'>, 'children' | 'open'> &
  LocaleProps<LegSummaryMessages> & {
    /** Normalized Leg: one or more Segments, and the provider's Connection facts. */
    leg: Leg;
    /** Open the flight details on first render. The traveler toggles it afterwards (native `<details>`, no state). */
    defaultOpen?: boolean | undefined;
    /** Where the logo files are served, passed to every CarrierLogo. Default '/carriers/'. Must end with '/'. */
    logoBaseUrl?: string | undefined;
  };

// Only the keys this component renders itself: the composed components merge their own defaults. The chip texts are
// ConnectionInfo's, so the chip and the warning say the same thing. A function, not a constant: a top-level read of
// another module's object is not tree-shakable and would pull ConnectionInfo's defaults into a Segment-only bundle.
const ownDefaults = (): Pick<LegSummaryMessages, 'departs' | 'arrives' | 'operatedBy' | 'selfTransfer' | 'airportChange' | 'details'> => ({
  departs: 'Departs',
  arrives: 'Arrives',
  operatedBy: 'Operated by {carrier}',
  selfTransfer: connectionInfoDefaultMessages.selfTransfer,
  airportChange: connectionInfoDefaultMessages.airportChange,
  details: 'Flight details',
});

const code = (carrier: Carrier) => carrier.iataCode.trim().toUpperCase();
const name = (carrier: Carrier) => carrier.name?.trim() || code(carrier);

/** Same fallback as core's internal safeIntl: an invalid BCP 47 tag makes Intl throw. */
function list(names: string[], locale: string) {
  const make = (l: string) => new Intl.ListFormat(l, { type: 'conjunction' }).format(names);
  try {
    return make(locale);
  } catch {
    return make(DEFAULT_LOCALE);
  }
}

/**
 * A whole Leg as one row (times, duration, stops, carriers, Codeshare and Connection warnings) that opens into its
 * Segments and Connections. Native `<details>`: no hooks, no state, keyboard and expanded state from the browser.
 */
export function LegSummary({
  leg,
  defaultOpen,
  logoBaseUrl,
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: LegSummaryProps) {
  const m = mergeMessages(ownDefaults(), messages);
  const { segments } = leg;
  const first = segments[0]!;
  const last = segments[segments.length - 1]!;
  const minutes = leg.duration ? undefined : elapsedMinutes(first.departure.time, last.arrival.time);
  const duration = leg.duration ?? minutesToIsoDuration(minutes);
  const facts = segments.slice(1).map((s, i) => describeConnection(segments[i]!, s, leg.connections?.[i]));
  const unique = (carriers: Carrier[]) => carriers.filter((c, i) => code(c) && carriers.findIndex((d) => code(d) === code(c)) === i);
  const marketing = unique(segments.map((s) => s.marketingCarrier));
  // Codeshare disclosure at first display (14 CFR 257.5): every operating carrier that is not the marketing one.
  const operating = unique(
    segments.flatMap((s) => (s.operatingCarrier && code(s.operatingCarrier) !== code(s.marketingCarrier) ? [s.operatingCarrier] : [])),
  );
  const logo = logoBaseUrl ? { logoBaseUrl } : {};
  const shared = { locale, ...(messages ? { messages } : {}) };
  const end = (kind: 'departure' | 'arrival') => {
    const point = kind === 'departure' ? first.departure : last.arrival;
    return (
      <span className={`tui-leg-summary__end tui-leg-summary__end--${kind}`}>
        <span className="tui-visually-hidden">{kind === 'departure' ? m.departs : m.arrives}</span>
        <DateTime
          className="tui-leg-summary__time"
          value={point.time}
          {...shared}
          {...(kind === 'arrival' ? { relativeTo: first.departure.time } : {})}
        />
        <LocationCode className="tui-leg-summary__code" location={point.location} />
      </span>
    );
  };
  return (
    <details {...rest} {...(defaultOpen ? { open: true } : {})} className={className ? `tui-leg-summary ${className}` : 'tui-leg-summary'}>
      <summary className="tui-leg-summary__summary">
        <span className="tui-leg-summary__route">
          {end('departure')}
          <span className="tui-leg-summary__middle">
            {duration ? <Duration value={duration} locale={locale} /> : null}
            <span className="tui-leg-summary__line" aria-hidden="true" />
            <StopsIndicator leg={leg} {...shared} />
          </span>
          {end('arrival')}
        </span>
        <span className="tui-leg-summary__meta">
          {marketing.map((c) => (
            <CarrierLogo key={code(c)} carrier={c} showName {...shared} {...(logoBaseUrl ? { baseUrl: logoBaseUrl } : {})} />
          ))}
          {operating.length ? (
            <span className="tui-leg-summary__operated">
              {formatMessage(m.operatedBy, { carrier: list(operating.map(name), locale) }, locale)}
            </span>
          ) : null}
          {facts.some((f) => f.selfTransfer) ? <span className="tui-leg-summary__chip">{m.selfTransfer}</span> : null}
          {facts.some((f) => f.airportChange) ? <span className="tui-leg-summary__chip">{m.airportChange}</span> : null}
        </span>
        <span className="tui-visually-hidden">{m.details}</span>
        <span className="tui-leg-summary__chevron" aria-hidden="true" />
      </summary>
      <ol className="tui-leg-summary__panel">
        {segments.map((s, i) => [
          i > 0 ? (
            <li key={`c${i}`} className="tui-leg-summary__item tui-leg-summary__item--connection">
              <ConnectionInfo arriving={segments[i - 1]!} departing={s} connection={leg.connections?.[i - 1]} {...shared} />
            </li>
          ) : null,
          <li key={s.id} className="tui-leg-summary__item">
            <Segment segment={s} {...shared} {...logo} />
          </li>,
        ])}
      </ol>
    </details>
  );
}
