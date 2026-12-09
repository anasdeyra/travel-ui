import { DEFAULT_LOCALE, formatMessage, mergeMessages } from '@travel-ui/core';
import type { Carrier, LocaleProps } from '@travel-ui/core';
import type { ComponentPropsWithoutRef } from 'react';

import { carrierCodes, carrierDarkCodes, carrierTileCodes } from './carrierCodes';
import './CarrierLogo.css';

export interface CarrierLogoMessages {
  /** Codeshare line, e.g. "Operated by {carrier}". */
  operatedBy: string;
}

export type CarrierLogoProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> &
  LocaleProps<CarrierLogoMessages> & {
    /** Marketing carrier. */
    carrier: Carrier;
    /** Operating carrier of a Codeshare; ignored when its code equals `carrier.iataCode`. */
    operatingCarrier?: Carrier | undefined;
    /** Show the carrier name next to the mark. The name is then visible text and the only accessible name. */
    showName?: boolean | undefined;
    /** Where the logo files are served. Default '/carriers/'. Must end with '/'. */
    baseUrl?: string | undefined;
  };

const defaultMessages: CarrierLogoMessages = {
  operatedBy: 'Operated by {carrier}',
};

const codeOf = (carrier: Carrier) => carrier.iataCode.trim().toUpperCase();
const nameOf = (carrier: Carrier) => carrier.name?.trim();

/**
 * Airline mark from a Normalized Carrier, with one accessible name. The dark variant (or a light tile)
 * follows the used colour scheme in CSS only (ADR 0005). Unknown codes show a text fallback.
 * An empty `iataCode` renders nothing and never throws.
 */
export function CarrierLogo({
  carrier,
  operatingCarrier,
  showName,
  baseUrl = '/carriers/',
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: CarrierLogoProps) {
  const code = codeOf(carrier);
  if (!code) return null;
  const operatingCode = operatingCarrier ? codeOf(operatingCarrier) : '';
  const m = mergeMessages(defaultMessages, messages);
  const kind = carrierDarkCodes.has(code) ? 'swap' : carrierTileCodes.has(code) ? 'tile' : 'same';
  // Both images are decorative: the one name lives in a span, so a CSS failure never announces it twice.
  const img = (variant: 'light' | 'dark') => (
    <img
      className={`tui-carrier-logo__img tui-carrier-logo__img--${variant}`}
      src={`${baseUrl}${code}${variant === 'dark' ? '-dark' : ''}.svg`}
      alt=""
      width={24}
      height={24}
      loading="lazy"
      decoding="async"
    />
  );
  return (
    <span {...rest} className={className ? `tui-carrier-logo ${className}` : 'tui-carrier-logo'}>
      {carrierCodes.has(code) ? (
        <span
          className={kind === 'same' ? 'tui-carrier-logo__mark' : `tui-carrier-logo__mark tui-carrier-logo__mark--${kind}`}
          translate="no"
        >
          {img('light')}
          {kind === 'swap' ? img('dark') : null}
        </span>
      ) : (
        <span className="tui-carrier-logo__fallback" aria-hidden="true" translate="no">
          {code}
        </span>
      )}
      {showName ? (
        // data-tui-name: this visible name is also the spoken name of the aria-hidden code fallback.
        <span className="tui-carrier-logo__name" translate="no" data-tui-name="">
          {nameOf(carrier) || code}
        </span>
      ) : (
        <span className="tui-visually-hidden" translate="no">
          {nameOf(carrier) || Array.from(code).join(' ')}
        </span>
      )}
      {operatingCarrier && operatingCode && operatingCode !== code ? (
        <span className="tui-carrier-logo__operated">
          {formatMessage(m.operatedBy, { carrier: nameOf(operatingCarrier) || operatingCode }, locale)}
        </span>
      ) : null}
    </span>
  );
}
