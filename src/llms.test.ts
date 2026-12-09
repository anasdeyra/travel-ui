import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Every component of every level, discovered as build-llms.mjs does (a folder with a prompt). A level with no folder
// yet is skipped.
const LEVELS = [
  { dir: 'atoms', level: 'Atom', heading: 'Atoms' },
  { dir: 'molecules', level: 'Molecule', heading: 'Molecules' },
  { dir: 'organisms', level: 'Organism', heading: 'Organisms' },
];
const components = LEVELS.flatMap((l) =>
  existsSync(`src/${l.dir}`)
    ? readdirSync(`src/${l.dir}`, { withFileTypes: true })
        .filter((e) => e.isDirectory() && existsSync(`src/${l.dir}/${e.name}/${e.name}.prompt.md`))
        .map((e) => ({ ...l, name: e.name }))
    : [],
);
const prompt = (c: { dir: string; name: string }) => readFileSync(`src/${c.dir}/${c.name}/${c.name}.prompt.md`, 'utf8');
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
  it('finds the atoms', () => {
    expect(components.filter((c) => c.level === 'Atom').length).toBeGreaterThanOrEqual(9);
  });

  it.each(LEVELS)('lists every $level exactly once under ## $heading, each linking its prompt', ({ level, heading }) => {
    const txt = readFileSync(join(out, 'llms.txt'), 'utf8');
    const list = components.filter((c) => c.level === level);
    // A level with no component has no section.
    if (list.length === 0) return expect(txt).not.toContain(`## ${heading}`);
    const section = (txt.split(`## ${heading}\n`)[1] ?? '').split(/\n## /)[0] ?? '';
    const links = section.match(/^- \[/gm) ?? [];
    expect(links).toHaveLength(list.length);
    for (const c of list) expect(section).toContain(`- [${c.name}](https://example.test/base/prompts/${c.name}.md): `);
  });

  // The sidebar badge and StatusBadge say "In progress" for every non-accepted component, so llms.txt must too.
  it('shows each component with its level and the canonical status (the same text as the badge and the MDX status line)', () => {
    const txt = readFileSync(join(out, 'llms.txt'), 'utf8');
    const canonical = /^(Accepted|Rejected|In progress \(hypothesis accepted, pending Chromatic baseline approval\))$/;
    for (const c of components) {
      const mdx = readFileSync(`src/${c.dir}/${c.name}/${c.name}.mdx`, 'utf8');
      const status = /\*\*Status:\*\* (.+?) · \*\*Purpose:\*\*/.exec(mdx)?.[1] ?? '';
      expect(status, `${c.name}.mdx status`).toMatch(canonical);
      expect(txt).toContain(
        `- [${c.name} docs](https://example.test/base/?path=/docs/${c.dir}-${c.name.toLowerCase()}--docs): ${c.level}, ${status}\n`,
      );
    }
  });

  it('uses SITE_URL on every link and normalises a missing trailing slash', () => {
    for (const dir of [out, outNoSlash]) {
      const urls = readFileSync(join(dir, 'llms.txt'), 'utf8').match(/\]\((.+?)\)/g) ?? [];
      expect(urls.length).toBeGreaterThan(components.length);
      for (const u of urls) expect(u).toMatch(/^\]\(https:\/\/example\.test\/base\/(prompts\/|\?path=\/docs\/)/);
    }
  });

  it('copies each prompt and concatenates them verbatim into llms-full.txt', () => {
    const full = readFileSync(join(out, 'llms-full.txt'), 'utf8');
    for (const c of components) {
      expect(readFileSync(join(out, 'prompts', `${c.name}.md`), 'utf8')).toBe(prompt(c));
      expect(full).toContain(prompt(c).trimEnd());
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
