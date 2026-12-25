import { Fragment, useMemo, type InputHTMLAttributes, type ReactNode } from 'react';
import { callingCode, countryList, countryName, dateText, isDateComplete, isIsoDate, maskDate, parseDate, readPhone, type CountryCode, type DateShape } from '@travel-ui/core';

import { Icon, type IconName } from '../../shared/Specs';
import { Combobox, type ComboOption } from '../../shared/Combobox';
import { searchable } from '../../shared/searchable';

/** One field, tied to its place in the form's state. */
export interface Bound {
  id: string;
  value: string;
  error?: string | undefined;
  /** The id of a hint this field shares with another. */
  about?: string | undefined;
  required?: boolean;
  set: (value: string) => void;
  /** The person left the field: `value` is the tidied text. */
  leave: (value: string) => void;
}

interface Labelled {
  field: Bound;
  label: string;
  /** The word shown beside the label of a field that is not required. */
  optional: string;
  hint?: ReactNode;
  /** A problem that does not stop the booking. */
  warning?: string | undefined;
  wide?: boolean;
}

const describedBy = (field: Bound) => `${field.id}-about`;
const aria = (field: Bound) => ({
  id: field.id,
  'aria-invalid': field.error ? true : undefined,
  'aria-required': field.required || undefined,
  'aria-describedby': [describedBy(field), field.about].filter(Boolean).join(' '),
});

const Mark = ({ field, optional }: Pick<Labelled, 'field' | 'optional'>) =>
  field.required ? <span className="tui-tf-required" /> : <span className="tui-tf-muted"> {optional}</span>;

/** The error takes the hint's place, so a field never grows by more than its message. */
function About({ field, hint, warning }: Pick<Labelled, 'field' | 'hint' | 'warning'>) {
  const text = field.error ?? warning;
  return (
    <div id={describedBy(field)} className="tui-tf-about" data-tone={field.error ? 'error' : warning ? 'warning' : undefined}>
      {text ? (
        <p>
          <Icon name="warning" />
          <span>{text}</span>
        </p>
      ) : hint ? (
        <p>{hint}</p>
      ) : null}
    </div>
  );
}

function Shell({ field, label, optional, hint, warning, wide, children }: Labelled & { children: ReactNode }) {
  return (
    <div className="tui-tf-field" data-wide={wide || undefined}>
      <label htmlFor={field.id}>
        {label}
        <Mark field={field} optional={optional} />
      </label>
      {children}
      <About field={field} hint={hint} warning={warning} />
    </div>
  );
}

type Native = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'onBlur' | 'id'>;

export function TextField({ tidy = (text) => text.trim(), code, native, ...shell }: Labelled & { tidy?: (text: string) => string; code?: boolean; native?: Native }) {
  const { field } = shell;
  return (
    <Shell {...shell}>
      <input
        className="tui-tf-input"
        autoComplete="off"
        spellCheck={false}
        {...(code ? { dir: 'ltr', autoCapitalize: 'characters', translate: 'no' } : {})}
        {...native}
        {...aria(field)}
        value={field.value}
        onChange={(event) => field.set(event.target.value)}
        onBlur={(event) => field.leave(tidy(event.target.value))}
      />
    </Shell>
  );
}

export function SelectField({ children, native, ...shell }: Labelled & { children: ReactNode; native?: { autoComplete?: string } }) {
  const { field } = shell;
  return (
    <Shell {...shell}>
      <span className="tui-tf-select">
        <select autoComplete="off" {...native} className="tui-tf-input" {...aria(field)} value={field.value} onChange={(event) => field.leave(event.target.value)}>
          {children}
        </select>
      </span>
    </Shell>
  );
}

const atEnd = (input: HTMLInputElement) => input.selectionStart === null || input.selectionStart >= input.value.length;

export interface DateFormat {
  shape: DateShape;
  locale: string;
  /** "DD/MM/YYYY" in the locale's order. */
  pattern: string;
}

/** One box that adds its own separators. A finished date is kept as ISO, and shown back in words by `hint`. */
export function DateField({ format, latestYear, native, ...shell }: Labelled & { format: DateFormat; latestYear: number; native?: Native }) {
  const { field } = shell;
  const { shape, locale, pattern } = format;
  const shown = isIsoDate(field.value) ? dateText(field.value, shape) : field.value;
  const read = (text: string) => parseDate(text, shape, locale, latestYear) ?? text;
  return (
    <Shell {...shell}>
      <input
        className="tui-tf-input"
        dir="ltr"
        inputMode="numeric"
        autoComplete="off"
        placeholder={pattern}
        {...native}
        {...aria(field)}
        value={shown}
        onChange={({ target }) => {
          const text = atEnd(target) ? maskDate(target.value, shown, shape) : target.value;
          field.set(isDateComplete(text) ? read(text) : text);
        }}
        onBlur={() => field.leave(isIsoDate(field.value) ? field.value : read(field.value))}
      />
    </Shell>
  );
}

/** The code first, then names that start with the text, then names that hold it. 3: no match. */
function countryRank(text: string, { code, name }: { code: CountryCode; name: string }) {
  if (code.toLowerCase() === text) return 0;
  return searchable(name).startsWith(text) ? 1 : searchable(name).includes(text) ? 2 : 3;
}

interface CountryFieldProps extends Omit<Labelled, 'children'> {
  locale: string;
  /** Agent view: the code sits before the name. */
  codes: boolean;
  suggested: readonly CountryCode[];
  labels: readonly [suggested: string, all: string];
  placeholder: string;
  noMatch: string;
}

/** Type a name or a two-letter code. */
export function CountryField({ locale, codes, suggested, labels, placeholder, noMatch, ...shell }: CountryFieldProps) {
  const { field } = shell;
  const all = useMemo(() => countryList(locale), [locale]);
  const option = ({ code, name }: { code: CountryCode; name: string }, group?: string): ComboOption => ({ key: code, label: codes ? `${code} ${name}` : name, group, exact: [name, code] });
  const options = (query: string) => {
    const text = searchable(query).trim();
    if (!text) {
      return [...suggested.map((code) => option({ code, name: countryName(code, locale) }, labels[0])), ...all.map((c) => option(c, suggested.length ? labels[1] : undefined))];
    }
    return all
      .map((c) => [countryRank(text, c), c] as const)
      .filter(([r]) => r < 3)
      .sort(([a], [b]) => a - b)
      .map(([, c]) => option(c));
  };
  return (
    <Shell {...shell}>
      <Combobox className="tui-tf-input" {...aria(field)} aria-label={shell.label} value={field.value} options={options} onPick={field.leave} noMatch={noMatch} placeholder={placeholder} commitOnLeave />
    </Shell>
  );
}

/** The country code starts filled in. A number typed or pasted with "+" changes it. */
export function PhoneField({ country, countryLabel, locale, placeholder, noMatch, native, ...shell }: Labelled & { country: Bound; countryLabel: string; locale: string; placeholder: string; noMatch: string; native?: Native }) {
  const { field } = shell;
  const all = useMemo(() => countryList(locale), [locale]);
  /** By name, two-letter code, or calling code with or without "+". */
  const codes = (query: string): ComboOption[] => {
    const text = searchable(query).trim().replace(/^\+/, '');
    const digits = /^\d+$/.test(text);
    const rank = (c: { code: CountryCode; name: string }) => (!text ? 0 : digits ? (callingCode(c.code) === text ? 0 : callingCode(c.code)?.startsWith(text) ? 1 : 3) : countryRank(text, c));
    return all
      .map((c) => [rank(c), c] as const)
      .filter(([r]) => r < 3)
      .sort(([a], [b]) => a - b)
      .map(([, { code, name }]) => ({ key: code, label: `${name} (+${callingCode(code)})`, short: `${code} +${callingCode(code)}`, exact: [name, code] }));
  };
  const put = (text: string, done: boolean) => {
    const phone = readPhone(text, country.value);
    if (phone.country !== country.value) country.set(phone.country);
    if (done) field.leave(phone.number);
    else field.set(phone.number);
  };
  return (
    <Shell {...shell}>
      <span className="tui-tf-phone" dir="ltr" role="group" aria-label={shell.label}>
        <span className="tui-tf-select tui-tf-calling">
          <Combobox
            className="tui-tf-input"
            id={`${field.id}-country`}
            aria-label={countryLabel}
            value={country.value}
            options={codes}
            noMatch={noMatch}
            placeholder={placeholder}
            commitOnLeave
            onPick={(code) => {
              // An emptied box keeps the country it had.
              if (!code) return;
              country.set(code);
              if (field.value) field.leave(readPhone(field.value, code).number);
            }}
          />
        </span>
        <input
          className="tui-tf-input"
          type="tel"
          autoComplete="off"
          {...native}
          {...aria(field)}
          value={field.value}
          onChange={({ target }) => {
            // Only while it grows at the end: a correction in the middle keeps its caret. A first 0 may be the start
            // of "0033", so that number stays as typed until the person leaves.
            if (atEnd(target) && target.value.length > field.value.length && !/^\s*0/.test(target.value)) put(target.value, false);
            else field.set(target.value);
          }}
          onBlur={() => put(field.value, true)}
        />
      </span>
    </Shell>
  );
}

export function CheckField({ field, label, on }: { field: Pick<Bound, 'id' | 'value' | 'leave'>; label: string; on: string }) {
  return (
    <label className="tui-tf-check">
      <input type="checkbox" id={field.id} checked={field.value === on} onChange={(event) => field.leave(event.target.checked ? on : '')} />
      <span>{label}</span>
    </label>
  );
}

export interface Extra {
  key: string;
  title: string;
  /** What the chip is about, on its right. */
  icon: IconName;
  /** What it holds, or what is wrong. Empty: nothing yet. */
  summary: string;
  bad: boolean;
  children: ReactNode;
}

/** `SURNAME/GIVEN TITLE` in parts, so a closed chip clips each name and keeps the slash and the title. */
function TicketName({ name }: { name: string }) {
  const [, family, given, title] = /^(.+?)\/(.+?)( (?:MR|MS|MRS|MISS|MSTR|DR))?$/.exec(name)!;
  return (
    // Latin capitals: left to right in every language, or the parts swap places.
    <bdi className="tui-tf-chip-value tui-tf-chip-name" dir="ltr">
      <span>{family}</span>/<span>{given}</span>
      {title}
    </bdi>
  );
}

/** One chip per extra and one panel at a time. A chip says what it holds, so closed never means hidden. */
export function Extras({ id, items, open, onOpen }: { id: string; items: readonly Extra[]; open: string | undefined; onOpen: (key: string | undefined) => void }) {
  return (
    <div className="tui-tf-chips">
      {items.map(({ key, title, icon, summary, bad, children }) => (
        <Fragment key={key}>
          <button
            type="button"
            className="tui-tf-chip"
            // The parts a chip is drawn in would otherwise be read with spaces between them.
            aria-label={summary ? `${title}: ${summary}` : undefined}
            data-tone={bad ? 'error' : undefined}
            data-filled={summary ? true : undefined}
            aria-expanded={open === key}
            aria-controls={`${id}-${key}`}
            onClick={({ currentTarget: chip }) => {
              onOpen(open === key ? undefined : key);
              // On a phone, a panel closing above can push this chip out of view.
              requestAnimationFrame(() => chip.scrollIntoView({ block: 'nearest' }));
            }}
          >
            <Icon name={bad ? 'warning' : summary ? 'check' : 'plus'} />
            <span className="tui-tf-chip-text">
              <span>{summary ? `${title}:` : title}</span>{summary ? ' ' : null}
              {!summary ? null : key === 'ticket' && !bad ? <TicketName name={summary} /> : <span className="tui-tf-chip-value">{summary}</span>}
            </span>
            <span className="tui-tf-chip-topic">
              <Icon name={icon} />
            </span>
          </button>
          <div id={`${id}-${key}`} className="tui-tf-panel" role="group" aria-label={title} hidden={open !== key}>
            {children}
          </div>
        </Fragment>
      ))}
    </div>
  );
}
