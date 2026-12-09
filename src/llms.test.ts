import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const atoms = readdirSync('src/atoms', { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name);
const prompt = (name: string) => readFileSync(`src/atoms/${name}/${name}.prompt.md`, 'utf8');
const run = (dir: string, siteUrl?: string) =>
  execFileSync('node', ['scripts/build-llms.mjs', dir], {
    env: { ...process.env, ...(siteUrl ? { SITE_URL: siteUrl } : {}) },
  });

let out: string;
let outNoSlash: string;
beforeAll(() => {
  out = mkdtempSync(join(tmpdir(), 'llms-'));
  outNoSlash = mkdtempSync(join(tmpdir(), 'llms-'));
  run(out, 'https://example.test/base/');
  run(outNoSlash, 'https://example.test/base');
});
afterAll(() => {
  rmSync(out, { recursive: true, force: true });
  rmSync(outNoSlash, { recursive: true, force: true });
});

describe('llms.txt generation (FR-D8)', () => {
  it('lists every atom exactly once under ## Atoms, each linking its prompt', () => {
    const txt = readFileSync(join(out, 'llms.txt'), 'utf8');
    const section = (txt.split('## Atoms')[1] ?? '').split(/\n## /)[0] ?? '';
    const links = section.match(/^- \[/gm) ?? [];
    expect(links).toHaveLength(atoms.length);
    for (const a of atoms) expect(section).toContain(`- [${a}](https://example.test/base/prompts/${a}.md): `);
  });

  // The sidebar badge and StatusBadge say "In progress" for every non-accepted atom, so llms.txt must too.
  it('shows each atom with the canonical status (the same text as the badge and the MDX status line)', () => {
    const txt = readFileSync(join(out, 'llms.txt'), 'utf8');
    const canonical = /^(Accepted|Rejected|In progress \(hypothesis accepted, pending Chromatic baseline approval\))$/;
    for (const a of atoms) {
      const mdx = readFileSync(`src/atoms/${a}/${a}.mdx`, 'utf8');
      const status = /\*\*Status:\*\* (.+?) · \*\*Purpose:\*\*/.exec(mdx)?.[1] ?? '';
      expect(status, `${a}.mdx status`).toMatch(canonical);
      expect(txt).toContain(`- [${a} docs](https://example.test/base/?path=/docs/atoms-${a.toLowerCase()}--docs): Atom, ${status}\n`);
    }
  });

  it('uses SITE_URL on every link and normalises a missing trailing slash', () => {
    for (const dir of [out, outNoSlash]) {
      const urls = readFileSync(join(dir, 'llms.txt'), 'utf8').match(/\]\((.+?)\)/g) ?? [];
      expect(urls.length).toBeGreaterThan(atoms.length);
      for (const u of urls) expect(u).toMatch(/^\]\(https:\/\/example\.test\/base\/(prompts\/|\?path=\/docs\/)/);
    }
  });

  it('copies each prompt and concatenates them verbatim into llms-full.txt', () => {
    const full = readFileSync(join(out, 'llms-full.txt'), 'utf8');
    for (const a of atoms) {
      expect(readFileSync(join(out, 'prompts', `${a}.md`), 'utf8')).toBe(prompt(a));
      expect(full).toContain(prompt(a).trimEnd());
    }
  });

  it('contains no email-shaped personal data (NFR-5)', () => {
    for (const f of ['llms.txt', 'llms-full.txt']) {
      expect(readFileSync(join(out, f), 'utf8')).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    }
  });

  it('fails clearly when the output directory does not exist', () => {
    const r = spawnSync('node', ['scripts/build-llms.mjs', join(out, 'missing')], { encoding: 'utf8' });
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('does not exist');
  });
});
