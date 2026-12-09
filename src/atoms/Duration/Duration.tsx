import type { ComponentPropsWithoutRef } from 'react';

import { DEFAULT_LOCALE, formatDuration, parseIsoDuration, type IsoDuration } from '@travel-ui/core';

import './Duration.css';

export type DurationProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> & {
  /** ISO 8601 duration exactly as the provider sent it, e.g. `PT6H15M`. */
  value: IsoDuration;
  /** BCP 47 tag. Default `en`. Every string comes from `Intl`, so there is no `messages` prop. */
  locale?: string | undefined;
};

export function Duration({ value, locale = DEFAULT_LOCALE, className, ...rest }: DurationProps) {
  const minutes = parseIsoDuration(value);
  if (minutes === undefined) return null;
  return (
    <span {...rest} className={className ? `tui-duration ${className}` : 'tui-duration'}>
      <time dateTime={value} aria-hidden="true">
        {formatDuration(minutes, locale, 'narrow')}
      </time>
      <span className="tui-visually-hidden">{formatDuration(minutes, locale, 'long')}</span>
    </span>
  );
}
