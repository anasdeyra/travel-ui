import { useState } from 'react';
import type { ReactElement } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { FilterChips } from './FilterChips';
import { filterChipsLocales } from './FilterChips.messages';
import { allGroups, filterGroups, selections } from './fixtures';

const meta = preview.meta({
  title: 'Organisms/FilterChips',
  tags: ['status:in-progress'],
  component: FilterChips,
  args: { locale: 'en', groups: allGroups, resultCount: 128, onChange: fn() },
  // The object editor of an array control renders <li> with no list parent, which axe flags on the docs page.
  argTypes: { groups: { control: false } },
  parameters: { messages: filterChipsLocales },
});

/** The 375 px phone width of NFR-A1/A5: the chips wrap and never scroll sideways. */
const phone = (Story: () => ReactElement) => (
  <div style={{ inlineSize: 'min(100%, 375px)' }}>
    <Story />
  </div>
);

const parts = (canvas: HTMLElement) => {
  const root = canvas.querySelector<HTMLElement>('.tui-filter-chips')!;
  return {
    root,
    chips: Array.from(root.querySelectorAll<HTMLButtonElement>('.tui-filter-chips__chip')),
    groups: Array.from(root.querySelectorAll<HTMLElement>('fieldset')),
    clear: () => root.querySelector<HTMLButtonElement>('.tui-filter-chips__clear'),
    status: root.querySelector<HTMLElement>('[role=status]'),
  };
};

const named = (chips: HTMLButtonElement[], text: string) => chips.find((c) => c.textContent?.includes(text))!;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Trusted key presses (see LegSummary.stories). Absent outside the test run, where the caller skips the check. */
async function browser() {
  if (import.meta.env.MODE !== 'test') return undefined;
  return (await import('vitest/browser')).userEvent;
}

export const Default = meta.story({
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { root, chips, groups, status } = parts(canvasElement);
    await expect(groups).toHaveLength(4);
    await expect(Array.from(root.querySelectorAll('legend')).map((l) => l.textContent)).toEqual(['Stops', 'Airlines', 'Price', 'Amenities']);
    await expect(chips).toHaveLength(12);
    await expect(chips.every((c) => c.getAttribute('aria-pressed') === 'false')).toBe(true);
    await expect(chips[0]).toHaveTextContent(/^Nonstop 42/);
    await expect(chips[2]).toHaveTextContent(/^2\+ stops 23/);
    await expect(named(chips, 'Air France')).toHaveTextContent(/^Air France 31/);
    await expect(named(chips, 'Up to')).toHaveTextContent(/^Up to €200\.00 27/);
    await expect(named(chips, '€200.00 –')).toHaveTextContent(/^€200\.00 – €400\.00 64/);
    await expect(named(chips, 'From')).toHaveTextContent(/^From €400\.00 37/);
    // The visible number is hidden from speech; the spoken count is a sentence.
    await expect(chips[0]!.querySelector('.tui-filter-chips__count')).toHaveAttribute('aria-hidden', 'true');
    await expect(chips[0]!.querySelector('.tui-visually-hidden')).toHaveTextContent('42 results');
    await expect(chips[0]!.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
    await expect(status).toHaveTextContent('128 results');
    // Nothing is pressed: no clear button.
    await expect(parts(canvasElement).clear()).toBeNull();
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const Selected = meta.story({
  args: { defaultValue: selections.two },
  play: async ({ canvasElement }) => {
    const { chips, clear } = parts(canvasElement);
    await expect(chips.filter((c) => c.getAttribute('aria-pressed') === 'true')).toHaveLength(2);
    await expect(chips[0]).toHaveAttribute('aria-pressed', 'true');
    await expect(named(chips, 'Air France')).toHaveAttribute('aria-pressed', 'true');
    // The check icon is decorative, and the border carries the state with the icon (not colour alone).
    await expect(chips[0]!.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    await expect(chips[1]!.querySelector('svg')).toBeNull();
    await expect(getComputedStyle(chips[0]!).borderColor).not.toBe(getComputedStyle(chips[1]!).borderColor);
    await expect(clear()).toHaveTextContent('Clear filters');
  },
});

export const ToggleAndAnnounce = meta.story({
  // Story code may hold state: the organism filters nothing. The harness plays the consumer: it keeps the selection
  // and sends back a result count for it.
  render: function Render(args) {
    const [ids, setIds] = useState<readonly string[]>([]);
    return (
      <FilterChips
        {...args}
        value={ids}
        resultCount={128 - ids.length * 30}
        onChange={(next) => {
          args.onChange?.(next);
          setIds(next);
        }}
      />
    );
  },
  play: async ({ canvasElement, args }) => {
    const { chips, status } = parts(canvasElement);
    let mutations = 0;
    const observer = new MutationObserver((records) => (mutations += records.length));
    observer.observe(status!, { subtree: true, childList: true, characterData: true });
    await userEvent.click(chips[0]!);
    await expect(args.onChange).toHaveBeenLastCalledWith(['stops-0']);
    await expect(chips[0]).toHaveAttribute('aria-pressed', 'true');
    await expect(status).toHaveTextContent('98 results');
    await wait(50);
    // One change of the region, and it says the count once.
    await expect(mutations).toBe(1);
    await expect(status!.textContent!.split('98').length - 1).toBe(1);
    await userEvent.click(named(chips, 'Wi-Fi'));
    await expect(args.onChange).toHaveBeenLastCalledWith(['stops-0', 'amenity-wifi']);
    await expect(status).toHaveTextContent('68 results');
    await userEvent.click(chips[0]!);
    await expect(args.onChange).toHaveBeenLastCalledWith(['amenity-wifi']);
    await expect(chips[0]).toHaveAttribute('aria-pressed', 'false');
    observer.disconnect();
  },
});

export const ZeroCount = meta.story({
  play: async ({ canvasElement, args }) => {
    const { chips, status } = parts(canvasElement);
    const lounge = named(chips, 'Lounge access');
    await expect(lounge).toHaveAttribute('aria-disabled', 'true');
    // aria-disabled, not disabled: still focusable, a click does nothing and focus stays.
    await expect(lounge.disabled).toBe(false);
    lounge.focus();
    await userEvent.click(lounge);
    await expect(args.onChange).not.toHaveBeenCalled();
    await expect(lounge).toHaveAttribute('aria-pressed', 'false');
    await expect(document.activeElement).toBe(lounge);
    await expect(lounge.querySelector('.tui-visually-hidden')).toHaveTextContent('No results');
    await expect(status).toHaveTextContent('128 results');
  },
});

export const ClearAll = meta.story({
  args: { defaultValue: selections.two },
  play: async ({ canvasElement, args }) => {
    const { chips, clear } = parts(canvasElement);
    clear()!.focus();
    await userEvent.click(clear()!);
    await expect(args.onChange).toHaveBeenLastCalledWith([]);
    await expect(chips.filter((c) => c.getAttribute('aria-pressed') === 'true')).toHaveLength(0);
    // The clear button is gone, so focus moves to the first chip rather than to <body>.
    await expect(parts(canvasElement).clear()).toBeNull();
    await expect(document.activeElement).toBe(chips[0]);
  },
});

export const PriceBuckets = meta.story({
  args: { groups: [filterGroups.price], resultCount: undefined },
  play: async ({ canvasElement }) => {
    const { chips } = parts(canvasElement);
    await expect(chips.map((c) => c.querySelector('span')!.textContent)).toEqual(['Up to €200.00', '€200.00 – €400.00', 'From €400.00']);
  },
});

export const MixedCurrency = meta.story({
  args: { groups: [filterGroups.mixedCurrency], resultCount: undefined },
  play: async ({ canvasElement }) => {
    const { chips } = parts(canvasElement);
    // Each bucket keeps its own currency: nothing is converted or compared.
    await expect(chips.map((c) => c.querySelector('span')!.textContent)).toEqual(['Up to €200.00', 'From $250.00']);
  },
});

export const NoRegion = meta.story({
  args: { resultCount: undefined },
  play: async ({ canvasElement }) => {
    const { root, status } = parts(canvasElement);
    // ResultsList owns the count announcement: no region here.
    await expect(status).toBeNull();
    await expect(root.querySelectorAll('[role=status],[aria-live]')).toHaveLength(0);
  },
});

export const KeyboardModel = meta.story({
  play: async ({ canvasElement, args }) => {
    const { chips } = parts(canvasElement);
    // Native buttons in tab order: no roving tabindex.
    await expect(chips.every((c) => c.tabIndex === 0)).toBe(true);
    const keys = await browser();
    if (!keys) return;
    chips[0]!.focus();
    await keys.keyboard('{Tab}');
    await expect(document.activeElement).toBe(chips[1]);
    await keys.keyboard('{Tab}');
    await expect(document.activeElement).toBe(chips[2]);
    await keys.keyboard(' ');
    await expect(args.onChange).toHaveBeenLastCalledWith(['stops-2']);
    await expect(chips[2]).toHaveAttribute('aria-pressed', 'true');
    await keys.keyboard('{Enter}');
    await expect(chips[2]).toHaveAttribute('aria-pressed', 'false');
    await expect(chips[2]!.matches(':focus-visible')).toBe(true);
    const style = getComputedStyle(chips[2]!);
    await expect(style.outlineStyle).toBe('solid');
    await expect(within(canvasElement).getAllByRole('group')).toHaveLength(4);
  },
});

export const RTL = meta.story({
  args: { defaultValue: selections.two },
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { root, chips } = parts(canvasElement);
    await expect(getComputedStyle(root).direction).toBe('rtl');
    await expect(root.querySelector('legend')).toHaveTextContent(filterChipsLocales.ar.stopsGroup);
    // Chips start at the right edge.
    await expect(chips[0]!.getBoundingClientRect().right).toBeGreaterThan(chips[1]!.getBoundingClientRect().right - 1);
  },
});

export const LongTranslatedStrings = meta.story({
  args: { defaultValue: selections.two },
  globals: { locale: 'de' },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { root, clear } = parts(canvasElement);
    await expect(clear()).toHaveTextContent('Filter zurücksetzen');
    await expect(root.querySelectorAll('legend')[1]).toHaveTextContent('Fluggesellschaften');
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const Dark = meta.story({
  args: { defaultValue: selections.two },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // Text contrast is checked by axe (a11y test: 'error').
    await expect(parts(canvasElement).chips[0]).toHaveAttribute('aria-pressed', 'true');
  },
});
