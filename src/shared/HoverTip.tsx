import { useId, useRef, type PointerEvent, type ReactNode } from 'react';

import './HoverTip.css';

export interface HoverTipProps {
  /** Accessible name of the button. */
  label: string;
  tip: ReactNode;
  /** False when the tip only repeats the label, so it is not read twice. */
  describe?: boolean;
  className: string;
  tipClassName?: string;
  children: ReactNode;
}

/**
 * A button that shows its tip in a native popover on hover or keyboard focus. A tap shows it on touch screens. Escape
 * and a click outside close it. The pointer can move onto the popover (WCAG 1.4.13), so the hide waits a moment.
 */
export function HoverTip({ label, tip, describe = true, className, tipClassName, children }: HoverTipProps) {
  const id = useId();
  const popover = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Without `popovertarget` the popover has no implicit anchor, so name one. React ids hold characters a CSS name cannot.
  const anchor = `--tui-tip-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const show = () => {
    clearTimeout(timer.current);
    if (!popover.current?.matches(':popover-open')) popover.current?.showPopover();
  };
  const hide = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (popover.current?.matches(':popover-open')) popover.current.hidePopover();
    }, 150);
  };
  // A finger "leaves" as soon as it lifts, so touch never hides: a tap outside closes the popover.
  const leave = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') hide();
  };
  return (
    <>
      <button
        type="button"
        className={className}
        style={{ anchorName: anchor }}
        aria-label={label}
        aria-describedby={describe ? id : undefined}
        onMouseEnter={show}
        onPointerLeave={leave}
        onFocus={show}
        onBlur={hide}
        onClick={show}
      >
        {children}
      </button>
      <div
        id={id}
        ref={popover}
        popover="auto"
        className={['tui-tip', tipClassName].filter(Boolean).join(' ')}
        style={{ positionAnchor: anchor }}
        onMouseEnter={show}
        onPointerLeave={leave}
      >
        {tip}
      </div>
    </>
  );
}
