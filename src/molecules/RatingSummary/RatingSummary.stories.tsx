import { useState } from 'react';
import type { ReactElement } from 'react';
import { expect, userEvent } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { RatingSummary } from './RatingSummary';
import { ratingSummaryLocales } from './RatingSummary.messages';
import { reviewSummaries } from './fixtures';

const meta = preview.meta({
  title: 'Molecules/RatingSummary',
  tags: ['status:in-progress'],
  component: RatingSummary,
  args: { locale: 'en', summary: reviewSummaries.full },
  parameters: { messages: ratingSummaryLocales },
});

/** The 375 px phone width of NFR-A1/A5. */
const phone = (Story: () => ReactElement) => (
  <div style={{ inlineSize: 'min(100%, 375px)' }}>
    <Story />
  </div>
);

const parts = (canvas: HTMLElement) => {
  const root = canvas.querySelector<HTMLElement>('.tui-rating-summary')!;
  return {
    root,
    bars: Array.from(root.querySelectorAll<HTMLElement>('.tui-rating-summary__bar')),
    fills: Array.from(root.querySelectorAll<HTMLElement>('.tui-rating-summary__fill')),
    source: root.querySelector<HTMLElement>('.tui-rating-summary__source'),
    link: root.querySelector<HTMLAnchorElement>('.tui-rating-summary__link'),
    live: root.querySelectorAll('[role=status],[aria-live]'),
  };
};

export const Default = meta.story({
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { root, bars, fills, link, live } = parts(canvasElement);
    await expect(root).toHaveTextContent('Rated 8.6 out of 10');
    await expect(root).toHaveTextContent('1,234 reviews');
    await expect(bars).toHaveLength(4);
    await expect(bars[0]).toHaveTextContent('Cleanliness');
    // One spoken value per bar, in the same sentence as the score; the drawn number and track are hidden.
    await expect(bars[0]!.querySelector('.tui-visually-hidden')).toHaveTextContent('Rated 9.1 out of 10');
    await expect(bars[0]!.querySelectorAll('[aria-hidden=true]')).toHaveLength(2);
    await expect(fills[0]!.getBoundingClientRect().width / fills[0]!.parentElement!.getBoundingClientRect().width).toBeCloseTo(0.91, 1);
    await expect(link).toHaveAttribute('href', 'https://example.com/reviews/hotel-1');
    await expect(link).toHaveTextContent('Read reviews on Example Reviews');
    await expect(live).toHaveLength(0);
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const StarsOnly = meta.story({
  args: { summary: reviewSummaries.stars },
  play: async ({ canvasElement }) => {
    const { root, bars, source } = parts(canvasElement);
    await expect(root).toHaveTextContent('Rated 4.5 out of 5');
    await expect(bars).toHaveLength(0);
    await expect(source).toBeNull();
    await expect(root.querySelector('.tui-rating__stars')).not.toBeNull();
  },
});

export const NoReviews = meta.story({
  args: { summary: reviewSummaries.noReviews },
  play: async ({ canvasElement }) => {
    const { root, bars } = parts(canvasElement);
    await expect(root).toHaveTextContent('No reviews yet');
    await expect(root).not.toHaveTextContent('Rated');
    await expect(bars).toHaveLength(0);
  },
});

export const SourceWithoutLink = meta.story({
  args: { summary: reviewSummaries.noSourceUrl },
  play: async ({ canvasElement }) => {
    const { source, link } = parts(canvasElement);
    await expect(source).toHaveTextContent('Read reviews on Example Reviews');
    await expect(link).toBeNull();
  },
});

export const Loading = meta.story({
  args: { loading: true, summary: undefined },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { root, live } = parts(canvasElement);
    await expect(live).toHaveLength(0);
    await expect(root).toHaveAttribute('aria-busy', 'true');
    await expect(root.dataset['state']).toBe('loading');
    await expect(root.querySelector('.tui-visually-hidden')).toHaveTextContent('Loading…');
    await expect(root.querySelector('.tui-rating-summary__placeholder')).toHaveAttribute('aria-hidden', 'true');
    await expect(getComputedStyle(root.querySelector('.tui-rating-summary__bone')!).animationName).toBe('none');
  },
});

export const LoadingToLoaded = meta.story({
  // The harness button flips `loading`; the summary keeps its height (within 1 px).
  render: function Render(args) {
    const [loading, setLoading] = useState(true);
    return (
      <div style={{ display: 'grid', gap: 'var(--tui-space-3)', inlineSize: 'min(100%, 375px)' }}>
        <button type="button" onClick={() => setLoading((l) => !l)}>
          Toggle loading
        </button>
        {loading ? <RatingSummary {...args} loading summary={undefined} /> : <RatingSummary {...args} loading={false} summary={reviewSummaries.full} />}
      </div>
    );
  },
  play: async ({ canvasElement, canvas }) => {
    const before = parts(canvasElement).root.getBoundingClientRect().height;
    await userEvent.click(canvas.getByRole('button', { name: 'Toggle loading' }));
    const { root } = parts(canvasElement);
    await expect(root).not.toHaveAttribute('aria-busy');
    await expect(Math.abs(root.getBoundingClientRect().height - before)).toBeLessThanOrEqual(1);
  },
});

export const LongLabels = meta.story({
  args: { summary: reviewSummaries.longLabels },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { root, bars } = parts(canvasElement);
    await expect(bars[0]).toHaveTextContent('Cleanliness of the rooms and of the shared spaces');
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const RTL = meta.story({
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { root, fills } = parts(canvasElement);
    await expect(getComputedStyle(root).direction).toBe('rtl');
    // The fill starts at the inline start: the right edge in rtl.
    const track = fills[0]!.parentElement!.getBoundingClientRect();
    await expect(Math.abs(fills[0]!.getBoundingClientRect().right - track.right)).toBeLessThanOrEqual(1);
    await expect(root).toHaveTextContent(ratingSummaryLocales.ar.reviewsOn.replace('{source}', 'Example Reviews'));
  },
});

export const LongTranslatedStrings = meta.story({
  args: { summary: reviewSummaries.longLabels },
  globals: { locale: 'de' },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { root, link } = parts(canvasElement);
    await expect(link).toHaveTextContent('Bewertungen auf Example Reviews of Verified Guests Worldwide lesen');
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const Dark = meta.story({
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // Text and track contrast are checked by axe (a11y test: 'error').
    await expect(parts(canvasElement).bars).toHaveLength(4);
  },
});
