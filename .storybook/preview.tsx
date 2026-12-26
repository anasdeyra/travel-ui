import { definePreview } from '@storybook/react-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import '@fontsource-variable/inter';
import '../src/styles/tokens.css';
import './fonts.css';
import { DocsContainer } from './DocsContainer';
import { findSpokenNameProblems } from './spokenNames';

/** Where the component lives in a real page. `width` is the container width; `card` draws the surface it sits on. */
type Frame = { width?: string; card?: boolean; flush?: boolean };

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: { container: DocsContainer },
    // Any axe violation fails the test run (CONTRIBUTING.md step 6).
    a11y: { test: 'error' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  globalTypes: {
    audience: {
      description: 'Audience passed to components that accept `audience` (ADR 0012)',
      toolbar: { title: 'Audience', icon: 'user', items: ['traveler', 'agent'], dynamicTitle: true },
    },
    scheme: {
      description: 'Color scheme',
      toolbar: { title: 'Scheme', icon: 'mirror', items: ['light', 'dark'], dynamicTitle: true },
    },
    motion: {
      description: 'Motion preference (data-tui-motion)',
      toolbar: {
        title: 'Motion',
        icon: 'lightning',
        // Short titles: dynamicTitle shows them in the toolbar, and 'no-preference' alone is 118 px wide at 375 px.
        items: [
          { value: 'no-preference', title: 'Motion' },
          { value: 'reduce', title: 'Reduced' },
        ],
        dynamicTitle: true,
      },
    },
  },
  // `npm run test:dark` sets VITE_TUI_SCHEME=dark so axe runs over every story in the dark scheme. Stories that pin
  // `globals.scheme` keep their own.
  initialGlobals: {
    audience: 'traveler',
    scheme: import.meta.env['VITE_TUI_SCHEME'] === 'dark' ? 'dark' : 'light',
    motion: 'no-preference',
  },
  // Every story, both schemes: visible-only text needs a spoken name, and a hidden name cannot be empty.
  afterEach: ({ canvasElement }) => {
    const problems = findSpokenNameProblems(canvasElement);
    if (problems.length) throw new Error(`Accessible-name guard:\n${problems.join('\n')}`);
  },
  decorators: [
    (Story, context) => {
      const { audience, scheme, motion } = context.globals as Record<string, string>;
      // `audience` opts in with `parameters: { audience: true }`. A story that sets the arg (or a Controls edit) wins; otherwise the toolbar value applies.
      const args = context.parameters['audience'] ? { ...context.args, audience: context.args['audience'] ?? audience } : undefined;
      // A story sets `parameters.frame` to show the component in the container it has in a real page. No frame: full width.
      const frame = context.parameters['frame'] as Frame | undefined;
      const story = args ? <Story args={args} /> : <Story />;
      return (
        <div
          data-tui-root
          lang="en"
          data-tui-motion={motion === 'reduce' ? 'reduce' : undefined}
          style={{
            colorScheme: scheme,
            background: 'var(--tui-color-surface)',
            color: 'var(--tui-color-text)',
            fontFamily: 'var(--lab-font)',
            padding: 'var(--tui-space-4)',
            // Docs canvases embed the story inline: a viewport-high wrapper would stretch each one.
            minHeight: context.viewMode === 'docs' ? undefined : '100vh',
            boxSizing: 'border-box',
            // A framed story is centered on both axes (vertical only shows in the story view, where the wrapper is viewport high).
            ...(frame && { display: 'flex', alignItems: 'center', justifyContent: 'center' }),
          }}
        >
          {frame ? (
            <div
              style={{
                inlineSize: `min(100%, ${frame.width ?? '100%'})`,
                boxSizing: 'border-box',
                ...(frame.card && {
                  padding: frame.flush ? 'var(--tui-space-4) 0' : 'var(--tui-space-5)',
                  background: 'var(--tui-color-surface-raised)',
                  border: '1px solid var(--tui-color-border)',
                  borderRadius: 'var(--tui-radius-lg)',
                }),
              }}
            >
              {story}
            </div>
          ) : (
            story
          )}
        </div>
      );
    },
  ],
});
