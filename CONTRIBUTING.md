# Contributing

Each component is built as a small experiment. Write steps 1 to 3 before any code.

1. **Problem.** In one or two lines, say which repeated work or travel case it removes. Check the [travel cases](docs/dev/travel-cases.md).
2. **Look first.** Reuse or extend what exists. See how good design systems and travel products solve the same thing. Base props on the real provider data, not on a mockup.
3. **Hypothesis.** Write a claim at the top of the component's doc that a test can prove or disprove. If it only passes with a provider-specific branch, reject it and note why in step 7.
4. **Stories.** Prove it in Storybook: [stories rules](docs/dev/stories.md).
5. **Fixtures.** Test data, typed and fake: [fixture rules](docs/dev/fixtures.md).
6. **CI gate.** Everything must pass: [CI gate](docs/dev/ci.md).
7. **Conclusion.** Mark the hypothesis **Accepted** or **Rejected** and list known limits. A big decision gets a short ADR in `docs/adr/`.

Feedback goes back to step 1 as a new problem, not as a quick patch.

## Done when

- [ ] Problem and hypothesis are written in the doc.
- [ ] Stories cover every relevant travel case, in both agent and traveler views.
- [ ] Fixtures are typed and hold no personal data.
- [ ] `play` tests, accessibility (light and dark), checkpoint and Chromatic are green.
- [ ] Hypothesis is marked Accepted or Rejected, with limits.

Setup and commands: [docs/dev/setup.md](docs/dev/setup.md). Component docs template: [docs/dev/component-docs.md](docs/dev/component-docs.md).
