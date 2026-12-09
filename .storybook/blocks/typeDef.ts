// Pure helpers for the doc blocks. No React, so unit tests run them in Node.

/**
 * Extract exported `interface` and `type` declarations (with their leading JSDoc) from a TypeScript source.
 * Throws when a name is not exported by the source, so a renamed model type breaks the docs build visibly.
 *
 * shortcut: two blind spots, fine for the types-only model file; switch to the TypeScript compiler API if either
 * ever matters. (1) Brace, bracket and `;` matching ignores string and comment contents, so a brace in a string
 * literal or a `;` in a comment miscounts. (2) A type alias ends at the first `;` outside brackets: one without a
 * trailing `;` runs on into the next declaration. Both are pinned in typeDef.test.ts.
 */
export function extractTypes(source: string, names: readonly string[]): string {
  return names.map((name) => extractOne(source, name)).join('\n\n');
}

function extractOne(source: string, name: string): string {
  const start = new RegExp(`^export (?:interface|type) ${name}\\b`, 'm').exec(source);
  if (!start) throw new Error(`TypeDef: "${name}" is not exported by packages/core/src/model.ts`);
  const isInterface = start[0].startsWith('export interface');

  let depth = 0;
  let end = -1;
  for (let i = start.index + start[0].length; i < source.length && end < 0; i++) {
    const c = source[i];
    if ('{[('.includes(c!)) depth++;
    else if ('}])'.includes(c!)) {
      depth--;
      if (isInterface && depth === 0) end = i + 1;
    } else if (c === ';' && depth === 0 && !isInterface) end = i + 1;
  }
  if (end < 0) throw new Error(`TypeDef: could not find the end of "${name}"`);

  // Leading JSDoc: the comment block that ends on the line above the declaration.
  const before = source.slice(0, start.index);
  const doc = before.endsWith('*/\n') ? before.slice(before.lastIndexOf('/**')) : '';
  return (doc + source.slice(start.index, end)).trim();
}

/**
 * Render story args as an example fixture. With `arg`, only that value. Keys keep source order. Top-level
 * `undefined` stays visible as a comment (the "no price yet" state); `locale` and `messages` are dropped.
 */
export function formatFixture(args: Record<string, unknown>, arg?: string): string {
  if (arg !== undefined) {
    if (!(arg in args)) throw new Error(`Fixture: the story has no arg "${arg}"`);
    return JSON.stringify(args[arg], null, 2) ?? 'undefined';
  }
  const lines = Object.entries(args)
    .filter(([key]) => key !== 'locale' && key !== 'messages')
    .map(([key, value]) =>
      value === undefined
        ? `  // ${key}: undefined`
        : `  ${JSON.stringify(key)}: ${JSON.stringify(value, null, 2).replace(/\n/g, '\n  ')},`,
    );
  return lines.length ? `{\n${lines.join('\n')}\n}` : '{}';
}
