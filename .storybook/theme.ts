import { create } from 'storybook/theming/create';

// Storybook themes cannot read CSS variables, so these values are copies of the --tui-* tokens in
// src/styles/tokens.css. src/site/theme.test.ts fails when a token changes and a copy does not.
const font = '-apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, system-ui, "Segoe UI", Roboto, sans-serif';
const brand = { brandTitle: 'travel-ui', brandUrl: './', brandTarget: '_self' } as const;
// radius sm and md tokens, in px
const radius = { appBorderRadius: 12, inputBorderRadius: 8 } as const;

export const tuiLight = create({
  base: 'light',
  ...brand,
  ...radius,
  brandImage: 'brand/logo.svg',
  fontBase: font,
  colorPrimary: '#0066cc',
  colorSecondary: '#0066cc',
  appBg: '#f5f5f7',
  appContentBg: '#f5f5f7',
  appPreviewBg: '#f5f5f7',
  appBorderColor: '#d2d2d7',
  textColor: '#1d1d1f',
  textInverseColor: '#ffffff',
  textMutedColor: '#636366',
  barTextColor: '#636366',
  barHoverColor: '#0066cc',
  barSelectedColor: '#0066cc',
  barBg: '#ffffff',
  inputBg: '#ffffff',
  inputBorder: '#d2d2d7',
  inputTextColor: '#1d1d1f',
});

export const tuiDark = create({
  base: 'dark',
  ...brand,
  ...radius,
  brandImage: 'brand/logo-dark.svg',
  fontBase: font,
  colorPrimary: '#0a84ff',
  colorSecondary: '#0a84ff',
  appBg: '#000000',
  appContentBg: '#000000',
  appPreviewBg: '#000000',
  appBorderColor: '#38383a',
  textColor: '#f5f5f7',
  textInverseColor: '#000000',
  textMutedColor: '#a1a1a6',
  barTextColor: '#a1a1a6',
  barHoverColor: '#0a84ff',
  barSelectedColor: '#0a84ff',
  barBg: '#1c1c1e',
  inputBg: '#1c1c1e',
  inputBorder: '#38383a',
  inputTextColor: '#f5f5f7',
});

export const prefersDark = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
