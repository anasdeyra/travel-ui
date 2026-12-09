import { createElement } from 'react';
import { addons } from 'storybook/manager-api';

import { prefersDark, tuiDark, tuiLight } from './theme';

// Tag written by each component's stories meta (CONTRIBUTING step 7); text, never colour alone. Level-agnostic.
const STATUS: Record<string, string> = {
  'status:in-progress': 'In progress',
  'status:accepted': 'Accepted',
  'status:rejected': 'Rejected',
};
const statusOf = (tags: readonly string[] | undefined) => {
  const tag = tags?.find((t) => t in STATUS);
  return tag ? STATUS[tag] : undefined;
};

addons.setConfig({
  theme: prefersDark() ? tuiDark : tuiLight,
  // The canvas toolbar scrolls sideways at 375 px. Hide the tools the docs site never needs; the audit pins the fit.
  // Ids from Storybook 11: the background tool also carries the grid toggle.
  toolbar: {
    'storybook/background': { hidden: true },
    'storybook/measure-addon/tool': { hidden: true },
    'storybook/outline': { hidden: true },
    'storybook/viewport/tool': { hidden: true },
    'storybook/a11y/panel': { hidden: true }, // the vision filter tool shares the panel id; the panel is not filtered by this list
    zoom: { hidden: true },
    remount: { hidden: true },
  },
  sidebar: {
    renderLabel: (item) => {
      const status = statusOf(item.tags);
      if (!status || (item.type !== 'component' && item.type !== 'docs')) return item.name;
      return createElement(
        'span',
        { style: { display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } },
        item.name,
        createElement(
          'span',
          {
            'aria-hidden': true,
            style: {
              fontSize: 11,
              lineHeight: '16px',
              padding: '0 6px',
              borderRadius: 9999,
              border: '1px solid currentColor',
              fontWeight: 500,
            },
          },
          status,
        ),
      );
    },
    renderAriaLabel: (item) => {
      const status = statusOf(item.tags);
      return status ? `${item.name}, ${status}` : item.name;
    },
  },
});

// Live switch when the OS scheme changes: Storybook applies a theme through the manager API.
addons.register('travel-ui/os-scheme', (api) => {
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    api.setOptions({ theme: e.matches ? tuiDark : tuiLight });
  });
});
