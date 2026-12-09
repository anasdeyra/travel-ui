import { formatPlural } from '@travel-ui/core';
import { expect, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { baggage } from '../../fixtures';
import { BaggageAllowance } from './BaggageAllowance';
import { baggageAllowanceLocales } from './BaggageAllowance.messages';
import { baggageEdge } from './fixtures';

const meta = preview.meta({
  title: 'Atoms/BaggageAllowance',
  tags: ['status:in-progress'],
  component: BaggageAllowance,
  args: { locale: 'en', allowance: baggage.standard },
  parameters: { messages: baggageAllowanceLocales },
});

// The two rows: carry-on first, then checked.
const rows = (canvas: HTMLElement) => {
  const items = Array.from(canvas.querySelectorAll<HTMLElement>('.tui-baggage-allowance__item'));
  return {
    root: canvas.querySelector<HTMLElement>('.tui-baggage-allowance')!,
    items,
    carryOn: items[0]!,
    checked: items[1]!,
  };
};
// What Intl produces for a weight: the unit and its spacing are the locale's, never ours.
const weight = (value: number, unit: 'kilogram' | 'pound', locale: string) =>
  new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'short' }).format(value);

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const { root, items, carryOn, checked } = rows(canvasElement);
    await expect(root).toHaveAttribute('role', 'list');
    await expect(within(canvasElement).getAllByRole('listitem')).toHaveLength(2);
    await expect(items.map((i) => i.dataset.kind)).toEqual(['carryOn', 'checked']);
    await expect(carryOn).toHaveTextContent('1 carry-on bag');
    await expect(carryOn).toHaveAttribute('data-included', 'true');
    await expect(checked).toHaveTextContent(`1 checked bag, up to ${weight(23, 'kilogram', 'en')}`);
    await expect(checked).toHaveTextContent('up to 23 kg');
    await expect(checked).toHaveAttribute('data-included', 'true');
  },
});

// No unit conversion: 50 lb stays 50 lb, and two pieces use the "each" sentence.
export const TwoCheckedPounds = meta.story({
  args: { allowance: baggage.twoCheckedPounds },
  play: async ({ canvasElement }) => {
    const { checked } = rows(canvasElement);
    await expect(checked.textContent).toBe(`2 checked bags, up to ${weight(50, 'pound', 'en')} each`);
    await expect(checked.textContent).toContain('50 lb');
    await expect(checked.textContent).not.toMatch(/kg/);
  },
});

export const CarryOnOnly = meta.story({
  args: { allowance: baggage.carryOnOnly },
  play: async ({ canvasElement }) => {
    const { carryOn, checked } = rows(canvasElement);
    await expect(carryOn).toHaveTextContent('1 carry-on bag, up to 8 kg');
    await expect(checked).toHaveTextContent('No checked bag');
    await expect(checked).toHaveAttribute('data-included', 'false');
  },
});

export const NothingIncluded = meta.story({
  args: { allowance: baggage.nothingIncluded },
  play: async ({ canvasElement }) => {
    const { carryOn, checked } = rows(canvasElement);
    await expect(carryOn).toHaveTextContent('No carry-on bag');
    await expect(checked).toHaveTextContent('No checked bag');
    await expect(carryOn).toHaveAttribute('data-included', 'false');
    await expect(checked).toHaveAttribute('data-included', 'false');
  },
});

// The bug this atom removes: missing data is not "no bag".
export const CheckedNotSpecified = meta.story({
  args: { allowance: baggage.checkedNotSpecified },
  play: async ({ canvasElement }) => {
    const { carryOn, checked } = rows(canvasElement);
    await expect(carryOn).toHaveTextContent('1 carry-on bag');
    await expect(checked).toHaveTextContent('Checked bags not specified');
    await expect(checked).toHaveAttribute('data-included', 'unknown');
    await expect(checked.textContent).not.toMatch(/^No /);
  },
});

export const NothingSpecified = meta.story({
  args: { allowance: baggage.notSpecified },
  play: async ({ canvasElement }) => {
    const { items, carryOn, checked } = rows(canvasElement);
    await expect(items).toHaveLength(2);
    await expect(carryOn).toHaveTextContent('Carry-on bag not specified');
    await expect(checked).toHaveTextContent('Checked bags not specified');
    await expect(items.every((i) => i.dataset.included === 'unknown')).toBe(true);
  },
});

// Scope ids are not shown: the molecule that maps over FlightOffer.baggage labels travelers.
export const InfantAllowance = meta.story({
  args: { allowance: baggage.infant },
  play: async ({ canvasElement }) => {
    const { root, carryOn, checked } = rows(canvasElement);
    await expect(carryOn).toHaveTextContent('No carry-on bag');
    await expect(checked).toHaveTextContent('1 checked bag, up to 10 kg');
    await expect(root.textContent).not.toContain('trv-3');
  },
});

export const PerSegment = meta.story({
  args: { allowance: baggage.perSegment },
  play: async ({ canvasElement }) => {
    const { root, carryOn, checked } = rows(canvasElement);
    await expect(carryOn).toHaveTextContent('1 carry-on bag, up to 7 kg');
    await expect(checked).toHaveTextContent('1 checked bag, up to 23 kg');
    await expect(root.textContent).not.toContain('seg-cdg-dxb');
  },
});

export const FractionalWeight = meta.story({
  args: { allowance: baggageEdge.fractionalWeight },
  play: async ({ canvasElement }) => {
    const { carryOn, checked } = rows(canvasElement);
    await expect(carryOn.textContent).toContain(weight(7.5, 'kilogram', 'en'));
    await expect(carryOn.textContent).toContain('7.5 kg');
    await expect(checked.textContent).toContain('50.5 lb');
  },
});

export const NegativeQuantity = meta.story({
  args: { allowance: baggageEdge.negativeQuantity },
  play: async ({ canvasElement }) => {
    const { carryOn, checked } = rows(canvasElement);
    await expect(carryOn).toHaveTextContent('Carry-on bag not specified');
    await expect(carryOn).toHaveAttribute('data-included', 'unknown');
    await expect(checked).toHaveTextContent('1 checked bag, up to 23 kg');
  },
});

// No rounding: Intl's default would show 7.123 kg.
export const PreciseWeight = meta.story({
  args: { allowance: baggageEdge.preciseWeight },
  play: async ({ canvasElement }) => {
    await expect(rows(canvasElement).carryOn.textContent).toBe('1 carry-on bag, up to 7.12345 kg');
  },
});

// A unit the model does not know must not crash the render: the pieces show, the weight does not.
export const BadUnit = meta.story({
  args: { allowance: baggageEdge.badUnit },
  play: async ({ canvasElement }) => {
    const { carryOn, checked } = rows(canvasElement);
    await expect(carryOn.textContent).toBe('1 carry-on bag');
    await expect(checked.textContent).toBe('2 checked bags');
  },
});

// Missing data at runtime renders nothing, not a crash and not "none included".
export const MissingAllowance = meta.story({
  args: { allowance: undefined as never },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.tui-baggage-allowance')).toBeNull();
  },
});

export const ZeroWeight = meta.story({
  args: { allowance: baggageEdge.zeroWeight },
  play: async ({ canvasElement }) => {
    const { carryOn, checked } = rows(canvasElement);
    await expect(carryOn.textContent).toBe('1 carry-on bag');
    await expect(checked.textContent).toBe('1 checked bag');
  },
});

// Arabic has six plural categories: two checked bags uses `two`, and the unit is Arabic Intl's.
export const RTL = meta.story({
  args: { allowance: baggage.twoCheckedPounds },
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { root, carryOn, checked } = rows(canvasElement);
    const ar = baggageAllowanceLocales.ar;
    await expect(getComputedStyle(root).direction).toBe('rtl');
    await expect(carryOn.textContent).toBe(formatPlural(ar.carryOn, 1, 'ar'));
    await expect(carryOn.textContent).toBe('حقيبة يد واحدة');
    await expect(checked.textContent).toBe(formatPlural(ar.checkedWithWeight, 2, 'ar', { weight: weight(50, 'pound', 'ar') }));
    await expect(checked.textContent).toContain('حقيبتان مسجّلتان');
  },
});

export const LongTranslatedStrings = meta.story({
  args: { allowance: baggage.twoCheckedPounds },
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => {
    const { root, carryOn, checked } = rows(canvasElement);
    await expect(carryOn).toHaveTextContent('1 Handgepäckstück');
    await expect(checked.textContent).toBe(`2 aufgegebene Gepäckstücke, bis ${weight(50, 'pound', 'de')} pro Stück`);
    // Rows wrap instead of overflowing.
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const Japanese = meta.story({
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => {
    const { carryOn, checked } = rows(canvasElement);
    await expect(carryOn).toHaveTextContent('機内持ち込み手荷物1個');
    await expect(checked.textContent).toBe(`受託手荷物1個、1個あたり${weight(23, 'kilogram', 'ja')}まで`);
  },
});

export const Dark = meta.story({
  args: { allowance: baggage.carryOnOnly },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // Muted "none included" contrast is checked by axe (a11y test: 'error').
    await expect(rows(canvasElement).checked).toHaveAttribute('data-included', 'false');
  },
});
