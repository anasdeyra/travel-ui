import { formatPlural } from '@travel-ui/core';
import { expect, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { legs } from '../../fixtures';
import { StopsIndicator } from './StopsIndicator';
import { stopsIndicatorLocales } from './StopsIndicator.messages';

const meta = preview.meta({
  title: 'Atoms/StopsIndicator',
  tags: ['status:in-progress'],
  component: StopsIndicator,
  args: { locale: 'en', leg: legs.oneStop },
  parameters: { messages: stopsIndicatorLocales },
});

// The visible text of the root without the hidden airport names: label, then the via codes and separators.
const parts = (canvas: HTMLElement) => {
  const root = canvas.querySelector('.tui-stops-indicator');
  return {
    root,
    label: canvas.querySelector('.tui-stops-indicator__label'),
    via: canvas.querySelector('.tui-stops-indicator__via'),
    overnight: canvas.querySelector('.tui-stops-indicator__overnight'),
    codes: Array.from(canvas.querySelectorAll('.tui-location-code > [aria-hidden="true"]')).map((e) => e.textContent),
  };
};
// What Intl.ListFormat produces for the via codes: the separator is the locale's, never ours.
const list = (codes: string[], locale: string) => new Intl.ListFormat(locale, { type: 'unit', style: 'short' }).format(codes);
// The visible via text with the hidden airport names removed.
const viaText = (via: Element | null) => via?.textContent?.replace(/Doha Hamad International|Dubai International/g, '');

export const Nonstop = meta.story({
  args: { leg: legs.nonstop },
  play: async ({ canvasElement }) => {
    const { label, via, overnight } = parts(canvasElement);
    await expect(label).toHaveTextContent('Nonstop');
    await expect(label).toHaveClass('tui-stops-indicator__label--nonstop');
    await expect(via).toBeNull();
    await expect(overnight).toBeNull();
  },
});

export const OneStop = meta.story({
  play: async ({ canvasElement }) => {
    const { label, via, overnight, codes } = parts(canvasElement);
    await expect(label).toHaveTextContent('1 stop');
    await expect(label).not.toHaveClass('tui-stops-indicator__label--nonstop');
    await expect(codes).toEqual(['DXB']);
    // FR-A2: the via airport has a spoken name.
    await expect(within(via as HTMLElement).getByText('Dubai International')).toHaveClass('tui-visually-hidden');
    await expect(overnight).toBeNull();
  },
});

export const TwoStops = meta.story({
  args: { leg: legs.twoStops },
  play: async ({ canvasElement }) => {
    const { label, via, codes } = parts(canvasElement);
    await expect(label).toHaveTextContent('2 stops');
    await expect(codes).toEqual(['DOH', 'DXB']);
    await expect(viaText(via)).toBe(list(['DOH', 'DXB'], 'en'));
    await expect(within(via as HTMLElement).getByText('Doha Hamad International')).toBeInTheDocument();
  },
});

export const OvernightConnection = meta.story({
  args: { leg: legs.overnightConnection },
  play: async ({ canvasElement }) => {
    const { label, overnight, codes } = parts(canvasElement);
    await expect(label).toHaveTextContent('1 stop');
    await expect(codes).toEqual(['CDG']);
    await expect(overnight).toHaveTextContent('Overnight connection');
  },
});

export const RTL = meta.story({
  args: { leg: legs.overnightConnection },
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { root, label, overnight } = parts(canvasElement);
    await expect(getComputedStyle(root!).direction).toBe('rtl');
    await expect(label?.textContent).toBe(formatPlural(stopsIndicatorLocales.ar.stops, 1, 'ar'));
    await expect(overnight?.textContent).toBe(stopsIndicatorLocales.ar.overnight);
  },
});

// Arabic has six plural categories: two stops uses its own form, and the list joiner is Arabic.
export const RTLTwoStops = meta.story({
  args: { leg: legs.twoStops },
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { label, via } = parts(canvasElement);
    await expect(label?.textContent).toBe(formatPlural(stopsIndicatorLocales.ar.stops, 2, 'ar'));
    await expect(label?.textContent).toBe('توقفان');
    await expect(viaText(via)).toBe(list(['DOH', 'DXB'], 'ar'));
    await expect(viaText(via)).not.toBe(list(['DOH', 'DXB'], 'en'));
  },
});

export const LongTranslatedStrings = meta.story({
  args: { leg: legs.overnightConnection },
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => {
    const { root, label, overnight } = parts(canvasElement);
    await expect(label).toHaveTextContent('1 Stopp');
    await expect(overnight).toHaveTextContent('Übernachtung beim Umstieg');
    // The chip wraps instead of overflowing.
    await expect(root!.scrollWidth).toBeLessThanOrEqual(root!.clientWidth);
  },
});

export const Japanese = meta.story({
  args: { leg: legs.twoStops },
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => {
    const { label, via } = parts(canvasElement);
    await expect(label).toHaveTextContent('経由2回');
    await expect(viaText(via)).toBe(list(['DOH', 'DXB'], 'ja'));
  },
});

export const Dark = meta.story({
  args: { leg: legs.overnightConnection },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // Chip and label contrast are checked by axe (a11y test: 'error').
    await expect(parts(canvasElement).overnight).toBeInTheDocument();
  },
});

export const NonstopDark = meta.story({
  args: { leg: legs.nonstop },
  globals: { scheme: 'dark' },
});
