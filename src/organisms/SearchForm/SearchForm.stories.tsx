import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { SearchForm } from './SearchForm';
import { searchFormLocales } from './SearchForm.messages';
import { counts, dates, results, searches } from './fixtures';

const meta = preview.meta({
  title: 'Organisms/SearchForm',
  tags: ['status:in-progress'],
  component: SearchForm,
  args: { locale: 'en', min: dates.today, suggestions: results, onSearch: fn(), onQueryChange: fn() },
  // The JSON tree of an array control renders list items with no list parent (axe listitem): the data is on the page as a fixture.
  argTypes: { suggestions: { control: false }, defaultTravelers: { control: false } },
  parameters: { messages: searchFormLocales },
});

/** Trusted key presses (see LegSummary.stories). Absent outside the test run, where the caller skips the check. */
async function browser() {
  if (import.meta.env.MODE !== 'test') return undefined;
  return (await import('vitest/browser')).userEvent;
}

const inputs = (root: HTMLElement, label: string) => within(root).getAllByLabelText(label) as HTMLInputElement[];
const summaryOf = (root: HTMLElement, text: string, n = 0) =>
  within(root).getAllByText(text)[n]!.closest('summary') as HTMLElement;
const day = (root: HTMLElement, date: string, n = 0) => root.querySelectorAll<HTMLElement>(`button[data-date="${date}"]`)[n]!;
const submit = (root: HTMLElement) => userEvent.click(within(root).getByRole('button', { name: 'Search' }));

async function place(root: HTMLElement, label: string, n: number, text: string, name: RegExp) {
  await userEvent.type(inputs(root, label)[n]!, text);
  await userEvent.click(await within(root).findByRole('option', { name }));
}
const CDG = /Charles de Gaulle/;
const JFK = /Kennedy/;
const BOS = /Boston/;

/** Opens the leg's dates disclosure and picks one date (a range for a round trip: `to`). */
async function pickDates(root: HTMLElement, leg: number, from: string, to?: string) {
  const summary = summaryOf(root, 'Dates', leg);
  if (!(summary.parentElement as HTMLDetailsElement).open) await userEvent.click(summary);
  const scope = summary.parentElement as HTMLElement;
  await userEvent.click(day(scope, from));
  if (to) await userEvent.click(day(scope, to));
}

async function fillRoundTrip(root: HTMLElement) {
  await place(root, 'From', 0, 'par', CDG);
  await place(root, 'To', 0, 'new', JFK);
  await pickDates(root, 0, '2027-01-14', '2027-01-21');
}

const dir = (root: HTMLElement) => getComputedStyle(root.querySelector('.tui-search-form')!).direction;

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form')!;
    await expect(form).toHaveAttribute('novalidate');
    await expect(within(canvasElement).getByRole('radio', { name: 'Round trip' })).toBeChecked();
    await expect(within(canvasElement).getByRole('group', { name: 'Trip type' })).toBeInTheDocument();
    await expect(inputs(canvasElement, 'From')[0]).toHaveValue('');
    await expect(inputs(canvasElement, 'To')[0]).toHaveValue('');
    await expect(within(canvasElement).getByText('1 traveler')).toBeInTheDocument();
    await expect(within(canvasElement).getByRole('button', { name: 'Swap origin and destination' })).toBeInTheDocument();
    await expect(canvasElement.querySelectorAll('details[open]')).toHaveLength(0);
    for (const b of canvasElement.querySelectorAll('button, summary')) await expect(b.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
  },
});

export const RoundTripSubmit = meta.story({
  play: async ({ canvasElement, args }) => {
    await fillRoundTrip(canvasElement);
    await expect(summaryOf(canvasElement, 'Dates')).toHaveTextContent('2027');
    await submit(canvasElement);
    await expect(args.onSearch).toHaveBeenCalledTimes(1);
    await expect(args.onSearch).toHaveBeenCalledWith(searches.roundTrip);
    await expect(args.onQueryChange).toHaveBeenCalledWith({ leg: 0, end: 'origin' }, expect.any(String));
    await expect(canvasElement.querySelectorAll('[aria-invalid="true"]')).toHaveLength(0);
  },
});

export const OneWay = meta.story({
  args: { defaultTripType: 'oneWay' },
  play: async ({ canvasElement, args }) => {
    await expect(within(canvasElement).getByRole('radio', { name: 'One way' })).toBeChecked();
    await place(canvasElement, 'From', 0, 'par', CDG);
    await place(canvasElement, 'To', 0, 'new', JFK);
    await pickDates(canvasElement, 0, '2027-01-14');
    await submit(canvasElement);
    await expect(args.onSearch).toHaveBeenCalledWith(searches.oneWay);
    // Switching type keeps places and the first date; a round trip then asks for the return date.
    await userEvent.click(within(canvasElement).getByRole('radio', { name: 'Round trip' }));
    await expect(inputs(canvasElement, 'From')[0]).toHaveValue('Paris Charles de Gaulle (CDG)');
    await expect(summaryOf(canvasElement, 'Dates')).toHaveTextContent('2027');
    await submit(canvasElement);
    await expect(canvasElement.querySelector('.tui-date-range-picker__error')).toHaveTextContent('Choose a return date');
    await expect(args.onSearch).toHaveBeenCalledTimes(1);
  },
});

export const MultiCity = meta.story({
  args: { defaultTripType: 'multiCity' },
  play: async ({ canvasElement, args }) => {
    await expect(canvasElement.querySelectorAll('.tui-search-form__leg')).toHaveLength(2);
    await expect(within(canvasElement).queryByRole('button', { name: /Remove flight/ })).toBeNull();
    await place(canvasElement, 'From', 0, 'par', CDG);
    await place(canvasElement, 'To', 0, 'new', JFK);
    await pickDates(canvasElement, 0, '2027-01-14');
    // The next leg cannot start before the previous one.
    await userEvent.click(summaryOf(canvasElement, 'Dates', 1));
    const second = summaryOf(canvasElement, 'Dates', 1).parentElement!;
    await expect(day(second, '2027-01-13')).toHaveAttribute('aria-disabled', 'true');
    await expect(day(second, '2027-01-14')).not.toHaveAttribute('aria-disabled');
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Add flight' }));
    await expect(canvasElement.querySelectorAll('.tui-search-form__leg')).toHaveLength(3);
    await expect(inputs(canvasElement, 'From')[2]).toHaveValue('');
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Remove flight 3' }));
    await expect(canvasElement.querySelectorAll('.tui-search-form__leg')).toHaveLength(2);
    await expect(document.activeElement).toBe(within(canvasElement).getByRole('button', { name: 'Add flight' }));
    // Three flights, each starting where the last one ended.
    await place(canvasElement, 'From', 1, 'new', JFK);
    await place(canvasElement, 'To', 1, 'bos', BOS);
    await pickDates(canvasElement, 1, '2027-01-16');
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Add flight' }));
    await expect(inputs(canvasElement, 'From')[2]).toHaveValue('Boston Logan International (BOS)');
    await place(canvasElement, 'To', 2, 'par', CDG);
    await pickDates(canvasElement, 2, '2027-01-28');
    await submit(canvasElement);
    await expect(args.onSearch).toHaveBeenCalledWith(searches.multiCity3);
  },
});

export const RemoveMiddleLeg = meta.story({
  args: { defaultTripType: 'multiCity' },
  play: async ({ canvasElement }) => {
    const add = () => userEvent.click(within(canvasElement).getByRole('button', { name: 'Add flight' }));
    await add();
    await add();
    await place(canvasElement, 'To', 0, 'par', CDG);
    await place(canvasElement, 'To', 1, 'new', JFK);
    await place(canvasElement, 'To', 2, 'bos', BOS);
    await place(canvasElement, 'To', 3, 'par', CDG);
    await expect(canvasElement.querySelectorAll('.tui-search-form__leg')).toHaveLength(4);
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Remove flight 3' }));
    await expect(canvasElement.querySelectorAll('.tui-search-form__leg')).toHaveLength(3);
    // The other flights keep their text, and the removed one is gone.
    const to = inputs(canvasElement, 'To');
    await expect(to[0]!.value).toMatch(/Charles de Gaulle/);
    await expect(to[1]!.value).toMatch(/Kennedy/);
    await expect(to[2]!.value).toMatch(/Charles de Gaulle/);
    await expect(within(canvasElement).queryByDisplayValue(/Boston/)).toBeNull();
  },
});

export const OpenJaw = meta.story({
  args: { defaultTripType: 'multiCity' },
  play: async ({ canvasElement, args }) => {
    await place(canvasElement, 'From', 0, 'par', CDG);
    await place(canvasElement, 'To', 0, 'new', JFK);
    await pickDates(canvasElement, 0, '2027-01-14');
    await place(canvasElement, 'From', 1, 'bos', BOS);
    await place(canvasElement, 'To', 1, 'par', CDG);
    await pickDates(canvasElement, 1, '2027-01-28');
    await submit(canvasElement);
    await expect(args.onSearch).toHaveBeenCalledWith(searches.openJaw);
  },
});

export const Swap = meta.story({
  play: async ({ canvasElement }) => {
    await place(canvasElement, 'From', 0, 'par', CDG);
    await place(canvasElement, 'To', 0, 'new', JFK);
    const swap = within(canvasElement).getByRole('button', { name: 'Swap origin and destination' });
    await userEvent.click(swap);
    await expect(inputs(canvasElement, 'From')[0]).toHaveValue('John F. Kennedy International (JFK)');
    await expect(inputs(canvasElement, 'To')[0]).toHaveValue('Paris Charles de Gaulle (CDG)');
    await expect(document.activeElement).toBe(swap);
  },
});

export const Validation = meta.story({
  play: async ({ canvasElement, args }) => {
    await submit(canvasElement);
    await expect(args.onSearch).not.toHaveBeenCalled();
    const c = within(canvasElement);
    await expect(c.getByText('Choose where you fly from')).toBeInTheDocument();
    await expect(c.getByText('Choose where you fly to')).toBeInTheDocument();
    await expect(c.getByText('Choose a date')).toBeInTheDocument();
    // The disclosure holding an error opens, and the first invalid control in DOM order takes focus.
    await expect(summaryOf(canvasElement, 'Dates').parentElement).toHaveAttribute('open');
    await expect(document.activeElement).toBe(inputs(canvasElement, 'From')[0]);
    await expect(inputs(canvasElement, 'From')[0]).toHaveAttribute('aria-invalid', 'true');
  },
});

export const SameAirport = meta.story({
  play: async ({ canvasElement, args }) => {
    await place(canvasElement, 'From', 0, 'par', CDG);
    await place(canvasElement, 'To', 0, 'par', CDG);
    await submit(canvasElement);
    await expect(args.onSearch).not.toHaveBeenCalled();
    await expect(within(canvasElement).getByText('Choose a destination other than the origin')).toBeInTheDocument();
    await expect(document.activeElement).toBe(inputs(canvasElement, 'To')[0]);
  },
});

export const MissingChildAge = meta.story({
  args: { defaultTravelers: counts.family },
  play: async ({ canvasElement, args }) => {
    await fillRoundTrip(canvasElement);
    await submit(canvasElement);
    await expect(args.onSearch).not.toHaveBeenCalled();
    await expect(within(canvasElement).getByText('Choose the age of each child')).toBeInTheDocument();
    await expect(within(canvasElement).getByText('5 travelers').closest('details')).toHaveAttribute('open');
    await expect(document.activeElement).toBe(canvasElement.querySelector('select[aria-invalid="true"]'));
  },
});

export const SuggestionsLoading = meta.story({
  args: { suggestions: [], suggestionsLoading: true },
  play: async ({ canvasElement }) => {
    await userEvent.type(inputs(canvasElement, 'From')[0]!, 'par');
    await waitFor(() => expect(within(canvasElement).getAllByText('Loading…').length).toBeGreaterThan(0));
    // Only the field being typed in shows the loading state.
    await expect(inputs(canvasElement, 'To')[0]!.closest('.tui-autosuggest')!.querySelector('[role=status]')).toHaveTextContent('');
  },
});

export const KeyboardModel = meta.story({
  play: async ({ canvasElement, args }) => {
    const keys = await browser();
    const c = within(canvasElement);
    const [from] = inputs(canvasElement, 'From');
    const [to] = inputs(canvasElement, 'To');
    if (keys) {
    // Tab order: trip radios (checked one) -> origin -> swap -> destination -> dates -> travelers -> search.
    c.getByRole('radio', { name: 'Round trip' }).focus();
    const order = [from, c.getByRole('button', { name: 'Swap origin and destination' }), to, summaryOf(canvasElement, 'Dates'), summaryOf(canvasElement, '1 traveler'), c.getByRole('button', { name: 'Search' })];
    for (const el of order) {
      await keys.keyboard('{Tab}');
      await expect(document.activeElement).toBe(el);
    }
    }
    // Enter on an active option selects it and does not submit.
    await userEvent.type(from!, 'par');
    await c.findByRole('option', { name: CDG });
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(from).toHaveValue('Paris Charles de Gaulle (CDG)');
    await expect(args.onSearch).not.toHaveBeenCalled();
    await expect(c.queryByText('Choose where you fly to')).toBeNull();
    // Enter elsewhere submits: the empty destination is reported.
    await userEvent.click(to!);
    await userEvent.keyboard('{Enter}');
    await expect(c.getByText('Choose where you fly to')).toBeInTheDocument();
    if (!keys) return;
    // Enter and Space toggle a disclosure.
    const travelers = summaryOf(canvasElement, '1 traveler');
    travelers.focus();
    await keys.keyboard('{Enter}');
    await expect(travelers.parentElement).toHaveAttribute('open');
    await keys.keyboard(' ');
    await expect(travelers.parentElement).not.toHaveAttribute('open');
  },
});

export const MaxLegs = meta.story({
  args: { defaultTripType: 'multiCity', maxLegs: 2 },
  play: async ({ canvasElement }) => {
    const add = within(canvasElement).getByRole('button', { name: 'Add flight' });
    await expect(add).toHaveAttribute('aria-disabled', 'true');
    await expect(add).not.toBeDisabled();
    await userEvent.click(add);
    await expect(canvasElement.querySelectorAll('.tui-search-form__leg')).toHaveLength(2);
  },
});

export const RTL = meta.story({
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    await expect(dir(canvasElement)).toBe('rtl');
    await expect(within(canvasElement).getByRole('radio', { name: searchFormLocales.ar.roundTrip })).toBeChecked();
    // The swap arrows mirror in right-to-left.
    await expect(getComputedStyle(canvasElement.querySelector('.tui-search-form__swap-icon')!).scale).toBe('-1 1');
  },
});

export const LongTranslatedStrings = meta.story({
  args: { defaultTripType: 'multiCity', defaultTravelers: counts.allAges },
  globals: { locale: 'de' },
  decorators: [(Story) => (
    <div style={{ inlineSize: 375, maxInlineSize: '100%', boxSizing: 'border-box' }}>
      <Story />
    </div>
  )],
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('radio', { name: 'Mehrere Ziele' })).toBeChecked();
    await userEvent.click(summaryOf(canvasElement, 'Reisedaten'));
    const root = canvasElement.querySelector<HTMLElement>('.tui-search-form')!;
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
  },
});

export const Dark = meta.story({
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    await fillRoundTrip(canvasElement);
    await expect(summaryOf(canvasElement, 'Dates')).toHaveTextContent('2027');
  },
});
