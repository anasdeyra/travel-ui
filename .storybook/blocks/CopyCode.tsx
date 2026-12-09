import { Unstyled } from '@storybook/addon-docs/blocks';
import type { ModuleExport } from 'storybook/internal/types';

import { CodeBlock, Toolbar, useStorySource } from './CodeBlock';
import './blocks.css';

/** Usage source of a story, updated from the controls when that story is also rendered on the page. */
export function CopyCode({ of }: { of: ModuleExport }) {
  const { code, error, format } = useStorySource(of);
  if (error || code === undefined) return <p className="tui-docs-error">{error ?? 'The source is not available.'}</p>;
  return (
    <Unstyled>
      <div className="tui-docs-block">
        <CodeBlock code={code} language={'jsx'} format={format ?? false} />
        <Toolbar text={code} label="Copy code" copiedMessage="Code copied" />
      </div>
    </Unstyled>
  );
}
