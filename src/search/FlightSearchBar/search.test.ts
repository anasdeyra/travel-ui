import { describe, expect, it } from 'vitest';

import { lisbon, maxSearch, newYork, openJaw, paris, savedTravelers, today, toNewYork } from './fixtures';
import { allCounts, cardsOf, countLimits, findProblems, presetOf, toDraft, toSearch, typeOn, type SearchFeature } from './search';

const all = new Set<SearchFeature>(['cabin', 'bags', 'stops', 'times', 'airlines', 'fareType', 'fareConditions', 'codes']);
const none = new Set<SearchFeature>();
const options = { today, adultAge: 12, maxTravelers: 9 };
const errors = (draft = toDraft(toNewYork, undefined)) => findProblems(draft, all, options).map((p) => p.error);

describe('flight search rules', () => {
  it('sends back what it was given', () => {
    expect(toSearch(toDraft(maxSearch, undefined, savedTravelers), all, today, 12)).toEqual(maxSearch);
  });

  it('sends no criterion of a feature that is off', () => {
    const sent = toSearch(toDraft(maxSearch, undefined, savedTravelers), none, today, 12);
    expect(Object.keys(sent).sort()).toEqual(['legs', 'savedTravelers', 'travelers', 'tripType']);
    expect(sent.legs[0]).not.toHaveProperty('departureTime');
  });

  it('reverses a round trip and keeps an open-jaw as multi-city', () => {
    expect(toSearch(toDraft(toNewYork, undefined), none, today, 12).legs[1]).toMatchObject({ origin: newYork, destination: paris });
    const open = toSearch(toDraft(openJaw, undefined), none, today, 12);
    expect(open.tripType).toBe('multiCity');
    expect(open.legs[1]).toMatchObject({ origin: newYork, destination: lisbon });
  });

  it('types a Saved traveler by age on the departure date', () => {
    expect(typeOn('2025-02-01', '2027-01-31', 12)).toBe('infant');
    expect(typeOn('2025-02-01', '2027-02-01', 12)).toBe('child');
    expect(typeOn('2015-02-01', '2027-02-01', 12)).toBe('adult');
    const draft = toDraft(toNewYork, undefined);
    const child = { savedTravelerId: 's2', type: 'adult' as const, bornOn: '2019-05-02' };
    expect(allCounts({ ...draft, chosen: [child] }, today, 12)).toEqual({ adults: 2, childAges: [7], infants: 0 });
  });

  it('keeps every Loyalty card once', () => {
    const card = { program: 'AF', number: '000000001' };
    expect(cardsOf({ loyalty: card, loyaltyCards: [card, { program: 'DL', number: '000000002' }] })).toHaveLength(2);
  });

  it('finds what a provider would refuse', () => {
    expect(errors()).toEqual([]);
    expect(errors(toDraft(undefined, undefined))).toEqual(['origin', 'destination', 'date', 'returnDate']);
    const draft = toDraft(toNewYork, undefined);
    expect(errors({ ...draft, legs: [{ origin: paris, destination: paris, date: '2027-01-12' }, { date: '2027-01-10' }] })).toEqual(['samePlace', 'dateOrder']);
    expect(errors({ ...draft, counts: { adults: 1, childAges: [null], infants: 2 } })).toEqual(['childAge', 'infants']);
    expect(errors({ ...draft, counts: { adults: 10, childAges: [], infants: 0 } })).toEqual(['tooMany']);
    expect(errors({ ...draft, codes: [{ airline: '', tourCode: 'X' }], connectVia: 'Paris' })).toEqual(['codeAirline', 'connectVia']);
  });

  it('asks a listed airline for every code it needs, and sends no other', () => {
    const codeFields = { AF: ['corporateCode', 'tourCode'] } as const;
    const draft = toDraft(toNewYork, undefined);
    const found = (code: object) => findProblems({ ...draft, codes: [{ airline: 'AF', ...code }] }, all, { ...options, codeFields }).map((p) => p.error);
    expect(found({})).toEqual([]);
    expect(found({ corporateCode: 'A' })).toEqual(['codeMissing']);
    expect(found({ corporateCode: 'A', tourCode: 'B' })).toEqual([]);
    const sent = toSearch({ ...draft, codes: [{ airline: 'AF', corporateCode: 'A', tourCode: 'B', trackingReference: 'C' }] }, all, today, 12, codeFields);
    expect(sent.corporateCodes).toEqual([{ airline: 'AF', corporateCode: 'A', tourCode: 'B' }]);
  });

  it('limits the counts to searches the rules accept', () => {
    const draft = toDraft(toNewYork, undefined);
    const limits = (counts: typeof draft.counts) => countLimits({ ...draft, counts }, today, 12, 9);
    expect(limits({ adults: 1, childAges: [], infants: 0 })).toEqual({ adults: { min: 1, max: 9 }, children: { min: 0, max: 8 }, infants: { min: 0, max: 1 } });
    // Every infant keeps an adult.
    expect(limits({ adults: 2, childAges: [], infants: 2 }).adults.min).toBe(2);
    expect(limits({ adults: 0, childAges: [7], infants: 0 }).children.min).toBe(1);
    // A full search offers no more.
    expect(limits({ adults: 8, childAges: [7], infants: 0 })).toMatchObject({ adults: { max: 8 }, children: { max: 1 }, infants: { max: 0 } });
  });

  it('reads a time window as its preset', () => {
    expect(presetOf(undefined)).toBe('any');
    expect(presetOf({ from: '12:00', to: '17:59' })).toBe('afternoon');
    expect(presetOf({ from: '06:00', to: '12:00' })).toBe('custom');
  });
});
