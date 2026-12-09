# 6. Docs site: Storybook as the phase-1 site, shared doc blocks, status tags, and an audit on the built site

- **Status:** Accepted (2026-12-09), pending the human steps in [SPRINTS](../SPRINTS.md#sprint-4-docs-site-phase-1) (logo approval, landing copy review).

## Context

The [SRD](../SRD.md) (FR-D1 to D8, FR-P1 to P13) asks for a themed site, a component page template, sidebar status, search, `llms.txt` and a WCAG 2.2 AA site that works at 375 px. [PRD](../PRD.md) decision D4 builds the phase-1 site inside Storybook and defers a custom site to phase 2. Sprint 4 had nine real atom pages to prove the template on. Before it, the pages copied the same Install, Copy prompt and status text by hand, and the copies had drifted (three prompt-link styles, no copy buttons, no status in the sidebar, two galleries that showed a bullet list instead of live stories).

## Decision

1. **Storybook is the phase-1 docs site.** `storybook-static` is the deployable artifact: GitHub Pages serves it under `/travel-ui/`, and the landing page is `src/Introduction.mdx`, which `storySorts` puts first. No second site is built before phase 2.
2. **A hybrid page template: shared doc blocks for the boilerplate, hand-written prose for the content.** `.storybook/blocks/` holds `StatusBadge`, `Install`, `CopyCode`, `CopyPrompt`, `State`, `TypeDef`, `Fixture` and `CopyButton`. A page is not generated: Hypothesis, Problem, State of the art, gallery headings, Accessibility, Localisation, Customization, Limits and Conclusion stay hand-written, because that prose is the research and a generator would have to invent it. `src/atoms/consistency.test.ts` enforces the checkable meaning of FR-P1 to P11 on every atom page (section order, the blocks in their sections, every story shown in the gallery, `TypeDef` names that exist in `packages/core/src/model.ts`, a `**Result:**` line, no leftover boilerplate), so hand-written prose cannot skip the template. Doc blocks are site code outside the package entry point, and the declaration build excludes `src/site/**`, so they never count against the size budgets.
3. **Types and example data come from source.** `<TypeDef>` extracts the declarations from `packages/core/src/model.ts` through a `?raw` import and brace matching, and an unknown name is a visible docs error. `<Fixture>` prints a story's typed args, so the example fixture is the typed fixture. No separate types artifact is generated (FR-P7).
4. **Every copy button is our own `CopyButton`** (FR-P12): a spring-animated check (none under reduced motion, through the motion tokens) and a polite live region that announces "copied" or the failure. Storybook's silent built-in copy button is switched off in `CodeBlock`.
5. **The theme follows the OS, not the toolbar.** `.storybook/manager.ts` and `.storybook/DocsContainer.tsx` pick `tuiLight` or `tuiDark` from `prefers-color-scheme` and re-apply it on change. The toolbar `scheme` global keeps driving the demos only, because syncing the chrome to it would make `initialGlobals.scheme` (pinned to dark by `npm run test:dark`) decide the site theme. Manager themes cannot read CSS variables, so `theme.ts` copies the token hex values and `src/site/theme.test.ts` fails when a token changes and a copy does not.
6. **Sidebar status is a `status:*` tag on each atom's stories meta, kept in sync by test.** Storybook's status API is test-shaped and the manager cannot read MDX, so a third copy of the status (MDX status line, inventory row, tag) is accepted. `consistency.test.ts` fails unless the three agree. The manager reads the tag in `renderLabel` (a text badge, never colour alone) and `renderAriaLabel` ("Price, In progress"), and the three tags are declared in `main.ts` `tags` so the built-in tag filter lists them. Flipping an atom to Accepted changes all three places in one commit.
7. **Search by travel state uses the docs-headings flag.** Search is Fuse over story and docs names, and the gallery `###` headings ("Sold out", "Overnight connection") carry most travel states. `features.experimentalSearchDocsHeadings` indexes them. The flag is experimental: if a Storybook upgrade breaks it, turn it off and rely on story names. `open-jaw` finds nothing until the molecules exist (Sprint 5) and is not padded with fake stories.
8. **`llms.txt`, `llms-full.txt` and `prompts/*.md` are generated from the same files** (`scripts/build-llms.mjs`, run by `npm run build-storybook`), with `SITE_URL` (default `https://anasdeyra.github.io/travel-ui/`) as the only absolute base. `src/llms.test.ts` and FR-PR4 in `consistency.test.ts` guard them.
9. **The site audit is a CI gate on the built site, under the Pages base.** `scripts/audit-site.mjs` serves `storybook-static` at `/travel-ui/`, so absolute-path bugs (`/carriers/…`) show up as 404s. In Chromium at 375 × 812, light and dark, it runs axe (WCAG 2.0 to 2.2 AA, including target size) on every `Introduction` and `Atoms/` docs page and on the manager chrome, and fails on horizontal page scroll, same-origin responses of 400 or more and console errors. It also checks the search terms. The CI `site` job builds once, runs the audit and uploads `storybook-static`; `deploy-storybook` (push to `main`, `needs: [test, site]`) deploys that audited artifact and does not rebuild.
10. **Storybook-UI exclusions policy.** The docs iframe is ours and has zero exceptions. Storybook's own manager UI can carry axe findings a theme cannot fix. Those get an entry in `MANAGER_EXCLUSIONS` with the rule id, a selector, a one-line comment and an upstream issue link (CONTRIBUTING step 6: no rule is disabled without a comment). The audit prints every excluded finding on every run so none is silent, and never accepts an entry for a docs page.

## Storybook 11 facts this relies on

- The sidebar order is set by `storySorts` in `.storybook/main.ts`. `parameters.options.storySort` in `preview.tsx` is ignored, so `order: ['Introduction', 'Foundations', 'Atoms', 'Molecules', 'Organisms', '*']` lives in `main.ts`.
- Tags are declared in `main.ts` `tags` (`'status:in-progress': {}`). `tags: ['!dev', '!autodocs']` on a story file hides test sentinels and hidden demos (scheme sentinel, `CopyButton`, the landing composition) from the sidebar and the docs while they still run as tests and Chromatic snapshots.
- `staticDirs` entries take `{ from, to }`, which maps `assets/brand` to `/brand` and `assets/carriers` to `/carriers`. The brand image path in the theme is relative (`brand/logo.svg`), so it works under `/travel-ui/`.
- `sidebar.renderLabel` and `renderAriaLabel` in `addons.setConfig` receive the entry with its `tags`, and component entries inherit the meta tag. A manager theme change applies live through `api.setOptions({ theme })`.
- MDX parses `{` as an expression, so a literal brace in prose, a heading or a table cell breaks the page. Put it in backticks or a code block, or escape it as `\{`.
- Docs blocks import from `.storybook/blocks` by a relative path. ADR 0004 rule 1 only governs `@travel-ui/core` imports.

## Alternatives

- **Generated pages** from props metadata: cannot produce the research prose and would hide a missing section instead of failing on it.
- **Fully hand-written pages** (before Sprint 4): the boilerplate drifted in nine pages within one sprint.
- **A separate static landing page and site** now: throwaway work before phase 2 (D4).
- **Theme follows the toolbar `scheme` global**: couples the site theme to the demo pin used by `test:dark`.
- **Status derived from MDX by a custom indexer**: more code than the duplication costs, and the test already guards it.
- **Audit the dev server or run the audit unscoped by base path**: misses the `/travel-ui/` 404s that only appear on Pages.
- **Rebuild in `deploy-storybook`**: ships something other than what the audit checked.

## Consequences

- The status lives in three places per atom, and a flip commit touches all three. The test makes a mismatch a CI failure, not drift.
- A change to the docs blocks or the build can only land if the audit passes at 375 px in both schemes. The manager exclusion list is short and visible, and it can grow when Storybook ships a rule it cannot satisfy, always with a link.
- The docs-headings flag is experimental, and so are parts of the manager API. A Storybook upgrade can break either, and the audit's search check is the alarm.
- The placeholder logo (`assets/brand/`) and the landing copy are agent drafts. A human replaces or edits them without code changes.
- The phase-2 custom site can reuse the stories, fixtures, prompts and page prose. The doc blocks and the Storybook theme are Storybook-specific and are replaced then.
