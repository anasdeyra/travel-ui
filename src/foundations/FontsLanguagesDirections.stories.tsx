import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { expectEveryAmountShown, expectFontIndependentLayout } from '../offer/PriceBreakdown/checks';
import { maxContent } from '../offer/PriceBreakdown/fixtures';
import { PriceBreakdown } from '../offer/PriceBreakdown/PriceBreakdown';

// One component per row of this page: add each new component here with its max-content fixture (docs/dev/typography.md).
const meta = preview.meta({
  title: 'Foundations/Fonts, languages and directions',
  component: PriceBreakdown,
  args: { locale: 'en', ...maxContent },
  parameters: { frame: { width: '20rem', card: true, flush: true } },
  globals: { audience: 'agent' },
});

export const WideFont = meta.story({
  globals: { font: 'wide' },
  play: async ({ canvasElement }) => expectFontIndependentLayout(canvasElement),
});

export const NarrowFont = meta.story({
  globals: { font: 'narrow' },
  play: async ({ canvasElement }) => expectFontIndependentLayout(canvasElement),
});

/** Long words. */
export const German = meta.story({
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => expectEveryAmountShown(canvasElement, maxContent, 'de'),
});

/** CJK: no spaces to wrap on. */
export const Japanese = meta.story({
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => expectEveryAmountShown(canvasElement, maxContent, 'ja'),
});

/** Right to left: logical CSS mirrors the layout, Arabic digits come from `Intl`. */
export const RTL = meta.story({
  globals: { dir: 'rtl', locale: 'ar' },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(canvasElement.querySelector('.tui-price-breakdown')!).direction).toBe('rtl');
    await expectEveryAmountShown(canvasElement, maxContent, 'ar');
  },
});
