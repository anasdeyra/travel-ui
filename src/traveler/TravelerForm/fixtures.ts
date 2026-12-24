import type { FlightOffer, SavedTraveler, Segment } from '@travel-ui/core';

import { oneWay, roundTrip } from '../../offer/FlightOfferCard/fixtures';
import type { TravelerFormProps } from './TravelerForm';

// Every name, number and address is made up. Phone numbers come from the ranges kept for fiction.
const [parisNewYork] = oneWay.legs;
const out: Segment = { ...parisNewYork.segments[0], id: 'tf1' };
const paris = { ...out.departure, location: { ...out.departure.location, countryCode: 'FR' } };
const newYork = { ...out.arrival, location: { ...out.arrival.location, countryCode: 'US' } };

/** Paris to New York and back, for two adults, a child and a Lap infant. */
export const family: FlightOffer = {
  ...roundTrip,
  id: 'tf',
  legs: [
    { id: 'out', segments: [{ ...out, departure: paris, arrival: newYork }] },
    {
      id: 'back',
      segments: [
        {
          ...out,
          id: 'tf2',
          marketingFlightNumber: '7',
          departure: { ...newYork, time: { dateTime: '2027-01-19T19:30', timeZone: 'America/New_York' } },
          arrival: { ...paris, time: { dateTime: '2027-01-20T08:45', timeZone: 'Europe/Paris' } },
        },
      ],
    },
  ],
  travelers: [
    { id: 'a1', type: 'adult' },
    { id: 'a2', type: 'adult' },
    { id: 'c1', type: 'child' },
    { id: 'i1', type: 'infant' },
  ],
  travelDocumentRequired: true,
  loyaltyPrograms: [
    { iataCode: 'AF', name: 'Air France' },
    { iataCode: 'DL', name: 'Delta Air Lines' },
  ],
};

/** A trip inside one country: any ID will do, so no passport fields. */
export const domestic: FlightOffer = {
  ...family,
  id: 'tf-domestic',
  legs: [
    {
      id: 'nice',
      segments: [
        {
          ...out,
          id: 'tf3',
          departure: paris,
          arrival: { location: { iataCode: 'NCE', cityName: 'Nice', name: 'Nice Côte d’Azur', countryCode: 'FR' }, time: { dateTime: '2027-01-12T12:00', timeZone: 'Europe/Paris' } },
          duration: 'PT1H30M',
        },
      ],
    },
  ],
  travelers: [{ id: 'a1', type: 'adult' }],
  travelDocumentRequired: false,
};

/** Two adults with a Lap infant each. */
export const twoInfants: FlightOffer = {
  ...family,
  id: 'tf-infants',
  travelers: [
    { id: 'a1', type: 'adult', givenName: 'Alex', familyName: 'Example' },
    { id: 'a2', type: 'adult', givenName: 'Robin', familyName: 'Example' },
    { id: 'i1', type: 'infant', givenName: 'Noor', familyName: 'Example' },
    { id: 'i2', type: 'infant', givenName: 'Milo', familyName: 'Example' },
  ],
};
export const infantWithSeat: FlightOffer = { ...twoInfants, id: 'tf-seat', travelers: twoInfants.travelers.map((t) => (t.id === 'i2' ? { ...t, hasSeat: true } : t)) as unknown as FlightOffer['travelers'] };

const passport = (number: string, expiresOn: string, issuingCountry = 'FR') => ({ documents: [{ type: 'passport' as const, number, expiresOn, issuingCountry }] });

export const alex = {
  id: 's1',
  givenName: 'Alex',
  familyName: 'Example',
  bornOn: '1988-03-27',
  sex: 'M',
  nationality: 'FR',
  email: 'alex@example.com',
  phone: '+33639980001',
  loyalty: { program: 'AF', number: '000000001' },
  ...passport('X1234567', '2031-08-19'),
} satisfies SavedTraveler;
export const robin = { id: 's2', givenName: 'Robin', familyName: 'Example', bornOn: '1990-11-05', sex: 'F', nationality: 'FR', ...passport('X2345678', '2027-04-02') } satisfies SavedTraveler;
export const sam = { id: 's3', givenName: 'Sam', familyName: 'Example', bornOn: '2018-06-14', sex: 'M', nationality: 'FR', ...passport('X3456789', '2028-02-10') } satisfies SavedTraveler;
export const noor = { id: 's4', givenName: 'Noor', familyName: 'Example', bornOn: '2026-02-20', sex: 'F', nationality: 'FR', ...passport('X4567890', '2030-05-01') } satisfies SavedTraveler;

/** Everything saved for two people. One passport runs out before the trip, one person has none. */
export const household: readonly SavedTraveler[] = [
  alex,
  robin,
  sam,
  noor,
  { id: 's5', givenName: 'Kim', familyName: 'Sample', bornOn: '1957-09-30', sex: 'F', nationality: 'GB', ...passport('X5678901', '2026-12-31', 'GB') },
  { id: 's6', givenName: 'Lou', familyName: 'Sample', bornOn: '1961-01-08', sex: 'M', nationality: 'GB' },
];

/** An agency's client list, too long to show whole. */
export const clients: readonly SavedTraveler[] = [
  ...household,
  ...Array.from({ length: 24 }, (_, i) => ({
    id: `client-${i}`,
    givenName: `Client${String.fromCharCode(97 + i)}`,
    familyName: 'Placeholder',
    bornOn: `19${60 + i}-05-17`,
    sex: 'M' as const,
    nationality: 'FR',
    email: `client${i}@example.com`,
    phone: `+3363998${String(1000 + i)}`,
    ...passport(`X90000${10 + i}`, '2032-03-20'),
  })),
];

type DefaultValue = NonNullable<TravelerFormProps['defaultValue']>;
const contact = { email: 'alex@example.com', phone: '+33639980001' };

/** Everyone filled in. */
export const complete: DefaultValue = {
  travelers: [
    { ...alex, id: 'a1', savedTravelerId: 's1' },
    { ...robin, id: 'a2', savedTravelerId: 's2', lapInfantId: 'i1' },
    { ...sam, id: 'c1', savedTravelerId: 's3' },
    { ...noor, id: 'i1', savedTravelerId: 's4' },
  ],
  contact,
};

/** A passport that runs out first, a teenager on a child fare, an infant who turns 2 on the way, and a short phone number. */
export const wrong: DefaultValue = {
  travelers: [
    { ...alex, id: 'a1', ...passport('X1234567', '2027-01-15') },
    { ...robin, id: 'a2' },
    { ...sam, id: 'c1', bornOn: '2013-06-14' },
    { ...noor, id: 'i1', bornOn: '2025-01-16' },
  ],
  contact: { ...contact, phone: '+3363998000' },
};

const longName = { familyName: 'Featherstonehaugh-Example de la Placeholder' };
/** Long names, two infants, and every extra filled for the first adult. */
export const maxOffer: FlightOffer = {
  ...family,
  id: 'tf-max',
  travelers: [
    { id: 'a1', type: 'adult' },
    { id: 'a2', type: 'adult' },
    { id: 'a3', type: 'adult' },
    { id: 'c1', type: 'child' },
    { id: 'i1', type: 'infant' },
    { id: 'i2', type: 'infant' },
  ],
  loyaltyPrograms: [...family.loyaltyPrograms!, { iataCode: 'KL', name: 'KLM Royal Dutch Airlines' }],
};
export const maxValue: DefaultValue = {
  travelers: [
    {
      ...alex,
      ...longName,
      id: 'a1',
      givenName: 'Maximiliana Alexandrina',
      ...passport('X1234567', '2027-01-15'),
      specialServices: ['VGML', 'WCHC', 'WCLB', 'DEAF'],
      residenceCountry: 'GB',
      birthPlace: 'Exampleville-sur-Mer',
      destinationAddress: 'Example Hotel, 1 Sample Street, New York 00000',
      knownTravelerNumber: 'TT0000001',
      redressNumber: '0000001',
    },
    { ...robin, ...longName, id: 'a2' },
    { ...sam, ...longName, id: 'c1', bornOn: '2013-06-14' },
    { ...noor, ...longName, id: 'i1', givenName: 'Noor Maximiliana', bornOn: '2025-01-16' },
  ],
  contact: { email: 'maximiliana.featherstonehaugh-example@travel.example.com', phone: '+3363998000' },
};
