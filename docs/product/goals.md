# Goals

1. **Correct by default.** Apps never format money, dates or durations themselves.
2. **Easy to adopt.** Install a component into an existing app in minutes. Works with or without Tailwind, Next.js or Vite, React 18 or 19.
3. **Light.** Runtime dependencies are React and, for interactive controls, React Aria, about 100 kB, paid once per app ([ADR 0013](../adr/0013-react-aria-for-interactive-controls.md)). Shared helpers are tree-shakeable.
4. **You own the code.** Installing a component copies its full source into your repo. Change, extend or replace it freely.
5. **Works with any provider.** Components read one [Normalized data model](../../CONTEXT.md). No branches for Amadeus, Sabre, Duffel or a bed bank.
6. **Proven in Storybook.** Every component ships with tested stories and a design approved from screenshots ([CONTRIBUTING](../../CONTRIBUTING.md)).
7. **Two audiences.** Each component has an agent view and a traveler view: same data, different wording ([ADR 0012](../adr/0012-audience-agent-and-traveler-views.md)).

## Not in v1

- Calling travel APIs or shipping provider adapters. Apps map their own data.
- Generic UI (button, modal, select). Apps keep theirs; ours take `className` and render semantic HTML.
- Booking state, server-synced carts, payments.
- A theming engine. Theming is CSS custom properties only.
- React Native, Vue, web components.
- Auto-syncing upstream changes into your copy. You choose when to update.
