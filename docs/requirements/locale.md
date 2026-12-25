# Locale

- **FR-L1** Anything that formats values takes a `locale` (BCP 47) and uses native `Intl` only (ADR 0002).
- **FR-L2** Anything with built-in text takes a `messages` prop with typed keys and English defaults. The library ships English only: an app brings its own translations.
- **FR-L4** Plurals use `Intl.PluralRules`, never string joins.
- **FR-L5** Logical CSS properties only (ADR 0001). Direction icons flip in RTL.
- **FR-L7** Times always show in Place-local time (ADR 0002).

FR-L3 (reference translations) and FR-L6 (language and direction stories) were dropped on 2026-12-25. Stories run in English, left to right.
