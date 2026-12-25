import { expect } from 'storybook/test';

/** Nothing is wider than the form or the control it sits in. */
export async function expectNoOverflow(canvasElement: HTMLElement) {
  const box = canvasElement.querySelector<HTMLElement>('.tui-traveler-form')!;
  await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  for (const part of box.querySelectorAll<HTMLElement>('.tui-tf-traveler, .tui-tf-field, .tui-tf-seat')) {
    if (part.checkVisibility()) await expect(part.scrollWidth).toBeLessThanOrEqual(part.clientWidth);
  }
}
