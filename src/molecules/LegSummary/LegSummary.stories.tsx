import type { Leg } from '@travel-ui/core';
import type { ReactElement } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { carriers, legs, offers, segments } from '../../fixtures';
import { legSummaryLocales } from './LegSummary.messages';
import { LegSummary } from './LegSummary';

// The provider sent neither a Leg nor a Segment duration: the clocks are the only source (DXB 09:30 to NRT 22:15 = 7h45m).
const noDuration = legs.noDuration;
// A carrier with no logo file, shown with its visible name: the code fallback is aria-hidden and the name is spoken.
const unknownCarrier: Leg = { id: 'leg-unknown-carrier', segments: [{ ...segments.dxbNrt, marketingCarrier: carriers.ul }] };

const meta = preview.meta({
  title: 'Molecules/LegSummary',
  tags: ['status:in-progress'],
  component: LegSummary,
  // Relative logoBaseUrl: GitHub Pages serves Storybook under a sub-path, so '/carriers/' would 404 there.
  args: { locale: 'en', logoBaseUrl: 'carriers/', leg: legs.oneStop },
  parameters: { messages: legSummaryLocales },
});

/** The 375 px phone width of NFR-A1/A5: the row wraps and never scrolls sideways. */
const phone = (Story: () => ReactElement) => (
  <div style={{ inlineSize: 'min(100%, 375px)' }}>
    <Story />
  </div>
);

const parts = (canvas: HTMLElement) => {
  const details = canvas.querySelector<HTMLDetailsElement>('.tui-leg-summary')!;
  return {
    details,
    summary: details.querySelector<HTMLElement>('summary')!,
    panel: details.querySelector<HTMLElement>('.tui-leg-summary__panel')!,
    items: Array.from(details.querySelectorAll('.tui-leg-summary__panel > li')),
    chips: Array.from(details.querySelectorAll('.tui-leg-summary__chip')).map((c) => c.textContent),
    operated: details.querySelector('.tui-leg-summary__operated'),
  };
};

/** Spoken text in DOM order: visible text minus aria-hidden parts, plus visually hidden text. */
function spoken(el: HTMLElement): string {
  const walk = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
    if (!(node instanceof HTMLElement) || node.getAttribute('aria-hidden') === 'true') return '';
    return Array.from(node.childNodes).map(walk).join(' ');
  };
  return walk(el).replace(/\s+/g, ' ').trim();
}

/**
 * Trusted key presses and pointer moves. Testing Library's userEvent dispatches untrusted events, which never activate
 * a <summary> nor set :hover; the Vitest browser API drives the real browser. Absent outside the test run (the static
 * site), where the caller skips the check.
 */
async function browser() {
  // MODE is replaced at build time, so the static site bundles no test code.
  if (import.meta.env.MODE !== 'test') return undefined;
  return (await import('vitest/browser')).userEvent;
}

/** Every style rule of the page, inside @layer and @media blocks too. */
function rules(): CSSStyleRule[] {
  const walk = (list: CSSRuleList): CSSStyleRule[] =>
    Array.from(list).flatMap((r) => (r instanceof CSSStyleRule ? [r] : 'cssRules' in r ? walk((r as CSSGroupingRule).cssRules) : []));
  return Array.from(document.styleSheets).flatMap((s) => walk(s.cssRules));
}

export const Default = meta.story({
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { details, summary, panel, items, chips, operated } = parts(canvasElement);
    // Collapsed: the panel is in the DOM but not rendered.
    await expect(details.open).toBe(false);
    await expect(panel.checkVisibility()).toBe(false);
    // DOM order = reading order: departure, duration, stops, arrival with its Day offset, carriers, then the cue.
    const text = spoken(summary);
    const order = ['Departs', '9:30', 'Paris Charles de Gaulle', '16 hours, 45 minutes', '1 stop', 'Dubai International', 'Arrives', '10:15', 'next day', 'Tokyo Narita', 'Emirates', 'Flight details'];
    let at = -1;
    for (const part of order) {
      const next = text.indexOf(part, at + 1);
      await expect(next, part).toBeGreaterThan(at);
      at = next;
    }
    // One mark per marketing carrier, no codeshare line, no chips.
    await expect(summary.querySelectorAll('.tui-carrier-logo')).toHaveLength(1);
    await expect(operated).toBeNull();
    await expect(chips).toEqual([]);
    // NFR-A3 target size, and the logo loads from the relative base (no 404 under the Pages sub-path).
    await expect(summary.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
    await expect(summary.querySelector('img')!.getAttribute('src')).toMatch(/^carriers\//);
    // The state layer and the press move on the spring tokens (linear(), or the cubic-bezier fallback).
    await expect(getComputedStyle(summary).transitionTimingFunction).toMatch(/linear\(|cubic-bezier\(/);
    // Click opens: Segment, Connection, Segment (2n - 1 items, in travel order), and click closes again.
    await userEvent.click(summary);
    await expect(details.open).toBe(true);
    await expect(items).toHaveLength(3);
    await expect(items.map((li) => li.firstElementChild!.className)).toEqual(['tui-segment', 'tui-connection-info', 'tui-segment']);
    await userEvent.click(summary);
    await expect(details.open).toBe(false);
    await expect(details.scrollWidth).toBeLessThanOrEqual(details.clientWidth);
  },
});

export const Expanded = meta.story({
  args: { defaultOpen: true },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { details, panel } = parts(canvasElement);
    await expect(details.open).toBe(true);
    await expect(panel.checkVisibility()).toBe(true);
    await expect(within(panel).getByText('Connection')).toBeInTheDocument();
    // Open: the chevron points up.
    await expect(getComputedStyle(details.querySelector('.tui-leg-summary__chevron')!).rotate).toBe('225deg');
  },
});

export const Nonstop = meta.story({
  args: { leg: legs.openJawReturn },
  play: async ({ canvasElement }) => {
    const { items, summary } = parts(canvasElement);
    await expect(within(summary).getByText('Nonstop')).toBeInTheDocument();
    await expect(items).toHaveLength(1);
    await expect(canvasElement.querySelector('.tui-connection-info')).toBeNull();
  },
});

export const TwoStops = meta.story({
  args: { leg: legs.twoStops, defaultOpen: true },
  play: async ({ canvasElement }) => {
    const { items, summary } = parts(canvasElement);
    await expect(within(summary).getByText('2 stops')).toBeInTheDocument();
    // Three Segments and the two Connections between them.
    await expect(items).toHaveLength(5);
    await expect(canvasElement.querySelectorAll('.tui-connection-info')).toHaveLength(2);
  },
});

export const Codeshare = meta.story({
  args: { leg: legs.nonstop },
  play: async ({ canvasElement }) => {
    // 14 CFR 257.5: the operating carrier is on the collapsed row, not only behind the toggle.
    const { operated, summary } = parts(canvasElement);
    await expect(operated).toHaveTextContent('Operated by Japan Airlines');
    await expect(operated!.checkVisibility()).toBe(true);
    // Read after the marketing carrier, not before it.
    const text = spoken(summary);
    await expect(text.indexOf('Air France')).toBeLessThan(text.indexOf('Operated by Japan Airlines'));
  },
});

export const CodeshareMultiCarrier = meta.story({
  args: { leg: legs.codeshareMulti },
  play: async ({ canvasElement }) => {
    const { operated, summary } = parts(canvasElement);
    // Air France and ANA market it; only Japan Airlines operates a flight it does not market.
    await expect(summary.querySelectorAll('.tui-carrier-logo')).toHaveLength(2);
    await expect(operated).toHaveTextContent('Operated by Japan Airlines');
  },
});

export const OvernightConnection = meta.story({
  args: { leg: legs.overnightConnection, defaultOpen: true },
  play: async ({ canvasElement }) => {
    const { summary, panel, chips } = parts(canvasElement);
    // StopsIndicator says it in the row, ConnectionInfo in the panel; LegSummary adds no chip of its own.
    await expect(within(summary).getByText('Overnight connection')).toBeInTheDocument();
    await expect(within(panel).getByText('Overnight connection')).toBeInTheDocument();
    await expect(chips).toEqual([]);
  },
});

export const SelfTransfer = meta.story({
  args: { leg: legs.selfTransfer },
  play: async ({ canvasElement }) => {
    const { chips, summary } = parts(canvasElement);
    await expect(chips).toEqual(['Self-transfer']);
    // Two tickets, two marketing carriers.
    await expect(summary.querySelectorAll('.tui-carrier-logo')).toHaveLength(2);
  },
});

export const AirportChange = meta.story({
  args: { leg: legs.airportChange },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).chips).toEqual(['Change airports']);
  },
});

export const ShortConnection = meta.story({
  args: { leg: legs.shortConnection, defaultOpen: true },
  play: async ({ canvasElement }) => {
    const { chips, panel } = parts(canvasElement);
    await expect(chips).toEqual([]);
    await expect(within(panel).getByText('Shorter than the minimum connection time')).toBeInTheDocument();
  },
});

export const NoDuration = meta.story({
  args: { leg: noDuration },
  play: async ({ canvasElement }) => {
    // No provider duration: derived from the clocks, across the two zones.
    await expect(within(parts(canvasElement).summary).getByText('7 hours, 45 minutes')).toBeInTheDocument();
  },
});

export const NoDurationNoClock = meta.story({
  args: {
    leg: {
      ...noDuration,
      segments: [{ ...segments.dxbNrtNoDuration, arrival: { ...segments.dxbNrtNoDuration.arrival, time: { dateTime: 'not a date', timeZone: 'Asia/Tokyo' } } }],
    },
  },
  play: async ({ canvasElement }) => {
    // Neither a duration nor a valid clock: the duration is left out, the rest still renders.
    const { summary } = parts(canvasElement);
    await expect(summary.querySelector('.tui-duration')).toBeNull();
    await expect(summary.querySelector('.tui-leg-summary__end--departure time')).toBeInTheDocument();
  },
});

export const UnknownCarrier = meta.story({
  args: { leg: unknownCarrier },
  play: async ({ canvasElement }) => {
    // No logo file: the code fallback is aria-hidden and the visible name is the spoken one (accessible-name guard passes).
    const { summary } = parts(canvasElement);
    await expect(summary.querySelector('img')).toBeNull();
    await expect(within(summary).getByText('UL')).toHaveAttribute('aria-hidden', 'true');
    await expect(within(summary).getByText('SriLankan Airlines')).toHaveClass('tui-carrier-logo__name');
  },
});

export const OpenJaw = meta.story({
  // Open-jaw is a property of the Offer (ADR 0007): two LegSummaries, nothing assumes the return mirrors the outbound.
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--tui-space-3)' }}>
      {offers.openJaw.legs.map((leg) => (
        <LegSummary key={leg.id} {...args} leg={leg} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [outbound, back] = Array.from(canvasElement.querySelectorAll<HTMLElement>('summary'));
    const codes = (s: HTMLElement) => Array.from(s.querySelectorAll('.tui-leg-summary__code'))
      .map((c) => c.querySelector('[aria-hidden]')?.textContent);
    await expect(codes(outbound!)).toEqual(['CDG', 'NRT']);
    await expect(codes(back!)).toEqual(['KIX', 'CDG']);
  },
});

export const KeyboardToggle = meta.story({
  play: async ({ canvasElement }) => {
    const { details, summary } = parts(canvasElement);
    // The native disclosure button: in the tab order, exposed with its expanded state (FR-C6).
    await expect(summary.tabIndex).toBe(0);
    const keys = await browser();
    if (!keys) return;
    summary.focus();
    await keys.keyboard('{Enter}');
    await expect(details.open).toBe(true);
    await keys.keyboard('{Enter}');
    await expect(details.open).toBe(false);
    await keys.keyboard(' ');
    await expect(details.open).toBe(true);
    await keys.keyboard(' ');
    await expect(details.open).toBe(false);
    // Focus stays on the row and the ring is drawn from the focus tokens.
    await expect(document.activeElement).toBe(summary);
    await expect(summary.matches(':focus-visible')).toBe(true);
    const style = getComputedStyle(summary);
    await expect(style.outlineStyle).toBe('solid');
    await expect(style.outlineWidth).toBe(getComputedStyle(document.documentElement).getPropertyValue('--tui-focus-ring-width').trim());
  },
});

export const HoverAndPress = meta.story({
  play: async ({ canvasElement }) => {
    const { summary } = parts(canvasElement);
    // FR-M2: the state layer and the press scale come from the state tokens.
    const on = (pseudo: string) => rules().filter((r) => r.selectorText === `.tui-leg-summary__summary${pseudo}`);
    await expect(on(':hover').map((r) => r.style.backgroundColor)).toEqual(['var(--tui-color-state-hover)']);
    await expect(on(':active').map((r) => [r.style.backgroundColor, r.style.scale])).toEqual([
      ['var(--tui-color-state-pressed)', 'var(--tui-scale-pressed)'],
    ]);
    const pointer = await browser();
    if (!pointer) return;
    const rest = getComputedStyle(summary).backgroundColor;
    await pointer.hover(summary);
    // The layer fades in: wait for the effects transition to finish.
    await new Promise((resolve) => setTimeout(resolve, 400));
    await expect(getComputedStyle(summary).backgroundColor).not.toBe(rest);
    await pointer.unhover(summary);
  },
});

export const ReducedMotion = meta.story({
  args: { defaultOpen: true },
  globals: { motion: 'reduce' },
  play: async ({ canvasElement }) => {
    const { details, summary } = parts(canvasElement);
    const chevron = details.querySelector('.tui-leg-summary__chevron')!;
    // Spatial motion is gone (chevron turn, press scale, panel slide); the effects stay as short crossfades.
    await expect(getComputedStyle(chevron).transitionDuration).toBe('0s');
    await expect(getComputedStyle(summary).transitionDuration).toBe('0.1s, 0s');
    await expect(getComputedStyle(details, '::details-content').transitionDuration).toBe('0.1s, 0s, 0.1s');
    // Both ways: it still closes and opens.
    await userEvent.click(summary);
    await expect(details.open).toBe(false);
    await userEvent.click(summary);
    await expect(details.open).toBe(true);
  },
});

export const RTL = meta.story({
  args: { leg: legs.nonstop, defaultOpen: true },
  decorators: [phone],
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { details, summary, panel } = parts(canvasElement);
    await expect(getComputedStyle(details).direction).toBe('rtl');
    // Messages flow down to every composed component: Arabic cue, Arabic operated-by line, Arabic Segment labels.
    await expect(within(summary).getByText('تفاصيل الرحلة')).toBeInTheDocument();
    await expect(parts(canvasElement).operated).toHaveTextContent('تشغيل Japan Airlines');
    await expect(within(panel).getAllByText('الوصول').length).toBeGreaterThan(0);
    // The departure sits at the inline start (right), the chevron at the inline end (left).
    const dep = summary.querySelector('.tui-leg-summary__end--departure')!.getBoundingClientRect();
    const arr = summary.querySelector('.tui-leg-summary__end--arrival')!.getBoundingClientRect();
    await expect(dep.left).toBeGreaterThan(arr.left);
    const chevron = summary.querySelector('.tui-leg-summary__chevron')!.getBoundingClientRect();
    await expect(chevron.left).toBeLessThan(arr.left);
    await expect(details.scrollWidth).toBeLessThanOrEqual(details.clientWidth);
  },
});

export const LongTranslatedStrings = meta.story({
  // Both chips at once, the worst case for wrapping: a separately ticketed airport change.
  args: { leg: { ...legs.airportChange, connections: [{ selfTransfer: true }] }, defaultOpen: true },
  decorators: [phone],
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => {
    const { details, summary, chips } = parts(canvasElement);
    await expect(chips).toEqual(['Selbsttransfer', 'Flughafenwechsel']);
    await expect(within(summary).getByText('Flugdetails')).toBeInTheDocument();
    for (const el of [details, summary, ...details.querySelectorAll<HTMLElement>('.tui-segment, .tui-connection-info')]) {
      await expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);
    }
  },
});

export const Japanese = meta.story({
  args: { leg: legs.nonstop },
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => {
    const { summary } = parts(canvasElement);
    await expect(within(summary).getByText('フライトの詳細')).toBeInTheDocument();
    await expect(within(summary).getByText('直行便')).toBeInTheDocument();
  },
});

export const Dark = meta.story({
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // Text, warning and border contrast is checked by axe (a11y test: 'error').
    await expect(parts(canvasElement).details.open).toBe(false);
  },
});

export const ExpandedDark = meta.story({
  args: { leg: legs.selfTransfer, defaultOpen: true },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    const { panel, chips } = parts(canvasElement);
    await expect(chips).toEqual(['Self-transfer']);
    await expect(panel.checkVisibility()).toBe(true);
  },
});
