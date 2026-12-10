import type { Traveler } from '@travel-ui/core';
import { expect } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { travelers } from '../../fixtures';
import { TravelerRow } from './TravelerRow';
import { travelerRowLocales } from './TravelerRow.messages';

const meta = preview.meta({
  title: 'Molecules/TravelerRow',
  tags: ['status:in-progress'],
  component: TravelerRow,
  args: { locale: 'en', traveler: travelers.mixed[0]! },
  parameters: { messages: travelerRowLocales },
});

const parts = (canvas: HTMLElement) => ({
  root: canvas.querySelector<HTMLElement>('.tui-traveler-row')!,
  name: canvas.querySelector<HTMLElement>('.tui-traveler-row__name')!,
  type: canvas.querySelector('.tui-traveler-row__type')!,
  age: canvas.querySelector('.tui-traveler-row__age'),
});
// The age text as Intl formats it, so the test never hard-codes a language.
const years = (n: number, locale = 'en') => new Intl.NumberFormat(locale, { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(n);
const noWrapLoss = (el: HTMLElement) => expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);

export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const { name, type, age } = parts(canvasElement);
    await expect(name).toHaveTextContent('Test Adult');
    await expect(type).toHaveTextContent('Adult');
    await expect(age).toBeNull();
  },
});

export const Child = meta.story({
  args: { traveler: travelers.mixed[1]! },
  play: async ({ canvasElement }) => {
    const { name, type, age } = parts(canvasElement);
    await expect(name).toHaveTextContent('Test Child');
    await expect(type).toHaveTextContent('Child');
    await expect(age).toHaveTextContent(years(8));
  },
});

export const Infant = meta.story({
  args: { traveler: travelers.mixed[2]! },
  play: async ({ canvasElement }) => {
    const { type, age } = parts(canvasElement);
    await expect(type).toHaveTextContent('Infant');
    await expect(age).toHaveTextContent(years(1));
  },
});

export const InfantUnderOne = meta.story({
  args: { traveler: travelers.infantUnderOne[0]! },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).age).toHaveTextContent('Under 1 year');
  },
});

export const LongName = meta.story({
  args: { traveler: travelers.longNames[0]! },
  decorators: [(Story) => <div style={{ inlineSize: '16rem' }}><Story /></div>],
  play: async ({ canvasElement }) => {
    const { root, name } = parts(canvasElement);
    // The full name is in the DOM, wraps, and is never cut.
    await expect(name).toHaveTextContent('Testfirstname-Verylongdoublebarrelled Testsurname-Extremelylongcompound-Hyphenated');
    await expect(getComputedStyle(name).textOverflow).not.toBe('ellipsis');
    await noWrapLoss(root);
    await noWrapLoss(name);
  },
});

export const MissingName = meta.story({
  args: { traveler: travelers.missingNames[1]!, index: 2 },
  play: async ({ canvasElement }) => {
    const { name, type } = parts(canvasElement);
    await expect(name).toHaveTextContent('Traveler 2');
    await expect(type).toHaveTextContent('Child');
  },
});

export const MissingNameNoIndex = meta.story({
  args: { traveler: travelers.missingNames[0]! },
  play: async ({ canvasElement }) => {
    // No name and no index: the type label alone.
    await expect(parts(canvasElement).name).toHaveTextContent('Adult');
  },
});

export const NoAge = meta.story({
  args: { traveler: { id: 'trv-noage', type: 'child', givenName: 'Test', familyName: 'Child' } satisfies Traveler },
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).age).toBeNull();
  },
});

export const ArabicName = meta.story({
  args: { traveler: travelers.scripts[0]! },
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { name, type } = parts(canvasElement);
    await expect(name).toHaveTextContent('تجربة اختبار');
    await expect(type).toHaveTextContent(travelerRowLocales.ar.adult);
  },
});

export const JapaneseNameOrder = meta.story({
  args: { traveler: travelers.scripts[1]! },
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => {
    const { name } = parts(canvasElement);
    // Family name first.
    await expect(name).toHaveTextContent('試験 テスト');
  },
});

export const RTL = meta.story({
  args: { traveler: travelers.mixed[1]! },
  globals: { locale: 'ar', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const { root, type, age } = parts(canvasElement);
    await expect(getComputedStyle(root).direction).toBe('rtl');
    await expect(type).toHaveTextContent(travelerRowLocales.ar.child);
    await expect(age).toHaveTextContent(years(8, 'ar'));
  },
});

export const LongTranslatedStrings = meta.story({
  args: { traveler: { ...travelers.longNames[0]!, type: 'infant', age: 0 } satisfies Traveler, index: 1 },
  globals: { locale: 'de' },
  decorators: [(Story) => <div style={{ inlineSize: '16rem' }}><Story /></div>],
  play: async ({ canvasElement }) => {
    const { root, type, age } = parts(canvasElement);
    await expect(type).toHaveTextContent('Kleinkind');
    await expect(age).toHaveTextContent('Unter einem Jahr');
    await noWrapLoss(root);
  },
});

export const Dark = meta.story({
  args: { traveler: travelers.mixed[1]! },
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    // Text contrast is checked by axe (a11y test: 'error').
    await expect(parts(canvasElement).name).toHaveTextContent('Test Child');
  },
});

// A list of rows over travelers.mixed, to see the types side by side.
export const MixedTravelers = meta.story({
  render: (args) => (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 'var(--tui-space-2)' }}>
      {travelers.mixed.map((t, i) => (
        <li key={t.id}>
          <TravelerRow {...args} traveler={t} index={i + 1} />
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const rows = canvasElement.querySelectorAll('.tui-traveler-row');
    await expect(rows).toHaveLength(3);
    await expect(rows[2]).toHaveTextContent(years(1));
  },
});
