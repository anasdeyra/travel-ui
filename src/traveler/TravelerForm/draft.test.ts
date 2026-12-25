import type { SavedTraveler, Traveler, TravelerDetails } from '@travel-ui/core';
import { describe, expect, it } from 'vitest';

import { EMPTY, expiresSoon, findProblems, fitsType, matches, moveLap, nameOnTicket, pairLaps, suggestEmail, tidyName, toDetails, toDraft, type Draft, type Trip } from './draft';

const trip: Trip = { departure: '2027-03-14', lastFlight: '2027-03-21', end: '2027-03-21', passportRequired: true, adultAge: 12 };
const details: TravelerDetails = {
  givenName: 'Leïla',
  familyName: 'Mansour',
  bornOn: '1988-03-05',
  sex: 'F',
  title: 'dr',
  nationality: 'TN',
  documents: [
    { type: 'passport', number: 'X1234567', expiresOn: '2031-08-19', issuingCountry: 'TN' },
    { type: 'visa', number: 'V000001' },
  ],
  email: 'leila@example.com',
  phone: '+33639980012',
  loyalty: { program: 'AF', number: '000000' },
  specialServices: ['VGML', 'WCHR', 'WCMP', 'DEAF'],
  birthPlace: 'Tunis',
};
const ready = toDraft(details, 'TN');
const problems = (change: Partial<Draft>, traveler: Partial<Traveler> = {}, facts: Partial<Trip> = {}) =>
  findProblems({ ...ready, ...change }, { id: 't', type: 'adult', ...traveler }, { ...trip, ...facts });

describe('draft', () => {
  it('gives back the same details', () => {
    expect(toDetails(ready, 'adult')).toEqual(details);
  });

  it('leaves out what nobody filled, and issues the passport in the nationality', () => {
    const draft = { ...EMPTY, givenName: 'A', familyName: 'B', bornOn: '1988-03-05', sex: 'M', nationality: 'TN', passportNumber: 'X1234567', passportExpiresOn: '2031-08-19' };
    expect(toDetails(draft, 'adult')).toEqual({
      givenName: 'A', familyName: 'B', bornOn: '1988-03-05', sex: 'M', title: 'mr', nationality: 'TN',
      documents: [{ type: 'passport', number: 'X1234567', expiresOn: '2031-08-19', issuingCountry: 'TN' }],
    });
  });

  it('keeps a chosen "No title" through a restore', () => {
    const sent = toDetails({ ...ready, title: 'none' }, 'adult');
    expect(sent.title).toBe('none');
    expect(toDraft(sent, 'TN').title).toBe('none');
  });

  it('drops an own wheelchair once wheelchair help is off', () => {
    expect(toDetails({ ...ready, wheelchair: '' }, 'adult').specialServices).toEqual(['VGML', 'DEAF']);
  });
});

describe('findProblems', () => {
  it('accepts complete details', () => {
    expect(problems({})).toEqual({});
  });

  it('asks for every required field, and for no optional one', () => {
    expect(Object.keys(findProblems(EMPTY, { id: 't', type: 'adult' }, trip))).toEqual([
      'givenName', 'familyName', 'bornOn', 'sex', 'nationality', 'passportNumber', 'passportExpiresOn',
    ]);
    expect(Object.keys(findProblems(EMPTY, { id: 't', type: 'adult' }, { ...trip, passportRequired: false }))).toEqual(['givenName', 'familyName', 'bornOn', 'sex']);
  });

  it('checks a passport nobody asked for only when it is half filled', () => {
    expect(problems({ passportExpiresOn: '' }, {}, { passportRequired: false })).toEqual({ passportExpiresOn: ['expiryMissing'] });
  });

  it('checks the birth date against the Traveler type', () => {
    expect(problems({ bornOn: '2019-09-14' }).bornOn).toEqual(['ageAdult', { age: 7, min: 12 }]);
    expect(problems({ bornOn: '2015-03-15' }, { type: 'child' })).toEqual({});
    expect(problems({ bornOn: '2015-03-14' }, { type: 'child' }).bornOn).toEqual(['ageChild', { age: 12, max: 11 }]);
    expect(problems({ bornOn: '2011-09-14' }, { type: 'child' }, { adultAge: 18 })).toEqual({});
    expect(problems({ bornOn: '2027-03-15' }).bornOn).toEqual(['bornFuture']);
  });

  it('stops a Lap infant who turns 2 before the last flight, but not one with an Own seat', () => {
    expect(problems({ bornOn: '2025-03-18' }, { type: 'infant' }).bornOn).toEqual(['infantTurnsTwo', { date: '2027-03-21' }]);
    expect(problems({ bornOn: '2025-03-18' }, { type: 'infant', hasSeat: true })).toEqual({});
  });

  it('checks the passport against the end of the trip', () => {
    expect(problems({ passportExpiresOn: '2027-03-20' }).passportExpiresOn).toEqual(['documentExpired', { date: '2027-03-21' }]);
    expect(problems({ passportExpiresOn: '2027-03-21' })).toEqual({});
    expect(expiresSoon('2027-09-20', trip.end)).toBe(true);
    expect(expiresSoon('2027-09-21', trip.end)).toBe(false);
  });

  it('rejects non-Latin names and keeps accents, hyphens and apostrophes', () => {
    expect(problems({ givenName: 'كريم' }).givenName).toEqual(['nameLatin']);
    expect(problems({ givenName: "Anne-Zoé D'Arc", familyName: 'Nguyễn' })).toEqual({});
  });

  it('wants a letter in each required name', () => {
    expect(problems({ givenName: '-', familyName: "'" })).toMatchObject({ givenName: ['nameLatin'], familyName: ['nameLatin'] });
  });

  it('counts phone digits only for a verified country', () => {
    expect(problems({ phone: '6 39 98 00' }).phone).toEqual(['phoneLength', { code: '33', expected: 9, count: 7 }]);
    expect(problems({ phoneCountry: 'DE', phone: '171 12345' })).toEqual({});
  });
});

describe('names', () => {
  it.each([
    ['MANSOUR', 'Mansour'],
    ['jean - pierre', 'Jean-Pierre'],
    ["o’neill  jr.", "O'Neill Jr"],
    ['McDonald', 'McDonald'],
    ['van der Berg', 'van der Berg'],
  ])('tidies %s', (typed, tidy) => {
    expect(tidyName(typed)).toBe(tidy);
  });

  it.each([
    [{ familyName: 'Mansour', givenName: 'Leïla', sex: 'F' }, 'adult', 'MANSOUR/LEILA MS'],
    [{ familyName: 'Müller', givenName: 'Jörg', sex: 'M', nationality: 'DE' }, 'adult', 'MUELLER/JOERG MR'],
    [{ familyName: 'Güell', givenName: 'Anne-Marie', sex: 'F', title: 'mrs' }, 'adult', 'GUELL/ANNE MARIE MRS'],
    [{ familyName: 'Mansour', givenName: 'Adam', sex: 'M' }, 'infant', 'MANSOUR/ADAM MSTR'],
    [{ familyName: 'Mansour', givenName: 'Sam', sex: 'M' }, 'adult', 'MANSOUR/SAM MR'],
    [{ familyName: 'Mansour', givenName: 'كريم', sex: 'M' }, 'adult', undefined],
    [{ familyName: 'Mansour', givenName: 'Leila', middleName: 'Zoé-Amal', sex: 'F' }, 'adult', 'MANSOUR/LEILA ZOE AMAL MS'],
  ] as const)('prints %j as %s on the ticket', (draft, type, printed) => {
    expect(nameOnTicket({ ...EMPTY, ...draft }, type)).toBe(printed);
  });

  it('offers a fix for a mistyped domain', () => {
    expect(suggestEmail('a@gmial.com')).toBe('a@gmail.com');
    expect(suggestEmail('a@example.com')).toBeUndefined();
    expect(suggestEmail('a@constructor')).toBeUndefined();
  });
});

describe('laps', () => {
  const people: Traveler[] = [
    { id: 'a1', type: 'adult' }, { id: 'a2', type: 'adult' }, { id: 'a3', type: 'adult' },
    { id: 'i1', type: 'infant' }, { id: 'i2', type: 'infant' },
  ];

  it('gives each infant its own adult', () => {
    expect(pairLaps(people, {})).toEqual({ i1: 'a1', i2: 'a2' });
    expect(pairLaps(people, { i2: 'a1' })).toEqual({ i2: 'a1', i1: 'a2' });
  });

  it('swaps two infants, and moves one to a free adult', () => {
    const pairs = pairLaps(people, {});
    expect(moveLap(pairs, 'i1', 'a2')).toEqual({ i1: 'a2', i2: 'a1' });
    expect(moveLap(pairs, 'i1', 'a3')).toEqual({ i1: 'a3', i2: 'a2' });
  });

  it('gives a clash to the latest choice', () => {
    expect(pairLaps(people, { i1: 'a1', i2: 'a1' }, 'i2')).toEqual({ i2: 'a1', i1: 'a2' });
  });

  it('frees the adult when the infant has an Own seat, and never pairs two infants with one adult', () => {
    const seated = people.map((t) => (t.id === 'i1' ? { ...t, hasSeat: true } : t));
    expect(pairLaps(seated, { i1: 'a1' })).toEqual({ i2: 'a1' });
    expect(pairLaps(people.filter((t) => t.id === 'a1' || t.type === 'infant'), {})).toEqual({ i1: 'a1' });
  });
});

describe('saved travelers', () => {
  const saved: SavedTraveler = { id: 's', givenName: 'Leïla', familyName: 'Mansour', bornOn: '2019-09-14', phone: '+33639980012' };

  it('fits one Traveler type by age', () => {
    expect((['adult', 'child', 'infant'] as const).filter((type) => fitsType(saved, type, trip))).toEqual(['child']);
    expect(fitsType({ id: 's' }, 'infant', trip)).toBe(true);
  });

  it.each(['leila', 'MANSOUR lei', '06 39 98', ''])('finds %j', (query) => {
    expect(matches(saved, query)).toBe(true);
  });

  it('does not find someone else', () => {
    expect(matches(saved, 'karim')).toBe(false);
  });
});
