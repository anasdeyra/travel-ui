import { formatMoney } from '@travel-ui/core';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { money } from '../../fixtures';
import { PreviewComposition } from './PreviewComposition';

// Site code, not a library component: hidden from the sidebar and autodocs, still run by the test gate.
const meta = preview.meta({
  title: 'Introduction/Composition',
  component: PreviewComposition,
  tags: ['!dev', '!autodocs'],
});

export const Initial = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(formatMoney(money.usdBefore, 'en')!)).toBeVisible();
    await expect(canvas.getByText('Only 3 left')).toBeVisible();
    // The card's own pricing block is the one live region; nothing else announces.
    await expect(canvasElement.querySelectorAll('[role=status]')).toHaveLength(1);
  },
});

export const Reprices = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvasElement.querySelector<HTMLElement>('[role=status]')!;
    const promo = formatMoney(money.usdPromo, 'en')!;
    const before = formatMoney(money.usdBefore, 'en')!;
    const count = (text: string, part: string) => text.split(part).length - 1;

    // First click: new price, the old one struck through, fewer left, announced once by the card's region.
    await userEvent.click(canvas.getByRole('button', { name: 'Reprice' }));
    await waitFor(() => expect(region).toHaveTextContent('Price went down'));
    await expect(count(region.textContent!, 'Price went down')).toBe(1);
    await expect(count(region.textContent!, promo)).toBe(1);
    await expect(canvasElement.querySelector('s')).toHaveTextContent(before);
    await expect(canvas.getByText('Only 1 left')).toBeVisible();
    await expect(canvasElement.querySelectorAll('[role=status]')).toHaveLength(1);

    // Second click: sold out.
    await userEvent.click(canvas.getByRole('button', { name: 'Reprice' }));
    await waitFor(() => expect(region).toHaveTextContent('Sold out'));
    await expect(canvasElement.querySelector('s')).toBeNull();

    // Third click wraps to the start.
    await userEvent.click(canvas.getByRole('button', { name: 'Reprice' }));
    await waitFor(() => expect(region).toHaveTextContent(before));
    await expect(canvasElement.querySelector('s')).toBeNull();
  },
});

export const Rtl = meta.story({
  globals: { dir: 'rtl' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-tui-root]')).toHaveAttribute('dir', 'rtl');
    await expect(within(canvasElement).getByRole('button', { name: 'Reprice' })).toBeVisible();
  },
});
