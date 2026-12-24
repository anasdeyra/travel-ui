import { expect, fireEvent, fn, userEvent, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { FlightOfferCard } from './FlightOfferCard';
import { expectNoOverflow } from './checks';
import {
  bagsNotSent,
  expired,
  freeRules,
  manyBags,
  maxContent,
  mixedAirlines,
  multiCity,
  notIncluded,
  onRequest,
  oneWay,
  overnightStop,
  repriced,
  risky,
  roundTrip,
  soldOut,
} from './fixtures';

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
  for (const text of [/Operated by/, '€1,022.00', '3 seats left', 'Changes for a fee', 'No refund']) {
    await expect(canvas.getByText(text)).toBeVisible();
  }
  // Bags and Amenities show as shapes beside the price, risks on their Stop; the words are each button's name.
  for (const name of ['1 carry-on · No checked bag · varies', /^No Wi-Fi .* varies$/, 'Self-transfer · Short connection · Change of airport']) {
    await expect(canvas.getByRole('button', { name })).toBeVisible();
  }
  // The brand name and both rules fit in two rows.
  const fare = canvasElement.querySelector<HTMLElement>('.tui-fo-fare')!;
  // The cabin is on the fare line, marked when flights differ.
  await expect(fare).toHaveTextContent('Economy varies');
  await expect(fare.offsetHeight).toBeLessThan(parseFloat(getComputedStyle(fare).lineHeight) * 2.5);
};

/** The fold starts closed, so the overflow checks open it first. */
const expectNoOverflowOpen = async (canvasElement: HTMLElement) => {
  await userEvent.click(within(canvasElement).getByRole('button', { name: 'Flight details' }));
  // Let the fold finish growing: axe misreads the colours of half-clipped text.
  await Promise.all(canvasElement.getAnimations({ subtree: true }).map((a) => a.finished));
  await expectNoOverflow(canvasElement);
};

/** One airline on every flight: one logo, one name, above the Legs. */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelectorAll('.tui-fo-top .tui-fo-logo')).toHaveLength(1);
    // Two Legs fill the left column, so bags and Amenities stay beside the price.
    await expect(canvasElement.querySelector('.tui-fo-main .tui-fo-summary')).toBeNull();
    await expect(canvasElement.querySelector('.tui-fo-brand')).toHaveTextContent('United Airlines·Economy Standard');
    await expect(canvas.getAllByRole('button', { name: '1 carry-on · 2 checked bags' })).not.toHaveLength(0);
    await expect(canvas.getAllByRole('button', { name: /^Paid Wi-Fi · Free meal or snack/ })[0]).toBeVisible();
  },
});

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
    await userEvent.hover(canvas.getByRole('button', { name: /Self-transfer/ }));
    const list = canvasElement.querySelector<HTMLElement>('.tui-fo-risk-list')!;
    for (const text of ['NRT→HND', 'Self-transfer', 'Short connection', 'Change of airport']) await expect(within(list).getByText(text)).toBeVisible();
    // A finger lifting after a tap is not the pointer moving away: the tip stays.
    fireEvent.pointerOut(canvas.getByRole('button', { name: /Self-transfer/ }), { pointerType: 'touch', relatedTarget: canvasElement });
    await new Promise((done) => setTimeout(done, 300));
    await expect(list).toBeVisible();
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
    const cabin = buy.getByRole('button', { name: /Wi-Fi/ });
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
    // The airport change shows on the closed card.
    await expect(canvasElement.querySelector('.tui-fo-stops')).toHaveTextContent('1 stop · NRT→HND');
  },
});

export const OneWayNonstop = meta.story({
  args: { offer: oneWay },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.tui-fo-leg')).toHaveLength(1);
    await expect(canvasElement.querySelector('.tui-fo-stops')).toHaveTextContent('Nonstop');
    // On a wide card, bags and Amenities sit under the Leg, not beside the price.
    await expect(canvasElement.querySelector('.tui-fo-main .tui-fo-summary')).toBeVisible();
    await expect(canvasElement.querySelector('.tui-fo-buy .tui-fo-summary')).not.toBeVisible();
  },
});

export const MultiCity = meta.story({
  args: { offer: multiCity },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.tui-fo-leg')).toHaveLength(3);
    await expect(canvasElement.querySelector('.tui-flight-offer')).toHaveAttribute('aria-label', 'LAX–NRT, NRT–BKK, BKK–HND, €1,022.00');
  },
});

/** Different airlines: no airline header, each Leg starts with its logo, the fare family moves to the fare line. */
export const MixedAirlines = meta.story({
  args: { offer: mixedAirlines },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.tui-fo-brand')).toBeNull();
    await expect(canvasElement.querySelectorAll('.tui-fo-top .tui-fo-leg .tui-fo-logo')).toHaveLength(2);
    const top = within(canvasElement.querySelector<HTMLElement>('.tui-fo-top')!);
    for (const text of ['Air France', 'Emirates']) await expect(top.getByText(text)).toBeVisible();
    await expect(canvasElement.querySelector('.tui-fo-fare')).toHaveTextContent('Economy Standard');
  },
});

export const OvernightConnection = meta.story({
  args: { offer: overnightStop },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Overnight connection' })).toBeVisible();
    await expect(canvasElement.querySelector('.tui-fo-top sup')).toHaveTextContent('+2');
  },
});

export const Repriced = meta.story({
  args: { offer: repriced },
  play: async ({ canvasElement }) => {
    // A coloured arrow on screen, the words for screen readers.
    const price = canvasElement.querySelector('.tui-fo-price')!;
    await expect(price).toHaveAttribute('data-moved', 'up');
    // The arrow leads the amount.
    await expect(price.textContent).toMatch(/^↑ .*€/);
    await expect(within(canvasElement).getByText('Price went up')).toHaveClass('tui-visually-hidden');
  },
});

export const OnRequest = meta.story({
  args: { offer: onRequest },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('On request')).toBeVisible();
    await expect(within(canvasElement).getByRole('button', { name: 'Select' })).toBeEnabled();
  },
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

export const FreeChangesAndRefund = meta.story({
  args: { offer: freeRules },
  play: async ({ canvasElement }) => {
    const fare = within(canvasElement.querySelector<HTMLElement>('.tui-fo-fare')!);
    for (const text of ['Free changes', 'Free refund']) await expect(fare.getByText(text)).toHaveAttribute('data-rule', 'included');
  },
});

/** One flight sent no bags: the closed card claims none, for either way. */
export const BagsNotSent = meta.story({
  args: { offer: bagsNotSent },
  play: async ({ canvasElement }) => {
    const summary = within(canvasElement.querySelector<HTMLElement>('.tui-fo-summary')!);
    await expect(summary.queryByRole('button', { name: /bag|carry-on/ })).toBeNull();
    // The flight that sent them still lists them in the fold.
    const fold = within(canvasElement.querySelector<HTMLElement>('.tui-fo-fold')!);
    await expect(fold.getAllByRole('button', { name: /checked bag/, hidden: true })).toHaveLength(1);
  },
});

/** Beside the price, counted bags overlap: two icons at most, then "+". */
export const ManyBags = meta.story({
  args: { offer: manyBags },
  play: async ({ canvasElement }) => {
    const bags = within(canvasElement.querySelector<HTMLElement>('.tui-fo-summary')!).getByRole('button', { name: '2 carry-ons · 4 checked bags' });
    await expect(bags.querySelectorAll('.tui-icon')).toHaveLength(4);
    await expect(bags.querySelectorAll('.tui-spec-more')).toHaveLength(1);
  },
});

/** The two empty slots, filled with the app's own content. */
export const Slots = meta.story({
  args: {
    badges: <span>Cheapest</span>,
    actions: <button type="button">Save</button>,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Cheapest')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Save' })).toBeVisible();
  },
});

/** Most content: three Legs on three airlines. */
export const MaxContent = meta.story({
  args: { offer: maxContent },
  globals: { audience: 'agent' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('.tui-fo-top .tui-fo-leg .tui-fo-logo')).toHaveLength(3);
    await expectNoOverflow(canvasElement);
  },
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
  globals: { audience: 'traveler' },
  play: async ({ canvasElement }) => {
    await expectNoOverflow(canvasElement);
    // A time never breaks between its digits and AM or PM.
    for (const time of canvasElement.querySelectorAll('.tui-fo-time')) await expect(time.getClientRects()).toHaveLength(1);
    // Nor does a Stop wrap inside an airport code.
    for (const stop of canvasElement.querySelectorAll('.tui-fo-stops > span')) await expect(stop.scrollWidth).toBeLessThanOrEqual(stop.parentElement!.clientWidth);
  },
});

export const MobileOneAirline = meta.story({
  tags: ['!dev', '!autodocs'],
  parameters: { frame: { width: '20rem' } },
  globals: { audience: 'traveler' },
  play: async ({ canvasElement }) => {
    // The fare family leaves the airline row for the fare line, so the airline name keeps one line.
    const brand = canvasElement.querySelector<HTMLElement>('.tui-fo-brand')!;
    await expect(within(brand).getByText('Economy Standard')).not.toBeVisible();
    await expect(within(canvasElement.querySelector<HTMLElement>('.tui-fo-fare')!).getByText('Economy Standard')).toBeVisible();
    const name = within(brand).getByText('United Airlines');
    await expect(name.offsetHeight).toBeLessThan(parseFloat(getComputedStyle(name).lineHeight) * 1.5);
  },
});

export const MobileOpen = meta.story({
  tags: ['!dev', '!autodocs'],
  args: { offer: maxContent },
  parameters: { frame: { width: '20rem' } },
  globals: { audience: 'traveler' },
  play: async ({ canvasElement }) => expectNoOverflowOpen(canvasElement),
});
