import { useContext } from 'react';
import { DocsContext, SourceContext, useSourceProps } from '@storybook/addon-docs/blocks';
import { SyntaxHighlighter } from 'storybook/internal/components';
import type { ModuleExport } from 'storybook/internal/types';

import { CopyButton } from './CopyButton';

/**
 * Highlighted code with no built-in copy button: the copy action is always our own CopyButton (FR-P12). Uses the
 * highlighter directly because the docs `Source` block drops `copyable` and would show Storybook's silent copy button.
 */
export function CodeBlock({ code, language, format = false }: { code: string; language: 'bash' | 'typescript' | 'md' | 'jsx'; format?: boolean | 'dedent' }) {
  return (
    <SyntaxHighlighter language={language} format={format} copyable={false} bordered padded>
      {code}
    </SyntaxHighlighter>
  );
}

/**
 * Current usage source of a story. Re-renders when the controls change: Storybook updates the source context on every
 * args change, and `useSourceProps` reads the current args from it.
 */
export function useStorySource(of: ModuleExport) {
  const docsContext = useContext(DocsContext);
  const sourceContext = useContext(SourceContext);
  return useSourceProps({ of }, docsContext, sourceContext);
}

/** A CopyButton row under a block. */
export function Toolbar({ text, label, copiedMessage }: { text: string; label: string; copiedMessage: string }) {
  return (
    <div className="tui-docs-toolbar">
      <CopyButton text={text} label={label} copiedMessage={copiedMessage} />
    </div>
  );
}
