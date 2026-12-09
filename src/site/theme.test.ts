import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { tuiDark, tuiLight } from '../../.storybook/theme';

const css = readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8');

/** `[light, dark]` operands of `--tui-color-<name>: light-dark(a, b);`. */
const pair = (name: string): [string, string] => {
  const m = css.match(new RegExp(`--tui-color-${name}:\\s*light-dark\\(([^,]+),\\s*([^)]+)\\)`));
  if (!m) throw new Error(`--tui-color-${name} has no light-dark() value in tokens.css`);
  return [m[1]!.trim(), m[2]!.trim()];
};
const px = (name: string) => {
  const m = css.match(new RegExp(`--tui-radius-${name}:\\s*([\\d.]+)rem`));
  if (!m) throw new Error(`--tui-radius-${name} not found`);
  return Number(m[1]) * 16;
};

// theme key -> token it must copy
const MAP: Record<string, string> = {
  colorPrimary: 'accent',
  colorSecondary: 'accent',
  barHoverColor: 'accent',
  barSelectedColor: 'accent',
  appBg: 'surface',
  appContentBg: 'surface',
  appPreviewBg: 'surface',
  barBg: 'surface-raised',
  inputBg: 'surface-raised',
  appBorderColor: 'border',
  inputBorder: 'border',
  textColor: 'text',
  inputTextColor: 'text',
  textMutedColor: 'muted',
  barTextColor: 'muted',
  textInverseColor: 'accent-contrast',
};

describe('manager theme copies the design tokens', () => {
  for (const [key, token] of Object.entries(MAP)) {
    it(`${key} = --tui-color-${token}`, () => {
      const [light, dark] = pair(token);
      expect((tuiLight as unknown as Record<string, string>)[key]).toBe(light);
      expect((tuiDark as unknown as Record<string, string>)[key]).toBe(dark);
    });
  }

  it('radii come from the radius tokens', () => {
    for (const theme of [tuiLight, tuiDark]) {
      expect(theme.appBorderRadius).toBe(px('md'));
      expect(theme.inputBorderRadius).toBe(px('sm'));
    }
  });

  it('brand files exist per scheme and use relative URLs', () => {
    expect(tuiLight.brandImage).toBe('brand/logo.svg');
    expect(tuiDark.brandImage).toBe('brand/logo-dark.svg');
    for (const t of [tuiLight, tuiDark]) {
      expect(t.brandTitle).toBe('travel-ui');
      const svg = readFileSync(new URL(`../../assets/${t.brandImage}`, import.meta.url), 'utf8');
      expect(svg).toContain('travel-ui');
      expect(svg).toContain(`fill="${t.colorSecondary}"`); // wordmark uses the accent token
    }
  });
});
