import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';

// Sentinel for `npm run test:dark`: proves a dark run really is dark, so it cannot silently become a second light run.
const meta = preview.meta({ title: 'Foundations/Scheme sentinel', tags: ['!dev', '!autodocs'] });

/** Relative luminance of an `rgb(r, g, b)` string, enough to tell the dark surface from the light one. */
const luminance = (rgb: string) => {
  const [r, g, b] = (rgb.match(/\d+(\.\d+)?/g) ?? []).map(Number) as [number, number, number];
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};

// Pins no scheme, so the scheme comes from VITE_TUI_SCHEME exactly like every other story.
export const SchemeMatchesRun = meta.story({
  render: () => <p>Scheme sentinel</p>,
  play: async ({ canvasElement, globals }) => {
    const expected = import.meta.env['VITE_TUI_SCHEME'] === 'dark' ? 'dark' : 'light';
    await expect(globals['scheme']).toBe(expected);
    const root = canvasElement.querySelector<HTMLElement>('[data-tui-root]')!;
    const surface = getComputedStyle(root).backgroundColor;
    // --tui-color-surface resolves to #000000 in dark and #f5f5f7 in light.
    if (expected === 'dark') await expect(luminance(surface)).toBeLessThan(0.1);
    else await expect(luminance(surface)).toBeGreaterThan(0.9);
  },
});
