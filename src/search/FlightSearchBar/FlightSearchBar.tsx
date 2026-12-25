import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type FormHTMLAttributes, type ReactNode, type FocusEvent } from 'react';
import { Button, I18nProvider } from 'react-aria-components';
import {
  DEFAULT_LOCALE,
  formatDayRange,
  formatMessage,
  formatPlural,
  mergeMessages,
  type Alliance,
  type AudienceProps,
  type CabinClass,
  type Carrier,
  type CorporateCode,
  type FareType,
  type FlightSearch,
  type IsoDate,
  type LocaleProps,
  type PlaceSuggestion,
  type SavedTraveler,
  type SearchSuggestion,
  type TripType,
} from '@travel-ui/core';

import type { ComboOption } from '../../shared/Combobox';
import { ComboSelect, FieldError, Icon, PopoverButton, PortalTarget, Segmented, SelectBox, Stepper } from '../../shared/controls';
import { DateBox, TimeBox } from '../../shared/dates';
import { searchable } from '../../shared/searchable';
import { DEFAULT_MESSAGES, type FlightSearchBarMessages } from './messages';
import { TIME_PRESETS, allCounts, hasCode, missingCodes, cardsOf, chosenOn, countLimits, findProblems, legsOf, presetOf, toDraft, toSearch, tripOf, typeOn, type CodeFields, type CodeKind, type Draft, type DraftLeg, type Problem, type SearchError, type SearchFeature, type TimePreset } from './search';
import './FlightSearchBar.css';

export { DEFAULT_MESSAGES };
export type { CodeFields, CodeKind, FlightSearchBarMessages, SearchFeature };

export interface FlightSearchBarProps
  extends AudienceProps,
    LocaleProps<FlightSearchBarMessages>,
    Omit<FormHTMLAttributes<HTMLFormElement>, 'children' | 'defaultValue' | 'onSubmit' | 'onKeyDown'> {
  /** Called with a complete search. */
  onSearch: (search: FlightSearch) => void;
  /** Places to choose from. With `onPlaceSearch`, the app's answer to the typed text, shown as sent. */
  places: readonly PlaceSuggestion[];
  onPlaceSearch?: ((text: string) => void) | undefined;
  /** Fills the first departure when `defaultValue` has none, such as the traveler's home airport. */
  defaultOrigin?: PlaceSuggestion | undefined;
  /** A search to start from, such as the last one. */
  defaultValue?: Partial<FlightSearch> | undefined;
  /** The groups of criteria to offer. Absent: none, a basic search. A group that is off is not sent. */
  features?: readonly SearchFeature[] | undefined;
  /** Airlines for preferences, exclusions and codes. */
  airlines?: readonly Carrier[] | undefined;
  /**
   * The codes an airline needs, such as `{ AF: ['corporateCode', 'tourCode'] }`: exactly these boxes show for it,
   * and typing one asks for the rest. An airline not listed has the usual boxes, all optional.
   */
  codeFields?: CodeFields | undefined;
  /** People to search for, with their Loyalty cards. Absent: counts only. */
  savedTravelers?: readonly SavedTraveler[] | undefined;
  onSavedTravelerSearch?: ((text: string) => void) | undefined;
  /** Trips that fill the search in one tap, shown below it. */
  suggestions?: readonly SearchSuggestion[] | undefined;
  /** Shrink to a one-line summary after a search. */
  collapseOnSearch?: boolean | undefined;
  /** The first date that can be searched. Also dates Saved travelers' ages until a departure is chosen. */
  today?: IsoDate | undefined;
  maxTravelers?: number | undefined;
  /** Age from which the provider sells an adult fare. */
  adultAge?: number | undefined;
}

type PanelName = 'travelers' | 'cabin' | 'stops' | 'journey' | 'airlines' | 'fares';

const CABINS: readonly CabinClass[] = ['economy', 'premiumEconomy', 'business', 'first'];
const STOPS = ['nonstop', 'oneStop', 'twoStops'] as const;
const HOURS = [8, 12, 18, 24, 36];
const ALLIANCES: readonly Alliance[] = ['oneworld', 'skyTeam', 'starAlliance'];
const FARE_TYPES: readonly FareType[] = ['public', 'private', 'corporate'];
const TRIP_TYPES: readonly TripType[] = ['roundTrip', 'oneWay', 'multiCity'];
const MAX_LEGS = 6;
const ERROR_MESSAGES = {
  origin: 'errorOrigin',
  destination: 'errorDestination',
  samePlace: 'errorSamePlace',
  date: 'errorDate',
  returnDate: 'errorReturnDate',
  dateOrder: 'errorDateOrder',
  noTraveler: 'errorNoTraveler',
  childAge: 'errorChildAge',
  infants: 'errorInfants',
  tooMany: 'errorTooMany',
  codeAirline: 'errorCodeAirline', codeMissing: 'errorCodeMissing',
  connectVia: 'errorConnectVia',
} as const satisfies Record<SearchError, keyof FlightSearchBarMessages>;

const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
const cityOf = (place: PlaceSuggestion) => place.cityName ?? place.name;
const codeOf = (place: PlaceSuggestion) => place.iataCode ?? place.name;

/** Calendars stay Gregorian, as tickets and the ISO dates are. */
function calendarLocale(locale: string) {
  try {
    return new Intl.Locale(locale, { calendar: 'gregory' }).toString();
  } catch {
    return DEFAULT_LOCALE;
  }
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="tui-fsb-check">
      <input type="checkbox" checked={checked} onChange={({ target }) => onChange(target.checked)} />
      {label}
    </label>
  );
}

/** The from and until boxes, folded behind the presets. */
/** The row of suggestions scrolls sideways: one reached by keyboard comes into view. A press never moves it. */
function reveal({ currentTarget }: FocusEvent<HTMLElement>) {
  if (currentTarget.matches(':focus-visible')) currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

/**
 * Marks each side of the suggestion row that has more beyond it, for its fade. Never a side where the keyboard-focused
 * chip sits. Sides are physical, so right-to-left needs nothing more.
 */
function fadeEdges(row: HTMLUListElement) {
  const mark = () => {
    const box = row.getBoundingClientRect();
    const chips = [...row.querySelectorAll('button')].map((chip) => chip.getBoundingClientRect());
    // The scroll padding is the fade and the focus ring: a chip inside it would be faded.
    const clear = parseFloat(getComputedStyle(row).scrollPaddingLeft) - 0.5;
    const focused = row.querySelector('button:focus-visible')?.getBoundingClientRect();
    row.toggleAttribute('data-more-left', chips.some((chip) => chip.left < box.left - 0.5) && !(focused && focused.left < box.left + clear));
    row.toggleAttribute('data-more-right', chips.some((chip) => chip.right > box.right + 0.5) && !(focused && focused.right > box.right - clear));
  };
  const events = ['scroll', 'focusin', 'focusout'] as const;
  events.forEach((event) => row.addEventListener(event, mark));
  const observer = new ResizeObserver(mark);
  observer.observe(row);
  mark();
  void document.fonts.ready.then(mark);
  return () => {
    events.forEach((event) => row.removeEventListener(event, mark));
    observer.disconnect();
  };
}

function ExactTimes({ label, startOpen, children }: { label: string; startOpen: boolean; children: ReactNode }) {
  const [open] = useState(startOpen);
  return (
    <details className="tui-fsb-more" open={open}>
      <summary>
        {label}
        <Icon name="down" />
      </summary>
      <div>{children}</div>
    </details>
  );
}

/** The narrowest bar that holds both places and both dates on one line. */
const WIDE_REM = 48;

/** Search for flights: where, when and who, plus the groups of criteria the app turns on. */
export function FlightSearchBar({
  onSearch,
  places,
  onPlaceSearch,
  defaultOrigin,
  defaultValue,
  features,
  airlines = [],
  codeFields,
  savedTravelers,
  onSavedTravelerSearch,
  suggestions,
  collapseOnSearch = false,
  today,
  maxTravelers = 9,
  adultAge = 12,
  audience = 'traveler',
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: FlightSearchBarProps) {
  const uid = useId();
  const m = mergeMessages<FlightSearchBarMessages>(DEFAULT_MESSAGES, messages);
  const agent = audience === 'agent';
  const on = new Set(features);
  const form = useRef<HTMLFormElement>(null);
  /** Room for travelers and cabin beside the trip type. They move in the DOM, so the tab order follows the eye. */
  const [wide, setWide] = useState(false);
  useLayoutEffect(() => {
    const el = form.current;
    if (!el) return;
    const fit = () => setWide(el.clientWidth >= WIDE_REM * parseFloat(getComputedStyle(el.ownerDocument.documentElement).fontSize));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  });

  const [draft, setDraft] = useState<Draft>(() => toDraft(defaultValue, defaultOrigin, savedTravelers));
  const [open, setOpen] = useState<PanelName>();
  /** Popovers render here, inside the form, so they keep its theme, font and direction. */
  const [portal, setPortal] = useState<HTMLDivElement | null>(null);
  const [tried, setTried] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  /** Set when a press should move the focus once the new controls are on screen. */
  const focusNext = useRef<string>(undefined);
  useEffect(() => {
    if (!focusNext.current) return;
    form.current?.querySelector<HTMLElement>(focusNext.current)?.focus();
    focusNext.current = undefined;
  });

  const change = (patch: Partial<Draft>) => setDraft((all) => ({ ...all, ...patch }));
  const changeLeg = (index: number, patch: Partial<DraftLeg>) =>
    setDraft((all) => {
      const legs = [...all.legs];
      while (legs.length <= index) legs.push({ date: '' });
      legs[index] = { ...legs[index]!, ...patch };
      return { ...all, legs };
    });

  const legs = legsOf(draft);
  const counts = allCounts(draft, today, adultAge);
  const total = counts.adults + counts.childAges.length + counts.infants;
  const chosen = chosenOn(draft.chosen, draft.legs[0]?.date || today || '', adultAge);
  const problems = tried ? findProblems(draft, on, { today, adultAge, maxTravelers, codeFields }) : [];
  const has = (error: SearchError, leg?: number) => problems.some((p) => p.error === error && (leg === undefined || p.leg === leg));

  const placeName = (place: PlaceSuggestion) => (agent ? codeOf(place) : cityOf(place));
  const carrierName = (code: string) => airlines.find((a) => a.iataCode === code)?.name ?? code;
  const travelerName = (t: { givenName?: string | undefined; familyName?: string | undefined }) => [t.givenName, t.familyName].filter(Boolean).join(' ') || m.unnamed;
  /** The arrow is for the eyes, the words are spoken. */
  const route = (from: PlaceSuggestion, to: PlaceSuggestion, arrow = '→') => (
    <>
      <span aria-hidden="true">
        <bdi>{placeName(from)}</bdi> <span className="tui-fsb-arrow">{arrow}</span> <bdi>{placeName(to)}</bdi>
      </span>
      <span className="tui-visually-hidden">{formatMessage(m.route, { from: placeName(from), to: placeName(to) })}</span>
    </>
  );
  /** A flight by its places, or what it is while they are not chosen. */
  const routeText = (leg: DraftLeg, index: number) => {
    if (leg.origin && leg.destination) return formatMessage(m.route, { from: placeName(leg.origin), to: placeName(leg.destination) });
    if (draft.tripType === 'multiCity') return formatMessage(m.flight, { number: index + 1 }, locale);
    return index === 0 ? m.outbound : m.returnFlight;
  };

  const problemText = ({ error, leg }: Problem) => {
    const text = formatMessage(m[ERROR_MESSAGES[error]], { max: maxTravelers }, locale);
    return draft.tripType === 'multiCity' && leg !== undefined ? `${formatMessage(m.flight, { number: leg + 1 }, locale)}: ${text}` : text;
  };

  /** The words beside one field: every problem of these kinds, without the flight number. */
  const errorFor = (errors: readonly SearchError[], leg?: number) =>
    problems
      .filter((p) => errors.includes(p.error) && (leg === undefined || p.leg === leg))
      .map((p) => formatMessage(m[ERROR_MESSAGES[p.error]], { max: maxTravelers }, locale))
      .join('\n') || undefined;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = findProblems(draft, on, { today, adultAge, maxTravelers, codeFields });
    if (found.length) {
      setTried(true);
      // A field inside a popover is opened. Otherwise the first field to fix takes the focus.
      const first = found[0]!.error;
      const panel: PanelName | undefined =
        first === 'noTraveler' || first === 'childAge' || first === 'infants' || first === 'tooMany'
          ? 'travelers'
          : first === 'codeAirline' || first === 'codeMissing'
            ? 'fares'
            : first === 'connectVia' && agent
              ? 'journey'
              : undefined;
      setOpen(panel);
      if (!panel) focusNext.current = ':is(input, button):is([aria-invalid], [data-invalid]), [data-invalid] :is(input, button, [role="spinbutton"])';
      return;
    }
    setOpen(undefined);
    setTried(false);
    if (collapseOnSearch) {
      setCollapsed(true);
      focusNext.current = '.tui-fsb-summary';
    }
    onSearch(toSearch(draft, on, today, adultAge, codeFields));
  };
  const toggle = (name: PanelName) => (isOpen: boolean) => setOpen(isOpen ? name : undefined);

  const rootProps = {
    ...rest,
    ref: form,
    className: className ? `tui-search-bar tui-controls ${className}` : 'tui-search-bar tui-controls',
    'data-audience': audience,
    'aria-label': rest['aria-label'] ?? m.label,
    noValidate: true,
    onSubmit: submit,
  };

  if (collapsed) {
    const first = legs[0]!;
    const dates = formatDayRange(first.date, draft.tripType === 'oneWay' ? undefined : legs.at(-1)!.date, locale);
    return (
      <form {...rootProps}>
        <button
          type="button"
          className="tui-fsb-summary"
          onClick={() => {
            setCollapsed(false);
            focusNext.current = 'input[role="combobox"]';
          }}
        >
          <span className="tui-fsb-summary-route">
            {draft.tripType === 'multiCity' ? (
              legs.map((leg, i) => <span key={i}>{route(leg.origin!, leg.destination!)}</span>)
            ) : (
              <span>{route(first.origin!, first.destination!, draft.tripType === 'roundTrip' ? '⇄' : '→')}</span>
            )}
          </span>
          <span className="tui-fsb-muted">
            {dates} · {formatPlural(m.travelerCount, total, locale)}
            {on.has('cabin') && draft.cabin ? ` · ${m[draft.cabin]}` : null}
          </span>
          <span className="tui-fsb-link">{m.edit}</span>
        </button>
      </form>
    );
  }

  /* Places */
  const recent = [...(defaultOrigin ? [defaultOrigin] : []), ...(suggestions ?? []).filter((s) => s.recent).flatMap((s) => s.search.legs.flatMap((leg) => [leg.origin, leg.destination]))].filter(
    (place, i, all) => all.findIndex((other) => other.id === place.id) === i,
  );
  /** The other end of the flight is never offered. */
  const placeOptions =
    (value: PlaceSuggestion | undefined, other: PlaceSuggestion | undefined) =>
    (query: string): ComboOption[] => {
      const option = (place: PlaceSuggestion, group?: string): ComboOption => ({
        key: place.id,
        label: agent && place.iataCode ? `${place.iataCode} · ${place.name}` : place.name,
        short: agent ? `${place.iataCode ?? ''} ${cityOf(place)}`.trim() : place.iataCode ? `${cityOf(place)} (${place.iataCode})` : place.name,
        keep: !agent && place.iataCode ? `(${place.iataCode})` : undefined,
        detail: [agent ? undefined : place.iataCode, place.kind === 'airport' ? place.cityName : undefined].filter(Boolean).join(' · ') || undefined,
        group,
        exact: [place.name, ...(place.iataCode ? [place.iataCode] : [])],
      });
      const usable = (place: PlaceSuggestion) => place.id !== other?.id || place.id === value?.id;
      const words = searchable(query).trim();
      if (words) {
        const matching = onPlaceSearch ? places : places.filter((p) => searchable([p.name, p.cityName, p.iataCode].filter(Boolean).join(' ')).includes(words));
        return matching.filter(usable).map((p) => option(p));
      }
      const seen = new Set(recent.map((p) => p.id));
      const rest = places.filter((p) => !seen.has(p.id) && usable(p));
      // The chosen place stays listed, so the box can name it after the app's places change.
      if (value && !seen.has(value.id) && !rest.some((p) => p.id === value.id)) rest.unshift(value);
      const groups = [
        [rest.filter((p) => p.kind === 'city'), m.cities],
        [rest.filter((p) => p.kind === 'airport'), m.airports],
        [rest.filter((p) => p.kind === 'property'), m.otherPlaces],
      ] as const;
      return [...recent.filter(usable).map((p) => option(p, m.recentPlaces)), ...groups.flatMap(([list, group]) => list.map((p) => option(p, group)))];
    };
  const flightName = (label: string, index: number) => (draft.tripType === 'multiCity' ? `${label}, ${formatMessage(m.flight, { number: index + 1 }, locale)}` : label);
  const placeBox = (index: number, end: 'origin' | 'destination') => {
    const value = legs[index]![end];
    const label = end === 'origin' ? (agent ? m.originAgent : m.origin) : agent ? m.destinationAgent : m.destination;
    return (
      <ComboSelect
        label={label}
        name={flightName(label, index)}
        error={errorFor(end === 'origin' ? ['origin'] : ['destination', 'samePlace'], index)}
        placeholder={m.placeHint}
        value={value?.id ?? ''}
        options={placeOptions(value, legs[index]![end === 'origin' ? 'destination' : 'origin'])}
        noMatch={m.noPlace}
        commitOnLeave
        onQuery={onPlaceSearch}
        onPick={(key) => changeLeg(index, { [end]: [...places, ...recent, ...(value ? [value] : [])].find((p) => p.id === key) })}
      />
    );
  };
  /** Both places of one flight, with the button that trades them. */
  const placePair = (index: number) => (
    <div className="tui-fsb-places">
      {placeBox(index, 'origin')}
      <button type="button" className="tui-round tui-fsb-swap" aria-label={flightName(m.swap, index)} onClick={() => changeLeg(index, { origin: legs[index]!.destination, destination: legs[index]!.origin })}>
        <Icon name="swap" />
      </button>
      {placeBox(index, 'destination')}
    </div>
  );
  const datePart = (index: number, label: string) => ({
    label: flightName(label, index),
    value: legs[index]!.date,
    invalid: has('date', index) || has('returnDate', index) || has('dateOrder', index),
    onChange: (date: IsoDate | '') => changeLeg(index, { date }),
  });
  const dateBox = (index: number) => (
    <DateBox
      label={m.depart}
      name={flightName(m.depart, index)}
      openLabel={flightName(m.chooseDates, index)}
      parts={[datePart(index, m.depart)]}
      min={legs[index - 1]?.date || today}
      today={today}
      error={errorFor(['date', 'dateOrder'], index)}
    />
  );
  const tripDates =
    draft.tripType === 'roundTrip' ? (
      <DateBox
        label={m.dates}
        openLabel={m.chooseDates}
        parts={[datePart(0, m.depart), datePart(1, m.returnDate)]}
        onRange={(start, end) => {
          changeLeg(0, { date: start });
          changeLeg(1, { date: end });
        }}
        min={today}
        today={today}
        error={errorFor(['date', 'returnDate', 'dateOrder'])}
      />
    ) : (
      dateBox(0)
    );

  /* Travelers */
  const limits = countLimits(draft, today, adultAge, maxTravelers);
  const { adults, childAges, infants } = draft.counts;
  const savedOptions = (query: string): ComboOption[] => {
    const words = searchable(query).trim();
    const taken = new Set(draft.chosen.map((t) => t.savedTravelerId));
    return (savedTravelers ?? [])
      .filter((s) => !taken.has(s.id) && (onSavedTravelerSearch || !words || searchable([s.givenName, s.familyName, s.email].filter(Boolean).join(' ')).includes(words)))
      .map((s) => ({ key: s.id, label: travelerName(s), detail: cardsOf(s).map((card) => card.program).join(' · ') || undefined }));
  };
  const addSaved = (id: string) => {
    const saved = savedTravelers?.find((s) => s.id === id);
    if (!saved) return;
    const date = draft.legs[0]?.date || today;
    const type = saved.bornOn && date ? typeOn(saved.bornOn, date, adultAge) : 'adult';
    setDraft((all) => ({
      ...all,
      // The one adult already counted is usually this person.
      counts: !all.chosen.length && all.counts.adults === 1 && !all.counts.childAges.length && !all.counts.infants && type === 'adult' ? { ...all.counts, adults: 0 } : all.counts,
      chosen: [...all.chosen, { savedTravelerId: saved.id, type, ...(saved.givenName && { givenName: saved.givenName }), ...(saved.familyName && { familyName: saved.familyName }), loyaltyCards: cardsOf(saved), bornOn: saved.bornOn }],
    }));
  };
  /** Removing the last person leaves one adult, as the bar started. */
  const removeSaved = (id: string) => {
    const kept = draft.chosen.filter((t) => t.savedTravelerId !== id);
    const nobody = !kept.length && !draft.counts.adults && !draft.counts.childAges.length && !draft.counts.infants;
    change({ chosen: kept, ...(nobody && { counts: { ...draft.counts, adults: 1 } }) });
  };
  const travelersLabel = agent ? m.travelersAgent : m.travelers;
  const travelersError = errorFor(['noTraveler', 'childAge', 'infants', 'tooMany']);
  const travelersPanel = (
    <>
      {savedTravelers ? (
        <div className="tui-fsb-saved">
          <ComboSelect label={agent ? m.addSavedAgent : m.addSaved} placeholder={m.savedHint} value="" options={savedOptions} noMatch={m.noSaved} onQuery={onSavedTravelerSearch} onPick={addSaved} />
          {chosen.length ? (
            <ul className="tui-fsb-people" aria-label={m.cards}>
              {chosen.map((t) => (
                <li key={t.savedTravelerId}>
                  <span>
                    <strong>
                      <bdi>{travelerName(t)}</bdi>
                    </strong>{' '}
                    <span className="tui-fsb-muted">{m[t.type]}</span>
                  </span>
                  <span className="tui-fsb-muted">
                    {t.loyaltyCards?.length
                      ? t.loyaltyCards.map((card) => (
                          <span key={`${card.program} ${card.number}`} className="tui-fsb-card">
                            {formatMessage(m.card, { program: agent ? card.program : carrierName(card.program), end: card.number.slice(-4) })}
                          </span>
                        ))
                      : m.noCards}
                  </span>
                  <button type="button" className="tui-round tui-fsb-remove" aria-label={formatMessage(m.removeTraveler, { name: travelerName(t) })} onClick={() => removeSaved(t.savedTravelerId)}>
                    <Icon name="close" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      <div className="tui-fsb-counts">
        <Stepper label={m.adults} hint={formatMessage(m.adultsRule, { age: adultAge }, locale)} value={adults} {...limits.adults} onChange={(n) => change({ counts: { ...draft.counts, adults: n } })} />
        <Stepper
          label={m.children}
          hint={formatMessage(m.childrenRule, { age: adultAge - 1 }, locale)}
          value={childAges.length}
          {...limits.children}
          onChange={(n) => change({ counts: { ...draft.counts, childAges: range(0, n - 1).map((i) => childAges[i] ?? null) } })}
        />
        <Stepper label={m.infants} hint={m.infantsRule} value={infants} {...limits.infants} onChange={(n) => change({ counts: { ...draft.counts, infants: n } })} error={errorFor(['infants'])} />
        {childAges.map((age, i) => (
          <SelectBox
            key={i}
            label={formatMessage(m.childAge, { number: i + 1 }, locale)}
            placeholder={m.chooseAge}
            value={age === null ? undefined : String(age)}
            options={range(2, adultAge - 1).map((n) => [String(n), String(n)] as const)}
            error={tried && age === null ? m.errorChildAge : undefined}
            onChange={(value) => change({ counts: { ...draft.counts, childAges: childAges.map((old, j) => (j === i ? Number(value) : old)) } })}
          />
        ))}
      </div>
      <FieldError>{errorFor(['noTraveler', 'tooMany'])}</FieldError>
      <Button slot="close" className="tui-button">
        {m.done}
      </Button>
    </>
  );
  const travelers = (
    <div className={wide ? 'tui-fsb-topic' : 'tui-field'}>
      {wide ? null : (
        <span className="tui-label" aria-hidden="true">
          {travelersLabel}
        </span>
      )}
      <PopoverButton
        label={travelersLabel}
        isOpen={open === 'travelers'}
        onOpenChange={toggle('travelers')}
        className={wide ? 'tui-chip' : 'tui-input tui-select'}
        invalid={Boolean(travelersError)}
        errorId={travelersError ? `${uid}-travelers-error` : undefined}
        face={
          <>
            <span className="tui-visually-hidden">{travelersLabel}: </span>
            <span className="tui-value">
              {formatPlural(m.travelerCount, total, locale)}
            </span>
            <Icon name="down" />
          </>
        }
      >
        {travelersPanel}
      </PopoverButton>
      <FieldError id={`${uid}-travelers-error`}>{travelersError}</FieldError>
    </div>
  );

  /* Criteria */
  const choice = <T extends string>(label: string, any: string, value: T | undefined, keys: readonly (readonly [T, string])[], onPick: (value: T | undefined) => void) => (
    <Segmented<T | ''> label={label} options={[['', any], ...keys]} value={value ?? ''} onChange={(key) => onPick(key || undefined)} />
  );
  const cabinPick = on.has('cabin') ? choice(m.cabin, m.anyCabin, draft.cabin, CABINS.map((c) => [c, m[c]] as const), (cabin) => change({ cabin })) : null;
  const bagCheck = on.has('bags') ? <Check label={m.checkedBag} checked={draft.fareConditions?.checkedBag ?? false} onChange={(checkedBag) => change({ fareConditions: { ...draft.fareConditions, checkedBag } })} /> : null;
  const stopsPick = on.has('stops')
    ? choice(
        m.stops,
        m.anyStops,
        draft.maxStops === undefined ? undefined : String(draft.maxStops),
        STOPS.map((key, i) => [String(i), m[key]] as const),
        (stops) => change({ maxStops: stops === undefined ? undefined : Number(stops) }),
      )
    : null;
  const viaError = errorFor(['connectVia']);
  const viaBox =
    on.has('stops') && agent ? (
      <label className="tui-field">
        <span className="tui-label">{m.connectVia}</span>
        <input
          className="tui-input"
          type="text"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder={m.connectViaHint}
          aria-label={m.connectVia}
          aria-invalid={Boolean(viaError) || undefined}
          aria-describedby={viaError ? `${uid}-via-error` : undefined}
          value={draft.connectVia}
          onChange={({ target }) => change({ connectVia: target.value })}
        />
        <FieldError id={`${uid}-via-error`}>{viaError}</FieldError>
      </label>
    ) : null;

  const windowTitle = (index: number, title: string) => formatMessage(title, { route: routeText(legs[index]!, index) });
  const presets = on.has('times')
    ? legs.map((leg, i) => (
        <Segmented<TimePreset | 'any'>
          key={i}
          label={windowTitle(i, m.departWindow)}
          options={[['any', m.anyTime], ...(Object.keys(TIME_PRESETS) as TimePreset[]).map((key) => [key, m[key]] as const)]}
          value={presetOf(leg.departureTime)}
          onChange={(key) => changeLeg(i, { departureTime: key === 'any' ? undefined : TIME_PRESETS[key] })}
        />
      ))
    : null;
  const windowFields = (index: number, key: 'departureTime' | 'arrivalTime', title: string) => {
    const value = legs[index]![key];
    const label = windowTitle(index, title);
    return (
      <div className="tui-fsb-window" role="group" aria-label={label}>
        <span className="tui-label">{label}</span>
        {(['from', 'to'] as const).map((end) => (
          <TimeBox key={end} label={m[end]} name={`${label}, ${m[end]}`} value={value?.[end] ?? ''} onChange={(time) => changeLeg(index, { [key]: { ...value, [end]: time } })} />
        ))}
      </div>
    );
  };
  const times = on.has('times') ? (
    <>
      {presets}
      {/* Open when a time set here would otherwise be out of sight. */}
      <ExactTimes label={m.exactTimes} startOpen={legs.some((leg) => presetOf(leg.departureTime) === 'custom' || presetOf(leg.arrivalTime) !== 'any')}>
        {legs.map((_, i) => (
          <div className="tui-fsb-windows" key={i}>
            {windowFields(i, 'departureTime', m.departWindow)}
            {windowFields(i, 'arrivalTime', m.arriveWindow)}
          </div>
        ))}
      </ExactTimes>
    </>
  ) : null;
  const durationPick = on.has('times') ? (
    <SelectBox
      label={m.maxDuration}
      value={draft.maxDuration ?? 'any'}
      options={[['any', m.anyDuration], ...HOURS.map((h) => [`PT${h}H`, formatPlural(m.hours, h, locale)] as const)]}
      onChange={(value) => change({ maxDuration: value === 'any' ? undefined : value })}
    />
  ) : null;

  const airlineList = (key: 'preferredAirlines' | 'excludedAirlines', label: string) => {
    const picked = draft[key];
    const taken = new Set([...draft.preferredAirlines, ...draft.excludedAirlines]);
    const options = (query: string): ComboOption[] => {
      const words = searchable(query).trim();
      return airlines.filter((a) => !taken.has(a.iataCode) && searchable(`${a.iataCode} ${a.name ?? ''}`).includes(words)).map((a) => ({ key: a.iataCode, label: agent ? `${a.iataCode} · ${a.name ?? a.iataCode}` : (a.name ?? a.iataCode), exact: [a.iataCode] }));
    };
    return (
      <div className="tui-fsb-airlines">
        <ComboSelect label={label} placeholder={m.airlineHint} value="" options={options} noMatch={m.noAirline} onPick={(code) => code && change({ [key]: [...picked, code] })} />
        {picked.length ? (
          <span className="tui-fsb-tags">
            {picked.map((code) => (
              <button type="button" className="tui-chip" key={code} aria-label={formatMessage(m.removeAirline, { name: carrierName(code) })} onClick={() => change({ [key]: picked.filter((c) => c !== code) })}>
                <bdi>{agent ? code : carrierName(code)}</bdi> <Icon name="close" />
              </button>
            ))}
          </span>
        ) : null}
      </div>
    );
  };
  const airlineFields = on.has('airlines') ? (
    <>
      {airlineList('preferredAirlines', m.preferred)}
      {airlineList('excludedAirlines', m.excluded)}
      {choice(m.alliance, m.anyAlliance, draft.alliance, ALLIANCES.map((a) => [a, m[a]] as const), (alliance) => change({ alliance }))}
    </>
  ) : null;

  const fareTypePick = on.has('fareType') ? choice(m.fareType, m.anyFare, draft.fareType, FARE_TYPES.map((t) => [t, m[`${t}Fare`]] as const), (fareType) => change({ fareType })) : null;
  const conditionChecks = (bag: ReactNode) =>
    on.has('fareConditions') || bag ? (
      <div className="tui-fsb-checks" role="group" aria-label={m.conditions}>
        <span className="tui-label">{m.conditions}</span>
        {on.has('fareConditions')
          ? (['refundable', 'changeable'] as const).map((key) => (
              <Check key={key} label={m[key]} checked={draft.fareConditions?.[key] ?? false} onChange={(value) => change({ fareConditions: { ...draft.fareConditions, [key]: value } })} />
            ))
          : null}
        {bag}
      </div>
    ) : null;

  const codeRows = draft.codes.length ? draft.codes : [{ airline: '' }];
  const changeCode = (index: number, patch: Partial<CorporateCode>) =>
    change({
      codes: codeRows.map((row, i) => {
        if (i !== index) return row;
        // Codes belong to one airline: another airline starts empty.
        return patch.airline && row.airline && patch.airline !== row.airline ? { airline: patch.airline } : { ...row, ...patch };
      }),
    });
  const codeLabels: Record<CodeKind, string> = { corporateCode: agent ? m.corporateCodeAgent : m.corporateCode, tourCode: m.tourCode, trackingReference: m.trackingReference };
  const codeInput = (index: number, kind: CodeKind) => {
    const row = codeRows[index]!;
    const error = has('codeMissing') && missingCodes(row, codeFields).includes(kind) ? m.errorCodeMissing : undefined;
    const errorId = `${uid}-${kind}-${index}-error`;
    return (
      <label className="tui-field" key={kind}>
        <span className="tui-label">{codeLabels[kind]}</span>
        <input
          className="tui-input"
          type="text"
          spellCheck={false}
          autoComplete="off"
          aria-label={codeLabels[kind]}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          value={row[kind] ?? ''}
          onChange={({ target }) => changeCode(index, { [kind]: target.value })}
        />
        <FieldError id={errorId}>{error}</FieldError>
      </label>
    );
  };
  const codes = on.has('codes') ? (
    <fieldset className="tui-fsb-codes">
      {/* In the agent row the two boxes' own labels are enough to see. */}
      <legend className={agent ? 'tui-visually-hidden' : 'tui-label'}>{agent ? m.codesAgent : m.codes}</legend>
      {codeRows.map((row, i) => {
        const needed = codeFields?.[row.airline];
        const many = needed !== undefined && needed.length > 1;
        return (
        <div className="tui-fsb-code" key={i} data-many={many || undefined}>
          <SelectBox
            label={m.codeAirline}
            placeholder={m.chooseAirline}
            value={row.airline || undefined}
            options={airlines.map((a) => [a.iataCode, agent ? `${a.iataCode} · ${a.name ?? a.iataCode}` : (a.name ?? a.iataCode)] as const)}
            error={has('codeAirline') && !row.airline ? m.errorCodeAirline : undefined}
            onChange={(airline) => changeCode(i, { airline })}
          />
          {many ? <div className="tui-fsb-needed">{needed.map((kind) => codeInput(i, kind))}</div> : codeInput(i, needed?.[0] ?? 'corporateCode')}
          {draft.codes.length > 1 ? (
            <button type="button" className="tui-round tui-fsb-remove" aria-label={formatMessage(m.removeCode, { name: row.airline ? carrierName(row.airline) : String(i + 1) })} onClick={() => change({ codes: draft.codes.filter((_, j) => j !== i) })}>
              <Icon name="close" />
            </button>
          ) : null}
          {agent && !needed ? (
            <details className="tui-fsb-more">
              <summary>
                {m.moreCodes}
                <Icon name="down" />
              </summary>
              <div>
                {codeInput(i, 'tourCode')}
                {codeInput(i, 'trackingReference')}
              </div>
            </details>
          ) : null}
        </div>
        );
      })}
      <button type="button" className="tui-link" onClick={() => change({ codes: [...codeRows, { airline: '' }] })}>
        {m.addCode}
      </button>
    </fieldset>
  ) : null;

  /* What each popover holds, named on its button so nothing set is hidden. */
  const conditions = draft.fareConditions;
  const named = (...values: readonly (string | false | undefined)[]) => values.filter((value): value is string => Boolean(value));
  const airlineName = (code: string) => (agent ? code : carrierName(code));
  const cabinValues = named(on.has('cabin') && draft.cabin && m[draft.cabin]);
  const bagValues = named(on.has('bags') && conditions?.checkedBag && m.bagValue);
  const stopsValues = named(on.has('stops') && draft.maxStops !== undefined && (STOPS[draft.maxStops] ? m[STOPS[draft.maxStops]!] : String(draft.maxStops)));
  const windowValues = legs.flatMap((leg) => {
    const preset = presetOf(leg.departureTime);
    return named(preset === 'custom' ? m.exactTimes : preset !== 'any' && m[preset], Boolean(leg.arrivalTime?.from || leg.arrivalTime?.to) && m.exactTimes);
  });
  const hours = /^PT(\d+)H$/.exec(draft.maxDuration ?? '')?.[1];
  const journeyValues = [
    ...(on.has('times') ? [...windowValues, ...named(draft.maxDuration && (hours ? formatPlural(m.hours, Number(hours), locale) : draft.maxDuration))] : []),
    ...named(on.has('stops') && draft.connectVia.trim()),
  ];
  const airlineValues = on.has('airlines')
    ? named(...draft.preferredAirlines.map(airlineName), ...draft.excludedAirlines.map((code) => formatMessage(m.without, { name: airlineName(code) })), draft.alliance && m[draft.alliance])
    : [];
  const fareValues = [
    ...named(on.has('fareType') && draft.fareType && m[`${draft.fareType}Fare`]),
    ...named(on.has('fareConditions') && conditions?.refundable && m.refundable, on.has('fareConditions') && conditions?.changeable && m.changeable),
  ];
  const codeValues = on.has('codes') ? draft.codes.filter((code) => hasCode(code, codeFields)).map((code) => (code.airline ? formatMessage(m.codeValue, { name: airlineName(code.airline) }) : m.codes)) : [];
  const hasJourney = on.has('times') || on.has('stops');
  const hasFares = on.has('fareType') || on.has('fareConditions');

  /** One popover per topic. An error inside it also shows under its button. */
  const topic = (name: PanelName, label: string, values: readonly string[], children: ReactNode, error?: string) => {
    const set = [...new Set(values)];
    return (
      <div className="tui-fsb-topic">
        <PopoverButton
          label={label}
          isOpen={open === name}
          onOpenChange={toggle(name)}
          className="tui-chip"
          filled={set.length > 0}
          invalid={Boolean(error)}
          errorId={error ? `${uid}-${name}-error` : undefined}
          face={
            <>
              {set.length ? (
                <span className="tui-fsb-mark">
                  <Icon name="check" />
                </span>
              ) : null}
              {/* A narrow bar writes the values. A wider one shows a count, so its chips keep one row. */}
              <span className="tui-fsb-face" aria-hidden={set.length > 0 || undefined}>
                {label}
                {set.length ? (
                  <span className="tui-fsb-values">
                    {': '}
                    <bdi>{set.slice(0, 2).join(', ')}</bdi>
                    {set.length > 2 ? ` +${set.length - 2}` : ''}
                  </span>
                ) : null}
              </span>
              {set.length ? (
                <>
                  <span className="tui-visually-hidden">
                    {label}: <bdi>{set.join(', ')}</bdi>
                  </span>
                  <span className="tui-fsb-count" aria-hidden="true">
                    {new Intl.NumberFormat(locale).format(set.length)}
                  </span>
                </>
              ) : null}
              <Icon name="down" />
            </>
          }
        >
          {children}
        </PopoverButton>
        <FieldError id={`${uid}-${name}-error`}>{error}</FieldError>
      </div>
    );
  };

  const cabinTopic =
    !agent && (cabinPick || bagCheck)
      ? topic(
          'cabin',
          m.cabinAndBags,
          [...cabinValues, ...bagValues],
          <>
            {cabinPick}
            {bagCheck}
          </>,
        )
      : null;

  const trips = (
    <Segmented<TripType>
      label={m.tripType}
      hideLabel
      value={draft.tripType}
      onChange={(type) => change({ tripType: type, ...(type === 'multiCity' && { legs: legs.length > 1 ? legs : [...legs, { origin: legs[0]?.destination, date: '' }] }) })}
      options={TRIP_TYPES.map((type) => [
        type,
        agent ? (
          <>
            {/* The code shows only where the full word has no room. The word is always spoken. */}
            <span className="tui-fsb-short" aria-hidden="true">
              {m[`${type}Agent`]}
            </span>
            <span className="tui-visually-hidden tui-fsb-full">{m[type]}</span>
          </>
        ) : (
          m[type]
        ),
      ])}
    />
  );

  return (
    <I18nProvider locale={calendarLocale(locale)}>
      <PortalTarget.Provider value={portal}>
        <form {...rootProps}>
          {/* Above the fields: Search stays the last thing to reach. */}
          {suggestions?.length ? (
            <div className="tui-fsb-suggestions">
              <span className="tui-label" id={`${uid}-suggestions`}>
                {m.suggestions}
              </span>
              {/* A new function each render, so new suggestions are measured too. */}
              <ul ref={(row) => fadeEdges(row!)} aria-labelledby={`${uid}-suggestions`}>
                {suggestions.map(({ id, search, recent: searched }) => {
                  const [out, back] = search.legs;
                  const trip = tripOf(search);
                  return (
                    <li key={id}>
                      {/* The route only: it fills a Search and sells nothing (FR-U4). */}
                      <button
                        type="button"
                        className="tui-chip tui-fsb-suggestion"
                        onFocus={reveal}
                        // A recent search comes back whole. A suggested trip keeps the chosen Travelers and criteria.
                        onClick={() => {
                          setDraft((all) => (searched ? toDraft(search, defaultOrigin, savedTravelers) : { ...all, ...trip }));
                          setTried(false);
                        }}
                      >
                        {searched ? <Icon name="recent" /> : null}
                        <span>{route(out.origin, out.destination, search.tripType === 'roundTrip' && back ? '⇄' : '→')}</span>
                        {searched ? <span className="tui-visually-hidden">{` · ${m.recentSearch}`}</span> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}

          <div className="tui-fsb-top">
            {trips}
            {wide ? (
              <div className="tui-fsb-who">
                {travelers}
                {cabinTopic}
              </div>
            ) : null}
          </div>

          {draft.tripType === 'multiCity' ? (
            <>
              {legs.map((_, i) => (
                <div className="tui-fsb-leg" key={i} data-removable={legs.length > 2 || undefined}>
                  {placePair(i)}
                  {dateBox(i)}
                  {legs.length > 2 ? (
                    <button type="button" className="tui-round tui-fsb-remove" aria-label={formatMessage(m.removeFlight, { number: i + 1 }, locale)} onClick={() => change({ legs: legs.filter((_, j) => j !== i) })}>
                      <Icon name="close" />
                    </button>
                  ) : null}
                </div>
              ))}
              {legs.length < MAX_LEGS ? (
                <button type="button" className="tui-link" onClick={() => change({ legs: [...legs, { origin: legs.at(-1)?.destination, date: '' }] })}>
                  {m.addFlight}
                </button>
              ) : null}
              {wide ? null : <div className="tui-fsb-row">{travelers}</div>}
            </>
          ) : wide ? (
            <div className="tui-fsb-leg" data-range={draft.tripType === 'roundTrip' || undefined}>
              {placePair(0)}
              {tripDates}
            </div>
          ) : (
            <>
              {placePair(0)}
              <div className="tui-fsb-row">
                {tripDates}
                {travelers}
              </div>
            </>
          )}

          {agent && (cabinPick || stopsPick) ? (
            <div className="tui-fsb-exposed">
              {cabinPick}
              {stopsPick}
            </div>
          ) : null}

          {problems.length ? (
            // Each problem shows beside its field. This says them all to a screen reader.
            <div className="tui-visually-hidden" role="alert">
              <strong>{m.problems}</strong>
              <ul>
                {problems.map((problem) => (
                  <li key={`${problem.error} ${problem.leg}`}>{problemText(problem)}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="tui-fsb-actions">
            <div className="tui-fsb-topics">
              {agent ? (
                <>
                  {on.has('times') || viaBox
                    ? topic(
                        'journey',
                        m.journey,
                        journeyValues,
                        <>
                          {viaBox}
                          {durationPick}
                          {times}
                        </>,
                        viaError,
                      )
                    : null}
                  {airlineFields ? topic('airlines', m.airlines, airlineValues, airlineFields) : null}
                  {hasFares || bagCheck || codes
                    ? topic(
                        'fares',
                        codes ? m.faresAgent : m.fares,
                        [...fareValues, ...bagValues, ...codeValues],
                        <>
                          {fareTypePick}
                          {conditionChecks(bagCheck)}
                          {codes}
                        </>,
                        errorFor(['codeAirline', 'codeMissing']),
                      )
                    : null}
                </>
              ) : (
                <>
                  {wide ? null : cabinTopic}
                  {hasJourney
                    ? topic(
                        'stops',
                        m.stopsAndTimes,
                        [...stopsValues, ...journeyValues],
                        <>
                          {stopsPick}
                          {times}
                          {durationPick}
                        </>,
                      )
                    : null}
                  {airlineFields ? topic('airlines', m.airlines, airlineValues, airlineFields) : null}
                  {hasFares || codes
                    ? topic(
                        'fares',
                        m.fares,
                        [...fareValues, ...codeValues],
                        <>
                          {fareTypePick}
                          {conditionChecks(null)}
                          {codes}
                        </>,
                        errorFor(['codeAirline', 'codeMissing']),
                      )
                    : null}
                </>
              )}
            </div>
            <button type="submit" className="tui-fsb-search">
              <Icon name="search" />
              {m.search}
            </button>
          </div>
          <div ref={setPortal} className="tui-fsb-portal" />
        </form>
      </PortalTarget.Provider>
    </I18nProvider>
  );
}
