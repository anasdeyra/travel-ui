import { DEFAULT_LOCALE, elapsedMinutes, formatMessage, mergeMessages } from '@travel-ui/core';
import type { Carrier, IsoDuration, LocaleProps, Segment as SegmentData, SegmentEndpoint } from '@travel-ui/core';
import type { ComponentPropsWithoutRef } from 'react';

import { CarrierLogo } from '../../atoms/CarrierLogo/CarrierLogo';
import type { CarrierLogoMessages } from '../../atoms/CarrierLogo/CarrierLogo';
import { DateTime } from '../../atoms/DateTime/DateTime';
import type { DateTimeMessages } from '../../atoms/DateTime/DateTime';
import { Duration } from '../../atoms/Duration/Duration';
import { LocationCode } from '../../atoms/LocationCode/LocationCode';
import './Segment.css';

/** One flat set: the keys of the atoms this molecule composes, plus its own. Shared keys keep one meaning. */
export type SegmentMessages = DateTimeMessages &
  CarrierLogoMessages & {
    /** Spoken label before the departure, e.g. "Departs". */
    departs: string;
    /** Spoken label before the arrival, e.g. "Arrives". */
    arrives: string;
    /** Spoken flight number, e.g. "Flight {code} {number}". `{code}` is spelled letter by letter. */
    flightNumber: string;
    /** Visible terminal, e.g. "Terminal {terminal}". */
    terminal: string;
  };

export type SegmentProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> &
  LocaleProps<SegmentMessages> & {
    /** Normalized Segment: one flight with one flight number. */
    segment: SegmentData;
    /** Show the marketing carrier's name next to its mark. Default true. */
    showCarrierName?: boolean | undefined;
    /** Where the logo files are served, passed to CarrierLogo. Default '/carriers/'. Must end with '/'. */
    logoBaseUrl?: string | undefined;
  };

const defaultMessages: SegmentMessages = {
  daysLater: { one: 'next day', other: '{count} days later' },
  daysEarlier: { one: 'previous day', other: '{count} days earlier' },
  operatedBy: 'Operated by {carrier}',
  departs: 'Departs',
  arrives: 'Arrives',
  flightNumber: 'Flight {code} {number}',
  terminal: 'Terminal {terminal}',
};

/** The Segment's duration as the provider sent it, else derived from its two clocks, else undefined. */
function durationOf(segment: SegmentData): IsoDuration | undefined {
  if (segment.duration) return segment.duration;
  const minutes = elapsedMinutes(segment.departure.time, segment.arrival.time);
  return minutes === undefined ? undefined : `PT${Math.floor(minutes / 60)}H${minutes % 60}M`;
}

/** Marks the operating flight number on a Codeshare, so the one "Operated by" line carries it. */
function withNumber(operating: Carrier | undefined, number: string | undefined): Carrier | undefined {
  const code = operating?.iataCode.trim().toUpperCase();
  if (!operating || !code || !number?.trim()) return operating;
  return { ...operating, name: `${operating.name?.trim() || code} ${code} ${number.trim()}` };
}

/**
 * One flight: carrier, flight number, both ends with Place-local times and Day offset, and the duration.
 * Pure render function, no hooks. An invalid time renders the rest and never throws.
 */
export function Segment({
  segment,
  showCarrierName = true,
  logoBaseUrl,
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: SegmentProps) {
  const m = mergeMessages(defaultMessages, messages);
  const { departure, arrival, marketingCarrier } = segment;
  const code = marketingCarrier.iataCode.trim().toUpperCase();
  const number = segment.marketingFlightNumber.trim();
  const duration = durationOf(segment);
  const end = (kind: 'departure' | 'arrival', point: SegmentEndpoint) => (
    <div className={`tui-segment__end tui-segment__end--${kind}`}>
      <span className="tui-visually-hidden">{kind === 'departure' ? m.departs : m.arrives}</span>
      <DateTime
        className="tui-segment__time"
        value={point.time}
        locale={locale}
        messages={m}
        {...(kind === 'arrival' ? { relativeTo: departure.time } : {})}
      />
      <LocationCode className="tui-segment__code" location={point.location} />
      {point.terminal?.trim() ? (
        <span className="tui-segment__terminal">{formatMessage(m.terminal, { terminal: point.terminal.trim() }, locale)}</span>
      ) : null}
    </div>
  );
  return (
    <div {...rest} className={className ? `tui-segment ${className}` : 'tui-segment'}>
      <div className="tui-segment__carrier">
        <CarrierLogo
          carrier={marketingCarrier}
          operatingCarrier={withNumber(segment.operatingCarrier, segment.operatingFlightNumber)}
          showName={showCarrierName}
          locale={locale}
          messages={m}
          {...(logoBaseUrl ? { baseUrl: logoBaseUrl } : {})}
        />
        {code && number ? (
          <>
            <span className="tui-segment__flight" aria-hidden="true" translate="no">
              {code} {number}
            </span>
            <span className="tui-visually-hidden">
              {formatMessage(m.flightNumber, { code: Array.from(code).join(' '), number }, locale)}
            </span>
          </>
        ) : null}
      </div>
      {end('departure', departure)}
      <div className="tui-segment__route">
        {duration ? <Duration className="tui-segment__duration" value={duration} locale={locale} /> : null}
        <span className="tui-segment__line" aria-hidden="true" />
      </div>
      {end('arrival', arrival)}
    </div>
  );
}
