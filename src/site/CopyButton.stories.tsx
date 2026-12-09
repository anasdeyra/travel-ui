import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import preview from '../../.storybook/preview';
import { CopyButton } from '../../.storybook/blocks';

// Site code, not a library component: hidden from the sidebar and autodocs, still run by the test gate.
const meta = preview.meta({
  title: 'Site/CopyButton',
  component: CopyButton,
  tags: ['!dev', '!autodocs'],
  args: { text: '<Price value={money} />', label: 'Copy code', copiedMessage: 'Code copied' },
});

const FAILED = 'Copy failed. Select the text and copy it manually.';

/** Replaces `navigator.clipboard` for one story and restores it afterwards. */
const mockClipboard = (clipboard: { writeText: (text: string) => Promise<void> } | undefined) => {
  const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });
  return () => {
    if (original) Object.defineProperty(navigator, 'clipboard', original);
    else Reflect.deleteProperty(navigator, 'clipboard');
  };
};

const checkOf = (canvasElement: HTMLElement) => canvasElement.querySelector<SVGElement>('.tui-docs-copy__check')!;
const firstDuration = (el: Element) => getComputedStyle(el).transitionDuration.split(',')[0]!.trim();

const writeText = fn(async () => {});

export const Copies = meta.story({
  beforeEach: () => {
    writeText.mockClear();
    return mockClipboard({ writeText });
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Copy code' });
    const status = canvas.getByRole('status');
    await expect(status).toBeEmptyDOMElement();
    await expect(getComputedStyle(checkOf(canvasElement)).opacity).toBe('0');

    await userEvent.click(button);
    await waitFor(() => expect(status).toHaveTextContent('Code copied'));
    await expect(writeText).toHaveBeenCalledWith(args.text);
    await waitFor(() => expect(getComputedStyle(checkOf(canvasElement)).opacity).toBe('1'));
    // The accessible name never changes: only the live region speaks.
    await expect(canvas.getByRole('button', { name: 'Copy code' })).toBe(button);
    // Spring scale-in under normal motion: the transform transition is the 350 ms spatial token.
    await expect(firstDuration(checkOf(canvasElement))).toBe('0.35s');
  },
});

export const AnnouncesEveryClick = meta.story({
  beforeEach: () => {
    writeText.mockClear();
    return mockClipboard({ writeText });
  },
  play: async ({ canvasElement }) => {
    const status = within(canvasElement).getByRole('status');
    const seen: string[] = [];
    const observer = new MutationObserver(() => seen.push(status.textContent ?? ''));
    observer.observe(status, { childList: true, characterData: true, subtree: true });

    const button = within(canvasElement).getByRole('button', { name: 'Copy code' });
    await userEvent.click(button);
    await waitFor(() => expect(status).toHaveTextContent('Code copied'));
    seen.length = 0;
    await userEvent.click(button);
    await waitFor(() => expect(seen).toContain('Code copied'));
    // Cleared first, then set again: a repeated message is announced again.
    await expect(seen[0]).toBe('');
    observer.disconnect();
  },
});

export const RevertsAfterTwoSeconds = meta.story({
  beforeEach: () => mockClipboard({ writeText: async () => {} }),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Copy code' }));
    await waitFor(() => expect(getComputedStyle(checkOf(canvasElement)).opacity).toBe('1'));
    await waitFor(() => expect(getComputedStyle(checkOf(canvasElement)).opacity).toBe('0'), { timeout: 3500 });
  },
});

export const ClipboardRejects = meta.story({
  beforeEach: () => mockClipboard({ writeText: () => Promise.reject(new DOMException('denied', 'NotAllowedError')) }),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Copy code' }));
    await waitFor(() => expect(within(canvasElement).getByRole('status')).toHaveTextContent(FAILED));
    await expect(getComputedStyle(checkOf(canvasElement)).opacity).toBe('0');
  },
});

// CopyPrompt keeps its text in a collapsed <details>: after a failed copy it must open, or "select the text" is a lie.
export const FailureOpensCollapsedText = meta.story({
  beforeEach: () => mockClipboard(undefined),
  render: (args) => (
    <div className="tui-docs-block">
      <CopyButton {...args} />
      <details>
        <summary>Show prompt</summary>
        <pre>{args.text}</pre>
      </details>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const details = canvasElement.querySelector('details')!;
    await expect(details.open).toBe(false);
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Copy code' }));
    await waitFor(() => expect(within(canvasElement).getByRole('status')).toHaveTextContent(FAILED));
    await expect(details.open).toBe(true);
  },
});

export const NoClipboardApi = meta.story({
  beforeEach: () => mockClipboard(undefined),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Copy code' }));
    await waitFor(() => expect(within(canvasElement).getByRole('status')).toHaveTextContent(FAILED));
  },
});

export const ReducedMotion = meta.story({
  globals: { motion: 'reduce' },
  beforeEach: () => mockClipboard({ writeText: async () => {} }),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Copy code' }));
    await waitFor(() => expect(within(canvasElement).getByRole('status')).toHaveTextContent('Code copied'));
    // data-tui-motion="reduce" sets the spatial token to 0s: the check appears with no scale animation.
    await expect(firstDuration(checkOf(canvasElement))).toBe('0s');
  },
});
