import { useEffect, useId, useRef, useState, type FormEvent, type FormHTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import {
  DEFAULT_LOCALE,
  dateShape,
  formatDate,
  formatMessage,
  formatPlural,
  isIsoDate,
  mergeMessages,
  readPhone,
  toE164,
  type AudienceProps,
  type CountryCode,
  type FlightOffer,
  type LocaleProps,
  type SavedTraveler,
  type Traveler,
  type TravelerDetails,
  type TravelerType,
} from '@travel-ui/core';

import { Icon } from '../../shared/Specs';
import { DEFAULT_MESSAGES, type TravelerFormMessages } from './defaults';
import {
  EMPTY,
  expiresSoon,
  findContactProblems,
  findProblems,
  fitsType,
  holding,
  matches,
  moveLap,
  pairLaps,
  suggestEmail,
  tidyEmail,
  toDetails,
  toDraft,
  type Draft,
  type FieldName,
  type Laps,
  type Problem,
  type Problems,
  type Trip,
} from './draft';
import { Combobox } from '../../shared/Combobox';
import { PhoneField, TextField, type Bound } from './fields';
import { extraOf, problemText, showsProblem, TravelerFields, type Entry, type Kit, type SeatChoice } from './TravelerFields';
import '../../shared/field-border.css';
import './TravelerForm.css';

export { DEFAULT_MESSAGES };
export type { TravelerFormMessages };

/** One Traveler as submitted. */
export interface SubmittedTraveler extends TravelerDetails {
  readonly id: string;
  readonly type: TravelerType;
  /** On an adult: the Lap infant they hold. */
  readonly lapInfantId?: string;
  /** The Saved traveler the details came from. */
  readonly savedTravelerId?: string;
  /** The person asked to keep these details: update `savedTravelerId`, or create a Saved traveler without one. A detail
   * missing from an update was cleared. */
  readonly save?: boolean;
}
export interface TravelerFormValue {
  readonly travelers: readonly SubmittedTraveler[];
  /** The Booking contact. `phone` is E.164. */
  readonly contact: { readonly email: string; readonly phone: string };
}

export type InfantSeat = 'own' | 'lap';

export interface TravelerFormProps
  extends AudienceProps,
    LocaleProps<TravelerFormMessages>,
    Omit<FormHTMLAttributes<HTMLFormElement>, 'children' | 'defaultValue' | 'onKeyDown' | 'onSubmit'> {
  /** Its Travelers get one form each. Its flights date the age and passport checks. */
  offer: FlightOffer;
  /** Called once every detail is valid. */
  onSubmit: (value: TravelerFormValue) => void;
  /** People to fill from. Absent (a guest): no picker and nothing to save to. */
  savedTravelers?: readonly SavedTraveler[] | undefined;
  /** For a list too long to send: called with the typed text, and the app answers with a new `savedTravelers`. */
  onSavedTravelerSearch?: ((text: string) => void) | undefined;
  /** Called when someone wants an Own seat for a Lap infant, or the lap back. The app re-prices and sends a new `offer`. Absent: laps only. */
  onInfantSeatRequest?: ((travelerId: string, seat: InfantSeat) => void) | undefined;
  /** Details already known. Pass the last submitted value to come back to this step as it was. */
  defaultValue?:
    | {
        readonly travelers?: readonly (Partial<Omit<SubmittedTraveler, 'id' | 'type'>> & { readonly id: string })[];
        readonly contact?: { readonly email?: string; readonly phone?: string };
      }
    | undefined;
  /** Starts the phone country code, and heads the country lists. Absent: the country of departure, then the locale's. */
  defaultCountry?: CountryCode | undefined;
  /** How dates are typed and shown in the boxes: day first or month first. Absent: the locale's order. */
  dateOrder?: 'dmy' | 'mdy' | undefined;
  /** Age from which the provider sells an adult fare. */
  adultAge?: number | undefined;
}

type Contact = Pick<Draft, 'email' | 'phone' | 'phoneCountry'>;

const TYPE_CODES = { adult: 'ADT', child: 'CHD', infant: 'INF' } as const;
// Drawn here, not in the shared set: only this form needs them, and the set ships with every component.
const GLYPHS = {
  adult: 'M6 3.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M4.5 14v-4.5a3 3 0 0 1 3-3h1a3 3 0 0 1 3 3V14M8 10.5V14',
  child: 'M5.5 5.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M5 14v-1.5a3 3 0 0 1 6 0V14',
  infant: 'M2.5 9a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0M8 3.5c0-1.5 1-2.3 2.3-1.8M5.8 8.3h.01M10.2 8.3h.01M6 11c1.2 1 2.8 1 4 0',
  search: 'M2.5 7a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M10.5 10.5 14 14',
} as const;
const Glyph = ({ name }: { name: keyof typeof GLYPHS }) => (
  <svg className="tui-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d={GLYPHS[name]} />
  </svg>
);

/** One dash per required field, the filled ones first. With something wrong, one solid ring replaces them. */
function Ring({ total, done, bad, children }: { total: number; done: number; bad: boolean; children: ReactNode }) {
  return (
    <span className="tui-tf-ring" data-state={bad ? 'bad' : done === total ? 'ready' : undefined}>
      {bad ? null : (
        <svg viewBox="0 0 36 36" aria-hidden="true" focusable="false">
          {Array.from({ length: total }, (_, i) => (
            <circle key={i} cx="18" cy="18" r="16.5" pathLength={total} strokeDasharray={`0.7 ${total - 0.7}`} strokeDashoffset={-i - 0.15} data-dash={i < done ? 'done' : 'todo'} />
          ))}
        </svg>
      )}
      {children}
    </span>
  );
}
const filledFields = (draft: Draft) => (Object.keys(EMPTY) as FieldName[]).filter((field) => draft[field] && field !== 'phoneCountry');
const localeRegion = (locale: string) => {
  try {
    return new Intl.Locale(locale).maximize().region;
  } catch {
    return undefined;
  }
};

/** The details of every Traveler of an Offer, then the Booking contact. Filled by hand or from Saved travelers. */
export function TravelerForm({
  offer,
  onSubmit,
  savedTravelers,
  onSavedTravelerSearch,
  onInfantSeatRequest,
  defaultValue,
  defaultCountry,
  dateOrder,
  adultAge = 12,
  audience = 'traveler',
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: TravelerFormProps) {
  const uid = useId();
  const m = mergeMessages<TravelerFormMessages>(DEFAULT_MESSAGES, messages);
  const agent = audience === 'agent';
  const { travelers } = offer;

  const first = offer.legs[0].segments[0].departure;
  const last = offer.legs.at(-1)!.segments.at(-1)!;
  const day = (at: typeof first) => at.time.dateTime.slice(0, 10);
  const trip: Trip = { departure: day(first), lastFlight: day(last.departure), end: day(last.arrival), passportRequired: offer.travelDocumentRequired ?? false, adultAge };
  const homeCountry = defaultCountry ?? first.location.countryCode;
  const phoneCountry = homeCountry ?? localeRegion(locale) ?? 'US';

  const newEntry = (traveler: Traveler): Entry => {
    const known = defaultValue?.travelers?.find((t) => t.id === traveler.id);
    const draft = toDraft({ ...traveler, ...known }, phoneCountry);
    const from = savedTravelers?.find((s) => s.id === known?.savedTravelerId);
    const blank: Entry = { draft: toDraft({}, phoneCountry), touched: [], tried: false, save: false };
    return { ...blank, draft, touched: filledFields(draft), save: known?.save ?? false, savedId: known?.savedTravelerId, ...(from && { saved: { from, before: blank } }) };
  };
  const [entries, setEntries] = useState<Readonly<Record<string, Entry>>>(() => Object.fromEntries(travelers.map((t) => [t.id, newEntry(t)])));
  const entryOf = (traveler: Traveler, all = entries) => all[traveler.id] ?? newEntry(traveler);
  const update = (traveler: Traveler) => (change: (entry: Entry) => Partial<Entry>) =>
    setEntries((all) => {
      const entry = entryOf(traveler, all);
      return { ...all, [traveler.id]: { ...entry, ...change(entry) } };
    });

  const [contact, setContact] = useState<Contact>(() => {
    const phone = readPhone(defaultValue?.contact?.phone ?? '', phoneCountry);
    return { email: defaultValue?.contact?.email ?? '', phoneCountry: phone.country, phone: phone.number };
  });
  const [contactShown, setContactShown] = useState<readonly string[]>(() => ['email', 'phone'].filter((field) => contact[field as keyof Contact]));
  const [tried, setTried] = useState(false);

  // Laps. The pairs are worked out from the choices, so a new Offer can never leave two infants on one lap.
  const [chosen, setChosen] = useState<Laps>(() => Object.fromEntries((defaultValue?.travelers ?? []).flatMap((t) => (t.lapInfantId ? [[t.lapInfantId, t.id]] : []))));
  const [asked, setAsked] = useState<Readonly<Record<string, InfantSeat>>>({});
  const [moved, setMoved] = useState<{ on: string; infant: string; adult: string }>();
  /** The infant whose lap was chosen last: it keeps that adult when a new Offer frees it from its seat. */
  const [latest, setLatest] = useState<string>();
  const laps = pairLaps(travelers, chosen, latest);
  const seatOf = (infant: Traveler): InfantSeat => (infant.hasSeat ? 'own' : 'lap');
  const wantedSeat = (infant: Traveler) => asked[infant.id] ?? seatOf(infant);
  const isPending = (infant: Traveler) => wantedSeat(infant) !== seatOf(infant);

  const problemsOf = (traveler: Traveler, entry = entryOf(traveler)): Problems => {
    const found = findProblems(entry.draft, traveler, trip);
    if (traveler.type === 'infant' && isPending(traveler)) found.seat = ['seatPending'];
    else if (traveler.type === 'infant' && !traveler.hasSeat && !laps[traveler.id]) found.seat = ['lapMissing'];
    return found;
  };
  const isReady = (traveler: Traveler) => !Object.keys(problemsOf(traveler)).length;
  const contactProblems = findContactProblems(contact, true);

  // Agents start with every row closed and may keep several open. A traveler gets one at a time, so the page stays short.
  const [open, setOpen] = useState<readonly string[]>(() => (agent ? [] : travelers.filter((t) => !isReady(t)).slice(0, 1).map((t) => t.id)));
  const show = (id: string, leaving?: string) => setOpen((ids) => (agent ? [...ids.filter((o) => o !== leaving && o !== id), id] : [id]));

  // Focus waits for the render that opens the fold.
  const focusNext = useRef<string>(undefined);
  useEffect(() => {
    const target = focusNext.current ? document.getElementById(focusNext.current) : null;
    focusNext.current = undefined;
    if (!target) return;
    for (let fold = target.closest('details'); fold; fold = fold.parentElement?.closest('details') ?? null) fold.open = true;
    target.focus();
  });
  const sectionId = (traveler: Traveler) => `${uid}-${traveler.id}`;
  const goToProblem = (traveler: Traveler, problems: Problems) => {
    show(traveler.id);
    const field = Object.keys(problems)[0] as FieldName | 'seat';
    const extra = extraOf(field);
    if (extra) update(traveler)(() => ({ extra }));
    focusNext.current = `${sectionId(traveler)}-${field}`;
  };
  const contactId = (problems: object) => `${uid}-contact-${Object.keys(problems)[0] ?? 'email'}`;
  /** The next Traveler with something left, after this one and then from the top. */
  const nextAfter = (traveler: Traveler) => {
    const at = travelers.indexOf(traveler);
    return [...travelers.slice(at + 1), ...travelers.slice(0, at)].find((t) => !isReady(t));
  };
  const goOn = (traveler: Traveler) => {
    const next = nextAfter(traveler);
    if (next) show(next.id, traveler.id);
    else setOpen((ids) => ids.filter((id) => id !== traveler.id));
    focusNext.current = next ? sectionId(next) : contactId(contactProblems);
  };

  const local = dateShape(locale);
  const shape = dateOrder ? { ...local, order: dateOrder === 'dmy' ? (['day', 'month', 'year'] as const) : (['month', 'day', 'year'] as const) } : local;
  const patterns = { day: m.dayPattern, month: m.monthPattern, year: m.yearPattern };
  const nationalities = travelers.map((t) => entryOf(t).draft.nationality);
  const kit: Kit = {
    m,
    locale,
    agent,
    offer,
    trip,
    format: { shape, locale, pattern: shape.order.map((part) => patterns[part]).join(shape.separator) },
    suggested: [...new Set([homeCountry ?? '', ...nationalities])].filter(Boolean),
  };
  const say = (template: string, values: Record<string, string | number>) => formatMessage(template, values, locale);

  const label = (traveler: Traveler) => say(m[traveler.type], { number: travelers.filter((t) => t.type === traveler.type).indexOf(traveler) + 1 });
  const fullName = (traveler: Traveler) => {
    const { givenName, familyName } = entryOf(traveler).draft;
    return `${givenName} ${familyName}`.trim() || label(traveler);
  };
  const shortName = (traveler: Traveler) => entryOf(traveler).draft.givenName.trim() || label(traveler);
  const byId = (id: string) => travelers.find((t) => t.id === id)!;

  const infants = travelers.filter((t) => t.type === 'infant');
  const adults = travelers.filter((t) => t.type === 'adult');

  const askSeat = (infant: Traveler, seat: InfantSeat) => {
    if (wantedSeat(infant) === seat) return;
    setAsked((all) => ({ ...all, [infant.id]: seat }));
    onInfantSeatRequest?.(infant.id, seat);
  };
  /** `on` is the form the change was made in: it says there who else moved. */
  const putOnLap = (infant: Traveler, adult: string, on: string) => {
    const next = infant.hasSeat ? { ...laps, [infant.id]: adult } : moveLap(laps, infant.id, adult);
    const other = infants.find((t) => t !== infant && laps[t.id] && next[t.id] && next[t.id] !== laps[t.id]) ?? (on === infant.id ? undefined : infant);
    setChosen(next);
    setLatest(infant.id);
    setMoved(other && !infant.hasSeat ? { on, infant: other.id, adult: next[other.id]! } : undefined);
    askSeat(infant, 'lap');
  };
  const pendingText = (infant: Traveler) => (isPending(infant) ? (wantedSeat(infant) === 'own' ? m.ownSeatAsked : m.lapAsked) : undefined);

  const seatChoice = (traveler: Traveler): SeatChoice | undefined => {
    const { id } = traveler;
    const note = moved?.on === id ? say(m.moved, { infant: shortName(byId(moved.infant)), name: shortName(byId(moved.adult)) }) : undefined;
    if (traveler.type === 'infant') {
      const own = traveler.hasSeat ?? false;
      return {
        label: say(m.infantSeat, { name: shortName(traveler) }),
        value: wantedSeat(traveler) === 'own' ? 'own' : ((own ? chosen[id] : laps[id]) ?? ''),
        required: true,
        pending: pendingText(traveler),
        note,
        options: [
          ...(laps[id] || own ? [] : [{ value: '', label: m.choose }]),
          ...adults
            .filter(() => !own || onInfantSeatRequest)
            .map((adult) => {
              const other = holding(laps, adult.id);
              const text = own ? m.onLapAsk : other && other !== id ? m.onLapSwap : m.onLap;
              return { value: adult.id, label: say(text, { name: shortName(adult), infant: other ? shortName(byId(other)) : '' }) };
            }),
          ...(own || onInfantSeatRequest ? [{ value: 'own', label: own ? m.ownSeat : m.ownSeatAsk }] : []),
        ],
        choose: (value) => {
          if (value === 'own') {
            setMoved(undefined);
            askSeat(traveler, 'own');
          } else putOnLap(traveler, value, id);
        },
      };
    }
    // An infant in an Own seat can only come back to a lap if the app can re-price.
    const movable = infants.filter((t) => !t.hasSeat || onInfantSeatRequest);
    if (traveler.type !== 'adult' || !movable.length) return undefined;
    const held = holding(laps, id);
    const free = adults.find((t) => t.id !== id && !holding(laps, t.id));
    return {
      label: say(m.adultLap, { name: shortName(traveler) }),
      value: held ?? '',
      required: false,
      pending: held ? pendingText(byId(held)) : undefined,
      note,
      options: [
        {
          value: '',
          label: !held ? m.noInfant : free ? say(m.noInfantMove, { infant: shortName(byId(held)), name: shortName(free) }) : m.noInfantFull,
          disabled: Boolean(held && !free),
        },
        ...movable.map((infant) => {
          const on = laps[infant.id];
          const text = infant.hasSeat ? m.infantFromSeat : on && on !== id ? m.infantFrom : '{infant}';
          return { value: infant.id, label: say(text, { infant: shortName(infant), name: on ? shortName(byId(on)) : '' }) };
        }),
      ],
      choose: (value) => {
        if (value) putOnLap(byId(value), id, id);
        else if (held && free) putOnLap(byId(held), free.id, id);
      },
    };
  };
  /** The pairing as the infant's row shows it. */
  const seatText = (traveler: Traveler) => {
    if (traveler.type !== 'infant') return undefined;
    return traveler.hasSeat ? m.ownSeat : laps[traveler.id] && say(m.onLap, { name: shortName(byId(laps[traveler.id]!)) });
  };

  const pick = (traveler: Traveler, saved: SavedTraveler) => {
    const before = { ...entryOf(traveler), finding: false };
    const draft = toDraft(saved, phoneCountry);
    const entry: Entry = { draft, touched: filledFields(draft), tried: false, save: false, saved: { from: saved, before } };
    setEntries((all) => ({ ...all, [traveler.id]: entry }));
    if (traveler.type === 'adult' && !contact.email && !contact.phone) setContact({ email: draft.email, phone: draft.phone, phoneCountry: draft.phoneCountry });
    const problems = problemsOf(traveler, entry);
    if (Object.keys(problems).length) goToProblem(traveler, problems);
    else goOn(traveler);
  };
  const savedIdOf = (entry: Entry) => entry.saved?.from.id ?? entry.savedId;
  const isEdited = ({ draft, saved }: Entry) => {
    const original = saved && toDraft(saved.from, phoneCountry);
    return original !== undefined && (Object.keys(EMPTY) as FieldName[]).some((field) => draft[field] !== original[field]);
  };

  /** A Saved traveler as a list row, with the reason when the passport will not do. */
  const savedOption = (person: SavedTraveler) => {
    const passport = person.documents?.find((d) => d.type === 'passport');
    const expires = passport?.expiresOn ?? '';
    const warning = !trip.passportRequired
      ? undefined
      : !passport
        ? m.savedNoPassport
        : expires && expires < trip.end
          ? m.savedExpired
          : expiresSoon(expires, trip.end)
            ? say(m.validUntil, { date: formatDate(expires, locale) })
            : undefined;
    return {
      key: person.id,
      label: `${person.givenName ?? ''} ${person.familyName ?? ''}`.trim() || person.email || person.id,
      detail: warning ?? (person.bornOn ? say(m.bornOn, { date: formatDate(person.bornOn, locale) }) : undefined),
      tone: warning ? ('warning' as const) : undefined,
    };
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const allReady = travelers.every(isReady) && !Object.keys(contactProblems).length;
    if (!allReady) {
      setTried(true);
      setEntries((all) => Object.fromEntries(travelers.map((t) => [t.id, { ...entryOf(t, all), tried: true }])));
      focusNext.current = `${uid}-summary`;
      return;
    }
    onSubmit({
      travelers: travelers.map((traveler) => {
        const entry = entryOf(traveler);
        const lapInfantId = traveler.type === 'adult' ? holding(laps, traveler.id) : undefined;
        const savedTravelerId = savedIdOf(entry);
        return {
          id: traveler.id,
          type: traveler.type,
          ...toDetails(entry.draft, traveler.type),
          ...(lapInfantId && { lapInfantId }),
          ...(savedTravelerId && { savedTravelerId }),
          ...(entry.save && (!entry.saved || isEdited(entry)) && { save: true }),
        };
      }),
      contact: { email: contact.email, phone: toE164({ country: contact.phoneCountry, number: contact.phone }) },
    });
  };

  /** Enter finishes this Traveler, not the whole form. The field is left first, so its text is tidied before the check. */
  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    const input = event.target;
    if (event.key !== 'Enter' || event.nativeEvent.isComposing || !(input instanceof HTMLInputElement)) return;
    event.preventDefault();
    // Enter in a search box with nothing to pick must not end the Traveler.
    if (input.id.endsWith('-saved')) return;
    const row = input.closest('.tui-tf-traveler');
    const button = (row ?? event.currentTarget).querySelector<HTMLButtonElement>(row ? '.tui-tf-next' : '.tui-tf-submit');
    input.blur();
    queueMicrotask(() => button?.click());
  };

  const bindContact = (field: keyof Contact): Bound => {
    const problem = field === 'phoneCountry' ? undefined : contactProblems[field];
    const set = (value: string) => setContact((all) => ({ ...all, [field]: value }));
    return {
      id: `${uid}-contact-${field}`,
      value: contact[field],
      error: problem && (tried || contactShown.includes(field)) ? problemText(kit, problem) : undefined,
      required: true,
      set,
      leave: (value) => {
        set(value);
        if (value) setContactShown((fields) => [...fields, field]);
      },
    };
  };
  const suggestion = contactShown.includes('email') ? suggestEmail(contact.email) : undefined;
  const contactPicks = adults
    .map((traveler) => ({ traveler, draft: entryOf(traveler).draft }))
    .filter(({ draft }) => draft.email && draft.phone && !Object.keys(findContactProblems(draft, true)).length)
    .map(({ traveler, draft }) => ({ traveler, draft, on: draft.email === contact.email && draft.phone === contact.phone && draft.phoneCountry === contact.phoneCountry }));

  // One line per person: with four empty forms, one line per field would be thirty.
  const summary = [
    ...travelers.map((t) => ({ name: fullName(t), problems: problemsOf(t), go: (problems: Problems) => goToProblem(t, problems), id: sectionId(t) })),
    { name: agent ? m.contactTitleAgent : m.contactShort, problems: contactProblems as Problems, go: (problems: Problems) => document.getElementById(contactId(problems))?.focus(), id: `${uid}-contact` },
  ].filter(({ problems }) => Object.keys(problems).length);
  const readyCount = travelers.filter(isReady).length;

  return (
    <form {...rest} noValidate className={['tui-traveler-form', className].filter(Boolean).join(' ')} data-audience={audience} onSubmit={submit} onKeyDown={onKeyDown}>
      <p className="tui-tf-muted">{m.requiredNote}</p>

      {tried && summary.length ? (
        <div className="tui-tf-summary" id={`${uid}-summary`} role="group" aria-labelledby={`${uid}-summary-title`} tabIndex={-1}>
          <p id={`${uid}-summary-title`} className="tui-tf-summary-title">
            <Icon name="warning" />
            {m.summaryTitle}
          </p>
          <ul>
            {summary.map(({ name, problems, go, id }) => {
              const found = Object.values(problems) as Problem[];
              return (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      go(problems);
                    }}
                  >
                    {say(m.summaryItem, { name, problem: found.length === 1 ? problemText(kit, found[0]!) : formatPlural(m.toCheck, found.length, locale) })}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <div className="tui-tf-card">
        {travelers.map((traveler) => {
          const { id, type } = traveler;
          const entry = entryOf(traveler);
          const { draft, saved } = entry;
          const problems = problemsOf(traveler);
          const left = Object.keys(problems).length;
          const required = Object.keys(findProblems(EMPTY, traveler, trip)) as FieldName[];
          const done = required.filter((f) => !problems[f]).length;
          const wrong = (Object.keys(problems) as (FieldName | 'seat')[]).filter((f) => showsProblem(entry, f));
          const bad = wrong.length;
          const isOpen = open.includes(id);
          const named = fullName(traveler) !== label(traveler);
          const seat = seatText(traveler);
          const next = nextAfter(traveler);
          const change = update(traveler);
          const choice = seatChoice(traveler);
          const code = type === 'infant' && traveler.hasSeat ? 'INS' : TYPE_CODES[type];

          const used = new Set(travelers.filter((t) => t !== traveler).map((t) => savedIdOf(entryOf(t))));
          const people = (savedTravelers ?? []).filter((s) => !used.has(s.id) && fitsType(s, type, trip));
          const searchable = !saved && (people.length > 0 || Boolean(onSavedTravelerSearch && savedTravelers));
          const findLabel = agent ? m.pickTitleAgent : m.pickTitle;
          const findText = (
            <>
              <Glyph name="search" />
              <span className="tui-tf-find-text">{findLabel}</span>
            </>
          );
          return (
            <div className="tui-tf-row" key={id} data-finding={(searchable && entry.finding) || undefined}>
            <details
              className="tui-tf-traveler"
              open={isOpen}
              onToggle={({ currentTarget }) => {
                // The browser opened or closed it itself, for example for find-in-page.
                if (currentTarget.open !== isOpen) setOpen((ids) => (currentTarget.open ? (agent ? [...ids, id] : [id]) : ids.filter((o) => o !== id)));
              }}
            >
              <summary
                id={sectionId(traveler)}
                onClick={(event) => {
                  event.preventDefault();
                  if (isOpen) setOpen(open.filter((o) => o !== id));
                  else show(id);
                }}
              >
                <Ring total={required.length} done={done} bad={bad > 0}>
                  {!left ? <Icon name="check" /> : bad ? <Icon name="warning" /> : <Glyph name={type} />}
                </Ring>
                <span className="tui-tf-who">
                  <h3 className="tui-tf-name">
                    {agent ? <span className="tui-tf-code">{code}</span> : null} {fullName(traveler)}
                  </h3>
                  <span className="tui-tf-facts">
                    <span>{named ? label(traveler) : type === 'infant' ? m.infantAges : say(type === 'adult' ? m.adultAges : m.childAges, { age: type === 'adult' ? adultAge : adultAge - 1 })}</span>
                    {bad ? <span data-tone="error">{formatPlural(m.toCheck, bad, locale)}</span> : null}
                    {left > bad ? <span>{formatPlural(m.fieldsLeft, left - bad, locale)}</span> : null}
                    {/* The check in the ring says it to the eye. */}
                    {!left ? <span className="tui-tf-hidden">{m.ready}</span> : null}
                    {!isOpen && !left && isIsoDate(draft.bornOn) ? <span>{say(m.bornOn, { date: formatDate(draft.bornOn, locale) })}</span> : null}
                    {!isOpen && !left && draft.passportNumber ? <span>{say(m.passportEnding, { end: draft.passportNumber.slice(-3) })}</span> : null}
                  </span>
                  {seat ? (
                    <span className="tui-tf-lap">
                      <Icon name="lap" />
                      {seat}
                    </span>
                  ) : null}
                </span>
                {/* Holds the place of the search button, which cannot sit inside a summary. */}
                {searchable ? (
                  <span className="tui-tf-find-space" data-label={findLabel} aria-hidden="true">
                    <Glyph name="search" />
                  </span>
                ) : null}
                <span className="tui-tf-chevron" />
              </summary>

              <div className="tui-tf-body">
                {saved ? (
                  <div className="tui-tf-filled">
                    <span>{say(m.filledFrom, { name: `${saved.from.givenName ?? ''} ${saved.from.familyName ?? ''}`.trim() })}</span>
                    <button
                      type="button"
                      className="tui-tf-link"
                      onClick={() => {
                        change(() => ({ ...saved.before, saved: saved.before.saved }));
                        focusNext.current = sectionId(traveler);
                      }}
                    >
                      {m.pickOther}
                    </button>
                  </div>
                ) : null}

                <TravelerFields
                  kit={kit}
                  id={sectionId(traveler)}
                  traveler={traveler}
                  entry={entry}
                  problems={problems}
                  autofill={traveler === travelers[0] && !agent}
                  seat={choice && { ...choice, text: seat }}
                  surnames={[...new Set(travelers.filter((t) => t !== traveler).map((t) => entryOf(t).draft.familyName))].filter(Boolean)}
                  update={change}
                />

                <div className="tui-tf-foot">
                  {savedTravelers && (!saved || isEdited(entry)) ? (
                    <label className="tui-tf-check">
                      <input type="checkbox" checked={entry.save} onChange={({ target }) => change(() => ({ save: target.checked }))} />
                      <span>{savedIdOf(entry) ? m.saveUpdate : agent ? m.saveAgent : m.save}</span>
                    </label>
                  ) : null}
                  <button
                    type="button"
                    className="tui-tf-next"
                    onClick={() => {
                      change(() => ({ tried: true }));
                      if (left) goToProblem(traveler, problems);
                      else goOn(traveler);
                    }}
                  >
                    {next ? say(m.next, { name: shortName(next) }) : m.nextContact}
                  </button>
                </div>
              </div>
            </details>
              {searchable ? (
                <div className="tui-tf-find">
                  {entry.finding ? (
                    <Combobox
                      className="tui-tf-input"
                      id={`${sectionId(traveler)}-saved`}
                      aria-label={findLabel}
                      placeholder={agent ? m.searchAgent : m.search}
                      value=""
                      noMatch={m.noMatch}
                      autoFocus
                      defaultOpen
                      onQuery={onSavedTravelerSearch}
                      options={(query) => (onSavedTravelerSearch ? people : people.filter((s) => matches(s, query))).map(savedOption)}
                      onPick={(key) => {
                        const person = people.find((s) => s.id === key);
                        if (person) pick(traveler, person);
                      }}
                      // Leaving turns it back into the button. So does Escape, once the list is shut.
                      onBlur={() => change(() => ({ finding: false }))}
                      onKeyDown={(event) => {
                        if (event.key !== 'Escape' || event.currentTarget.getAttribute('aria-expanded') === 'true') return;
                        focusNext.current = sectionId(traveler);
                        change(() => ({ finding: false }));
                      }}
                    />
                  ) : (
                    <button type="button" className="tui-tf-find-button" title={findLabel} onClick={() => change(() => ({ finding: true }))}>
                      {findText}
                    </button>
                  )}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <section className="tui-tf-card tui-tf-contact" aria-labelledby={`${uid}-contact`}>
        <h3 className="tui-tf-name" id={`${uid}-contact`}>
          {agent ? m.contactTitleAgent : m.contactTitle}
        </h3>
        <p className="tui-tf-muted">{m.contactHint}</p>
        {contactPicks.some((p) => !p.on) ? (
          <div className="tui-tf-picks" role="group" aria-label={m.contactFrom}>
            <span className="tui-tf-muted">{m.contactFrom}</span>
            {contactPicks.map(({ traveler, draft, on }) => (
              <button key={traveler.id} type="button" title={fullName(traveler)} aria-pressed={on} onClick={() => setContact({ email: draft.email, phone: draft.phone, phoneCountry: draft.phoneCountry })}>
                {fullName(traveler)}
              </button>
            ))}
          </div>
        ) : null}
        <div className="tui-tf-grid">
          <TextField
            field={bindContact('email')}
            label={m.email}
            optional={m.optional}
            tidy={tidyEmail}
            native={{ type: 'email', autoCapitalize: 'none', autoComplete: agent ? 'off' : 'email' }}
            hint={
              suggestion ? (
                <button type="button" className="tui-tf-link" onClick={() => setContact((all) => ({ ...all, email: suggestion }))}>
                  {say(m.didYouMean, { email: suggestion })}
                </button>
              ) : undefined
            }
          />
          <PhoneField
            field={bindContact('phone')}
            country={bindContact('phoneCountry')}
            label={m.mobile}
            countryLabel={m.countryCode} placeholder={m.countrySearch} noMatch={m.noCountry}
            optional={m.optional}
            locale={locale}
            hint={m.mobileHint}
            native={{ autoComplete: agent ? 'off' : 'tel' }}
          />
        </div>
      </section>

      <div className="tui-tf-end">
        <p className="tui-tf-muted" role="status">
          {say(m.progress, { ready: readyCount, total: travelers.length })}
        </p>
        <button type="submit" className="tui-tf-submit">
          {m.submit}
        </button>
      </div>
    </form>
  );
}
