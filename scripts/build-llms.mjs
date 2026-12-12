// Usage: node scripts/build-llms.mjs <outDir>
// Writes llms.txt, llms-full.txt and prompts/<Name>.md into the Storybook build output (FR-D8).
// SITE_URL (default https://anasdeyra.github.io/travel-ui/) is the public base, trailing slash normalised.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LEVELS = [
  ['atoms', 'Atom', 'Atoms'],
  ['molecules', 'Molecule', 'Molecules'],
  ['organisms', 'Organism', 'Organisms'],
];
// CONTRIBUTING build order; anything unlisted follows alphabetically.
const ORDER = [
  'Price', 'DateTime', 'Duration', 'LocationCode', 'CarrierLogo',
  'Rating', 'AvailabilityBadge', 'BaggageAllowance', 'StopsIndicator',
  'Segment', 'LegSummary', 'ConnectionInfo',
  'PriceBreakdown', 'OfferCard', 'TravelerRow', 'RoomOption',
  'RatingSummary', 'Autosuggest', 'DateRangePicker', 'PassengerStepper', 'FilterChips', 'ResultsList', 'SearchForm', 'Itinerary', 'OfferComparison',
];
const META_RE = /^\*\*Level:\*\* (\w+) · \*\*Status:\*\* (.+?) · \*\*Purpose:\*\* (\S.*)$/m;

const fail = (msg) => {
  console.error(`build-llms: ${msg}`);
  process.exit(1);
};

const outDir = process.argv[2];
if (!outDir) fail('usage: node scripts/build-llms.mjs <outDir>');
if (!existsSync(outDir)) fail(`output directory "${outDir}" does not exist; run the Storybook build first`);

const siteUrl = (process.env.SITE_URL || 'https://anasdeyra.github.io/travel-ui/').replace(/\/*$/, '/');

const rank = (name) => (ORDER.includes(name) ? ORDER.indexOf(name) : ORDER.length);
const components = [];
for (const [dir, level, heading] of LEVELS) {
  const levelDir = join(root, 'src', dir);
  if (!existsSync(levelDir)) continue;
  const names = readdirSync(levelDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(join(levelDir, e.name, `${e.name}.prompt.md`)))
    .map((e) => e.name)
    .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  for (const name of names) {
    const mdxPath = join(levelDir, name, `${name}.mdx`);
    const m = existsSync(mdxPath) ? META_RE.exec(readFileSync(mdxPath, 'utf8')) : null;
    if (!m) fail(`${name}: no "**Level:** … · **Status:** … · **Purpose:** …" line in ${name}.mdx`);
    components.push({
      name, level, heading,
      status: m[2],
      purpose: m[3],
      prompt: readFileSync(join(levelDir, name, `${name}.prompt.md`), 'utf8'),
      promptUrl: `${siteUrl}prompts/${name}.md`,
      docsUrl: `${siteUrl}?path=/docs/${dir}-${name.toLowerCase()}--docs`,
    });
  }
}

const readme = readFileSync(join(root, 'README.md'), 'utf8').split('\n');
const summary = readme.find((l) => l.trim() && !l.startsWith('#')) ?? 'Travel UI components.';
const header = [
  '# travel-ui',
  '',
  `> ${summary}`,
  '',
  'travel-ui components are source you own: copy a component into your project, then adapt it. Shared code (money, time and duration formatters, the Normalized data model types) comes from `@travel-ui/core`. Package names are working names. Never format money, dates or durations by hand. Each prompt below tells an AI coding agent how to install, use and adapt one component.',
  '',
].join('\n');

const sections = LEVELS.map(([, , heading]) => {
  const list = components.filter((c) => c.heading === heading);
  return list.length
    ? `## ${heading}\n\n${list.map((c) => `- [${c.name}](${c.promptUrl}): ${c.purpose}`).join('\n')}\n`
    : '';
}).filter(Boolean);
const optional = `## Optional\n\n${components.map((c) => `- [${c.name} docs](${c.docsUrl}): ${c.level}, ${c.status}`).join('\n')}\n`;

mkdirSync(join(outDir, 'prompts'), { recursive: true });
writeFileSync(join(outDir, 'llms.txt'), [header, ...sections, optional].join('\n'));
writeFileSync(
  join(outDir, 'llms-full.txt'),
  header + components.map((c) => `\n---\n\n# ${c.name} (${c.level}, ${c.status})\n\n${c.prompt.trimEnd()}\n`).join(''),
);
for (const c of components) writeFileSync(join(outDir, 'prompts', `${c.name}.md`), c.prompt);
console.log(`build-llms: ${components.length} components -> ${outDir}`);
