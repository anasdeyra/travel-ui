import type { Decorator } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { Autosuggest } from './Autosuggest';
import { autosuggestLocales } from './Autosuggest.messages';
import { hotelResults, parisResults, placeSuggestions } from './fixtures';

const meta = preview.meta({
  title: 'Organisms/Autosuggest',
  tags: ['status:in-progress'],
  component: Autosuggest,
  args: { locale: 'en', suggestions: parisResults, onInputChange: fn(), onChange: fn() },
  // The JSON tree of an array control renders list items with no list parent (axe listitem): the data is on the page as a fixture.
  argTypes: { suggestions: { control: false } },
  parameters: { messages: autosuggestLocales },
});

// The popup is absolutely positioned: leave room for it in the canvas.
const room: Decorator = (Story) => (
  <div style={{ padding: 'var(--tui-space-4)', paddingBlockEnd: '20rem', inlineSize: 'min(100%, 375px)', boxSizing: 'border-box' }}>
    <Story />
  </div>
);

const parts = (canvas: HTMLElement) => ({
  input: canvas.querySelector<HTMLInputElement>('input[role=combobox]')!,
  options: [...canvas.querySelectorAll<HTMLElement>('[role=option]')],
  listbox: canvas.querySelector<HTMLElement>('[role=listbox]'),
  popup: canvas.querySelector<HTMLElement>('.tui-autosuggest__popup'),
  region: canvas.querySelector<HTMLElement>('[role=status]')!,
});
const oneRegion = (canvas: HTMLElement) => expect(canvas.querySelectorAll('[role=status],[aria-live]')).toHaveLength(1);

export const Default = meta.story({
  decorators: [room],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const { input, listbox } = parts(canvasElement);
    await expect(canvas.getByLabelText('Destination')).toBe(input);
    await expect(input).toHaveValue('');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(listbox).toBeNull();
    await oneRegion(canvasElement);
  },
});

export const Open = meta.story({
  decorators: [room],
  play: async ({ canvasElement, args }) => {
    const { input } = parts(canvasElement);
    await userEvent.type(input, 'par');
    await waitFor(() => expect(parts(canvasElement).options).toHaveLength(3));
    const { options, region } = parts(canvasElement);
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await expect(region).toHaveTextContent('3 results');
    await expect(args.onInputChange).toHaveBeenLastCalledWith('par');
    // Line 1: name and code (the code is LTR); line 2: kind, city, country from Intl.
    await expect(options[1]).toHaveTextContent('Paris Charles de GaulleCDG');
    await expect(options[1]).toHaveTextContent('Airport Paris France');
    await expect(options[1]!.querySelector('[dir=ltr]')).toHaveTextContent('CDG');
    for (const o of options) await expect(o.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
    await oneRegion(canvasElement);
  },
});

export const KeyboardModel = meta.story({
  decorators: [
    (Story) => {
      const submit = fn();
      (window as unknown as { __submit: typeof submit }).__submit = submit;
      return (
        <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <Story />
        </form>
      );
    },
    room,
  ],
  play: async ({ canvasElement, args }) => {
    const { input } = parts(canvasElement);
    const submit = (window as unknown as { __submit: ReturnType<typeof fn> }).__submit;
    await userEvent.click(input);
    await userEvent.type(input, 'par');
    await waitFor(() => expect(parts(canvasElement).options).toHaveLength(3));
    const active = () => input.getAttribute('aria-activedescendant');
    const optionsNow = () => parts(canvasElement).options;
    await userEvent.keyboard('{ArrowDown}');
    await expect(active()).toBe(optionsNow()[0]!.id);
    await expect(optionsNow()[0]).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{ArrowUp}');
    await expect(active()).toBe(optionsNow()[2]!.id);
    await expect(input).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await userEvent.keyboard('{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith(placeSuggestions.cdg);
    await expect(input).toHaveValue('Paris Charles de Gaulle (CDG)');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(submit).not.toHaveBeenCalled();
    // Escape closes an open popup; a second Escape clears the text.
    await userEvent.keyboard('{ArrowDown}');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{Escape}');
    await expect(input).toHaveValue('');
    await expect(args.onChange).toHaveBeenLastCalledWith(null);
    await oneRegion(canvasElement);
  },
});

export const EditedTextKeepsSelection = meta.story({
  args: { defaultValue: placeSuggestions.cdg },
  decorators: [room],
  play: async ({ canvasElement }) => {
    const { input } = parts(canvasElement);
    await userEvent.type(input, 'Lyon');
    await userEvent.tab();
    // The text never disagrees with the selected place.
    await expect(input).toHaveValue('Paris Charles de Gaulle (CDG)');
  },
});

export const ActiveResetOnNewSuggestions = meta.story({
  decorators: [room],
  render: (args) => {
    const [list, setList] = useState(parisResults);
    return <Autosuggest {...args} suggestions={list} onInputChange={(t) => setList(t.length > 3 ? hotelResults.slice(0, 1) : parisResults)} />;
  },
  play: async ({ canvasElement }) => {
    const { input } = parts(canvasElement);
    await userEvent.type(input, 'par');
    await waitFor(() => expect(parts(canvasElement).options).toHaveLength(3));
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}');
    await expect(input).toHaveAttribute('aria-activedescendant');
    await userEvent.type(input, 'i');
    await waitFor(() => expect(parts(canvasElement).options).toHaveLength(1));
    await expect(input).not.toHaveAttribute('aria-activedescendant');
    await expect(parts(canvasElement).listbox).toHaveAttribute('aria-labelledby', canvasElement.querySelector('label')!.id);
  },
});

export const MouseSelect = meta.story({
  decorators: [room],
  play: async ({ canvasElement, args }) => {
    const { input } = parts(canvasElement);
    await userEvent.type(input, 'par');
    await waitFor(() => expect(parts(canvasElement).options).toHaveLength(3));
    await userEvent.click(parts(canvasElement).options[2]!);
    await expect(args.onChange).toHaveBeenLastCalledWith(placeSuggestions.ory);
    await expect(input).toHaveValue('Paris Orly (ORY)');
    await expect(input).toHaveFocus();
    await expect(parts(canvasElement).listbox).toBeNull();
  },
});

export const Loading = meta.story({
  args: { suggestions: [], loading: true },
  decorators: [room],
  play: async ({ canvasElement }) => {
    await userEvent.type(parts(canvasElement).input, 'par');
    await waitFor(() => expect(parts(canvasElement).popup).not.toBeNull());
    const { popup, region, listbox } = parts(canvasElement);
    await expect(popup).toHaveAttribute('aria-busy', 'true');
    await expect(region).toHaveTextContent('Loading…');
    await expect(listbox).toBeNull();
    await expect(popup!.querySelectorAll('[aria-hidden=true] > span')).toHaveLength(3);
    await oneRegion(canvasElement);
  },
});

export const Empty = meta.story({
  args: { suggestions: [] },
  decorators: [room],
  play: async ({ canvasElement }) => {
    await userEvent.type(parts(canvasElement).input, 'zzz');
    await waitFor(() => expect(parts(canvasElement).region).toHaveTextContent('No results'));
    await expect(parts(canvasElement).popup).toHaveTextContent('No results');
  },
});

export const Failed = meta.story({
  args: { suggestions: [], failed: true },
  decorators: [room],
  play: async ({ canvasElement }) => {
    await userEvent.type(parts(canvasElement).input, 'par');
    await waitFor(() => expect(parts(canvasElement).region).toHaveTextContent('Suggestions could not be loaded'));
    await expect(parts(canvasElement).popup).toHaveTextContent('Suggestions could not be loaded');
  },
});

export const Selected = meta.story({
  args: { defaultValue: placeSuggestions.cdg },
  decorators: [room],
  play: async ({ canvasElement }) => {
    await expect(parts(canvasElement).input).toHaveValue('Paris Charles de Gaulle (CDG)');
  },
});

export const Property = meta.story({
  args: { suggestions: hotelResults, defaultValue: placeSuggestions.hotelLong },
  decorators: [room],
  play: async ({ canvasElement }) => {
    // A property has no code: the input shows the name alone.
    await expect(parts(canvasElement).input).toHaveValue(placeSuggestions.hotelLong.name);
    await userEvent.type(parts(canvasElement).input, ' ');
    await waitFor(() => expect(parts(canvasElement).options).toHaveLength(1));
    await expect(parts(canvasElement).options[0]!.querySelector('[dir=ltr]')).toBeNull();
    await expect(parts(canvasElement).options[0]).toHaveTextContent('Hotel Lisbon Portugal');
  },
});

export const ValidationError = meta.story({
  args: { invalid: true },
  decorators: [room],
  play: async ({ canvasElement }) => {
    const { input } = parts(canvasElement);
    const error = canvasElement.querySelector('.tui-autosuggest__error')!;
    await expect(error).toHaveTextContent('Choose a place');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Choose a place');
  },
});

export const LongNames = meta.story({
  args: { suggestions: [placeSuggestions.longAirport, placeSuggestions.hotelLong] },
  decorators: [room],
  play: async ({ canvasElement }) => {
    await userEvent.type(parts(canvasElement).input, 'a');
    await waitFor(() => expect(parts(canvasElement).options).toHaveLength(2));
    const root = canvasElement.querySelector<HTMLElement>('.tui-autosuggest')!;
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
    await expect(parts(canvasElement).popup!.scrollWidth).toBeLessThanOrEqual(parts(canvasElement).popup!.clientWidth);
  },
});

export const RTL = meta.story({
  args: { suggestions: [placeSuggestions.cdg] },
  globals: { locale: 'ar', dir: 'rtl' },
  decorators: [room],
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(canvasElement.querySelector('.tui-autosuggest')!).direction).toBe('rtl');
    await userEvent.type(parts(canvasElement).input, 'p');
    await waitFor(() => expect(parts(canvasElement).options).toHaveLength(1));
    const [option] = parts(canvasElement).options;
    await expect(option!.querySelector('[dir=ltr]')).toHaveTextContent('CDG');
    await expect(option).toHaveTextContent(autosuggestLocales.ar.airport);
    await expect(parts(canvasElement).region).toHaveTextContent(autosuggestLocales.ar.results.one);
  },
});

export const LongTranslatedStrings = meta.story({
  args: { suggestions: [placeSuggestions.longAirport] },
  globals: { locale: 'de' },
  decorators: [room],
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.tui-autosuggest__label')).toHaveTextContent('Reiseziel');
    await userEvent.type(parts(canvasElement).input, 'm');
    await waitFor(() => expect(parts(canvasElement).options).toHaveLength(1));
    await expect(parts(canvasElement).options[0]).toHaveTextContent('Flughafen');
    const root = canvasElement.querySelector<HTMLElement>('.tui-autosuggest')!;
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  },
});

export const Dark = meta.story({
  globals: { scheme: 'dark' },
  decorators: [room],
  play: async ({ canvasElement }) => {
    await userEvent.type(parts(canvasElement).input, 'par');
    await waitFor(() => expect(parts(canvasElement).options).toHaveLength(3));
  },
});
