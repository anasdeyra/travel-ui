import type { ComponentProps } from 'react';

import './controls.css';

/** The variants, the loudest first. React Aria's own buttons (calendar arrows, steppers) take the class alone. */
export const BUTTONS = {
  /** The one main action of a component. */
  primary: 'tui-primary',
  /** The way on inside a component, such as the next Traveler. */
  subtle: 'tui-subtle',
  /** An action beside those, such as closing a popover. */
  outline: 'tui-button',
  /** A small action in a sentence or under a field. */
  link: 'tui-link',
  /** An icon alone. It needs an `aria-label`. */
  icon: 'tui-round',
} as const;
export type ButtonVariant = keyof typeof BUTTONS;

export function Button({ variant, className, ...props }: ComponentProps<'button'> & { variant: ButtonVariant }) {
  return <button type="button" {...props} className={className ? `${BUTTONS[variant]} ${className}` : BUTTONS[variant]} />;
}
