import { formatMoney, type Money } from '@travel-ui/core';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { PriceBreakdown } from './PriceBreakdown';
import { longLabels, standard, totalOnly, withFeeAndDiscount, withInfant, withNotIncluded, yen, type PriceFixture } from './fixtures';

const meta = preview.meta({
  title: 'Offer/PriceBreakdown',
  component: PriceBreakdown,
  tags: ['status:accepted'],
  args: { locale: 'en', ...standard },
  // Real use: a card or a side column of the offer page, so show it on a card at that width.
  parameters: { audience: true, frame: { width: '26rem', card: true } },
});

/** Every Money the provider sent, in the order it appears. */
function sentAmounts({ breakdown, total }: PriceFixture): Money[] {
  const lines = (list: readonly { amount: Money }[] = []) => list.map((line) => line.amount);
  return [
    ...(breakdown?.travelerTypes ?? []).flatMap((g) => [g.total, ...(g.perTraveler ? [g.perTraveler] : []), ...lines(g.lines)]),
    ...lines(breakdown?.lines),
    total,
  ];
}

/** The hypothesis: each sent amount shows exactly as `formatMoney` writes it, folded or not (FR-U4, FR-U7). */
async function expectEveryAmountShown(canvasElement: HTMLElement, fixture: PriceFixture, locale = 'en') {
  const text = canvasElement.textContent ?? '';
  for (const money of sentAmounts(fixture)) await expect(text).toContain(formatMoney(money, locale));
}

export const Traveler = meta.story({
  args: { audience: 'traveler' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectEveryAmountShown(canvasElement, standard);
    await expect(canvasElement.textContent).not.toContain('YQ');
    // Folded: the per-type total shows, the lines wait until opened.
    const summary = canvas.getByText('2 adults').closest('summary')!;
    await expect(canvas.getByText('€824.00')).toBeVisible();
    await expect(canvas.getAllByText('Base fare')[0]).not.toBeVisible();
    await userEvent.click(summary);
    await expect(canvas.getAllByText('Base fare')[0]).toBeVisible();
    // Closing animates height, so wait for it.
    await userEvent.click(summary);
    await waitFor(() => expect(canvas.getAllByText('Base fare')[0]).not.toBeVisible());
    // Keyboard: Tab reaches the summary. Enter and Space toggle it natively (user-event cannot simulate that).
    summary.blur();
    await userEvent.tab();
    await expect(summary).toHaveFocus();
  },
});

export const Agent = meta.story({
  args: { audience: 'agent' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectEveryAmountShown(canvasElement, standard);
    await expect(canvas.getByText('ADT × 2')).toBeVisible();
    // Codes first: tax code and country code show next to each tax (the traveler view hides them).
    await expect(canvas.getAllByText('YQ')[0]).toBeVisible();
    await expect(canvas.getAllByTitle('France')[0]).toBeVisible();
    // Open: every line is visible without interaction.
    await expect(canvas.getAllByText('Base fare')[0]).toBeVisible();
    await expect(canvasElement.querySelectorAll('details')).toHaveLength(1);
    // One toggle folds the breakdown down to the total. The not-included section never folds.
    const toggle = canvas.getByText('Hide breakdown').closest('summary')!;
    await userEvent.click(toggle);
    await waitFor(() => expect(canvas.getAllByText('Base fare')[0]).not.toBeVisible());
    await expect(canvas.getByText('Show breakdown')).toBeVisible();
    await expect(canvas.getByText('Total')).toBeVisible();
    await userEvent.click(toggle);
    await expect(canvas.getAllByText('Base fare')[0]).toBeVisible();
  },
});

export const WithInfant = meta.story({
  args: { breakdown: withInfant.breakdown, total: withInfant.total },
  play: async ({ canvasElement }) => {
    await expectEveryAmountShown(canvasElement, withInfant);
    await expect(within(canvasElement).getByText('1 infant')).toBeVisible();
  },
});

export const FeeAndDiscount = meta.story({
  args: { breakdown: withFeeAndDiscount.breakdown, total: withFeeAndDiscount.total },
  play: async ({ canvasElement }) => {
    await expectEveryAmountShown(canvasElement, withFeeAndDiscount);
    // A discount keeps its sign.
    await expect(within(canvasElement).getByText('-€50.00')).toBeVisible();
  },
});

export const NotIncludedInTotal = meta.story({
  args: { breakdown: withNotIncluded.breakdown, total: withNotIncluded.total },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectEveryAmountShown(canvasElement, withNotIncluded);
    await expect(canvas.getByText('Not included in the total')).toBeVisible();
    // Another currency, shown apart and never added: the total stays the one the provider sent.
    await expect(canvas.getByText('$25.00')).toBeVisible();
    await expect(canvas.getByText('€1,022.00')).toBeVisible();
  },
});

export const ZeroDecimalCurrency = meta.story({
  args: { breakdown: yen.breakdown, total: yen.total },
  play: async ({ canvasElement }) => {
    await expectEveryAmountShown(canvasElement, yen);
    await expect(canvasElement.textContent).not.toContain('.00');
  },
});

export const LongLabel = meta.story({
  args: { breakdown: longLabels.breakdown, total: longLabels.total },
  parameters: { frame: { width: '20rem' } },
  globals: { audience: 'agent' },
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector<HTMLElement>('.tui-price-breakdown')!;
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  },
});

export const TotalOnly = meta.story({
  args: { breakdown: undefined, total: totalOnly.total },
  play: async ({ canvasElement }) => {
    await expectEveryAmountShown(canvasElement, totalOnly);
    await expect(canvasElement.querySelector('details')).toBeNull();
  },
});

export const RTL = meta.story({
  globals: { dir: 'rtl', locale: 'ar', audience: 'agent' },
  play: async ({ canvasElement }) => {
    await expectEveryAmountShown(canvasElement, standard, 'ar');
  },
});
