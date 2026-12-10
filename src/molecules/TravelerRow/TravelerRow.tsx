import { DEFAULT_LOCALE, formatMessage, mergeMessages } from '@travel-ui/core';
import type { LocaleProps, Traveler } from '@travel-ui/core';
import type { ComponentPropsWithoutRef } from 'react';

import './TravelerRow.css';

export interface TravelerRowMessages {
  /** Label of an adult Traveler. */
  adult: string;
  /** Label of a child Traveler. */
  child: string;
  /** Label of an infant Traveler. */
  infant: string;
  /** Full name. Placeholders: `{given}` and `{family}`. Reorder them for family-name-first languages. */
  name: string;
  /** Shown when the Traveler has no name yet. Placeholder: `{index}` (1-based position). */
  unnamed: string;
  /** Age of an infant under one year. A number of years cannot say it. */
  ageUnderOne: string;
}

export type TravelerRowProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> &
  LocaleProps<TravelerRowMessages> & {
    traveler: Traveler;
    /** 1-based position, used only when the Traveler has no name ("Traveler 2"). */
    index?: number | undefined;
  };

export const travelerRowDefaultMessages: TravelerRowMessages = {
  adult: 'Adult',
  child: 'Child',
  infant: 'Infant',
  name: '{given} {family}',
  unnamed: 'Traveler {index}',
  ageUnderOne: 'Under 1 year',
};

/** Age as an `Intl` unit ("8 years"). Age 0 is the `ageUnderOne` message; a negative, fractional or non-finite age is omitted. */
function ageText(age: number | undefined, under: string, locale: string): string | undefined {
  if (age === undefined || !Number.isInteger(age) || age < 0) return undefined;
  if (age === 0) return under;
  try {
    return new Intl.NumberFormat(locale, { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(age);
  } catch {
    return new Intl.NumberFormat(DEFAULT_LOCALE, { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(age);
  }
}

/** One Traveler: full name (never truncated), type and age. Static: nothing to focus. */
export function TravelerRow({ traveler, index, locale = DEFAULT_LOCALE, messages, className, ...rest }: TravelerRowProps) {
  const m = mergeMessages(travelerRowDefaultMessages, messages);
  const given = traveler.givenName?.trim() ?? '';
  const family = traveler.familyName?.trim() ?? '';
  const type = m[traveler.type];
  const name =
    given && family
      ? formatMessage(m.name, { given, family }, locale)
      : given || family || (index === undefined ? type : formatMessage(m.unnamed, { index }, locale));
  const age = ageText(traveler.age, m.ageUnderOne, locale);
  return (
    <div {...rest} className={className ? `tui-traveler-row ${className}` : 'tui-traveler-row'}>
      <span className="tui-traveler-row__name">{name}</span>
      <span className="tui-traveler-row__meta">
        <span className="tui-traveler-row__type">{type}</span>
        {age ? <span className="tui-traveler-row__age">{age}</span> : null}
      </span>
    </div>
  );
}
