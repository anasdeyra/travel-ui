import { definePreview } from '@storybook/react-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import '../src/styles/tokens.css';

type Messages = Partial<Record<string, Record<string, unknown>>>;

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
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
        items: ['no-preference', 'reduce'],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { locale: 'en', dir: 'ltr', scheme: 'light', motion: 'no-preference' },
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
