/** Who sees the component (ADR 0012). Changes wording and technical fields, never values. */
export type Audience = 'agent' | 'traveler';

/** Props every component accepts (FR-U1). Default: `traveler`. */
export interface AudienceProps {
  audience?: Audience | undefined;
}
