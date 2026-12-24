import { expect } from 'storybook/test';

/** Long text wraps: nothing is wider than the box. A different app typeface never changes the line box. */
export async function expectNoOverflow(canvasElement: HTMLElement) {
  const box = canvasElement.querySelector<HTMLElement>('.tui-itinerary')!;
  await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  const { lineHeight, fontSize } = getComputedStyle(box);
  await expect(parseFloat(lineHeight) / parseFloat(fontSize)).toBeCloseTo(1.5, 5);
}
