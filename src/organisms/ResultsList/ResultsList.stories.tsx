import { useState } from 'react';
import type { ReactElement } from 'react';
import { expect, fn, userEvent } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { instants } from '../../fixtures';
import { ResultsList } from './ResultsList';
import { resultsListLocales } from './ResultsList.messages';
import { few, filterGroups, large, makeOffers } from './fixtures';

const meta = preview.meta({
  title: 'Organisms/ResultsList',
  tags: ['status:in-progress'],
  component: ResultsList,
  // Relative logoBaseUrl: GitHub Pages serves Storybook under a sub-path.
  args: { locale: 'en', logoBaseUrl: 'carriers/', offers: few, now: instants.beforeExpiry, filters: filterGroups, onSortChange: fn(), onFilterChange: fn(), onSelectOffer: fn() },
  // The object editor of an array control renders <li> with no list parent, which axe flags on the docs page.
  argTypes: { offers: { control: false }, filters: { control: false }, filterValue: { control: false }, defaultFilterValue: { control: false } },
  parameters: { messages: resultsListLocales },
});

/** The 375 px phone width of NFR-A1/A5. */
const phone = (Story: () => ReactElement) => (
  <div style={{ inlineSize: 'min(100%, 375px)' }}>
    <Story />
  </div>
);

const parts = (canvas: HTMLElement) => {
  const root = canvas.querySelector<HTMLElement>('.tui-results-list')!;
  const feed = root.querySelector<HTMLElement>('.tui-results-list__feed')!;
  return {
    root,
    feed,
    cards: () => Array.from(feed.querySelectorAll<HTMLElement>(':scope > article')),
    ids: () => Array.from(feed.querySelectorAll<HTMLElement>(':scope > [data-offer-id]'), (c) => c.dataset['offerId']),
    radios: Array.from(root.querySelectorAll<HTMLInputElement>('input[type=radio]')),
    status: root.querySelector<HTMLElement>(':scope > [role=status]')!,
  };
};

const price = (card: HTMLElement) => card.querySelector('.tui-price')!.textContent!;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Trusted key presses (see LegSummary.stories). Absent outside the test run, where the caller skips the check. */
async function browser() {
  if (import.meta.env.MODE !== 'test') return undefined;
  return (await import('vitest/browser')).userEvent;
}

export const Default = meta.story({
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { root, feed, cards, radios, status } = parts(canvasElement);
    await expect(Array.from(root.querySelectorAll('legend')).map((l) => l.textContent)).toContain('Sort by');
    await expect(radios.map((r) => r.parentElement!.textContent)).toEqual(['Recommended', 'Cheapest', 'Fastest']);
    await expect(radios[0]!.checked).toBe(true);
    await expect(status).toHaveTextContent('5 results');
    await expect(feed).toHaveAttribute('aria-busy', 'false');
    await expect(cards()).toHaveLength(5);
    await expect(cards()[1]).toHaveAttribute('aria-posinset', '2');
    await expect(cards()[1]).toHaveAttribute('aria-setsize', '5');
    // Roving: one card in the tab order.
    await expect(cards().map((c) => c.tabIndex)).toEqual([0, -1, -1, -1, -1]);
    // The filter chips own no region: the list announces the count.
    await expect(root.querySelectorAll(':scope > .tui-filter-chips [role=status]')).toHaveLength(0);
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

const sortByKeyboard = async (canvasElement: HTMLElement, steps: number) => {
  const { radios, ids, status } = parts(canvasElement);
  const keys = await browser();
  const first = ids();
  const text = status.textContent;
  if (keys) {
    radios[0]!.focus();
    await keys.keyboard('{ArrowRight}'.repeat(steps));
    await expect(document.activeElement).toBe(radios[steps]);
  } else {
    await userEvent.click(radios[steps]!);
  }
  await expect(radios[steps]!.checked).toBe(true);
  await expect(status.textContent).toBe(text);
  return { first, now: ids() };
};

export const SortByPrice = meta.story({
  play: async ({ canvasElement, args }) => {
    const { cards } = parts(canvasElement);
    const { first, now } = await sortByKeyboard(canvasElement, 1);
    await expect(args.onSortChange).toHaveBeenLastCalledWith('price');
    await expect(now).toHaveLength(first.length);
    await expect(now).not.toEqual(first);
    const prices = cards().map((c) => Number(price(c).replace(/[^\d.]/g, '')));
    await expect(prices).toEqual([...prices].sort((a, b) => a - b));
  },
});

export const SortByDuration = meta.story({
  play: async ({ canvasElement, args }) => {
    const { cards } = parts(canvasElement);
    await sortByKeyboard(canvasElement, 2);
    await expect(args.onSortChange).toHaveBeenLastCalledWith('duration');
    // offer-4 is a single 11 h 50 leg, offer-1 a 28 h 25 overnight connection.
    await expect(cards()[0]).toHaveAttribute('data-offer-id', 'offer-4');
    await expect(cards().at(-1)).toHaveAttribute('data-offer-id', 'offer-1');
  },
});

export const MixedCurrency = meta.story({
  args: { offers: makeOffers(10), defaultSort: 'price' },
  play: async ({ canvasElement }) => {
    const { cards } = parts(canvasElement);
    // The USD Offer comes after every EUR one: nothing is converted.
    await expect(price(cards().at(-1)!)).toMatch(/\$/);
    await expect(cards().slice(0, -1).map(price)).toEqual(cards().slice(0, -1).map(() => expect.stringContaining('€')));
  },
});

export const KeyboardModel = meta.story({
  play: async ({ canvasElement }) => {
    const { cards } = parts(canvasElement);
    const keys = await browser();
    if (!keys) return;
    cards()[0]!.focus();
    await keys.keyboard('{ArrowDown}');
    await expect(document.activeElement).toBe(cards()[1]);
    await keys.keyboard('{End}');
    await expect(document.activeElement).toBe(cards()[4]);
    await keys.keyboard('{ArrowDown}');
    await expect(document.activeElement).toBe(cards()[4]);
    await keys.keyboard('{Home}');
    await expect(document.activeElement).toBe(cards()[0]);
    await keys.keyboard('{PageDown}');
    await keys.keyboard('{PageUp}');
    await expect(document.activeElement).toBe(cards()[0]);
    // Tab enters the card's own controls; arrows there are left alone.
    await keys.keyboard('{Tab}');
    await expect(cards()[0]!.contains(document.activeElement)).toBe(true);
    await expect(document.activeElement).not.toBe(cards()[0]);
    const inside = document.activeElement;
    await keys.keyboard('{ArrowDown}');
    await expect(document.activeElement).toBe(inside);
  },
});

export const FocusRetention = meta.story({
  play: async ({ canvasElement }) => {
    const { cards, ids, radios } = parts(canvasElement);
    const keys = await browser();
    if (!keys) return;
    cards()[0]!.focus();
    await keys.keyboard('{ArrowDown}{ArrowDown}');
    const picked = (document.activeElement as HTMLElement).dataset['offerId'];
    await userEvent.click(radios[1]!);
    await expect(ids().indexOf(picked)).toBeGreaterThanOrEqual(0);
    const card = cards().find((c) => c.dataset['offerId'] === picked)!;
    // Still the one tab stop, wherever the sort moved it.
    await expect(cards().filter((c) => c.tabIndex === 0)).toEqual([card]);
    // The filter chips sit between the sort and the feed in tab order.
    Array.from(canvasElement.querySelectorAll<HTMLElement>('.tui-filter-chips__chip')).at(-1)!.focus();
    await keys.keyboard('{Tab}');
    await expect(document.activeElement).toBe(card);
  },
});

export const FilterChange = meta.story({
  // The harness plays the consumer: a selection swaps the Offers.
  render: function Render(args) {
    const [ids, setIds] = useState<readonly string[]>([]);
    return (
      <ResultsList
        {...args}
        filterValue={ids}
        offers={ids.length ? few.slice(0, 2) : few}
        onFilterChange={(next) => {
          args.onFilterChange?.(next);
          setIds(next);
        }}
      />
    );
  },
  play: async ({ canvasElement, args }) => {
    const { root, cards, status } = parts(canvasElement);
    let mutations = 0;
    const observer = new MutationObserver((records) => (mutations += records.length));
    observer.observe(status, { subtree: true, childList: true, characterData: true });
    await userEvent.click(root.querySelector<HTMLButtonElement>('.tui-filter-chips__chip')!);
    await expect(args.onFilterChange).toHaveBeenLastCalledWith(['stops-0']);
    await expect(status).toHaveTextContent('2 results');
    await expect(cards()).toHaveLength(2);
    await wait(50);
    await expect(mutations).toBe(1);
    observer.disconnect();
  },
});

export const Loading = meta.story({
  args: { offers: [], loading: true },
  play: async ({ canvasElement }) => {
    const { feed, cards, status } = parts(canvasElement);
    await expect(feed).toHaveAttribute('aria-busy', 'true');
    await expect(cards()).toHaveLength(3);
    await expect(cards().every((c) => c.dataset['state'] === 'loading')).toBe(true);
    await expect(status).toHaveTextContent('Loading…');
    await expect(feed.querySelectorAll('[data-offer-id]')).toHaveLength(0);
  },
});

export const Refreshing = meta.story({
  args: { loading: true },
  play: async ({ canvasElement }) => {
    const { feed, cards, status } = parts(canvasElement);
    await expect(feed).toHaveAttribute('aria-busy', 'true');
    await expect(cards()).toHaveLength(5);
    await expect(cards()[0]).not.toHaveAttribute('data-state', 'loading');
    await expect(status).toHaveTextContent('Loading…');
  },
});

export const Empty = meta.story({
  args: { offers: [] },
  play: async ({ canvasElement }) => {
    const { root, cards, status } = parts(canvasElement);
    await expect(cards()).toHaveLength(0);
    await expect(status).toHaveTextContent('No results');
    await expect(root.querySelector('.tui-results-list__hint')).toHaveTextContent('Try removing a filter');
  },
});

const t = (): number => performance.now();

export const Large200 = meta.story({
  args: { offers: large, onSelectOffer: undefined },
  play: async ({ canvasElement }) => {
    const { cards, radios, status } = parts(canvasElement);
    await expect(cards()).toHaveLength(200);
    await expect(status).toHaveTextContent('200 results');
    const started = t();
    radios[1]!.click();
    await wait(0);
    const sortMs = t() - started;
    await expect(sortMs).toBeLessThan(100);
    // Offer 0 is 180.00, the lowest.
    await expect(cards()[0]).toHaveAttribute('data-offer-id', 'offer-0');
    await expect(cards()[1]).toHaveAttribute('aria-posinset', '2');
    await expect(cards()[1]).toHaveAttribute('aria-setsize', '200');
    const keys = await browser();
    if (!keys) return;
    cards()[0]!.focus();
    // In-page clock: from the keydown reaching the document to focus landing on the next card, without the test driver's latency.
    let down = 0;
    let keyMs = Infinity;
    const onDown = () => (down = t());
    const onFocus = () => (keyMs = t() - down);
    document.addEventListener('keydown', onDown, true);
    document.addEventListener('focusin', onFocus, true);
    await keys.keyboard('{ArrowDown}');
    document.removeEventListener('keydown', onDown, true);
    document.removeEventListener('focusin', onFocus, true);
    await expect(document.activeElement).toBe(cards()[1]);
    await expect(keyMs).toBeLessThan(100);
  },
});

export const ReducedMotion = meta.story({
  globals: { motion: 'reduce' },
  play: async ({ canvasElement }) => {
    const { cards } = parts(canvasElement);
    const style = getComputedStyle(cards()[0]!);
    const index = style.transitionProperty.split(', ').indexOf('transform');
    await expect(index).toBeGreaterThanOrEqual(0);
    await expect(style.transitionDuration.split(', ')[index]).toBe('0s');
  },
});

export const RTL = meta.story({
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { root, radios, status } = parts(canvasElement);
    await expect(getComputedStyle(root).direction).toBe('rtl');
    await expect(root.querySelector('legend')).toHaveTextContent(resultsListLocales.ar.sortBy);
    await expect(status).toHaveTextContent('5 نتائج');
    await expect(radios[0]!.getBoundingClientRect().right).toBeGreaterThan(radios[1]!.getBoundingClientRect().right - 1);
  },
});

export const LongTranslatedStrings = meta.story({
  globals: { locale: 'de' },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { root, radios } = parts(canvasElement);
    await expect(radios[0]!.parentElement).toHaveTextContent('Empfohlen');
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const Dark = meta.story({
  globals: { scheme: 'dark' },
  args: { defaultSort: 'price' },
  play: async ({ canvasElement }) => {
    // Text contrast is checked by axe (a11y test: 'error').
    await expect(parts(canvasElement).radios[1]!.checked).toBe(true);
  },
});

