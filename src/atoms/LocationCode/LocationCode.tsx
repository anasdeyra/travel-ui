import type { ComponentPropsWithoutRef } from 'react';

import type { Location } from '@travel-ui/core';

import './LocationCode.css';

export type LocationCodeProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> & {
  /** Normalized Location. Only `iataCode` is required. */
  location: Location;
};

/** Spoken name of a Location: its name, else its city, else the code spelled out letter by letter. */
export function locationName(location: Location): string {
  const code = location.iataCode.trim().toUpperCase();
  // Spelled out so screen readers read a code letter by letter instead of as a word.
  return location.name?.trim() || location.cityName?.trim() || Array.from(code).join(' ');
}

export function LocationCode({ location, className, ...rest }: LocationCodeProps) {
  const code = location.iataCode.trim().toUpperCase();
  if (!code) return null;
  const spoken = locationName(location);
  return (
    <span {...rest} translate="no" className={className ? `tui-location-code ${className}` : 'tui-location-code'}>
      <span aria-hidden="true">{code}</span>
      <span className="tui-visually-hidden">{spoken}</span>
    </span>
  );
}
