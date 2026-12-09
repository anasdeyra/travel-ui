import { formatPlural } from '@travel-ui/core';
import { expect } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { availability } from '../../fixtures';
import { AvailabilityBadge } from './AvailabilityBadge';
import { availabilityBadgeLocales } from './AvailabilityBadge.messages';
import { badgeAvailability } from './fixtures';

const meta = preview.meta({
  title: 'Atoms/AvailabilityBadge',
  tags: ['status:in-progress'],
  component: AvailabilityBadge,
  args: { locale: 'en', availability: availability.limited3 },
  parameters: { messages: availabilityBadgeLocales },
});

const badge = (canvas: HTMLElement) => canvas.querySelector('.tui-availability-badge') as HTMLElement;

export const Available = meta.story({
  args: { availability: availability.available },
  play: async ({ canvasElement }) => {
    await expect(badge(canvasElement)).toHaveTextContent('Available');
    await expect(badge(canvasElement)).toHaveAttribute('data-status', 'available');
  },
});

export const Limited = meta.story({
  play: async ({ canvasElement }) => {
    await expect(badge(canvasElement)).toHaveTextContent('Only 3 left');
    await expect(badge(canvasElement)).toHaveAttribute('data-status', 'limited');
    // The label is visible text: no aria-label, no role, no hidden text.
    await expect(badge(canvasElement)).not.toHaveAttribute('aria-label');
    await expect(badge(canvasElement)).not.toHaveAttribute('role');
  },
});

export const LimitedOne = meta.story({
  args: { availability: availability.limited1 },
  play: async ({ canvasElement }) => {
    await expect(badge(canvasElement)).toHaveTextContent('Only 1 left');
  },
});

// A count that cannot be shown falls back to a label with no number. The atom does not turn it into sold out.
export const LimitedZeroCount = meta.story({
  args: { availability: badgeAvailability.limitedZero },
  play: async ({ canvasElement }) => {
    await expect(badge(canvasElement)).toHaveTextContent('Limited availability');
    await expect(badge(canvasElement)).toHaveAttribute('data-status', 'limited');
  },
});

export const LimitedFractionalCount = meta.story({
  args: { availability: badgeAvailability.limitedFractional },
  play: async ({ canvasElement }) => {
    await expect(badge(canvasElement)).toHaveTextContent('Limited availability');
  },
});

export const OnRequest = meta.story({
  args: { availability: availability.onRequest },
  play: async ({ canvasElement }) => {
    await expect(badge(canvasElement)).toHaveTextContent('On request');
    await expect(badge(canvasElement)).toHaveAttribute('data-status', 'onRequest');
  },
});

export const SoldOut = meta.story({
  args: { availability: availability.soldOut },
  play: async ({ canvasElement }) => {
    await expect(badge(canvasElement)).toHaveTextContent('Sold out');
    await expect(badge(canvasElement)).toHaveAttribute('data-status', 'soldOut');
  },
});

// FR-M3: a status change animates colour instead of snapping.
export const ColourTransition = meta.story({
  play: async ({ canvasElement }) => {
    const style = getComputedStyle(badge(canvasElement));
    await expect(style.transitionProperty).toContain('color');
    await expect(style.transitionDuration).toContain('0.2s');
  },
});

export const ReducedMotion = meta.story({
  globals: { motion: 'reduce' },
  play: async ({ canvasElement }) => {
    // Reduced motion keeps a short crossfade: the tokens set 100 ms, never 0.
    await expect(getComputedStyle(badge(canvasElement)).transitionDuration).toContain('0.1s');
  },
});

// Arabic has six plural categories: `few` (3), `two` (2) and `many` (11) each use their own form.
export const RTL = meta.story({
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(badge(canvasElement)).direction).toBe('rtl');
    await expect(badge(canvasElement).textContent).toBe(formatPlural(availabilityBadgeLocales.ar.limited, 3, 'ar'));
    await expect(badge(canvasElement).textContent).toBe('تبقى 3 فقط');
  },
});

export const RTLMany = meta.story({
  args: { availability: availability.limited11 },
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    await expect(badge(canvasElement).textContent).toBe(formatPlural(availabilityBadgeLocales.ar.limited, 11, 'ar'));
    await expect(badge(canvasElement).textContent).toBe('تبقى 11 فقط');
  },
});

export const RTLTwo = meta.story({
  args: { availability: availability.limited2 },
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    await expect(badge(canvasElement).textContent).toBe(formatPlural(availabilityBadgeLocales.ar.limited, 2, 'ar'));
    await expect(badge(canvasElement).textContent).toBe('تبقى اثنان فقط');
  },
});

export const LongTranslatedStrings = meta.story({
  args: { availability: badgeAvailability.limitedZero },
  globals: { locale: 'de' },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: '8rem' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    await expect(badge(canvasElement)).toHaveTextContent('Begrenzte Verfügbarkeit');
    // The label wraps inside a narrow container instead of overflowing it.
    const container = badge(canvasElement).parentElement!;
    await expect(container.scrollWidth).toBeLessThanOrEqual(container.clientWidth);
  },
});

export const French = meta.story({
  args: { availability: availability.limited1 },
  globals: { locale: 'fr' },
  play: async ({ canvasElement }) => {
    await expect(badge(canvasElement)).toHaveTextContent('Plus que 1 disponible');
  },
});

export const Japanese = meta.story({
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => {
    await expect(badge(canvasElement)).toHaveTextContent('残り3');
  },
});

// Above 9 a counter like つ would be wrong: the Japanese label carries no counter.
export const JapaneseEleven = meta.story({
  args: { availability: availability.limited11 },
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => {
    await expect(badge(canvasElement)).toHaveTextContent('残り11');
    await expect(badge(canvasElement).textContent).toBe(formatPlural(availabilityBadgeLocales.ja.limited, 11, 'ja'));
  },
});

// Missing data at runtime renders nothing instead of throwing.
export const MissingAvailability = meta.story({
  args: { availability: undefined as never },
  play: async ({ canvasElement }) => {
    await expect(badge(canvasElement)).toBeNull();
  },
});

export const Dark = meta.story({
  args: { availability: availability.soldOut },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // Colour contrast is checked by axe (a11y test: 'error').
    await expect(badge(canvasElement)).toHaveTextContent('Sold out');
  },
});
