import { formatMoney, type Money } from '@travel-ui/core';
import { expect } from 'storybook/test';

import type { PriceFixture } from './fixtures';

/** Every Money the provider sent, in the order it appears. */
function sentAmounts({ breakdown, total }: PriceFixture): Money[] {
  const lines = (list: readonly { amount: Money }[] = []) => list.map((line) => line.amount);
  return [
    ...(breakdown?.travelerTypes ?? []).flatMap((g) => [g.total, ...(g.perTraveler ? [g.perTraveler] : []), ...lines(g.lines)]),
    ...lines(breakdown?.lines),
    total,
  ];
}

/** The hypothesis: each sent amount shows exactly as `formatMoney` writes it, folded or not (FR-U4, FR-U7). */
export async function expectEveryAmountShown(canvasElement: HTMLElement, fixture: PriceFixture) {
  const text = canvasElement.textContent ?? '';
  for (const money of sentAmounts(fixture)) await expect(text).toContain(formatMoney(money, 'en'));
}

/** Long text wraps: nothing is wider than the box. */
export async function expectNoOverflow(canvasElement: HTMLElement) {
  const box = canvasElement.querySelector<HTMLElement>('.tui-price-breakdown')!;
  await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
}
