import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { carrierCodes, carrierDarkCodes, carrierTileCodes } from './carrierCodes';

const dir = fileURLToPath(new URL('../../../assets/carriers/', import.meta.url));
const read = (name: string) => readFileSync(dir + name);
const sha256 = (buf: Buffer) => createHash('sha256').update(buf).digest('hex');

interface Entry {
  dark: 'file' | 'same' | 'none';
  bytes: number;
  sha256: string;
  darkBytes?: number;
  darkSha256?: string;
}
const manifest = JSON.parse(read('manifest.json').toString('utf8')) as { version: string; files: Record<string, Entry> };
const svgs = readdirSync(dir).filter((f) => f.endsWith('.svg'));
const darkFiles = svgs.filter((f) => f.endsWith('-dark.svg'));
const lightFiles = svgs.filter((f) => !f.endsWith('-dark.svg'));

describe('carrier code lists', () => {
  it('every code has a light file and the files match the codes', () => {
    expect(lightFiles.map((f) => f.replace('.svg', '')).sort()).toEqual([...carrierCodes].sort());
  });

  it('dark files and carrierDarkCodes list the same codes', () => {
    expect(darkFiles.map((f) => f.replace('-dark.svg', '')).sort()).toEqual([...carrierDarkCodes].sort());
  });

  it('dark and tile codes are disjoint subsets of carrierCodes', () => {
    for (const c of [...carrierDarkCodes, ...carrierTileCodes]) expect(carrierCodes.has(c)).toBe(true);
    for (const c of carrierDarkCodes) expect(carrierTileCodes.has(c)).toBe(false);
  });

  it('manifest agrees with the code lists and the files on disk', () => {
    expect(Object.keys(manifest.files).sort()).toEqual([...carrierCodes].sort());
    for (const [code, e] of Object.entries(manifest.files)) {
      expect(e.dark).toBe(carrierDarkCodes.has(code) ? 'file' : carrierTileCodes.has(code) ? 'none' : 'same');
      expect(read(`${code}.svg`).length).toBe(e.bytes);
      expect(sha256(read(`${code}.svg`))).toBe(e.sha256);
      if (e.dark === 'file') {
        expect(read(`${code}-dark.svg`).length).toBe(e.darkBytes);
        expect(sha256(read(`${code}-dark.svg`))).toBe(e.darkSha256);
      }
    }
  });

  it('manifest version equals the generated header version', () => {
    const header = readFileSync(fileURLToPath(new URL('./carrierCodes.ts', import.meta.url)), 'utf8').split('\n')[0];
    expect(header).toContain(`soaring-symbols@${manifest.version}`);
  });

  it('no SVG carries script, event handlers, foreignObject or external links', () => {
    for (const f of svgs) {
      const text = read(f).toString('utf8');
      expect(text, f).not.toMatch(/<script|\son\w+\s*=|<foreignObject|@import|(?:href\s*=|url\()\s*["']?\s*(?:https?:|\/\/)/i);
    }
  });

  it('fixture guards: UL and TU have no mark, NH is a tile, AF and EK swap, JL is dark-safe', () => {
    expect(carrierCodes.has('UL')).toBe(false);
    expect(carrierCodes.has('TU')).toBe(false);
    expect(carrierTileCodes.has('NH')).toBe(true);
    expect(carrierDarkCodes.has('AF') && carrierDarkCodes.has('EK')).toBe(true);
    expect(carrierCodes.has('JL') && !carrierDarkCodes.has('JL') && !carrierTileCodes.has('JL')).toBe(true);
  });
});
