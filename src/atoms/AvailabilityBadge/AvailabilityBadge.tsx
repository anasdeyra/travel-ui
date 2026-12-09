import { DEFAULT_LOCALE, formatPlural, mergeMessages } from '@travel-ui/core';
import type { Availability, LocaleProps, PluralMessage } from '@travel-ui/core';
import type { ComponentPropsWithoutRef } from 'react';

import './AvailabilityBadge.css';

export interface AvailabilityBadgeMessages {
  /** Shown when seats or rooms can be booked with no stated limit. */
  available: string;
  /** Remaining count, `{count}` is the number left. */
  limited: PluralMessage;
  /** Limited availability whose count is missing or unusable. */
  limitedUnknown: string;
  onRequest: string;
  soldOut: string;
}

export type AvailabilityBadgeProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> &
  LocaleProps<AvailabilityBadgeMessages> & {
    /** Availability exactly as in the Offer or room rate. */
    availability: Availability;
  };

const defaultMessages: AvailabilityBadgeMessages = {
  available: 'Available',
  limited: { one: 'Only {count} left', other: 'Only {count} left' },
  limitedUnknown: 'Limited availability',
  onRequest: 'On request',
  soldOut: 'Sold out',
};

/** A text label for an Availability. An unknown status, or a null or undefined `availability`, renders nothing. */
export function AvailabilityBadge({ availability, locale = DEFAULT_LOCALE, messages, className, ...rest }: AvailabilityBadgeProps) {
  const m = mergeMessages(defaultMessages, messages);
  let label: string;
  switch (availability?.status) {
    case 'available':
      label = m.available;
      break;
    case 'limited':
      label = Number.isInteger(availability.remaining) && availability.remaining > 0 ? formatPlural(m.limited, availability.remaining, locale) : m.limitedUnknown;
      break;
    case 'onRequest':
      label = m.onRequest;
      break;
    case 'soldOut':
      label = m.soldOut;
      break;
    default:
      return null;
  }
  return (
    <span {...rest} className={className ? `tui-availability-badge ${className}` : 'tui-availability-badge'} data-status={availability.status}>
      {label}
    </span>
  );
}
