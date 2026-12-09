import { formatMessage, formatPlural } from '@travel-ui/core';
import { expect, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { ratings } from '../../fixtures';
import { Rating } from './Rating';
import { ratingLocales } from './Rating.messages';

const meta = preview.meta({
  title: 'Atoms/Rating',
  tags: ['status:in-progress'],
  component: Rating,
  args: { locale: 'en', value: ratings.stars4 },
  parameters: { messages: ratingLocales },
});

// Number of stars drawn full and half (display only; the spoken value is separate).
const fills = (root: HTMLElement) => ({
  stars: root.querySelectorAll('.tui-rating__star').length,
  full: root.querySelectorAll('.tui-rating__fill:not(.tui-rating__fill--half)').length,
  half: root.querySelectorAll('.tui-rating__fill--half').length,
});

export const Stars = meta.story({
  play: async ({ canvasElement }) => {
    await expect(fills(canvasElement)).toEqual({ stars: 5, full: 4, half: 0 });
    await expect(canvasElement.querySelector('.tui-rating__stars')).toHaveAttribute('aria-hidden', 'true');
    // Accessible name of the symbols (FR-A2).
    await expect(within(canvasElement).getByText('Rated 4 out of 5')).toHaveClass('tui-visually-hidden');
    await expect(canvasElement.querySelector('.tui-rating__count')).toBeNull();
    await expect(canvasElement.querySelector('.tui-rating__score')).toBeNull();
  },
});

export const HalfStar = meta.story({
  args: { value: ratings.stars3_5 },
  play: async ({ canvasElement }) => {
    await expect(fills(canvasElement)).toEqual({ stars: 5, full: 3, half: 1 });
    await expect(within(canvasElement).getByText('Rated 3.5 out of 5')).toBeInTheDocument();
  },
});

export const RoundedToHalf = meta.story({
  args: { value: { value: 4.3, max: 5 } },
  play: async ({ canvasElement }) => {
    // 4.3 is drawn as 4.5 but spoken exactly.
    await expect(fills(canvasElement)).toEqual({ stars: 5, full: 4, half: 1 });
    await expect(within(canvasElement).getByText('Rated 4.3 out of 5')).toBeInTheDocument();
  },
});

export const Score = meta.story({
  args: { value: ratings.score },
  play: async ({ canvasElement }) => {
    const tile = canvasElement.querySelector('.tui-rating__score');
    await expect(tile).toHaveTextContent('8.6');
    await expect(tile).toHaveAttribute('aria-hidden', 'true');
    await expect(canvasElement.querySelector('.tui-rating__star')).toBeNull();
    await expect(within(canvasElement).getByText('Rated 8.6 out of 10')).toHaveClass('tui-visually-hidden');
    await expect(within(canvasElement).getByText('1,234 reviews')).toBeInTheDocument();
  },
});

export const OneReview = meta.story({
  args: { value: ratings.oneReview },
  play: async ({ canvasElement }) => {
    await expect(fills(canvasElement)).toEqual({ stars: 5, full: 5, half: 0 });
    await expect(within(canvasElement).getByText('1 review')).toBeInTheDocument();
  },
});

export const NoReviews = meta.story({
  args: { value: ratings.noReviews },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('No reviews yet')).toBeInTheDocument();
    await expect(canvasElement.querySelector('svg')).toBeNull();
    await expect(canvasElement.querySelector('.tui-rating__score')).toBeNull();
    await expect(canvasElement.querySelector('.tui-visually-hidden')).toBeNull();
  },
});

export const ForcedStarsOnTenScale = meta.story({
  args: { value: ratings.score, display: 'stars' },
  play: async ({ canvasElement }) => {
    await expect(fills(canvasElement)).toEqual({ stars: 10, full: 8, half: 1 });
    await expect(canvasElement.querySelector('.tui-rating__score')).toBeNull();
    await expect(within(canvasElement).getByText('Rated 8.6 out of 10')).toBeInTheDocument();
  },
});

export const Invalid = meta.story({
  args: { value: { value: 6, max: 5 } },
  play: async ({ canvasElement }) => {
    // Renders nothing: no root element, no text, no SVG.
    await expect(canvasElement.querySelector('.tui-rating')).toBeNull();
    await expect(canvasElement.querySelector('svg')).toBeNull();
    await expect(canvasElement.textContent).toBe('');
  },
});

export const NonIntegerCount = meta.story({
  args: { value: { ...ratings.stars3_5, count: 2.5 } },
  play: async ({ canvasElement }) => {
    // A count that is not a whole number is treated as absent: the rating shows, the count does not.
    await expect(canvasElement.querySelector('.tui-rating')).not.toBeNull();
    await expect(canvasElement.querySelector('.tui-rating__count')).toBeNull();
  },
});

export const RTL = meta.story({
  args: { value: { ...ratings.stars3_5, count: 2 } },
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.tui-visually-hidden')?.textContent).toBe(
      formatMessage(ratingLocales.ar.value, { value: 3.5, max: 5 }, 'ar'),
    );
    await expect(canvasElement.querySelector('.tui-rating__count')?.textContent).toBe(formatPlural(ratingLocales.ar.reviews, 2, 'ar'));
    // The half star fills its inline start, which is the right half in RTL.
    const half = canvasElement.querySelector('.tui-rating__fill--half')!.getBoundingClientRect();
    const star = canvasElement.querySelectorAll('.tui-rating__star')[3]!.getBoundingClientRect();
    await expect(Math.abs(half.right - star.right)).toBeLessThan(0.5);
    await expect(Math.abs(half.width - star.width / 2)).toBeLessThan(0.5);
  },
});

export const LongTranslatedStrings = meta.story({
  args: { value: ratings.score },
  globals: { locale: 'de' },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: '12rem' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Bewertung: 8,6 von 10')).toBeInTheDocument();
    await expect(within(canvasElement).getByText('1.234 Bewertungen')).toBeInTheDocument();
    const root = canvasElement.querySelector<HTMLElement>('.tui-rating')!;
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const Japanese = meta.story({
  args: { value: ratings.score },
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.tui-visually-hidden')?.textContent).toBe('10点中8.6点');
    await expect(canvasElement.querySelector('.tui-rating__count')?.textContent).toBe('1,234件のレビュー');
  },
});

export const Dark = meta.story({
  args: { value: { ...ratings.stars4, count: 87 } },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // Count text contrast is checked by axe (a11y test: 'error'); empty-star outline uses the muted token (3:1).
    await expect(fills(canvasElement)).toEqual({ stars: 5, full: 4, half: 0 });
    await expect(within(canvasElement).getByText('87 reviews')).toBeInTheDocument();
  },
});
