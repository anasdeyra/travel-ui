import type { ComponentPropsWithoutRef } from 'react';
import { DEFAULT_LOCALE, formatMoney, mergeMessages } from '@travel-ui/core';
import type { LocaleProps, Money } from '@travel-ui/core';

import './Price.css';

export interface PriceMessages {
  unavailable: string;
  previous: string;
  expired: string;
}

const defaultMessages: PriceMessages = {
  unavailable: 'Price unavailable',
  previous: 'Previous price',
  expired: 'Expired',
};

export type PriceProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> &
  LocaleProps<PriceMessages> & {
    /** Money as the provider sent it. Undefined = no price yet. */
    value: Money | undefined;
    /** Price before a promotion or repricing (Offer.previousPrice). Shown struck through. */
    previous?: Money | undefined;
    /** The offer expired: price shown muted with the expired label. */
    expired?: boolean | undefined;
  };

/** Renders Money exactly as sent. Invalid or missing data renders the "unavailable" text and never throws. */
export function Price({ value, previous, expired, locale = DEFAULT_LOCALE, messages, className, ...rest }: PriceProps) {
  const text = mergeMessages(defaultMessages, messages);
  const current = value ? formatMoney(value, locale) : undefined;
  const before = previous ? formatMoney(previous, locale) : undefined;
  if (current === undefined) {
    return (
      <span {...rest} className={['tui-price', 'tui-price--unavailable', className].filter(Boolean).join(' ')}>
        {text.unavailable}
      </span>
    );
  }
  return (
    <span
      {...rest}
      className={['tui-price', className].filter(Boolean).join(' ')}
      data-expired={expired ? '' : undefined}
    >
      {before ? (
        <s className="tui-price__previous">
          <span className="tui-visually-hidden">{text.previous} </span>
          {before}
        </s>
      ) : null}
      {before ? ' ' : null}
      <span className="tui-price__value">{current}</span>
      {expired ? (
        <>
          {' '}
          <span className="tui-price__expired">{text.expired}</span>
        </>
      ) : null}
    </span>
  );
}
