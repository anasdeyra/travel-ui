import { expect, userEvent, within } from 'storybook/test';

import preview from '../../.storybook/preview';
import './tokens-demo.css';

const COLORS = [
  ['tui-demo-text-muted', 'muted'],
  ['tui-demo-text-positive', 'positive'],
  ['tui-demo-text-negative', 'negative'],
  ['tui-demo-text-warning', 'warning'],
] as const;

// State layers (FR-M2): translucent, painted over a surface under the text of a hovered or pressed row.
const STATES = ['hover', 'pressed'] as const;
const SPACES = [1, 2, 3, 4, 5, 6, 7, 8] as const;
const RADII = ['sm', 'md', 'lg', 'full'] as const;
const ELEVATIONS = [1, 2, 3] as const;

// Demo only: not exported, never shipped (docs live in the story, not the library).
function TokensDemo() {
  return (
    <div className="tui-demo" data-testid="demo">
      <section aria-labelledby="demo-colors">
        <h2 id="demo-colors">Color</h2>
        <div className="tui-demo-grid">
          <div className="tui-demo-swatch">
            <span className="tui-demo-swatch-chip">accent / accent-contrast</span>
            <span>text on surface-raised</span>
          </div>
          {COLORS.map(([cls, name]) => (
            <div key={name} className="tui-demo-swatch">
              <span className={cls}>{name} text on surface</span>
            </div>
          ))}
          {STATES.map((name) => (
            <div key={name} className="tui-demo-swatch">
              <span className={`tui-demo-state tui-demo-state-${name}`}>text on state-{name}</span>
            </div>
          ))}
        </div>
      </section>
      <section aria-labelledby="demo-space">
        <h2 id="demo-space">Spacing</h2>
        <div className="tui-demo-space">
          {SPACES.map((n) => (
            <div key={n} className={`tui-demo-space-bar tui-demo-space-${n}`} title={`space-${n}`} />
          ))}
        </div>
      </section>
      <section aria-labelledby="demo-radius">
        <h2 id="demo-radius">Radius</h2>
        <div className="tui-demo-grid">
          {RADII.map((r) => (
            <div key={r} className={`tui-demo-box tui-demo-radius-${r}`}>
              radius-{r}
            </div>
          ))}
        </div>
      </section>
      <section aria-labelledby="demo-elevation">
        <h2 id="demo-elevation">Elevation</h2>
        <div className="tui-demo-grid">
          {ELEVATIONS.map((e) => (
            <div key={e} className={`tui-demo-box tui-demo-radius-md tui-demo-elevation-${e}`}>
              elevation-{e}
            </div>
          ))}
        </div>
      </section>
      <section aria-labelledby="demo-motion">
        <h2 id="demo-motion">Motion and focus</h2>
        <button type="button" className="tui-demo-press">
          Press me
        </button>
      </section>
    </div>
  );
}

const meta = preview.meta({
  title: 'Foundations/Tokens',
  component: TokensDemo,
});

export const Light = meta.story({
  globals: { scheme: 'light' },
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('[data-tui-root]');
    await expect(root).not.toBeNull();
    await expect(getComputedStyle(root as Element).colorScheme).toBe('light');
    await userEvent.tab();
    const button = within(canvasElement).getByRole('button', { name: 'Press me' });
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineWidth).toBe('2px');
  },
});

export const Dark = meta.story({
  globals: { scheme: 'dark' },
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('[data-tui-root]');
    await expect(root).not.toBeNull();
    await expect(getComputedStyle(root as Element).backgroundColor).not.toBe('rgb(255, 255, 255)');
  },
});

export const RTL = meta.story({
  globals: { dir: 'rtl', locale: 'ar' },
  play: async ({ canvasElement }) => {
    const demo = within(canvasElement).getByTestId('demo');
    await expect(getComputedStyle(demo).direction).toBe('rtl');
  },
});

export const ReducedMotion = meta.story({
  globals: { motion: 'reduce' },
  play: async ({ canvasElement }) => {
    const demo = within(canvasElement).getByTestId('demo');
    const style = getComputedStyle(demo);
    await expect(style.getPropertyValue('--tui-motion-spatial-default').trim()).toMatch(/^0s/);
    await expect(style.getPropertyValue('--tui-motion-effects-default').trim()).not.toMatch(/^0s/);
  },
});
