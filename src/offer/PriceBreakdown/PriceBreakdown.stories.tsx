import { expect, userEvent, waitFor, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { PriceBreakdown } from './PriceBreakdown';
import { expectEveryAmountShown, expectNoOverflow } from './checks';
import { longLabels, maxContent, mixedCurrencyTaxes, standard, totalOnly, withFeeAndDiscount, withInfant, withNotIncluded, yen } from './fixtures';

const meta = preview.meta({
  title: 'Offer/PriceBreakdown',
  component: PriceBreakdown,
  tags: ['status:accepted'],
  args: { locale: 'en', ...standard },
  // Real use: a card or a side column of the offer page, so show it on a card at that width.
  parameters: { audience: true, frame: { width: '26rem', card: true, flush: true } },
});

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
  },
});

export const TravelerInteraction = meta.story({
  tags: ['!dev', '!autodocs'],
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
    // Taxes fold into one row, added from the sent lines (45.00 + 12.40 + 14.60). Hovering (or focusing) the "i" button shows each tax as sent.
    await expect(canvas.getAllByText('Taxes')[0]).toBeVisible();
    await expect(canvas.getAllByText('€72.00')[0]).toBeVisible();
    await expect(canvas.getAllByText('Carrier surcharge')[0]).not.toBeVisible();
    const info = canvas.getAllByRole('button', { name: 'Tax details' })[0]!;
    await userEvent.hover(info);
    await expect(canvas.getAllByText('Carrier surcharge')[0]).toBeVisible();
    await expect(canvas.getAllByText('€45.00')[0]).toBeVisible();
    // Leaving the button hides it after a short delay. Escape and outside click close it natively (user-event cannot simulate them).
    await userEvent.unhover(info);
    await waitFor(() => expect(canvas.getAllByText('Carrier surcharge')[0]).not.toBeVisible());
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
    // Every tax is its own line as sent: no Taxes row and no info button.
    await expect(canvas.queryByRole('button', { name: 'Tax details' })).toBeNull();
    await expect(canvas.getAllByText('Carrier surcharge')[0]).toBeVisible();
    // One fold per Traveler type, all open. Folding one leaves the other and the total.
    await expect(canvasElement.querySelectorAll('details[open]')).toHaveLength(2);
  },
});

export const AgentInteraction = meta.story({
  tags: ['!dev', '!autodocs'],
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
    // Every tax is its own line as sent: no Taxes row and no info button.
    await expect(canvas.queryByRole('button', { name: 'Tax details' })).toBeNull();
    await expect(canvas.getAllByText('Carrier surcharge')[0]).toBeVisible();
    // One fold per Traveler type, all open. Folding one leaves the other and the total.
    await expect(canvasElement.querySelectorAll('details[open]')).toHaveLength(2);
    const adult = canvas.getByText('ADT × 2').closest('summary')!;
    await userEvent.click(adult);
    await waitFor(() => expect(canvasElement.querySelectorAll('details[open]')).toHaveLength(1));
    await expect(canvas.getByText('Total')).toBeVisible();
    await userEvent.click(adult);
    await expect(canvasElement.querySelectorAll('details[open]')).toHaveLength(2);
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

export const MixedCurrencyTaxes = meta.story({
  args: { breakdown: mixedCurrencyTaxes.breakdown, total: mixedCurrencyTaxes.total },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectEveryAmountShown(canvasElement, mixedCurrencyTaxes);
    await expect(canvas.queryByRole('button', { name: 'Tax details' })).toBeNull();
  },
});

export const MixedCurrencyTaxesOpen = meta.story({
  tags: ['!dev', '!autodocs'],
  args: { breakdown: mixedCurrencyTaxes.breakdown, total: mixedCurrencyTaxes.total },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectEveryAmountShown(canvasElement, mixedCurrencyTaxes);
    await userEvent.click(canvas.getByText('1 adult').closest('summary')!);
    // Euro and dollars cannot be added: each tax shows as sent, with no Taxes row.
    await expect(canvas.getByText('Departure tax')).toBeVisible();
    await expect(canvas.getByText('$25.00')).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Tax details' })).toBeNull();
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
    await expectNoOverflow(canvasElement);
  },
});

/** Most content: every field filled, longest text. Agent view, so nothing is folded. */
export const MaxContent = meta.story({
  args: { breakdown: maxContent.breakdown, total: maxContent.total },
  globals: { audience: 'agent' },
  play: async ({ canvasElement }) => {
    await expectEveryAmountShown(canvasElement, maxContent);
    await expectNoOverflow(canvasElement);
  },
});

/** Most content at phone width. */
export const Mobile = meta.story({
  args: { breakdown: maxContent.breakdown, total: maxContent.total },
  parameters: { frame: { width: '20rem' } },
  globals: { audience: 'traveler' },
  play: async ({ canvasElement }) => {
    await expectEveryAmountShown(canvasElement, maxContent);
    await expectNoOverflow(canvasElement);
  },
});

/** Least content: the provider sent a total and nothing else. */
export const MinContent = meta.story({
  args: { breakdown: undefined, total: totalOnly.total },
  play: async ({ canvasElement }) => {
    await expectEveryAmountShown(canvasElement, totalOnly);
    await expect(canvasElement.querySelector('details')).toBeNull();
  },
});
