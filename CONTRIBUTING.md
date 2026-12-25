# Contributing

Each component is built as a small experiment. Follow the steps in order. Write steps 1 to 3 before any code.

1. **Problem.** In one or two lines, say which repeated work or travel case it removes. Check the [travel cases](docs/dev/travel-cases.md).
2. **Research.** Find the state of the art in UI and UX for this component before designing it. Study how mature design systems and real travel products (airlines, booking sites, agent tools) solve it, and any published UX research. Note what they agree on, where they differ, and what each choice costs the user. Keep the sources and findings: they feed the decisions in step 7.
3. **Hypothesis.** Write a claim at the top of the component's doc that a test can prove or disprove. Include one claim about usability, such as the number of actions for the common case. If it only passes with a provider-specific branch, reject it and note why in step 7. Then mock up each open UI choice as screenshots of 2 or 3 options, and get a pick before writing code.
4. **Code and stories.** Put the component in `src/<Group>/<Name>/` ([repo layout](docs/dev/repo.md)). Follow the [UX rules](docs/dev/ux.md). Reuse or extend what exists. Base props on the real provider data, not on a mockup. Prove each case in Storybook: [story rules](docs/dev/stories.md), [how the lab works](docs/dev/storybook-lab.md). Folds follow [disclosure](docs/dev/patterns/disclosure.md). Layout must survive any app font: [typography](docs/dev/typography.md). Note each design decision as you take it.
5. **Fixtures.** Typed, fake test data: [fixture rules](docs/dev/fixtures.md).
6. **Checks.** Run `npm run checkpoint` and keep every [check](docs/dev/checks.md) green. Then do the screenshot review at the end of the [UX rules](docs/dev/ux.md).
7. **Doc and conclusion.** Write the component's Storybook page ([component docs](docs/dev/component-docs.md)), including the research and the decisions it led to. Mark the hypothesis **Accepted** or **Rejected** and list known limits. A big decision gets a short ADR in `docs/adr/`.

Feedback goes back to step 1 as a new problem, not as a quick patch.

## Done when

- [ ] Problem and hypothesis are written in the component's doc.
- [ ] Research findings and the decisions they led to are in the doc.
- [ ] Stories cover every relevant travel case, in both agent and traveler views.
- [ ] Fixtures are typed and hold no personal data.
- [ ] `npm run checkpoint` passes, and the Chromatic changes are approved.
- [ ] Every state was screenshotted and checked against the [UX rules](docs/dev/ux.md).
- [ ] Hypothesis is marked Accepted or Rejected, with limits.
