import { formatMoney, formatPlaceLocalTime } from '@travel-ui/core';
import type { RoomOffer } from '@travel-ui/core';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { expect, fn, userEvent, waitFor } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { availability, rooms } from '../../fixtures';
import { RoomOption } from './RoomOption';
import type { RoomOptionProps } from './RoomOption';
import { roomOptionLocales } from './RoomOption.messages';

// The refundable room with no stock pressure: the plain case. `rooms.refundable` itself is the limited-availability case.
const available: RoomOffer = { ...rooms.refundable, availability: availability.available };
const { rating: _rating, ...withoutRating } = rooms.refundable;
const NOW = '2026-12-10T10:00:00Z';

const meta = preview.meta({
  title: 'Molecules/RoomOption',
  tags: ['status:in-progress'],
  component: RoomOption,
  args: { locale: 'en', offer: available, onSelectOffer: fn() },
  parameters: { messages: roomOptionLocales },
});

/** The 375 px phone width of NFR-A1/A5. */
const phone = (Story: () => ReactElement) => (
  <div style={{ inlineSize: 'min(100%, 375px)' }}>
    <Story />
  </div>
);

const parts = (canvas: HTMLElement) => {
  const card = canvas.querySelector<HTMLElement>('.tui-room-option')!;
  return {
    card,
    pricing: card.querySelector<HTMLElement>('.tui-room-option__pricing')!,
    notice: card.querySelector<HTMLElement>('.tui-room-option__notice')!,
    price: card.querySelector<HTMLElement>('.tui-price')!,
    select: card.querySelector<HTMLButtonElement>('.tui-room-option__select'),
    notes: Array.from(card.querySelectorAll('.tui-room-option__note')).map((n) => n.textContent ?? ''),
    cancellation: card.querySelector('.tui-room-option__cancellation'),
    board: card.querySelector('.tui-room-option__board'),
    live: card.querySelectorAll('[role=status],[aria-live]'),
  };
};
const jpy = (amount: string) => ({ amount, currency: 'JPY' });
const count = (text: string, part: string) => text.split(part).length - 1;

export const Default = meta.story({
  play: async ({ canvasElement, args }) => {
    const { card, price, select, notes, cancellation, board } = parts(canvasElement);
    await expect(card).toHaveTextContent('Deluxe Double Room');
    await expect(card).toHaveTextContent('1 double bed');
    await expect(card).toHaveTextContent('Sleeps 2');
    await expect(board).toHaveTextContent('Breakfast included');
    // The deadline is the hotel's Tokyo time, formatted by the same core helper, whatever zone the runner is in.
    const until = formatPlaceLocalTime(rooms.refundable.cancellation.freeUntil, 'dateTime', 'en')!;
    await expect(cancellation).toHaveTextContent(`Free cancellation until ${until}`);
    await expect(price).toHaveTextContent(formatMoney(rooms.refundable.price, 'en')!);
    await expect(notes).toContain(`${formatMoney(rooms.refundable.pricePerNight, 'en')} per night`);
    await expect(notes).toContain('Total for 3 nights');
    await expect(card).toHaveAttribute('data-state', 'bookable');
    await expect(card).not.toHaveAttribute('data-reprice');
    await expect(card).toHaveTextContent('Rated 8.6 out of 10');
    // Select is a native button, and `selected` was not passed: no aria-pressed.
    await expect(select).toHaveTextContent('Select');
    await expect(select).not.toHaveAttribute('aria-pressed');
    // The button is described by the pricing region: its price and state, so each Select in a list is distinct.
    await expect(select!.getAttribute('aria-describedby')).toBe(parts(canvasElement).pricing.id);
    await userEvent.click(select!);
    await expect(args.onSelectOffer).toHaveBeenCalledWith(args.offer);
  },
});

export const NonRefundable = meta.story({
  args: { offer: rooms.nonRefundable },
  play: async ({ canvasElement }) => {
    const { cancellation, board } = parts(canvasElement);
    await expect(cancellation).toHaveTextContent('Non-refundable');
    await expect(board).toHaveTextContent('Room only');
  },
});

// The provider states a deadline: the only case that says "Free cancellation".
export const FreeCancellationUntil = meta.story({
  play: async ({ canvasElement }) => {
    const until = formatPlaceLocalTime(rooms.refundable.cancellation.freeUntil, 'dateTime', 'en')!;
    await expect(parts(canvasElement).cancellation).toHaveTextContent(`Free cancellation until ${until}`);
  },
});

// Refundable with no deadline in the data: "Refundable" only. Free cancellation is never claimed from `refundable` alone.
export const RefundableNoDeadline = meta.story({
  args: { offer: { ...rooms.refundable, cancellation: { refundable: true } } },
  play: async ({ canvasElement }) => {
    const { cancellation } = parts(canvasElement);
    await expect(cancellation).toHaveTextContent(/^Refundable$/);
  },
});

export const RoomOnly = meta.story({
  args: { offer: { ...rooms.nonRefundable, board: 'roomOnly' } },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).board).toHaveTextContent('Room only');
  },
});

export const AllInclusive = meta.story({
  args: { offer: { ...rooms.nonRefundable, board: 'allInclusive' } },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).board).toHaveTextContent('All inclusive');
  },
});

// The accommodation tax is paid at the hotel in yen: shown apart from the euro total, never added to it.
export const LocalTaxOtherCurrency = meta.story({
  args: { offer: rooms.localTaxOtherCurrency },
  play: async ({ canvasElement }) => {
    const { price, notes, pricing } = parts(canvasElement);
    const tax = formatMoney(jpy('600'), 'en')!;
    await expect(price).toHaveTextContent(formatMoney(rooms.localTaxOtherCurrency.price, 'en')!);
    await expect(price).not.toHaveTextContent(tax);
    await expect(pricing).not.toHaveTextContent(tax);
    await expect(notes).toContain(`+ ${tax} Accommodation tax not included`);
  },
});

export const LimitedAvailability = meta.story({
  args: { offer: rooms.refundable },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).pricing).toHaveTextContent(`${formatMoney(rooms.refundable.price, 'en')} Only 1 left`);
  },
});

export const OnRequest = meta.story({
  args: { offer: { ...rooms.nonRefundable, availability: availability.onRequest } },
  play: async ({ canvasElement }) => {
    const { pricing, select } = parts(canvasElement);
    await expect(pricing).toHaveTextContent('On request');
    await expect(select).not.toHaveAttribute('aria-disabled');
  },
});

export const SoldOut = meta.story({
  args: { offer: rooms.soldOut },
  play: async ({ canvasElement, args }) => {
    const { card, pricing, select } = parts(canvasElement);
    await expect(card).toHaveAttribute('data-state', 'soldOut');
    await expect(pricing).toHaveTextContent('Sold out');
    // aria-disabled, not disabled: the button keeps focus and ignores the click.
    await expect(select).toHaveAttribute('aria-disabled', 'true');
    // The reason is in the description, read on focus.
    await expect(select).toHaveAccessibleDescription(/Sold out/);
    await expect(select).not.toBeDisabled();
    select!.focus();
    await userEvent.click(select!);
    await expect(args.onSelectOffer).not.toHaveBeenCalled();
    await expect(document.activeElement).toBe(select);
    await expect(getComputedStyle(card, '::before').scale).toMatch(/^1( 1)?$/);
  },
});

export const Repriced = meta.story({
  args: { offer: rooms.repriced },
  play: async ({ canvasElement }) => {
    const { card, notice, price, pricing, select } = parts(canvasElement);
    await expect(card).toHaveAttribute('data-state', 'repriced');
    await expect(card).toHaveAttribute('data-reprice', 'up');
    await expect(notice).toHaveTextContent('Price went up');
    await expect(price.querySelector('s')).toHaveTextContent(formatMoney(rooms.repriced.previousPrice, 'en')!);
    // Exact text, spaces included: the parts are announced with word breaks, never run together.
    await expect(pricing).toHaveTextContent(/^Price went up Previous price \S+ \S+ Only 1 left$/);
    await expect(select).toHaveAccessibleDescription(/^Price went up Previous price \S+ \S+ Only 1 left$/);
  },
});

export const RepricedDown = meta.story({
  args: { offer: { ...rooms.repriced, price: jpy('51000'), pricePerNight: jpy('17000') } },
  play: async ({ canvasElement }) => {
    const { card, notice } = parts(canvasElement);
    await expect(card).toHaveAttribute('data-reprice', 'down');
    await expect(notice).toHaveTextContent('Price went down');
  },
});

// The currencies differ, so no direction can be said: the notice is neutral.
export const RepricedOtherCurrency = meta.story({
  args: { offer: { ...rooms.repriced, previousPrice: { amount: '330.00', currency: 'EUR' } } },
  play: async ({ canvasElement }) => {
    const { card, notice } = parts(canvasElement);
    await expect(card).toHaveAttribute('data-reprice', 'changed');
    await expect(notice).toHaveTextContent('Price changed');
  },
});

// Expiry is decided against the `now` prop: the offer expired an hour ago.
export const Expired = meta.story({
  args: { offer: { ...rooms.refundable, expiresAt: '2026-12-10T09:00:00Z' }, now: NOW },
  play: async ({ canvasElement, args }) => {
    const { card, price, pricing, select } = parts(canvasElement);
    await expect(card).toHaveAttribute('data-state', 'expired');
    await expect(price).toHaveTextContent('Expired');
    // The price says it cannot be booked, so no badge says it can ("Only 1 left" must not show).
    await expect(pricing).not.toHaveTextContent('Only 1 left');
    await expect(pricing).toHaveTextContent(new RegExp(`^${formatMoney(rooms.refundable.price, 'en')!.replace('.', '\\.')} Expired$`));
    await expect(select).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(select!);
    await expect(args.onSelectOffer).not.toHaveBeenCalled();
  },
});

// The consumer owns the clock and the data: each click hands the card the next Offer a moment later, as a polling app would.
const steps: RoomOffer[] = [available, rooms.repriced, { ...rooms.repriced, availability: availability.soldOut }];

function StateChangesDemo(props: RoomOptionProps) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(false);
  return (
    <div style={{ display: 'grid', gap: 'var(--tui-space-3)' }}>
      <RoomOption {...props} loading={false} offer={steps[step]!} selected={selected} />
      <div style={{ display: 'flex', gap: 'var(--tui-space-2)' }}>
        <button type="button" onClick={() => setTimeout(() => setStep((s) => Math.min(s + 1, steps.length - 1)), 100)}>
          Next state
        </button>
        <button type="button" onClick={() => setSelected((s) => !s)}>
          Toggle selected
        </button>
      </div>
    </div>
  );
}

// FR-A3: one polite region, announcing each change once. The tests prove the DOM; speech is a human check.
export const StateChanges = meta.story({
  render: (args) => <StateChangesDemo {...args} />,
  play: async ({ canvasElement, canvas }) => {
    const { card, pricing, select, live } = parts(canvasElement);
    await expect(live).toHaveLength(1);
    await expect(pricing).toHaveAttribute('role', 'status');
    const records: MutationRecord[] = [];
    const observer = new MutationObserver((r) => records.push(...r));
    observer.observe(pricing, { childList: true, subtree: true, characterData: true, attributes: true });
    await expect(getComputedStyle(card, '::before').transitionProperty).toContain('scale');

    await userEvent.click(canvas.getByRole('button', { name: 'Next state' }));
    const text = () => pricing.textContent ?? '';
    await waitFor(() => expect(text()).toContain('Price went up'));
    await expect(count(text(), 'Price went up')).toBe(1);
    await expect(count(text(), formatMoney(rooms.repriced.price, 'en')!)).toBe(1);
    await expect(card).toHaveAttribute('data-reprice', 'up');

    // A re-render that leaves the Offer alone (the selected flag) touches nothing in the region.
    observer.takeRecords();
    records.length = 0;
    await userEvent.click(canvas.getByRole('button', { name: 'Toggle selected' }));
    await expect(select).toHaveAttribute('aria-pressed', 'true');
    await new Promise((r) => setTimeout(r, 50));
    await expect([...records, ...observer.takeRecords()]).toHaveLength(0);

    await userEvent.click(canvas.getByRole('button', { name: 'Next state' }));
    // The update lands while the traveler is on Select.
    select!.focus();
    await waitFor(() => expect(text()).toContain('Sold out'));
    await expect(count(text(), 'Sold out')).toBe(1);
    await expect(select).toHaveAttribute('aria-disabled', 'true');
    // Focus stays on Select when it flips to aria-disabled.
    await expect(document.activeElement).toBe(select);
    await expect(parts(canvasElement).live).toHaveLength(1);
    await waitFor(() => expect(getComputedStyle(card, '::before').scale).toMatch(/^1( 1)?$/), { timeout: 2000 });
    observer.disconnect();
  },
});

export const Selected = meta.story({
  args: { selected: true },
  play: async ({ canvasElement }) => {
    const { card, select } = parts(canvasElement);
    await expect(card).toHaveAttribute('data-selected');
    await expect(select).toHaveAttribute('aria-pressed', 'true');
  },
});

// Without a handler there is no button: the card is information only.
export const NoAction = meta.story({
  args: { onSelectOffer: undefined },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).select).toBeNull();
  },
});

export const LongRoomName = meta.story({
  args: { offer: rooms.longName },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { card, notes } = parts(canvasElement);
    await expect(card).toHaveTextContent('Premier Deluxe Twin Room with Panoramic Ocean View');
    // No per-night price in the data: none is invented from price and nights.
    await expect(notes).toEqual(['Total for 3 nights']);
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  },
});

export const NoRating = meta.story({
  args: { offer: withoutRating },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).card.querySelector('.tui-rating')).toBeNull();
  },
});

export const ReducedMotion = meta.story({
  args: { offer: rooms.repriced },
  globals: { motion: 'reduce' },
  play: async ({ canvasElement }) => {
    const { card, select } = parts(canvasElement);
    // Spatial motion is gone (stripe scale, press scale); the colours stay as short crossfades.
    await expect(getComputedStyle(card, '::before').transitionDuration).toBe('0s, 0.1s');
    await expect(getComputedStyle(select!).transitionDuration).toContain('0s');
  },
});

export const RTL = meta.story({
  args: { offer: rooms.repriced },
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { card, notice, board } = parts(canvasElement);
    await expect(getComputedStyle(card).direction).toBe('rtl');
    await expect(notice).toHaveTextContent(roomOptionLocales.ar.priceUp);
    await expect(board).toHaveTextContent(roomOptionLocales.ar.breakfast);
    // The stripe sits on the inline-start side, the right in RTL, through logical properties.
    const stripe = getComputedStyle(card, '::before');
    await expect(stripe.insetInlineStart).toBe('0px');
    await expect(stripe.right).toBe('0px');
  },
});

export const LongTranslatedStrings = meta.story({
  args: { offer: rooms.localTaxOtherCurrency },
  decorators: [phone],
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => {
    const { card, board, notes } = parts(canvasElement);
    await expect(board).toHaveTextContent(roomOptionLocales.de.halfBoard);
    await expect(notes.at(-1)).toContain('nicht enthalten');
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  },
});

export const Japanese = meta.story({
  args: { offer: rooms.refundable },
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => {
    const { board, cancellation, notes } = parts(canvasElement);
    await expect(board).toHaveTextContent('朝食付き');
    const until = formatPlaceLocalTime(rooms.refundable.cancellation.freeUntil, 'dateTime', 'ja')!;
    await expect(cancellation).toHaveTextContent(`${until}まで無料キャンセル`);
    await expect(notes).toContain(`1泊あたり${formatMoney(rooms.refundable.pricePerNight, 'ja')!}`);
    await expect(notes).toContain('3泊の合計');
  },
});

export const Dark = meta.story({
  args: { offer: rooms.repriced, selected: true },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // Colours and contrast are checked by axe (a11y test: 'error').
    await expect(parts(canvasElement).card).toHaveAttribute('data-reprice', 'up');
  },
});

export const SoldOutDark = meta.story({
  args: { offer: rooms.soldOut },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).select).toHaveAttribute('aria-disabled', 'true');
  },
});

export const Loading = meta.story({
  args: { loading: true, offer: undefined },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { card, live } = parts(canvasElement);
    await expect(live).toHaveLength(0);
    await expect(card).toHaveAttribute('aria-busy', 'true');
    await expect(card.dataset['state']).toBe('loading');
    await expect(card.querySelector('.tui-visually-hidden')).toHaveTextContent('Loading…');
    // No animation: a static bone (ADR 0010).
    await expect(getComputedStyle(card.querySelector('.tui-room-option__bone')!).animationName).toBe('none');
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
        {loading ? <RoomOption {...args} loading offer={undefined} /> : <RoomOption {...args} loading={false} offer={available} />}
      </div>
    );
  },
  play: async ({ canvasElement, canvas }) => {
    const before = parts(canvasElement).card.getBoundingClientRect().height;
    await expect(parts(canvasElement).live).toHaveLength(0);
    await userEvent.click(canvas.getByRole('button', { name: 'Toggle loading' }));
    const { card, pricing, notice, live } = parts(canvasElement);
    await expect(card).not.toHaveAttribute('aria-busy');
    await expect(Math.abs(card.getBoundingClientRect().height - before)).toBeLessThanOrEqual(1);
    await expect(live).toHaveLength(1);
    await expect(pricing).toHaveTextContent(/^¥54,000 Available$/);
    await expect(notice).toBeEmptyDOMElement();
  },
});
