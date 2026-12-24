import { expect } from 'storybook/test';

/** Long text wraps: nothing is wider than the box. A different app typeface never changes the line box. */
export async function expectNoOverflow(canvasElement: HTMLElement) {
  const box = canvasElement.querySelector<HTMLElement>('.tui-flight-offer')!;
  await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  for (const leg of box.querySelectorAll('.tui-fo-leg')) await expect(leg.scrollWidth).toBeLessThanOrEqual(leg.clientWidth);
  const { lineHeight, fontSize } = getComputedStyle(box);
  await expect(parseFloat(lineHeight) / parseFloat(fontSize)).toBeCloseTo(1.5, 5);
}
