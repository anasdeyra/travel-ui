/**
 * The controls components share: React Aria Components (ADR 0013) styled with --tui-* tokens.
 * A root sets `--tui-control` (control height) and `PortalTarget` (where popovers go).
 */
import { createContext, useContext, useEffect, useId, useRef, useState, type ContextType, type ReactNode, type RefObject, useLayoutEffect } from 'react';
import {
  Button,
  ComboBox,
  ComboBoxStateContext,
  Dialog,
  DialogTrigger,
  Group,
  Header,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  NumberField,
  Popover,
  Select,
  SelectValue,
  Text,
  type PopoverProps,
} from 'react-aria-components';
type ComboBoxState = NonNullable<ContextType<typeof ComboBoxStateContext>>;

import type { ComboOption } from './Combobox';
import { searchable } from './searchable';
import './controls.css';

const ICONS = {
  check: 'M3.5 8.5 6.5 11.5l6-7',
  down: 'M4.5 6.5 8 10l3.5-3.5',
  previous: 'M10 4 6 8l4 4',
  next: 'M6 4l4 4-4 4',
  minus: 'M3.5 8h9',
  plus: 'M3.5 8h9M8 3.5v9',
  close: 'M4.5 4.5l7 7M11.5 4.5l-7 7',
  swap: 'M3 5.5h9L9.5 3M13 10.5H4L6.5 13',
  search: 'M7 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM10.6 10.6 14 14',
  calendar: 'M3 4h10v9.5H3zM3 7h10M5.5 2.5v3M10.5 2.5v3',
  recent: 'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM8 4.8V8l2.2 1.4',
} as const;

export function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg className="tui-icon" data-icon={name} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d={ICONS[name]} />
    </svg>
  );
}

/** Spread on a control that points at a text, or at nothing. */
export const describedBy = (id: string | false | undefined) => (id ? { 'aria-describedby': id } : {});

/**
 * A React Aria field's label. A longer spoken name replaces the visible one: React Aria's `Label` would win over
 * `aria-label`, so the words are then plain text.
 */
function FieldLabel({ label, name }: { label: string; name: string | undefined }) {
  return name && name !== label ? (
    <span className="tui-label" aria-hidden="true">
      {label}
    </span>
  ) : (
    <Label className="tui-label">{label}</Label>
  );
}
const spoken = (label: string, name: string | undefined) => (name && name !== label ? { 'aria-label': name } : {});

/** An error beside its field. The field points at it with `aria-describedby`. */
export function FieldError({ id, children }: { id?: string | undefined; children?: string | undefined }) {
  return children ? (
    <span id={id} className="tui-error">
      {children}
    </span>
  ) : null;
}

/** Popovers render inside this element, so they keep the app's theme, font and direction. Null: the page body. */
export const PortalTarget = createContext<HTMLElement | null>(null);

export function Overlay({ className, ...props }: Omit<PopoverProps, 'className'> & { className?: string }) {
  const target = useContext(PortalTarget);
  // shortcut: the deprecated prop saves a direct `react-aria` dependency for UNSAFE_PortalProvider; switch if it is removed.
  return <Popover placement="bottom start" {...props} className={className ? `tui-popover ${className}` : 'tui-popover'} {...(target && { UNSTABLE_portalContainer: target })} />;
}

/** A button that opens a titled popover over the page. Outside press and Escape close it. */
export function PopoverButton({
  label,
  isOpen,
  onOpenChange,
  className,
  face,
  children,
  filled,
  invalid,
  errorId,
}: {
  /** The popover's name. */
  label: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  className: string;
  /** What the button shows. */
  face: ReactNode;
  children: ReactNode;
  filled?: boolean | undefined;
  invalid?: boolean | undefined;
  errorId?: string | undefined;
}) {
  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={onOpenChange}>
      <Button className={className} data-filled={filled || undefined} data-invalid={invalid || undefined} {...describedBy(errorId)}>
        {face}
      </Button>
      <Overlay>
        <Dialog className="tui-dialog" aria-label={label}>
          {children}
        </Dialog>
      </Overlay>
    </DialogTrigger>
  );
}

/** 2 to 5 exclusive choices, all visible: native radios, so arrows move between them. */
export function Segmented<T extends string>({
  label,
  hideLabel,
  options,
  value,
  onChange,
}: {
  label: string;
  hideLabel?: boolean;
  options: readonly (readonly [T, ReactNode])[];
  /** Matching no option leaves every one off, such as a time typed by hand. */
  value: string;
  onChange: (value: T) => void;
}) {
  const id = useId();
  const field = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  // One row, or one column as soon as a label would not fit on one line. CSS cannot ask that.
  useLayoutEffect(() => {
    const fit = () => {
      const el = row.current!;
      el.removeAttribute('data-stacked');
      el.toggleAttribute('data-stacked', el.scrollWidth > el.clientWidth);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(field.current!);
    void document.fonts.ready.then(() => row.current && fit());
    return () => observer.disconnect();
  });
  return (
    <div ref={field} className="tui-field" role="radiogroup" aria-labelledby={id}>
      <span id={id} className={hideLabel ? 'tui-visually-hidden' : 'tui-label'}>
        {label}
      </span>
      <div ref={row} className="tui-segments">
        {options.map(([key, content]) => (
          <label key={key}>
            <input type="radio" name={id} checked={value === key} onChange={() => onChange(key)} />
            {content}
          </label>
        ))}
      </div>
    </div>
  );
}

/** A small count: − 1 +. Arrows change it from the keyboard. */
export function Stepper({
  label,
  hint,
  value,
  min,
  max,
  onChange,
  error,
}: {
  label: string;
  hint?: string | undefined;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  error?: string | undefined;
}) {
  const errorId = useId();
  return (
    <NumberField
      className="tui-stepper"
      value={value}
      minValue={min}
      maxValue={max}
      isWheelDisabled
      isInvalid={Boolean(error)}
      {...describedBy(error && errorId)}
      onChange={(next) => onChange(Number.isNaN(next) ? value : next)}
    >
      <span className="tui-stepper-text">
        <Label>{label}</Label>
        {hint ? (
          <Text slot="description" className="tui-hint">
            {hint}
          </Text>
        ) : null}
      </span>
      <Group className="tui-stepper-group">
        <Button slot="decrement" className="tui-round">
          <Icon name="minus" />
        </Button>
        <Input />
        <Button slot="increment" className="tui-round">
          <Icon name="plus" />
        </Button>
      </Group>
      <FieldError id={errorId}>{error}</FieldError>
    </NumberField>
  );
}

/** 6 or more choices, or a list whose length the app sets. */
export function SelectBox<T extends string>({
  label,
  name,
  value,
  placeholder,
  options,
  onChange,
  error,
}: {
  label: string;
  /** The spoken name, when the visible label is not enough. */
  name?: string | undefined;
  value: T | undefined;
  placeholder?: string | undefined;
  options: readonly (readonly [T, string])[];
  onChange: (value: T) => void;
  error?: string | undefined;
}) {
  const errorId = useId();
  return (
    <Select
      className="tui-field"
      selectedKey={value ?? null}
      placeholder={placeholder ?? ''}
      isInvalid={Boolean(error)}
      {...spoken(label, name)}
      {...describedBy(error && errorId)}
      onSelectionChange={(key) => key !== null && onChange(key as T)}
    >
      <FieldLabel label={label} name={name} />
      <Button className="tui-input tui-select">
        <SelectValue className="tui-value" />
        <Icon name="down" />
      </Button>
      <Overlay className="tui-menu">
        <ListBox className="tui-list">
          {options.map(([key, text]) => (
            <ListBoxItem key={key} id={key} textValue={text} className="tui-item">
              {text}
            </ListBoxItem>
          ))}
        </ListBox>
      </Overlay>
      <FieldError id={errorId}>{error}</FieldError>
    </Select>
  );
}

/** The first match is highlighted while typing, so Enter takes it. */
function HighlightFirst({ first, query, latest }: { first: string | undefined; query: string | null; latest: RefObject<ComboBoxState | null> }) {
  const state = useContext(ComboBoxStateContext);
  latest.current = state;
  useEffect(() => {
    // Not for an emptied box: Tab would take the highlighted option instead of clearing.
    if (!query?.trim() || first === undefined) return;
    // After React Aria's own reset of the highlight, which runs when the text changes.
    const timer = setTimeout(() => latest.current?.selectionManager.setFocusedKey(first));
    return () => clearTimeout(timer);
  }, [query, first, state?.isOpen, latest]);
  return null;
}

/** The box. A press lists everything. A long chosen name is truncated on one line, never its `keep` part. */
function ComboInput({ shown, keep = '', typed, placeholder, invalid, errorId, onType, onLeave }: { shown: string; keep?: string | undefined; typed: boolean; placeholder?: string | undefined; invalid: boolean; errorId?: string | undefined; onType: (text: string | null) => void; onLeave: () => void }) {
  const state = useContext(ComboBoxStateContext);
  return (
    <span className="tui-wrap">
      <Input
        className="tui-input"
        placeholder={placeholder ?? ''}
        aria-invalid={invalid || undefined}
        {...describedBy(errorId)}
        spellCheck={false}
        onChange={({ target }) => {
          onType(target.value);
          state?.open(null, 'manual');
        }}
        // React Aria moves its virtual focus with made-up focus and blur events: the box never really left.
        onFocus={({ target }) => {
          if (!typed) target.select();
        }}
        // Selected on press too: the release of the button would drop a selection made on focus.
        onClick={({ currentTarget }) => {
          if (state?.isOpen) return;
          currentTarget.select();
          state?.open(null, 'manual');
        }}
        onBlur={({ target }) => {
          if (document.activeElement !== target) onLeave();
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') onType(null);
        }}
      />
      <span className="tui-wrap-text" aria-hidden="true">
        <bdi className="tui-cut">{keep ? shown.slice(0, -keep.length).trimEnd() : shown}</bdi>
        {keep ? <bdi>{keep}</bdi> : null}
      </span>
    </span>
  );
}

/** A text box that filters a list. The list is what `options` returns, shown as sent. */
export function ComboSelect({
  label,
  name,
  value,
  options,
  onPick,
  onQuery,
  noMatch,
  placeholder,
  commitOnLeave,
  error,
}: {
  label: string;
  name?: string | undefined;
  /** The chosen key, or '' for a box that only adds. */
  value: string;
  /** The options for the typed text. An empty text lists everything. */
  options: (query: string) => readonly ComboOption[];
  onPick: (key: string) => void;
  onQuery?: ((text: string) => void) | undefined;
  noMatch: string;
  placeholder?: string | undefined;
  /** Leaving the field takes a full or only match, and an emptied box clears the value. */
  commitOnLeave?: boolean;
  error?: string | undefined;
}) {
  const errorId = useId();
  const state = useRef<ComboBoxState>(null);
  /** Null until the person types: the box then shows the chosen value, and the list shows everything. */
  const [query, setQuery] = useState<string | null>(null);
  const found = options(query ?? '');
  const picked = value ? options('').find((o) => o.key === value) : undefined;
  const shown = query ?? picked?.short ?? picked?.label ?? '';

  const type = (text: string | null) => {
    setQuery(text);
    if (text !== null) onQuery?.(text);
  };
  const leave = () => {
    const text = searchable(query ?? '').trim();
    if (commitOnLeave && query !== null) {
      const hit = found.find((o) => o.exact?.some((word) => searchable(word) === text)) ?? (found.length === 1 ? found[0] : undefined);
      if (!text) onPick('');
      else if (hit) onPick(hit.key);
    }
    setQuery(null);
  };

  // Options in runs of one group.
  const runs: { group: string | undefined; items: ComboOption[] }[] = [];
  for (const option of found) {
    const last = runs.at(-1);
    if (last && last.group === option.group) last.items.push(option);
    else runs.push({ group: option.group, items: [option] });
  }
  const item = (option: ComboOption) => (
    <ListBoxItem key={option.key} id={option.key} textValue={option.label} className="tui-item" data-chosen={option.key === value || undefined}>
      <Text slot="label">{option.label}</Text>
      {option.detail ? (
        <Text slot="description" className="tui-hint">
          {option.detail}
        </Text>
      ) : null}
    </ListBoxItem>
  );

  return (
    <ComboBox
      className="tui-field"
      {...spoken(label, name)}
      selectedKey={value || null}
      inputValue={shown}
      // The options are already filtered: `items` turns React Aria's own filtering off.
      items={found}
      allowsEmptyCollection
      // Opened by ComboInput: React Aria would also reopen it when a pick changes the text.
      menuTrigger="manual"
      onSelectionChange={(key) => {
        // On Tab, React Aria commits the old choice again: that must not refill an emptied box.
        if (key === null || (query === '' && state.current?.selectionManager.focusedKey == null)) return;
        setQuery(null);
        // A box that only adds never changes its chosen key, so React Aria would leave the list open.
        state.current?.setOpen(false);
        onPick(String(key));
      }}
    >
      <FieldLabel label={label} name={name} />
      <ComboInput shown={shown} keep={query === null ? picked?.keep : undefined} typed={query !== null} placeholder={placeholder} invalid={Boolean(error)} errorId={error ? errorId : undefined} onType={type} onLeave={leave} />
      <HighlightFirst first={found[0]?.key} query={query} latest={state} />
      <Overlay className="tui-menu">
        <ListBox className="tui-list" renderEmptyState={() => <span className="tui-empty">{noMatch}</span>}>
          {runs.map(({ group, items }) =>
            group ? (
              <ListBoxSection key={group} id={`group ${group}`}>
                <Header className="tui-group">{group}</Header>
                {items.map(item)}
              </ListBoxSection>
            ) : (
              items.map(item)
            ),
          )}
        </ListBox>
      </Overlay>
      <FieldError id={errorId}>{error}</FieldError>
    </ComboBox>
  );
}
