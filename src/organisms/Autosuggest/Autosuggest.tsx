'use client';

import { DEFAULT_LOCALE, formatMessage, formatPlural, mergeMessages } from '@travel-ui/core';
import type { LocaleProps, PlaceSuggestion, PluralMessage } from '@travel-ui/core';
import { useEffect, useId, useState } from 'react';
import type { ChangeEvent, ComponentPropsWithoutRef, KeyboardEvent } from 'react';

import './Autosuggest.css';

export interface AutosuggestMessages {
  /** Visible label of the input. */
  label: string;
  /** Shown under the input when it is invalid and no `errorMessage` is given. */
  required: string;
  /** Kind label of an airport suggestion. */
  airport: string;
  /** Kind label of a city suggestion. */
  city: string;
  /** Kind label of a property suggestion. */
  property: string;
  /** Text of the input after a place with a code is selected. Placeholders: `{name}` and `{code}`. */
  withCode: string;
  /** Shown (and announced) when the consumer's search failed. */
  failed: string;
  /** Result count, announced while the list is open. `=0` is the empty state. Placeholder: `{count}`. */
  results: PluralMessage;
  /** Shown (and announced) while suggestions load. */
  loading: string;
}

export type AutosuggestProps = Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'onChange' | 'defaultValue'> &
  LocaleProps<AutosuggestMessages> & {
    /** The consumer's current results. */
    suggestions: readonly PlaceSuggestion[];
    /** Called on every edit of the text. The consumer fetches and passes new `suggestions`. */
    onInputChange?: ((text: string) => void) | undefined;
    /** Selected place (controlled). */
    value?: PlaceSuggestion | null | undefined;
    defaultValue?: PlaceSuggestion | null | undefined;
    /** On select, and `null` when the text is cleared. */
    onChange?: ((place: PlaceSuggestion | null) => void) | undefined;
    loading?: boolean | undefined;
    failed?: boolean | undefined;
    invalid?: boolean | undefined;
    /** Replaces the `required` text and implies `invalid`. */
    errorMessage?: string | undefined;
  };

export const autosuggestDefaultMessages: AutosuggestMessages = {
  label: 'Destination',
  required: 'Choose a place',
  airport: 'Airport',
  city: 'City',
  property: 'Hotel',
  withCode: '{name} ({code})',
  failed: 'Suggestions could not be loaded',
  results: { '=0': 'No results', one: '{count} result', other: '{count} results' },
  loading: 'Loading…',
};

function countryName(code: string, locale: string): string | undefined {
  try {
    return new Intl.DisplayNames(locale, { type: 'region' }).of(code);
  } catch {
    return undefined;
  }
}

function detail(place: PlaceSuggestion, m: AutosuggestMessages, locale: string): string {
  const parts = [m[place.kind], place.cityName, place.countryCode ? countryName(place.countryCode, locale) : undefined].filter(
    (p): p is string => Boolean(p),
  );
  try {
    return new Intl.ListFormat(locale, { type: 'unit', style: 'narrow' }).format(parts);
  } catch {
    return parts.join(' ');
  }
}

/** A place search: the APG combobox (list autocomplete, manual selection). Suggestions are props; there is no network code. */
export function Autosuggest({
  suggestions,
  onInputChange,
  value,
  defaultValue,
  onChange,
  loading,
  failed,
  invalid,
  errorMessage,
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: AutosuggestProps) {
  const m = mergeMessages(autosuggestDefaultMessages, messages);
  const id = useId();
  const listboxId = `${id}-list`;
  const errorId = `${id}-error`;
  const [inner, setInner] = useState<PlaceSuggestion | null>(defaultValue ?? null);
  const selected = value === undefined ? inner : value;
  const labelOf = (p: PlaceSuggestion | null) =>
    p ? (p.iataCode ? formatMessage(m.withCode, { name: p.name, code: p.iataCode }, locale) : p.name) : '';
  const [text, setText] = useState(labelOf(selected));
  const [seen, setSeen] = useState(selected);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [seenList, setSeenList] = useState(suggestions);
  // A controlled value that changed from outside (e.g. a swap) replaces the text.
  if (value !== undefined && value !== seen) {
    setSeen(value);
    setText(labelOf(value));
  }
  // New suggestions replace the options: an old index must not point at a missing one.
  if (suggestions !== seenList) {
    setSeenList(suggestions);
    setActive(-1);
  }

  const n = suggestions.length;
  const listed = open && n > 0;
  const empty = open && !listed && !loading && !failed && text !== '';
  const status = !open ? '' : listed ? formatPlural(m.results, n, locale) : loading ? m.loading : failed ? m.failed : empty ? formatPlural(m.results, 0, locale) : '';
  const isInvalid = Boolean(invalid || errorMessage);
  const optionId = (i: number) => `${id}-opt-${i}`;

  useEffect(() => {
    if (active >= 0) document.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' });
  });

  const select = (place: PlaceSuggestion) => {
    setInner(place);
    setSeen(place);
    setText(labelOf(place));
    setOpen(false);
    setActive(-1);
    onChange?.(place);
  };
  const clear = () => {
    setText('');
    setInner(null);
    setSeen(null);
    setActive(-1);
    onChange?.(null);
    onInputChange?.('');
  };

  const onInput = (e: ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setText(next);
    setOpen(next !== '');
    setActive(-1);
    onInputChange?.(next);
    if (next === '' && selected) {
      setInner(null);
      setSeen(null);
      onChange?.(null);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (e.altKey) setOpen(true);
        else if (!open) {
          setOpen(true);
          setActive(n > 0 ? 0 : -1);
        } else if (n > 0) setActive((active + 1) % n);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!open) setOpen(true);
        if (n > 0) setActive(active <= 0 ? n - 1 : active - 1);
        break;
      case 'Enter': {
        const place = listed ? suggestions[active] : undefined;
        if (place) {
          e.preventDefault();
          select(place);
        }
        break;
      }
      case 'Escape':
        if (open) {
          e.preventDefault();
          setOpen(false);
          setActive(-1);
        } else if (text !== '') {
          e.preventDefault();
          clear();
        }
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  };

  return (
    <div {...rest} className={className ? `tui-autosuggest ${className}` : 'tui-autosuggest'}>
      <label id={`${id}-label`} className="tui-autosuggest__label" htmlFor={`${id}-input`}>
        {m.label}
      </label>
      <input
        id={`${id}-input`}
        className="tui-autosuggest__input"
        type="text"
        role="combobox"
        aria-expanded={listed}
        aria-controls={listed ? listboxId : undefined}
        aria-autocomplete="list"
        aria-activedescendant={listed && active >= 0 ? optionId(active) : undefined}
        aria-invalid={isInvalid ? true : undefined}
        aria-describedby={isInvalid ? errorId : undefined}
        autoComplete="off"
        spellCheck={false}
        value={text}
        onChange={onInput}
        onKeyDown={onKeyDown}
        onBlur={() => {
          setOpen(false);
          // An edited text no longer matches the selected place: restore the label so the two never disagree.
          if (selected && text !== labelOf(selected)) setText(labelOf(selected));
        }}
      />
      {isInvalid ? (
        <p id={errorId} className="tui-autosuggest__error">
          {errorMessage ?? m.required}
        </p>
      ) : null}
      {open && !listed && (loading || failed || empty) ? (
        <div className="tui-autosuggest__popup" aria-busy={loading ? 'true' : undefined} data-state={loading ? 'loading' : failed ? 'failed' : 'empty'}>
          {loading ? (
            <div aria-hidden="true" className="tui-autosuggest__bones">
              {[0, 1, 2].map((i) => (
                <span key={i} className="tui-autosuggest__bone">
                  {' '}
                </span>
              ))}
            </div>
          ) : (
            <p className="tui-autosuggest__note">{failed ? m.failed : formatPlural(m.results, 0, locale)}</p>
          )}
        </div>
      ) : null}
      {listed ? (
        <div className="tui-autosuggest__popup">
          <ul role="listbox" id={listboxId} className="tui-autosuggest__list" aria-labelledby={`${id}-label`}>
            {suggestions.map((place, i) => (
              <li
                key={place.id}
                id={optionId(i)}
                role="option"
                aria-selected={i === active}
                className="tui-autosuggest__option"
                data-active={i === active ? '' : undefined}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => select(place)}
              >
                <span className="tui-autosuggest__name">
                  {place.name}
                  {place.iataCode ? (
                    <span dir="ltr" className="tui-autosuggest__code">
                      {place.iataCode}
                    </span>
                  ) : null}
                </span>
                <span className="tui-autosuggest__detail">{detail(place, m, locale)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div role="status" className="tui-autosuggest__status">
        {status}
      </div>
    </div>
  );
}
