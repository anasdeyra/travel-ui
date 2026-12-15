# CI gate

Work is not done until all of these pass:

- `play` interaction tests.
- Zero accessibility violations, light and dark (`npm run test:dark`). Any disabled rule has a comment saying why.
- Chromatic visual diffs reviewed and approved.
- Size budgets (`npm run size`).
- `npm run checkpoint`: token contrast in both schemes, and built CSS keeps native `light-dark()`.
- Import rules ([setup](setup.md#import-rules)).

When several failures share a cause, fix the shared code, not each caller.
