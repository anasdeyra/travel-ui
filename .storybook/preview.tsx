import { definePreview } from '@storybook/react-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import '../src/styles/tokens.css';
import { DocsContainer } from './DocsContainer';
import { findSpokenNameProblems } from './spokenNames';

type Messages = Partial<Record<string, Record<string, unknown>>>;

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
    locale: {
      description: 'Locale passed to components that accept `locale`',
      toolbar: {
        title: 'Locale',
        icon: 'globe',
        items: ['en', 'fr', 'de', 'ar', 'ja'],
        dynamicTitle: true,
      },
    },
    dir: {
      description: 'Text direction',
      toolbar: { title: 'Direction', icon: 'transfer', items: ['ltr', 'rtl'], dynamicTitle: true },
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
    locale: 'en',
    dir: 'ltr',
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
      const { locale, dir, scheme, motion } = context.globals as Record<string, string>;
      // Components with text take `locale` and `messages` props (no provider). Storybook 11 removed
      // argTypes from the decorator context, so a story opts in by declaring `args: { locale: 'en' }`.
      const messages = (context.parameters['messages'] as Messages | undefined)?.[locale ?? ''];
      const args =
        'locale' in context.args
          ? {
              ...context.args,
              locale,
              ...(messages ? { messages: { ...messages, ...(context.args['messages'] as object | undefined) } } : {}),
            }
          : undefined;
      return (
        <div
          data-tui-root
          lang={locale}
          dir={dir}
          data-tui-motion={motion === 'reduce' ? 'reduce' : undefined}
          style={{
            colorScheme: scheme,
            background: 'var(--tui-color-surface)',
            color: 'var(--tui-color-text)',
            fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
            padding: 'var(--tui-space-4)',
            minHeight: '100vh',
            boxSizing: 'border-box',
          }}
        >
          {args ? <Story args={args} /> : <Story />}
        </div>
      );
    },
  ],
});
