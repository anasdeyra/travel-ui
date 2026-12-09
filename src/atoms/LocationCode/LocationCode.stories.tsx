import { expect, within } from 'storybook/test';

import type { Location } from '@travel-ui/core';

import preview from '../../../.storybook/preview';
import { places } from '../../fixtures';
import { LocationCode } from './LocationCode';
import { locations } from './fixtures';

// The visible code is aria-hidden and a hidden sibling carries the spoken name: assert both (FR-A2).
const texts = (canvas: HTMLElement) => {
  const root = canvas.querySelector('.tui-location-code');
  const [visible, spoken] = Array.from(root?.children ?? []);
  return { root, visible, spoken };
};

const meta = preview.meta({
  title: 'Atoms/LocationCode',
  tags: ['status:in-progress'],
  component: LocationCode,
  args: { location: places.cdg },
});

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const { root, visible, spoken } = texts(canvasElement);
    await expect(visible).toHaveTextContent('CDG');
    await expect(visible).toHaveAttribute('aria-hidden', 'true');
    await expect(spoken).toHaveTextContent('Paris Charles de Gaulle');
    await expect(spoken).toHaveClass('tui-visually-hidden');
    await expect(root).toHaveAttribute('translate', 'no');
    await expect(within(canvasElement).getByText('Paris Charles de Gaulle')).toBeInTheDocument();
  },
});

export const CityOnly = meta.story({
  args: { location: { iataCode: 'CDG', cityName: 'Paris' } satisfies Location },
  play: async ({ canvasElement }) => {
    await expect(texts(canvasElement).spoken).toHaveTextContent('Paris');
  },
});

export const CodeOnly = meta.story({
  args: { location: { iataCode: 'CDG' } satisfies Location },
  play: async ({ canvasElement }) => {
    await expect(texts(canvasElement).spoken).toHaveTextContent('C D G');
  },
});

export const LowercaseInput = meta.story({
  args: { location: { iataCode: ' cdg ' } satisfies Location },
  play: async ({ canvasElement }) => {
    await expect(texts(canvasElement).visible).toHaveTextContent(/^CDG$/);
  },
});

export const CityCode = meta.story({
  args: { location: { iataCode: 'PAR', cityName: 'Paris', countryCode: 'FR' } satisfies Location },
  play: async ({ canvasElement }) => {
    await expect(texts(canvasElement).visible).toHaveTextContent('PAR');
    await expect(texts(canvasElement).spoken).toHaveTextContent('Paris');
  },
});

export const LongLocationName = meta.story({
  args: { location: places.hnl },
  play: async ({ canvasElement }) => {
    await expect(texts(canvasElement).visible).toHaveTextContent('HNL');
    await expect(texts(canvasElement).spoken).toHaveTextContent('Daniel K. Inouye International');
  },
});

export const InvalidRendersNothing = meta.story({
  args: { location: { iataCode: '  ' } satisfies Location },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.tui-location-code')).toBeNull();
  },
});

// No built-in text to translate: a long data-provided name under `de` is the FR-L6 stress. The hidden name is clipped, so the page must not overflow.
export const LongTranslatedStrings = meta.story({
  args: { location: locations.longGermanName },
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => {
    const { visible, spoken } = texts(canvasElement);
    await expect(visible).toHaveTextContent('FRA');
    await expect(spoken).toHaveTextContent(locations.longGermanName.name);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
  },
});

export const RTL = meta.story({
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { root, visible, spoken } = texts(canvasElement);
    await expect(getComputedStyle(root!).direction).toBe('rtl');
    await expect(visible).toHaveTextContent('CDG');
    await expect(spoken).toHaveTextContent('Paris Charles de Gaulle');
  },
});

// Dark scheme: axe checks contrast on every story.
export const Dark = meta.story({
  globals: { scheme: 'dark' },
});
