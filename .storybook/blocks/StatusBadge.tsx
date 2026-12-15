import { Unstyled, useOf } from '@storybook/addon-docs/blocks';
import type { ModuleExports } from 'storybook/internal/types';

import './blocks.css';

const STATUS: Record<string, string> = {
  'status:in-progress': 'In progress',
  'status:accepted': 'Accepted',
  'status:rejected': 'Rejected',
};

/** Status (from the meta's `status:*` tag) as text: never colour alone. */
export function StatusBadge({ of }: { of: ModuleExports }) {
  const { preparedMeta } = useOf(of, ['meta']);
  const statuses = (preparedMeta.tags ?? []).filter((tag) => tag in STATUS);
  if (statuses.length !== 1) {
    throw new Error(
      `StatusBadge: "${preparedMeta.title}" needs exactly one status tag (${Object.keys(STATUS).join(', ')}), found ${statuses.length}.`,
    );
  }
  return (
    <Unstyled>
      <span className="tui-docs-badge">
        {STATUS[statuses[0]!]}
      </span>
    </Unstyled>
  );
}
