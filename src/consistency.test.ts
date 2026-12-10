import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';
import { describe, expect, it } from 'vitest';

// Cross-component consistency audit (the component checkpoint). Components are discovered from
// src/{atoms,molecules,organisms}/<Name>/<Name>.tsx, so a new component is covered the moment its folder lands, and a
// level with no folder yet is skipped. The registration checks (index, size budget, inventory) fail until the
// component is registered: that is intended.
const root = fileURLToPath(new URL('../', import.meta.url));
const read = (p: string) => readFileSync(path.join(root, p), 'utf8');

const LEVELS = [
  { dir: 'atoms', level: 'Atom' },
  { dir: 'molecules', level: 'Molecule' },
  { dir: 'organisms', level: 'Organism' },
] as const;
type Level = (typeof LEVELS)[number]['level'];
// NFR-1 (docs/SRD.md): one component alone, with the components it composes and core bundled. Organisms get 12 kB (ADR 0010).
const BUDGET: Record<Level, string> = { Atom: '2 kB', Molecule: '5 kB', Organism: '12 kB' };
// NFR-1, ADR 0008: a molecule that composes another molecule, read from the import graph below.
const COMPOSING_MOLECULE_BUDGET = '7.5 kB';

const components = LEVELS.flatMap(({ dir, level }) => {
  const levelDir = path.join(root, 'src', dir);
  if (!existsSync(levelDir)) return [];
  return readdirSync(levelDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(path.join(levelDir, d.name, `${d.name}.tsx`)))
    .map((d) => ({ dir, level, name: d.name }))
    .sort((a, b) => a.name.localeCompare(b.name));
});
const sourceOf = (c: { dir: string; name: string }) => path.join(root, 'src', c.dir, c.name, `${c.name}.tsx`);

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
  /^\*\*Level:\*\* (Atom|Molecule|Organism) · \*\*Status:\*\* (Accepted|Rejected|In progress \(hypothesis accepted, pending Chromatic baseline approval\)) · \*\*Purpose:\*\* \S.*$/m;

// One TypeScript program over every component, for the public props and message keys.
const parsed = ts.getParsedCommandLineOfConfigFile(path.join(root, 'tsconfig.json'), {}, {
  ...ts.sys,
  onUnRecoverableConfigFileDiagnostic: () => undefined,
});
const program = ts.createProgram(components.map(sourceOf), parsed?.options ?? {});
const checker = program.getTypeChecker();
const byName = new Map(components.map((c) => [c.name, c]));

function exportedType(name: string, typeName: string): ts.Type | undefined {
  const component = byName.get(name);
  const source = component && program.getSourceFile(sourceOf(component));
  const symbol = source && checker.getSymbolAtLocation(source);
  const exported = symbol && checker.getExportsOfModule(symbol).find((s) => s.name === typeName);
  return exported && checker.getDeclaredTypeOfSymbol(exported);
}

/**
 * Components a component composes, directly or through another component: every relative import that resolves to
 * src/<level>/<Name>/<Name>, followed transitively. The same import graph decides registry dependencies (ADR 0004).
 */
function composes(name: string, seen = new Set<string>()): Set<string> {
  const component = byName.get(name);
  if (!component) return seen;
  const from = path.dirname(sourceOf(component));
  for (const [, spec] of readFileSync(sourceOf(component), 'utf8').matchAll(/from '(\.[^']+)'/g)) {
    const target = path.resolve(from, spec!);
    const dep = path.basename(target);
    const found = byName.get(dep);
    if (found && sourceOf(found) === `${target}.tsx` && !seen.has(dep)) {
      seen.add(dep);
      composes(dep, seen);
    }
  }
  return seen;
}

/** The NFR-1 budget of one component: a molecule that composes another molecule gets the composing-molecule budget. */
function budgetOf(name: string, level: Level): string | undefined {
  const composesMolecule = [...composes(name)].some((dep) => byName.get(dep)?.level === 'Molecule');
  return level === 'Molecule' && composesMolecule ? COMPOSING_MOLECULE_BUDGET : BUDGET[level];
}

/** Props declared by the library, not inherited from @types/react, plus `className` (always documented). */
function publicProps(name: string): string[] {
  const type = exportedType(name, `${name}Props`);
  if (!type) return [];
  const names = checker
    .getPropertiesOfType(type)
    .filter((p) => (p.declarations ?? []).some((d) => !d.getSourceFile().fileName.includes('node_modules')))
    .map((p) => p.name);
  return [...new Set([...names, 'className'])].sort();
}

const messageKeys = (name: string) =>
  (exportedType(name, `${name}Messages`)?.getProperties() ?? []).map((p) => p.name).sort();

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

const statusOf = (mdx: string) => STATUS_RE.exec(mdx)?.[2];
const levelOf = (mdx: string) => STATUS_RE.exec(mdx)?.[1];
// Same rule as the sidebar and StatusBadge STATUS maps: the MDX line starts with the badge text.
const statusTag = (status: string) =>
  status === 'Accepted' || status === 'Rejected' ? `status:${status.toLowerCase()}` : 'status:in-progress';
const withoutFences = (mdx: string) => mdx.replace(/^```[\s\S]*?^```$/gm, '');
/** Names of the model types and interfaces `<TypeDef>` can show. */
const modelTypes = [...read('packages/core/src/model.ts').matchAll(/^export (?:interface|type) (\w+)/gm)].map((m) => m[1]!);
/** Whether `text` names `<name>.tsx` as a whole file name: `XSegment.tsx` does not name `Segment.tsx`. */
const namesFile = (text: string, name: string) => new RegExp(`\\b${name}\\.tsx`).test(text);
const inventoryStatus = (status: string) =>
  status === 'Accepted' || status === 'Rejected' ? status : 'In progress';

const indexSource = read('src/index.ts');
const sizeEntries = JSON.parse(read('.size-limit.json')) as { name: string; limit: string }[];
const inventory = read('docs/COMPONENTS.md');

describe('components are discovered', () => {
  it('finds the nine atoms (other levels have no floor, so they may not exist yet)', () => {
    expect(components.filter((c) => c.level === 'Atom').length).toBeGreaterThanOrEqual(9);
  });

  it('component names are unique across levels', () => {
    expect(byName.size).toBe(components.length);
  });

  it('budget rule: a molecule composing another molecule gets the larger budget, others keep theirs', () => {
    if (byName.has('LegSummary')) expect(budgetOf('LegSummary', 'Molecule')).toBe(COMPOSING_MOLECULE_BUDGET);
    if (byName.has('Segment')) expect(budgetOf('Segment', 'Molecule')).toBe(BUDGET.Molecule);
    expect(budgetOf('Price', 'Atom')).toBe(BUDGET.Atom);
  });

  it('a message key used by several components has the same English default in each', () => {
    // Defaults are the `key: 'text'` or `key: { one: ..., other: ... }` lines of a component source, read for its own message keys.
    const defaults = new Map<string, Map<string, string[]>>();
    for (const c of components) {
      const keys = new Set(messageKeys(c.name));
      for (const line of read(`src/${c.dir}/${c.name}/${c.name}.tsx`).split('\n')) {
        const m = /^\s+(\w+): ('(?:[^'\\]|\\.)*'|\{ one: .* \}),?$/.exec(line);
        if (!m || !keys.has(m[1]!)) continue;
        const byText = defaults.get(m[1]!) ?? new Map<string, string[]>();
        byText.set(m[2]!, [...(byText.get(m[2]!) ?? []), c.name]);
        defaults.set(m[1]!, byText);
      }
    }
    const conflicts = [...defaults].filter(([, byText]) => byText.size > 1).map(([key, byText]) => `${key}: ${JSON.stringify([...byText])}`);
    expect(conflicts).toEqual([]);
    for (const key of ['priceUp', 'priceDown', 'priceChanged', 'select']) expect(defaults.get(key)?.size, key).toBe(1);
  });

  it('a message key shared by several locale sets has the same text in each, in every locale', async () => {
    // ADR 0008: a shared key keeps one meaning. Every `*Locales` export of every `*.messages.ts` is compared, per locale.
    const files = components.flatMap((c) => {
      const f = path.join(root, 'src', c.dir, c.name, `${c.name}.messages.ts`);
      return existsSync(f) ? [{ name: c.name, file: f }] : [];
    });
    const seen = new Map<string, Map<string, string[]>>();
    for (const { name, file } of files) {
      const mod = (await import(file)) as Record<string, Record<string, Record<string, unknown>>>;
      for (const set of Object.values(mod)) {
        for (const [locale, messages] of Object.entries(set)) {
          for (const [key, value] of Object.entries(messages)) {
            const id = `${locale}.${key}`;
            const byText = seen.get(id) ?? new Map<string, string[]>();
            const text = JSON.stringify(value);
            byText.set(text, [...(byText.get(text) ?? []), name]);
            seen.set(id, byText);
          }
        }
      }
    }
    const conflicts = [...seen].filter(([, byText]) => byText.size > 1).map(([id, byText]) => `${id}: ${JSON.stringify([...byText])}`);
    expect(conflicts).toEqual([]);
    for (const locale of LOCALES) for (const key of ['priceUp', 'priceDown', 'priceChanged', 'select']) expect(seen.get(`${locale}.${key}`)?.size, `${locale}.${key}`).toBe(1);
  });

  it('Install check: a longer file name does not satisfy a shorter one', () => {
    expect(namesFile('Copy `Segment.tsx` and `ConnectionInfo.tsx`.', 'Segment')).toBe(true);
    expect(namesFile('Copy `XSegment.tsx`.', 'Segment')).toBe(false);
  });
});

describe.each(components)('$name', ({ dir, level, name }) => {
  const file = (ext: string) => `src/${dir}/${name}/${name}.${ext}`;
  const exists = (ext: string) => existsSync(path.join(root, file(ext)));
  const mdx = exists('mdx') ? read(file('mdx')) : '';
  const props = publicProps(name);
  const hasMessages = props.includes('messages');
  const hasLocale = props.includes('locale');

  it('has its component, styles, stories, doc and prompt', () => {
    for (const ext of ['tsx', 'css', 'stories.tsx', 'mdx', 'prompt.md']) expect(exists(ext), file(ext)).toBe(true);
  });

  it('exports its Props type, so the props, messages and prompt checks cannot silently skip', () => {
    expect(exportedType(name, `${name}Props`), `${name}Props export`).toBeDefined();
  });

  it('has the canonical MDX sections in order', () => {
    const headings = [...mdx.matchAll(/^## (.+)$/gm)].map((m) => m[1]!);
    const required = headings.filter((h) => SECTIONS.includes(h));
    expect(required).toEqual(SECTIONS);
  });

  it('has the canonical status line, with the level of its folder', () => {
    const status = statusOf(mdx);
    expect(status, 'status line does not match the canonical form').toBeDefined();
    expect(levelOf(mdx)).toBe(level);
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
    expect(indexSource).toMatch(new RegExp(`export \\{ ${name} \\} from '\\./${dir}/${name}/${name}'`));
    expect(indexSource).toMatch(new RegExp(`export type \\{[^}]*\\b${name}Props\\b[^}]*\\} from '\\./${dir}/${name}/${name}'`));
  });

  it(`has a ${budgetOf(name, level) ?? 'NFR-1'} size budget`, () => {
    const budget = budgetOf(name, level);
    expect(budget, `NFR-1 sets no budget for the ${level} level`).toBeDefined();
    const entry = sizeEntries.find((e) => e.name.startsWith(`${name} ${level.toLowerCase()} alone`));
    expect(entry?.limit).toBe(budget);
  });

  it('is in the inventory with the same status as its MDX', () => {
    const row = inventory.split('\n').find((l) => l.startsWith(`| ${name} |`));
    expect(row, `docs/COMPONENTS.md has no row for ${name}`).toBeDefined();
    const cells = row!.split('|').map((c) => c.trim());
    expect(cells[3]).toBe(inventoryStatus(statusOf(mdx) ?? ''));
  });

  it.skipIf(!hasMessages)('has reference messages for fr, de, ar and ja', async () => {
    const messagesFile = file('messages.ts');
    expect(exists('messages.ts'), messagesFile).toBe(true);
    const header = read(messagesFile).split('\n').slice(0, 2);
    if (statusOf(mdx)?.startsWith('In progress')) {
      expect(header).toEqual([
        `// Reference messages for ${name}. Drafted by an agent: native review pending (see ${name}.mdx, Limits).`,
        '// Opt-in module: not exported from src/index.ts (NFR-1). `satisfies` makes a missing key fail typecheck.',
      ]);
    }
    const mod = (await import(/* @vite-ignore */ path.join(root, messagesFile))) as Record<string, Record<string, Record<string, unknown>>>;
    const locales = mod[`${name[0]!.toLowerCase()}${name.slice(1)}Locales`];
    expect(locales, `${name[0]!.toLowerCase()}${name.slice(1)}Locales export`).toBeDefined();
    const keys = messageKeys(name);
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
    const stories = exists('stories.tsx') ? read(file('stories.tsx')) : '';
    const playgroundStory = /<Canvas of=\{Stories\.(\w+)\} sourceState="none" \/>/.exec(section(mdx, 'Playground'))?.[1];

    it('FR-P1: header with name, status badge, canonical status line and a hypothesis result', () => {
      expect(/^# (.+)$/m.exec(withoutFences(mdx))?.[1]).toBe(name);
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
      expect(section(mdx, 'Install')).toContain(`<Install name="${name}" />`);
    });

    // The CLI copies every composed component (ADR 0004), so the Install prose names each one, transitively, and
    // repeats the carrier logo notice when CarrierLogo comes along.
    it('FR-P3: install names every component it composes, and the logo notice with CarrierLogo', () => {
      const install = section(mdx, 'Install');
      const deps = composes(name);
      expect([...deps].filter((d) => !namesFile(install, d)), 'composed components missing from Install').toEqual([]);
      if (deps.has('CarrierLogo') || name === 'CarrierLogo') expect(install).toMatch(/trademarks/);
    });

    it('FR-P4: copy code for the playground story', () => {
      expect(section(mdx, 'Copy code')).toContain(`<CopyCode of={Stories.${playgroundStory}} />`);
    });

    it('FR-P5: copy prompt from the prompt file, and no Markdown link to it', () => {
      expect(mdx).toContain(`import prompt from './${name}.prompt.md?raw';`);
      expect(section(mdx, 'Copy prompt')).toContain('<CopyPrompt');
      expect(mdx).not.toMatch(/\.prompt\.md\)/);
    });

    it('FR-P6: every story is a live <State> in the gallery', () => {
      const exports = [...stories.matchAll(/^export const (\w+) =/gm)].map((m) => m[1]!);
      expect(exports.length).toBeGreaterThan(0);
      const gallery = section(mdx, 'States gallery');
      expect(exports.filter((story) => !gallery.includes(`<State of={Stories.${story}} />`))).toEqual([]);
    });

    it('FR-P7: data contract shows model types from source and an example fixture', () => {
      const contract = section(mdx, 'Data contract');
      const names = [...(/<TypeDef names=\{\[([^\]]*)\]\}/.exec(contract)?.[1] ?? '').matchAll(/'(\w+)'/g)].map((m) => m[1]!);
      expect(names.length, '<TypeDef names={[...]} />').toBeGreaterThan(0);
      expect(names.filter((type) => !modelTypes.includes(type))).toEqual([]);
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
    const keys = messageKeys(name);
    expect(keys.filter((k) => !prompt.includes(`\`${k}\``)), 'missing from the prompt').toEqual([]);
    expect(keys.filter((k) => !localisation.includes(`\`${k}\``)), 'missing from Localisation').toEqual([]);
  });
});
