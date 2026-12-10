import type { ReactElement } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { instants } from '../../fixtures';
import { comparisons } from './fixtures';
import { offerComparisonLocales } from './OfferComparison.messages';
import { OfferComparison } from './OfferComparison';

const meta = preview.meta({
  title: 'Organisms/OfferComparison',
  tags: ['status:in-progress'],
  component: OfferComparison,
  args: { locale: 'en', offers: comparisons.threeBrands, now: instants.beforeExpiry, onSelectOffer: fn() },
  // The JSON tree control for an array of Offers renders list items outside a list (axe `listitem`); pick Offers in the stories instead.
  argTypes: { offers: { control: false } },
  parameters: { messages: offerComparisonLocales },
});

/** The 375 px phone width of NFR-A1/A5: the table scrolls inside its region, the page does not. */
const phone = (Story: () => ReactElement) => (
  <div style={{ inlineSize: 'min(100%, 375px)' }}>
    <Story />
  </div>
);

const parts = (canvas: HTMLElement) => ({
  root: canvas.querySelector<HTMLElement>('.tui-offer-comparison')!,
  region: canvas.querySelector<HTMLElement>('.tui-offer-comparison__scroll')!,
  columns: Array.from(canvas.querySelectorAll<HTMLElement>('thead th')),
  rows: Array.from(canvas.querySelectorAll<HTMLTableRowElement>('tbody tr')),
  buttons: Array.from(canvas.querySelectorAll<HTMLButtonElement>('.tui-offer-comparison__select')),
  regions: Array.from(canvas.querySelectorAll<HTMLElement>('.tui-offer-comparison__pricing')),
  toggle: canvas.querySelector<HTMLInputElement>('input[type=checkbox]'),
});
/** The text of each cell of a row, without the spoken "Differs". */
const cellsOf = (canvas: HTMLElement, label: string) =>
  Array.from(rowOf(canvas, label).querySelectorAll('td')).map((td) => td.innerText.replace('Differs', '').trim());
const rowOf = (canvas: HTMLElement, label: string) => parts(canvas).rows.find((r) => r.querySelector('th')?.textContent === label)!;

/** Trusted key presses (see LegSummary.stories). Absent outside the test run, where the caller skips the check. */
async function browser() {
  if (import.meta.env.MODE !== 'test') return undefined;
  return (await import('vitest/browser')).userEvent;
}

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const { root, region, columns, rows, regions } = parts(canvasElement);
    await expect(columns.map((c) => c.textContent)).toEqual(['Light', 'Classic', 'Flex']);
    await expect(region).toHaveAccessibleName('Compare offers');
    await expect(region.tabIndex).toBe(0);
    await expect(rows.map((r) => r.querySelector('th')?.textContent)).toEqual([
      'Price', 'Outbound', 'Carry-on', 'Checked bags', 'Changes', 'Refunds', 'Availability', 'Select',
    ]);
    await expect(regions.map((r) => r.textContent?.trim())).toEqual(['€1,099.00', '€1,234.50', '€1,599.00']);
    await expect(root.querySelectorAll('[role=status]')).toHaveLength(3);
    await expect(cellsOf(canvasElement, 'Changes')).toEqual(['Not allowed', 'For a fee', 'Included']);
    await expect(cellsOf(canvasElement, 'Refunds')).toEqual(['Not allowed', 'Not allowed', 'Included']);
    // Bags differ per brand; one item per row.
    await expect(cellsOf(canvasElement, 'Carry-on')[0]).toBe('1 carry-on bag, up to 8 kg');
    // The outbound Leg is the same in all three brands: marked "same", never as a difference.
    await expect(rowOf(canvasElement, 'Outbound')).toHaveAttribute('data-same');
    await expect(rowOf(canvasElement, 'Changes').querySelectorAll('[data-differs]')).toHaveLength(3);
    await expect(rowOf(canvasElement, 'Changes').querySelector('.tui-visually-hidden')).toHaveTextContent('Differs');
  },
});

export const DifferencesOnly = meta.story({
  play: async ({ canvasElement }) => {
    const { toggle, columns, rows } = parts(canvasElement);
    await expect(rows.every((r) => !r.hidden)).toBe(true);
    const keys = await browser();
    if (!keys) {
      await userEvent.click(toggle!);
    } else {
      toggle!.focus();
      await keys.keyboard(' ');
    }
    await expect(toggle).toBeChecked();
    // The Leg is the same in every column: its row is hidden. Rows that differ stay, and so do the columns.
    await expect(rowOf(canvasElement, 'Outbound').hidden).toBe(true);
    await expect(rowOf(canvasElement, 'Changes').hidden).toBe(false);
    await expect(rowOf(canvasElement, 'Price').hidden).toBe(false);
    await expect(parts(canvasElement).columns).toHaveLength(columns.length);
  },
});

export const SelectOffer = meta.story({
  args: { selectedOfferId: 'cmp-classic' },
  play: async ({ canvasElement, args }) => {
    const { buttons, regions, columns } = parts(canvasElement);
    await expect(buttons.map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false']);
    await expect(columns[1]).toHaveAttribute('data-selected');
    // Described by its own column's price region.
    await expect(buttons[1]).toHaveAccessibleDescription('€1,234.50');
    await expect(buttons[1]!.getAttribute('aria-describedby')).toBe(regions[1]!.id);
    const keys = await browser();
    if (keys) {
      buttons[2]!.focus();
      await keys.keyboard('{Enter}');
    } else {
      await userEvent.click(buttons[2]!);
    }
    await expect(args.onSelectOffer).toHaveBeenLastCalledWith(comparisons.threeBrands[2]);
  },
});

export const RepricedColumn = meta.story({
  args: { offers: comparisons.oneRepriced },
  play: async ({ canvasElement }) => {
    const { regions, root } = parts(canvasElement);
    await expect(regions.map((r) => r.querySelector('.tui-offer-comparison__notice')?.textContent)).toEqual(['', 'Price went up', '']);
    await expect(regions[1]).toHaveTextContent('Price went up Previous price €1,234.50 €1,299.00');
    await expect(root.querySelectorAll('[role=status]')).toHaveLength(3);
  },
});

export const SoldOutColumn = meta.story({
  args: { offers: comparisons.soldOutColumn },
  play: async ({ canvasElement, args }) => {
    const { buttons } = parts(canvasElement);
    await expect(buttons[1]).toHaveAttribute('aria-disabled', 'true');
    await expect(buttons[1]!.disabled).toBe(false);
    await expect(buttons[0]).not.toHaveAttribute('aria-disabled');
    buttons[1]!.focus();
    // A trusted Enter: a synthetic click focuses the button by itself and would prove nothing about focus.
    const keys = await browser();
    if (keys) await keys.keyboard('{Enter}');
    else buttons[1]!.click();
    await expect(args.onSelectOffer).not.toHaveBeenCalled();
    await expect(document.activeElement).toBe(buttons[1]);
    await expect(rowOf(canvasElement, 'Availability')).toHaveTextContent('Sold out');
  },
});

export const TwoOffers = meta.story({
  args: { offers: comparisons.twoOffers },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).columns).toHaveLength(2);
  },
});

export const MoreThanThree = meta.story({
  args: { offers: comparisons.fourOffers },
  play: async ({ canvasElement }) => {
    const { columns } = parts(canvasElement);
    await expect(columns.map((c) => c.textContent)).toEqual(['Light', 'Classic', 'Flex']);
  },
});

export const AllSameBaggage = meta.story({
  args: { offers: comparisons.allSameBaggage },
  play: async ({ canvasElement }) => {
    const { toggle } = parts(canvasElement);
    await expect(rowOf(canvasElement, 'Carry-on')).toHaveAttribute('data-same');
    await userEvent.click(toggle!);
    await expect(rowOf(canvasElement, 'Carry-on').hidden).toBe(true);
    await expect(rowOf(canvasElement, 'Checked bags').hidden).toBe(true);
  },
});

export const UnbrandedColumns = meta.story({
  args: { offers: comparisons.unbranded },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).columns.map((c) => c.textContent)).toEqual(['Offer 1', 'Offer 2']);
    // No fare rule sent: "Not specified", never "Not allowed".
    await expect(cellsOf(canvasElement, 'Changes')).toEqual(['Not specified', 'Not specified']);
  },
});

export const DifferentConnection = meta.story({
  args: { offers: comparisons.differentStop },
  play: async ({ canvasElement }) => {
    // Same times, duration and stop count, but the stop is DXB in one and DOH in the other: a difference.
    await expect(rowOf(canvasElement, 'Outbound')).not.toHaveAttribute('data-same');
    await expect(rowOf(canvasElement, 'Outbound').querySelectorAll('[data-differs]')).toHaveLength(2);
  },
});

export const RoundTrip = meta.story({
  args: { offers: comparisons.roundTrip },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).rows.map((r) => r.querySelector('th')?.textContent)).toContain('Return');
  },
});

export const Phone = meta.story({
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { root, region } = parts(canvasElement);
    // The region scrolls; the page and the organism do not.
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
  },
});

export const Loading = meta.story({
  args: { loading: true },
  play: async ({ canvasElement }) => {
    const { root } = parts(canvasElement);
    await expect(root).toHaveAttribute('aria-busy', 'true');
    await expect(root.querySelectorAll('[role=status],[aria-live]')).toHaveLength(0);
    // The loaded layout: a checkbox bone, a header row and one bone row per loaded row (7, plus Select).
    await expect(root.querySelectorAll('.tui-offer-comparison__bone--toggle')).toHaveLength(1);
    await expect(root.querySelectorAll('thead th')).toHaveLength(3);
    await expect(root.querySelectorAll('tbody tr')).toHaveLength(8);
    await expect(root.querySelectorAll('tbody tr:first-child .tui-offer-comparison__bone')).toHaveLength(4);
    await expect(root.querySelector('.tui-visually-hidden')).toHaveTextContent('Loading…');
  },
});

export const RTL = meta.story({
  decorators: [phone],
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { root, columns } = parts(canvasElement);
    await expect(getComputedStyle(root).direction).toBe('rtl');
    await expect(columns[0]).toHaveTextContent('Light');
    await expect(rowOf(canvasElement, 'السعر')).toBeTruthy();
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const LongTranslatedStrings = meta.story({
  decorators: [phone],
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => {
    const { root, buttons } = parts(canvasElement);
    await expect(buttons[0]).toHaveTextContent('Auswählen');
    await expect(rowOf(canvasElement, 'Aufgabegepäck')).toBeTruthy();
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const Dark = meta.story({
  args: { offers: comparisons.oneRepriced, selectedOfferId: 'cmp-flex' },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // Text, warning, accent and border contrast is checked by axe (a11y test: 'error').
    await expect(parts(canvasElement).regions).toHaveLength(3);
  },
});
