import { formatMessage } from '@travel-ui/core';
import { expect, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { findSpokenNameProblems } from '../../../.storybook/spokenNames';
import { carriers, segments } from '../../fixtures';
import { CarrierLogo } from './CarrierLogo';
import { carrierLogoLocales } from './CarrierLogo.messages';

const codeshare = segments.codeshare;

const meta = preview.meta({
  title: 'Atoms/CarrierLogo',
  tags: ['status:in-progress'],
  component: CarrierLogo,
  // Relative baseUrl: GitHub Pages serves Storybook under a sub-path, so '/carriers/' would 404 there.
  args: { locale: 'en', baseUrl: 'carriers/', carrier: carriers.af },
  parameters: { messages: carrierLogoLocales },
});

const root = (canvasElement: HTMLElement) => canvasElement.querySelector<HTMLElement>('.tui-carrier-logo')!;
const imgs = (canvasElement: HTMLElement) => Array.from(canvasElement.querySelectorAll('img'));
const light = (canvasElement: HTMLElement) => canvasElement.querySelector<HTMLImageElement>('.tui-carrier-logo__img--light')!;
const dark = (canvasElement: HTMLElement) => canvasElement.querySelector<HTMLImageElement>('.tui-carrier-logo__img--dark')!;
const mark = (canvasElement: HTMLElement) => canvasElement.querySelector<HTMLElement>('.tui-carrier-logo__mark')!;
const visible = (el: Element) => getComputedStyle(el).display !== 'none';
const background = (el: Element) => getComputedStyle(el).backgroundColor;
const TRANSPARENT = 'rgba(0, 0, 0, 0)';
const WHITE = 'rgb(255, 255, 255)';

/** Exactly one accessible name: no image carries one, and the name text appears once. */
async function expectOneName(canvasElement: HTMLElement, name: string) {
  await expect(canvasElement.querySelectorAll('img:not([alt=""])')).toHaveLength(0);
  await expect(within(canvasElement).getAllByText(name)).toHaveLength(1);
}

/** The image is shown and its file loaded. */
async function expectLoaded(img: HTMLImageElement, file: string) {
  await expect(visible(img)).toBe(true);
  await expect(img.src.endsWith(`carriers/${file}`)).toBe(true);
  await img.decode();
  await expect(img.naturalWidth).toBeGreaterThan(0);
}

// Plays that assert the light scheme pin it, so `npm run test:dark` still runs them.
export const Default = meta.story({
  globals: { scheme: 'light' },
  play: async ({ canvasElement }) => {
    await expectLoaded(light(canvasElement), 'AF.svg');
    await expect(dark(canvasElement)).toBeInTheDocument();
    await expect(visible(dark(canvasElement))).toBe(false);
    await expect(background(mark(canvasElement))).toBe(TRANSPARENT);
    await expect(within(canvasElement).getByText('Air France')).toHaveClass('tui-visually-hidden');
    await expectOneName(canvasElement, 'Air France');
  },
});

export const Dark = meta.story({
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(root(canvasElement)).getPropertyValue('--tui-carrier-logo-scheme')).toBe(WHITE);
    await expectLoaded(dark(canvasElement), 'AF-dark.svg');
    await expect(visible(light(canvasElement))).toBe(false);
    await expect(background(mark(canvasElement))).toBe(TRANSPARENT);
    await expectOneName(canvasElement, 'Air France');
  },
});

export const TileFallback = meta.story({
  args: { carrier: carriers.nh },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    await expect(imgs(canvasElement)).toHaveLength(1);
    await expectLoaded(light(canvasElement), 'NH.svg');
    await expect(canvasElement.querySelector('img[src*="-dark"]')).toBeNull();
    await expect(background(mark(canvasElement))).toBe(WHITE);
    await expectOneName(canvasElement, 'All Nippon Airways');
  },
});

export const LogoOnlyCarrier = meta.story({
  args: { carrier: carriers.nh },
  globals: { scheme: 'light' },
  play: async ({ canvasElement }) => {
    await expectLoaded(light(canvasElement), 'NH.svg');
    await expect(background(mark(canvasElement))).toBe(TRANSPARENT);
    await expectOneName(canvasElement, 'All Nippon Airways');
  },
});

export const DarkSafeMark = meta.story({
  args: { carrier: carriers.jl },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    await expect(imgs(canvasElement)).toHaveLength(1);
    await expectLoaded(light(canvasElement), 'JL.svg');
    await expect(background(mark(canvasElement))).toBe(TRANSPARENT);
    await expectOneName(canvasElement, 'Japan Airlines');
  },
});

export const SchemeFromAncestor = meta.story({
  globals: { scheme: 'light' },
  decorators: [
    (Story) => (
      <div style={{ colorScheme: 'dark', background: 'var(--tui-color-surface)', padding: 'var(--tui-space-2)' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    // NFR-V2: `color-scheme` on any ancestor switches the mark, whatever prefers-color-scheme says.
    await expectLoaded(dark(canvasElement), 'AF-dark.svg');
    await expect(visible(light(canvasElement))).toBe(false);
    await expectOneName(canvasElement, 'Air France');
  },
});

export const SystemScheme = meta.story({
  decorators: [
    (Story) => (
      <div style={{ colorScheme: 'light dark', background: 'var(--tui-color-surface)', padding: 'var(--tui-space-2)' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    // Headless CI runs light; check dark with DevTools "Emulate prefers-color-scheme: dark".
    const systemDark = matchMedia('(prefers-color-scheme: dark)').matches;
    await expectLoaded(systemDark ? dark(canvasElement) : light(canvasElement), systemDark ? 'AF-dark.svg' : 'AF.svg');
    await expect(visible(systemDark ? light(canvasElement) : dark(canvasElement))).toBe(false);
    await expectOneName(canvasElement, 'Air France');
  },
});

// QF is reserved for this story: no fixture or other story may render it, or its dark file would already be cached.
const reserved = { iataCode: 'QF', name: 'Qantas' };

export const NoDoubleFetch = meta.story({
  args: { carrier: reserved },
  globals: { scheme: 'light' },
  play: async ({ canvasElement }) => {
    await expectLoaded(light(canvasElement), 'QF.svg');
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const hidden = dark(canvasElement);
    await expect(hidden.src.endsWith('carriers/QF-dark.svg')).toBe(true);
    await expect(performance.getEntriesByName(hidden.src)).toHaveLength(0);
    await expect(hidden.naturalWidth).toBe(0);
    await expectOneName(canvasElement, 'Qantas');
  },
});

export const WithName = meta.story({
  args: { showName: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Air France')).toHaveClass('tui-carrier-logo__name');
    await expect(canvasElement.querySelector('.tui-visually-hidden')).toBeNull();
    await expect(imgs(canvasElement).every((img) => img.getAttribute('alt') === '')).toBe(true);
    await expectOneName(canvasElement, 'Air France');
  },
});

export const UnknownCarrier = meta.story({
  args: { carrier: carriers.ul },
  play: async ({ canvasElement }) => {
    await expect(imgs(canvasElement)).toHaveLength(0);
    const fallback = within(canvasElement).getByText('UL');
    await expect(fallback).toHaveAttribute('aria-hidden', 'true');
    await expect(within(canvasElement).getByText('SriLankan Airlines')).toHaveClass('tui-visually-hidden');
    await expectOneName(canvasElement, 'SriLankan Airlines');
  },
});

export const UnknownCarrierNoName = meta.story({
  args: { carrier: carriers.noName },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('TU')).toHaveAttribute('aria-hidden', 'true');
    await expect(within(canvasElement).getByText('T U')).toHaveClass('tui-visually-hidden');
    await expectOneName(canvasElement, 'T U');
  },
});

export const UnknownCarrierWithName = meta.story({
  args: { carrier: carriers.ul, showName: true },
  play: async ({ canvasElement }) => {
    // The visible name is the one spoken name; the code fallback beside it is aria-hidden, like the image alt="".
    await expect(within(canvasElement).getByText('UL')).toHaveAttribute('aria-hidden', 'true');
    await expect(within(canvasElement).getByText('SriLankan Airlines')).toHaveClass('tui-carrier-logo__name');
    await expect(canvasElement.querySelector('.tui-visually-hidden')).toBeNull();
    await expectOneName(canvasElement, 'SriLankan Airlines');
    // The accessible-name guard accepts the visible name because the atom declares it (data-tui-name)...
    await expect(findSpokenNameProblems(root(canvasElement))).toEqual([]);
    // ...and still rejects visible text that does not declare itself the spoken equivalent.
    const plain = root(canvasElement).cloneNode(true) as HTMLElement;
    plain.querySelector('[data-tui-name]')!.removeAttribute('data-tui-name');
    await expect(findSpokenNameProblems(plain)).toHaveLength(1);
    // ...and only for the code fallback: the same declaration beside another aria-hidden part is not enough.
    const other = root(canvasElement).cloneNode(true) as HTMLElement;
    other.querySelector('.tui-carrier-logo__fallback')!.className = 'tui-carrier-logo__other';
    await expect(findSpokenNameProblems(other)).toHaveLength(1);
  },
});

export const UnknownCarrierDark = meta.story({
  args: { carrier: carriers.ul },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // The fallback colours are checked by axe (a11y test: 'error') in the dark scheme.
    await expect(imgs(canvasElement)).toHaveLength(0);
    await expect(within(canvasElement).getByText('UL')).toHaveAttribute('aria-hidden', 'true');
    await expectOneName(canvasElement, 'SriLankan Airlines');
  },
});

export const Codeshare = meta.story({
  args: { carrier: codeshare.marketingCarrier, operatingCarrier: codeshare.operatingCarrier },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Operated by Japan Airlines')).toHaveClass('tui-carrier-logo__operated');
    await expectOneName(canvasElement, 'Air France');
  },
});

export const RTL = meta.story({
  args: { carrier: codeshare.marketingCarrier, operatingCarrier: codeshare.operatingCarrier },
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(root(canvasElement)).direction).toBe('rtl');
    const operated = canvasElement.querySelector('.tui-carrier-logo__operated')!;
    await expect(operated.textContent).toBe(formatMessage(carrierLogoLocales.ar.operatedBy, { carrier: 'Japan Airlines' }, 'ar'));
    // The mark is at the inline start: right of the operated-by line.
    await expect(mark(canvasElement).getBoundingClientRect().left).toBeGreaterThanOrEqual(operated.getBoundingClientRect().right);
    await expectOneName(canvasElement, 'Air France');
  },
});

export const LongTranslatedStrings = meta.story({
  args: { carrier: codeshare.marketingCarrier, operatingCarrier: codeshare.operatingCarrier },
  globals: { locale: 'de' },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: '10rem' }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Durchgeführt von Japan Airlines')).toBeInTheDocument();
    const el = root(canvasElement);
    await expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);
    await expectOneName(canvasElement, 'Air France');
  },
});
