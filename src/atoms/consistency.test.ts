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
  'Copy code',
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
  /^\*\*Level:\*\* Atom · \*\*Status:\*\* (Accepted|Rejected|In progress \(hypothesis accepted, pending Chromatic baseline approval\)) · \*\*Purpose:\*\* \S.*$/m;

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
// Same rule as the sidebar and StatusBadge STATUS maps: the MDX line starts with the badge text.
const statusTag = (status: string) =>
  status === 'Accepted' || status === 'Rejected' ? `status:${status.toLowerCase()}` : 'status:in-progress';
const withoutFences = (mdx: string) => mdx.replace(/^```[\s\S]*?^```$/gm, '');
/** Names of the model types and interfaces `<TypeDef>` can show. */
const modelTypes = [...read('packages/core/src/model.ts').matchAll(/^export (?:interface|type) (\w+)/gm)].map((m) => m[1]!);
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

  it('exports its Props type, so the props, messages and prompt checks cannot silently skip', () => {
    expect(exportedType(atom, `${atom}Props`), `${atom}Props export`).toBeDefined();
  });

  it('has the canonical MDX sections in order', () => {
    const headings = [...mdx.matchAll(/^## (.+)$/gm)].map((m) => m[1]!);
    const required = headings.filter((h) => SECTIONS.includes(h));
    expect(required).toEqual(SECTIONS);
  });

  it('has the canonical status line', () => {
    const status = statusOf(mdx);
    expect(status, 'status line does not match the canonical form').toBeDefined();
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
    if (statusOf(mdx)?.startsWith('In progress')) {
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

  // FR-P1..P11 on the page (docs/SRD.md section 7.3). The MDX is the page, so these read it as text.
  describe('docs page template', () => {
    const stories = read(file('stories.tsx'));
    const playgroundStory = /<Canvas of=\{Stories\.(\w+)\} sourceState="none" \/>/.exec(section(mdx, 'Playground'))?.[1];

    it('FR-P1: header with name, status badge, canonical status line and a hypothesis result', () => {
      expect(/^# (.+)$/m.exec(withoutFences(mdx))?.[1]).toBe(atom);
      expect(mdx).toContain('<StatusBadge of={Stories} />');
      expect(section(mdx, 'Hypothesis')).toContain('**Result:');
      const metaTags = /preview\.meta\(\{[\s\S]*?\n  tags: \[([^\]]*)\]/.exec(stories)?.[1] ?? '';
      const statuses = [...metaTags.matchAll(/'(status:[^']+)'/g)].map((m) => m[1]);
      expect(statuses, 'stories meta needs exactly one status:* tag').toEqual([statusTag(statusOf(mdx) ?? '')]);
    });

    it('FR-P2: the playground renders a story with its controls, and without Storybook\'s own copy button', () => {
      const playground = section(mdx, 'Playground');
      expect(playgroundStory, '<Canvas of={Stories.X} sourceState="none" />').toBeDefined();
      expect(playground).toContain(`<Controls of={Stories.${playgroundStory}} />`);
    });

    it('FR-P3: install block', () => {
      expect(section(mdx, 'Install')).toContain(`<Install name="${atom}" />`);
    });

    it('FR-P4: copy code for the playground story', () => {
      expect(section(mdx, 'Copy code')).toContain(`<CopyCode of={Stories.${playgroundStory}} />`);
    });

    it('FR-P5: copy prompt from the prompt file, and no Markdown link to it', () => {
      expect(mdx).toContain(`import prompt from './${atom}.prompt.md?raw';`);
      expect(section(mdx, 'Copy prompt')).toContain('<CopyPrompt');
      expect(mdx).not.toMatch(/\.prompt\.md\)/);
    });

    it('FR-P6: every story is a live <State> in the gallery', () => {
      const exports = [...stories.matchAll(/^export const (\w+) =/gm)].map((m) => m[1]!);
      expect(exports.length).toBeGreaterThan(0);
      const gallery = section(mdx, 'States gallery');
      expect(exports.filter((name) => !gallery.includes(`<State of={Stories.${name}} />`))).toEqual([]);
    });

    it('FR-P7: data contract shows model types from source and an example fixture', () => {
      const contract = section(mdx, 'Data contract');
      const names = [...(/<TypeDef names=\{\[([^\]]*)\]\}/.exec(contract)?.[1] ?? '').matchAll(/'(\w+)'/g)].map((m) => m[1]!);
      expect(names.length, '<TypeDef names={[...]} />').toBeGreaterThan(0);
      expect(names.filter((name) => !modelTypes.includes(name))).toEqual([]);
      expect(contract).toMatch(/<Fixture of=\{Stories\.\w+\}/);
    });

    it('FR-P8, FR-A5: accessibility has keyboard, screen readers and known limits, in that order', () => {
      const subs = [...section(mdx, 'Accessibility').matchAll(/^### (.+)$/gm)].map((m) => m[1]);
      expect(subs).toEqual(['Keyboard', 'Screen readers', 'Known limits']);
    });

    it('FR-P9: localisation names the Intl API each value uses, or says there is none', () => {
      expect(section(mdx, 'Localisation')).toMatch(
        /Intl\.(NumberFormat|DateTimeFormat|PluralRules|ListFormat|RelativeTimeFormat)|No `Intl` formatting:/,
      );
    });

    it('FR-P10: customization lists every token the CSS reads, with do and don\'t', () => {
      const customization = section(mdx, 'Customization');
      const tokens = [...new Set([...read(file('css')).matchAll(/var\((--tui-[\w-]+)/g)].map((m) => m[1]!))];
      expect(tokens.filter((t) => !customization.includes(t)), 'tokens read by the CSS but not documented').toEqual([]);
      expect(customization).toContain('Do:');
      expect(customization).toContain("Don't:");
    });

    it('FR-P11: limits lists at least one limit', () => {
      expect(section(mdx, 'Limits')).toMatch(/^- /m);
    });

    it('has no leftover "copy button comes in Sprint 4" text', () => {
      expect(mdx).not.toMatch(/Sprint 4|copy button (comes|arrives)/i);
    });

    // MDX reads a bare `{x}` as a JavaScript expression: BaggageAllowance threw "weight is not defined" when the
    // built docs page rendered. In prose, braces belong inside code spans.
    it('has no bare braces in prose (MDX would evaluate them)', () => {
      const prose = withoutFences(mdx)
        .split('\n')
        .filter((line) => !/^(<[A-Z]|import )/.test(line))
        .join('\n')
        .replace(/`[^`\n]*`/g, '');
      expect(prose.match(/[{}]/g) ?? []).toEqual([]);
    });
  });

  it.skipIf(!hasMessages)('documents every messages key in the prompt and the Localisation section', () => {
    const prompt = read(file('prompt.md'));
    const localisation = section(mdx, 'Localisation');
    const keys = messageKeys(atom);
    expect(keys.filter((k) => !prompt.includes(`\`${k}\``)), 'missing from the prompt').toEqual([]);
    expect(keys.filter((k) => !localisation.includes(`\`${k}\``)), 'missing from Localisation').toEqual([]);
  });
});
