import { Unstyled, useOf } from '@storybook/addon-docs/blocks';
import type { ModuleExports } from 'storybook/internal/types';

import './blocks.css';

const STATUS: Record<string, string> = {
  'status:in-progress': 'In progress',
  'status:accepted': 'Accepted',
  'status:rejected': 'Rejected',
};
const LEVEL: Record<string, string> = { Atoms: 'Atom', Molecules: 'Molecule', Organisms: 'Organism' };

/** Level (from the title prefix) and status (from the meta's `status:*` tag) as text: never colour alone. */
export function StatusBadge({ of }: { of: ModuleExports }) {
  const { preparedMeta } = useOf(of, ['meta']);
  const statuses = (preparedMeta.tags ?? []).filter((tag) => tag in STATUS);
  if (statuses.length !== 1) {
    throw new Error(
      `StatusBadge: "${preparedMeta.title}" needs exactly one status tag (${Object.keys(STATUS).join(', ')}), found ${statuses.length}.`,
    );
  }
  const level = LEVEL[preparedMeta.title.split('/')[0] ?? ''];
  if (!level) throw new Error(`StatusBadge: cannot derive a level from the title "${preparedMeta.title}".`);
  return (
    <Unstyled>
      <span className="tui-docs-badge">
        {level} · {STATUS[statuses[0]!]}
      </span>
    </Unstyled>
  );
}
