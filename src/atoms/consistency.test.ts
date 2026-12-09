import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

// Cross-atom consistency audit (Sprint 3 checkpoint). Atoms are discovered from src/atoms/*/<Name>.tsx, so a new
// atom is covered the moment its folder lands. The registration checks (index, size budget, inventory) fail until
// the atom is registered: that is intended.
const root = fileURLToPath(new URL('../../', import.meta.url));
const atomsDir = path.join(root, 'src/atoms');
const read = (p: string) => readFileSync(path.join(root, p), 'utf8');

const atoms = readdirSync(atomsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(path.join(atomsDir, d.name, `${d.name}.tsx`)))
  .map((d) => d.name)
  .sort();

const SECTIONS = [
  'Hypothesis',
  'Problem',
  'State of the art',
  'Playground',
  'Install',
  'Copy prompt',
  'States gallery',
  'Data contract',
  'Accessibility',
  'Localisation',
  'Customization',
  'Limits',
  'Conclusion',
];
const LOCALES = ['fr', 'de', 'ar', 'ja'];
// `zero` is not required: Arabic uses it only for 0, which counts like a day offset never reach ('=0' covers the rest).
const AR_CATEGORIES = ['one', 'two', 'few', 'many', 'other'];
const STATUS_RE =
  /^\*\*Level:\*\* Atom · \*\*Status:\*\* (Accepted|Rejected|Hypothesis accepted · pending Chromatic baseline approval(?: and native review of fr\/de\/ar\/ja messages)?) · \*\*Purpose:\*\* \S.*$/m;

// One TypeScript program over every atom, for the public props and message keys.
const parsed = ts.getParsedCommandLineOfConfigFile(path.join(root, 'tsconfig.json'), {}, {
  ...ts.sys,
  onUnRecoverableConfigFileDiagnostic: () => undefined,
});
const program = ts.createProgram(
  atoms.map((a) => path.join(atomsDir, a, `${a}.tsx`)),
  parsed?.options ?? {},
);
const checker = program.getTypeChecker();

function exportedType(atom: string, name: string): ts.Type | undefined {
  const source = program.getSourceFile(path.join(atomsDir, atom, `${atom}.tsx`));
  const symbol = source && checker.getSymbolAtLocation(source);
  const exported = symbol && checker.getExportsOfModule(symbol).find((s) => s.name === name);
  return exported && checker.getDeclaredTypeOfSymbol(exported);
}

/** Props declared by the library, not inherited from @types/react, plus `className` (always documented). */
function publicProps(atom: string): string[] {
  const type = exportedType(atom, `${atom}Props`);
  if (!type) return [];
  const names = checker
    .getPropertiesOfType(type)
    .filter((p) => (p.declarations ?? []).some((d) => !d.getSourceFile().fileName.includes('node_modules')))
    .map((p) => p.name);
  return [...new Set([...names, 'className'])].sort();
}

const messageKeys = (atom: string) =>
  (exportedType(atom, `${atom}Messages`)?.getProperties() ?? []).map((p) => p.name).sort();

const section = (mdx: string, heading: string) => {
  const start = mdx.indexOf(`\n## ${heading}\n`);
  if (start < 0) return '';
  const next = mdx.indexOf('\n## ', start + 1);
  return mdx.slice(start, next < 0 ? undefined : next);
};

const storyBlock = (stories: string, name: string) => {
  const start = stories.indexOf(`export const ${name} =`);
  if (start < 0) return '';
  const next = stories.indexOf('\nexport const ', start + 1);
  return stories.slice(start, next < 0 ? undefined : next);
};

const statusOf = (mdx: string) => STATUS_RE.exec(mdx)?.[1];
const inventoryStatus = (status: string) =>
  status === 'Accepted' || status === 'Rejected' ? status : 'In progress';

const indexSource = read('src/index.ts');
const sizeEntries = JSON.parse(read('.size-limit.json')) as { name: string; limit: string }[];
const inventory = read('docs/COMPONENTS.md');

describe('atoms are discovered', () => {
  it('finds the atoms', () => {
    expect(atoms.length).toBeGreaterThanOrEqual(7);
  });
});

describe.each(atoms)('%s', (atom) => {
  const file = (ext: string) => `src/atoms/${atom}/${atom}.${ext}`;
  const exists = (ext: string) => existsSync(path.join(root, file(ext)));
  const mdx = exists('mdx') ? read(file('mdx')) : '';
  const props = publicProps(atom);
  const hasMessages = props.includes('messages');
  const hasLocale = props.includes('locale');

  it('has its component, styles, stories, doc and prompt', () => {
    for (const ext of ['tsx', 'css', 'stories.tsx', 'mdx', 'prompt.md']) expect(exists(ext), file(ext)).toBe(true);
  });

  it('has the canonical MDX sections in order', () => {
    const headings = [...mdx.matchAll(/^## (.+)$/gm)].map((m) => m[1]!);
    const required = headings.filter((h) => SECTIONS.includes(h));
    expect(required).toEqual(SECTIONS);
  });

  it('has the canonical status line', () => {
    const status = statusOf(mdx);
    expect(status, 'status line does not match the canonical form').toBeDefined();
    if (status?.startsWith('Hypothesis accepted')) {
      expect(status.includes('native review'), 'native-review wording is required iff the atom has messages').toBe(
        hasMessages,
      );
    }
  });

  it('has an RTL, a LongTranslatedStrings and a Dark story (FR-L6, FR-C5)', () => {
    const stories = read(file('stories.tsx'));
    expect(storyBlock(stories, 'RTL')).toContain("dir: 'rtl'");
    expect(storyBlock(stories, 'LongTranslatedStrings')).not.toBe('');
    expect(storyBlock(stories, 'Dark')).toContain("scheme: 'dark'");
    if (hasLocale) expect(stories).toMatch(/preview\.meta\(\{[\s\S]*?args: \{[^}]*locale: 'en'/);
  });

  it('mentions every public prop in the prompt (FR-PR4)', () => {
    const prompt = read(file('prompt.md'));
    // Prompts list props either as a table (`name`) or as signatures (`name?: Type`).
    expect(props.filter((p) => !new RegExp(`\`${p}[?:\`]`).test(prompt))).toEqual([]);
  });

  it('is exported from the package entry', () => {
    expect(indexSource).toMatch(new RegExp(`export \\{ ${atom} \\} from '\\./atoms/${atom}/${atom}'`));
    expect(indexSource).toMatch(new RegExp(`export type \\{[^}]*\\b${atom}Props\\b[^}]*\\} from '\\./atoms/${atom}/${atom}'`));
  });

  it('has a 2 kB size budget', () => {
    const entry = sizeEntries.find((e) => e.name.startsWith(`${atom} atom alone`));
    expect(entry?.limit).toBe('2 kB');
  });

  it('is in the inventory with the same status as its MDX', () => {
    const row = inventory.split('\n').find((l) => l.startsWith(`| ${atom} |`));
    expect(row, `docs/COMPONENTS.md has no row for ${atom}`).toBeDefined();
    const cells = row!.split('|').map((c) => c.trim());
    expect(cells[3]).toBe(inventoryStatus(statusOf(mdx) ?? ''));
  });

  it.skipIf(!hasMessages)('has reference messages for fr, de, ar and ja', async () => {
    const messagesFile = file('messages.ts');
    expect(exists('messages.ts'), messagesFile).toBe(true);
    const header = read(messagesFile).split('\n').slice(0, 2);
    if (statusOf(mdx)?.startsWith('Hypothesis accepted')) {
      expect(header).toEqual([
        `// Reference messages for ${atom}. Drafted by an agent: native review pending (see ${atom}.mdx, Limits).`,
        '// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.',
      ]);
    }
    const mod = (await import(/* @vite-ignore */ path.join(root, messagesFile))) as Record<string, Record<string, Record<string, unknown>>>;
    const locales = mod[`${atom[0]!.toLowerCase()}${atom.slice(1)}Locales`];
    expect(locales, `${atom[0]!.toLowerCase()}${atom.slice(1)}Locales export`).toBeDefined();
    const keys = messageKeys(atom);
    expect(keys.length).toBeGreaterThan(0);
    for (const locale of LOCALES) {
      const set = locales![locale];
      expect(set, locale).toBeDefined();
      expect(Object.keys(set!).sort(), locale).toEqual(keys);
      for (const [key, message] of Object.entries(set!)) {
        if (typeof message === 'string') continue;
        const plural = message as Record<string, string>;
        expect(plural['other'], `${locale}.${key}.other`).toBeTruthy();
        if (locale === 'ar') {
          for (const category of AR_CATEGORIES) expect(plural[category], `ar.${key}.${category}`).toBeTruthy();
        }
      }
    }
  });

  it.skipIf(!hasMessages)('documents every messages key in the prompt and the Localisation section', () => {
    const prompt = read(file('prompt.md'));
    const localisation = section(mdx, 'Localisation');
    const keys = messageKeys(atom);
    expect(keys.filter((k) => !prompt.includes(`\`${k}\``)), 'missing from the prompt').toEqual([]);
    expect(keys.filter((k) => !localisation.includes(`\`${k}\``)), 'missing from Localisation').toEqual([]);
  });
});
