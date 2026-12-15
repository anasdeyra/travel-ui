# Fixtures

- Use realistic anonymised data, or data that follows the real provider shape exactly. **Convention.**
- Type fixtures with the types the code reads. A data model change must break them at compile time. Never cast to `any`. **Checked by:** `npm run typecheck`, for the typing. The `any` rule is a **Convention.**
- **No personal data:** names, emails, phones, document numbers, ticket or booking references, payment details. Use obviously fake values (NFR-4). **Convention.**
- Each edge-case story gets the fixture that reproduces it. Never invent a shape the real source cannot send. **Convention.**
- A component's fixtures live next to it, in `fixtures.ts`.
