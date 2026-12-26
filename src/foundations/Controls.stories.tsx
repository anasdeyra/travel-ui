import { useState, type ReactNode } from 'react';
import type { IsoDate } from '@travel-ui/core';

import preview from '../../.storybook/preview';
import { Button, BUTTONS, type ButtonVariant } from '../shared/Button';
import { Check, ComboSelect, FieldError, PopoverButton, PopoverHost, SelectBox, Stepper, TextBox, type ComboOption } from '../shared/controls';
import { DateBox, TimeBox } from '../shared/dates';
import { Icon, ICONS, type IconName } from '../shared/Icon';
import { searchable } from '../shared/searchable';
import { Segmented } from '../shared/Segmented';
import { SpecGroup } from '../shared/Specs';
import './foundations.css';

const meta = preview.meta({
  title: 'Foundations/Controls',
  parameters: { frame: { width: '52rem', card: true } },
  decorators: [
    // What a component's root does: the class, the audience and the host its popovers render in.
    (Story, { globals }) => (
      <div className="tui-controls" data-audience={globals['audience']}>
        <PopoverHost locale="en">
          <Story />
        </PopoverHost>
      </div>
    ),
  ],
});

/** Holds one control's value, as a component's state would. */
function Held<T>({ start, children }: { start: T; children: (value: T, set: (value: T) => void) => ReactNode }) {
  const [value, set] = useState(start);
  return children(value, set);
}
/** One field per column. */
const Columns = ({ width = '15rem', children }: { width?: string; children: ReactNode }) => (
  <div className="tui-demo-list" style={{ '--demo-column': width } as object}>
    {children}
  </div>
);

const VARIANTS: Record<ButtonVariant, [use: string, text: string, icon: IconName]> = {
  primary: ['The one main action, last', 'Search flights', 'search'],
  subtle: ['The way on inside a component', 'Next: Adult 2', 'next'],
  outline: ['An action beside those', 'Done', 'check'],
  link: ['A small action in a sentence', 'Add a flight', 'plus'],
  icon: ['No room for a word', 'Swap', 'change'],
};
const buttons = (
  <ul className="tui-demo-list" data-rows>
    {(Object.keys(BUTTONS) as ButtonVariant[]).map((variant) => {
      const [use, text, icon] = VARIANTS[variant];
      return (
        <li key={variant}>
          <span className="tui-demo-name">
            {variant}
            <small>{use}</small>
          </span>
          <span className="tui-demo-row">
            {variant === 'icon' ? (
              <>
                <Button variant={variant} aria-label={text}>
                  <Icon name={icon} />
                </Button>
                <Button variant={variant} aria-label={`${text}, disabled`} disabled>
                  <Icon name={icon} />
                </Button>
              </>
            ) : (
              <>
                <Button variant={variant}>{text}</Button>
                {variant === 'link' ? null : (
                  <Button variant={variant}>
                    <Icon name={icon} />
                    With an icon
                  </Button>
                )}
                {variant === 'link' ? null : (
                  <Button variant={variant} disabled>
                    Disabled
                  </Button>
                )}
              </>
            )}
          </span>
        </li>
      );
    })}
  </ul>
);

const chips = (
  <div className="tui-demo-row">
    <button type="button" className="tui-chip" aria-expanded={false}>
      <Icon name="meal" />
      Closed
      <Icon name="down" />
    </button>
    <button type="button" className="tui-chip" data-filled aria-expanded={false}>
      <Icon name="meal" />
      Holds a value
      <Icon name="down" />
    </button>
    <button type="button" className="tui-chip" aria-expanded>
      <Icon name="meal" />
      Open
      <Icon name="down" />
    </button>
    <button type="button" className="tui-chip" data-invalid aria-expanded={false}>
      <Icon name="meal" />
      Has an error
      <Icon name="down" />
    </button>
    <button type="button" className="tui-chip" aria-pressed>
      Picked
    </button>
  </div>
);

const fields = (
  <Columns>
    <TextBox id="empty" label="Empty" placeholder="Name or email" />
    <TextBox id="filled" label="Filled" defaultValue="Alex Example" />
    <TextBox id="required" label="Required" required />
    <TextBox id="optional" label="Optional" optional="(optional)" />
    <TextBox id="hint" label="With a hint" hint="As printed in the passport." />
    <TextBox id="warning" label="With a warning" defaultValue="06/01/2027" warning="Expires before the trip ends." />
    <TextBox id="error" label="With an error" defaultValue="alex@" error="Enter a full email address." />
    <div className="tui-demo-row">
      <FieldError>An error away from a field</FieldError>
    </div>
  </Columns>
);

const cabins = [
  ['any', 'Any cabin'],
  ['economy', 'Economy'],
  ['premium', 'Premium economy'],
  ['business', 'Business'],
  ['first', 'First'],
  ['suite', 'Suite'],
] as const;
const places: readonly ComboOption[] = [
  { key: 'par', label: 'Paris (PAR)', detail: 'All airports, France', group: 'Cities' },
  { key: 'nyc', label: 'New York (NYC)', detail: 'All airports, United States', group: 'Cities' },
  { key: 'dfw', label: 'Dallas/Fort Worth International Airport (DFW)', keep: '(DFW)', detail: 'Dallas, United States', group: 'Airports' },
  { key: 'tun', label: 'Tunis-Carthage (TUN)', detail: 'No flights on Sunday', tone: 'warning', group: 'Airports' },
];
const Places = ({ label, start = '', ...props }: { label: string; start?: string; error?: string; startOpen?: boolean }) => (
  <Held start={start}>
    {(value, set) => (
      <ComboSelect
        label={label}
        value={value}
        onPick={set}
        options={(query) => places.filter((place) => searchable(place.label).includes(searchable(query)))}
        noMatch="No match"
        placeholder="City or airport"
        {...props}
      />
    )}
  </Held>
);

const menus = (
  <Columns>
    <Held start={undefined as (typeof cabins)[number][0] | undefined}>{(value, set) => <SelectBox label="Menu, empty" placeholder="Choose" options={cabins} value={value} onChange={set} />}</Held>
    <Held start={'economy' as (typeof cabins)[number][0]}>{(value, set) => <SelectBox label="Menu, one choice off" options={cabins} disabled={['suite']} value={value} onChange={set} />}</Held>
    <Held start={undefined as (typeof cabins)[number][0] | undefined}>{(value, set) => <SelectBox label="Menu, error" required placeholder="Choose" options={cabins} value={value} onChange={set} error="Choose a cabin." />}</Held>
    <Places label="Search, empty" />
    <Places label="Search, long name" start="dfw" />
    <Places label="Search, error" error="Choose where you leave from." />
  </Columns>
);

const Travelers = ({ start = false }: { start?: boolean }) => (
  <Held start={start}>
    {(open, setOpen) => (
      <Held start={{ adults: 1, children: 0 }}>
        {(count, set) => (
          <PopoverButton
            label="Travelers"
            className="tui-chip"
            isOpen={open}
            onOpenChange={setOpen}
            filled
            face={
              <>
                <Icon name="adult" />
                {count.adults + count.children} {count.adults + count.children === 1 ? 'traveler' : 'travelers'}
                <Icon name="down" />
              </>
            }
          >
            <Stepper label="Adults" min={1} max={9} value={count.adults} onChange={(adults) => set({ ...count, adults })} />
            <Stepper label="Children" hint="2 to 11 years" min={0} max={8} value={count.children} onChange={(children) => set({ ...count, children })} />
            <Button variant="outline" style={{ justifySelf: 'end' }} onClick={() => setOpen(false)}>
              Done
            </Button>
          </PopoverButton>
        )}
      </Held>
    )}
  </Held>
);

const segments = (
  <Columns width="19rem">
    <Held start="round">
      {(value, set) => (
        <Segmented
          label="Trip type"
          options={[
            ['round', 'Round trip'],
            ['oneway', 'One way'],
            ['multi', 'Multi-city'],
          ]}
          value={value}
          onChange={set}
        />
      )}
    </Held>
    <Held start="">
      {(value, set) => (
        <Segmented
          label="Nothing picked yet"
          options={[
            ['morning', 'Morning'],
            ['evening', 'Evening'],
          ]}
          value={value}
          onChange={set}
        />
      )}
    </Held>
    <Held start="any">
      {(value, set) => (
        <Segmented
          label="Where a row does not fit"
          options={[
            ['any', 'Any number of stops'],
            ['one', 'One stop at most'],
            ['none', 'Nonstop only'],
          ]}
          value={value}
          onChange={set}
        />
      )}
    </Held>
  </Columns>
);

const counts = (
  <Columns>
    <div>
      <Held start={1}>{(value, set) => <Stepper label="Bags" hint="At its lowest" min={1} max={9} value={value} onChange={set} />}</Held>
      <Held start={2}>{(value, set) => <Stepper label="Infants" min={0} max={9} value={value} onChange={set} error="One infant per adult." />}</Held>
    </div>
    <div>
      <Held start={false}>{(value, set) => <Check label="Refundable" checked={value} onChange={set} />}</Held>
      <Held start={true as boolean}>{(value, set) => <Check label="Checked bag included" checked={value} onChange={set} />}</Held>
    </div>
  </Columns>
);

const TODAY = '2026-12-25';
const dates = (
  <Columns>
    <Held start={'' as IsoDate | ''}>{(value, onChange) => <DateBox label="One date" openLabel="Open the calendar" today={TODAY} min={TODAY} parts={[{ label: 'Departure', value, onChange }]} />}</Held>
    <Held start={['2027-01-12', '2027-01-19'] as [IsoDate | '', IsoDate | '']}>
      {([from, to], set) => (
        <DateBox
          label="A range"
          openLabel="Open the calendar for a range"
          today={TODAY}
          min={TODAY}
          onRange={(start, end) => set([start, end])}
          parts={[
            { label: 'Departure', value: from, onChange: (value) => set([value, to]) },
            { label: 'Return', value: to, onChange: (value) => set([from, value]) },
          ]}
        />
      )}
    </Held>
    <Held start={'2026-12-01' as IsoDate | ''}>
      {(value, onChange) => <DateBox label="Date, error" openLabel="Open the calendar to fix the date" today={TODAY} error="Choose a date from today." parts={[{ label: 'Departure', value, invalid: true, onChange }]} />}
    </Held>
    <Held start="09:30">{(value, set) => <TimeBox label="Time" name="Time" value={value} onChange={set} />}</Held>
  </Columns>
);

const tips = (
  <div className="tui-demo-row">
    <SpecGroup title="Included" specs={[{ key: 'carryOn', icon: 'carryOn', label: '1 carry-on bag, included', state: 'included' }]} />
    <SpecGroup title="At a price" specs={[{ key: 'change', icon: 'change', label: 'Changes cost $75', state: 'paid', text: '$75' }]} />
    <SpecGroup title="Not included" specs={[{ key: 'refund', icon: 'refund', label: 'No refund', state: 'none' }]} />
    <SpecGroup title="More than one" specs={[{ key: 'checked', icon: 'checked', label: '3 checked bags', count: 3 }]} />
    <SpecGroup title="Differs by flight" variesTag="Varies" specs={[{ key: 'wifi', icon: 'wifi', label: 'Wi-Fi', varies: true }]} />
  </div>
);

/** `Button` and its five variants, the loudest first. A component has one `primary`. */
export const Buttons = meta.story({ render: () => buttons });

/** A chip opens a topic or picks one of a few. A dark border: it holds something. A filled ground: it is open. */
export const Chips = meta.story({ render: () => chips });

/** `TextBox`. The label, then the box, then its error, warning or hint. */
export const Fields = meta.story({ render: () => fields });

/** `SelectBox` for six choices or more, `ComboSelect` when typing finds one faster. */
export const Menus = meta.story({ render: () => menus });

/** `ComboSelect` open: groups, a second line, and a warning on one option. */
export const MenuOpen = meta.story({
  render: () => (
    <div style={{ maxInlineSize: '20rem', minBlockSize: '22rem' }}>
      <Places label="From" startOpen />
    </div>
  ),
});

/** `PopoverButton`: a topic that opens over the page. */
export const PopoverOpen = meta.story({
  render: () => (
    <div style={{ minBlockSize: '18rem' }}>
      <Travelers start />
    </div>
  ),
});

/** `Segmented`: two to five choices, all in view. The row turns into a column as soon as one label would wrap. */
export const Segments = meta.story({ render: () => segments });

/** `Stepper` and `Check`. */
export const CountsAndChecks = meta.story({ render: () => counts });

/** `DateBox` and `TimeBox`: typed part by part, or picked in the calendar. */
export const Dates = meta.story({ render: () => dates });

/** `SpecGroup`: an icon that says the rest on hover, focus or tap. */
export const Tips = meta.story({ render: () => tips });

/** Every icon in `Icon.tsx`, on a 16 by 16 grid. */
export const Icons = meta.story({
  render: () => (
    <ul className="tui-demo-list" style={{ '--demo-column': '6rem' } as object}>
      {(Object.keys(ICONS) as IconName[]).map((name) => (
        <li key={name} style={{ justifyItems: 'center' }}>
          <Icon name={name} />
          <span className="tui-demo-name">
            <small>{name}</small>
          </span>
        </li>
      ))}
    </ul>
  ),
});

/** Everything at 36 px instead of 44 px. */
export const Agent = meta.story({
  globals: { audience: 'agent' },
  render: () => (
    <div className="tui-demo">
      {buttons}
      {chips}
      {fields}
      {menus}
      {segments}
      {counts}
      {dates}
    </div>
  ),
});
