# Locale

- **FR-L1** Anything that formats values takes a `locale` (BCP 47) and uses native `Intl` only (ADR 0002).
- **FR-L2** Anything with built-in text takes a `messages` prop with typed keys and English defaults.
- **FR-L3** Reference message sets: `en`, `fr`, `de`, `ar`, `ja` (long strings, RTL, CJK).
- **FR-L4** Plurals use `Intl.PluralRules`, never string joins.
- **FR-L5** Logical CSS properties only (ADR 0001). Direction icons flip in RTL.
- **FR-L6** English, French, German, Japanese and RTL Arabic are covered once, on the Foundations page [Fonts, languages and directions](../dev/typography.md).
- **FR-L7** Times always show in Place-local time (ADR 0002).
