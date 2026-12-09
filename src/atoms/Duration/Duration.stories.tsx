import { expect, within } from 'storybook/test';

import { formatDuration, parseIsoDuration } from '@travel-ui/core';

import preview from '../../../.storybook/preview';
import { legs, segments } from '../../fixtures';
import { Duration } from './Duration';
import { durations } from './fixtures';

// Hidden-text sibling and aria-hidden visible text: assert both, so the accessible name is covered.
const texts = (canvas: HTMLElement) => {
  const root = canvas.querySelector('.tui-duration');
  return { visible: root?.querySelector('time')?.textContent, spoken: root?.querySelector('.tui-visually-hidden')?.textContent };
};

const meta = preview.meta({
  title: 'Atoms/Duration',
  tags: ['status:in-progress'],
  component: Duration,
  args: { locale: 'en', value: segments.cdgDxbOvernight.duration! },
});

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const { visible, spoken } = texts(canvasElement);
    await expect(visible).toBe('6h 15m');
    await expect(spoken).toBe('6 hours, 15 minutes');
    await expect(canvasElement.querySelector('time')).toHaveAttribute('datetime', 'PT6H15M');
    await expect(within(canvasElement).getByText('6 hours, 15 minutes')).toBeInTheDocument();
  },
});

export const MinutesOnly = meta.story({
  args: { value: durations.short },
  play: async ({ canvasElement }) => {
    await expect(texts(canvasElement).visible).toBe('45m');
  },
});

export const HoursOnly = meta.story({
  args: { value: durations.hoursOnly },
  play: async ({ canvasElement }) => {
    await expect(texts(canvasElement).visible).toBe('13h');
  },
});

export const UnnormalizedMinutes = meta.story({
  args: { value: durations.unnormalized },
  play: async ({ canvasElement }) => {
    await expect(texts(canvasElement).visible).toBe('2h 5m');
  },
});

export const LongerThanADay = meta.story({
  args: { value: durations.overDay },
  play: async ({ canvasElement }) => {
    await expect(texts(canvasElement).visible).toBe('26h 30m');
  },
});

export const WithDays = meta.story({
  args: { value: durations.withDays },
  play: async ({ canvasElement }) => {
    await expect(texts(canvasElement).visible).toBe('26h 30m');
  },
});

export const LegTotal = meta.story({
  args: { value: legs.oneStop.duration },
  play: async ({ canvasElement }) => {
    await expect(texts(canvasElement).visible).toBe('16h 45m');
  },
});

// Expected text is computed with Intl: CI (Node 22) and Chromium can differ in digits and bidi marks.
export const RTL = meta.story({
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const minutes = parseIsoDuration(segments.cdgDxbOvernight.duration!)!;
    const { visible, spoken } = texts(canvasElement);
    await expect(visible).toBe(formatDuration(minutes, 'ar', 'narrow'));
    await expect(spoken).toBe(formatDuration(minutes, 'ar', 'long'));
  },
});

export const LongTranslatedStrings = meta.story({
  globals: { locale: 'de' },
  args: { value: durations.overDay },
  play: async ({ canvasElement }) => {
    const minutes = parseIsoDuration(durations.overDay)!;
    const { visible, spoken } = texts(canvasElement);
    await expect(visible).toBe(formatDuration(minutes, 'de', 'narrow'));
    await expect(spoken).toBe(formatDuration(minutes, 'de', 'long'));
  },
});

export const Japanese = meta.story({
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => {
    const minutes = parseIsoDuration(segments.cdgDxbOvernight.duration!)!;
    await expect(texts(canvasElement).visible).toBe(formatDuration(minutes, 'ja', 'narrow'));
  },
});

// Dark scheme: axe checks contrast on every story.
export const Dark = meta.story({
  globals: { scheme: 'dark' },
});
