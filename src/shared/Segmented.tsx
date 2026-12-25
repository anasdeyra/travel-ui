import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';

import './controls.css';

/** 2 to 5 exclusive choices, all visible: native radios, so arrows move between them. */
export function Segmented<T extends string>({
  label,
  hideLabel,
  options,
  value,
  onChange,
}: {
  label: string;
  hideLabel?: boolean;
  options: readonly (readonly [T, ReactNode])[];
  /** Matching no option leaves every one off, such as a time typed by hand. */
  value: string;
  onChange: (value: T) => void;
}) {
  const id = useId();
  const field = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  // One row, or one column as soon as a label would not fit on one line. CSS cannot ask that.
  useLayoutEffect(() => {
    const fit = () => {
      const el = row.current!;
      el.removeAttribute('data-stacked');
      el.toggleAttribute('data-stacked', el.scrollWidth > el.clientWidth);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(field.current!);
    void document.fonts.ready.then(() => row.current && fit());
    return () => observer.disconnect();
  });
  return (
    <div ref={field} className="tui-field" role="radiogroup" aria-labelledby={id}>
      <span id={id} className={hideLabel ? 'tui-visually-hidden' : 'tui-label'}>
        {label}
      </span>
      <div ref={row} className="tui-segments">
        {options.map(([key, content]) => (
          <label key={key}>
            <input type="radio" name={id} checked={value === key} onChange={() => onChange(key)} />
            {content}
          </label>
        ))}
      </div>
    </div>
  );
}
