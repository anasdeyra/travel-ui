/**
 * The controls components share: React Aria Components (ADR 0013) styled with --tui-* tokens. Seen in Foundations/Controls.
 * A root has the class `tui-controls`, which sets their height and text, and holds its content in `PopoverHost`.
 * `Button`, `Segmented`, `Icon` and the dates have their own files. A chip is a class alone: `tui-chip`.
 */
import { createContext, useContext, useEffect, useId, useRef, useState, type ComponentProps, type ContextType, type ReactNode, type RefObject } from 'react';
import {
  Button,
  ComboBox,
  ComboBoxStateContext,
  Dialog,
  DialogTrigger,
  Group,
  Header,
  I18nProvider,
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
import { DEFAULT_LOCALE } from '@travel-ui/core';

import { Icon } from './Icon';
import { searchable } from './searchable';
import './controls.css';

type ComboBoxState = NonNullable<ContextType<typeof ComboBoxStateContext>>;

/** Spread on a control that points at a text, or at nothing. */
export const describedBy = (id: string | false | undefined) => (id ? { 'aria-describedby': id } : {});

/** What a field says besides its value. */
export interface FieldText {
  label: string;
  /** Shows a star. */
  required?: boolean | undefined;
  /** The word beside the label of a field that can stay empty. */
  optional?: string | undefined;
  hint?: ReactNode;
  /** A problem that does not stop the form. */
  warning?: string | undefined;
  error?: string | undefined;
  /** The id of a hint this field shares with another. */
  about?: string | undefined;
}

const LabelText = ({ label, required, optional }: Pick<FieldText, 'label' | 'required' | 'optional'>) => (
  <>
    {label}
    {required ? <span className="tui-required" /> : optional ? <> <span className="tui-hint">{optional}</span></> : null}
  </>
);

/**
 * A React Aria field's label. A longer spoken name replaces the visible one: React Aria's `Label` would win over
 * `aria-label`, so the words are then plain text.
 */
function FieldLabel({ name, ...text }: Pick<FieldText, 'label' | 'required' | 'optional'> & { name: string | undefined }) {
  return name && name !== text.label ? (
    <span className="tui-label" aria-hidden="true">
      <LabelText {...text} />
    </span>
  ) : (
    <Label className="tui-label">
      <LabelText {...text} />
    </Label>
  );
}
const spoken = (label: string, name: string | undefined) => (name && name !== label ? { 'aria-label': name } : {});

/** An error beside its field. The field points at it with `aria-describedby`. */
export function FieldError({ id, tone, children }: { id?: string | undefined; tone?: 'warning' | undefined; children?: string | undefined }) {
  return children ? (
    <span id={id} className="tui-error" data-tone={tone}>
      <Icon name="warning" />
      <span>{children}</span>
    </span>
  ) : null;
}

/** The words under a field: its error, else its warning, else its hint. The field spreads `described`. */
function useNote({ error, warning, hint, about }: Pick<FieldText, 'error' | 'warning' | 'hint' | 'about'>) {
  const id = useId();
  const problem = error || warning;
  return {
    described: describedBy([(problem || hint) && id, about].filter(Boolean).join(' ')),
    note: problem ? (
      <FieldError id={id} tone={error ? undefined : 'warning'}>
        {problem}
      </FieldError>
    ) : hint ? (
      <div id={id} className="tui-hint">
        {hint}
      </div>
    ) : null,
  };
}

/** The label and the note around a control that is not React Aria's. The control spreads what `children` gets. */
export function Field({ id, children, ...text }: FieldText & { id: string; children: (control: Pick<ComponentProps<'input'>, 'id' | 'aria-invalid' | 'aria-required' | 'aria-describedby'>) => ReactNode }) {
  const { described, note } = useNote(text);
  return (
    <div className="tui-field">
      <label className="tui-label" htmlFor={id}>
        <LabelText {...text} />
      </label>
      {children({ id, ...(text.error && { 'aria-invalid': true }), ...(text.required && { 'aria-required': true }), ...described })}
      {note}
    </div>
  );
}

/** A box to type in. */
export function TextBox({ id, label, required, optional, hint, warning, error, about, ...native }: FieldText & { id: string } & Omit<ComponentProps<'input'>, 'id' | 'className' | 'required'>) {
  return (
    <Field {...{ id, label, required, optional, hint, warning, error, about }}>
      {(control) => <input className="tui-input" type="text" autoComplete="off" spellCheck={false} {...native} {...control} />}
    </Field>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="tui-check">
      <input type="checkbox" checked={checked} onChange={({ target }) => onChange(target.checked)} />
      <span>{label}</span>
    </label>
  );
}

/** Null: the page body. */
const PortalTarget = createContext<HTMLElement | null>(null);

/** Calendars stay Gregorian, as tickets and the ISO dates are. */
function gregorian(locale: string) {
  try {
    return new Intl.Locale(locale, { calendar: 'gregory' }).toString();
  } catch {
    return DEFAULT_LOCALE;
  }
}

/** Popovers render inside the component that opens them, so they keep the app's theme, font and direction. */
export function PopoverHost({ locale, children }: { locale: string; children: ReactNode }) {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  return (
    <I18nProvider locale={gregorian(locale)}>
      <PortalTarget.Provider value={target}>
        {children}
        <div ref={setTarget} className="tui-portal" />
      </PortalTarget.Provider>
    </I18nProvider>
  );
}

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
  id,
  name,
  value,
  placeholder,
  options,
  disabled,
  onChange,
  ...text
}: FieldText & {
  /** On the button, for a link that leads to it. */
  id?: string | undefined;
  /** The spoken name, when the visible label is not enough. */
  name?: string | undefined;
  value: T | undefined;
  placeholder?: string | undefined;
  options: readonly (readonly [T, string])[];
  /** Options that show but cannot be chosen. */
  disabled?: readonly T[] | undefined;
  onChange: (value: T) => void;
}) {
  const { described, note } = useNote(text);
  return (
    <Select
      {...(id && { id })}
      className="tui-field"
      selectedKey={value ?? null}
      placeholder={placeholder ?? ''}
      isInvalid={Boolean(text.error)}
      {...(disabled && { disabledKeys: disabled })}
      {...spoken(text.label, name)}
      {...described}
      onSelectionChange={(key) => key !== null && onChange(key as T)}
    >
      <FieldLabel {...text} name={name} />
      <Button className="tui-input tui-select">
        <SelectValue className="tui-value" />
        <Icon name="down" />
      </Button>
      <Overlay className="tui-menu">
        <ListBox className="tui-list">
          {options.map(([key, content]) => (
            <ListBoxItem key={key} id={key} textValue={content} className="tui-item">
              {content}
            </ListBoxItem>
          ))}
        </ListBox>
      </Overlay>
      {note}
    </Select>
  );
}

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
function ComboInput({ shown, keep = '', typed, placeholder, invalid, described, startOpen, onType, onLeave }: { shown: string; keep?: string | undefined; typed: boolean; placeholder?: string | undefined; invalid: boolean; described: object; startOpen: boolean; onType: (text: string | null) => void; onLeave: () => void }) {
  const state = useContext(ComboBoxStateContext);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // React Aria renders its children a second time to collect the options: that copy has no box.
    if (!startOpen || !input.current) return;
    input.current.focus();
    state?.open(null, 'manual');
  }, []);
  return (
    <span className="tui-wrap">
      <Input
        ref={input}
        className="tui-input"
        placeholder={placeholder ?? ''}
        aria-invalid={invalid || undefined}
        {...described}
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
  id,
  name,
  hideLabel,
  value,
  options,
  onPick,
  onQuery,
  onLeave,
  noMatch,
  placeholder,
  commitOnLeave,
  startOpen = false,
  ...text
}: FieldText & {
  /** On the box, for a link that leads to it. */
  id?: string | undefined;
  name?: string | undefined;
  /** The label is only spoken. */
  hideLabel?: boolean;
  /** The chosen key, or '' for a box that only adds. */
  value: string;
  /** The options for the typed text. An empty text lists everything. */
  options: (query: string) => readonly ComboOption[];
  onPick: (key: string) => void;
  onQuery?: ((text: string) => void) | undefined;
  onLeave?: (() => void) | undefined;
  noMatch: string;
  placeholder?: string | undefined;
  /** Leaving the field takes a full or only match, and an emptied box clears the value. */
  commitOnLeave?: boolean;
  /** Takes the focus and shows its list as soon as it appears. */
  startOpen?: boolean;
}) {
  const { label, required, error } = text;
  const { described, note } = useNote(text);
  const state = useRef<ComboBoxState>(null);
  /** Null until the person types: the box then shows the chosen value, and the list shows everything. */
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const picked = value ? options('').find((o) => o.key === value) : undefined;
  // Closed, only the chosen option exists: a form can hold many lists of every country.
  const found = open || query !== null ? options(query ?? '') : picked ? [picked] : [];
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
    onLeave?.();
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
      {/* No React Aria slots: a second line there is a description, which many screen readers skip in a list. */}
      <span>{option.label}</span>
      {option.detail ? (
        <span className="tui-hint" data-tone={option.tone}>
          {option.detail}
        </span>
      ) : null}
    </ListBoxItem>
  );

  return (
    <ComboBox
      {...(id && { id })}
      className="tui-field"
      {...(hideLabel ? { 'aria-label': name ?? label } : spoken(label, name))}
      isRequired={required ?? false}
      validationBehavior="aria"
      onOpenChange={setOpen}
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
      {hideLabel ? null : <FieldLabel {...text} name={name} />}
      <ComboInput shown={shown} keep={query === null ? picked?.keep : undefined} typed={query !== null} placeholder={placeholder} invalid={Boolean(error)} described={described} startOpen={startOpen} onType={type} onLeave={leave} />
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
      {note}
    </ComboBox>
  );
}
