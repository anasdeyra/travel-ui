/** The search bar's state and the rules that turn it into a FlightSearch. No React here. */
import {
  ageOn,
  isIsoDate,
  type CorporateCode,
  type FlightSearch,
  type IsoDate,
  type LoyaltyCard,
  type PlaceSuggestion,
  type SavedTraveler,
  type SearchLeg,
  type SearchTraveler,
  type TimeWindow,
  type TravelerCounts,
  type TravelerType,
} from '@travel-ui/core';

/** The groups of criteria an app can turn on. None: origin, destination, dates and Travelers only. */
export type SearchFeature = 'cabin' | 'bags' | 'stops' | 'times' | 'airlines' | 'fareType' | 'fareConditions' | 'codes';

export interface DraftLeg {
  origin?: PlaceSuggestion | undefined;
  destination?: PlaceSuggestion | undefined;
  date: IsoDate | '';
  departureTime?: TimeWindow | undefined;
  arrivalTime?: TimeWindow | undefined;
}
/** A Saved traveler taking part. `bornOn`, when known, sets the type again if the departure date moves. */
export type Chosen = SearchTraveler & { readonly bornOn?: IsoDate | undefined; readonly age?: number | undefined };

export interface Draft extends Pick<FlightSearch, 'tripType'> {
  /** Multi-city uses every entry. A round trip reads the first, and the second for its date and times. */
  legs: readonly DraftLeg[];
  /** Travelers added by count, on top of `chosen`. */
  counts: TravelerCounts;
  chosen: readonly Chosen[];
  /** As typed: "CDG, FRA". */
  connectVia: string;
  preferredAirlines: readonly string[];
  excludedAirlines: readonly string[];
  codes: readonly CorporateCode[];
  cabin?: FlightSearch['cabin'] | undefined;
  maxStops?: number | undefined;
  maxDuration?: string | undefined;
  alliance?: FlightSearch['alliance'] | undefined;
  fareType?: FlightSearch['fareType'] | undefined;
  fareConditions?: FlightSearch['fareConditions'] | undefined;
}

export type SearchError = 'origin' | 'destination' | 'samePlace' | 'date' | 'dateOrder' | 'returnDate' | 'noTraveler' | 'childAge' | 'infants' | 'tooMany' | 'codeAirline' | 'codeMissing' | 'connectVia';
export const CODE_KINDS = ['corporateCode', 'tourCode', 'trackingReference'] as const;
export type CodeKind = (typeof CODE_KINDS)[number];
/** The codes each airline needs, by IATA code. */
export type CodeFields = Readonly<Record<string, readonly CodeKind[]>>;
/** `leg` points at the field's row. */
export interface Problem {
  readonly error: SearchError;
  readonly leg?: number | undefined;
}

export const cardsOf = (saved: Pick<SavedTraveler, 'loyalty' | 'loyaltyCards'>): LoyaltyCard[] => {
  const cards = [...(saved.loyalty ? [saved.loyalty] : []), ...(saved.loyaltyCards ?? [])];
  return cards.filter((card, i) => cards.findIndex((other) => other.program === card.program && other.number === card.number) === i);
};

export function typeOn(bornOn: IsoDate, date: IsoDate, adultAge: number): TravelerType {
  const age = ageOn(bornOn, date);
  return age < 2 ? 'infant' : age < adultAge ? 'child' : 'adult';
}

/** The chosen Saved travelers as they are on the departure date. */
export function chosenOn(chosen: readonly Chosen[], date: IsoDate | '', adultAge: number): Chosen[] {
  return chosen.map((t) => (t.bornOn && isIsoDate(date) ? { ...t, type: typeOn(t.bornOn, date, adultAge), age: ageOn(t.bornOn, date) } : t));
}

export function allCounts(draft: Draft, today: IsoDate | undefined, adultAge: number): TravelerCounts {
  const chosen = chosenOn(draft.chosen, draft.legs[0]?.date || today || '', adultAge);
  const of = (type: TravelerType) => chosen.filter((t) => t.type === type);
  return {
    adults: draft.counts.adults + of('adult').length,
    childAges: [...of('child').map((t) => t.age ?? null), ...draft.counts.childAges],
    infants: draft.counts.infants + of('infant').length,
  };
}

/** How far each count may go, so that no press leads to a Search the rules refuse. */
export function countLimits(draft: Draft, today: IsoDate | undefined, adultAge: number, maxTravelers: number) {
  const all = allCounts(draft, today, adultAge);
  const total = all.adults + all.childAges.length + all.infants;
  const room = Math.max(0, maxTravelers - total);
  const { adults, childAges, infants } = draft.counts;
  const savedAdults = all.adults - adults;
  const savedInfants = all.infants - infants;
  return {
    // Someone must travel, and every infant needs an adult.
    adults: { min: Math.min(adults, Math.max(total === adults ? 1 : 0, all.infants - savedAdults)), max: adults + room },
    children: { min: Math.min(childAges.length, total === childAges.length ? 1 : 0), max: childAges.length + room },
    infants: { min: 0, max: Math.max(infants, Math.min(infants + room, all.adults - savedInfants)) },
  };
}

/** The departure times offered as one press. Anything else is typed as exact times. */
export const TIME_PRESETS = {
  morning: { from: '05:00', to: '11:59' },
  afternoon: { from: '12:00', to: '17:59' },
  evening: { from: '18:00', to: '23:59' },
} as const satisfies Record<string, TimeWindow>;
export type TimePreset = keyof typeof TIME_PRESETS;

export function presetOf(value: TimeWindow | undefined): TimePreset | 'any' | 'custom' {
  if (!value?.from && !value?.to) return 'any';
  const found = (Object.keys(TIME_PRESETS) as TimePreset[]).find((key) => TIME_PRESETS[key].from === value.from && TIME_PRESETS[key].to === value.to);
  return found ?? 'custom';
}

/** The legs the trip type asks for. */
export function legsOf({ tripType, legs }: Pick<Draft, 'tripType' | 'legs'>): DraftLeg[] {
  const [out = { date: '' as const }, back] = legs;
  if (tripType === 'oneWay') return [out];
  if (tripType === 'multiCity') return [...legs];
  return [out, { ...back, date: back?.date ?? '', origin: out.destination, destination: out.origin }];
}

const viaCodes = (text: string) => text.toUpperCase().split(/[\s,;]+/).filter(Boolean);
/** A listed airline sends only its own codes, so a box that is not on screen is never sent. */
const trimmed = (code: CorporateCode, fields?: CodeFields): CorporateCode => ({
  airline: code.airline,
  ...Object.fromEntries((fields?.[code.airline] ?? CODE_KINDS).flatMap((kind) => (code[kind]?.trim() ? [[kind, code[kind].trim()]] : []))),
});
export const hasCode = (code: CorporateCode, fields?: CodeFields) => Object.keys(trimmed(code, fields)).length > 1;
/** What a listed airline still lacks, once one of its codes is typed. */
export const missingCodes = (code: CorporateCode, fields?: CodeFields): readonly CodeKind[] =>
  fields?.[code.airline] && hasCode(code, fields) ? fields[code.airline]!.filter((kind) => !code[kind]?.trim()) : [];

export function findProblems(draft: Draft, features: ReadonlySet<SearchFeature>, options: { today?: IsoDate | undefined; adultAge: number; maxTravelers: number; codeFields?: CodeFields | undefined }): Problem[] {
  const found: Problem[] = [];
  const legs = legsOf(draft);
  legs.forEach((leg, i) => {
    // The return leg of a round trip has only a date of its own.
    const back = draft.tripType === 'roundTrip' && i === 1;
    if (!back) {
      if (!leg.origin) found.push({ error: 'origin', leg: i });
      if (!leg.destination) found.push({ error: 'destination', leg: i });
      else if (leg.destination.id === leg.origin?.id) found.push({ error: 'samePlace', leg: i });
    }
    const after = i ? legs[i - 1]!.date : (options.today ?? '');
    if (!isIsoDate(leg.date)) found.push({ error: back ? 'returnDate' : 'date', leg: i });
    else if (after && leg.date < after) found.push({ error: 'dateOrder', leg: i });
  });
  const { adults, childAges, infants } = allCounts(draft, options.today, options.adultAge);
  const total = adults + childAges.length + infants;
  if (!total) found.push({ error: 'noTraveler' });
  if (childAges.includes(null)) found.push({ error: 'childAge' });
  if (infants > adults) found.push({ error: 'infants' });
  if (total > options.maxTravelers) found.push({ error: 'tooMany' });
  if (features.has('codes') && draft.codes.some((code) => !code.airline && hasCode(code))) found.push({ error: 'codeAirline' });
  if (features.has('codes') && draft.codes.some((code) => missingCodes(code, options.codeFields).length)) found.push({ error: 'codeMissing' });
  if (features.has('stops') && viaCodes(draft.connectVia).some((code) => !/^[A-Z]{3}$/.test(code))) found.push({ error: 'connectVia' });
  return found;
}

const window = (value: TimeWindow | undefined): TimeWindow | undefined =>
  value?.from || value?.to ? { ...(value.from && { from: value.from }), ...(value.to && { to: value.to }) } : undefined;

/** Call only when `findProblems` is empty. A criterion whose feature is off is not sent. */
export function toSearch(draft: Draft, features: ReadonlySet<SearchFeature>, today: IsoDate | undefined, adultAge: number, codeFields?: CodeFields): FlightSearch {
  const on = (feature: SearchFeature) => features.has(feature);
  const legs = legsOf(draft).map((leg): SearchLeg => {
    const departureTime = on('times') ? window(leg.departureTime) : undefined;
    const arrivalTime = on('times') ? window(leg.arrivalTime) : undefined;
    return { origin: leg.origin!, destination: leg.destination!, date: leg.date, ...(departureTime && { departureTime }), ...(arrivalTime && { arrivalTime }) };
  }) as [SearchLeg, ...SearchLeg[]];
  const chosen = chosenOn(draft.chosen, draft.legs[0]?.date ?? '', adultAge).map(({ bornOn: _, age: __, ...traveler }): SearchTraveler => traveler);
  const via = on('stops') ? viaCodes(draft.connectVia) : [];
  const codes = on('codes') ? draft.codes.filter((code) => hasCode(code, codeFields)).map((code) => trimmed(code, codeFields)) : [];
  const conditions = {
    ...(on('fareConditions') && draft.fareConditions?.refundable && { refundable: true }),
    ...(on('fareConditions') && draft.fareConditions?.changeable && { changeable: true }),
    ...(on('bags') && draft.fareConditions?.checkedBag && { checkedBag: true }),
  };
  return {
    tripType: draft.tripType,
    legs,
    travelers: allCounts(draft, today, adultAge),
    ...(chosen.length && { savedTravelers: chosen }),
    ...(on('cabin') && draft.cabin && { cabin: draft.cabin }),
    ...(on('stops') && draft.maxStops !== undefined && { maxStops: draft.maxStops }),
    ...(via.length && { connectVia: via }),
    ...(on('times') && draft.maxDuration && { maxDuration: draft.maxDuration }),
    ...(on('airlines') && draft.preferredAirlines.length && { preferredAirlines: draft.preferredAirlines }),
    ...(on('airlines') && draft.excludedAirlines.length && { excludedAirlines: draft.excludedAirlines }),
    ...(on('airlines') && draft.alliance && { alliance: draft.alliance }),
    ...(on('fareType') && draft.fareType && { fareType: draft.fareType }),
    ...(Object.keys(conditions).length && { fareConditions: conditions }),
    ...(codes.length && { corporateCodes: codes }),
  };
}

const reversed = (a: SearchLeg, b: SearchLeg) => a.origin.id === b.destination.id && a.destination.id === b.origin.id;

/** A trip's type and legs as the form holds them. An open-jaw shows as multi-city, where both ends can be typed. */
export function tripOf({ tripType, legs }: FlightSearch): Pick<Draft, 'tripType' | 'legs'> {
  const openJaw = tripType === 'roundTrip' && legs[1] !== undefined && !reversed(legs[0], legs[1]);
  return { tripType: openJaw ? 'multiCity' : tripType, legs };
}

export function toDraft(search: Partial<FlightSearch> | undefined, origin: PlaceSuggestion | undefined, saved: readonly SavedTraveler[] = []): Draft {
  const trip = search?.legs ? tripOf({ tripType: 'roundTrip', travelers: { adults: 1, childAges: [], infants: 0 }, ...search } as FlightSearch) : { tripType: search?.tripType ?? 'roundTrip', legs: [{ origin, date: '' as const }] };
  const chosen: Chosen[] = (search?.savedTravelers ?? []).map((t) => ({ ...t, bornOn: saved.find((s) => s.id === t.savedTravelerId)?.bornOn }));
  // The counts of a search include its Saved travelers: take them out again.
  const counts = search?.travelers ?? { adults: 1, childAges: [], infants: 0 };
  const of = (type: TravelerType) => chosen.filter((t) => t.type === type).length;
  return {
    ...trip,
    counts: search?.travelers
      ? { adults: Math.max(0, counts.adults - of('adult')), childAges: counts.childAges.slice(of('child')), infants: Math.max(0, counts.infants - of('infant')) }
      : counts,
    chosen,
    cabin: search?.cabin,
    maxStops: search?.maxStops,
    maxDuration: search?.maxDuration,
    connectVia: search?.connectVia?.join(', ') ?? '',
    preferredAirlines: search?.preferredAirlines ?? [],
    excludedAirlines: search?.excludedAirlines ?? [],
    alliance: search?.alliance,
    fareType: search?.fareType,
    fareConditions: search?.fareConditions,
    codes: search?.corporateCodes ?? [],
  };
}
