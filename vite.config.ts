import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { Features } from 'lightningcss';

// Library build. Storybook reuses this file for its own dev server and build.
export default defineConfig({
  plugins: [
    react(),
    dts({
      include: ['src'],
      exclude: ['src/**/*.stories.tsx', 'src/**/fixtures.ts', 'src/**/*.test.ts', 'src/site/**'],
    }),
  ],
  // lightningcss lowers `:dir(rtl)` to a `:lang(ar), ...` list that is wrong for dir=rtl with lang=en: keep it native.
  css: { lightningcss: { exclude: Features.DirSelector } },
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: 'index',
      cssFileName: 'travel-ui',
    },
    rolldownOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', /^react-aria-components($|\/)/, /^@internationalized\//],
    },
  },
});
