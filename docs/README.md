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

- [setup.md](dev/setup.md): folders, import rules, commands.
- [travel-cases.md](dev/travel-cases.md): cases every component must handle.
- [stories.md](dev/stories.md): Storybook rules.
- [disclosure.md](dev/disclosure.md): folds and their motion.
- [fixtures.md](dev/fixtures.md): test data rules.
- [ci.md](dev/ci.md): what must pass.
- [component-docs.md](dev/component-docs.md): template for a component's docs.

## CLI (spec only, not built)

- [commands.md](cli/commands.md): `add`, `diff`, `update`.
- [install.md](cli/install.md): where files go, config, updates.

## Decisions

[adr/](adr/): one file per hard-to-reverse decision.
