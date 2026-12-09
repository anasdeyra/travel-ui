import { describeConnection, formatDuration } from '@travel-ui/core';
import type { Leg, Segment } from '@travel-ui/core';
import { expect } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { legs, segments } from '../../fixtures';
import { ConnectionInfo } from './ConnectionInfo';
import { connectionInfoLocales } from './ConnectionInfo.messages';

// The first Connection of a Leg, as the props of ConnectionInfo.
const pair = (leg: Leg) => ({ arriving: leg.segments[0]!, departing: leg.segments[1]!, connection: leg.connections?.[0] });

const meta = preview.meta({
  title: 'Molecules/ConnectionInfo',
  tags: ['status:in-progress'],
  component: ConnectionInfo,
  args: { locale: 'en', ...pair(legs.oneStop) },
  parameters: { messages: connectionInfoLocales },
});

const parts = (canvas: HTMLElement) => ({
  root: canvas.querySelector<HTMLElement>('.tui-connection-info')!,
  warnings: Array.from(canvas.querySelectorAll('.tui-connection-info__warning')),
  summary: canvas.querySelector('.tui-connection-info__summary')!,
  route: canvas.querySelector('.tui-connection-info__route'),
});
// The connection time as the Duration atom shows it, computed from the same core helper.
const spoken = (a: Segment, d: Segment, locale = 'en') => formatDuration(describeConnection(a, d).minutes!, locale, 'long');

export const Default = meta.story({
  play: async ({ canvasElement, args }) => {
    const { summary, warnings } = parts(canvasElement);
    await expect(summary).toHaveTextContent('Connection');
    await expect(summary.querySelector('time')).toHaveTextContent(formatDuration(describeConnection(args.arriving, args.departing).minutes!, 'en', 'narrow'));
    await expect(summary).toHaveTextContent(spoken(args.arriving, args.departing));
    await expect(summary).toHaveTextContent('Dubai International');
    await expect(warnings).toHaveLength(0);
  },
});

export const Overnight = meta.story({
  args: pair(legs.overnightConnection),
  play: async ({ canvasElement }) => {
    const { warnings } = parts(canvasElement);
    await expect(warnings).toHaveLength(1);
    await expect(warnings[0]).toHaveTextContent('Overnight connection');
  },
});

export const SelfTransfer = meta.story({
  args: pair(legs.selfTransfer),
  play: async ({ canvasElement }) => {
    const { warnings } = parts(canvasElement);
    await expect(warnings).toHaveLength(1);
    await expect(warnings[0]).toHaveTextContent('Self-transfer');
    await expect(warnings[0]).toHaveTextContent('Separate tickets. You may need to collect your bags, check in again and go through security.');
  },
});

export const AirportChange = meta.story({
  args: pair(legs.airportChange),
  play: async ({ canvasElement }) => {
    const { warnings, route } = parts(canvasElement);
    await expect(warnings).toHaveLength(1);
    await expect(warnings[0]).toHaveTextContent('Change airports');
    // The visible route is aria-hidden; its spoken twin carries the airport names.
    await expect(route).toHaveAttribute('aria-hidden', 'true');
    await expect(route).toHaveTextContent('CDGORY');
    const hidden = warnings[0]!.querySelector('.tui-visually-hidden');
    await expect(hidden).toHaveTextContent('from Paris Charles de Gaulle to Paris Orly');
  },
});

export const TerminalChange = meta.story({
  args: pair(legs.terminalChange),
  play: async ({ canvasElement }) => {
    const { warnings } = parts(canvasElement);
    await expect(warnings).toHaveLength(1);
    await expect(warnings[0]).toHaveTextContent('Change terminal: 2E to 2F');
  },
});

export const ShortConnection = meta.story({
  args: pair(legs.shortConnection),
  play: async ({ canvasElement }) => {
    const { warnings } = parts(canvasElement);
    await expect(warnings).toHaveLength(1);
    await expect(warnings[0]).toHaveTextContent('Shorter than the minimum connection time');
  },
});

// Worst case for wrapping: separate tickets, another airport, and a departure the next day.
export const SelfTransferAirportChange = meta.story({
  args: {
    arriving: segments.jfkCdgLate,
    departing: {
      ...segments.oryDoh,
      departure: { ...segments.oryDoh.departure, time: { ...segments.oryDoh.departure.time, dateTime: '2026-12-25T07:30:00' } },
    },
    connection: { selfTransfer: true },
  },
  play: async ({ canvasElement }) => {
    const { root, warnings } = parts(canvasElement);
    await expect(warnings.map((w) => w.querySelector('strong')?.textContent ?? w.textContent?.slice(0, 9))).toEqual(['Self-transfer', 'Change airports', 'Overnight']);
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

// An unknown time zone: the connection time cannot be computed, so it is left out and nothing else breaks.
export const UnknownConnectionTime = meta.story({
  args: {
    arriving: segments.cdgDxbOvernight,
    departing: {
      ...segments.dxbNrt,
      departure: { ...segments.dxbNrt.departure, time: { ...segments.dxbNrt.departure.time, timeZone: 'Not/AZone' } },
    },
  },
  play: async ({ canvasElement }) => {
    const { summary, warnings } = parts(canvasElement);
    await expect(summary.querySelector('.tui-duration')).toBeNull();
    await expect(summary).toHaveTextContent('Connection');
    await expect(summary).toHaveTextContent('Dubai International');
    await expect(warnings).toHaveLength(0);
  },
});

export const RTL = meta.story({
  args: pair(legs.airportChange),
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { root, warnings, route } = parts(canvasElement);
    await expect(getComputedStyle(root).direction).toBe('rtl');
    await expect(warnings[0]).toHaveTextContent(connectionInfoLocales.ar.airportChange);
    // The arrow head sits on the inline-end side (the left in RTL) through logical properties, and no glyph is mirrored.
    const arrow = route!.querySelector('.tui-connection-info__arrow')!;
    const head = getComputedStyle(arrow, '::after');
    await expect(head.insetInlineEnd).toBe('0px');
    await expect(head.left).toBe('0px');
    await expect(head.rotate).toBe('-45deg');
    await expect(route).not.toHaveTextContent(/[→←]/);
  },
});

export const LongTranslatedStrings = meta.story({
  args: {
    arriving: segments.jfkCdgLate,
    departing: {
      ...segments.oryDoh,
      departure: { ...segments.oryDoh.departure, time: { ...segments.oryDoh.departure.time, dateTime: '2026-12-25T07:30:00' } },
    },
    connection: { selfTransfer: true },
  },
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => {
    const { root, warnings } = parts(canvasElement);
    await expect(warnings[0]).toHaveTextContent('Selbsttransfer');
    await expect(warnings[1]).toHaveTextContent('Flughafenwechsel');
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const Japanese = meta.story({
  args: pair(legs.terminalChange),
  globals: { locale: 'ja' },
  play: async ({ canvasElement, args }) => {
    const { summary, warnings } = parts(canvasElement);
    await expect(summary).toHaveTextContent('乗継');
    await expect(summary).toHaveTextContent(spoken(args.arriving, args.departing, 'ja'));
    await expect(warnings[0]).toHaveTextContent('ターミナル変更：2Eから2Fへ');
  },
});

export const Dark = meta.story({
  args: pair(legs.selfTransfer),
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // The warning colour and text contrast are checked by axe (a11y test: 'error').
    await expect(parts(canvasElement).warnings).toHaveLength(1);
  },
});
