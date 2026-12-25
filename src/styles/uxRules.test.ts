import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

// The rules in docs/dev/ux.md that a machine can check.
const src = new URL('..', import.meta.url).pathname;
const files = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((file) => !/stories|checks|tokens|^foundations/.test(file));
const offenders = (extension: string, pattern: RegExp) => files.filter((file) => file.endsWith(extension) && pattern.test(readFileSync(src + file, 'utf8'))).sort();

// The listed files are not moved over yet. Only ever remove from these lists.
test('no native select, date or time input', () => {
  expect(offenders('.tsx', /<select\b|type="(date|time)"/)).toEqual(['traveler/TravelerForm/fields.tsx']);
});

test('shadows come from elevation tokens', () => {
  expect(offenders('.css', /box-shadow:\s*(?!\s|var\(--tui-elevation|inset|none)/)).toEqual(['traveler/TravelerForm/TravelerForm.css']);
});

test('nothing is a pill: controls use --tui-radius-control, circles use 50%', () => {
  expect(offenders('.css', /radius:[^;]*(--tui-radius-full|\d{3,}px)/)).toEqual([]);
});
