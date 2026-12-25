import {
  ageOn,
  asciiDigits,
  callingCode,
  isIsoDate,
  mobileLength,
  phoneDigits,
  readPhone,
  toE164,
  type CountryCode,
  type IsoDate,
  type SavedTraveler,
  type Sex,
  type Title,
  type TravelDocument,
  type Traveler,
  type TravelerDetails,
  type TravelerType,
} from '@travel-ui/core';

/** One Traveler's fields as typed. Dates are ISO once they are real dates, and the raw text until then. */
export const EMPTY = {
  givenName: '',
  middleName: '',
  familyName: '',
  bornOn: '',
  sex: '',
  /** Empty: follows the sex and Traveler type. */
  title: '',
  nationality: '',
  passportNumber: '',
  passportExpiresOn: '',
  /** Empty: the nationality. */
  passportCountry: '',
  otherType: '',
  otherNumber: '',
  otherExpiresOn: '',
  otherCountry: '',
  email: '',
  phoneCountry: '',
  phone: '',
  loyaltyProgram: '',
  loyaltyNumber: '',
  meal: '',
  wheelchair: '',
  ownWheelchair: '',
  blind: '',
  deaf: '',
  bassinet: '',
  residenceCountry: '',
  birthPlace: '',
  destinationAddress: '',
  knownTravelerNumber: '',
  redressNumber: '',
};
export type Draft = typeof EMPTY;
export type FieldName = keyof Draft;

/** IATA special service codes, by the field that asks for them. */
export const SERVICES = {
  meal: ['MOML', 'VLML', 'VGML', 'KSML', 'GFML', 'DBML', 'CHML', 'BBML'],
  wheelchair: ['WCHR', 'WCHS', 'WCHC'],
  ownWheelchair: ['WCMP', 'WCBD', 'WCBW', 'WCLB'],
  blind: ['BLND'],
  deaf: ['DEAF'],
  bassinet: ['BSCT'],
} as const satisfies Partial<Record<FieldName, readonly string[]>>;
type ServiceField = keyof typeof SERVICES;
const SERVICE_FIELDS = Object.keys(SERVICES) as ServiceField[];

export function toDraft(details: Partial<TravelerDetails>, phoneCountry: CountryCode): Draft {
  const passport = details.documents?.find((d) => d.type === 'passport');
  const other = details.documents?.find((d) => d !== passport);
  const phone = readPhone(details.phone ?? '', phoneCountry);
  const draft: Draft = {
    ...EMPTY,
    givenName: details.givenName ?? '',
    middleName: details.middleName ?? '',
    familyName: details.familyName ?? '',
    bornOn: details.bornOn ?? '',
    sex: details.sex ?? '',
    title: details.title ?? '',
    nationality: details.nationality ?? '',
    passportNumber: passport?.number ?? '',
    passportExpiresOn: passport?.expiresOn ?? '',
    passportCountry: passport?.issuingCountry ?? '',
    otherType: other?.type ?? '',
    otherNumber: other?.number ?? '',
    otherExpiresOn: other?.expiresOn ?? '',
    otherCountry: other?.issuingCountry ?? '',
    email: details.email ?? '',
    phoneCountry: phone.country,
    phone: phone.number,
    loyaltyProgram: details.loyalty?.program ?? '',
    loyaltyNumber: details.loyalty?.number ?? '',
    residenceCountry: details.residenceCountry ?? '',
    birthPlace: details.birthPlace ?? '',
    destinationAddress: details.destinationAddress ?? '',
    knownTravelerNumber: details.knownTravelerNumber ?? '',
    redressNumber: details.redressNumber ?? '',
  };
  for (const field of SERVICE_FIELDS) draft[field] = SERVICES[field].find((code) => details.specialServices?.includes(code)) ?? '';
  return draft;
}

type Defined<T> = { [K in keyof T]: Exclude<T[K], undefined> };
/** Drops empty and undefined values, so an optional field nobody filled is absent. */
const filled = <T extends object>(value: T) =>
  Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined && v !== '')) as Partial<Defined<T>>;

/** Call it only on a draft with no problems. */
export function toDetails(draft: Draft, type: TravelerType): TravelerDetails {
  const document = (kind: string, number: string, expiresOn: string, issuingCountry: string) =>
    number ? [{ type: kind as TravelDocument['type'], number, ...filled({ expiresOn, issuingCountry }) }] : [];
  const documents = [
    ...document('passport', draft.passportNumber, draft.passportExpiresOn, draft.passportCountry || draft.nationality),
    ...document(draft.otherType, draft.otherNumber, draft.otherExpiresOn, draft.otherCountry),
  ];
  // An own wheelchair only counts with wheelchair help: its field is hidden otherwise.
  const specialServices = SERVICE_FIELDS.filter((f) => f !== 'ownWheelchair' || draft.wheelchair).flatMap((f) => draft[f] || []);
  return {
    givenName: draft.givenName,
    familyName: draft.familyName,
    bornOn: draft.bornOn,
    sex: draft.sex as Sex,
    ...filled({
      middleName: draft.middleName,
      title: titleOf(draft, type),
      nationality: draft.nationality,
      documents: documents.length ? documents : undefined,
      email: draft.email,
      phone: draft.phone && toE164({ country: draft.phoneCountry, number: draft.phone }),
      loyalty: draft.loyaltyNumber ? { program: draft.loyaltyProgram, number: draft.loyaltyNumber } : undefined,
      specialServices: specialServices.length ? specialServices : undefined,
      residenceCountry: draft.residenceCountry,
      birthPlace: draft.birthPlace,
      destinationAddress: draft.destinationAddress,
      knownTravelerNumber: draft.knownTravelerNumber,
      redressNumber: draft.redressNumber,
    }),
  };
}

/** The chosen title, or the usual one for this sex and Traveler type. */
export function titleOf(draft: Draft, type: TravelerType): Title {
  if (draft.title) return draft.title as Title;
  if (draft.sex === 'F') return type === 'adult' ? 'ms' : 'miss';
  if (draft.sex === 'M') return type === 'adult' ? 'mr' : 'master';
  return 'none';
}

// Letters with no accent to drop, as passports spell them (ICAO 9303).
const SPELLED: Record<string, string> = { Æ: 'AE', Œ: 'OE', Ø: 'OE', Å: 'AA', Ł: 'L', Đ: 'D', Ð: 'D', Þ: 'TH', Ä: 'AE', Ö: 'OE', Ü: 'UE' };
const TITLES: Record<Title, string> = { mr: ' MR', ms: ' MS', mrs: ' MRS', miss: ' MISS', master: ' MSTR', dr: ' DR', none: '' };

/** The Name on ticket, or undefined until both names are there in Latin letters. */
export function nameOnTicket(draft: Draft, type: TravelerType): string | undefined {
  // German-language passports write Ä as AE. Others mostly write A.
  const spelled = ['DE', 'AT', 'CH', 'LI'].includes(draft.nationality) ? /[ÆŒØÅŁĐÐÞÄÖÜ]/g : /[ÆŒØÅŁĐÐÞ]/g;
  const letters = (name: string) =>
    name
      .normalize('NFC')
      .toUpperCase()
      .replace(spelled, (c) => SPELLED[c]!)
      .replace(/-/g, ' ')
      .normalize('NFD')
      .replace(/[^A-Z ]/g, '')
      .trim();
  if (![draft.givenName, draft.middleName, draft.familyName].every(isLatin)) return undefined;
  const [family, given] = [letters(draft.familyName), letters(`${draft.givenName} ${draft.middleName}`)];
  return family && given ? `${family}/${given}${TITLES[titleOf(draft, type)]}` : undefined;
}

const isLatin = (name: string) => /^[\p{Script=Latin}\p{M}' -]*$/u.test(name);
/** A required name: Latin, with at least one letter. */
const isName = (name: string) => isLatin(name) && /\p{L}/u.test(name);

/** Tidies a name once the person leaves the field. All capitals or all small letters become a normal name. */
export function tidyName(text: string): string {
  const name = text.replace(/[’`´]/g, "'").replace(/[.,;_]/g, ' ').replace(/\s*-\s*/g, '-').replace(/\s+/g, ' ').trim();
  if (name !== name.toUpperCase() && name !== name.toLowerCase()) return name;
  return name.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_, before: string, letter: string) => before + letter.toUpperCase());
}

export const tidyCode = (text: string): string => asciiDigits(text).toUpperCase().replace(/[^A-Z0-9]/g, '');
export const tidyEmail = (text: string): string => text.replace(/\s/g, '').toLowerCase();

const DOMAINS: Record<string, string> = {
  'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'hotmial.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com', 'yaho.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com',
};
/** The address with a common domain typo fixed, to offer and never to apply. */
export function suggestEmail(email: string): string | undefined {
  const [name, domain] = email.split('@');
  const fixed = domain && Object.hasOwn(DOMAINS, domain) ? DOMAINS[domain] : undefined;
  return fixed && `${name}@${fixed}`;
}

/** Facts of the trip the checks need. */
export interface Trip {
  readonly departure: IsoDate;
  /** Day of the last flight: an infant must be under 2 until then. */
  readonly lastFlight: IsoDate;
  /** Day the last flight lands: a passport must be valid until then. */
  readonly end: IsoDate;
  readonly passportRequired: boolean;
  /** Age from which the provider sells an adult fare. */
  readonly adultAge: number;
}

/** A message key and its values. `date` values are ISO; the form writes them in words. */
export type Problem = readonly [key: ProblemKey, values?: { readonly age?: number; readonly min?: number; readonly max?: number; readonly date?: IsoDate; readonly code?: string; readonly expected?: number; readonly count?: number }];
export type ProblemKey =
  | 'givenNameMissing' | 'surnameMissing' | 'nameLatin' | 'bornMissing' | 'dateInvalid' | 'bornFuture' | 'bornOld' | 'ageAdult' | 'ageChild'
  | 'ageInfant' | 'infantTurnsTwo' | 'sexMissing' | 'nationalityMissing' | 'documentMissing' | 'documentShort' | 'documentTypeMissing'
  | 'expiryMissing' | 'documentExpired' | 'emailMissing' | 'emailInvalid' | 'phoneMissing' | 'phoneLength' | 'phoneInvalid'
  | 'loyaltyMissing' | 'loyaltyProgramMissing' | 'lapMissing' | 'seatPending';
/** `seat` is the Lap infant pairing, which lives outside the draft. */
export type Problems = Partial<Record<FieldName | 'seat', Problem>>;

/** In the order the fields show. The first problem is the one to focus. */
export function findProblems(draft: Draft, traveler: Traveler, trip: Trip): Problems {
  const found: Problems = {};
  const { type } = traveler;
  if (!draft.givenName) found.givenName = ['givenNameMissing'];
  else if (!isName(draft.givenName)) found.givenName = ['nameLatin'];
  if (!draft.familyName) found.familyName = ['surnameMissing'];
  else if (!isName(draft.familyName)) found.familyName = ['nameLatin'];
  if (!isLatin(draft.middleName)) found.middleName = ['nameLatin'];

  const born = draft.bornOn;
  if (!born) found.bornOn = ['bornMissing'];
  else if (!isIsoDate(born)) found.bornOn = ['dateInvalid'];
  else if (born > trip.departure) found.bornOn = ['bornFuture'];
  else {
    const age = ageOn(born, trip.departure);
    if (age > 120) found.bornOn = ['bornOld'];
    else if (type === 'adult' && age < trip.adultAge) found.bornOn = ['ageAdult', { age, min: trip.adultAge }];
    else if (type === 'child' && (age < 2 || age >= trip.adultAge)) found.bornOn = ['ageChild', { age, max: trip.adultAge - 1 }];
    else if (type === 'infant' && age >= 2) found.bornOn = ['ageInfant', { age }];
    else if (type === 'infant' && !traveler.hasSeat && ageOn(born, trip.lastFlight) >= 2) found.bornOn = ['infantTurnsTwo', { date: trip.lastFlight }];
  }
  // Saved details come from the app: anything but F or M is asked again.
  if (draft.sex !== 'F' && draft.sex !== 'M') found.sex = ['sexMissing'];

  // Not required by the provider: only a half-filled passport is a problem.
  const passport = trip.passportRequired || Boolean(draft.passportNumber || draft.passportExpiresOn);
  if (passport && !draft.nationality) found.nationality = ['nationalityMissing'];
  if (passport && !draft.passportNumber) found.passportNumber = ['documentMissing'];
  // shortcut: no country's exact format is checked, only that a number was not cut short. Add rules when a provider sends them.
  else if (passport && draft.passportNumber.length < 5) found.passportNumber = ['documentShort'];
  if (passport && !draft.passportExpiresOn) found.passportExpiresOn = ['expiryMissing'];
  else if (passport && !isIsoDate(draft.passportExpiresOn)) found.passportExpiresOn = ['dateInvalid'];
  else if (passport && draft.passportExpiresOn < trip.end) found.passportExpiresOn = ['documentExpired', { date: trip.end }];

  const loyalty = Boolean(draft.loyaltyProgram || draft.loyaltyNumber);
  if (loyalty && !draft.loyaltyProgram) found.loyaltyProgram = ['loyaltyProgramMissing'];
  if (loyalty && !draft.loyaltyNumber) found.loyaltyNumber = ['loyaltyMissing'];
  Object.assign(found, findContactProblems(draft, false));
  const other = Boolean(draft.otherType || draft.otherNumber || draft.otherExpiresOn || draft.otherCountry);
  if (other && !draft.otherType) found.otherType = ['documentTypeMissing'];
  if (other && !draft.otherNumber) found.otherNumber = ['documentMissing'];
  if (draft.otherExpiresOn && !isIsoDate(draft.otherExpiresOn)) found.otherExpiresOn = ['dateInvalid'];
  else if (draft.otherExpiresOn && draft.otherExpiresOn < trip.departure) found.otherExpiresOn = ['documentExpired', { date: trip.departure }];
  return found;
}

export function findContactProblems({ email, phone, phoneCountry }: Pick<Draft, 'email' | 'phone' | 'phoneCountry'>, required: boolean) {
  const found: Pick<Problems, 'email' | 'phone'> = {};
  if (!email) {
    if (required) found.email = ['emailMissing'];
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) found.email = ['emailInvalid'];

  const count = phoneDigits(phone, phoneCountry).length;
  const expected = mobileLength(phoneCountry);
  const code = callingCode(phoneCountry);
  if (!phone) {
    if (required) found.phone = ['phoneMissing'];
  } else if (phone.startsWith('+') || !code) found.phone = ['phoneInvalid'];
  else if (expected !== undefined && count !== expected) found.phone = ['phoneLength', { code, expected, count }];
  // E.164 allows 15 digits with the calling code.
  else if (count < 4 || count + code.length > 15) found.phone = ['phoneInvalid'];
  return found;
}

/** Many countries want this many months left on the passport. It is a warning: entry rules differ. */
export function expiresSoon(expiresOn: string, tripEnd: IsoDate): boolean {
  const [year, month, day] = tripEnd.split('-').map(Number) as [number, number, number];
  const limit = new Date(Date.UTC(year, month - 1 + 6, day)).toISOString().slice(0, 10);
  return isIsoDate(expiresOn) && expiresOn >= tripEnd && expiresOn < limit;
}

/** Which adult holds each Lap infant: infant id to adult id. */
export type Laps = Readonly<Record<string, string>>;

/** The chosen pairs that still hold (`latest` wins a clash), then the first free adult for each other Lap infant. */
export function pairLaps(travelers: readonly Traveler[], chosen: Laps, latest?: string): Laps {
  const free = new Set(travelers.filter((t) => t.type === 'adult').map((t) => t.id));
  const infants = travelers.filter((t) => t.type === 'infant' && !t.hasSeat);
  const pairs: Record<string, string> = {};
  const pair = (infant: string, adult: string | undefined) => {
    if (adult !== undefined && free.delete(adult)) pairs[infant] = adult;
  };
  for (const { id } of [...infants.filter((t) => t.id === latest), ...infants]) pair(id, chosen[id]);
  for (const { id } of infants) if (!pairs[id]) pair(id, [...free][0]);
  return pairs;
}

/** Puts an infant on an adult's lap. An infant already there takes the other's place. */
export function moveLap(laps: Laps, infant: string, adult: string): Laps {
  const next: Record<string, string> = { ...laps };
  const before = next[infant];
  delete next[infant];
  const other = holding(next, adult);
  if (other) delete next[other];
  if (other && before) next[other] = before;
  return { ...next, [infant]: adult };
}

export const holding = (laps: Laps, adult: string): string | undefined => Object.keys(laps).find((infant) => laps[infant] === adult);

/** Whether a Saved traveler can fly as this Traveler type. Unknown birth date: yes. */
export function fitsType(saved: SavedTraveler, type: TravelerType, trip: Trip): boolean {
  if (!saved.bornOn) return true;
  const age = ageOn(saved.bornOn, trip.departure);
  return type === (age < 2 ? 'infant' : age < trip.adultAge ? 'child' : 'adult');
}

export const searchable = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export function matches(saved: SavedTraveler, query: string): boolean {
  const text = searchable([saved.givenName, saved.familyName, saved.email].filter(Boolean).join(' '));
  const digits = query.replace(/\D/g, '').replace(/^0+/, '');
  return searchable(query).trim().split(/\s+/).every((word) => text.includes(word)) || (digits.length > 3 && Boolean(saved.phone?.includes(digits)));
}
