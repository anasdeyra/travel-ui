import type { HTMLAttributes } from 'react';
import {
  DEFAULT_LOCALE,
  formatMessage,
  formatMoney,
  formatPlural,
  mergeMessages,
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
  fees: string;
  discount: string;
  perTraveler: string;
  /** Agent view: button that folds the whole breakdown down to the total. */
  hideDetails: string;
  showDetails: string;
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
  fees: 'Fees',
  discount: 'Discount',
  perTraveler: 'Per traveler',
  hideDetails: 'Hide breakdown',
  showDetails: 'Show breakdown',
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

/** Price breakdown exactly as sent. Never adds, multiplies, rounds or converts (ADR 0002). */
export function PriceBreakdown({ breakdown, total, audience = 'traveler', locale = DEFAULT_LOCALE, messages, className, ...rest }: PriceBreakdownProps) {
  const m = mergeMessages(DEFAULT_MESSAGES, messages);
  const money = (value: Money) => formatMoney(value, locale) ?? `${value.amount} ${value.currency}`;
  const agent = audience === 'agent';

  // Codes are technical-only (ADR 0012): the agent view shows them, the traveler view keeps the label and amount.
  const row = (key: string, label: string, amount: Money, line?: PriceLine, codeColumn = false) => (
    <div className="tui-pb-row" key={key}>
      <dt>
        {agent && codeColumn ? <span className="tui-pb-code">{line?.code}</span> : null}
        {label}
        {agent && line?.countryCode ? <Country code={line.countryCode} locale={locale} /> : null}
        {line?.excludedFromTotal ? <span className="tui-pb-tag">{m.notIncludedTag}</span> : null}
      </dt>
      <dd>{money(amount)}</dd>
    </div>
  );

  // One code column per list, so labels line up when only some lines have a code.
  const lineRows = (group: TravelerTypePrice) => {
    const lines = group.lines ?? [];
    const codeColumn = lines.some((line) => line.code);
    return [
      ...lines.map((line, i) => row(`l${i}`, line.label ?? m[line.kind], line.amount, line, codeColumn)),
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
    const head = (
      <>
        <span className="tui-pb-label">{groupLabel(group)}</span>
        <span className="tui-pb-amount">{money(group.total)}</span>
      </>
    );
    // Nothing to fold: a plain row. Agent view lists every line open.
    if (!rows.length) {
      return (
        <div className="tui-pb-group" key={group.travelerType}>
          <div className="tui-pb-head">{head}</div>
        </div>
      );
    }
    return agent ? (
      <div className="tui-pb-group" key={group.travelerType}>
        <div className="tui-pb-head">{head}</div>
        <dl className="tui-pb-lines">{rows}</dl>
      </div>
    ) : (
      <details className="tui-pb-group" key={group.travelerType}>
        <summary className="tui-pb-head">
          {head}
          <span className="tui-pb-chevron" aria-hidden="true" />
        </summary>
        <dl className="tui-pb-lines">{rows}</dl>
      </details>
    );
  });
  const extra = included.length ? <dl className="tui-pb-lines tui-pb-extra">{included.map((line, i) => row(`i${i}`, line.label ?? m[line.kind], line.amount, line, included.some((l) => l.code)))}</dl> : null;

  return (
    <div {...rest} className={['tui-price-breakdown', className].filter(Boolean).join(' ')} data-audience={audience}>
      {/* Agent view: one native toggle folds everything above the total. Folded content stays in the page (ADR 0012). */}
      {agent && (groups.length || extra) ? (
        <details className="tui-pb-fold" open>
          <summary className="tui-pb-fold-toggle">
            <span className="tui-pb-fold-hide">{m.hideDetails}</span>
            <span className="tui-pb-fold-show">{m.showDetails}</span>
            <span className="tui-pb-chevron" aria-hidden="true" />
          </summary>
          {groups}
          {extra}
        </details>
      ) : (
        <>
          {groups}
          {extra}
        </>
      )}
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
