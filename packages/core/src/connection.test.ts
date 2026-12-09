import { describe, expect, it } from 'vitest';

import { describeConnection } from './connection';
import type { Segment, SegmentEndpoint } from './model';

// Same shapes as the shared fixtures (src/fixtures.ts); core tests never import from src/.
const end = (iataCode: string, dateTime: string, timeZone = 'Europe/Paris', terminal?: string): SegmentEndpoint => ({
  location: { iataCode },
  time: { dateTime, timeZone },
  ...(terminal === undefined ? {} : { terminal }),
});
const seg = (departure: SegmentEndpoint, arrival: SegmentEndpoint): Segment => ({
  id: `${departure.location.iataCode}-${arrival.location.iataCode}`,
  departure,
  arrival,
  marketingCarrier: { iataCode: 'AF' },
  marketingFlightNumber: '1',
});
const jfkCdg = seg(end('JFK', '2026-12-24T10:25', 'America/New_York', '1'), end('CDG', '2026-12-24T23:40', 'Europe/Paris', '2E'));
const next = (departure: SegmentEndpoint) => seg(departure, end('NRT', '2026-12-26T04:50', 'Asia/Tokyo'));

describe('describeConnection', () => {
  it('plain connection: time, no warnings', () => {
    expect(describeConnection(jfkCdg, next(end('CDG', '2026-12-25T01:10', 'Europe/Paris', '2E')))).toEqual({
      minutes: 90,
      airportChange: false,
      overnight: true,
      selfTransfer: false,
      short: false,
    });
    const sameDay = describeConnection(jfkCdg, next(end('CDG', '2026-12-24T23:59', 'Europe/Paris', '2E')));
    expect(sameDay.overnight).toBe(false);
    expect(sameDay.minutes).toBe(19);
  });

  it('airport change: codes differ, ignoring case and spaces', () => {
    expect(describeConnection(jfkCdg, next(end('ORY', '2026-12-25T08:15'))).airportChange).toBe(true);
    expect(describeConnection(jfkCdg, next(end(' cdg ', '2026-12-25T08:15'))).airportChange).toBe(false);
  });

  it('terminal change: same airport, both terminals known and different', () => {
    expect(describeConnection(jfkCdg, next(end('CDG', '2026-12-25T08:15', 'Europe/Paris', '2F'))).terminalChange).toEqual({ from: '2E', to: '2F' });
    expect(describeConnection(jfkCdg, next(end('CDG', '2026-12-25T08:15', 'Europe/Paris', ' 2e '))).terminalChange).toBeUndefined();
    expect(describeConnection(jfkCdg, next(end('CDG', '2026-12-25T08:15'))).terminalChange).toBeUndefined();
    // Another airport: the airport change says it all.
    expect(describeConnection(jfkCdg, next(end('ORY', '2026-12-25T08:15', 'Europe/Paris', '1'))).terminalChange).toBeUndefined();
  });

  it('self-transfer comes from the provider facts only', () => {
    const departing = next(end('CDG', '2026-12-25T08:15', 'Europe/Paris', '2E'));
    expect(describeConnection(jfkCdg, departing, { selfTransfer: true }).selfTransfer).toBe(true);
    expect(describeConnection(jfkCdg, departing, { selfTransfer: false }).selfTransfer).toBe(false);
    expect(describeConnection(jfkCdg, departing).selfTransfer).toBe(false);
  });

  it('short: below the provider minimum connection time, never a built-in threshold', () => {
    const departing = next(end('CDG', '2026-12-25T00:25', 'Europe/Paris', '2E')); // 45 min
    expect(describeConnection(jfkCdg, departing, { minimumConnectionTime: 'PT1H' }).short).toBe(true);
    expect(describeConnection(jfkCdg, departing, { minimumConnectionTime: 'PT45M' }).short).toBe(false);
    expect(describeConnection(jfkCdg, departing).short).toBe(false);
    expect(describeConnection(jfkCdg, departing, { minimumConnectionTime: 'one hour' }).short).toBe(false);
  });

  it('unknown connection time: no minutes and never short', () => {
    const badZone = next(end('CDG', '2026-12-25T00:25', 'not/a-zone'));
    const facts = describeConnection(jfkCdg, badZone, { minimumConnectionTime: 'PT1H' });
    expect(facts.minutes).toBeUndefined();
    expect(facts.short).toBe(false);
    // Departing before arriving is a data error, not a negative connection.
    expect(describeConnection(jfkCdg, next(end('CDG', '2026-12-24T22:00'))).minutes).toBeUndefined();
  });
});
