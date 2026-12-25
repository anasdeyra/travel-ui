import './Icon.css';

/** Every icon of the library, on a 16 by 16 grid. */
export const ICONS = {
  // Controls
  check: 'M3.5 8.5 6.5 11.5l6-7',
  down: 'M4.5 6.5 8 10l3.5-3.5',
  previous: 'M10 4 6 8l4 4',
  next: 'M6 4l4 4-4 4',
  minus: 'M3.5 8h9',
  plus: 'M3.5 8h9M8 3.5v9',
  close: 'M4.5 4.5l7 7M11.5 4.5l-7 7',
  search: 'M7 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM10.6 10.6 14 14',
  calendar: 'M3 4h10v9.5H3zM3 7h10M5.5 2.5v3M10.5 2.5v3',
  recent: 'M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM8 4.8V8l2.2 1.4',
  // Travel
  // A tall trolley with a long handle against a wide suitcase, so the two never read as one kind.
  carryOn: 'M6 5V1.5h4V5M4 5h8v8H4zM6 13v1.5M10 13v1.5',
  checked: 'M5.5 4.5v-2h5v2M1.5 4.5h13v9h-13zM4.5 4.5v9M11.5 4.5v9',
  wifi: 'M2 6.5a9 9 0 0 1 12 0M4.5 9.2a5.5 5.5 0 0 1 7 0M8 12.5h.01',
  meal: 'M4 2v4a1.5 1.5 0 0 0 3 0V2M5.5 2v12M12 14V2c-1.5 1-2.5 3-2.5 6H12',
  power: 'M5.5 2v3M10.5 2v3M4 5h8v2.5a4 4 0 0 1-8 0zM8 11.5V14',
  legroom: 'M5 2v6h5l2 5.5h2M3 14h5M3 11.5v2.5',
  seat: 'M4 2l1.5 8H11M5 7h5M6 10v4M10 10v4',
  bed: 'M2 3v10M2 10h12v3M5 7.5h.01M8 10V7h4a2 2 0 0 1 2 2v1',
  change: 'M3 5.5h9L9.5 3M13 10.5H4L6.5 13',
  refund: 'M3.5 5.5A5 5 0 1 1 3 8.5M3 2.5v3h3',
  ticket: 'M2 4h12v2.5a1.5 1.5 0 0 0 0 3V12H2V9.5a1.5 1.5 0 0 0 0-3zM10 5v1M10 7.5v1M10 10v1',
  plane: 'M8 1.5c.7 0 1 .7 1 1.5V6l5.5 3.3V11L9 9.5V13l1.5 1.2v.8L8 14.3 5.5 15v-.8L7 13V9.5L1.5 11V9.3L7 6V3c0-.8.3-1.5 1-1.5z',
  mail: 'M2 3.5h12v9H2zM2.5 4l5.5 4.5L13.5 4',
  shield: 'M8 1.8l5 1.9v3.8c0 3.2-2 5.4-5 6.7-3-1.3-5-3.5-5-6.7V3.7z',
  // One seat, a small person on it.
  lap: 'M3 2.5v7a2 2 0 0 0 2 2h7.5v2.5M7 4.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M6.5 9h6a4 4 0 0 0-6 0',
  warning: 'M1.5 8a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M8 4.75v4M8 11.25h.01',
  adult: 'M6 3.5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M4.5 14v-4.5a3 3 0 0 1 3-3h1a3 3 0 0 1 3 3V14M8 10.5V14',
  child: 'M5.5 5.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M5 14v-1.5a3 3 0 0 1 6 0V14',
  infant: 'M2.5 9a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0M8 3.5c0-1.5 1-2.3 2.3-1.8M5.8 8.3h.01M10.2 8.3h.01M6 11c1.2 1 2.8 1 4 0',
} as const;
export type IconName = keyof typeof ICONS;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="tui-icon" data-icon={name} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d={ICONS[name]} />
    </svg>
  );
}
