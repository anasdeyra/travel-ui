import { Unstyled } from '@storybook/addon-docs/blocks';

import { CodeBlock, Toolbar } from './CodeBlock';
import './blocks.css';

/** The component's prompt file: a copy button and the full text in a collapsed disclosure. */
export function CopyPrompt({ prompt, name }: { prompt: string; name: string }) {
  return (
    <Unstyled>
      <div className="tui-docs-block tui-docs-prompt" role="group" aria-label={`${name} prompt`}>
        <Toolbar text={prompt} label="Copy prompt" copiedMessage="Prompt copied" />
        <details>
          <summary>Show prompt</summary>
          <CodeBlock code={prompt} language="md" />
        </details>
      </div>
    </Unstyled>
  );
}
