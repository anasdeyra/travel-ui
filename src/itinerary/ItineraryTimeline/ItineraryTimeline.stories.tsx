import { expect, within } from 'storybook/test';

import preview from '../../../.storybook/preview';
import { ItineraryTimeline } from './ItineraryTimeline';
import { expectNoOverflow } from './checks';
import { maxContent, minimal, nonstop, overnight, risky } from './fixtures';

const meta = preview.meta({
  title: 'Itinerary/ItineraryTimeline',
  component: ItineraryTimeline,
  tags: ['status:accepted'],
  args: { locale: 'en', leg: risky },
  // Real use: the fold of a result card, or a checkout column.
  parameters: { audience: true, frame: { width: '30rem', card: true } },
});

/** Every risk and the operating carrier show without any tap, in both views (FR-U4). */
const expectRisks = async (canvasElement: HTMLElement) => {
  const canvas = within(canvasElement);
  for (const risk of [/Self-transfer/, 'Short connection', 'Change of airport: NRT to HND', /All Nippon Airways/]) {
    await expect(canvas.getByText(risk)).toBeVisible();
  }
  for (const name of [/No Wi-Fi · Paid meal or snack/, /Paid Wi-Fi · Free meal or snack/]) {
    await expect(canvas.getByRole('button', { name })).toBeVisible();
  }
  await expect(canvas.getByText(/2h 10m connection/)).toBeVisible();
};

export const Traveler = meta.story({
  args: { audience: 'traveler' },
  play: async ({ canvasElement }) => {
    await expectRisks(canvasElement);
    await expect(within(canvasElement).getByText('Los Angeles International')).toBeVisible();
    await expect(canvasElement.textContent).not.toContain('MCT');
  },
});

export const Agent = meta.story({
  args: { audience: 'agent' },
  play: async ({ canvasElement }) => {
    await expectRisks(canvasElement);
    const canvas = within(canvasElement);
    await expect(canvas.getByText('MCT 3h')).toBeVisible();
    await expect(canvas.getByText('Operated by NH 0031 All Nippon Airways')).toBeVisible();
  },
});

export const Nonstop = meta.story({
  args: { leg: nonstop },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.tui-it-connection')).toBeNull();
    // Next-day arrival.
    await expect(within(canvasElement).getByText('+1')).toBeVisible();
  },
});

export const OvernightConnection = meta.story({
  args: { leg: overnight },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Overnight connection')).toBeVisible();
    await expect(canvas.getByText('Change of terminal: 1 to 2')).toBeVisible();
  },
});

/** Most content. */
export const MaxContent = meta.story({
  args: { leg: maxContent },
  globals: { audience: 'agent' },
  play: async ({ canvasElement }) => expectNoOverflow(canvasElement),
});

/** Most content at phone width. */
export const Mobile = meta.story({
  args: { leg: maxContent },
  parameters: { frame: { width: '20rem' } },
  globals: { audience: 'agent' },
  play: async ({ canvasElement }) => expectNoOverflow(canvasElement),
});

/** Least content. Unknown amenities show nothing, never "no". */
export const MinContent = meta.story({
  args: { leg: minimal },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.tui-spec-group')).toBeNull();
    await expect(canvasElement.textContent).toContain('AF 1680');
    await expectNoOverflow(canvasElement);
  },
});
