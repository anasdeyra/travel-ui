import type { Decorator } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { PassengerStepper } from './PassengerStepper';
import { passengerStepperLocales } from './PassengerStepper.messages';
import { counts } from './fixtures';

const meta = preview.meta({
  title: 'Organisms/PassengerStepper',
  tags: ['status:in-progress'],
  component: PassengerStepper,
  args: { locale: 'en', defaultValue: counts.single, onChange: fn() },
  parameters: { messages: passengerStepperLocales },
});

const phone: Decorator = (Story) => (
  <div style={{ padding: 'var(--tui-space-4)', inlineSize: 'min(100%, 375px)', boxSizing: 'border-box' }}>
    <Story />
  </div>
);

const spin = (root: HTMLElement, name: string) => within(root).getByRole('spinbutton', { name });
const years = (n: number, locale = 'en') => new Intl.NumberFormat(locale, { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(n);
const status = (root: HTMLElement) => root.querySelector<HTMLElement>('[role=status]')!;
const row = (root: HTMLElement, name: string) => spin(root, name).closest<HTMLElement>('[role=group]')!;
const button = (root: HTMLElement, name: string, label: 'Decrease' | 'Increase') =>
  within(row(root, name)).getByRole('button', { name: label, hidden: true });
const oneRegion = (root: HTMLElement) => expect(root.querySelectorAll('[role=status],[aria-live]')).toHaveLength(1);

export const Default = meta.story({
  decorators: [phone],
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('[role=spinbutton]')).toHaveLength(3);
    await expect(spin(canvasElement, 'Adults')).toHaveAttribute('aria-valuetext', '1 adult');
    await expect(spin(canvasElement, 'Adults')).toHaveAttribute('aria-valuemin', '1');
    await expect(button(canvasElement, 'Adults', 'Decrease')).toHaveAttribute('aria-disabled', 'true');
    for (const b of canvasElement.querySelectorAll('button')) await expect(b).toHaveAttribute('tabindex', '-1');
    await expect(canvasElement.querySelector('select')).toBeNull();
    await oneRegion(canvasElement);
  },
});

export const Family = meta.story({
  args: { defaultValue: counts.family },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    await expect(spin(canvasElement, 'Children')).toHaveAttribute('aria-valuetext', '2 children');
    await expect(spin(canvasElement, 'Infants')).toHaveAttribute('aria-valuetext', '1 infant');
    const selects = canvasElement.querySelectorAll('select');
    await expect(selects).toHaveLength(2);
    await expect(selects[0]).toHaveValue('8');
    await expect(selects[1]).toHaveValue('');
    await expect(within(canvasElement).getByLabelText('Age of child 2')).toBe(selects[1]);
    await expect(selects[0]!.selectedOptions[0]).toHaveTextContent(years(8));
    await userEvent.selectOptions(selects[1]!, '5');
    await oneRegion(canvasElement);
  },
});

export const UnderOne = meta.story({
  args: { defaultValue: counts.allAges, childAgeRange: { min: 0, max: 17 } },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const [first] = canvasElement.querySelectorAll('select');
    await expect(first!.selectedOptions[0]).toHaveTextContent('Under 1 year');
    await expect(canvasElement.querySelectorAll('select')[1]!.selectedOptions[0]).toHaveTextContent(years(17));
  },
});

export const MaxReached = meta.story({
  args: { defaultValue: counts.full },
  decorators: [phone],
  play: async ({ canvasElement, args }) => {
    for (const name of ['Adults', 'Children']) await expect(button(canvasElement, name, 'Increase')).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(button(canvasElement, 'Adults', 'Increase'));
    await expect(args.onChange).not.toHaveBeenCalled();
    await expect(spin(canvasElement, 'Adults')).toHaveAttribute('aria-valuenow', '7');
    await expect(status(canvasElement)).toHaveTextContent('Up to 9 travelers');
    // Infants on a lap do not take a seat.
    await userEvent.click(button(canvasElement, 'Infants', 'Increase'));
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
});

export const InfantLimit = meta.story({
  args: { defaultValue: counts.infantLimit },
  decorators: [phone],
  play: async ({ canvasElement, args }) => {
    await expect(button(canvasElement, 'Infants', 'Increase')).toHaveAttribute('aria-disabled', 'true');
    await expect(button(canvasElement, 'Adults', 'Decrease')).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(button(canvasElement, 'Infants', 'Increase'));
    await expect(args.onChange).not.toHaveBeenCalled();
    await expect(status(canvasElement)).toHaveTextContent('One infant per adult');
    await userEvent.click(button(canvasElement, 'Adults', 'Increase'));
    await expect(status(canvasElement)).toHaveTextContent('');
  },
});

export const Rooms = meta.story({
  args: { defaultValue: counts.stay },
  decorators: [phone],
  play: async ({ canvasElement, args }) => {
    await expect(spin(canvasElement, 'Rooms')).toHaveAttribute('aria-valuetext', '1 room');
    await userEvent.click(button(canvasElement, 'Rooms', 'Increase'));
    await expect(args.onChange).toHaveBeenLastCalledWith({ ...counts.stay, rooms: 2 });
    await expect(spin(canvasElement, 'Rooms')).toHaveAttribute('aria-valuetext', '2 rooms');
    await expect(button(canvasElement, 'Rooms', 'Increase')).toHaveAttribute('aria-disabled', 'true');
  },
});

export const MissingChildAge = meta.story({
  args: { defaultValue: counts.family, invalid: true },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const [set, unset] = canvasElement.querySelectorAll('select');
    await expect(unset).toHaveAttribute('aria-invalid', 'true');
    await expect(unset).toHaveAccessibleDescription('Choose the age of each child');
    await expect(set).not.toHaveAttribute('aria-invalid');
  },
});

export const KeyboardModel = meta.story({
  decorators: [phone],
  play: async ({ canvasElement }) => {
    const adults = spin(canvasElement, 'Adults');
    adults.focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(adults).toHaveAttribute('aria-valuetext', '2 adults');
    await userEvent.keyboard('{ArrowDown}');
    await expect(adults).toHaveAttribute('aria-valuetext', '1 adult');
    await userEvent.keyboard('{End}');
    await expect(adults).toHaveAttribute('aria-valuetext', '9 adults');
    await userEvent.keyboard('{Home}');
    await expect(adults).toHaveAttribute('aria-valuenow', '1');
    await userEvent.keyboard('{ArrowUp}');

    const children = spin(canvasElement, 'Children');
    children.focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(children).toHaveAttribute('aria-valuetext', '1 child');
    await expect(within(canvasElement).getByLabelText('Age of child 1')).toBeInstanceOf(HTMLSelectElement);
    await userEvent.keyboard('{End}');
    await expect(children).toHaveAttribute('aria-valuenow', '7');
    await expect(canvasElement.querySelectorAll('select')).toHaveLength(7);
    await userEvent.keyboard('{Home}');
    await expect(canvasElement.querySelectorAll('select')).toHaveLength(0);

    const infants = spin(canvasElement, 'Infants');
    infants.focus();
    await userEvent.keyboard('{End}');
    await expect(infants).toHaveAttribute('aria-valuetext', '2 infants');
    await userEvent.keyboard('{ArrowUp}');
    await expect(status(canvasElement)).toHaveTextContent('One infant per adult');
    // Tab reaches spinbuttons only: the buttons are pointer targets.
    await userEvent.tab();
    await expect(document.activeElement?.getAttribute('role') ?? document.activeElement?.tagName).not.toBe('BUTTON');
    await oneRegion(canvasElement);
  },
});

export const RTL = meta.story({
  args: { defaultValue: counts.family },
  globals: { locale: 'ar', dir: 'rtl' },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(canvasElement.querySelector('.tui-passenger-stepper')!).direction).toBe('rtl');
    await expect(spin(canvasElement, passengerStepperLocales.ar.adultsLabel)).toHaveAttribute('aria-valuetext', passengerStepperLocales.ar.adults.two);
    await expect(canvasElement.querySelector('select')!.options[0]).toHaveTextContent(passengerStepperLocales.ar.chooseAge);
  },
});

export const LongTranslatedStrings = meta.story({
  args: { defaultValue: counts.stay },
  globals: { locale: 'de' },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    await expect(spin(canvasElement, 'Erwachsene')).toHaveAttribute('aria-valuetext', '2 Erwachsene');
    const root = canvasElement.querySelector<HTMLElement>('.tui-passenger-stepper')!;
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
  },
});

export const Dark = meta.story({
  args: { defaultValue: counts.family, invalid: true },
  globals: { scheme: 'dark' },
  decorators: [phone],
  play: async ({ canvasElement }) => {
    await expect(spin(canvasElement, 'Adults')).toBeVisible();
  },
});
