import { formatPlural } from '@travel-ui/core';
import type { ReactElement } from 'react';
import { expect, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { carriers, segments } from '../../fixtures';
import { segmentLocales } from './Segment.messages';
import { Segment } from './Segment';

const overnight = segments.cdgDxbOvernight;
// The same Segment without the provider's duration, so the clocks are the only source.
const { duration: _duration, ...withoutDuration } = overnight;

const meta = preview.meta({
  title: 'Molecules/Segment',
  tags: ['status:in-progress'],
  component: Segment,
  // Relative logoBaseUrl: GitHub Pages serves Storybook under a sub-path, so '/carriers/' would 404 there.
  args: { locale: 'en', logoBaseUrl: 'carriers/', segment: overnight },
  parameters: { messages: segmentLocales },
});

/** The 375 px phone width of NFR-A1/A5: the row wraps and never scrolls sideways. */
const phone = (Story: () => ReactElement) => (
  <div style={{ inlineSize: 'min(100%, 375px)' }}>
    <Story />
  </div>
);

const root = (canvasElement: HTMLElement) => canvasElement.querySelector<HTMLElement>('.tui-segment')!;
const hidden = (canvasElement: HTMLElement) =>
  Array.from(canvasElement.querySelectorAll('.tui-visually-hidden')).map((el) => el.textContent);

/** Spoken text in DOM order: visible text minus aria-hidden parts, plus visually hidden text. */
function spoken(el: HTMLElement): string {
  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
    if (!(node instanceof HTMLElement) || node.getAttribute('aria-hidden') === 'true') return '';
    return Array.from(node.childNodes).map(walk).join(' ');
  };
  return walk(el).replace(/\s+/g, ' ').trim();
}

export const Default = meta.story({
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const text = spoken(root(canvasElement));
    // DOM order = reading order: carrier, flight, departure, duration, arrival.
    const order = ['Emirates', 'Flight E K 74', 'Departs', '9:30', 'Paris Charles de Gaulle', 'Terminal 2E', '6 hours, 15 minutes', 'Arrives', '6:45', 'next day', 'Dubai International', 'Terminal 3'];
    let at = -1;
    for (const part of order) {
      const next = text.search(new RegExp(part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      await expect(next).toBeGreaterThan(at);
      at = next;
    }
    // The visible flight number is hidden from assistive tech; its spelled sibling is spoken.
    const flight = canvasElement.querySelector('.tui-segment__flight')!;
    await expect(flight).toHaveTextContent('EK 74');
    await expect(flight).toHaveAttribute('aria-hidden', 'true');
    await expect(hidden(canvasElement)).toContain('Flight E K 74');
    await expect(canvasElement.querySelector('sup')).toHaveTextContent('+1');
    await expect(within(canvasElement).getByText('next day')).toHaveClass('tui-visually-hidden');
    // Logo files load from the relative base: no 404 under the Pages sub-path.
    await expect(canvasElement.querySelector('img')!.getAttribute('src')).toMatch(/^carriers\//);
    await expect(root(canvasElement).scrollWidth).toBeLessThanOrEqual(root(canvasElement).clientWidth);
  },
});

export const SameDay = meta.story({
  args: { segment: segments.dxbNrt },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('sup')).toBeNull();
    await expect(within(canvasElement).getByText('7 hours, 45 minutes')).toBeInTheDocument();
  },
});

export const PreviousDay = meta.story({
  args: { segment: segments.aklHnlPreviousDay },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('sup')).toHaveTextContent('-1');
    await expect(within(canvasElement).getByText('previous day')).toBeInTheDocument();
  },
});

export const Codeshare = meta.story({
  args: { segment: segments.codeshare },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Operated by Japan Airlines')).toBeInTheDocument();
    await expect(canvasElement.querySelector('.tui-segment__flight')).toHaveTextContent('AF 292');
  },
});

export const CodeshareOperatingNumber = meta.story({
  args: { segment: segments.codeshareOperatingNumber },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Operated by Japan Airlines JL 5055')).toBeInTheDocument();
  },
});

export const NoTerminals = meta.story({
  args: { segment: segments.cdgDoh },
  play: async ({ canvasElement }) => {
    // cdgDoh has a departure terminal only: nothing is shown for the missing arrival terminal.
    await expect(canvasElement.querySelectorAll('.tui-segment__terminal')).toHaveLength(1);
  },
});

export const NoDuration = meta.story({
  // No provider duration: derived from the two clocks (CDG 21:30 to DXB 06:45 next day = 6h15m).
  args: { segment: withoutDuration },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('6 hours, 15 minutes')).toBeInTheDocument();
  },
});

export const NoDurationNoClock = meta.story({
  // Neither a duration nor a valid clock: the duration is left out, the rest still renders.
  args: {
    segment: {
      ...withoutDuration,
      arrival: { ...overnight.arrival, time: { dateTime: 'not a date', timeZone: overnight.arrival.time.timeZone } },
    },
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.tui-duration')).toBeNull();
    await expect(canvasElement.querySelector('.tui-segment__end--departure time')).toBeInTheDocument();
  },
});

export const UnknownCarrier = meta.story({
  // Hidden name: the accessible-name guard needs a spoken sibling for the aria-hidden code fallback.
  args: { segment: { ...overnight, marketingCarrier: carriers.ul }, showCarrierName: false },
  play: async ({ canvasElement }) => {
    // No logo file for this code: the text fallback shows, the name is still the one accessible name.
    await expect(canvasElement.querySelector('img')).toBeNull();
    await expect(within(canvasElement).getByText('SriLankan Airlines')).toHaveClass('tui-visually-hidden');
  },
});

export const HiddenCarrierName = meta.story({
  args: { showCarrierName: false },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Emirates')).toHaveClass('tui-visually-hidden');
  },
});

export const RTL = meta.story({
  args: { segment: segments.codeshare },
  decorators: [phone],
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const el = root(canvasElement);
    await expect(getComputedStyle(el).direction).toBe('rtl');
    // Messages flow down to the composed atoms: Arabic "next day" and the Arabic operated-by line.
    await expect(hidden(canvasElement)).toContain(formatPlural(segmentLocales.ar.daysLater, 1, 'ar'));
    await expect(hidden(canvasElement)).toContain('الوصول');
    await expect(within(canvasElement).getByText('تشغيل Japan Airlines')).toBeInTheDocument();
    // The departure sits at the inline start, which is the right edge in rtl.
    const dep = el.querySelector('.tui-segment__end--departure')!.getBoundingClientRect();
    const arr = el.querySelector('.tui-segment__end--arrival')!.getBoundingClientRect();
    await expect(dep.left).toBeGreaterThan(arr.left);
    // The arrowhead is on the inline end, mirrored: it lies on the arrival (left) side.
    const line = el.querySelector('.tui-segment__line')!;
    await expect(getComputedStyle(line, '::after').insetInlineEnd).toBe('0px');
    const head = line.getBoundingClientRect();
    await expect(parseFloat(getComputedStyle(line, '::after').right)).toBeGreaterThanOrEqual(0);
    await expect(head.width).toBeGreaterThan(0);
    await expect(getComputedStyle(line, '::after').rotate).toBe('-45deg');
  },
});

export const French = meta.story({
  decorators: [phone],
  globals: { locale: 'fr' },
  play: async ({ canvasElement }) => {
    // Composed messages flow down: the Day offset is French inside the Segment.
    await expect(within(canvasElement).getByText('le lendemain')).toBeInTheDocument();
    await expect(hidden(canvasElement)).toContain('Vol E K 74');
    await expect(hidden(canvasElement)).toContain('Arrivée');
  },
});

export const LongTranslatedStrings = meta.story({
  args: { segment: segments.codeshare },
  decorators: [phone],
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => {
    const el = root(canvasElement);
    await expect(within(canvasElement).getByText('Durchgeführt von Japan Airlines')).toBeInTheDocument();
    await expect(within(canvasElement).getAllByText('Terminal 2E')).toHaveLength(1);
    await expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);
  },
});

export const Japanese = meta.story({
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => {
    await expect(hidden(canvasElement)).toContain('1日後');
    await expect(hidden(canvasElement)).toContain('到着');
  },
});

export const Dark = meta.story({
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // Time and muted text contrast is checked by axe (a11y test: 'error').
    await expect(canvasElement.querySelector('sup')).toHaveTextContent('+1');
  },
});

export const CodeshareDark = meta.story({
  args: { segment: segments.codeshare },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Operated by Japan Airlines')).toBeInTheDocument();
  },
});
