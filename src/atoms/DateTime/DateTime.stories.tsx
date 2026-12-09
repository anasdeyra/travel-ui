import { formatDayOffset, formatPlural } from '@travel-ui/core';
import { expect, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { segments } from '../../fixtures';
import { DateTime } from './DateTime';
import { dateTimeLocales } from './DateTime.messages';

const overnight = segments.cdgDxbOvernight;
const dateLine = segments.aklHnlPreviousDay;
const sameDay = segments.dxbNrt;

const meta = preview.meta({
  title: 'Atoms/DateTime',
  tags: ['status:in-progress'],
  component: DateTime,
  args: { locale: 'en', value: overnight.departure.time },
  parameters: { messages: dateTimeLocales },
});

// The wall-clock digits of a Place-local time, formatted by Intl as UTC: the expected text for non-en locales.
const expected = (iso: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(new Date(`${iso}Z`));
const TIME = { hour: 'numeric', minute: '2-digit' } as const;
const DATE_TIME = { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' } as const;

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    // \s: ICU may use a narrow no-break space before PM.
    await expect(within(canvasElement).getByText(/^9:30\sPM$/)).toBeInTheDocument();
    await expect(canvasElement.querySelector('time')).toHaveAttribute('datetime', overnight.departure.time.dateTime);
    await expect(canvasElement.querySelector('sup')).toBeNull();
  },
});

export const DateOnly = meta.story({
  args: { display: 'date' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Thu, Dec 24')).toBeInTheDocument();
  },
});

export const DateAndTime = meta.story({
  args: { display: 'dateTime' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('time')?.textContent).toMatch(/^Thu, Dec 24,? at 9:30\sPM$|^Thu, Dec 24,? 9:30\sPM$/);
  },
});

export const DayOffsetNextDay = meta.story({
  args: { value: overnight.arrival.time, relativeTo: overnight.departure.time },
  play: async ({ canvasElement }) => {
    const offset = canvasElement.querySelector('sup');
    await expect(offset).toHaveTextContent('+1');
    await expect(offset).toHaveAttribute('aria-hidden', 'true');
    // Accessible name of the symbol (FR-A2).
    await expect(within(canvasElement).getByText('next day')).toHaveClass('tui-visually-hidden');
  },
});

export const DayOffsetPreviousDay = meta.story({
  args: { value: dateLine.arrival.time, relativeTo: dateLine.departure.time },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('sup')).toHaveTextContent('-1');
    await expect(within(canvasElement).getByText('previous day')).toBeInTheDocument();
  },
});

export const SameDay = meta.story({
  args: { value: sameDay.arrival.time, relativeTo: sameDay.departure.time },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('sup')).toBeNull();
    await expect(canvasElement.querySelector('.tui-visually-hidden')).toBeNull();
  },
});

export const RTL = meta.story({
  args: { value: overnight.arrival.time, relativeTo: overnight.departure.time },
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('time')?.textContent).toBe(expected(overnight.arrival.time.dateTime, 'ar', TIME));
    await expect(canvasElement.querySelector('sup')?.textContent).toBe(formatDayOffset(1, 'ar'));
    await expect(canvasElement.querySelector('.tui-visually-hidden')?.textContent).toBe(formatPlural(dateTimeLocales.ar.daysLater, 1, 'ar'));
  },
});

export const LongTranslatedStrings = meta.story({
  args: { value: overnight.arrival.time, relativeTo: overnight.departure.time, display: 'dateTime' },
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('time')?.textContent).toBe(expected(overnight.arrival.time.dateTime, 'de', DATE_TIME));
    await expect(within(canvasElement).getByText('am nächsten Tag')).toBeInTheDocument();
  },
});

export const Japanese = meta.story({
  args: { value: overnight.arrival.time, relativeTo: overnight.departure.time, display: 'dateTime' },
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('time')?.textContent).toBe(expected(overnight.arrival.time.dateTime, 'ja', DATE_TIME));
    await expect(canvasElement.querySelector('.tui-visually-hidden')?.textContent).toBe('1日後');
  },
});

export const Dark = meta.story({
  args: { value: overnight.arrival.time, relativeTo: overnight.departure.time },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // The offset colour contrast is checked by axe (a11y test: 'error').
    await expect(canvasElement.querySelector('sup')).toHaveTextContent('+1');
  },
});
