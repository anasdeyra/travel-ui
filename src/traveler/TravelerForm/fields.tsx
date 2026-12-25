import { Fragment, useMemo, type ComponentProps, type ReactNode } from 'react';
import { callingCode, countryList, countryName, dateText, isDateComplete, isIsoDate, maskDate, parseDate, readPhone, type CountryCode, type DateShape } from '@travel-ui/core';

import { Check, ComboSelect, Field, SelectBox, TextBox, type ComboOption, type FieldText } from '../../shared/controls';
import { Icon, type IconName } from '../../shared/Icon';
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

type Bind = Omit<FieldText, 'required' | 'error' | 'about'> & { field: Bound };
/** What the shared controls take from a bound field. */
const from = ({ id, error, about, required }: Bound) => ({ id, error, about, required });

type Native = Omit<ComponentProps<'input'>, 'id' | 'value' | 'onChange' | 'onBlur' | 'className' | 'required'>;

export function TextField({ field, tidy = (text) => text.trim(), code, native, ...text }: Bind & { tidy?: (text: string) => string; code?: boolean; native?: Native }) {
  return (
    <TextBox
      {...text}
      {...from(field)}
      {...(code ? { dir: 'ltr', autoCapitalize: 'characters', translate: 'no' } : {})}
      {...native}
      value={field.value}
      onChange={(event) => field.set(event.target.value)}
      onBlur={(event) => field.leave(tidy(event.target.value))}
    />
  );
}

export function SelectField({ field, ...rest }: Bind & Pick<ComponentProps<typeof SelectBox>, 'options' | 'disabled' | 'placeholder'>) {
  return <SelectBox {...rest} {...from(field)} value={field.value} onChange={field.leave} />;
}

const atEnd = (input: HTMLInputElement) => input.selectionStart === null || input.selectionStart >= input.value.length;

export interface DateFormat {
  shape: DateShape;
  locale: string;
  /** "DD/MM/YYYY" in the locale's order. */
  pattern: string;
}

/** One box that adds its own separators. A finished date is kept as ISO, and shown back in words by `hint`. */
export function DateField({ field, format, latestYear, native, ...text }: Bind & { format: DateFormat; latestYear: number; native?: Native }) {
  const { shape, locale, pattern } = format;
  const shown = isIsoDate(field.value) ? dateText(field.value, shape) : field.value;
  const read = (typed: string) => parseDate(typed, shape, locale, latestYear) ?? typed;
  return (
    <TextBox
      {...text}
      {...from(field)}
      dir="ltr"
      inputMode="numeric"
      placeholder={pattern}
      {...native}
      value={shown}
      onChange={({ target }) => {
        const typed = atEnd(target) ? maskDate(target.value, shown, shape) : target.value;
        field.set(isDateComplete(typed) ? read(typed) : typed);
      }}
      onBlur={() => field.leave(isIsoDate(field.value) ? field.value : read(field.value))}
    />
  );
}

/** The code first, then names that start with the text, then names that hold it. 3: no match. */
function countryRank(text: string, { code, name }: { code: CountryCode; name: string }) {
  if (code.toLowerCase() === text) return 0;
  return searchable(name).startsWith(text) ? 1 : searchable(name).includes(text) ? 2 : 3;
}

interface CountryFieldProps extends Bind {
  locale: string;
  /** Agent view: the code sits before the name. */
  codes: boolean;
  suggested: readonly CountryCode[];
  labels: readonly [suggested: string, all: string];
  placeholder: string;
  noMatch: string;
}

/** Type a name or a two-letter code. */
export function CountryField({ field, locale, codes, suggested, labels, placeholder, noMatch, ...text }: CountryFieldProps) {
  const all = useMemo(() => countryList(locale), [locale]);
  const option = ({ code, name }: { code: CountryCode; name: string }, group?: string): ComboOption => ({ key: code, label: codes ? `${code} ${name}` : name, group, exact: [name, code] });
  const options = (query: string) => {
    const words = searchable(query).trim();
    if (!words) {
      // Each country once: a list cannot hold the same key twice.
      const others = all.filter((c) => !suggested.includes(c.code));
      return [...suggested.map((code) => option({ code, name: countryName(code, locale) }, labels[0])), ...others.map((c) => option(c, suggested.length ? labels[1] : undefined))];
    }
    return all
      .map((c) => [countryRank(words, c), c] as const)
      .filter(([r]) => r < 3)
      .sort(([a], [b]) => a - b)
      .map(([, c]) => option(c));
  };
  return <ComboSelect {...text} {...from(field)} value={field.value} options={options} onPick={field.leave} noMatch={noMatch} placeholder={placeholder} commitOnLeave />;
}

/** The country code starts filled in. A number typed or pasted with "+" changes it. */
export function PhoneField({ field, country, countryLabel, locale, placeholder, noMatch, native, ...text }: Bind & { country: Bound; countryLabel: string; locale: string; placeholder: string; noMatch: string; native?: Native }) {
  const all = useMemo(() => countryList(locale), [locale]);
  /** By name, two-letter code, or calling code with or without "+". */
  const codes = (query: string): ComboOption[] => {
    const words = searchable(query).trim().replace(/^\+/, '');
    const digits = /^\d+$/.test(words);
    const rank = (c: { code: CountryCode; name: string }) => (!words ? 0 : digits ? (callingCode(c.code) === words ? 0 : callingCode(c.code)?.startsWith(words) ? 1 : 3) : countryRank(words, c));
    return all
      .map((c) => [rank(c), c] as const)
      .filter(([r]) => r < 3)
      .sort(([a], [b]) => a - b)
      .map(([, { code, name }]) => ({ key: code, label: `${name} (+${callingCode(code)})`, short: `${code} +${callingCode(code)}`, exact: [name, code] }));
  };
  const put = (typed: string, done: boolean) => {
    const phone = readPhone(typed, country.value);
    if (phone.country !== country.value) country.set(phone.country);
    if (done) field.leave(phone.number);
    else field.set(phone.number);
  };
  return (
    <Field {...text} {...from(field)}>
      {(control) => (
        <span className="tui-tf-phone" dir="ltr" role="group" aria-label={text.label}>
          <span className="tui-tf-calling">
            <ComboSelect
              id={`${field.id}-country`}
              label={countryLabel}
              hideLabel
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
            <Icon name="down" />
          </span>
          <input
            className="tui-input"
            type="tel"
            autoComplete="off"
            {...native}
            {...control}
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
      )}
    </Field>
  );
}

export function CheckField({ field, label, on }: { field: Pick<Bound, 'value' | 'leave'>; label: string; on: string }) {
  return <Check label={label} checked={field.value === on} onChange={(checked) => field.leave(checked ? on : '')} />;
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
            className="tui-chip tui-tf-chip"
            // The parts a chip is drawn in would otherwise be read with spaces between them.
            aria-label={summary ? `${title}: ${summary}` : undefined}
            data-invalid={bad || undefined}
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
