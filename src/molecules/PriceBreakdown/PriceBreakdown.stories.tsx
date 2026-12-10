import { formatMoney } from '@travel-ui/core';
import type { Money, Offer } from '@travel-ui/core';
import type { ReactElement } from 'react';
import { expect, userEvent } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { offers, rooms } from '../../fixtures';
import { priceBreakdownLocales } from './PriceBreakdown.messages';
import { PriceBreakdown } from './PriceBreakdown';

const meta = preview.meta({
  title: 'Molecules/PriceBreakdown',
  tags: ['status:in-progress'],
  component: PriceBreakdown,
  args: { locale: 'en', offer: offers.basic },
  parameters: { messages: priceBreakdownLocales },
});

/** The 375 px phone width of NFR-A1/A5: the rows wrap and never scroll sideways. */
const phone = (Story: () => ReactElement) => (
  <div style={{ inlineSize: 'min(100%, 375px)' }}>
    <Story />
  </div>
);

const parts = (canvas: HTMLElement) => {
  const root = canvas.querySelector<HTMLElement>('.tui-price-breakdown')!;
  const details = canvas.querySelector<HTMLDetailsElement>('details');
  return {
    root,
    details,
    summary: details?.querySelector<HTMLElement>('summary') ?? null,
    panel: details?.querySelector<HTMLElement>('.tui-price-breakdown__panel') ?? null,
    terms: (scope: ParentNode) => Array.from(scope.querySelectorAll('dt')).map((t) => t.textContent),
    amounts: (scope: ParentNode) => Array.from(scope.querySelectorAll('dd .tui-price__value')).map((a) => a.textContent),
    total: canvas.querySelector<HTMLElement>('.tui-price-breakdown__row--total'),
    excluded: canvas.querySelector<HTMLElement>('.tui-price-breakdown__excluded'),
  };
};

/** Every amount of the included part of the panel, in reading order, from the fixture and `formatMoney` alone. */
function included(offer: Offer, locale = 'en'): string[] {
  const f = (m: Money) => formatMoney(m, locale)!;
  const b = offer.priceBreakdown!;
  return [
    ...(b.travelerTypes ?? []).flatMap((t) => [f(t.total), ...(t.lines ?? []).filter((l) => !l.excludedFromTotal).map((l) => f(l.amount))]),
    ...(b.lines ?? []).filter((l) => !l.excludedFromTotal).map((l) => f(l.amount)),
    f(offer.price),
  ];
}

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
 * Trusted key presses. Testing Library's userEvent dispatches untrusted events, which never activate a <summary>; the
 * Vitest browser API drives the real browser. Absent outside the test run (the static site), where the caller skips.
 */
async function browser() {
  if (import.meta.env.MODE !== 'test') return undefined;
  return (await import('vitest/browser')).userEvent;
}

export const Default = meta.story({
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { details, summary, panel, terms, amounts } = parts(canvasElement);
    // Collapsed: the panel is in the DOM but not rendered.
    await expect(details!.open).toBe(false);
    await expect(panel!.checkVisibility()).toBe(false);
    // The row names the total, then the amount, then the cue, in that reading order.
    const text = spoken(summary!);
    const total = formatMoney(offers.basic.price, 'en')!;
    await expect(text.indexOf('Total')).toBe(0);
    await expect(text.indexOf(total)).toBeGreaterThan(text.indexOf('Total'));
    await expect(text.indexOf('Price details')).toBeGreaterThan(text.indexOf(total));
    await expect(summary!.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
    // Every amount is the provider's, formatted and never computed.
    await expect(amounts(panel!)).toEqual(included(offers.basic));
    await expect(terms(panel!)).toEqual([
      '1 adult', 'Base fare', 'Taxes', '1 child', 'Base fare', 'Taxes', '1 infant', 'Base fare', 'Taxes', 'Service fee', 'Total',
    ]);
    // Click opens and closes.
    await userEvent.click(summary!);
    await expect(details!.open).toBe(true);
    await userEvent.click(summary!);
    await expect(details!.open).toBe(false);
    await expect(parts(canvasElement).root.scrollWidth).toBeLessThanOrEqual(parts(canvasElement).root.clientWidth);
  },
});

export const MultipleTravelersOfOneType = meta.story({
  args: { offer: offers.familyJpy, defaultOpen: true },
  play: async ({ canvasElement }) => {
    const { panel, terms, amounts } = parts(canvasElement);
    // "2 adults" with the provider's unit price; the total of the type is the provider's, not 2 x the unit.
    const unit = formatMoney(offers.familyJpy.priceBreakdown.travelerTypes[0]!.perTraveler!, 'en')!;
    await expect(terms(panel!)[0]).toBe(`2 adults ${unit} each`);
    // The lines under "2 adults" are for one Traveler, and say so.
    await expect(terms(panel!).slice(1, 3)).toEqual(['Base fare per traveler', 'Taxes per traveler']);
    await expect(terms(panel!)).toContain('1 child');
    await expect(amounts(panel!)).toEqual(included(offers.familyJpy));
  },
});

// Two adults, no `perTraveler`, and a city tax per adult paid at the hotel: both lines say "per traveler", also the
// excluded one, so the 200 yen is not read as the charge for the whole party. The offer is inline: no fixture needs it.
const cityTax: Offer = {
  ...offers.familyJpy,
  priceBreakdown: {
    travelerTypes: [
      {
        travelerType: 'adult',
        count: 2,
        total: { amount: '104000', currency: 'JPY' },
        lines: [
          { kind: 'baseFare', amount: { amount: '44000', currency: 'JPY' } },
          { kind: 'taxes', amount: { amount: '8000', currency: 'JPY' } },
          { kind: 'taxes', amount: { amount: '5', currency: 'EUR' }, label: 'City tax', excludedFromTotal: true },
        ],
      },
    ],
  },
  price: { amount: '104000', currency: 'JPY' },
};

export const PerTravelerLines = meta.story({
  args: { offer: cityTax, defaultOpen: true },
  play: async ({ canvasElement }) => {
    const { panel, terms, excluded } = parts(canvasElement);
    await expect(terms(panel!).slice(0, 3)).toEqual(['2 adults', 'Base fare per traveler', 'Taxes per traveler']);
    await expect(terms(excluded!)).toEqual(['City tax per traveler']);
  },
});

export const ThreeDecimalCurrency = meta.story({
  args: { offer: offers.kwd, defaultOpen: true },
  play: async ({ canvasElement }) => {
    const { panel, amounts, total } = parts(canvasElement);
    await expect(amounts(panel!)).toEqual(included(offers.kwd));
    // KWD keeps its three minor-unit digits.
    await expect(total).toHaveTextContent('123.450');
  },
});

export const Discount = meta.story({
  args: { offer: offers.discounted, defaultOpen: true },
  play: async ({ canvasElement }) => {
    const { panel, terms, amounts } = parts(canvasElement);
    await expect(amounts(panel!)).toEqual(included(offers.discounted));
    // The discount is signed as sent, and its label comes from the messages.
    const at = terms(panel!).indexOf('Discount');
    await expect(at).toBeGreaterThan(-1);
    await expect(amounts(panel!)[at]).toBe(formatMoney({ amount: '-50.00', currency: 'EUR' }, 'en'));
    await expect(amounts(panel!)[at]).toMatch(/^[-−]/);
  },
});

export const NotIncludedOtherCurrency = meta.story({
  args: { offer: rooms.localTaxOtherCurrency, defaultOpen: true },
  play: async ({ canvasElement }) => {
    const { panel, amounts, total, excluded } = parts(canvasElement);
    const tax = formatMoney({ amount: '600', currency: 'JPY' }, 'en')!;
    // The yen tax is under its own heading, in its own currency, outside the total row.
    await expect(excluded).toHaveTextContent('Not included in the total');
    await expect(amounts(excluded!)).toEqual([tax]);
    await expect(total!.contains(excluded)).toBe(false);
    await expect(excluded!.contains(total)).toBe(false);
    // The total is the provider's EUR total, unchanged; nothing above the heading mentions the yen.
    await expect(amounts(total!)).toEqual([formatMoney(rooms.localTaxOtherCurrency.price, 'en')]);
    await expect(amounts(panel!.querySelector('dl')!)).toEqual(included(rooms.localTaxOtherCurrency));
    await expect(panel!.querySelector('dl')!.textContent).not.toContain(tax);
    // Provider labels are shown as sent.
    await expect(panel!.textContent).toContain('Accommodation tax');
    await expect(panel!.textContent).toContain('VAT');
  },
});

export const NoBreakdown = meta.story({
  args: { offer: offers.repriced },
  play: async ({ canvasElement }) => {
    // No breakdown: a static total row, no disclosure, and only `price` is read (not `previousPrice`).
    const { root, details, amounts } = parts(canvasElement);
    await expect(details).toBeNull();
    await expect(canvasElement.querySelector('summary')).toBeNull();
    await expect(root).toHaveTextContent('Total');
    await expect(amounts(root)).toEqual([]);
    await expect(canvasElement.querySelector('.tui-price__value')).toHaveTextContent(formatMoney(offers.repriced.price, 'en')!);
    await expect(canvasElement.querySelector('.tui-price__previous')).toBeNull();
  },
});

export const InvalidMoney = meta.story({
  // A provider amount that is not a number renders the Price "unavailable" text on that line and never throws.
  args: {
    offer: {
      ...offers.discounted,
      priceBreakdown: { lines: [{ kind: 'fees', amount: { amount: 'abc', currency: 'EUR' } }] },
    },
    defaultOpen: true,
  },
  play: async ({ canvasElement }) => {
    const { panel } = parts(canvasElement);
    await expect(panel!.querySelector('.tui-price--unavailable')).toHaveTextContent('Price unavailable');
    await expect(parts(canvasElement).total).toHaveTextContent(formatMoney(offers.discounted.price, 'en')!);
  },
});

export const Expanded = meta.story({
  args: { defaultOpen: true },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const { details, panel } = parts(canvasElement);
    await expect(details!.open).toBe(true);
    await expect(panel!.checkVisibility()).toBe(true);
    // Open: the chevron points up.
    await expect(getComputedStyle(details!.querySelector('.tui-price-breakdown__chevron')!).rotate).toBe('225deg');
    // The disclosure and the amounts are one list: terms and amounts pair up.
    await expect(panel!.querySelectorAll('dt').length).toBe(panel!.querySelectorAll('dd').length);
  },
});

export const KeyboardToggle = meta.story({
  play: async ({ canvasElement }) => {
    const { details, summary } = parts(canvasElement);
    // The native disclosure button: in the tab order, exposed with its expanded state.
    await expect(summary!.tabIndex).toBe(0);
    const keys = await browser();
    if (!keys) return;
    summary!.focus();
    await keys.keyboard('{Enter}');
    await expect(details!.open).toBe(true);
    await keys.keyboard('{Enter}');
    await expect(details!.open).toBe(false);
    await keys.keyboard(' ');
    await expect(details!.open).toBe(true);
    await keys.keyboard(' ');
    await expect(details!.open).toBe(false);
    // Focus stays on the row and the ring is drawn from the focus tokens.
    await expect(document.activeElement).toBe(summary);
    await expect(summary!.matches(':focus-visible')).toBe(true);
    const style = getComputedStyle(summary!);
    await expect(style.outlineStyle).toBe('solid');
    await expect(style.outlineWidth).toBe(getComputedStyle(document.documentElement).getPropertyValue('--tui-focus-ring-width').trim());
  },
});

export const ReducedMotion = meta.story({
  args: { defaultOpen: true },
  globals: { motion: 'reduce' },
  play: async ({ canvasElement }) => {
    const { details, summary } = parts(canvasElement);
    // Spatial motion is gone (chevron turn, press scale, panel slide); the effects stay as short crossfades.
    await expect(getComputedStyle(details!.querySelector('.tui-price-breakdown__chevron')!).transitionDuration).toBe('0s');
    await expect(getComputedStyle(summary!).transitionDuration).toBe('0.1s, 0s');
    await expect(getComputedStyle(details!, '::details-content').transitionDuration).toBe('0.1s, 0s, 0.1s');
    await userEvent.click(summary!);
    await expect(details!.open).toBe(false);
    await userEvent.click(summary!);
    await expect(details!.open).toBe(true);
  },
});

export const RTL = meta.story({
  args: { offer: offers.familyJpy, defaultOpen: true },
  decorators: [phone],
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { root, summary, panel, terms, amounts } = parts(canvasElement);
    await expect(getComputedStyle(root).direction).toBe('rtl');
    // The Arabic dual for two adults, a plain one for one child, the Arabic cue and Arabic digits from Intl.
    await expect(terms(panel!)[0]).toContain('بالغان');
    await expect(terms(panel!)).toContain('طفل واحد');
    await expect(spoken(summary!)).toContain('تفاصيل السعر');
    await expect(amounts(panel!)).toEqual(included(offers.familyJpy, 'ar'));
    // The label sits at the inline start (right), the chevron at the inline end (left).
    const label = summary!.querySelector('.tui-price-breakdown__label')!.getBoundingClientRect();
    const chevron = summary!.querySelector('.tui-price-breakdown__chevron')!.getBoundingClientRect();
    await expect(label.left).toBeGreaterThan(chevron.left);
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const LongTranslatedStrings = meta.story({
  // German is the longest set; the excluded section and the provider's long labels are the worst case for wrapping.
  args: {
    offer: {
      ...rooms.localTaxOtherCurrency,
      priceBreakdown: {
        travelerTypes: offers.familyJpy.priceBreakdown.travelerTypes.map((t) => ({ ...t })),
        lines: [
          ...rooms.localTaxOtherCurrency.priceBreakdown.lines,
          { kind: 'fees', amount: { amount: '12.00', currency: 'EUR' }, label: 'Resort facility and cleaning charge, payable with the booking' },
        ],
      },
    },
    defaultOpen: true,
  },
  decorators: [phone],
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => {
    const { root, panel, summary, terms } = parts(canvasElement);
    await expect(spoken(summary!)).toContain('Preisdetails');
    await expect(terms(panel!)[0]).toContain('2 Erwachsene');
    await expect(canvasElement.querySelector('.tui-price-breakdown__excluded-label')).toHaveTextContent('Nicht im Gesamtpreis enthalten');
    for (const el of [root, summary!, panel!, ...root.querySelectorAll<HTMLElement>('dt, dd')]) {
      await expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);
    }
  },
});

export const Japanese = meta.story({
  args: { offer: offers.familyJpy, defaultOpen: true },
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => {
    const { panel, summary, terms } = parts(canvasElement);
    await expect(spoken(summary!)).toContain('合計');
    await expect(spoken(summary!)).toContain('料金の詳細');
    const unit = formatMoney(offers.familyJpy.priceBreakdown.travelerTypes[0]!.perTraveler!, 'ja')!;
    await expect(terms(panel!)[0]).toBe(`大人2名 1人あたり${unit}`);
  },
});

export const Dark = meta.story({
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // Text, muted, positive and border contrast is checked by axe (a11y test: 'error').
    await expect(parts(canvasElement).details!.open).toBe(false);
  },
});

export const ExpandedDark = meta.story({
  args: { offer: rooms.localTaxOtherCurrency, defaultOpen: true },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    const { panel, excluded } = parts(canvasElement);
    await expect(panel!.checkVisibility()).toBe(true);
    await expect(excluded).not.toBeNull();
  },
});
