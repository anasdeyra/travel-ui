# Docs

Small files, one topic each.

## Product: what and why

- [problem.md](product/problem.md): what goes wrong in travel UIs today.
- [goals.md](product/goals.md): goals and non-goals.
- [users.md](product/users.md): who it is for, and how we measure success.
- [roadmap.md](product/roadmap.md): scope, build order, sprints.
- [risks.md](product/risks.md): risks and open questions.
- [stack.md](product/stack.md): tech choices, one line each.

## Requirements: what it must do

**Must** is required. **Should** is expected unless a reason is written down. **May** is optional. IDs (`FR-` features, `NFR-` qualities) are cited by stories, tests and PRs.

- [catalogue.md](requirements/catalogue.md): the 14 components (FR-C).
- [design.md](requirements/design.md): tokens and motion (NFR-V, FR-M, NFR-M).
- [audience.md](requirements/audience.md): agent and traveler views (FR-U).
- [accessibility.md](requirements/accessibility.md): WCAG 2.2 AA (NFR-A, FR-A).
- [locale.md](requirements/locale.md): languages, RTL, time (FR-L).
- [quality.md](requirements/quality.md): size, SSR, browsers, privacy (NFR-1 to 4).

## Dev: how to build

Start at [CONTRIBUTING.md](../CONTRIBUTING.md): it is the one ordered path. Each file below is one step's reference.

- [travel-cases.md](dev/travel-cases.md): cases every component must handle (step 1).
- [repo.md](dev/repo.md): folders and import rules (step 4).
- [stories.md](dev/stories.md): story rules (step 4).
- [ux.md](dev/ux.md): controls, hierarchy, depth, states and the screenshot review (steps 4 and 6).
- [storybook-lab.md](dev/storybook-lab.md): frame, toolbar, locale and audience opt-in (step 4).
- [patterns/disclosure.md](dev/patterns/disclosure.md): folds and their motion (step 4, when a component folds).
- [typography.md](dev/typography.md): fonts, line height, languages, directions (step 4).
- [fixtures.md](dev/fixtures.md): test data rules (step 5).
- [checks.md](dev/checks.md): commands and what must pass (step 6).
- [component-docs.md](dev/component-docs.md): sections of a component's Storybook page (step 7).

Each rule in dev docs says **Checked by** (a command or CI step) or **Convention** (review only).

## CLI (spec only, not built)

- [commands.md](cli/commands.md): `add`, `diff`, `update`.
- [install.md](cli/install.md): where files go, config, updates.
- [component-readme.md](cli/component-readme.md): the README each component gets once the CLI works.

## Decisions

[adr/](adr/): one file per hard-to-reverse decision.
