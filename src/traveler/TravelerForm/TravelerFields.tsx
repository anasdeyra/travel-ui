import { useLayoutEffect, useRef, useState } from 'react';
import {
  ageOn,
  countryName,
  dateText,
  formatDate,
  formatMessage,
  formatPlural,
  isIsoDate,
  monthsBetween,
  type CountryCode,
  type FlightOffer,
  type SavedTraveler,
  type Traveler,
} from '@travel-ui/core';

import { Icon } from '../../shared/Specs';
import type { TravelerFormMessages } from './defaults';
import { expiresSoon, nameOnTicket, SERVICES, tidyCode, tidyEmail, tidyName, titleOf, type Draft, type FieldName, type Problem, type Problems, type Trip } from './draft';
import { CheckField, CountryField, DateField, Extras, PhoneField, SelectField, TextField, type Bound, type DateFormat } from './fields';

/** One Traveler's fields and how far they are. */
export interface Entry {
  readonly draft: Draft;
  /** Fields the person has filled and left: only these show a problem before "Next". */
  readonly touched: readonly FieldName[];
  /** "Next" or "Continue" was pressed: missing fields show too. */
  readonly tried: boolean;
  /** The Saved traveler it was filled from, and the fields as they were before. */
  readonly saved?: { readonly from: SavedTraveler; readonly before: Entry } | undefined;
  /** The Saved traveler id from `defaultValue`, kept even when the list does not hold that person. */
  readonly savedId?: string | undefined;
  readonly save: boolean;
  /** The extra whose panel is open. */
  readonly extra?: string | undefined;
  /** The search for a Saved traveler is showing. */
  readonly finding?: boolean;
}

const PASSPORT: readonly FieldName[] = ['nationality', 'passportNumber', 'passportExpiresOn', 'passportCountry'];
const EXTRA_FIELDS = {
  loyalty: ['loyaltyProgram', 'loyaltyNumber'],
  requests: ['meal', 'wheelchair', 'ownWheelchair', 'blind', 'deaf', 'bassinet'],
  contact: ['email', 'phone'],
  ticket: ['middleName', 'title'],
  border: ['residenceCountry', 'birthPlace', 'destinationAddress', 'knownTravelerNumber', 'redressNumber'],
} as const satisfies Record<string, readonly FieldName[]>;
type ExtraKey = keyof typeof EXTRA_FIELDS;

const OTHER_DOCUMENT: readonly FieldName[] = ['otherType', 'otherNumber', 'otherExpiresOn', 'otherCountry'];

/** The extra that holds a field, so its panel can open before the field is focused. */
export function extraOf(field: FieldName | 'seat'): string | undefined {
  if (field === 'seat') return 'seat';
  return (Object.keys(EXTRA_FIELDS) as ExtraKey[]).find((key) => (EXTRA_FIELDS[key] as readonly string[]).includes(field));
}

/** What every part of the form needs: words, formats and trip facts. */
export interface Kit {
  m: TravelerFormMessages;
  locale: string;
  agent: boolean;
  offer: FlightOffer;
  trip: Trip;
  format: DateFormat;
  /** Most likely countries, first in each country list. */
  suggested: readonly CountryCode[];
}

/** A Lap infant or Own seat choice, the same control on the adult and on the infant. */
export interface SeatChoice {
  label: string;
  value: string;
  options: readonly { value: string; label: string; disabled?: boolean }[];
  pending?: string | undefined;
  /** What the last change did to someone else. */
  note?: string | undefined;
  required: boolean;
  choose: (value: string) => void;
  /** The pairing as words, for when there is nothing else to choose. */
  text?: string | undefined;
}

/** Whether a field's problem shows yet. The title row counts with the same rule, so the two always agree. */
export const showsProblem = (entry: Entry, field: FieldName | 'seat') => entry.tried || (field !== 'seat' && entry.touched.includes(field));

/** Writes a problem in words. */
export function problemText(kit: Pick<Kit, 'm' | 'locale' | 'format'>, [key, values = {}]: Problem): string {
  const { date, ...rest } = values;
  const example = dateText(key === 'dateInvalid' ? '1988-03-27' : '2031-08-19', kit.format.shape);
  return formatMessage(kit.m[key], { ...rest, example, ...(date && { date: formatDate(date, kit.locale) }) }, kit.locale);
}

interface TravelerFieldsProps {
  kit: Kit;
  id: string;
  traveler: Traveler;
  entry: Entry;
  problems: Problems;
  /** The first Traveler is most often the person typing, so the browser may fill it in. */
  autofill: boolean;
  seat: SeatChoice | undefined;
  /** Other surnames in this booking, offered while typing. */
  surnames: readonly string[];
  update: (change: (entry: Entry) => Partial<Entry>) => void;
}

export function TravelerFields({ kit, id, traveler, entry, problems, autofill, seat, surnames, update }: TravelerFieldsProps) {
  const { m, locale, agent, offer, trip, format } = kit;
  const { draft } = entry;
  const { type } = traveler;
  const { passportRequired } = trip;
  const [issuerOpen, setIssuerOpen] = useState(agent);
  const say = (key: { [K in keyof TravelerFormMessages]: TravelerFormMessages[K] extends string ? K : never }[keyof TravelerFormMessages], values?: Record<string, string | number>) =>
    formatMessage(m[key], values, locale);

  const error = (field: FieldName | 'seat') => {
    const problem = problems[field];
    return problem && showsProblem(entry, field) ? problemText(kit, problem) : undefined;
  };
  const bind = (field: FieldName, required = false): Bound => {
    const put = (value: string) => (current: Entry): Partial<Entry> => ({ draft: { ...current.draft, [field]: value } });
    return {
      id: `${id}-${field}`,
      value: draft[field],
      error: error(field),
      required,
      set: (value) => update(put(value)),
      leave: (value) => update((current) => ({ ...put(value)(current), ...(value && !current.touched.includes(field) && { touched: [...current.touched, field] }) })),
    };
  };
  const optional = m.optional;
  const nameAbout = agent ? undefined : `${id}-name-about`;
  /** Agents fill this in all day: they get the fields without the guidance. */
  const hint = (text: string) => (agent ? undefined : text);
  const country = { locale, codes: agent, suggested: kit.suggested, labels: [m.suggested, m.allCountries] as const, placeholder: m.countrySearch, noMatch: m.noCountry, optional };
  // Agent view: the airline code sits before the word, as in a booking system.
  const coded = (code: keyof TravelerFormMessages) => (agent ? `${code} ${m[code] as string}` : (m[code] as string));
  const codes = (field: 'meal' | 'wheelchair' | 'ownWheelchair', none: string, only?: readonly string[]) => (
    <>
      <option value="">{none}</option>
      {SERVICES[field].filter((code) => !only || only.includes(code)).map((code) => (
        <option key={code} value={code}>
          {coded(code)}
        </option>
      ))}
    </>
  );

  /** What a chip says: how many details are wrong, else what was filled in. */
  const chip = (key: ExtraKey, held: string) => {
    const bad = EXTRA_FIELDS[key].filter((field) => error(field)).length;
    return { key, bad: bad > 0, summary: bad ? formatPlural(m.toCheck, bad, locale) : held };
  };
  const ending = (number: string) => (number ? `…${number.slice(-3)}` : '');
  const requested = [draft.meal && m[draft.meal as 'VGML'], draft.wheelchair && m.wheelchair, draft.blind && m.BLND, draft.deaf && m.DEAF, draft.bassinet && m.bassinet].filter(Boolean).join(', ');

  // Passport fields wait for the four above, then their section opens by itself if something is missing.
  const due = passportRequired && !problems.givenName && !problems.familyName && !problems.sex && !problems.bornOn && PASSPORT.some((field) => problems[field]);
  const docs = useRef<HTMLDetailsElement>(null);
  // Before paint, so a section that is due on load is never seen (or tested) closed.
  useLayoutEffect(() => {
    if (due && docs.current) docs.current.open = true;
  }, [due]);
  const docsBad = [...PASSPORT, ...OTHER_DOCUMENT].filter((field) => error(field)).length;
  const docsLeft = passportRequired ? PASSPORT.filter((field) => problems[field]).length : 0;
  const docsState = docsBad
    ? formatPlural(m.toCheck, docsBad, locale)
    : docsLeft
      ? formatPlural(m.fieldsLeft, docsLeft, locale)
      : ending(draft.passportNumber || draft.otherNumber);

  const born = draft.bornOn;
  const bornHint = !isIsoDate(born)
    ? hint(m.birthHint)
    : type === 'infant'
      ? formatPlural(m.monthsOn, monthsBetween(born, trip.departure), locale, { date: formatDate(born, locale) })
      : say('ageOn', { date: formatDate(born, locale), count: ageOn(born, trip.departure) });
  const expiry = draft.passportExpiresOn;
  const departureYear = Number(trip.departure.slice(0, 4));

  const passport = (
    <>
      <CountryField {...country} field={bind('nationality', passportRequired)} label={m.nationality} />
      <TextField field={bind('passportNumber', passportRequired)} label={m.passportNumber} optional={optional} hint={hint(m.passportHint)} tidy={tidyCode} code />
      <DateField
        field={bind('passportExpiresOn', passportRequired)}
        label={m.expiryDate}
        optional={optional}
        format={format}
        latestYear={departureYear + 30}
        hint={isIsoDate(expiry) ? say('validUntil', { date: formatDate(expiry, locale) }) : undefined}
        warning={expiresSoon(expiry, trip.end) ? m.documentSoon : undefined}
      />
      {issuerOpen ? (
        <CountryField {...country} field={{ ...bind('passportCountry', passportRequired), value: draft.passportCountry || draft.nationality }} label={m.issuingCountry} />
      ) : draft.nationality ? (
        <p className="tui-tf-issuer">
          <span>{say('issuedBy', { country: countryName(draft.passportCountry || draft.nationality, locale) })}</span>
          <button type="button" className="tui-tf-link" onClick={() => setIssuerOpen(true)}>
            {m.changeIssuer}
          </button>
        </p>
      ) : null}
    </>
  );

  const title = (
    <SelectField field={{ ...bind('title'), value: titleOf(draft, type) }} label={m.title} optional={optional}>
      <option value="none">{m.noTitle}</option>
      {(['mr', 'ms', 'mrs', 'miss', 'master', 'dr'] as const).map((key) => (
        <option key={key} value={key}>
          {m[key]}
        </option>
      ))}
    </SelectField>
  );
  const ticket = nameOnTicket(draft, type);
  const usable = seat?.options.filter((option) => !option.disabled) ?? [];
  // One adult and one infant, with no Own seat on offer: a list of one is a question with one answer.
  const settled = Boolean(seat && !error('seat') && usable.length === 1 && usable[0]!.value === seat.value);
  const programs = offer.loyaltyPrograms ?? [];
  const infant = type === 'infant';
  // An extra this Traveler would not be offered stays while it holds something, so it can be corrected or cleared.
  const held = (key: 'loyalty' | 'contact') => EXTRA_FIELDS[key].some((field) => draft[field] || entry.touched.includes(field));
  const program = draft.loyaltyProgram;
  const listed = program && !programs.some((p) => p.iataCode === program) ? [...programs, { iataCode: program, name: undefined }] : programs;

  return (
    <>
      <fieldset className="tui-tf-group">
        <legend>{passportRequired ? m.identity : m.identityAnyId}</legend>
        <div className="tui-tf-grid">
          <TextField field={{ ...bind('givenName', true), about: nameAbout }} label={m.givenNames} optional={optional} tidy={tidyName} native={{ autoCapitalize: 'words', autoComplete: autofill ? 'given-name' : 'off' }} />
          <TextField field={{ ...bind('familyName', true), about: nameAbout }} label={m.surname} optional={optional} tidy={tidyName} native={{ autoCapitalize: 'words', autoComplete: autofill ? 'family-name' : 'off', list: surnames.length ? `${id}-surnames` : undefined }} />
          {surnames.length ? (
            <datalist id={`${id}-surnames`}>
              {surnames.map((surname) => (
                <option key={surname} value={surname} />
              ))}
            </datalist>
          ) : null}
          {nameAbout ? (
            <p id={nameAbout} className="tui-tf-muted tui-tf-shared" data-wide>
              {m.nameHint}
            </p>
          ) : null}
          <SelectField field={bind('sex', true)} label={m.sex} optional={optional} hint={hint(m.sexHint)}>
            <option value="">{m.choose}</option>
            <option value="F">{m.female}</option>
            <option value="M">{m.male}</option>
          </SelectField>
          <DateField field={bind('bornOn', true)} label={m.birthDate} optional={optional} format={format} latestYear={departureYear} hint={bornHint} {...(autofill && { native: { autoComplete: 'bday' } })} />
        </div>
      </fieldset>

      <details className="tui-tf-docs" ref={docs}>
        <summary>
          <span className="tui-tf-docs-title">
            {m.document}
            {passportRequired ? <span className="tui-tf-required" /> : <span className="tui-tf-muted"> {optional}</span>}
          </span>
          <span className="tui-tf-muted" data-tone={docsBad ? 'error' : undefined}>
            {docsState}
          </span>
          <span className="tui-tf-chevron" />
        </summary>
        <div className="tui-tf-docs-body">
          <div className="tui-tf-grid">{passport}</div>
          <details className="tui-tf-other">
            <summary>
              <Icon name="plus" />
              {m.otherDocument}
            </summary>
            <div className="tui-tf-grid">
              <SelectField field={bind('otherType')} label={m.documentType} optional={optional}>
                <option value="">{m.choose}</option>
                {(['nationalId', 'residencePermit', 'visa', 'passport'] as const).map((key) => (
                  <option key={key} value={key}>
                    {m[key]}
                  </option>
                ))}
              </SelectField>
              <TextField field={bind('otherNumber')} label={m.documentNumber} optional={optional} tidy={tidyCode} code />
              <DateField field={bind('otherExpiresOn')} label={m.expiryDate} optional={optional} format={format} latestYear={departureYear + 30} />
              <CountryField {...country} field={bind('otherCountry')} label={m.issuingCountry} />
            </div>
          </details>
        </div>
      </details>

      {settled && seat?.text ? (
        <p className="tui-tf-seat">
          <Icon name="lap" />
          <span>{seat.text}</span>
        </p>
      ) : null}

      <fieldset className="tui-tf-group">
        <legend>
          {m.extras} <span className="tui-tf-muted">{m.optional}</span>
        </legend>
        <Extras
          id={`${id}-extra`}
          open={entry.extra}
          onOpen={(key) => update(() => ({ extra: key }))}
          items={[
            ...(seat && !settled
              ? [{
                  key: 'seat',
                  icon: type === 'infant' ? ('seat' as const) : ('lap' as const),
                  bad: Boolean(error('seat')),
                  title: type === 'infant' ? m.seatChip : m.lapChip,
                  summary: error('seat') ? formatPlural(m.toCheck, 1, locale) : seat.value ? (seat.options.find((option) => option.value === seat.value)?.label ?? '') : '',
                  children: (
                    <>
                      <SelectField field={{ id: `${id}-seat`, value: seat.value, error: error('seat'), required: seat.required, set: seat.choose, leave: seat.choose }} label={seat.label} optional="" hint={seat.pending ?? hint(m.lapHint)}>
                        {seat.options.map((option) => (
                          <option key={option.value} value={option.value} disabled={option.disabled}>
                            {option.label}
                          </option>
                        ))}
                      </SelectField>
                      <p role="status">{seat.note}</p>
                    </>
                  ),
                }]
              : []),
            {
              ...chip('ticket', ticket ?? ''),
              title: m.ticketName,
              icon: 'ticket' as const,
              children: (
                <>
                  <div className="tui-tf-grid">
                    <TextField field={bind('middleName')} label={m.middleName} optional={optional} tidy={tidyName} native={{ autoCapitalize: 'words', autoComplete: autofill ? 'additional-name' : 'off' }} />
                    {title}
                  </div>
                  {agent ? null : <p className="tui-tf-muted">{m.ticketHint}</p>}
                </>
              ),
            },
            ...((programs.length && !infant) || held('loyalty')
              ? [{
                  ...chip('loyalty', [draft.loyaltyProgram, ending(draft.loyaltyNumber)].filter(Boolean).join(' ')),
                  title: m.loyalty,
                  icon: 'plane' as const,
                  children: (
              <div className="tui-tf-grid">
                <SelectField field={bind('loyaltyProgram')} label={m.loyaltyProgram} optional={optional}>
                  <option value="">{m.choose}</option>
                  {listed.map(({ iataCode, name: airline }) => (
                    <option key={iataCode} value={iataCode}>
                      {agent || !airline ? [iataCode, airline].filter(Boolean).join(' ') : airline}
                    </option>
                  ))}
                </SelectField>
                <TextField field={bind('loyaltyNumber')} label={m.loyaltyNumber} optional={optional} tidy={tidyCode} code />
              </div>
                  ),
                }]
              : []),
            {
              ...chip('requests', requested),
              title: infant ? m.requestsInfant : m.requests,
              icon: 'meal' as const,
              children: (
                <>
            <p className="tui-tf-muted">{m.requestsHint}</p>
            <div className="tui-tf-grid">
              <SelectField field={bind('meal')} label={m.meal} optional={optional}>
                {codes('meal', m.standardMeal, infant ? ['BBML'] : SERVICES.meal.filter((code) => code !== 'BBML' && (type === 'child' || code !== 'CHML')))}
              </SelectField>
              {infant ? (
                <CheckField field={bind('bassinet')} on="BSCT" label={coded('BSCT')} />
              ) : (
                <>
                  <SelectField field={bind('wheelchair')} label={m.wheelchair} optional={optional}>
                    {codes('wheelchair', m.noWheelchair)}
                  </SelectField>
                  {draft.wheelchair ? (
                    <SelectField field={bind('ownWheelchair')} label={m.ownWheelchair} optional={optional}>
                      {codes('ownWheelchair', m.noOwnWheelchair)}
                    </SelectField>
                  ) : null}
                  <div className="tui-tf-checks" data-wide>
                    <CheckField field={bind('blind')} on="BLND" label={coded('BLND')} />
                    <CheckField field={bind('deaf')} on="DEAF" label={coded('DEAF')} />
                  </div>
                </>
              )}
            </div>
                </>
              ),
            },
            ...(type === 'adult' || held('contact')
              ? [{
                  // The phone's country is a default, not something the person added.
                  ...chip('contact', draft.email || draft.phone),
                  title: m.contactExtra,
                  icon: 'mail' as const,
                  children: (
              <div className="tui-tf-grid">
                <TextField field={bind('email')} label={m.email} optional={optional} tidy={tidyEmail} native={{ type: 'email', autoCapitalize: 'none' }} />
                <PhoneField field={bind('phone')} country={bind('phoneCountry')} label={m.mobile} countryLabel={m.countryCode} placeholder={m.countrySearch} noMatch={m.noCountry} optional={optional} locale={locale} />
              </div>
                  ),
                }]
              : []),
            {
              ...chip('border', EXTRA_FIELDS.border.some((field) => draft[field]) ? m.added : ''),
              title: m.border,
              icon: 'shield' as const,
              children: (
                <>
            <p className="tui-tf-muted">{m.borderHint}</p>
            <div className="tui-tf-grid">
              <CountryField {...country} field={bind('residenceCountry')} label={m.residence} />
              <TextField field={bind('birthPlace')} label={m.birthPlace} optional={optional} />
              <TextField field={bind('destinationAddress')} label={m.address} optional={optional} hint={m.addressHint} wide />
              <TextField field={bind('knownTravelerNumber')} label={m.knownTraveler} optional={optional} hint={m.knownTravelerHint} tidy={tidyCode} code />
              <TextField field={bind('redressNumber')} label={m.redress} optional={optional} hint={m.redressHint} tidy={tidyCode} code />
            </div>
                </>
              ),
            },
          ]}
        />
      </fieldset>
    </>
  );
}
