import { parseIsoDuration } from './duration';
import type { Connection, Segment } from './model';
import { dayOffset, elapsedMinutes } from './time';

/** Facts about one Connection, derived from its two Segments and the provider's Connection facts (ADR 0007). */
export interface ConnectionFacts {
  /** Connection time in minutes. undefined when either time or zone is invalid, or departure is before arrival. */
  readonly minutes?: number;
  /** The next Segment departs from another airport than the one this Segment lands at. */
  readonly airportChange: boolean;
  /** Same airport, both terminals known, and they differ. */
  readonly terminalChange?: { readonly from: string; readonly to: string };
  /** The next departure is on a later calendar day than the arrival, in Place-local time (same rule as StopsIndicator). */
  readonly overnight: boolean;
  readonly selfTransfer: boolean;
  /** Connection time below the minimum connection time the provider sent. Never a built-in threshold. */
  readonly short: boolean;
}

const code = (iata: string) => iata.trim().toUpperCase();

/** Derives the facts of the Connection between `arriving` and the next Segment, `departing`. */
export function describeConnection(arriving: Segment, departing: Segment, connection?: Connection): ConnectionFacts {
  const from = arriving.arrival;
  const to = departing.departure;
  const minutes = elapsedMinutes(from.time, to.time);
  const airportChange = code(from.location.iataCode) !== code(to.location.iataCode);
  const a = from.terminal?.trim();
  const b = to.terminal?.trim();
  const minimum = connection?.minimumConnectionTime === undefined ? undefined : parseIsoDuration(connection.minimumConnectionTime);
  return {
    ...(minutes === undefined ? {} : { minutes }),
    airportChange,
    ...(!airportChange && a && b && a.toUpperCase() !== b.toUpperCase() ? { terminalChange: { from: a, to: b } } : {}),
    overnight: (dayOffset(from.time, to.time) ?? 0) > 0,
    selfTransfer: connection?.selfTransfer === true,
    short: minutes !== undefined && minimum !== undefined && minutes < minimum,
  };
}
