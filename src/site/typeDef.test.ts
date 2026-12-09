import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { extractTypes, formatFixture } from '../../.storybook/blocks/typeDef';

const src = `
/** A flat one. */
export type Alias = string;
/** Multi-line union. */
export type Union =
  | { readonly status: 'a' }
  | { readonly status: 'b'; readonly n: number };
export interface Plain {
  readonly a: string;
  readonly nested?: { readonly x: 1; readonly y: { readonly z: 2 } };
}
export interface Child extends Plain {
  readonly b: readonly [string, ...string[]];
}
export interface NoDoc {
  readonly c: 1;
}
`;

describe('extractTypes', () => {
  it('extracts a single-line type alias with its JSDoc', () => {
    expect(extractTypes(src, ['Alias'])).toBe('/** A flat one. */\nexport type Alias = string;');
  });

  it('extracts a multi-line union up to the closing semicolon', () => {
    const out = extractTypes(src, ['Union']);
    expect(out.startsWith('/** Multi-line union. */\nexport type Union =')).toBe(true);
    expect(out.endsWith("readonly n: number };")).toBe(true);
  });

  it('brace-matches nested interfaces and stops at the right brace', () => {
    const out = extractTypes(src, ['Plain']);
    expect(out.endsWith('  readonly nested?: { readonly x: 1; readonly y: { readonly z: 2 } };\n}')).toBe(true);
    expect(out).not.toContain('Child');
  });

  it('handles `extends`, tuple brackets and a missing JSDoc', () => {
    expect(extractTypes(src, ['Child'])).toBe(
      'export interface Child extends Plain {\n  readonly b: readonly [string, ...string[]];\n}',
    );
    expect(extractTypes(src, ['NoDoc'])).toBe('export interface NoDoc {\n  readonly c: 1;\n}');
  });

  it('joins several names with a blank line, in the order asked', () => {
    expect(extractTypes(src, ['NoDoc', 'Alias']).split('\n\n')).toHaveLength(2);
  });

  it('throws a visible error for an unknown name', () => {
    expect(() => extractTypes(src, ['Missing'])).toThrow('"Missing" is not exported');
  });

  it('does not match a name that is only a prefix of another', () => {
    expect(() => extractTypes(src, ['Plai'])).toThrow('not exported');
  });

  // Pins the documented blind spots (shortcut comment in typeDef.ts). If one is fixed, update the comment too.
  it('known limit: a brace inside a string literal unbalances the match', () => {
    const out = extractTypes('export interface S {\n  readonly a: "}";\n  readonly b: 1;\n}\n', ['S']);
    expect(out).toBe('export interface S {\n  readonly a: "}');
  });

  it('known limit: an alias without a trailing semicolon runs into the next declaration', () => {
    const out = extractTypes('export type A = string\nexport type B = number;\n', ['A']);
    expect(out).toBe('export type A = string\nexport type B = number;');
  });

  it('extracts every model type the atom pages will document', () => {
    const model = readFileSync(new URL('../../packages/core/src/model.ts', import.meta.url), 'utf8');
    const names = ['Money', 'PlaceLocalTime', 'IsoDuration', 'Location', 'Carrier', 'RatingValue', 'Availability', 'BaggageAllowance', 'BagQuantity', 'Leg', 'Segment', 'SegmentEndpoint'];
    const out = extractTypes(model, names);
    for (const name of names) expect(out).toContain(`export ${name === 'IsoDuration' || name === 'Availability' ? 'type' : 'interface'} ${name}`);
    expect(extractTypes(model, ['Money'])).toContain('readonly amount: string;');
  });
});

describe('formatFixture', () => {
  it('drops locale and messages, keeps source order, shows undefined as a comment', () => {
    const out = formatFixture({ locale: 'en', value: undefined, previous: { amount: '1', currency: 'EUR' }, messages: {} });
    expect(out).toBe('{\n  // value: undefined\n  "previous": {\n    "amount": "1",\n    "currency": "EUR"\n  },\n}');
  });

  it('renders one arg on its own', () => {
    expect(formatFixture({ value: { amount: '1', currency: 'EUR' } }, 'value')).toBe(
      '{\n  "amount": "1",\n  "currency": "EUR"\n}',
    );
  });

  it('throws for an unknown arg', () => {
    expect(() => formatFixture({ a: 1 }, 'b')).toThrow('no arg "b"');
  });
});
