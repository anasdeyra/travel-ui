import { DEFAULT_LOCALE, formatMessage, formatPlural, mergeMessages } from '@travel-ui/core';
import type { LocaleProps, PluralMessage, RatingValue } from '@travel-ui/core';
import type { ComponentPropsWithoutRef } from 'react';

import './Rating.css';

export interface RatingMessages {
  /** Spoken value. Placeholders: `{value}`, `{max}`. */
  value: string;
  /** Review count, visible. '=0' is the "no reviews" text. */
  reviews: PluralMessage;
}

export type RatingProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> &
  LocaleProps<RatingMessages> & {
    /** Star category or review score as the provider sent it. */
    value: RatingValue;
    /** Default: 'stars' when `max` <= 5, else 'score'. Stars are drawn for `max` <= 10 only. */
    display?: 'stars' | 'score' | undefined;
  };

const defaultMessages: RatingMessages = {
  value: 'Rated {value} out of {max}',
  reviews: { '=0': 'No reviews yet', one: '{count} review', other: '{count} reviews' },
};

const MAX_STARS = 10;
const STAR_PATH = 'M12 2.5l2.94 6.07 6.56.95-4.75 4.63 1.12 6.55L12 17.57l-5.87 3.09 1.12-6.55L2.5 9.52l6.56-.95z';

function Star({ fill }: { fill: 0 | 0.5 | 1 }) {
  return (
    <span className="tui-rating__star">
      <svg viewBox="0 0 24 24" focusable="false" className="tui-rating__glyph tui-rating__glyph--empty">
        <path d={STAR_PATH} />
      </svg>
      {fill > 0 ? (
        <span className={fill === 1 ? 'tui-rating__fill' : 'tui-rating__fill tui-rating__fill--half'}>
          <svg viewBox="0 0 24 24" focusable="false" className="tui-rating__glyph tui-rating__glyph--filled">
            <path d={STAR_PATH} />
          </svg>
        </span>
      ) : null}
    </span>
  );
}

/** Stars or score with one spoken value and an optional review count. Invalid `value` renders nothing and never throws. */
export function Rating({ value: rating, display, locale = DEFAULT_LOCALE, messages, className, ...rest }: RatingProps) {
  const { value, max } = rating;
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0 || value < 0 || value > max) return null;
  const count = rating.count !== undefined && Number.isInteger(rating.count) && rating.count >= 0 ? rating.count : undefined;
  const m = mergeMessages(defaultMessages, messages);
  const root = className ? `tui-rating ${className}` : 'tui-rating';
  const reviews = count === undefined ? null : <span className="tui-rating__count">{formatPlural(m.reviews, count, locale)}</span>;
  if (count === 0) {
    return (
      <span {...rest} className={root}>
        {reviews}
      </span>
    );
  }
  const stars = (display ?? (max <= 5 ? 'stars' : 'score')) === 'stars' && max <= MAX_STARS;
  // Display fill is rounded to the nearest half star; the spoken value stays exact.
  const filled = Math.round(value * 2) / 2;
  return (
    <span {...rest} className={root}>
      {stars ? (
        <span className="tui-rating__stars" aria-hidden="true">
          {Array.from({ length: Math.ceil(max) }, (_, i) => (
            <Star key={i} fill={Math.max(0, Math.min(1, filled - i)) as 0 | 0.5 | 1} />
          ))}
        </span>
      ) : (
        <span className="tui-rating__score" aria-hidden="true">
          {formatMessage('{value}', { value }, locale)}
        </span>
      )}
      <span className="tui-visually-hidden">{formatMessage(m.value, { value, max }, locale)}</span>
      {reviews}
    </span>
  );
}
