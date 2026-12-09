import { create } from 'storybook/theming/create';

// Storybook themes cannot read CSS variables, so these values are copies of the --tui-* tokens in
// src/styles/tokens.css. src/site/theme.test.ts fails when a token changes and a copy does not.
const font = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const brand = { brandTitle: 'travel-ui', brandUrl: './', brandTarget: '_self' } as const;
// radius sm and md tokens, in px
const radius = { appBorderRadius: 8, inputBorderRadius: 6 } as const;

export const tuiLight = create({
  base: 'light',
  ...brand,
  ...radius,
  brandImage: 'brand/logo.svg',
  fontBase: font,
  colorPrimary: '#6d28d9',
  colorSecondary: '#6d28d9',
  appBg: '#ffffff',
  appContentBg: '#ffffff',
  appPreviewBg: '#ffffff',
  appBorderColor: '#d9dce1',
  textColor: '#111318',
  textInverseColor: '#ffffff',
  textMutedColor: '#5b616e',
  barTextColor: '#5b616e',
  barHoverColor: '#6d28d9',
  barSelectedColor: '#6d28d9',
  barBg: '#ffffff',
  inputBg: '#ffffff',
  inputBorder: '#d9dce1',
  inputTextColor: '#111318',
});

export const tuiDark = create({
  base: 'dark',
  ...brand,
  ...radius,
  brandImage: 'brand/logo-dark.svg',
  fontBase: font,
  colorPrimary: '#a78bfa',
  colorSecondary: '#a78bfa',
  appBg: '#111318',
  appContentBg: '#111318',
  appPreviewBg: '#111318',
  appBorderColor: '#2e323a',
  textColor: '#f3f4f6',
  textInverseColor: '#111318',
  textMutedColor: '#a3a9b5',
  barTextColor: '#a3a9b5',
  barHoverColor: '#a78bfa',
  barSelectedColor: '#a78bfa',
  barBg: '#1b1e25',
  inputBg: '#1b1e25',
  inputBorder: '#2e323a',
  inputTextColor: '#f3f4f6',
});

export const prefersDark = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
