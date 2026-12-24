/**
 * Carrier code and flight number for display: the number is padded to 4 digits ("UA 32" reads "UA 0032").
 * An operational suffix letter is kept. A number that is not digits shows as sent.
 */
export function formatFlightNumber(carrierCode: string, flightNumber: string): string {
  const [, digits, suffix = ''] = /^(\d{1,4})([A-Z])?$/.exec(flightNumber) ?? [];
  return `${carrierCode} ${digits === undefined ? flightNumber : digits.padStart(4, '0') + suffix}`;
}
