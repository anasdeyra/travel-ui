import { Unstyled } from '@storybook/addon-docs/blocks';

import model from '../../packages/core/src/model.ts?raw';
import { CodeBlock } from './CodeBlock';
import { extractTypes } from './typeDef';
import './blocks.css';

/** Declarations pulled from `packages/core/src/model.ts` at build time (FR-P7). An unknown name throws. */
export function TypeDef({ names }: { names: readonly string[] }) {
  return (
    <Unstyled>
      <div className="tui-docs-block">
        <CodeBlock code={extractTypes(model, names)} language="typescript" />
      </div>
    </Unstyled>
  );
}
