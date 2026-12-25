import { expect } from 'storybook/test';

/** Long text wraps: nothing is wider than the box. */
export async function expectNoOverflow(canvasElement: HTMLElement) {
  const box = canvasElement.querySelector<HTMLElement>('.tui-itinerary')!;
  await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
}
