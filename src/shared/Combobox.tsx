import { useEffect, useState, type InputHTMLAttributes, type KeyboardEvent } from 'react';

import { searchable } from './searchable';
import './Combobox.css';

export interface ComboOption {
  key: string;
  label: string;
  /** Shown in the box once chosen. Absent: the label. */
  short?: string | undefined;
  /** The end of `short` that stays in view when a narrow box truncates it, such as "(DFW)". */
  keep?: string | undefined;
  /** A second line under the label. */
  detail?: string | undefined;
  tone?: 'warning' | undefined;
  /** Heading above a run of options. */
  group?: string | undefined;
  /** Text that picks this option when typed in full and left. */
  exact?: readonly string[];
}

interface ComboboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'onPick'> {
  id: string;
  value: string;
  /** The options for the typed text. An empty text lists everything. */
  options: (query: string) => readonly ComboOption[];
  onPick: (key: string) => void;
  onQuery?: ((text: string) => void) | undefined;
  noMatch: string;
  /** Leaving the field takes a full or only match, and an emptied box clears the value. */
  commitOnLeave?: boolean;
  /** The list shows as soon as the box appears. */
  defaultOpen?: boolean;
}

/** A text box that filters a list: the WAI-ARIA combobox with a listbox popup. */
export function Combobox({ id, value, options, onPick, onQuery, noMatch, commitOnLeave, defaultOpen = false, className, ...native }: ComboboxProps) {
  /** Null until the person types: the box then shows the chosen value, and the list shows everything. */
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(defaultOpen);
  const [active, setActive] = useState(0);

  const found = open || query !== null ? options(query ?? '') : [];
  const shown = open && found.length > 0;
  const at = Math.min(active, found.length - 1);
  const listId = `${id}-list`;
  const optionId = (i: number) => `${listId}-${i}`;
  const picked = value ? options('').find((o) => o.key === value) : undefined;
  const chosen = picked?.short ?? picked?.label;

  useEffect(() => {
    if (shown) document.getElementById(optionId(at))?.scrollIntoView({ block: 'nearest' });
  }, [shown, at]);

  const close = () => {
    setOpen(false);
    setQuery(null);
  };
  const pick = (key: string) => {
    close();
    onPick(key);
  };
  const show = () => {
    if (open) return;
    setOpen(true);
    setActive(Math.max(0, options('').findIndex((o) => o.key === value)));
  };
  const leave = () => {
    const text = searchable(query ?? '').trim();
    if (commitOnLeave && query !== null) {
      const hit = found.find((o) => o.exact?.some((word) => searchable(word) === text)) ?? (found.length === 1 ? found[0] : undefined);
      if (!text) return pick('');
      if (hit) return pick(hit.key);
    }
    close();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    native.onKeyDown?.(event);
    const { key } = event;
    if (event.nativeEvent.isComposing) return;
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      if (!open) return show();
      const next = at + (key === 'ArrowDown' ? 1 : -1);
      setActive((next + found.length) % Math.max(1, found.length));
    } else if (key === 'Enter' && (shown || query !== null)) {
      // The form's own Enter would end this Traveler, also on text that matches nothing.
      event.preventDefault();
      event.stopPropagation();
      if (shown) pick(found[at]!.key);
    } else if (key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      close();
    }
  };

  // Options in runs of one group, keeping each option's place in the whole list.
  const runs: { group: string | undefined; items: [ComboOption, number][] }[] = [];
  if (shown)
    found.forEach((option, i) => {
      const last = runs.at(-1);
      if (last && last.group === option.group) last.items.push([option, i]);
      else runs.push({ group: option.group, items: [[option, i]] });
    });

  return (
    <span className="tui-combo">
      <input
        {...native}
        id={id}
        className={className}
        type="text"
        role="combobox"
        aria-expanded={shown}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={shown ? optionId(at) : undefined}
        autoComplete="off"
        spellCheck={false}
        value={query ?? chosen ?? ''}
        onChange={({ target }) => {
          setQuery(target.value);
          setOpen(true);
          setActive(0);
          onQuery?.(target.value);
        }}
        // Selected on click too: the release of the button would drop a selection made on focus.
        onClick={({ currentTarget }) => {
          if (query === null) currentTarget.select();
          show();
        }}
        onFocus={({ target }) => target.select()}
        onBlur={(event) => {
          leave();
          native.onBlur?.(event);
        }}
        onKeyDown={onKeyDown}
      />
      {/* Pressing in the list must not take the focus from the box. */}
      <div id={listId} className="tui-listbox" role="listbox" aria-label={native['aria-label']} tabIndex={-1} hidden={!shown} onMouseDown={(event) => event.preventDefault()}>
        {runs.map(({ group, items }) => {
          const rows = items.map(([option, i]) => (
            <div
              key={option.key}
              id={optionId(i)}
              className="tui-option"
              role="option"
              aria-selected={i === at}
              data-chosen={option.key === value || undefined}
              onMouseMove={() => setActive(i)}
              onClick={() => pick(option.key)}
            >
              <span>{option.label}</span>
              {option.detail ? <span data-tone={option.tone}>{option.detail}</span> : null}
            </div>
          ));
          return group ? (
            <div role="group" aria-label={group} key={group}>
              <div className="tui-option-group" aria-hidden="true">
                {group}
              </div>
              {rows}
            </div>
          ) : (
            rows
          );
        })}
      </div>
      <span className="tui-combo-empty" role="status">
        {query && !found.length ? noMatch : null}
      </span>
    </span>
  );
}
