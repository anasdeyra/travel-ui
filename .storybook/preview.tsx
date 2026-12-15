import { definePreview } from '@storybook/react-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import '@fontsource-variable/inter';
import '@fontsource-variable/noto-sans-arabic';
import '@fontsource-variable/noto-sans-jp';
import '@fontsource-variable/roboto';
import '@fontsource-variable/open-sans';
import '@fontsource-variable/montserrat';
import '@fontsource-variable/oswald';
import '@fontsource-variable/merriweather';
import '../src/styles/tokens.css';
import './fonts.css';
import { DocsContainer } from './DocsContainer';
import { findSpokenNameProblems } from './spokenNames';

type Messages = Partial<Record<string, Record<string, unknown>>>;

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
    locale: {
      description: 'Locale passed to components that accept `locale`',
      toolbar: {
        title: 'Locale',
        icon: 'globe',
        items: ['en', 'fr', 'de', 'ar', 'ja'],
        dynamicTitle: true,
      },
    },
    audience: {
      description: 'Audience passed to components that accept `audience` (ADR 0012)',
      toolbar: { title: 'Audience', icon: 'user', items: ['traveler', 'agent'], dynamicTitle: true },
    },
    dir: {
      description: 'Text direction',
      toolbar: { title: 'Direction', icon: 'transfer', items: ['ltr', 'rtl'], dynamicTitle: true },
    },
    scheme: {
      description: 'Color scheme',
      toolbar: { title: 'Scheme', icon: 'mirror', items: ['light', 'dark'], dynamicTitle: true },
    },
    font: {
      description: 'App typeface the component inherits: the lab font, or a very different one (widths, x-heights, serif, OS fonts)',
      toolbar: {
        title: 'Font',
        icon: 'paragraph',
        items: [
          { value: 'default', title: 'Font' },
          { value: 'roboto', title: 'Roboto' },
          { value: 'apple', title: 'Apple system' },
          { value: 'microsoft', title: 'Microsoft system' },
          { value: 'open-sans', title: 'Open Sans' },
          { value: 'montserrat', title: 'Montserrat (wide)' },
          { value: 'oswald', title: 'Oswald (narrow)' },
          { value: 'merriweather', title: 'Merriweather (serif)' },
        ],
        dynamicTitle: true,
      },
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
    audience: 'traveler',
    dir: 'ltr',
    font: 'default',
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
      const { locale, audience, dir, scheme, motion, font } = context.globals as Record<string, string>;
      // Components with text take `locale` and `messages` props (no provider). Storybook 11 removed
      // argTypes from the decorator context, so a story opts in by declaring `args: { locale: 'en' }`.
      const messages = (context.parameters['messages'] as Messages | undefined)?.[locale ?? ''];
      // `audience` opts in with `parameters: { audience: true }`. A story that sets the arg (or a Controls edit) wins; otherwise the toolbar value applies.
      const withLocale = 'locale' in context.args;
      const withAudience = Boolean(context.parameters['audience']);
      const args =
        withLocale || withAudience
          ? {
              ...context.args,
              ...(withLocale ? { locale } : {}),
              ...(withAudience ? { audience: context.args['audience'] ?? audience } : {}),
              ...(withLocale && messages
                ? { messages: { ...messages, ...(context.args['messages'] as object | undefined) } }
                : {}),
            }
          : undefined;
      // A story sets `parameters.frame` to show the component in the container it has in a real page. No frame: full width.
      const frame = context.parameters['frame'] as Frame | undefined;
      const story = args ? <Story args={args} /> : <Story />;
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
            fontFamily: font && font !== 'default' ? `var(--lab-font-${font})` : 'var(--lab-font)',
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
