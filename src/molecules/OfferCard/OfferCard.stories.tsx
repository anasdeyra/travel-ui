import type { FlightOffer } from '@travel-ui/core';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { availability, instants, legs, money, offers } from '../../fixtures';
import { offerCardLocales } from './OfferCard.messages';
import { OfferCard } from './OfferCard';

// Derived from the shared fixtures, so a model change fails to compile here too.
const { baggage: _bags, ...basicNoBaggage } = offers.basic;
const data = {
  limited: { ...offers.basic, id: 'off-limited', availability: availability.limited1 },
  onRequest: { ...offers.basic, id: 'off-on-request', availability: availability.onRequest },
  codeshare: { ...offers.basic, id: 'off-codeshare', legs: [legs.nonstop] },
  noBaggage: basicNoBaggage,
  // Repriced from USD to EUR: the two prices have no order, so the notice is the neutral "Price changed".
  otherCurrency: { ...offers.repricedUp, id: 'off-repriced-currency', previousPrice: money.usdBefore },
  // Repriced and past its expiry: expired wins (ADR 0008 precedence).
  expiredAndRepriced: { ...offers.repricedUp, id: 'off-expired-repriced', expiresAt: instants.atExpiry },
  // Sold out and past its expiry: sold out wins.
  soldOutAndExpired: { ...offers.basic, id: 'off-sold-out-expired', availability: availability.soldOut },
} satisfies Record<string, FlightOffer>;

// The live story steps through these: bookable, repriced up, then sold out.
const steps: readonly FlightOffer[] = [offers.basic, offers.repricedUp, { ...offers.repricedUp, availability: availability.soldOut }];

const meta = preview.meta({
  title: 'Molecules/OfferCard',
  tags: ['status:in-progress'],
  component: OfferCard,
  // Relative logoBaseUrl: GitHub Pages serves Storybook under a sub-path, so '/carriers/' would 404 there.
  args: { locale: 'en', logoBaseUrl: 'carriers/', offer: offers.basic, now: instants.beforeExpiry, onSelectOffer: fn() },
  parameters: { messages: offerCardLocales },
});

/** The 375 px phone width of NFR-A1/A5: the card wraps and never scrolls sideways. */
const phone = (Story: () => ReactElement) => (
  <div style={{ inlineSize: 'min(100%, 375px)' }}>
    <Story />
  </div>
);

const parts = (canvas: HTMLElement) => {
  const card = canvas.querySelector<HTMLElement>('.tui-offer-card')!;
  return {
    card,
    region: card.querySelector<HTMLElement>('.tui-offer-card__pricing')!,
    notice: card.querySelector<HTMLElement>('.tui-offer-card__notice')!,
    button: card.querySelector<HTMLButtonElement>('.tui-offer-card__select'),
    stripe: () => getComputedStyle(card, '::before'),
  };
};

const count = (text: string, part: string) => text.split(part).length - 1;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Trusted key presses (see LegSummary.stories). Absent outside the test run, where the caller skips the check. */
async function browser() {
  if (import.meta.env.MODE !== 'test') return undefined;
  return (await import('vitest/browser')).userEvent;
}

export const Default = meta.story({
  decorators: [phone],
  play: async ({ canvasElement, args }) => {
    const { card, region, notice, button, stripe } = parts(canvasElement);
    await expect(card.dataset['state']).toBe('bookable');
    await expect(card).not.toHaveAttribute('data-reprice');
    // One region, the pricing block, holding the price and the badge and nothing static.
    await expect(card.querySelectorAll('[role=status],[aria-live]')).toHaveLength(1);
    await expect(region).toHaveTextContent(/^€1,234\.50 Available$/);
    await expect(region.contains(button)).toBe(false);
    // The button is described by the region: its price and state tell one Select from the next.
    await expect(button!.getAttribute('aria-describedby')).toBe(region.id);
    await expect(button).toHaveAccessibleDescription('€1,234.50 Available');
    await expect(notice).toBeEmptyDOMElement();
    await expect(within(card).getByText('Total for 3 travelers')).toBeInTheDocument();
    await expect(within(card).getByText('Standard')).toBeInTheDocument();
    await expect(card.querySelectorAll('.tui-offer-card__legs > li .tui-leg-summary')).toHaveLength(1);
    await expect(card.querySelector('.tui-baggage-allowance')).toHaveTextContent('1 carry-on bag');
    // No stripe while bookable (`1 1` computes to `1`); it moves on scale only (NFR-M1).
    await expect(stripe().scale).toBe('1 0');
    await expect(stripe().transitionProperty).toBe('scale, background-color');
    // NFR-A3 target size, and the click hands the Offer back.
    await expect(button!.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
    await expect(button).not.toHaveAttribute('aria-pressed');
    await userEvent.click(button!);
    await expect(args.onSelectOffer).toHaveBeenCalledWith(offers.basic);
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  },
});

export const RepricedUp = meta.story({
  args: { offer: offers.repricedUp },
  play: async ({ canvasElement }) => {
    const { card, region, stripe } = parts(canvasElement);
    await expect(card.dataset['state']).toBe('repriced');
    await expect(card.dataset['reprice']).toBe('up');
    // Notice, previous price, new price, badge: in that order, in the one region.
    await expect(region).toHaveTextContent('Price went up Previous price €1,234.50 €1,299.00 Only 2 left');
    await expect(stripe().scale).toBe('1');
    await expect(getComputedStyle(region.querySelector('.tui-price__value')!).color).toBe(stripe().backgroundColor);
  },
});

export const RepricedDown = meta.story({
  args: { offer: offers.repriced },
  play: async ({ canvasElement }) => {
    const { card, region } = parts(canvasElement);
    await expect(card.dataset['reprice']).toBe('down');
    await expect(region).toHaveTextContent('Price went down Previous price $449.00 $389.00 Only 3 left');
  },
});

export const RepricedOtherCurrency = meta.story({
  args: { offer: data.otherCurrency },
  play: async ({ canvasElement }) => {
    const { card, region } = parts(canvasElement);
    // USD to EUR has no up or down: a neutral notice, and the price keeps its normal colour.
    await expect(card.dataset['reprice']).toBe('changed');
    await expect(region).toHaveTextContent('Price changed Previous price $449.00 €1,299.00');
  },
});

export const SoldOut = meta.story({
  args: { offer: offers.soldOut },
  play: async ({ canvasElement, args }) => {
    const { card, region, notice, button, stripe } = parts(canvasElement);
    await expect(card.dataset['state']).toBe('soldOut');
    await expect(region).toHaveTextContent(/^¥12,000 Sold out$/);
    await expect(button).toHaveAccessibleDescription('¥12,000 Sold out');
    await expect(notice).toBeEmptyDOMElement();
    await expect(stripe().scale).toBe('1');
    // aria-disabled, not disabled: still focusable, and a click does nothing.
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button!.disabled).toBe(false);
    const calls = (args.onSelectOffer as ReturnType<typeof fn>).mock.calls.length;
    await userEvent.click(button!);
    await expect(args.onSelectOffer).toHaveBeenCalledTimes(calls);
  },
});

export const Expired = meta.story({
  args: { now: instants.atExpiry },
  play: async ({ canvasElement }) => {
    const { card, region, button } = parts(canvasElement);
    await expect(card.dataset['state']).toBe('expired');
    // The Price atom says "Expired"; the badge is moot and left out.
    await expect(region).toHaveTextContent('€1,234.50 Expired');
    await expect(region.querySelector('.tui-availability-badge')).toBeNull();
    await expect(button).toHaveAttribute('aria-disabled', 'true');
  },
});

export const ExpiredAndRepriced = meta.story({
  args: { offer: data.expiredAndRepriced, now: instants.atExpiry },
  play: async ({ canvasElement }) => {
    const { card, region } = parts(canvasElement);
    await expect(card.dataset['state']).toBe('expired');
    await expect(card).not.toHaveAttribute('data-reprice');
    await expect(region).toHaveTextContent('€1,299.00 Expired');
  },
});

export const SoldOutAndExpired = meta.story({
  args: { offer: data.soldOutAndExpired, now: instants.atExpiry },
  play: async ({ canvasElement }) => {
    const { card, region } = parts(canvasElement);
    await expect(card.dataset['state']).toBe('soldOut');
    await expect(region).toHaveTextContent('€1,234.50 Sold out');
  },
});

export const StateChanges = meta.story({
  // Story code may hold state: the card itself has none. "Next state" steps the Offer; "Toggle selected" re-renders the
  // card with the same Offer and `now`.
  render: function Render(args) {
    const [step, setStep] = useState(0);
    const [selected, setSelected] = useState(false);
    return (
      <div style={{ display: 'grid', gap: 'var(--tui-space-3)', inlineSize: 'min(100%, 375px)' }}>
        <div style={{ display: 'flex', gap: 'var(--tui-space-2)' }}>
          <button type="button" onClick={() => setStep((s) => (s + 1) % steps.length)}>
            Next state
          </button>
          <button type="button" onClick={() => setSelected((s) => !s)}>
            Toggle selected
          </button>
        </div>
        <OfferCard {...args} loading={false} offer={steps[step]!} selected={selected} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const { card, region, button, stripe } = parts(canvasElement);
    const next = canvas.getByRole('button', { name: 'Next state' });
    await expect(card.querySelectorAll('[role=status],[aria-live]')).toHaveLength(1);
    let mutations = 0;
    const observer = new MutationObserver((records) => (mutations += records.length));
    observer.observe(region, { subtree: true, childList: true, characterData: true, attributes: true });

    // Bookable to repriced up: the region changes, and says the new price and the notice exactly once.
    await userEvent.click(next);
    await expect(card.dataset['state']).toBe('repriced');
    await expect(count(region.textContent!, 'Price went up')).toBe(1);
    await expect(count(region.textContent!, '€1,299.00')).toBe(1);
    await wait(50);
    await expect(mutations).toBeGreaterThan(0);
    // The stripe grows in, and ends fully drawn.
    await wait(600);
    await expect(stripe().scale).toBe('1');

    // Same Offer, same `now`: the card re-renders (it is selected now) and the region does not change.
    mutations = 0;
    await userEvent.click(canvas.getByRole('button', { name: 'Toggle selected' }));
    await expect(card).toHaveAttribute('data-selected');
    await wait(50);
    await expect(mutations + observer.takeRecords().length).toBe(0);

    // Sold out while the Select button has focus: focus stays on it, now aria-disabled.
    button!.focus();
    // A programmatic click: it does not move focus the way a pointer click on "Next state" would.
    next.click();
    await waitFor(() => expect(card.dataset['state']).toBe('soldOut'));
    await expect(count(region.textContent!, 'Sold out')).toBe(1);
    await expect(count(region.textContent!, 'Price went up')).toBe(0);
    await expect(document.activeElement).toBe(button);
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    observer.disconnect();
    // Let the stripe colour settle before the axe pass.
    await wait(600);
  },
});

export const LimitedAvailability = meta.story({
  args: { offer: data.limited },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).region).toHaveTextContent('€1,234.50 Only 1 left');
  },
});

export const OnRequest = meta.story({
  args: { offer: data.onRequest },
  play: async ({ canvasElement }) => {
    const { region, button } = parts(canvasElement);
    await expect(region).toHaveTextContent('€1,234.50 On request');
    // On request is still bookable.
    await expect(button).not.toHaveAttribute('aria-disabled');
  },
});

export const RoundTrip = meta.story({
  args: { offer: offers.roundTrip },
  play: async ({ canvasElement }) => {
    const { card } = parts(canvasElement);
    await expect(card.querySelectorAll('.tui-leg-summary')).toHaveLength(2);
    // Out and back between the same airports: no open-jaw chip.
    await expect(card.querySelector('.tui-offer-card__chip')).toBeNull();
  },
});

export const OpenJaw = meta.story({
  args: { offer: offers.openJaw },
  play: async ({ canvasElement }) => {
    const { card } = parts(canvasElement);
    await expect(card.querySelectorAll('.tui-leg-summary')).toHaveLength(2);
    await expect(card.querySelector('.tui-offer-card__chip')).toHaveTextContent('Open-jaw');
  },
});

export const Codeshare = meta.story({
  args: { offer: data.codeshare },
  play: async ({ canvasElement }) => {
    // LegSummary keeps the operating carrier on the collapsed row (14 CFR 257.5).
    await expect(parts(canvasElement).card.querySelector('.tui-leg-summary__operated')).toHaveTextContent('Operated by Japan Airlines');
  },
});

export const NoBaggageInfo = meta.story({
  args: { offer: data.noBaggage },
  play: async ({ canvasElement }) => {
    // No allowance sent: nothing shown, never "No bags included".
    await expect(parts(canvasElement).card.querySelector('.tui-baggage-allowance')).toBeNull();
  },
});

export const Selected = meta.story({
  args: { selected: true },
  play: async ({ canvasElement }) => {
    const { card, button } = parts(canvasElement);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(card).toHaveAttribute('data-selected');
    await expect(getComputedStyle(card).borderTopColor).toBe(getComputedStyle(button!).backgroundColor);
  },
});

export const NoAction = meta.story({
  args: { onSelectOffer: undefined },
  play: async ({ canvasElement }) => {
    const { card } = parts(canvasElement);
    await expect(card.querySelector('button:not(summary)')).toBeNull();
    // The region is still there, so a later reprice is still announced.
    await expect(card.querySelectorAll('[role=status]')).toHaveLength(1);
  },
});

export const KeyboardSelect = meta.story({
  play: async ({ canvasElement, args }) => {
    const { card, button } = parts(canvasElement);
    const keys = await browser();
    if (!keys) return;
    // Tab order: the Leg row, then the Select button.
    card.querySelector<HTMLElement>('summary')!.focus();
    await keys.keyboard('{Tab}');
    await expect(document.activeElement).toBe(button);
    await expect(button!.matches(':focus-visible')).toBe(true);
    await expect(getComputedStyle(button!).outlineStyle).toBe('solid');
    const before = (args.onSelectOffer as ReturnType<typeof fn>).mock.calls.length;
    await keys.keyboard('{Enter}');
    await keys.keyboard(' ');
    await expect(args.onSelectOffer).toHaveBeenCalledTimes(before + 2);
  },
});

export const ReducedMotion = meta.story({
  args: { offer: offers.repricedUp },
  globals: { motion: 'reduce' },
  play: async ({ canvasElement }) => {
    const { notice, stripe } = parts(canvasElement);
    // Spatial motion is gone (stripe scale, notice slide); the colour crossfades stay short.
    await expect(stripe().transitionDuration).toBe('0s, 0.1s');
    await expect(getComputedStyle(notice).transitionDuration).toBe('0.1s, 0s, 0.1s');
    await expect(stripe().scale).toBe('1');
  },
});

export const RTL = meta.story({
  args: { offer: offers.repricedUp, selected: true },
  decorators: [phone],
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { card, region, button, stripe } = parts(canvasElement);
    await expect(getComputedStyle(card).direction).toBe('rtl');
    await expect(region).toHaveTextContent('ارتفع السعر');
    await expect(button).toHaveTextContent('اختيار');
    // The stripe sits on the inline start, the right in rtl.
    await expect(stripe().right).toBe('0px');
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  },
});

export const LongTranslatedStrings = meta.story({
  args: { offer: offers.openJaw, selected: true },
  decorators: [phone],
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => {
    const { card, button } = parts(canvasElement);
    await expect(within(card).getByText('Gesamtpreis für 3 Reisende')).toBeInTheDocument();
    await expect(card.querySelector('.tui-offer-card__chip')).toHaveTextContent('Gabelflug');
    await expect(button).toHaveTextContent('Auswählen');
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  },
});

export const Japanese = meta.story({
  args: { offer: offers.repricedUp },
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => {
    const { card, region } = parts(canvasElement);
    await expect(region).toHaveTextContent('価格が上がりました');
    await expect(within(card).getByText('旅行者3名の合計')).toBeInTheDocument();
  },
});

export const Dark = meta.story({
  args: { offer: offers.repricedUp },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // Text, warning, accent and border contrast is checked by axe (a11y test: 'error').
    await expect(parts(canvasElement).card.dataset['state']).toBe('repriced');
  },
});

export const SoldOutDark = meta.story({
  args: { offer: offers.soldOut },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).button).toHaveAttribute('aria-disabled', 'true');
  },
});

export const Loading = meta.story({
  args: { loading: true, offer: undefined },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { card } = parts(canvasElement);
    await expect(card.querySelectorAll('[role=status],[aria-live]')).toHaveLength(0);
    await expect(card).toHaveAttribute('aria-busy', 'true');
    await expect(card.dataset['state']).toBe('loading');
    await expect(card.querySelector('.tui-visually-hidden')).toHaveTextContent('Loading…');
    await expect(card.querySelector('.tui-offer-card__placeholder')).toHaveAttribute('aria-hidden', 'true');
    // No animation: a static bone (ADR 0010).
    const bone = card.querySelector<HTMLElement>('.tui-offer-card__bone')!;
    await expect(getComputedStyle(bone).animationName).toBe('none');
    await expect(card.querySelector('button')).toBeNull();
  },
});

export const LoadingToLoaded = meta.story({
  // The harness button flips `loading`; the card keeps its height, and the price region mounts with the price and no notice.
  render: function Render(args) {
    const [loading, setLoading] = useState(true);
    return (
      <div style={{ display: 'grid', gap: 'var(--tui-space-3)', inlineSize: 'min(100%, 375px)' }}>
        <button type="button" onClick={() => setLoading((l) => !l)}>
          Toggle loading
        </button>
        {loading ? <OfferCard {...args} loading offer={undefined} /> : <OfferCard {...args} loading={false} offer={offers.basic} />}
      </div>
    );
  },
  play: async ({ canvasElement, canvas }) => {
    const before = parts(canvasElement).card.getBoundingClientRect().height;
    await expect(canvasElement.querySelectorAll('[role=status]')).toHaveLength(0);
    await userEvent.click(canvas.getByRole('button', { name: 'Toggle loading' }));
    const { card, region, notice } = parts(canvasElement);
    await expect(card).not.toHaveAttribute('aria-busy');
    await expect(Math.abs(card.getBoundingClientRect().height - before)).toBeLessThanOrEqual(1);
    await expect(canvasElement.querySelectorAll('[role=status]')).toHaveLength(1);
    await expect(region).toHaveTextContent(/^€1,234\.50 Available$/);
    await expect(notice).toBeEmptyDOMElement();
  },
});
