import { HoverTip } from './HoverTip';
import './Specs.css';

const ICONS = {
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
  person: 'M5.5 5.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0M3 13.5a5 5 0 0 1 10 0',
  check: 'M3.5 8.5l3 3 6-7',
  plus: 'M8 3.5v9M3.5 8h9',
  ticket: 'M2 4h12v2.5a1.5 1.5 0 0 0 0 3V12H2V9.5a1.5 1.5 0 0 0 0-3zM10 5v1M10 7.5v1M10 10v1',
  plane: 'M8 1.5c.7 0 1 .7 1 1.5V6l5.5 3.3V11L9 9.5V13l1.5 1.2v.8L8 14.3 5.5 15v-.8L7 13V9.5L1.5 11V9.3L7 6V3c0-.8.3-1.5 1-1.5z',
  mail: 'M2 3.5h12v9H2zM2.5 4l5.5 4.5L13.5 4',
  shield: 'M8 1.8l5 1.9v3.8c0 3.2-2 5.4-5 6.7-3-1.3-5-3.5-5-6.7V3.7z',
  // One seat, a small person on it.
  lap: 'M3 2.5v7a2 2 0 0 0 2 2h7.5v2.5M7 4.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M6.5 9h6a4 4 0 0 0-6 0',
  warning: 'M1.5 8a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M8 4.75v4M8 11.25h.01',
} as const;
export type IconName = keyof typeof ICONS;

/** Small mark on an icon's corner. The shape carries the meaning; colour only repeats it. */
const MARKS = {
  included: 'M3 5.2 4.4 6.6 7 3.8',
  paid: 'M6.4 3.6C5.9 3 3.8 2.9 3.8 4.1s2.6.7 2.6 1.9-2.2 1.2-2.8.5M5 2.2v5.6',
  more: 'M5 3v4M3 5h4',
  less: 'M3 5h4',
} as const;

export interface Spec {
  key: string;
  /** Spoken and hover text. */
  label: string;
  icon?: IconName;
  /** Short visible word beside, or instead of, the icon. */
  text?: string;
  /** `none`: struck through. The others add a corner mark. Absent: the plain icon. */
  state?: keyof typeof MARKS | 'none' | undefined;
  /** Stacks the icon this many times. */
  count?: number | undefined;
  /** Differs between flights or travelers: the value shown is the lowest. */
  varies?: boolean;
}

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="tui-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d={ICONS[name]} />
    </svg>
  );
}

/** The icon with its corner mark. `none` is struck through by CSS. */
function Shape({ icon, state, stack = 1, overlap }: { icon: IconName; state: Spec['state']; stack?: number; overlap?: boolean | undefined }) {
  return (
    <span className="tui-spec-icon" data-overlap={(overlap && stack > 1) || undefined}>
      {Array.from({ length: stack }, (_, i) => (
        <Icon name={icon} key={i} />
      ))}
      {state && state !== 'none' ? (
        <svg className="tui-spec-mark" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
          <path d={MARKS[state]} />
        </svg>
      ) : null}
    </span>
  );
}

/** One Spec per line in the tip. A Spec without an icon (the cabin) heads its list. */
function Rows({ specs, variesTag }: { specs: readonly Spec[]; variesTag?: string | undefined }) {
  return (
    <ul>
      {specs.map((spec) => (
        <li className="tui-spec tui-spec-row" data-state={spec.state} key={spec.key}>
          {spec.icon ? <Shape icon={spec.icon} state={spec.state} /> : null}
          <span>{spec.label}</span>
          {spec.varies && variesTag ? <span className="tui-spec-tag">{variesTag}</span> : null}
        </li>
      ))}
    </ul>
  );
}

/** Every flight's own values, for a group whose values differ. A flight has one set per group of Travelers. */
export interface SpecDetail {
  caption: string;
  notStated: string;
  flights: readonly { route: string; sets: readonly (readonly Spec[])[] }[];
}

/** Flights with the same values share one heading. */
function byValues({ flights }: SpecDetail) {
  const groups = new Map<string, { routes: string[]; sets: SpecDetail['flights'][number]['sets'] }>();
  for (const { route, sets } of flights) {
    const key = JSON.stringify(sets.map((set) => set.map((spec) => spec.label)));
    const group = groups.get(key);
    if (group) group.routes.push(route);
    else groups.set(key, { routes: [route], sets });
  }
  return [...groups.values()];
}

const MAX_STACK = 3;

/** A group of Specs as shapes. Hover, focus or tap shows the full words. When values differ, `detail` lists each flight;
 * `caption` and `variesTag` instead keep one summary and mark the rows that differ. */
export interface SpecGroupProps {
  specs: readonly Spec[];
  title?: string | undefined;
  detail?: SpecDetail | undefined;
  caption?: string | undefined;
  variesTag?: string | undefined;
  /** Counted icons overlap, two at most, with a "+" for more. Absent: side by side, a number past three. */
  overlap?: boolean | undefined;
}

export function SpecGroup({ specs, title, detail, caption, variesTag, overlap }: SpecGroupProps) {
  if (!specs.length) return null;
  const tag = specs.some((spec) => spec.varies) ? variesTag : undefined;
  // The visible word is part of the name too (WCAG 2.5.3), so it is also heard.
  const label = [...specs.map((spec) => spec.label), tag].filter(Boolean).join(' · ');
  return (
    <HoverTip
      className="tui-spec-group"
      label={label}
      describe={detail !== undefined || caption !== undefined}
      tip={
        <div className="tui-spec-tip">
          {title ? <p className="tui-spec-title">{title}</p> : null}
          {detail ? (
            <>
              <p className="tui-spec-caption">{detail.caption}</p>
              {byValues(detail).map(({ routes, sets }) => (
                <section key={routes.join()}>
                  <p className="tui-spec-route">{routes.join(' · ')}</p>
                  {sets.map((set, i) => (
                    <Rows key={i} specs={set.length ? set : [{ key: 'notStated', label: detail.notStated, state: 'none' }]} />
                  ))}
                </section>
              ))}
            </>
          ) : (
            <>
              {caption ? <p className="tui-spec-caption">{caption}</p> : null}
              <Rows specs={specs} variesTag={variesTag} />
            </>
          )}
        </div>
      }
    >
      {specs.map((spec) => {
        const count = spec.count ?? 1;
        const stack = overlap ? Math.max(1, Math.min(count, 2)) : count > 1 && count <= MAX_STACK ? count : 1;
        return (
          <span className="tui-spec" data-state={spec.state} data-varies={spec.varies || undefined} key={spec.key}>
            {spec.icon ? <Shape icon={spec.icon} state={spec.state} stack={stack} overlap={overlap} /> : null}
            {/* Drawn by CSS: they are shapes, and the button's name already says the count. */}
            {overlap && count > 2 ? <span className="tui-spec-more" /> : null}
            {!overlap && count > MAX_STACK ? <span className="tui-spec-times" data-times={count} /> : null}
            {spec.text ? <span>{spec.text}</span> : null}
          </span>
        );
      })}
      {tag ? <span className="tui-spec-varies">{tag}</span> : null}
    </HoverTip>
  );
}
