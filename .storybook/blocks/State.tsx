import { Canvas, Unstyled, useOf } from '@storybook/addon-docs/blocks';
import type { ModuleExport } from 'storybook/internal/types';

import { Toolbar, useStorySource } from './CodeBlock';
import './blocks.css';

/** A live story with its own copy-code button (FR-P6). Storybook's source toolbar is off: ours is the one copy action. */
export function State({ of }: { of: ModuleExport }) {
  const { story } = useOf(of, ['story']);
  const { code } = useStorySource(of);
  return (
    <>
      <Canvas of={of} sourceState="none" />
      {code !== undefined && (
        <Unstyled>
          <Toolbar text={code} label={`Copy code: ${story.name}`} copiedMessage="Code copied" />
        </Unstyled>
      )}
    </>
  );
}
