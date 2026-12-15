import { Unstyled } from '@storybook/addon-docs/blocks';

import { CodeBlock, Toolbar } from './CodeBlock';
import './blocks.css';

const CLI_DOC = 'https://github.com/anasdeyra/travel-ui/blob/main/docs/cli/commands.md';

/** The registry command with a copy button, plus the pre-CLI notice (the CLI is not published yet). */
export function Install({ name }: { name: string }) {
  const command = `npx @travel-ui/cli add ${name}`;
  return (
    <Unstyled>
      <div className="tui-docs-block">
        <CodeBlock code={command} language="bash" />
        <Toolbar text={command} label="Copy install command" copiedMessage="Install command copied" />
        <p className="tui-docs-notice">
          Not published yet: the CLI and <code>@travel-ui/core</code> are not published yet, and both names are working
          names. Until then, clone the repository. See <a href={CLI_DOC}>docs/cli/commands.md</a>.
        </p>
      </div>
    </Unstyled>
  );
}
