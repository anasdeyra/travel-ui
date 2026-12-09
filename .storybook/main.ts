import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: [
    '@chromatic-com/storybook',
    '@storybook/addon-vitest',
    '@storybook/addon-a11y',
    '@storybook/addon-docs',
  ],
  staticDirs: [{ from: '../assets/carriers', to: '/carriers' }],
  framework: '@storybook/react-vite',
  core: { disableTelemetry: true },
});
