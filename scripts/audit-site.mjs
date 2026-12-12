// Site audit (SRD FR-D6, FR-D5): serves a built Storybook under the GitHub Pages base path and checks
// every docs page at 375 px in light and dark. Usage: node scripts/audit-site.mjs storybook-static
//
// Per page: axe WCAG 2.2 AA violations, no horizontal page scroll (WCAG 1.4.10), no same-origin
// response >= 400, no console errors. Plus a search check in the Storybook manager (FR-D5).
// The docs iframe is ours and gets zero exceptions. Storybook's own manager UI may carry findings a
// theme cannot fix: those go in MANAGER_EXCLUSIONS below, printed on every run.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize, resolve } from 'node:path';
import { chromium } from 'playwright';

const BASE = '/travel-ui/'; // the GitHub Pages sub-path; absolute-path bugs (`/carriers/...`) 404 here
const VIEWPORT = { width: 375, height: 812 };
const SCHEMES = ['light', 'dark'];
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']; // includes target-size

// Docs pages audited: every `type: 'docs'` entry in index.json (Introduction, Foundations, Atoms, and Molecules and
// Organisms as they ship), minus the explicit opt-outs below. Nothing is skipped by prefix.
// Opt-outs: { id, reason }. Printed on every run so a skipped page is never silent. None needed today.
const DOCS_OPT_OUTS = [];

// Pages that must exist, so a rename or a broken index cannot shrink the audit to nothing.
// Integration extends this list as component pages land (atoms, molecules, organisms). Ids that are missing fail the run.
const REQUIRED_DOCS_IDS = [
  'introduction--docs',
  'foundations-tokens--docs',
  'molecules-connectioninfo--docs',
  'molecules-legsummary--docs',
  'molecules-offercard--docs',
  'molecules-pricebreakdown--docs',
  'molecules-ratingsummary--docs',
  'molecules-roomoption--docs',
  'organisms-autosuggest--docs',
  'organisms-daterangepicker--docs',
  'organisms-passengerstepper--docs',
  'organisms-filterchips--docs',
  'organisms-resultslist--docs',
  'organisms-searchform--docs',
  'organisms-itinerary--docs',
  'organisms-offercomparison--docs',
  'molecules-segment--docs',
  'molecules-travelerrow--docs',
  'atoms-availabilitybadge--docs',
  'atoms-baggageallowance--docs',
  'atoms-carrierlogo--docs',
  'atoms-datetime--docs',
  'atoms-duration--docs',
  'atoms-locationcode--docs',
  'atoms-price--docs',
  'atoms-rating--docs',
  'atoms-stopsindicator--docs',
];

// Manager URLs (the Storybook chrome at mobile width). Audited with exclusions, see below.
// The story page carries the canvas toolbar, the widest strip of manager UI at mobile width (see TOOLBAR_FIT below).
const MANAGER_PAGES = ['', '?path=/docs/atoms-price--docs', '?path=/story/atoms-price--default'];

// FR-D5 search terms. Each one names the exact result it must return, so a rename or a lost story shows up here.
// `expect` matches an option's text: story or docs name, then the sidebar group, then the component (no separators).
const SEARCH_TERMS = [
  { term: 'price', expect: /^PriceAtoms$/ }, // the Atoms/Price component
  { term: 'sold out', expect: /^Sold OutAtomsAvailabilityBadge$/ }, // AvailabilityBadge story "Sold out"
  { term: 'rtl', expect: /^RTLAtomsPrice$/ }, // Price story "RTL"
  { term: 'expired', expect: /^ExpiredAtomsPrice$/ }, // Price story "Expired"
  { term: 'overnight', expect: /^Overnight ConnectionAtomsStopsIndicator$/ }, // StopsIndicator story "Overnight Connection"
  { term: 'codeshare', expect: /^CodeshareAtomsCarrierLogo$/ }, // CarrierLogo story "Codeshare"
  { term: 'open-jaw', expect: /^Open JawMoleculesLegSummary$/ }, // LegSummary story "Open Jaw" (the docs heading "Open-jaw trip" also matches)
  { term: 'self-transfer', expect: /^Self TransferMoleculesConnectionInfo$/ }, // ConnectionInfo story "Self Transfer"
  { term: 'repriced', expect: /^Repriced UpMoleculesOfferCard$/ }, // OfferCard story "Repriced Up"
  { term: 'multi-city', expect: /^Multi CityOrganismsSearchForm$/ }, // SearchForm story "Multi City",
  { term: 'autosuggest', expect: /^AutosuggestOrganisms$/ },
  { term: 'free cancellation', expect: /^Free Cancellation UntilMoleculesRoomOption$/ }, // RoomOption story
];
// Terms from FR-D5 whose target does not exist yet. Reported as pending on every run; the check fails as soon as the
// term returns results, so the day the target ships the entry must move to SEARCH_TERMS with a real expectation.
// None pending today: `open-jaw` moved when LegSummary shipped (Sprint 5).
const PENDING_SEARCH_TERMS = [];

// The manager's canvas toolbar must not scroll sideways at 375 px: .storybook/manager.ts hides the tools the site
// does not need and preview.tsx shortens the motion titles. A new global tool that pushes it past the viewport fails here.
const TOOLBAR_STORY_PAGE = '?path=/story/atoms-price--default';

// Storybook-owned manager findings a theme cannot fix. CONTRIBUTING step 6: no rule is disabled
// without a comment. Each entry: { rule, selector, reason, related }. A finding is excluded only if
// its axe rule id matches and its element matches the selector. Never add entries for the docs iframe.
const MANAGER_EXCLUSIONS = [
  {
    // The mobile top bar button shows the current story title but is labelled "Open navigation menu"
    // (WCAG 2.5.3 Label in Name). The manager renders it; a theme cannot change its label.
    rule: 'label-content-name-mismatch',
    selector: 'button[aria-label="Open navigation menu"]',
    reason: 'Storybook mobile navigation button: visible text differs from aria-label',
    // Related, not upstream: #33462 covers the same rule on a different element (tool selects). No upstream issue is
    // filed for the mobile navigation button. Filing one is a human step (docs/SPRINTS.md, Sprint 4 human steps).
    related: 'https://github.com/storybookjs/storybook/issues/33462 (same rule, different element); no upstream issue filed for the mobile nav button',
  },
];

const root = resolve(process.argv[2] ?? 'storybook-static');
if (!existsSync(join(root, 'index.json'))) {
  console.error(`No index.json in ${root}. Run \`npm run build-storybook\` first.`);
  process.exit(2);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.map': 'application/json',
};

// Mirror GitHub Pages: files under BASE only, everything else 404.
const server = createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://x');
  const send = (status, body = '') => {
    res.writeHead(status, { 'content-type': 'text/plain' });
    res.end(body);
  };
  if (pathname === BASE.slice(0, -1)) {
    res.writeHead(301, { location: BASE });
    return res.end();
  }
  if (!pathname.startsWith(BASE)) return send(404, 'Not found');
  let file = normalize(join(root, decodeURIComponent(pathname.slice(BASE.length))));
  if (!file.startsWith(root)) return send(403);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return send(404, 'Not found');
  res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const origin = `http://127.0.0.1:${server.address().port}`;
const url = (path) => `${origin}${BASE}${path}`;

const index = JSON.parse(readFileSync(join(root, 'index.json'), 'utf8'));
const docsIds = Object.values(index.entries)
  .filter((e) => e.type === 'docs' && !DOCS_OPT_OUTS.some((o) => o.id === e.id))
  .map((e) => e.id);
const missing = REQUIRED_DOCS_IDS.filter((id) => !docsIds.includes(id));

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

const rows = []; // { page, scheme, problems: string[] }
const excludedFindings = new Map(); // key -> count, printed every run

// Run in the page: axe, then split off manager findings that match an explicit exclusion.
async function runAxe(page, kind) {
  const exclusions = kind === 'manager' ? MANAGER_EXCLUSIONS : [];
  return page.evaluate(
    async ({ tags, exclusions }) => {
      const { violations } = await window.axe.run(document, { runOnly: tags });
      const kept = [];
      const excluded = [];
      for (const v of violations) {
        for (const node of v.nodes) {
          const el = typeof node.target[0] === 'string' ? document.querySelector(node.target[0]) : null;
          const ex = exclusions.find((e) => e.rule === v.id && el?.matches(e.selector));
          const item = { rule: v.id, target: node.target.join(' '), summary: node.failureSummary ?? '' };
          (ex ? excluded : kept).push(ex ? { ...item, reason: ex.reason, related: ex.related } : item);
        }
      }
      return { kept, excluded };
    },
    { tags: AXE_TAGS, exclusions },
  );
}

const browser = await chromium.launch();
try {
  for (const scheme of SCHEMES) {
    const context = await browser.newContext({ viewport: VIEWPORT, colorScheme: scheme });
    const audit = async (label, path, kind, ready) => {
      const page = await context.newPage();
      const problems = [];
      page.on('response', (r) => {
        if (r.status() >= 400 && r.url().startsWith(origin)) problems.push(`${r.status()} ${r.url().slice(origin.length)}`);
      });
      page.on('console', (m) => {
        if (m.type() === 'error' && !/status of 404/.test(m.text())) problems.push(`console: ${m.text().slice(0, 160)}`);
      });
      page.on('pageerror', (e) => problems.push(`pageerror: ${e.message.slice(0, 160)}`));
      try {
        await page.goto(url(path), { waitUntil: 'load' });
        await ready(page);
        await page.waitForLoadState('networkidle');
        await page.addScriptTag({ content: axeSource });
        const { kept, excluded } = await runAxe(page, kind);
        for (const f of kept) problems.push(`axe ${f.rule}: ${f.target} ${f.summary.replace(/\s+/g, ' ').slice(0, 240)}`);
        for (const f of excluded) {
          const key = `${f.rule} @ ${f.target} [${label}, ${scheme}] - ${f.reason} (related: ${f.related})`;
          excludedFindings.set(key, (excludedFindings.get(key) ?? 0) + 1);
        }
        const { scrollWidth, innerWidth } = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        if (scrollWidth > innerWidth) {
          // Name the widest culprits, so a failure that only shows on another machine (fonts) can be read from the log.
          const wide = await page.evaluate((w) =>
            [...document.querySelectorAll('body *')]
              .map((e) => ({ e, r: e.getBoundingClientRect() }))
              .filter(({ e, r }) => {
                if (r.right <= w + 0.5) return false;
                // Skip elements clipped or scrolled inside an overflow container that itself fits: they do not widen the page.
                for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
                  const ox = getComputedStyle(a).overflowX;
                  if (ox !== 'visible' && a.getBoundingClientRect().right <= w + 0.5) return false;
                }
                return true;
              })
              .sort((a, b) => b.r.right - a.r.right)
              .slice(0, 3)
              .map(({ e, r }) => `${e.tagName.toLowerCase()}${e.className ? '.' + String(e.className).trim().split(/\s+/).join('.') : ''} right=${Math.round(r.right)}`),
          innerWidth);
          // Text can overflow its box without any element rect growing: name boxes whose content is wider than the box.
          const spill = await page.evaluate((w) => {
            const spills = [...document.querySelectorAll('body *')].filter((e) => {
              const r = e.getBoundingClientRect();
              return getComputedStyle(e).overflowX === 'visible' && e.scrollWidth > e.clientWidth + 0.5 && r.left + e.scrollWidth > w + 0.5;
            });
            // Keep the deepest ones: an ancestor spills only because a descendant does.
            return spills
              .filter((e) => !spills.some((o) => o !== e && e.contains(o)))
              .slice(0, 4)
              .map((e) => `${e.tagName.toLowerCase()}${e.className ? '.' + String(e.className).trim().split(/\\s+/).join('.') : ''} scrollWidth=${e.scrollWidth} clientWidth=${e.clientWidth} parent=${e.parentElement?.tagName.toLowerCase()}.${String(e.parentElement?.className || '').trim().split(/\\s+/).join('.')} html=${e.outerHTML.slice(0, 120)}`);
          }, innerWidth);
          problems.push(`horizontal scroll: scrollWidth ${scrollWidth} > ${innerWidth} (widest: ${wide.join('; ') || 'none'}; spilling: ${spill.join('; ') || 'none'})`);
        }
        if (kind === 'manager' && path === TOOLBAR_STORY_PAGE) {
          const bars = await page.evaluate(() =>
            [...document.querySelectorAll('.sb-bar')].map((b) => ({ scrollWidth: b.scrollWidth, clientWidth: b.clientWidth })),
          );
          if (!bars.length) problems.push('toolbar: no .sb-bar found, the check cannot run');
          for (const b of bars) {
            if (b.scrollWidth > b.clientWidth) problems.push(`toolbar scrolls sideways: .sb-bar scrollWidth ${b.scrollWidth} > clientWidth ${b.clientWidth}`);
          }
        }
      } catch (e) {
        problems.push(`error: ${e.message.split('\n')[0]}`);
      }
      rows.push({ page: label, scheme, problems });
      await page.close();
    };

    for (const id of docsIds) {
      await audit(`docs ${id}`, `iframe.html?viewMode=docs&id=${id}`, 'docs', (p) =>
        p.waitForSelector('#storybook-docs .sbdocs-content', { timeout: 20000 }),
      );
    }
    for (const q of MANAGER_PAGES) {
      await audit(`manager ${q || '/'}`, q, 'manager', (p) => p.waitForSelector('#storybook-preview-iframe', { state: 'attached', timeout: 20000 }));
    }
    await context.close();
  }

  // Search (FR-D5): the manager sidebar is collapsed at 375 px, so search at desktop width. The index is
  // the same at any width, so this checks the data, not the layout.
  const searchContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const searchPage = await searchContext.newPage();
  await searchPage.goto(url(''), { waitUntil: 'load' });
  const field = searchPage.locator('#storybook-explorer-searchfield');
  await field.waitFor({ timeout: 20000 });
  const results = searchPage.locator('#storybook-explorer-menu [role="option"]');
  const search = async (term) => {
    await field.fill('');
    await field.fill(term);
    try {
      await results.first().waitFor({ timeout: 5000 });
    } catch {
      return [];
    }
    await searchPage.waitForTimeout(300); // results stream in as the query settles
    return results.allTextContents().then((all) => all.map((t) => t.trim()));
  };
  for (const { term, expect } of SEARCH_TERMS) {
    const problems = [];
    const found = await search(term);
    if (!found.length) problems.push(`search "${term}": no results`);
    else if (!found.some((t) => expect.test(t))) problems.push(`search "${term}": no result matches ${expect}; got ${found.slice(0, 5).join(' | ')}`);
    rows.push({ page: `search "${term}"`, scheme: '-', problems });
  }
  for (const { term, reason } of PENDING_SEARCH_TERMS) {
    const found = await search(term);
    const problems = found.length ? [`search "${term}" now has results (${found[0]}): move it to SEARCH_TERMS with an expectation`] : [];
    rows.push({ page: `search "${term}" (pending: ${reason})`, scheme: '-', problems });
  }
  await searchContext.close();
} finally {
  await browser.close();
  server.close();
}

for (const id of missing) rows.push({ page: `required ${id}`, scheme: '-', problems: ['page missing from index.json'] });

const width = Math.max(...rows.map((r) => r.page.length));
console.log(`\nSite audit: ${root} at ${origin}${BASE}, ${VIEWPORT.width}px\n`);
for (const r of rows) {
  console.log(`${r.problems.length ? 'FAIL' : 'ok  '}  ${r.page.padEnd(width)}  ${r.scheme}`);
  for (const p of r.problems) console.log(`        - ${p}`);
}
if (excludedFindings.size) {
  console.log('\nExcluded manager findings (Storybook UI, see MANAGER_EXCLUSIONS):');
  for (const [k, n] of excludedFindings) console.log(`  ${n}x ${k}`);
}
console.log(`\nDocs opt-outs (see DOCS_OPT_OUTS): ${DOCS_OPT_OUTS.length ? '' : 'none'}`);
for (const o of DOCS_OPT_OUTS) console.log(`  ${o.id}: ${o.reason}`);
console.log(`Docs pages audited: ${docsIds.length} (every type: 'docs' entry in index.json)`);
const failed = rows.filter((r) => r.problems.length).length;
console.log(`\n${rows.length - failed}/${rows.length} checks passed${failed ? `, ${failed} FAILED` : ''}`);
process.exit(failed ? 1 : 0);
