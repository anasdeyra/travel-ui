import { DEFAULT_LOCALE, describeConnection, formatMessage, mergeMessages, minutesToIsoDuration } from '@travel-ui/core';
import type { Connection, LocaleProps, Segment } from '@travel-ui/core';
import type { ComponentPropsWithoutRef } from 'react';

import { Duration } from '../../atoms/Duration/Duration';
import { LocationCode, locationName } from '../../atoms/LocationCode/LocationCode';
import './ConnectionInfo.css';

export interface ConnectionInfoMessages {
  /** Label of the connection, shown before the connection time and airport. */
  connection: string;
  /** Warning label when the next Segment leaves from another airport. */
  airportChange: string;
  /** Spoken route of an airport change. Placeholders: `{from}` and `{to}` (airport names). */
  airportChangeRoute: string;
  /** Warning when the terminal changes at the same airport. Placeholders: `{from}` and `{to}` (terminal names). */
  terminalChange: string;
  /** Warning when the next departure is on a later calendar day. Same text as StopsIndicator's `overnight`. */
  overnight: string;
  /** Warning label for separately ticketed Segments. */
  selfTransfer: string;
  /** What a self-transfer can mean for the traveler. A factual "may": it makes no claim about protection. */
  selfTransferDetail: string;
  /** Warning when the connection time is below the minimum connection time the provider sent. */
  shortConnection: string;
}

export type ConnectionInfoProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> &
  LocaleProps<ConnectionInfoMessages> & {
    /** The Segment that lands. */
    arriving: Segment;
    /** The next Segment. */
    departing: Segment;
    /** Provider facts about this connection: `leg.connections?.[i]`. */
    connection?: Connection | undefined;
  };

/** English defaults, shared with LegSummary's collapsed row so the chip and the warning say the same thing. */
export const connectionInfoDefaultMessages: ConnectionInfoMessages = {
  connection: 'Connection',
  airportChange: 'Change airports',
  airportChangeRoute: 'from {from} to {to}',
  terminalChange: 'Change terminal: {from} to {to}',
  overnight: 'Overnight connection',
  selfTransfer: 'Self-transfer',
  selfTransferDetail: 'Separate tickets. You may need to collect your bags, check in again and go through security.',
  shortConnection: 'Shorter than the minimum connection time',
};

/** Connection time, connection airport and the warnings that apply, derived by core's `describeConnection`. Static: no interactive parts. */
export function ConnectionInfo({ arriving, departing, connection, locale = DEFAULT_LOCALE, messages, className, ...rest }: ConnectionInfoProps) {
  const m = mergeMessages(connectionInfoDefaultMessages, messages);
  const f = describeConnection(arriving, departing, connection);
  const duration = minutesToIsoDuration(f.minutes);
  const at = arriving.arrival.location;
  const to = departing.departure.location;
  return (
    <div {...rest} className={className ? `tui-connection-info ${className}` : 'tui-connection-info'}>
      <p className="tui-connection-info__summary">
        <span className="tui-connection-info__label">{m.connection}</span>
        {duration ? <Duration value={duration} locale={locale} /> : null}
        <LocationCode location={at} />
      </p>
      {f.selfTransfer || f.airportChange || f.terminalChange || f.overnight || f.short ? (
        <ul className="tui-connection-info__warnings">
          {f.selfTransfer ? (
            <li className="tui-connection-info__warning">
              <strong>{m.selfTransfer}</strong> {m.selfTransferDetail}
            </li>
          ) : null}
          {f.airportChange ? (
            <li className="tui-connection-info__warning">
              <strong>{m.airportChange}</strong>{' '}
              <span aria-hidden="true" translate="no" className="tui-connection-info__route">
                <span>{at.iataCode.trim().toUpperCase()}</span>
                <span className="tui-connection-info__arrow" />
                <span>{to.iataCode.trim().toUpperCase()}</span>
              </span>
              <span className="tui-visually-hidden">
                {formatMessage(m.airportChangeRoute, { from: locationName(at), to: locationName(to) }, locale)}
              </span>
            </li>
          ) : null}
          {f.terminalChange ? <li className="tui-connection-info__warning">{formatMessage(m.terminalChange, f.terminalChange, locale)}</li> : null}
          {f.overnight ? <li className="tui-connection-info__warning">{m.overnight}</li> : null}
          {f.short ? <li className="tui-connection-info__warning">{m.shortConnection}</li> : null}
        </ul>
      ) : null}
    </div>
  );
}
