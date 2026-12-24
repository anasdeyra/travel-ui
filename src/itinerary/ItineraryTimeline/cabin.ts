import { formatMessage, type CabinService, type Segment } from '@travel-ui/core';

import type { Spec, SpecDetail } from '../../shared/Specs';
import type { ItineraryTimelineMessages } from './ItineraryTimeline';

type Message = keyof ItineraryTimelineMessages;
/** One sent value: `rank` orders worst first, so the lowest rank stands for a mixed group. */
type Value = Omit<Spec, 'key' | 'label' | 'varies'> & { rank: number; message: Message };

const service = (icon: 'wifi' | 'meal', sent: CabinService | undefined): Value | undefined => {
  if (!sent) return undefined;
  if (!sent.available) return { icon, rank: 0, state: 'none', message: icon === 'wifi' ? 'noWifi' : 'noMeal' };
  const { cost } = sent;
  if (cost === 'paid') return { icon, rank: 1, state: 'paid', message: `${icon}Paid` };
  if (cost === 'freeOrPaid') return { icon, rank: 2, state: 'paid', message: `${icon}FreeOrPaid` };
  return cost === 'free' ? { icon, rank: 4, state: 'included', message: `${icon}Free` } : { icon, rank: 3, message: icon };
};

const PITCH = {
  less: { rank: 0, state: 'less', message: 'lessLegroom' },
  standard: { rank: 1, message: 'standardLegroom' },
  more: { rank: 2, state: 'more', message: 'moreLegroom' },
} as const;
const SEAT = {
  standard: { icon: 'seat', rank: 0, message: 'standardSeat' },
  extraLegroom: { icon: 'seat', rank: 1, message: 'extraLegroomSeat' },
  skycouch: { icon: 'seat', rank: 2, message: 'skycouchSeat' },
  recliner: { icon: 'seat', rank: 3, message: 'reclinerSeat' },
  angleFlat: { icon: 'bed', rank: 4, message: 'angleFlatSeat' },
  fullFlat: { icon: 'bed', rank: 5, message: 'fullFlatSeat' },
  suite: { icon: 'bed', rank: 6, message: 'suiteSeat' },
} as const;
const CABIN = { economy: 0, premiumEconomy: 1, business: 2, first: 3 } as const;

const KINDS: Record<string, (segment: Segment) => Value | undefined> = {
  cabin: ({ cabin }) => (cabin ? { rank: CABIN[cabin], message: cabin } : undefined),
  wifi: ({ amenities }) => service('wifi', amenities?.wifi),
  meal: ({ amenities }) => service('meal', amenities?.meal),
  power: ({ amenities }) =>
    amenities?.power === undefined
      ? undefined
      : amenities.power
        ? { icon: 'power', rank: 1, message: 'power' }
        : { icon: 'power', rank: 0, state: 'none', message: 'noPower' },
  legroom: ({ amenities }) => (amenities?.seatPitch ? { icon: 'legroom', ...PITCH[amenities.seatPitch] } : undefined),
  seat: ({ amenities }) => (amenities?.seatType ? SEAT[amenities.seatType] : undefined),
};

export const segmentRoute = (segment: Segment) => `${segment.departure.location.iataCode}–${segment.arrival.location.iataCode}`;

/**
 * Cabin and Amenities of one or more Segments as Specs. Where Segments differ, the worst value shows, marked as
 * varying, and `detail` lists every Segment.
 */
export function cabinSpecs(segments: readonly Segment[], m: ItineraryTimelineMessages, locale: string): { specs: Spec[]; detail: SpecDetail | undefined } {
  const label = (value: Value) => formatMessage(m[value.message], {}, locale);
  const toSpec = (key: string, value: Value): Spec => {
    const { rank: _rank, message: _message, ...shape } = value;
    return { ...shape, key, label: label(value) };
  };
  const specs = Object.entries(KINDS).flatMap(([key, read]) => {
    const values = segments.map(read);
    const [worst] = values.filter((value) => value !== undefined).sort((a, b) => a.rank - b.rank);
    // A value one flight did not send is not claimed for all of them. A "no" still warns.
    if (!worst || (values.includes(undefined) && worst.state !== 'none')) return [];
    const varies = values.some((value) => value?.message !== worst.message);
    return [{ ...toSpec(key, worst), varies, ...(key === 'cabin' ? { text: label(worst) } : {}) }];
  });
  const detail = specs.some((spec) => spec.varies)
    ? {
        caption: m.varies,
        notStated: m.notStated,
        flights: segments.map((segment) => ({
          route: segmentRoute(segment),
          sets: [
            Object.entries(KINDS).flatMap(([key, read]) => {
              const value = read(segment);
              return value ? [toSpec(key, value)] : [];
            }),
          ],
        })),
      }
    : undefined;
  return { specs, detail };
}
