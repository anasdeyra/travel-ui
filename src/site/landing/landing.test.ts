import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

// FR-D2: the landing page links to every component. Components are discovered the way the component checkpoint does it
// (src/<level>/<Name>/<Name>.tsx), so a new molecule or organism fails here until Introduction.mdx links it.
const src = fileURLToPath(new URL('../../', import.meta.url));
const page = readFileSync(path.join(src, 'Introduction.mdx'), 'utf8');

const components = ['atoms', 'molecules', 'organisms'].flatMap((level) => {
  const dir = path.join(src, level);
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(path.join(dir, d.name, `${d.name}.tsx`)))
    .map((d) => ({ level, name: d.name }));
});

describe('Introduction.mdx', () => {
  it('finds the nine atoms', () => {
    expect(components.filter((c) => c.level === 'atoms')).toHaveLength(9);
  });

  it.each(components)('links $name', ({ level, name }) => {
    expect(page).toContain(`](?path=/docs/${level}-${name.toLowerCase()}--docs)`);
  });
});
