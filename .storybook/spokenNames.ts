// Accessible-name guard (FR-A2). Visible text hidden from assistive tech must have a spoken equivalent, and a
// visually hidden name must not be empty. Runs after every story, in both schemes (see preview.tsx).
const HIDDEN = '.tui-visually-hidden';
// A visible name that is also the spoken name of its aria-hidden sibling. Opt-in twice: the name carries
// `data-tui-name`, and the aria-hidden part is the carrier logo's code fallback. Unrelated visible text next to any other
// aria-hidden part never counts as its spoken equivalent.
const NAMED = '.tui-carrier-logo__fallback';

/** Returns one message per problem found under `root`; empty means every visible-only text has a spoken name. */
export function findSpokenNameProblems(root: Element): string[] {
  const problems: string[] = [];
  const describe = (el: Element) => `<${el.localName} class="${el.getAttribute('class') ?? ''}">`;

  for (const el of root.querySelectorAll(HIDDEN)) {
    if (!el.textContent?.trim()) problems.push(`${describe(el)} is empty: it carries no spoken name`);
  }

  for (const el of root.querySelectorAll('[aria-hidden="true"]')) {
    if (!el.textContent?.trim()) continue; // decorative (icons, svg)
    if (el.parentElement?.closest('[aria-hidden="true"]')) continue; // covered by its aria-hidden ancestor
    if (el.id && root.querySelector(`[aria-labelledby~="${el.id}"]`)) continue; // names a control, which is read even when hidden
    if (el.matches('.tui-wrap-text, [data-react-aria-prevent-focus]')) continue; // repeats a box's own value; React Aria's hidden select
    const names = el.matches(NAMED) ? `${HIDDEN}, [data-tui-name]` : HIDDEN;
    const text = el.textContent.trim().toLowerCase();
    const spoken = Array.from(el.parentElement?.children ?? []).some(
      (s) =>
        s !== el &&
        s.getAttribute('aria-hidden') !== 'true' &&
        // A field's visible label, next to the control whose own name says it.
        ((s.matches(names) && s.textContent?.trim()) || s.getAttribute('aria-label')?.toLowerCase().includes(text)),
    );
    const labelled = el.parentElement?.closest('[aria-label], [aria-labelledby]');
    if (!spoken && !labelled) {
      problems.push(`${describe(el)} "${el.textContent.trim()}" is aria-hidden with no spoken sibling or labelled ancestor`);
    }
  }
  return problems;
}
