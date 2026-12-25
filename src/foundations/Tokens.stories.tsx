import { useState, type CSSProperties } from 'react';
import { expect, userEvent, within } from 'storybook/test';

import preview from '../../.storybook/preview';
import css from '../styles/tokens.css?raw';
import { Button } from '../shared/Button';
import './foundations.css';

// Read from tokens.css, so a page cannot drift from it. The first value wins: the later ones are for compact spacing and reduced motion.
const values = new Map<string, string>();
for (const [, name, value] of css.matchAll(/--tui-([\w-]+):\s*([^;]+);/g)) if (!values.has(name!)) values.set(name!, value!);
/** A colour's light and dark values. */
const schemes = new Map([...css.matchAll(/--tui-(color-[\w-]+): light-dark\((.+), (.+)\);/g)].map(([, name, light, dark]) => [name!, `${light} / ${dark}`]));
const named = (prefix: string) => [...values.keys()].filter((name) => name.startsWith(prefix));
const token = (name: string) => `var(--tui-${name})`;

function Name({ of, value = values.get(of), use }: { of: string; value?: string | undefined; use?: string }) {
  return (
    <span className="tui-demo-name">
      --tui-{of}
      {value ? <small>{value}</small> : null}
      {use ? <small>{use}</small> : null}
    </span>
  );
}

/** What each colour is for, and how it is used on a page. */
const fill = (name: string, color = 'text'): CSSProperties => ({ background: token(`color-${name}`), color: token(`color-${color}`) });
const ink = (name: string): CSSProperties => ({ color: token(`color-${name}`) });
const COLORS: Record<string, [use: string, sample: CSSProperties]> = {
  surface: ['The page', fill('surface')],
  'surface-raised': ['Cards, fields and popovers', fill('surface-raised')],
  text: ['Text, and the border of a picked control', ink('text')],
  muted: ['Labels and hints', ink('muted')],
  border: ['Card edges. Never the only edge of a control', { borderColor: token('color-border') }],
  accent: ['The one main action, links and the focus ring', fill('accent', 'accent-contrast')],
  'accent-contrast': ['Text on the accent', fill('accent', 'accent-contrast')],
  positive: ['Included, free, price down', ink('positive')],
  negative: ['Errors, not allowed, price up', ink('negative')],
  warning: ['A risk that does not block', ink('warning')],
  'logo-surface': ['Behind an airline logo', { background: token('color-logo-surface') }],
  'state-hover': ['Over a surface, on hover', fill('state-hover')],
  'state-pressed': ['Over a surface, when pressed', fill('state-pressed')],
};

const meta = preview.meta({ title: 'Foundations/Tokens' });
const hidden = { tags: ['!dev', '!autodocs'] };

/** Each value is light / dark. Contrast is checked by `contrast.test.ts`. */
export const Colors = meta.story({
  render: () => (
    <ul className="tui-demo-list">
      {Object.entries(COLORS).map(([name, [use, sample]]) => (
        <li key={name}>
          <span className="tui-demo-sample" style={sample}>
            {name === 'border' || name === 'logo-surface' ? null : 'Aa'}
          </span>
          <Name of={`color-${name}`} value={schemes.get(`color-${name}`)} use={use} />
        </li>
      ))}
    </ul>
  ),
});

export const ColorsDark = meta.story({ ...Colors.input, globals: { scheme: 'dark' } });

/** Components inherit the app's font. The lab draws them in Inter. */
export const Type = meta.story({
  render: () => (
    <ul className="tui-demo-list" data-rows>
      {named('font-size-').map((name) => (
        <li key={name}>
          <Name of={name} />
          <p className="tui-demo-text" style={{ fontSize: token(name), lineHeight: token('line-height-tight') }}>
            Paris to New York, $1,284.50
          </p>
        </li>
      ))}
      {named('font-weight-').map((name) => (
        <li key={name}>
          <Name of={name} />
          <p className="tui-demo-text" style={{ fontWeight: token(name) }}>
            Paris to New York, $1,284.50
          </p>
        </li>
      ))}
    </ul>
  ),
});

export const Spacing = meta.story({
  render: () => (
    <ul className="tui-demo-list" data-rows>
      {named('space-').map((name) => (
        <li key={name}>
          <Name of={name} />
          <span className="tui-demo-bar" style={{ inlineSize: token(name) }} />
        </li>
      ))}
    </ul>
  ),
});

const SHAPES: Record<string, string> = {
  'radius-sm': 'Small tags and list rows',
  'radius-md': 'Inner tiles',
  'radius-lg': 'Cards and popovers',
  'radius-xl': 'Not used yet',
  'radius-full': 'For apps. Not used here',
  'radius-control': 'Every button, field and chip',
  'elevation-1': 'A resting surface',
  'elevation-2': 'A popover or list',
  'elevation-3': 'A dialog',
};

/** Corners, shadows and the focus ring. */
export const Shape = meta.story({
  render: () => (
    <ul className="tui-demo-list">
      {Object.entries(SHAPES).map(([name, use]) => (
        <li key={name}>
          <span className="tui-demo-sample" style={name.startsWith('radius') ? { borderRadius: token(name) } : { boxShadow: token(name) }} />
          {/* A shadow's value is too long to help. */}
          <Name of={name} {...(name.startsWith('elevation') && { value: '' })} use={use} />
        </li>
      ))}
      <li>
        <span className="tui-demo-sample" style={{ outline: `${token('focus-ring-width')} solid ${token('focus-ring-color')}`, outlineOffset: token('focus-ring-offset') }} />
        <Name of="focus-ring-*" use="Around the control that has the keyboard focus" />
      </li>
    </ul>
  ),
});

function MotionDemo() {
  const [moved, setMoved] = useState(false);
  return (
    <div className="tui-controls tui-demo">
      <Button variant="outline" style={{ justifySelf: 'start' }} onClick={() => setMoved(!moved)}>
        Play
      </Button>
      <ul className="tui-demo-list" data-rows>
        {named('motion-').map((name) => {
          const spatial = name.includes('spatial');
          return (
            <li key={name}>
              <Name of={name} value={values.get(name)!.split(' ')[0]} use={spatial ? 'Position and size' : 'Color and opacity'} />
              <div className="tui-demo-track">
                <div
                  className="tui-demo-dot"
                  style={{
                    transition: `${spatial ? 'transform' : 'opacity'} ${token(name)}`,
                    ...(moved && (spatial ? { transform: 'translateX(calc(100cqi - 100%))' } : { opacity: 0 })),
                  }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Press Play. A spatial spring overshoots a little, an effects one never does. The toolbar's Reduced setting removes spatial motion. */
export const Motion = meta.story({ render: () => <MotionDemo /> });

/** Every token of a group is on its page, so a new one cannot be forgotten. */
export const Complete = meta.story({
  ...hidden,
  render: () => <p>Every token has a sample</p>,
  play: async () => {
    await expect(Object.keys(COLORS).map((name) => `color-${name}`)).toEqual(named('color-'));
    await expect(Object.keys(SHAPES)).toEqual([...named('radius-'), ...named('elevation-')]);
  },
});

export const FocusRing = meta.story({
  ...hidden,
  render: () => <MotionDemo />,
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    const button = within(canvasElement).getByRole('button', { name: 'Play' });
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineWidth).toBe('2px');
  },
});

export const ReducedMotion = meta.story({
  ...hidden,
  globals: { motion: 'reduce' },
  render: () => <MotionDemo />,
  play: async ({ canvasElement }) => {
    const style = getComputedStyle(canvasElement.querySelector('.tui-demo')!);
    await expect(style.getPropertyValue('--tui-motion-spatial-default').trim()).toMatch(/^0s/);
    await expect(style.getPropertyValue('--tui-motion-effects-default').trim()).not.toMatch(/^0s/);
  },
});
