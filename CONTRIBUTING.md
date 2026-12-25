# Contributing

A component's design is chosen by looking at it, not by arguing for it. Follow the steps in order. Write no production code before the pick in step 4.

1. **Problem.** In one or two lines, say which repeated work or travel case it removes. Check the [travel cases](docs/dev/travel-cases.md).
2. **References.** Screenshot how at least 3 real travel products (airlines, booking sites, agent tools) solve it, on a wide screen and a phone. Look at each image and note what to take and what to avoid. If you cannot capture 3, stop and ask the maintainer for screenshots. Articles and memory do not count. Keep the images out of the repo: they belong to their owners.
3. **Fixtures.** Typed, fake test data in the real provider shape, including the longest and hardest case: [fixture rules](docs/dev/fixtures.md).
4. **Mockups and pick.** Render 2 or 3 throwaway mockups with the fixtures, tokens and shared controls. They differ in layout or flow, not only in colour or spacing. Screenshot them, check each against the [UX rules](docs/dev/ux.md), and show them beside the references. The maintainer picks one, or rejects all and you make new ones.
5. **Code and stories.** Delete the mockups and build the pick in `src/<Group>/<Name>/` ([repo layout](docs/dev/repo.md)). Follow the [UX rules](docs/dev/ux.md). Reuse or extend what exists. Base props on the real provider data, not on a mockup. A design that needs a provider-specific branch is wrong. Prove each case in Storybook: [story rules](docs/dev/stories.md), [how the lab works](docs/dev/storybook-lab.md). Folds follow [disclosure](docs/dev/patterns/disclosure.md). Layout must survive any app font: [typography](docs/dev/typography.md).
6. **Checks.** Run `npm run checkpoint` and keep every [check](docs/dev/checks.md) green. Then do the screenshot review at the end of the [UX rules](docs/dev/ux.md).
7. **Approval and page.** Show the built screens beside the picked mockup. Only the maintainer's approval moves the component from Draft to Accepted. Write its Storybook page ([component docs](docs/dev/component-docs.md)). A big decision gets a short ADR in `docs/adr/`.

A change to an existing component starts from screenshots of it as it is now. A change nobody can see skips steps 2 and 4. Feedback on layout or flow goes back to step 4. A small fix (spacing, colour, wording) is made directly, then screenshotted again.

## Done when

- [ ] At least 3 real products were screenshotted, or the maintainer supplied the screens.
- [ ] The maintainer picked a mockup before any production code.
- [ ] Stories cover every relevant travel case, in both agent and traveler views.
- [ ] Fixtures are typed and hold no personal data.
- [ ] `npm run checkpoint` passes, and the Chromatic changes are approved.
- [ ] Every state was screenshotted and checked against the [UX rules](docs/dev/ux.md).
- [ ] The maintainer approved the built screens.
