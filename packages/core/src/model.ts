/**
 * Normalized data model: provider-agnostic shapes per CONTEXT.md, derived from real provider shapes
 * (Duffel / NDC: decimal-string totals, place-local `departing_at` plus airport `time_zone`, marketing vs
 * operating carrier, per-passenger per-segment baggage).
 *
 * Rule: later sprints may add optional fields only. Any non-additive change needs an ADR.
 * Types only: this module has no runtime code.
 */

/** ISO 4217 currency code, e.g. "EUR", "JPY", "KWD". */
export type CurrencyCode = string;
/** Money exactly as the provider sent it. `amount` is a decimal string ("1234.50"), never a float (ADR 0002). */
export interface Money {
  readonly amount: string;
  readonly currency: CurrencyCode;
}

/** Place-local time: ISO 8601 local date-time without offset + IANA zone of the place (ADR 0002). */
export interface PlaceLocalTime {
  readonly dateTime: string;
  readonly timeZone: string;
}
/** ISO 8601 duration, e.g. "PT13H25M". */
export type IsoDuration = string;

export interface Location {
  readonly iataCode: string;
  readonly name?: string;
  readonly cityName?: string;
  readonly countryCode?: string;
}
export interface Carrier {
  readonly iataCode: string;
  readonly name?: string;
}
export interface SegmentEndpoint {
  readonly location: Location;
  readonly time: PlaceLocalTime;
  readonly terminal?: string;
}

/** A star category or a review score, as the provider sent it. `value` is on a 0..`max` scale. */
export interface RatingValue {
  /** 4, 4.5, 8.6 */
  readonly value: number;
  /** 5 for stars, 10 for most review scores. */
  readonly max: number;
  /** Number of reviews behind a score. Absent for an official star category. */
  readonly count?: number;
}

export type CabinClass = 'economy' | 'premiumEconomy' | 'business' | 'first';

/** A service on board: offered or not, and whether the ticket includes it. No `cost`: the provider did not say. */
export interface CabinService {
  readonly available: boolean;
  readonly cost?: 'free' | 'paid' | 'freeOrPaid';
}

/**
 * In-cabin features of one Segment, for the cabin sold (Duffel `cabin.amenities`). Every field is optional:
 * absent means unknown, never "no".
 */
export interface Amenities {
  readonly wifi?: CabinService;
  /** A meal or snack served on board. */
  readonly meal?: CabinService;
  readonly power?: boolean;
  readonly seatPitch?: 'less' | 'standard' | 'more';
  readonly seatType?: 'standard' | 'extraLegroom' | 'skycouch' | 'recliner' | 'angleFlat' | 'fullFlat' | 'suite';
}

/** One flight with one flight number. Codeshare when operatingCarrier differs from marketingCarrier. */
export interface Segment {
  readonly id: string;
  readonly departure: SegmentEndpoint;
  readonly arrival: SegmentEndpoint;
  readonly marketingCarrier: Carrier;
  /** Without carrier code, e.g. "1234". */
  readonly marketingFlightNumber: string;
  readonly operatingCarrier?: Carrier;
  /** Flight number of the operating carrier on a Codeshare, without carrier code, e.g. "5055". */
  readonly operatingFlightNumber?: string;
  readonly duration?: IsoDuration;
  readonly cabin?: CabinClass;
  readonly amenities?: Amenities;
}
/**
 * Provider facts about one Connection that its two Segments cannot show.
 * Connection time, airport change, terminal change and overnight are derived from the Segments, not stored here.
 */
export interface Connection {
  /** Separately ticketed (self-transfer): the traveler may need to collect bags, check in again and pass security. */
  readonly selfTransfer?: boolean;
  /** Minimum connection time for this Connection, as the provider sent it. Absent means unknown, never assumed. */
  readonly minimumConnectionTime?: IsoDuration;
}
/** One-way journey origin -> destination; Connections are the gaps between consecutive segments. */
export interface Leg {
  readonly id: string;
  readonly segments: readonly [Segment, ...Segment[]];
  readonly duration?: IsoDuration;
  /** One entry per Connection, in order: index i is between segments[i] and segments[i + 1]. A missing entry means no facts. */
  readonly connections?: readonly Connection[];
}

export type TravelerType = 'adult' | 'child' | 'infant';
export interface Traveler {
  readonly id: string;
  readonly type: TravelerType;
  readonly givenName?: string;
  readonly familyName?: string;
  readonly age?: number;
  /** Infants only. True: an Own seat. Absent or false: a Lap infant. */
  readonly hasSeat?: boolean;
}

/** ISO 3166-1 alpha-2, e.g. "TN". */
export type CountryCode = string;
/** As printed in the passport (ICAO 9303). */
export type Sex = 'F' | 'M';
/** One airline's frequent flyer account. `program` is the airline's IATA code. */
export interface LoyaltyCard {
  readonly program: string;
  readonly number: string;
}
/** `none`: the person chose no title. Absent: nobody chose, so the form suggests one. */
export type Title = 'mr' | 'ms' | 'mrs' | 'miss' | 'master' | 'dr' | 'none';
export interface TravelDocument {
  readonly type: 'passport' | 'nationalId' | 'residencePermit' | 'visa';
  readonly number: string;
  readonly expiresOn?: IsoDate;
  readonly issuingCountry?: CountryCode;
}
/** What a booking needs to know about one Traveler. Names keep their accents: the airline makes the Name on ticket. */
export interface TravelerDetails {
  readonly givenName: string;
  /** Printed after the given name on the ticket. */
  readonly middleName?: string;
  readonly familyName: string;
  readonly bornOn: IsoDate;
  readonly sex: Sex;
  readonly title?: Title;
  readonly nationality?: CountryCode;
  readonly documents?: readonly TravelDocument[];
  readonly email?: string;
  /** E.164, e.g. "+33639980012". */
  readonly phone?: string;
  readonly loyalty?: LoyaltyCard;
  /** Cards beyond `loyalty`, one per airline. A search sends them all. */
  readonly loyaltyCards?: readonly LoyaltyCard[];
  /** IATA special service codes, e.g. "VGML", "WCHR". Requests: the airline confirms them. */
  readonly specialServices?: readonly string[];
  readonly residenceCountry?: CountryCode;
  readonly birthPlace?: string;
  readonly destinationAddress?: string;
  /** US TSA PreCheck and similar programs. */
  readonly knownTravelerNumber?: string;
  readonly redressNumber?: string;
}
/** Traveler details the app keeps for reuse. Any of them may be missing. */
export interface SavedTraveler extends Partial<TravelerDetails> {
  readonly id: string;
}

export type Availability =
  | { readonly status: 'available' }
  | { readonly status: 'limited'; readonly remaining: number }
  | { readonly status: 'onRequest' }
  | { readonly status: 'soldOut' };

export interface BagQuantity {
  readonly quantity: number;
  readonly maxWeight?: { readonly value: number; readonly unit: 'kg' | 'lb' };
}
/** Bags included per traveler and per segment. Omitted scope = whole offer / all travelers. */
export interface BaggageAllowance {
  readonly carryOn?: BagQuantity;
  readonly checked?: BagQuantity;
  readonly travelerIds?: readonly string[];
  readonly segmentIds?: readonly string[];
}

export type FareRule = 'included' | 'withFee' | 'notAllowed';
export interface FareBrand {
  readonly name: string;
  readonly code?: string;
  readonly change?: FareRule;
  readonly refund?: FareRule;
}

export type PriceLineKind = 'baseFare' | 'taxes' | 'fees' | 'discount';
/** One line of a Price breakdown, as the provider computed it. */
export interface PriceLine {
  readonly kind: PriceLineKind;
  /** Signed as it affects the total: a discount is negative ("-50.00"). */
  readonly amount: Money;
  /** Provider text ("Airport tax", "VAT"), shown as sent and never translated. Absent: the label comes from messages, by kind. */
  readonly label?: string;
  /** Technical code of the line, such as the IATA tax code "YQ" or "GB". Agent view only. */
  readonly code?: string;
  /** ISO 3166-1 alpha-2 country the line belongs to, such as the country that charges a tax. Agent view only. */
  readonly countryCode?: string;
  /** Not part of Offer.price, e.g. a city tax paid at the hotel. It may be in another currency. Never added to anything. */
  readonly excludedFromTotal?: boolean;
}
/** The price of all Travelers of one type. `total` is provider-computed (ADR 0002: we never multiply or sum). */
export interface TravelerTypePrice {
  readonly travelerType: TravelerType;
  readonly count: number;
  readonly total: Money;
  readonly perTraveler?: Money;
  /** Lines for one Traveler of this type (base fare, taxes). */
  readonly lines?: readonly PriceLine[];
}
/** How the provider built an Offer's price. Shown as sent; never checked or recomputed. */
export interface PriceBreakdown {
  readonly travelerTypes?: readonly TravelerTypePrice[];
  /** Offer-level lines (service fee, discount, excluded taxes), after the Traveler types. */
  readonly lines?: readonly PriceLine[];
}

/** One priced, bookable proposal. Base for flight and room offers. */
export interface Offer {
  readonly id: string;
  /** Total, computed by the provider (ADR 0002: we never sum). */
  readonly price: Money;
  readonly availability: Availability;
  /** ISO 8601 instant WITH offset or Z. */
  readonly expiresAt?: string;
  /** Present when the offer was repriced, and only then: a promotional "was" price is not expressible here. */
  readonly previousPrice?: Money;
  /** How the provider built `price`. The component shows it; it never checks or recomputes it. */
  readonly priceBreakdown?: PriceBreakdown;
}
export interface FlightOffer extends Offer {
  readonly legs: readonly [Leg, ...Leg[]];
  readonly travelers: readonly Traveler[];
  readonly fareBrand?: FareBrand;
  readonly baggage?: readonly BaggageAllowance[];
  /** The provider needs a passport for every Traveler to book (Duffel `passenger_identity_documents_required`). */
  readonly travelDocumentRequired?: boolean;
  /** Airlines whose frequent flyer numbers this Offer accepts (Duffel `supported_loyalty_programmes`). */
  readonly loyaltyPrograms?: readonly Carrier[];
}

export type BoardBasis = 'roomOnly' | 'breakfast' | 'halfBoard' | 'fullBoard' | 'allInclusive';
export interface CancellationPolicy {
  readonly refundable: boolean;
  /** Last moment to cancel for free, in the hotel's Place-local time. Present: the provider states free cancellation until then. Absent on a refundable rate: only "refundable" is known, and fees may apply. */
  readonly freeUntil?: PlaceLocalTime;
}
export interface Room {
  readonly id: string;
  /** Provider text, shown as sent. */
  readonly name: string;
  /** Provider text, e.g. "1 double bed". */
  readonly beds?: string;
  readonly maxOccupancy?: number;
}
/** One room with one rate plan. */
export interface RoomOffer extends Offer {
  readonly room: Room;
  readonly board?: BoardBasis;
  readonly cancellation?: CancellationPolicy;
  /** Nights the price covers. */
  readonly nights?: number;
  /** Provider-sent; never derived from price / nights. */
  readonly pricePerNight?: Money;
  /** A room-type review score, when the provider sends one. */
  readonly rating?: RatingValue;
}

/** Calendar date, ISO 8601 "2027-01-15": no time, no zone. Search dates are read on the calendar of the place. */
export type IsoDate = string;
/** A search date range. `end` absent: a single date, or the second date is not picked yet. */
export interface DateRange {
  readonly start: IsoDate;
  readonly end?: IsoDate;
}
/** Traveler counts for a search. Children = `childAges.length`; `null` = age not chosen yet. `rooms` only for stays. */
export interface TravelerCounts {
  readonly adults: number;
  readonly childAges: readonly (number | null)[];
  readonly infants: number;
  readonly rooms?: number;
}
export type PlaceKind = 'airport' | 'city' | 'property';
/** One place suggestion, as the consumer's place search returned it. Names are provider text, shown as sent. */
export interface PlaceSuggestion {
  readonly id: string;
  readonly kind: PlaceKind;
  readonly name: string;
  readonly iataCode?: string;
  readonly cityName?: string;
  /** ISO 3166-1 alpha-2; the country name comes from Intl.DisplayNames. */
  readonly countryCode?: string;
}
export type TripType = 'roundTrip' | 'oneWay' | 'multiCity';
export interface SearchLeg {
  readonly origin: PlaceSuggestion;
  readonly destination: PlaceSuggestion;
  readonly date: IsoDate;
  /** Departure window, "HH:MM" Place-local (Duffel `departure_time`). One end may be absent. */
  readonly departureTime?: TimeWindow;
  readonly arrivalTime?: TimeWindow;
}
export interface TimeWindow {
  readonly from?: string;
  readonly to?: string;
}
/** Which kind of fare a search asks for. Absent: not restricted. */
export type FareType = 'public' | 'private' | 'corporate';
export interface FareConditions {
  readonly refundable?: boolean;
  readonly changeable?: boolean;
  readonly checkedBag?: boolean;
}
/** What one airline issues for negotiated fares (Duffel `private_fares`, keyed there by `airline`). */
export interface CorporateCode {
  readonly airline: string;
  readonly corporateCode?: string;
  readonly tourCode?: string;
  readonly trackingReference?: string;
}
export type Alliance = 'oneworld' | 'skyTeam' | 'starAlliance';
/** A Saved traveler taking part in a search. Already included in `travelers` counts. */
export interface SearchTraveler {
  readonly savedTravelerId: string;
  readonly type: TravelerType;
  /** Providers ask for the names when a loyalty card is sent. */
  readonly givenName?: string;
  readonly familyName?: string;
  readonly loyaltyCards?: readonly LoyaltyCard[];
}
/** A complete flight search as a search form submits it. A round trip has two legs, the second one reversed. */
export interface FlightSearch {
  readonly tripType: TripType;
  readonly legs: readonly [SearchLeg, ...SearchLeg[]];
  readonly travelers: TravelerCounts;
  readonly savedTravelers?: readonly SearchTraveler[];
  readonly cabin?: CabinClass;
  /** Most Connections per Leg (Duffel `max_connections`). 0 is nonstop. */
  readonly maxStops?: number;
  readonly maxDuration?: IsoDuration;
  /** Airport codes to connect through. */
  readonly connectVia?: readonly string[];
  readonly preferredAirlines?: readonly string[];
  readonly excludedAirlines?: readonly string[];
  readonly alliance?: Alliance;
  readonly fareType?: FareType;
  readonly fareConditions?: FareConditions;
  readonly corporateCodes?: readonly CorporateCode[];
}
/** A trip the app offers to fill the search with: its own idea, or one searched before. */
export interface SearchSuggestion {
  readonly id: string;
  readonly search: FlightSearch;
  /** A starting price. FlightSearchBar shows the route only, never this price (FR-U4). */
  readonly price?: Money;
  readonly recent?: boolean;
}
export type FilterValue =
  | { readonly kind: 'stops'; readonly stops: number; readonly orMore?: boolean }
  | { readonly kind: 'carrier'; readonly carrier: Carrier }
  | { readonly kind: 'price'; readonly min?: Money; readonly max?: Money }
  | { readonly kind: 'amenity'; readonly label: string };
export type FilterKind = FilterValue['kind'];
export interface FilterOption {
  readonly id: string;
  readonly value: FilterValue;
  /** Results with this option, from the consumer's facets. */
  readonly count?: number;
}
export interface FilterGroup {
  readonly id: string;
  readonly kind: FilterKind;
  readonly options: readonly FilterOption[];
}
/** One review category score ("Cleanliness" 8.6 of 10). `label` is provider text, shown as sent. */
export interface RatingBar {
  readonly label: string;
  readonly value: number;
  readonly max: number;
}
export interface ReviewSummary {
  readonly score: RatingValue;
  readonly bars?: readonly RatingBar[];
  /** The third-party review source. */
  readonly source?: { readonly name: string; readonly url?: string };
}
