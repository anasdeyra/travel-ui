import type { ComponentProps, ReactElement } from 'react';
import { expect, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { itineraries } from './fixtures';
import { itineraryLocales } from './Itinerary.messages';
import { Itinerary } from './Itinerary';

const meta = preview.meta({
  title: 'Organisms/Itinerary',
  tags: ['status:in-progress'],
  component: Itinerary,
  // Relative logoBaseUrl: GitHub Pages serves Storybook under a sub-path, so '/carriers/' would 404 there.
  args: { locale: 'en', logoBaseUrl: 'carriers/', headingLevel: 2, offer: itineraries.roundTrip },
  parameters: { messages: itineraryLocales },
});

/** The 375 px phone width of NFR-A1/A5: the Itinerary wraps and never scrolls sideways. */
const phone = (Story: () => ReactElement) => (
  <div style={{ inlineSize: 'min(100%, 375px)' }}>
    <Story />
  </div>
);

const parts = (canvas: HTMLElement) => ({
  root: canvas.querySelector<HTMLElement>('.tui-itinerary')!,
  headings: Array.from(canvas.querySelectorAll<HTMLElement>('.tui-itinerary__heading')).map((h) => h.textContent),
  legs: canvas.querySelectorAll<HTMLDetailsElement>('.tui-leg-summary'),
  summaries: Array.from(canvas.querySelectorAll<HTMLElement>('summary')),
});

/** Trusted key presses (see LegSummary.stories). Absent outside the test run, where the caller skips the check. */
async function browser() {
  if (import.meta.env.MODE !== 'test') return undefined;
  return (await import('vitest/browser')).userEvent;
}

export const Default = meta.story({
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { root, headings, legs } = parts(canvasElement);
    await expect(root.dataset['state']).toBe('loaded');
    await expect(headings).toEqual(['Outbound', 'Return', 'Travelers', 'Baggage']);
    // Round trip: two Legs, open by default (the disclosure is the expand and collapse).
    await expect(legs).toHaveLength(2);
    await expect(legs[0]!.open).toBe(true);
    await expect(within(root).getByText('Standard')).toBeInTheDocument();
    await expect(root.querySelectorAll('.tui-traveler-row')).toHaveLength(3);
    await expect(root.querySelector('.tui-price-breakdown')).not.toBeNull();
    // Never a live region: an Itinerary is a static page of the booking.
    await expect(root.querySelectorAll('[role=status],[aria-live]')).toHaveLength(0);
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const OpenJaw = meta.story({
  args: { offer: itineraries.openJaw },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).headings.slice(0, 2)).toEqual(['Outbound', 'Return']);
  },
});

export const MultiCity = meta.story({
  args: { offer: itineraries.multiCity },
  play: async ({ canvasElement }) => {
    const { headings, legs } = parts(canvasElement);
    await expect(legs).toHaveLength(3);
    await expect(headings.slice(0, 3)).toEqual(['Flight 1', 'Flight 2', 'Flight 3']);
  },
});

export const ScopedBaggage = meta.story({
  args: { offer: itineraries.scopedBaggage },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { root } = parts(canvasElement);
    const rows = Array.from(root.querySelectorAll<HTMLElement>('.tui-itinerary__item'));
    // The infant's allowance sits under the infant only.
    const infant = rows.find((r) => r.textContent?.includes('Infant'))!;
    await expect(infant.querySelector('.tui-baggage-allowance')).toHaveTextContent('No carry-on bag');
    await expect(rows.filter((r) => r.closest('.tui-itinerary__group')?.querySelector('.tui-traveler-row') && r.querySelector('.tui-baggage-allowance'))).toHaveLength(1);
    // The Segment's allowance is labelled with its route, the whole-offer one has no label.
    await expect(within(root).getByText('CDG – DXB')).toBeInTheDocument();
    await expect(root.querySelectorAll('.tui-itinerary__route')).toHaveLength(1);
  },
});

export const MixedTravelers = meta.story({
  args: { offer: itineraries.mixedTravelers },
  play: async ({ canvasElement }) => {
    const { root } = parts(canvasElement);
    await expect(root.querySelectorAll('.tui-traveler-row')).toHaveLength(4);
    await expect(within(root).getByText('Traveler 4')).toBeInTheDocument();
  },
});

export const SelfTransfer = meta.story({
  args: { offer: itineraries.selfTransfer },
  play: async ({ canvasElement }) => {
    const { root } = parts(canvasElement);
    await expect(root.querySelector('.tui-leg-summary__chip')).toHaveTextContent('Self-transfer');
  },
});

export const NoPriceBreakdown = meta.story({
  args: { offer: itineraries.noBreakdown },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).root.querySelector('.tui-price-breakdown')).toBeNull();
  },
});

export const KeyboardModel = meta.story({
  play: async ({ canvasElement }) => {
    const { summaries, legs } = parts(canvasElement);
    await expect(summaries.every((s) => s.tabIndex === 0)).toBe(true);
    const keys = await browser();
    if (!keys) return;
    // Tab order: Leg 1, Leg 2, then the price details disclosure.
    summaries[0]!.focus();
    await keys.keyboard('{Enter}');
    await expect(legs[0]!.open).toBe(false);
    await keys.keyboard(' ');
    await expect(legs[0]!.open).toBe(true);
    await keys.keyboard('{Tab}');
    await expect(document.activeElement).toBe(summaries[1]);
    await keys.keyboard('{Tab}');
    await expect(document.activeElement).toBe(summaries[2]);
    await expect(summaries[2]!.closest('.tui-price-breakdown')).not.toBeNull();
  },
});

export const TravelerAndSegmentBaggage = meta.story({
  args: { offer: itineraries.travelerAndSegmentBaggage },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { root } = parts(canvasElement);
    const infant = Array.from(root.querySelectorAll<HTMLElement>('.tui-itinerary__item')).find((r) => r.textContent?.includes('Infant'))!;
    await expect(infant.querySelector('.tui-itinerary__route')).toHaveTextContent('CDG – DXB');
  },
});

export const Loading = meta.story({
  args: { loading: true, offer: undefined },
  play: async ({ canvasElement }) => {
    const { root } = parts(canvasElement);
    await expect(root).toHaveAttribute('aria-busy', 'true');
    await expect(root.dataset['state']).toBe('loading');
    await expect(root.querySelectorAll('[role=status],[aria-live]')).toHaveLength(0);
    await expect(root.querySelector('.tui-visually-hidden')).toHaveTextContent('Loading…');
    await expect(root.querySelector('[aria-hidden=true]')).not.toBeNull();
  },
});

/** The placeholder and a one-Leg, one-Traveler Itinerary take the same height (≤ 1 px apart) at the given width. */
const twinRender = (width: string) => (args: ComponentProps<typeof Itinerary>) => (
  <div style={{ display: 'grid', gap: 'var(--tui-space-4)', inlineSize: width }}>
    <div id="loading-twin">
      <Itinerary {...args} loading offer={undefined} />
    </div>
    <div id="loaded-twin">
      <Itinerary {...args} />
    </div>
  </div>
);
const twinPlay = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  const height = (id: string) => canvasElement.querySelector<HTMLElement>(`#${id}`)!.getBoundingClientRect().height;
  await expect(Math.abs(height('loading-twin') - height('loaded-twin'))).toBeLessThanOrEqual(1);
};

// The static indexer only sees `meta.story(...)` written in place, so each twin spells it out.
export const LoadingToLoaded = meta.story({
  args: { offer: itineraries.oneLeg },
  render: twinRender('min(100%, 375px)'),
  play: twinPlay,
});
export const LoadingToLoadedTablet = meta.story({
  args: { offer: itineraries.oneLeg },
  render: twinRender('min(100%, 768px)'),
  play: twinPlay,
});

export const RTL = meta.story({
  decorators: [phone],
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { root, headings } = parts(canvasElement);
    await expect(getComputedStyle(root).direction).toBe('rtl');
    await expect(headings[0]).toBe('الذهاب');
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const LongTranslatedStrings = meta.story({
  args: { offer: itineraries.longNames },
  decorators: [phone],
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => {
    const { root, headings } = parts(canvasElement);
    await expect(headings).toContain('Reisende');
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const Dark = meta.story({
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // Text and border contrast is checked by axe (a11y test: 'error').
    await expect(parts(canvasElement).root.dataset['state']).toBe('loaded');
  },
});
