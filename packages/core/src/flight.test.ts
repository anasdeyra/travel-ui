import { describe, expect, it } from 'vitest';
import { formatFlightNumber } from './flight';

describe('formatFlightNumber', () => {
  it.each([
    ['32', 'UA 0032'],
    ['7975', 'UA 7975'],
    ['5A', 'UA 0005A'],
    ['12345', 'UA 12345'],
    ['', 'UA '],
  ])('pads %j', (number, shown) => {
    expect(formatFlightNumber('UA', number)).toBe(shown);
  });
});
