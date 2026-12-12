import type { Decorator } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { DateRangePicker } from './DateRangePicker';
import { dateRangePickerLocales } from './DateRangePicker.messages';
import { dates, ranges } from './fixtures';

const meta = preview.meta({
  title: 'Organisms/DateRangePicker',
  tags: ['status:in-progress'],
  component: DateRangePicker,
  args: { locale: 'en', min: dates.today, onChange: fn() },
  parameters: { messages: dateRangePickerLocales },
});

const phone: Decorator = (Story) => (
  <div style={{ padding: 'var(--tui-space-4)', inlineSize: 'min(100%, 375px)', boxSizing: 'border-box' }}>
    <Story />
  </div>
);

const day = (root: HTMLElement, date: string) => root.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)!;
const status = (root: HTMLElement) => root.querySelector<HTMLElement>('[role=status]')!;
const focused = () => (document.activeElement as HTMLElement | null)?.dataset['date'];
const oneRegion = (root: HTMLElement) => expect(root.querySelectorAll('[role=status],[aria-live]')).toHaveLength(1);
const noScroll = async (root: HTMLElement) => {
  const el = root.querySelector<HTMLElement>('.tui-date-range-picker')!;
  await expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
};

export const Default = meta.story({
  decorators: [phone],
  play: async ({ canvasElement, args }) => {
    await expect(status(canvasElement)).toHaveTextContent('Choose a departure date');
    const past = day(canvasElement, '2027-01-05');
    await expect(past).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(past);
    await expect(args.onChange).not.toHaveBeenCalled();
    await expect(canvasElement.querySelectorAll('[role=grid]')).toHaveLength(2);
    await expect(canvasElement.querySelectorAll('button[tabindex="0"][data-date]')).toHaveLength(1);
    await oneRegion(canvasElement);
  },
});

export const RangeSelection = meta.story({
  decorators: [phone],
  play: async ({ canvasElement, args }) => {
    await userEvent.click(day(canvasElement, dates.today));
    await expect(args.onChange).toHaveBeenLastCalledWith({ start: dates.today });
    await expect(status(canvasElement)).toHaveTextContent('Choose a return date');
    await userEvent.click(day(canvasElement, dates.weekLater));
    await expect(args.onChange).toHaveBeenLastCalledWith({ start: dates.today, end: dates.weekLater });
    await expect(args.onChange).toHaveBeenCalledTimes(2);
    await expect(status(canvasElement)).toHaveTextContent('7 nights');
    await expect(day(canvasElement, dates.today)).toHaveAttribute('data-range', 'start');
    await expect(day(canvasElement, dates.weekLater)).toHaveAttribute('data-range', 'end');
    await expect(day(canvasElement, dates.today)).toHaveAccessibleName(/Departure/);
    await expect(day(canvasElement, dates.weekLater)).toHaveAccessibleName(/Return/);
    // A click before the start restarts the range.
    await userEvent.click(day(canvasElement, '2027-01-14'));
    await expect(args.onChange).toHaveBeenLastCalledWith({ start: '2027-01-14' });
  },
});

export const RangeSelected = meta.story({
  args: { defaultValue: ranges.week },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    await expect(status(canvasElement)).toHaveTextContent('7 nights');
    await expect(day(canvasElement, '2027-01-15').closest('td')).toHaveAttribute('aria-selected', 'true');
    await expect(day(canvasElement, '2027-01-15')).toHaveAttribute('data-range', 'middle');
    await expect(day(canvasElement, '2027-01-25').closest('td')).toHaveAttribute('aria-selected', 'false');
  },
});

export const SingleDate = meta.story({
  args: { mode: 'single' },
  decorators: [phone],
  play: async ({ canvasElement, args }) => {
    await userEvent.click(day(canvasElement, dates.today));
    await userEvent.click(day(canvasElement, dates.weekLater));
    await expect(args.onChange).toHaveBeenCalledTimes(2);
    await expect(args.onChange).toHaveBeenLastCalledWith({ start: dates.weekLater });
    await expect(status(canvasElement)).toHaveTextContent('Tuesday, January 19, 2027');
    await expect(canvasElement.querySelectorAll('[data-range]')).toHaveLength(1);
  },
});

export const Stay = meta.story({
  args: { kind: 'stay' },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    await expect(status(canvasElement)).toHaveTextContent('Choose a check-in date');
    await userEvent.click(day(canvasElement, dates.today));
    await expect(status(canvasElement)).toHaveTextContent('Choose a check-out date');
    await expect(day(canvasElement, dates.today)).toHaveAccessibleName(/Check-in/);
    await userEvent.click(day(canvasElement, dates.weekLater));
    await expect(day(canvasElement, dates.weekLater)).toHaveAccessibleName(/Check-out/);
  },
});

export const MinMax = meta.story({
  args: { max: '2027-02-10' },
  decorators: [phone],
  play: async ({ canvasElement, args }) => {
    const prev = canvasElement.querySelector<HTMLElement>('[aria-label="Previous month"]')!;
    const next = canvasElement.querySelector<HTMLElement>('[aria-label="Next month"]')!;
    await expect(day(canvasElement, '2027-02-11')).toHaveAttribute('aria-disabled', 'true');
    await expect(day(canvasElement, '2027-02-10')).not.toHaveAttribute('aria-disabled');
    await userEvent.click(day(canvasElement, '2027-02-11'));
    await expect(args.onChange).not.toHaveBeenCalled();
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await expect(prev).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(next);
    await expect(day(canvasElement, '2027-01-12')).not.toBeNull();
  },
});

export const LongRange = meta.story({
  args: { defaultValue: ranges.long },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    await expect(status(canvasElement)).toHaveTextContent('44 nights');
    await expect(day(canvasElement, '2027-02-10').closest('td')).toHaveAttribute('aria-selected', 'true');
    await userEvent.click(canvasElement.querySelector('[aria-label="Next month"]')!);
    await expect(day(canvasElement, '2027-03-05').closest('td')).toHaveAttribute('aria-selected', 'true');
    await expect(day(canvasElement, '2027-03-10')).toHaveAttribute('data-range', 'end');
    await userEvent.click(canvasElement.querySelector('[aria-label="Previous month"]')!);
    await day(canvasElement, dates.longStart).focus();
    await userEvent.keyboard('{PageDown}');
    await userEvent.keyboard('{PageDown}');
    await waitFor(() => expect(focused()).toBe('2027-03-25'));
    await expect(status(canvasElement)).toHaveTextContent('44 nights');
    await expect(day(canvasElement, '2027-03-05').closest('td')).toHaveAttribute('aria-selected', 'true');
  },
});

export const LeapYear = meta.story({
  args: { min: dates.leapDay, defaultValue: { start: dates.leapDay } },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    await expect(day(canvasElement, '2028-02-29')).toHaveAttribute('data-range', 'start');
    await expect(day(canvasElement, '2028-03-01')).not.toBeNull();
    await expect(canvasElement.querySelector('[data-date="2028-02-30"]')).toBeNull();
    await userEvent.click(day(canvasElement, '2028-03-02'));
    await expect(status(canvasElement)).toHaveTextContent('2 nights');
  },
});

export const KeyboardModel = meta.story({
  decorators: [phone],
  play: async ({ canvasElement, args }) => {
    // 2027-01-12 is a Tuesday and `en` starts the week on Sunday.
    day(canvasElement, dates.today).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(focused()).toBe('2027-01-13');
    await userEvent.keyboard('{ArrowDown}');
    await expect(focused()).toBe('2027-01-20');
    await userEvent.keyboard('{ArrowLeft}');
    await expect(focused()).toBe('2027-01-19');
    await userEvent.keyboard('{ArrowUp}');
    await expect(focused()).toBe('2027-01-12');
    await userEvent.keyboard('{Home}');
    await expect(focused()).toBe('2027-01-10');
    await userEvent.keyboard('{End}');
    await expect(focused()).toBe('2027-01-16');
    await userEvent.keyboard('{PageDown}');
    await expect(focused()).toBe('2027-02-16');
    await userEvent.keyboard('{PageUp}');
    await expect(focused()).toBe('2027-01-16');
    await userEvent.keyboard('{Shift>}{PageDown}{/Shift}');
    await expect(focused()).toBe('2028-01-16');
    await userEvent.keyboard('{Shift>}{PageUp}{/Shift}');
    await expect(focused()).toBe('2027-01-16');
    // Moving past the visible months shifts the view.
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}');
    await expect(focused()).toBe('2027-03-20');
    await expect(day(canvasElement, dates.today)).toBeNull();
    await userEvent.keyboard('{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith({ start: '2027-03-20' });
    await userEvent.keyboard(' ');
    await expect(args.onChange).toHaveBeenLastCalledWith({ start: '2027-03-20', end: '2027-03-20' });
  },
});

export const ValidationError = meta.story({
  args: { invalid: true },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const error = canvasElement.querySelector<HTMLElement>('.tui-date-range-picker__error')!;
    await expect(error).toHaveTextContent('Choose a date');
    for (const grid of canvasElement.querySelectorAll('[role=grid]')) await expect(grid).toHaveAttribute('aria-describedby', error.id);
  },
});

export const RTL = meta.story({
  globals: { locale: 'ar', dir: 'rtl' },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(canvasElement.querySelector('.tui-date-range-picker')!).direction).toBe('rtl');
    // First column is Saturday in ar.
    const saturday = new Intl.DateTimeFormat('ar', { weekday: 'long', timeZone: 'UTC' }).format(Date.UTC(2023, 0, 7));
    await expect(canvasElement.querySelector('thead th .tui-visually-hidden')).toHaveTextContent(saturday);
    day(canvasElement, dates.today).focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(focused()).toBe('2027-01-13');
    await userEvent.keyboard('{ArrowRight}');
    await expect(focused()).toBe(dates.today);
    await expect(status(canvasElement)).toHaveTextContent(dateRangePickerLocales.ar.chooseDeparture);
  },
});

export const LongTranslatedStrings = meta.story({
  args: { kind: 'stay', defaultValue: ranges.week },
  globals: { locale: 'de' },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('thead th .tui-visually-hidden')).toHaveTextContent('Montag');
    await expect(status(canvasElement)).toHaveTextContent('7 Nächte');
    await expect(day(canvasElement, dates.weekLater)).toHaveAccessibleName(/Abreise/);
    await noScroll(canvasElement);
  },
});

export const Dark = meta.story({
  args: { defaultValue: ranges.week },
  globals: { scheme: 'dark' },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    await expect(day(canvasElement, dates.today)).toHaveAttribute('data-range', 'start');
  },
});
