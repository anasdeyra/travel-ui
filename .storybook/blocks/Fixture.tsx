import { Unstyled, useOf } from '@storybook/addon-docs/blocks';
import type { ModuleExport } from 'storybook/internal/types';

import { CodeBlock } from './CodeBlock';
import { formatFixture } from './typeDef';
import './blocks.css';

/** The story's initial args (or one arg) as the example fixture: it comes from the typed fixtures through the story. */
export function Fixture({ of, arg }: { of: ModuleExport; arg?: string }) {
  const { story } = useOf(of, ['story']);
  return (
    <Unstyled>
      <div className="tui-docs-block">
        <CodeBlock code={formatFixture(story.initialArgs, arg)} language="typescript" />
      </div>
    </Unstyled>
  );
}
