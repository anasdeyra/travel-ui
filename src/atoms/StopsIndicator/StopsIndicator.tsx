import { DEFAULT_LOCALE, dayOffset, formatPlural, mergeMessages } from '@travel-ui/core';
import type { Leg, LocaleProps, PluralMessage } from '@travel-ui/core';
import type { ComponentPropsWithoutRef } from 'react';

import { LocationCode } from '../LocationCode/LocationCode';
import './StopsIndicator.css';

export interface StopsIndicatorMessages {
  /** Stop count. '=0' is the nonstop label. */
  stops: PluralMessage;
  /** Warning shown when a connection crosses a calendar day at the connection airport. */
  overnight: string;
}

export type StopsIndicatorProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> &
  LocaleProps<StopsIndicatorMessages> & {
    /** The Leg. Stops are `segments.length - 1`; via airports are the arrivals of all but the last Segment. */
    leg: Leg;
  };

const defaultMessages: StopsIndicatorMessages = {
  stops: { '=0': 'Nonstop', one: '{count} stop', other: '{count} stops' },
  overnight: 'Overnight connection',
};

/** Same fallback as core's internal safeIntl: an invalid BCP 47 tag makes Intl throw. */
function listParts(codes: string[], locale: string) {
  const make = (l: string) => new Intl.ListFormat(l, { type: 'unit', style: 'short' }).formatToParts(codes);
  try {
    return make(locale);
  } catch {
    return make(DEFAULT_LOCALE);
  }
}

/** Stop count, via airports and overnight warning derived from a Leg. A Leg always has at least one Segment, so it never throws. */
export function StopsIndicator({ leg, locale = DEFAULT_LOCALE, messages, className, ...rest }: StopsIndicatorProps) {
  const { segments } = leg;
  const count = segments.length - 1;
  const m = mergeMessages(defaultMessages, messages);
  const via = segments.slice(0, -1).map((s) => s.arrival.location).filter((l) => l.iataCode.trim() !== '');
  const overnight = segments.slice(0, -1).some((s, i) => (dayOffset(s.arrival.time, segments[i + 1]!.departure.time) ?? 0) > 0);
  let next = 0;
  return (
    <span {...rest} className={className ? `tui-stops-indicator ${className}` : 'tui-stops-indicator'}>
      <span className={count === 0 ? 'tui-stops-indicator__label tui-stops-indicator__label--nonstop' : 'tui-stops-indicator__label'}>
        {formatPlural(m.stops, count, locale)}
      </span>
      {via.length > 0 ? (
        <span className="tui-stops-indicator__via">
          {listParts(via.map((l) => l.iataCode), locale).map((part, i) =>
            part.type === 'element' ? <LocationCode key={i} location={via[next++]!} /> : part.value,
          )}
        </span>
      ) : null}
      {overnight ? <span className="tui-stops-indicator__overnight">{m.overnight}</span> : null}
    </span>
  );
}
