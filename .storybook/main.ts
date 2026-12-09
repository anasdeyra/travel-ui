import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: [
    '@chromatic-com/storybook',
    '@storybook/addon-vitest',
    '@storybook/addon-a11y',
    '@storybook/addon-docs',
  ],
  staticDirs: [
    { from: '../assets/carriers', to: '/carriers' },
    { from: '../assets/brand', to: '/brand' },
  ],
  // Status per component (meta tag, see CONTRIBUTING step 7); shown in the sidebar and filterable there.
  tags: {
    'status:in-progress': {},
    'status:accepted': {},
    'status:rejected': {},
  },
  // Storybook 11 sorts the sidebar from main.ts (preview `parameters.options.storySort` is ignored): hierarchy order.
  storySorts: [{ order: ['Introduction', 'Foundations', 'Atoms', 'Molecules', 'Organisms', '*'] }],
  features: {
    // Experimental: indexes MDX headings (the gallery `###` names) so search finds travel states.
    experimentalSearchDocsHeadings: true,
  },
  framework: '@storybook/react-vite',
  core: { disableTelemetry: true },
});
