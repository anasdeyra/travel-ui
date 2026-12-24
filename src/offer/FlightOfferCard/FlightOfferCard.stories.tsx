import { expect, fn, userEvent, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { FlightOfferCard } from './FlightOfferCard';
import { expectNoOverflow } from './checks';
import { expired, maxContent, minimalOffer, notIncluded, repriced, risky, roundTrip, soldOut } from './fixtures';

const meta = preview.meta({
  title: 'Offer/FlightOfferCard',
  component: FlightOfferCard,
  tags: ['status:accepted'],
  args: { locale: 'en', offer: roundTrip, logoBaseUrl: '/carriers/', onSelect: fn() },
  // Real use: a results column. The component draws its own card.
  parameters: { audience: true, frame: { width: '48rem' } },
});

/** Risks, bags and fare rules show with the fold closed or open, in both views (FR-U4). */
const expectSummary = async (canvasElement: HTMLElement) => {
  const canvas = within(canvasElement.querySelector<HTMLElement>('.tui-fo-top')!);
  for (const text of [/Operated by/, '€1,022.00', 'Changes for a fee', 'No refund']) {
    await expect(canvas.getByText(text)).toBeVisible();
  }
  // Bags, cabin, Amenities and risks show as shapes beside the price; the words are each group's name.
  for (const name of ['1 carry-on · No checked bag', /^Economy · No Wi-Fi/, 'Self-transfer · Short connection · Change of airport · 3 seats left']) {
    await expect(canvas.getByRole('button', { name })).toBeVisible();
  }
  // The brand name and both rules fit in two rows.
  const fare = canvasElement.querySelector<HTMLElement>('.tui-fo-fare')!;
  await expect(fare.offsetHeight).toBeLessThan(parseFloat(getComputedStyle(fare).lineHeight) * 2.5);
};

/** The fold starts closed, so the overflow checks open it first. */
const expectNoOverflowOpen = async (canvasElement: HTMLElement) => {
  await userEvent.click(within(canvasElement).getByRole('button', { name: 'Flight details' }));
  // Let the fold finish growing: axe misreads the colours of half-clipped text.
  await Promise.all(canvasElement.getAnimations({ subtree: true }).map((a) => a.finished));
  await expectNoOverflow(canvasElement);
};

export const Traveler = meta.story({
  args: { audience: 'traveler', offer: risky },
  play: async ({ canvasElement }) => {
    await expectSummary(canvasElement);
    await expect(canvasElement.querySelector<HTMLDetailsElement>('.tui-fo-details')!.open).toBe(false);
  },
});

export const TravelerInteraction = meta.story({
  tags: ['!dev', '!autodocs'],
  args: { audience: 'traveler', offer: risky },
  play: async ({ canvasElement, args }) => {
    await expectSummary(canvasElement);
    const canvas = within(canvasElement);
    const details = canvasElement.querySelector<HTMLDetailsElement>('.tui-fo-details')!;
    await expect(details.open).toBe(false);
    await userEvent.click(canvas.getByRole('button', { name: 'Flight details' }));
    await expect(details.open).toBe(true);
    await expect(canvas.getByRole('button', { name: 'Flight details' })).toHaveAttribute('aria-expanded', 'true');
    // Hover says which Leg the risks are on, and lists each flight behind the lowest value.
    const buy = within(canvasElement.querySelector<HTMLElement>('.tui-fo-buy')!);
    await userEvent.hover(buy.getByRole('button', { name: /Self-transfer/ }));
    const list = canvasElement.querySelector<HTMLElement>('.tui-fo-risk-list')!;
    for (const text of ['LAX–KIX', 'Self-transfer', 'Short connection', 'Change of airport', '3 seats left']) await expect(within(list).getByText(text)).toBeVisible();
    const bagGroup = buy.getByRole('button', { name: /carry-on/ });
    await userEvent.hover(bagGroup);
    // The tip has a title, then one row per bag under each flight's route.
    const tip = canvasElement.ownerDocument.getElementById(bagGroup.getAttribute('aria-describedby')!)!;
    await expect(within(tip).getByText('Bags per traveler')).toBeVisible();
    // Flights with the same bags share one heading.
    await expect(within(tip).getByText('LAX–NRT · NRT–LAX')).toBeVisible();
    await expect(within(tip).getAllByText('No checked bag')[0]).toBeVisible();
    await userEvent.unhover(bagGroup);
    // Amenities are one summary for the whole Offer: no flight routes, and the rows that differ are tagged.
    const cabin = buy.getByRole('button', { name: /Economy/ });
    await userEvent.hover(cabin);
    const summary = canvasElement.ownerDocument.getElementById(cabin.getAttribute('aria-describedby')!)!;
    await expect(within(summary).getAllByText('varies')[0]).toBeVisible();
    await expect(summary.textContent).not.toMatch(/HND|LAX|NRT/);
    await userEvent.unhover(cabin);
    await userEvent.click(canvas.getByRole('button', { name: 'Flight details' }));
    await expect(details.open).toBe(false);
    await userEvent.click(canvas.getByRole('button', { name: 'Select' }));
    await expect(args.onSelect).toHaveBeenCalledWith(risky);
  },
});

export const Agent = meta.story({
  args: { audience: 'agent', offer: risky },
  play: async ({ canvasElement }) => {
    await expectSummary(canvasElement);
    await expect(canvasElement.querySelector<HTMLDetailsElement>('.tui-fo-details')!.open).toBe(false);
    await expect(canvasElement.textContent).toContain('UA 0032, UA 7975');
  },
});

export const RoundTrip = meta.story({
  args: {
    badges: <span>Cheapest</span>,
    actions: <button type="button">Save</button>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Cheapest')).toBeVisible();
    await expect(canvas.getAllByRole('button', { name: '1 carry-on · 2 checked bags' })).not.toHaveLength(0);
    await expect(canvas.getByText('Flex')).toBeVisible();
    await expect(canvas.getAllByRole('button', { name: /^Economy · Paid Wi-Fi · Free meal or snack/ })[0]).toBeVisible();
  },
});

export const Repriced = meta.story({
  args: { offer: repriced },
  play: async ({ canvasElement }) => expect(within(canvasElement).getByText('Price went up')).toBeVisible(),
});

export const SoldOut = meta.story({
  args: { offer: soldOut },
  play: async ({ canvasElement }) => expect(within(canvasElement).getByRole('button', { name: 'Select' })).toBeDisabled(),
});

export const Expired = meta.story({
  args: { offer: expired, now: '2027-01-02T00:00:00Z' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Offer expired')).toBeVisible();
    await expect(within(canvasElement).getByRole('button', { name: 'Select' })).toBeDisabled();
  },
});

export const NotIncludedInTotal = meta.story({
  args: { offer: notIncluded },
  play: async ({ canvasElement }) => expect(within(canvasElement).getByText('Plus $25.00 not included')).toBeVisible(),
});

/** Most content, fold open. */
export const MaxContent = meta.story({
  args: { offer: maxContent },
  globals: { audience: 'agent' },
  play: async ({ canvasElement }) => expectNoOverflow(canvasElement),
});

export const MaxContentOpen = meta.story({
  tags: ['!dev', '!autodocs'],
  args: { offer: maxContent },
  globals: { audience: 'agent' },
  play: async ({ canvasElement }) => expectNoOverflowOpen(canvasElement),
});

/** Most content at phone width. */
export const Mobile = meta.story({
  args: { offer: maxContent },
  parameters: { frame: { width: '20rem' } },
  globals: { audience: 'agent' },
  play: async ({ canvasElement }) => expectNoOverflow(canvasElement),
});

export const MobileOpen = meta.story({
  tags: ['!dev', '!autodocs'],
  args: { offer: maxContent },
  parameters: { frame: { width: '20rem' } },
  globals: { audience: 'agent' },
  play: async ({ canvasElement }) => expectNoOverflowOpen(canvasElement),
});

/** Least content: nothing about bags, cabin or rules was sent, so nothing is claimed. */
export const MinContent = meta.story({
  args: { offer: minimalOffer, logoBaseUrl: undefined, onSelect: undefined },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.textContent).not.toMatch(/bag|carry-on|refund/i);
    await expect(within(canvasElement).queryByRole('button', { name: 'Select' })).toBeNull();
    await expectNoOverflow(canvasElement);
  },
});
