import { expect, fn, userEvent, within, waitFor } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { airlines, maxSearch, newYork, openJaw, paris, places, savedTravelers, suggestions, today, toNewYork } from './fixtures';
import { FlightSearchBar, type SearchFeature } from './FlightSearchBar';
import { referenceMessages } from './messages';

const features: SearchFeature[] = ['cabin', 'bags', 'stops', 'times', 'airlines', 'fareType', 'fareConditions', 'codes'];

const meta = preview.meta({
  title: 'Search/FlightSearchBar',
  component: FlightSearchBar,
  tags: ['status:accepted'],
  args: { locale: 'en', places, today, onSearch: fn() },
  // Real use: the top of a search page.
  parameters: { audience: true, frame: { width: '56rem', card: true }, messages: referenceMessages },
});

const hidden = { tags: ['!dev', '!autodocs'] };
const full = { features, airlines, savedTravelers, suggestions, defaultOrigin: paris };

const press = (canvasElement: HTMLElement, name: RegExp) => userEvent.click(within(canvasElement).getByRole('button', { name }));
const expectNoOverflow = async (element: HTMLElement) => {
  await expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth);
};
/** Types a date part by part, in the order the `en` locale shows them. */
const typeDate = async (canvasElement: HTMLElement, name: string, date: string) => {
  const [year, month, day] = date.split('-');
  const field = within(canvasElement).getByRole('group', { name });
  await userEvent.click(within(field).getAllByRole('spinbutton')[0]!);
  await userEvent.keyboard(`${month}${day}${year}`);
};
const pickOption = async (canvasElement: HTMLElement, select: RegExp, option: string) => {
  await press(canvasElement, select);
  await userEvent.click(within(canvasElement).getByRole('option', { name: option }));
};
const search = /^Search flights$/;
const choosePlace = async (canvasElement: HTMLElement, box: RegExp, text: string) => {
  await userEvent.type(within(canvasElement).getByRole('combobox', { name: box }), text);
  await userEvent.keyboard('{Enter}');
};

/** No features: where, when and who. */
export const Default = meta.story({ args: { defaultOrigin: paris } });

export const Traveler = meta.story({ args: { ...full, audience: 'traveler' } });

/** Cabin and stops in view. The rest, corporate codes included, sits in three popovers. */
export const Agent = meta.story({ args: { ...full, audience: 'agent', defaultValue: toNewYork, codeFields: { AF: ['corporateCode', 'tourCode'] } } });

export const MaxContent = meta.story({ args: { ...full, defaultValue: maxSearch } });

export const Mobile = meta.story({
  args: { ...full, defaultValue: maxSearch },
  globals: { audience: 'traveler' },
  parameters: { frame: { width: '20rem', card: true } },
});

/** At phone width, neither the bar nor any popover scrolls sideways. */
export const MobileInteraction = meta.story({
  ...hidden,
  args: { ...full, defaultValue: maxSearch },
  globals: { audience: 'traveler' },
  parameters: { frame: { width: '20rem', card: true } },
  play: async ({ canvasElement }) => {
    await expectNoOverflow(canvasElement.querySelector<HTMLElement>('.tui-search-bar')!);
    // One row each: a long place is cut before its code, and the two dates sit side by side.
    const from = canvasElement.querySelector<HTMLElement>('.tui-wrap-text')!;
    await expect(from).toHaveTextContent('(DFW)');
    for (const box of [from, canvasElement.querySelector<HTMLElement>('.tui-dates')!]) await expect(box.offsetHeight).toBeLessThan(48);
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: /Who is flying/ }).compareDocumentPosition(canvas.getByRole('combobox', { name: 'From' }))).toBe(Node.DOCUMENT_POSITION_PRECEDING);
    for (const name of [/Who is flying/, /Cabin & bags/, /Stops & times/, /Airlines/, /Fares/]) {
      await press(canvasElement, name);
      await expectNoOverflow(canvasElement.querySelector<HTMLElement>('.tui-popover')!);
      await userEvent.keyboard('{Escape}');
    }
  },
});

export const MultiCity = meta.story({ args: { features, airlines, defaultValue: openJaw } });

export const RecentAndSuggested = meta.story({ args: { suggestions, defaultOrigin: paris } });

export const SearchInteraction = meta.story({
  ...hidden,
  args: { defaultOrigin: paris },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await press(canvasElement, search);
    await expect(canvas.getByRole('alert')).toHaveTextContent('Choose where you are going.');
    // Each error also sits beside its field.
    await expect(canvas.getByRole('combobox', { name: 'To' })).toHaveAccessibleDescription('Choose where you are going.');
    await expect(canvas.getByRole('group', { name: 'Departure' })).toHaveAccessibleDescription(/Choose a departure date\.\s+Choose a return date\./);
    await expect(args.onSearch).not.toHaveBeenCalled();
    // The summary is only spoken: the first field to fix takes the focus.
    await expect(canvas.getByRole('combobox', { name: 'To' })).toHaveFocus();

    await choosePlace(canvasElement, /^To$/, 'tun');
    await typeDate(canvasElement, 'Departure', '2027-01-12');
    await typeDate(canvasElement, 'Return', '2027-01-19');
    await expect(canvas.queryByRole('alert')).toBeNull();
    await press(canvasElement, search);
    await expect(args.onSearch).toHaveBeenCalledWith({
      tripType: 'roundTrip',
      legs: [expect.objectContaining({ date: '2027-01-12' }), expect.objectContaining({ date: '2027-01-19' })],
      travelers: { adults: 1, childAges: [], infants: 0 },
    });
  },
});

/** One calendar takes both dates of a round trip. The place at the other end is not offered. */
export const CalendarInteraction = meta.story({
  ...hidden,
  args: { defaultOrigin: paris },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('combobox', { name: 'To' }));
    await expect(canvas.getByRole('option', { name: /New York/ })).toBeVisible();
    await expect(canvas.queryByRole('option', { name: /Paris/ })).toBeNull();
    await userEvent.keyboard('{Escape}');
    // An emptied box clears the place.
    await userEvent.clear(canvas.getByRole('combobox', { name: 'From' }));
    await userEvent.tab();
    await expect(canvas.getByRole('combobox', { name: 'From' })).toHaveValue('');
    await choosePlace(canvasElement, /^From$/, 'par');
    await choosePlace(canvasElement, /^To$/, 'tun');

    await press(canvasElement, /^Choose dates$/);
    await expect(canvas.getByRole('button', { name: /December 24, 2026/ })).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(canvas.getByRole('button', { name: /December 28, 2026/ }));
    await userEvent.click(canvas.getByRole('button', { name: /December 30, 2026/ }));
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await press(canvasElement, search);
    await expect(args.onSearch).toHaveBeenCalledWith(
      expect.objectContaining({ legs: [expect.objectContaining({ date: '2026-12-28' }), expect.objectContaining({ date: '2026-12-30' })] }),
    );
  },
});

/** Counts by stepper, with the age of each child. Search is the last thing the Tab key reaches. */
export const TravelerCountInteraction = meta.story({
  ...hidden,
  args: { ...full, defaultValue: toNewYork },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await press(canvasElement, /Who is flying/);
    await expect(canvas.getByText('2 to 11')).toBeVisible();
    await press(canvasElement, /Increase Children/);
    await userEvent.click(canvas.getByRole('textbox', { name: 'Infants' }));
    await userEvent.keyboard('{ArrowUp}');
    await press(canvasElement, /^Done$/);
    await press(canvasElement, search);
    // The age is missing: the popover opens on the field that says so.
    await expect(canvas.getByRole('dialog')).toHaveTextContent('Choose the age of every child.');
    await pickOption(canvasElement, /Age of child 1/, '7');
    await press(canvasElement, /^Done$/);
    await press(canvasElement, search);
    await expect(args.onSearch).toHaveBeenCalledWith(expect.objectContaining({ travelers: { adults: 2, childAges: [7], infants: 1 } }));

    const focusable = [...canvasElement.querySelectorAll<HTMLElement>('button, input, [tabindex="0"]')].filter((el) => el.tabIndex >= 0 && el.checkVisibility());
    await expect(focusable.at(-1)).toBe(canvas.getByRole('button', { name: search }));
  },
});

/** A preset sets the departure window; exact times hold an arrival window. */
export const TimesInteraction = meta.story({
  ...hidden,
  args: { features, defaultValue: toNewYork },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await press(canvasElement, /^Stops & times/);
    await userEvent.click(within(canvas.getByRole('radiogroup', { name: 'Departure time, Paris to New York' })).getByRole('radio', { name: 'Morning' }));
    await userEvent.click(canvas.getByText('Exact times'));
    const arrival = canvas.getByRole('group', { name: 'Arrival time, Paris to New York, Until' });
    await userEvent.click(within(arrival).getAllByRole('spinbutton')[0]!);
    await userEvent.keyboard('1130p');
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByRole('button', { name: /^Stops & times: Morning, Exact times/ })).toBeVisible();
    await press(canvasElement, search);
    await expect(args.onSearch).toHaveBeenCalledWith(
      expect.objectContaining({ legs: [expect.objectContaining({ departureTime: { from: '05:00', to: '11:59' }, arrivalTime: { to: '23:30' } }), expect.anything()] }),
    );
  },
});

/** The claim in the doc: a round trip from the home airport is six presses and no typing, a criterion three more. */
export const CommonCaseInteraction = meta.story({
  ...hidden,
  args: { features, defaultOrigin: paris },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('combobox', { name: 'To' }));
    await userEvent.click(canvas.getByRole('option', { name: /New York/ }));
    await press(canvasElement, /^Choose dates$/);
    await userEvent.click(canvas.getByRole('button', { name: /December 28, 2026/ }));
    await userEvent.click(canvas.getByRole('button', { name: /December 30, 2026/ }));
    await press(canvasElement, /^Stops & times/);
    await userEvent.click(canvas.getByRole('radio', { name: 'Nonstop' }));
    await userEvent.keyboard('{Escape}');
    await press(canvasElement, search);
    await expect(args.onSearch).toHaveBeenCalledWith(expect.objectContaining({ maxStops: 0 }));
  },
});

/** Keys only: Tab reaches every control, the calendar takes arrows and Enter. */
export const KeyboardInteraction = meta.story({
  ...hidden,
  args: { features, defaultOrigin: paris },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const tabTo = async (element: HTMLElement) => {
      for (let i = 0; i < 30 && document.activeElement !== element; i++) await userEvent.tab();
      await expect(element).toHaveFocus();
    };
    await tabTo(canvas.getByRole('combobox', { name: 'To' }));
    await userEvent.keyboard('tun{Enter}');
    await tabTo(canvas.getByRole('button', { name: 'Choose dates' }));
    // The calendar opens on today.
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await userEvent.keyboard('{ArrowRight}{Enter}');
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await tabTo(canvas.getByRole('button', { name: /Who is flying/ }));
    await userEvent.keyboard('{Enter}');
    await tabTo(canvas.getByRole('textbox', { name: 'Adults' }));
    await userEvent.keyboard('{ArrowUp}{Escape}');
    await tabTo(canvas.getByRole('button', { name: search }));
    await userEvent.keyboard('{Enter}');
    await expect(args.onSearch).toHaveBeenCalledWith(expect.objectContaining({ travelers: { adults: 2, childAges: [], infants: 0 } }));
  },
});

export const SavedTravelerInteraction = meta.story({
  ...hidden,
  args: { savedTravelers, airlines, defaultValue: { ...toNewYork, travelers: { adults: 1, childAges: [], infants: 0 } } },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await press(canvasElement, /Who is flying/);
    await choosePlace(canvasElement, /saved traveler/, 'Alex');
    await choosePlace(canvasElement, /saved traveler/, 'Noor');
    await expect(canvas.getByText('Air France card ending 0001')).toBeVisible();
    await press(canvasElement, /^Done$/);
    await press(canvasElement, search);
    await expect(args.onSearch).toHaveBeenCalledWith(
      expect.objectContaining({
        travelers: { adults: 1, childAges: [7], infants: 0 },
        savedTravelers: [
          expect.objectContaining({ savedTravelerId: 's1', loyaltyCards: [{ program: 'AF', number: '000000001' }, { program: 'DL', number: '000000002' }] }),
          expect.objectContaining({ savedTravelerId: 's2', type: 'child' }),
        ],
      }),
    );
  },
});

export const AgentInteraction = meta.story({
  ...hidden,
  args: { ...full, audience: 'agent', defaultValue: toNewYork, codeFields: { AF: ['corporateCode', 'tourCode'] } },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: 'Nonstop' }));
    await press(canvasElement, /^Fares & codes/);
    await userEvent.click(canvas.getByRole('radio', { name: 'Corporate' }));
    await userEvent.click(canvas.getByLabelText('Refunds'));
    await pickOption(canvasElement, /Airline$/, 'AF · Air France');
    await userEvent.type(canvas.getByLabelText('Corporate code'), 'ACME01');
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByRole('button', { name: /^Fares & codes: Corporate, Refunds, / })).toHaveAttribute('aria-expanded', 'false');
    // Air France asks for two codes: one alone opens the popover again and says so.
    await press(canvasElement, search);
    await expect(args.onSearch).not.toHaveBeenCalled();
    await expect(canvas.getByLabelText('Tour code')).toHaveAccessibleDescription('Fill every code this airline needs.');
    await userEvent.type(canvas.getByLabelText('Tour code'), 'TOUR01');
    await userEvent.keyboard('{Escape}');
    await press(canvasElement, search);
    await expect(args.onSearch).toHaveBeenCalledWith(
      expect.objectContaining({ maxStops: 0, fareType: 'corporate', fareConditions: { refundable: true }, corporateCodes: [{ airline: 'AF', corporateCode: 'ACME01', tourCode: 'TOUR01' }] }),
    );
  },
});

/** Route only. A suggested trip keeps the Travelers; a recent search brings its own, and says so. */
export const SuggestionInteraction = meta.story({
  ...hidden,
  args: { suggestions, defaultOrigin: paris },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByText(/€|\d{2}/, { selector: '.tui-fsb-suggestions *' })).toBeNull();
    await expect(canvas.getByRole('button', { name: /Paris to New York.*Recent search/ })).toBeVisible();
    await expect(canvas.getByRole('button', { name: /Paris to Lisbon/ })).not.toHaveAccessibleName(/Recent search/);
    await press(canvasElement, /Paris to Lisbon/);
    await press(canvasElement, search);
    await expect(args.onSearch).toHaveBeenLastCalledWith(expect.objectContaining({ travelers: { adults: 1, childAges: [], infants: 0 } }));
    await press(canvasElement, /Paris to New York/);
    await press(canvasElement, search);
    await expect(args.onSearch).toHaveBeenLastCalledWith(expect.objectContaining({ travelers: { adults: 2, childAges: [], infants: 0 } }));
  },
});

/** On a narrow screen the row stays one line and scrolls. Edges with more beyond fade, never over the focused suggestion. */
export const SuggestionScroll = meta.story({
  ...hidden,
  args: { suggestions, defaultOrigin: paris },
  decorators: [(Story) => <div style={{ inlineSize: '20rem' }}><Story /></div>],
  play: async ({ canvasElement }) => {
    const row = canvasElement.querySelector<HTMLElement>('.tui-fsb-suggestions > ul')!;
    const chips = [...row.querySelectorAll('button')];
    await expect(new Set(chips.map((chip) => chip.offsetTop)).size).toBe(1);
    await expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
    await expectNoOverflow(canvasElement.querySelector('.tui-search-bar')!);
    await expectNoOverflow(document.documentElement);
    const faded = () => [row.hasAttribute('data-more-left'), row.hasAttribute('data-more-right')];
    await waitFor(() => expect(faded()).toEqual([false, true]));
    for (const chip of chips) {
      await userEvent.tab();
      await expect(chip).toHaveFocus();
      const [box, at] = [row.getBoundingClientRect(), chip.getBoundingClientRect()];
      await expect(at.left).toBeGreaterThanOrEqual(box.left);
      await expect(at.right).toBeLessThanOrEqual(box.right);
      // A faded side leaves the focused chip and its ring clear.
      const clear = parseFloat(getComputedStyle(row).scrollPaddingLeft) - 0.5;
      await waitFor(() => {
        const [left, right] = faded();
        if (left) expect(at.left - box.left).toBeGreaterThanOrEqual(clear);
        if (right) expect(box.right - at.right).toBeGreaterThanOrEqual(clear);
      });
    }
    await waitFor(() => expect(faded()).toEqual([true, false]));
  },
});

export const AgentSuggestions = meta.story({
  ...hidden,
  args: { suggestions, audience: 'agent' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: /PAR to LIS/ })).toBeVisible();
    await expect(canvasElement).not.toHaveTextContent('€');
  },
});

/** A segmented control is one row while every label fits on one line, else one column. */
export const NoWrappedSegment = meta.story({
  ...hidden,
  decorators: [(Story) => <div style={{ inlineSize: '20rem' }}><Story /></div>],
  args: { audience: 'agent', locale: 'de', messages: referenceMessages.de },
  play: async ({ canvasElement }) => {
    for (const group of canvasElement.querySelectorAll<HTMLElement>('.tui-segments')) {
      const labels = [...group.querySelectorAll<HTMLElement>(':scope > label')];
      await expect([1, labels.length]).toContain(new Set(labels.map((label) => label.offsetTop)).size);
      // Every label is as tall as the others: none took a second line.
      await expect(new Set(labels.map((label) => label.offsetHeight)).size).toBe(1);
      await expectNoOverflow(group);
    }
  },
});

export const CollapseInteraction = meta.story({
  ...hidden,
  args: { defaultValue: toNewYork, collapseOnSearch: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await press(canvasElement, search);
    const summary = canvas.getByRole('button', { name: /Paris to New York.*2 travelers.*Edit search/s });
    await expect(summary).toHaveFocus();
    await userEvent.click(summary);
    await expect(canvas.getByRole('combobox', { name: /^From$/ })).toHaveFocus();
  },
});

/** The button trades the two places. The agent view writes the trip types in full where there is room. */
export const SwapInteraction = meta.story({
  ...hidden,
  args: { audience: 'agent', defaultValue: toNewYork },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Round trip')).toBeVisible();
    await press(canvasElement, /Swap departure and destination/);
    await expect(canvas.getByRole('combobox', { name: 'Origin' })).toHaveValue('NYC New York');
    await press(canvasElement, search);
    await expect(args.onSearch).toHaveBeenCalledWith(expect.objectContaining({ legs: [expect.objectContaining({ origin: newYork, destination: paris }), expect.objectContaining({ origin: paris, destination: newYork })] }));
  },
});

/** Where there is room, the two places share a line and travelers come before them. */
export const WidePlaces = meta.story({
  ...hidden,
  args: { defaultValue: openJaw },
  parameters: { frame: { width: '56rem', card: true } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const [from] = canvas.getAllByRole('combobox', { name: /^From/ });
    await expect(canvas.getByRole('button', { name: /Who is flying/ }).compareDocumentPosition(from!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    for (const box of canvasElement.querySelectorAll('.tui-fsb-places')) {
      const [from, to] = [...box.querySelectorAll('input')].map((input) => input.getBoundingClientRect().top);
      await expect(from).toBe(to);
    }
  },
});
