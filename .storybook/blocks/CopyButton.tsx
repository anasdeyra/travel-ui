import { useEffect, useRef, useState } from 'react';

import './blocks.css';

export interface CopyButtonProps {
  /** The text written to the clipboard. */
  text: string;
  /** Accessible name and visible label. It never changes after a copy: only the live region speaks. */
  label: string;
  /** Announced through the polite live region after a successful copy ("Code copied"). */
  copiedMessage: string;
}

const FAILED = 'Copy failed. Select the text and copy it manually.';
const REVERT_MS = 2000;

/**
 * Copies `text` and confirms twice: a spring check (motion comes from the --tui-motion-* tokens, so reduced motion
 * needs no query here) and a polite live region. Every button owns its live region: no global store.
 */
export function CopyButton({ text, label, copiedMessage }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const frame = useRef<number | undefined>(undefined);
  const button = useRef<HTMLButtonElement>(null);

  const cancel = () => {
    window.clearTimeout(timer.current);
    window.cancelAnimationFrame(frame.current ?? 0);
  };
  useEffect(() => cancel, []);

  const onClick = async () => {
    cancel();
    setMessage(''); // clear first, so a repeat click announces again
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // No clipboard API, insecure context or permission denied: announced below, never thrown.
    }
    setCopied(ok);
    // "Select the text" only works if the text is visible: open a collapsed disclosure (the prompt block) in this block.
    if (!ok) button.current?.closest('.tui-docs-block')?.querySelector('details')?.setAttribute('open', '');
    frame.current = window.requestAnimationFrame(() => setMessage(ok ? copiedMessage : FAILED));
    if (ok) timer.current = window.setTimeout(() => setCopied(false), REVERT_MS);
  };

  return (
    <span className="tui-docs-copy">
      <button ref={button} type="button" className="tui-docs-copy__button" data-copied={copied} onClick={onClick}>
        <span className="tui-docs-copy__icons" aria-hidden="true">
          <svg className="tui-docs-copy__copy" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
            <path d="M10.5 3.5v-.25A1.75 1.75 0 0 0 8.75 1.5h-5A1.75 1.75 0 0 0 2 3.25v5A1.75 1.75 0 0 0 3.75 10H4" />
          </svg>
          <svg className="tui-docs-copy__check" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 8.5l3.25 3.25L13 4.75" />
          </svg>
        </span>
        {label}
      </button>
      <span role="status" className="tui-docs-sr-only">
        {message}
      </span>
    </span>
  );
}
