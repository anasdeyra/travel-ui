import { useId, useRef, type HTMLAttributes, type ReactNode } from 'react';
import {
  DEFAULT_LOCALE,
  formatMessage,
  formatMoney,
  formatPlural,
  mergeMessages,
  sumMoney,
  type AudienceProps,
  type LocaleProps,
  type Money,
  type PluralMessage,
  type PriceBreakdown as PriceBreakdownData,
  type PriceLine,
  type TravelerType,
  type TravelerTypePrice,
} from '@travel-ui/core';
import './PriceBreakdown.css';

export interface PriceBreakdownMessages {
  adult: PluralMessage;
  child: PluralMessage;
  infant: PluralMessage;
  /** Agent view: `{code}` is the codes below, `{count}` the number of travelers. */
  agentGroup: string;
  adultCode: string;
  childCode: string;
  infantCode: string;
  baseFare: string;
  taxes: string;
  /** Traveler view: accessible name of the info button that opens the individual taxes. */
  taxDetails: string;
  fees: string;
  discount: string;
  perTraveler: string;
  total: string;
  notIncludedHeading: string;
  notIncludedTag: string;
}

export const DEFAULT_MESSAGES: PriceBreakdownMessages = {
  adult: { one: '{count} adult', other: '{count} adults' },
  child: { one: '{count} child', other: '{count} children' },
  infant: { one: '{count} infant', other: '{count} infants' },
  agentGroup: '{code} × {count}',
  adultCode: 'ADT',
  childCode: 'CHD',
  infantCode: 'INF',
  baseFare: 'Base fare',
  taxes: 'Taxes',
  taxDetails: 'Tax details',
  fees: 'Fees',
  discount: 'Discount',
  perTraveler: 'Per traveler',
  total: 'Total',
  notIncludedHeading: 'Not included in the total',
  notIncludedTag: 'not included',
};

const CODE = {
  adult: 'adultCode',
  child: 'childCode',
  infant: 'infantCode',
} as const satisfies Record<TravelerType, keyof PriceBreakdownMessages>;

export interface PriceBreakdownProps extends AudienceProps, LocaleProps<PriceBreakdownMessages>, Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** How the provider built the price. Absent: only the total shows. */
  breakdown?: PriceBreakdownData | undefined;
  /** The Offer price, as the provider sent it. Never summed from the lines. */
  total: Money;
}

/** ISO country code with its name as the spoken name (FR-A2). An unknown code shows as sent. */
function Country({ code, locale }: { code: string; locale: string }) {
  let name: string | undefined;
  try {
    name = new Intl.DisplayNames(locale, { type: 'region' }).of(code);
  } catch {
    // RangeError: malformed code or locale.
  }
  return (
    <abbr className="tui-pb-country" title={name}>
      {code}
    </abbr>
  );
}

/**
 * Small "i" button that shows the individual taxes in a native popover on hover or keyboard focus. A tap shows it on
 * touch screens. Escape and a click outside close it. The pointer can move onto the popover (WCAG 1.4.13), so the
 * hide waits a moment.
 */
function TaxInfo({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  const popover = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Without `popovertarget` the popover has no implicit anchor, so name one. React ids hold characters a CSS name cannot.
  const anchor = `--tui-pb-${id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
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
  return (
    <>
      <button
        type="button"
        className="tui-pb-info"
        style={{ anchorName: anchor }}
        aria-label={label}
        aria-describedby={id}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={show}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <circle cx="8" cy="8" r="6.25" />
          <path d="M8 7.25v3.5" />
          <circle cx="8" cy="5" r="0.4" />
        </svg>
      </button>
      <div id={id} ref={popover} popover="auto" className="tui-pb-popover" style={{ positionAnchor: anchor }} onMouseEnter={show} onMouseLeave={hide}>
        <dl className="tui-pb-taxlist">{children}</dl>
      </div>
    </>
  );
}

/** Price breakdown exactly as sent. Never multiplies, rounds or converts. It adds in one place: the traveler view's Taxes row (ADR 0002). */
export function PriceBreakdown({ breakdown, total, audience = 'traveler', locale = DEFAULT_LOCALE, messages, className, ...rest }: PriceBreakdownProps) {
  const m = mergeMessages(DEFAULT_MESSAGES, messages);
  const money = (value: Money) => formatMoney(value, locale) ?? `${value.amount} ${value.currency}`;
  const agent = audience === 'agent';
  const uid = useId();

  // Codes are technical-only (ADR 0012): the agent view shows them, the traveler view keeps the label and amount.
  const row = (key: string, label: string, amount: Money, line?: PriceLine, codeColumn = false, info?: ReactNode) => (
    <div className="tui-pb-row" key={key}>
      <dt>
        {agent && codeColumn ? <span className="tui-pb-code">{line?.code}</span> : null}
        {label}
        {agent && line?.countryCode ? <Country code={line.countryCode} locale={locale} /> : null}
        {line?.excludedFromTotal ? <span className="tui-pb-tag">{m.notIncludedTag}</span> : null}
        {info}
      </dt>
      <dd>{money(amount)}</dd>
    </div>
  );

  // One code column per list, so labels line up when only some lines have a code.
  const lineRows = (group: TravelerTypePrice) => {
    const lines = group.lines ?? [];
    const codeColumn = lines.some((line) => line.code);
    const rows = (list: readonly PriceLine[], prefix: string) => list.map((line, i) => row(`${prefix}${i}`, line.label ?? m[line.kind], line.amount, line, codeColumn));
    // Traveler view: the taxes fold into one Taxes row, with each tax in an info popover. Added only when every tax is
    // in one currency; otherwise (or with a single tax) the lines show as sent.
    const taxes = lines.filter((line) => line.kind === 'taxes');
    const taxSum = agent || taxes.length < 2 ? undefined : sumMoney(taxes.map((line) => line.amount));
    const popoverId = `${uid}-${group.travelerType}`;
    return [
      ...(taxSum
        ? [
            ...rows(lines.filter((line) => line.kind !== 'taxes'), 'l'),
            row('taxes', m.taxes, taxSum, undefined, false, <TaxInfo id={popoverId} label={m.taxDetails}>{rows(taxes, 't')}</TaxInfo>),
          ]
        : rows(lines, 'l')),
      ...(group.perTraveler ? [row('each', m.perTraveler, group.perTraveler)] : []),
    ];
  };

  const groupLabel = (group: TravelerTypePrice) =>
    agent
      ? formatMessage(m.agentGroup, { code: m[CODE[group.travelerType]], count: group.count }, locale)
      : formatPlural(m[group.travelerType], group.count, locale);

  const offerLines = breakdown?.lines ?? [];
  const included = offerLines.filter((line) => !line.excludedFromTotal);
  const excluded = offerLines.filter((line) => line.excludedFromTotal);

  const groups = (breakdown?.travelerTypes ?? []).map((group) => {
    const rows = lineRows(group);
    const label = <span className="tui-pb-label">{groupLabel(group)}</span>;
    const amount = <span className="tui-pb-amount">{money(group.total)}</span>;
    // Nothing to fold: a plain row. The agent view starts every fold open.
    if (!rows.length) {
      return (
        <div className="tui-pb-group" key={group.travelerType}>
          <div className="tui-pb-head">
            {label}
            {amount}
          </div>
        </div>
      );
    }
    return (
      <details className="tui-pb-group" key={group.travelerType} open={agent}>
        <summary className="tui-pb-head">
          <span className="tui-pb-chevron" aria-hidden="true" />
          {label}
          {amount}
        </summary>
        <dl className="tui-pb-lines">{rows}</dl>
      </details>
    );
  });
  const extra = included.length ? <dl className="tui-pb-lines tui-pb-extra">{included.map((line, i) => row(`i${i}`, line.label ?? m[line.kind], line.amount, line, included.some((l) => l.code)))}</dl> : null;

  return (
    <div {...rest} className={['tui-price-breakdown', className].filter(Boolean).join(' ')} data-audience={audience}>
      {groups}
      {extra}
      <dl className="tui-pb-total">{row('total', m.total, total)}</dl>
      {excluded.length ? (
        <>
          <p className="tui-pb-note">{m.notIncludedHeading}</p>
          <dl className="tui-pb-lines tui-pb-excluded">{excluded.map((line, i) => row(`x${i}`, line.label ?? m[line.kind], line.amount, line, excluded.some((l) => l.code)))}</dl>
        </>
      ) : null}
    </div>
  );
}
