import { DEFAULT_LOCALE, dayOffset, formatDayOffset, formatPlaceLocalTime, formatPlural, mergeMessages } from '@travel-ui/core';
import type { DateTimeDisplay, LocaleProps, PlaceLocalTime, PluralMessage } from '@travel-ui/core';
import type { ComponentPropsWithoutRef } from 'react';

import './DateTime.css';

export interface DateTimeMessages {
  /** Spoken name of a positive Day offset, e.g. "next day", "2 days later". */
  daysLater: PluralMessage;
  /** Spoken name of a negative Day offset, e.g. "previous day", "2 days earlier". */
  daysEarlier: PluralMessage;
}

export type DateTimeProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> &
  LocaleProps<DateTimeMessages> & {
    /** Place-local time as the provider sent it. Shown as on the clock at the place, never converted. */
    value: PlaceLocalTime;
    /** What to show. Default 'time'. */
    display?: DateTimeDisplay | undefined;
    /** Usually the Leg's departure: marks the Day offset of `value` against it when it is not 0. */
    relativeTo?: PlaceLocalTime | undefined;
  };

const defaultMessages: DateTimeMessages = {
  daysLater: { one: 'next day', other: '{count} days later' },
  daysEarlier: { one: 'previous day', other: '{count} days earlier' },
};

/** Place-local time with an optional Day offset marker. Invalid `value` renders nothing and never throws. */
export function DateTime({ value, display, relativeTo, locale = DEFAULT_LOCALE, messages, className, ...rest }: DateTimeProps) {
  const text = formatPlaceLocalTime(value, display, locale);
  if (text === undefined) return null;
  const offset = relativeTo ? dayOffset(relativeTo, value) : undefined;
  const m = mergeMessages(defaultMessages, messages);
  return (
    <span {...rest} className={className ? `tui-datetime ${className}` : 'tui-datetime'}>
      <time dateTime={value.dateTime}>{text}</time>
      {offset ? (
        <>
          <sup className="tui-datetime__offset" aria-hidden="true">
            {formatDayOffset(offset, locale)}
          </sup>
          {' '}
          <span className="tui-visually-hidden">{formatPlural(offset > 0 ? m.daysLater : m.daysEarlier, Math.abs(offset), locale)}</span>
        </>
      ) : null}
    </span>
  );
}
