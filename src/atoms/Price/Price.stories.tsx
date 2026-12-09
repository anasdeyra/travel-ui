import { expect, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { money, offers } from '../../fixtures';
import { priceMoney } from './fixtures';
import { Price } from './Price';
import { priceLocales } from './Price.messages';

const meta = preview.meta({
  title: 'Atoms/Price',
  tags: ['status:in-progress'],
  component: Price,
  args: { locale: 'en', value: money.eur },
  parameters: { messages: priceLocales },
});

const repriced = { value: offers.repriced.price, previous: offers.repriced.previousPrice } as const;

// Non-en expectations come from Intl in the test: ICU output differs between Node and browsers.
const intlMoney = (locale: string, currency: string, amount: string) =>
  new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount as Intl.StringNumericLiteral);

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent('€1,234.50');
  },
});

export const JPY = meta.story({
  args: { value: money.jpy },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('¥12,000')).toBeInTheDocument();
    await expect(canvasElement.textContent).not.toContain('.');
  },
});

export const JPYPaddedAmount = meta.story({
  args: { value: priceMoney.jpyPadded },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('¥12,000')).toBeInTheDocument();
  },
});

export const KWD = meta.story({
  args: { value: money.kwd },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent('123.450');
  },
});

export const Repriced = meta.story({
  args: repriced,
  play: async ({ canvasElement }) => {
    const previous = canvasElement.querySelector('s');
    await expect(previous).not.toBeNull();
    await expect(previous).toHaveTextContent('Previous price $449.00');
    await expect(within(canvasElement).getByText('$389.00')).toBeInTheDocument();
  },
});

export const Expired = meta.story({
  args: { expired: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Expired')).toBeVisible();
  },
});

export const Unavailable = meta.story({
  args: { value: undefined },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent('Price unavailable');
  },
});

export const Refund = meta.story({
  args: { value: priceMoney.refund },
  play: async ({ canvasElement }) => {
    await expect(canvasElement).toHaveTextContent('-€120.00');
  },
});

export const Zero = meta.story({
  args: { value: priceMoney.zero },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('€0.00')).toBeInTheDocument();
  },
});

export const LargeAmount = meta.story({
  args: { value: priceMoney.large },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('$1,234,567.89')).toBeInTheDocument();
  },
});

export const RTL = meta.story({
  args: repriced,
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const expected = intlMoney('ar', 'USD', offers.repriced.price.amount);
    await expect(canvasElement.querySelector('.tui-price__value')?.textContent).toBe(expected);
    await expect(getComputedStyle(canvasElement.querySelector('.tui-price') as Element).direction).toBe('rtl');
  },
});

export const LongTranslatedStrings = meta.story({
  args: { ...repriced, expired: true },
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Abgelaufen')).toBeVisible();
    await expect(canvasElement.querySelector('s')).toHaveTextContent('Vorheriger Preis');
  },
});

export const Dark = meta.story({
  args: repriced,
  globals: { scheme: 'dark' },
  // No assertions: the story runs axe (contrast of muted text on the dark surface).
});
