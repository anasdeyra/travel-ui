import { DEFAULT_LOCALE, formatMessage, mergeMessages } from '@travel-ui/core';
import type { LocaleProps, RatingBar, ReviewSummary } from '@travel-ui/core';
import type { ComponentPropsWithoutRef, CSSProperties } from 'react';

import { Rating } from '../../atoms/Rating/Rating';
import type { RatingMessages } from '../../atoms/Rating/Rating';
import './RatingSummary.css';

export type RatingSummaryMessages = RatingMessages & {
  /** The third-party source link. Placeholder: `{source}`. */
  reviewsOn: string;
  /** Spoken once while `loading`. */
  loading: string;
};

type RatingSummaryBase = Omit<ComponentPropsWithoutRef<'section'>, 'children'> & LocaleProps<RatingSummaryMessages>;

/** `summary` is required unless `loading`: the placeholder needs no data. */
export type RatingSummaryProps = RatingSummaryBase &
  (
    | {
        /** Score, optional per-category bars and optional third-party source. */
        summary: ReviewSummary;
        loading?: false | undefined;
      }
    | {
        /** Renders a same-layout placeholder (`aria-busy`, no live region) instead of the summary. */
        loading: true;
        summary?: undefined;
      }
  );

// `value` is Rating's key, with Rating's text: the bars speak the same sentence.
const defaults = (): Pick<RatingSummaryMessages, 'value' | 'reviewsOn' | 'loading'> => ({
  value: 'Rated {value} out of {max}',
  reviewsOn: 'Read reviews on {source}',
  loading: 'Loading…',
});

const fill = (bar: RatingBar) => (bar.max > 0 ? Math.min(1, Math.max(0, bar.value / bar.max)) : 0);

const PLACEHOLDER_BARS = [0, 1, 2, 3];

/**
 * A review summary: the score and review count (through `Rating`), per-category bars and a link to the third-party
 * source. One spoken value per number; the bars are drawn, never spoken. No state, no effects, no live region.
 */
export function RatingSummary({ summary, loading: _loading, locale = DEFAULT_LOCALE, messages, className, ...rest }: RatingSummaryProps) {
  const m = mergeMessages(defaults(), messages);
  const root = className ? `tui-rating-summary ${className}` : 'tui-rating-summary';
  if (!summary) {
    // Same classes and font sizes as the loaded summary, so the swap moves nothing. No live region.
    const bone = (extra: string) => <span className={`tui-rating-summary__bone ${extra}`}>{' '}</span>;
    return (
      <section {...rest} className={root} data-state="loading" aria-busy="true">
        <span className="tui-visually-hidden">{m.loading}</span>
        <div className="tui-rating-summary__placeholder" aria-hidden="true">
          {bone('tui-rating-summary__bone--score')}
          <div className="tui-rating-summary__bars">
            {PLACEHOLDER_BARS.map((i) => (
              <div key={i} className="tui-rating-summary__bar">
                {bone('tui-rating-summary__bone--label')}
                {bone('tui-rating-summary__bone--track')}
              </div>
            ))}
          </div>
          {bone('tui-rating-summary__bone--source')}
        </div>
      </section>
    );
  }
  const shared = { locale, ...(messages ? { messages } : {}) };
  const { bars, source } = summary;
  return (
    <section {...rest} className={root}>
      <Rating value={summary.score} {...shared} />
      {bars?.length ? (
        <dl className="tui-rating-summary__bars">
          {bars.map((bar, i) => (
            <div key={i} className="tui-rating-summary__bar">
              <dt className="tui-rating-summary__label">{bar.label}</dt>
              <dd className="tui-rating-summary__value">
                <span className="tui-rating-summary__track" aria-hidden="true" style={{ '--tui-rating-summary-fill': fill(bar) } as CSSProperties}>
                  <span className="tui-rating-summary__fill" />
                </span>
                <span aria-hidden="true">{formatMessage('{value}', { value: bar.value }, locale)}</span>
                <span className="tui-visually-hidden">{formatMessage(m.value, { value: bar.value, max: bar.max }, locale)}</span>
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
      {source ? (
        <p className="tui-rating-summary__source">
          {source.url ? (
            <a className="tui-rating-summary__link" href={source.url}>
              {formatMessage(m.reviewsOn, { source: source.name }, locale)}
            </a>
          ) : (
            formatMessage(m.reviewsOn, { source: source.name }, locale)
          )}
        </p>
      ) : null}
    </section>
  );
}
