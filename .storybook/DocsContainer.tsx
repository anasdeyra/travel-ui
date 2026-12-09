import { useEffect, useState, type ComponentProps } from 'react';
import { DocsContainer as BaseDocsContainer } from '@storybook/addon-docs/blocks';

import './blocks/blocks.css';
import { prefersDark, tuiDark, tuiLight } from './theme';

// Docs chrome follows the OS scheme. The toolbar `scheme` global drives only the live demos (ADR 0006).
export const DocsContainer = (props: ComponentProps<typeof BaseDocsContainer>) => {
  const [dark, setDark] = useState(prefersDark);
  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setDark(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return <BaseDocsContainer {...props} theme={dark ? tuiDark : tuiLight} />;
};
