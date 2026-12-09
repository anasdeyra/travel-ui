import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

// WCAG contrast computed from tokens.css, so a token edit cannot silently break a pair (NFR-A, NFR-4).
const css = readFileSync(fileURLToPath(new URL('./tokens.css', import.meta.url)), 'utf8');

type Scheme = 'light' | 'dark';

// A colour value: hex, `transparent`, or `rgb(r g b / alpha)` (the translucent state layers).
const VALUE = String.raw`#[0-9a-f]{6}|transparent|rgb\(\d+ \d+ \d+ \/ [\d.]+\)`;

/** Light fallback values: the first `--tui-color-*` declarations (before `@supports`). */
const fallbackBlock = css.slice(0, css.indexOf('@supports'));
const fallback = new Map<string, string>(
  [...fallbackBlock.matchAll(new RegExp(String.raw`--tui-color-([\w-]+):\s*(${VALUE});`, 'g'))].map((m) => [m[1]!, m[2]!]),
);

/** `light-dark(a, b)` values: both halves per token. */
const lightDark = new Map<string, Record<Scheme, string>>(
  [...css.matchAll(new RegExp(String.raw`--tui-color-([\w-]+):\s*light-dark\(\s*(${VALUE})\s*,\s*(${VALUE})\s*\);`, 'g'))].map(
    (m) => [m[1]!, { light: m[2]!, dark: m[3]! }],
  ),
);

type Rgb = [number, number, number];
const rgba = (value: string): [...Rgb, number] => {
  const m = /^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/.exec(value);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
  return [0, 1, 2].map((i) => parseInt(value.slice(1 + i * 2, 3 + i * 2), 16)).concat(1) as [...Rgb, number];
};
/** `top` (possibly translucent) painted over the opaque `bottom`, as a hex colour. */
const over = (top: string, bottom: string): string => {
  const [r, g, b, a] = rgba(top);
  const base = rgba(bottom);
  return `#${[r, g, b].map((c, i) => Math.round(c * a + base[i]! * (1 - a)).toString(16).padStart(2, '0')).join('')}`;
};

function luminance(hex: string): number {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2);
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const color = (token: string, scheme: Scheme): string => {
  // `state-hover on surface`: the translucent state layer composited over that surface.
  const [layer, base] = token.split(' on ') as [string, string | undefined];
  const value = lightDark.get(layer)?.[scheme];
  if (!value) throw new Error(`--tui-color-${layer} has no light-dark() value`);
  return base ? over(value, color(base, scheme)) : value;
};

// Declared pairs. Text and spoken-value tokens need 4.5:1 (WCAG 1.4.3); non-text indicators need 3:1 (1.4.11).
// `border` is decorative only (about 1.3:1 to 1.45:1): never use it as the sole visible edge of a control or the empty state of a rating.
const TEXT = ['text', 'muted', 'positive', 'negative', 'warning', 'accent'];
const NON_TEXT = ['accent', 'muted'];
const SURFACES = ['surface', 'surface-raised'];
// State layers (hover, pressed) sit under the text of an interactive row, so text and muted must stay readable on them.
const STATE_SURFACES = ['state-hover', 'state-pressed'].flatMap((layer) => SURFACES.map((surface) => `${layer} on ${surface}`));
const pairs = [
  ...TEXT.flatMap((fg) => SURFACES.map((bg) => ({ fg, bg, min: 4.5 }))),
  ...['text', 'muted'].flatMap((fg) => STATE_SURFACES.map((bg) => ({ fg, bg, min: 4.5 }))),
  { fg: 'accent-contrast', bg: 'accent', min: 4.5 },
  ...NON_TEXT.flatMap((fg) => SURFACES.map((bg) => ({ fg, bg, min: 3 }))),
];

describe('token contrast (computed from tokens.css)', () => {
  const rows = pairs.flatMap((p) =>
    (['light', 'dark'] as const).map((scheme) => ({
      scheme,
      ...p,
      ratio: Number(ratio(color(p.fg, scheme), color(p.bg, scheme)).toFixed(2)),
    })),
  );

  it('prints the table for the checkpoint record', () => {
    console.table(rows.map((r) => ({ scheme: r.scheme, pair: `${r.fg} / ${r.bg}`, ratio: r.ratio, min: r.min })));
    expect(rows.length).toBe(pairs.length * 2);
  });

  it.each(rows)('$scheme $fg on $bg is at least $min:1 (got $ratio)', ({ ratio: got, min }) => {
    expect(got).toBeGreaterThanOrEqual(min);
  });

  it('keeps `border` out of the checked pairs because it is decorative only', () => {
    for (const scheme of ['light', 'dark'] as const) {
      expect(ratio(color('border', scheme), color('surface-raised', scheme))).toBeLessThan(3);
    }
  });
});

describe('light fallback equals the light half of light-dark() (NFR-4)', () => {
  it('declares both blocks for the same tokens', () => {
    expect([...fallback.keys()].sort()).toEqual([...lightDark.keys()].sort());
    expect(fallback.size).toBeGreaterThan(0);
  });

  it('parses every light-dark( declaration', () => {
    // A declaration the regex cannot read (a named colour, rgb()) would otherwise drop out of every check above.
    expect(lightDark.size).toBe([...css.matchAll(/--tui-color-[\w-]+:\s*light-dark\(/g)].length);
  });

  it.each([...lightDark])('--tui-color-%s', (token, { light }) => {
    expect(fallback.get(token)).toBe(light);
  });
});
