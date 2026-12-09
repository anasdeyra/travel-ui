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
    await expect(canvas.getByRole('status')).toBeEmptyDOMElement();
  },
});

export const Reprices = meta.story({
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const status = canvas.getByRole('status');
    const promo = formatMoney(money.usdPromo, 'en')!;
    const before = formatMoney(money.usdBefore, 'en')!;

    // First click: new price, the old one struck through, fewer left.
    await userEvent.click(canvas.getByRole('button', { name: 'Reprice' }));
    await waitFor(() => expect(status).toHaveTextContent(`Price changed to ${promo}.`));
    await expect(canvas.getByText(promo)).toBeVisible();
    await expect(canvasElement.querySelector('s')).toHaveTextContent(before);
    await expect(canvas.getByText('Only 1 left')).toBeVisible();

    // Second click: sold out.
    await userEvent.click(canvas.getByRole('button', { name: 'Reprice' }));
    await expect(canvas.getByText('Sold out')).toBeVisible();
    await waitFor(() => expect(status).toHaveTextContent(`Sold out. Last price ${promo}.`));

    // Third click wraps to the start.
    await userEvent.click(canvas.getByRole('button', { name: 'Reprice' }));
    await expect(canvasElement.querySelector('s')).toBeNull();
    await waitFor(() => expect(status).toHaveTextContent(`Price changed to ${before}.`));
  },
});

export const Rtl = meta.story({
  globals: { dir: 'rtl' },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-tui-root]')).toHaveAttribute('dir', 'rtl');
    await expect(within(canvasElement).getByRole('button', { name: 'Reprice' })).toBeVisible();
  },
});
