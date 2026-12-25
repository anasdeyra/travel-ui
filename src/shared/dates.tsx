/**
 * Date and time controls (ADR 0013). Values go in and out as ISO 8601 strings ('2027-01-12', '06:00'):
 * no date object crosses a component's props. `PopoverHost` sets the locale.
 */
import { useContext, useEffect, useId, useRef, useState } from 'react';
import { GregorianCalendar, parseDate, parseTime, toCalendar, type DateValue } from '@internationalized/date';
import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  DateField,
  DateInput,
  DateSegment,
  Dialog,
  DialogTrigger,
  Group,
  Heading,
  RangeCalendar,
  RangeCalendarStateContext,
  TimeField,
} from 'react-aria-components';
import { isIsoDate, type IsoDate } from '@travel-ui/core';

import { FieldError, Overlay, describedBy } from './controls';
import { Icon } from './Icon';

const toDate = (iso: string | undefined) => (iso && isIsoDate(iso) ? parseDate(iso) : null);
const toIso = (date: DateValue | null) => (date ? toCalendar(date, new GregorianCalendar()).toString().slice(0, 10) : '');

/** One date, typed by part (day, month, year) in the locale's order. */
export interface DatePart {
  label: string;
  value: IsoDate | '';
  invalid?: boolean;
  onChange: (value: IsoDate | '') => void;
}

function Segments({ part, errorId }: { part: DatePart; errorId?: string | undefined }) {
  return (
    <DateField
      className="tui-date"
      aria-label={part.label}
      {...describedBy(errorId)}
      value={toDate(part.value)}
      onChange={(date) => part.onChange(toIso(date))}
      isInvalid={part.invalid ?? false}
      shouldForceLeadingZeros
    >
      <DateInput className="tui-parts">{(segment) => <DateSegment segment={segment} className="tui-part" />}</DateInput>
    </DateField>
  );
}

function Month({ offset, today }: { offset: number; today: IsoDate | undefined }) {
  return (
    <CalendarGrid offset={{ months: offset }} className="tui-grid">
      <CalendarGridHeader>{(day) => <CalendarHeaderCell>{day}</CalendarHeaderCell>}</CalendarGridHeader>
      <CalendarGridBody>{(date) => <CalendarCell date={date} className={toIso(date) === today ? 'tui-day tui-day-today' : 'tui-day'} />}</CalendarGridBody>
    </CalendarGrid>
  );
}

function CalendarBody({ months, today }: { months: number; today: IsoDate | undefined }) {
  return (
    <>
      <header className="tui-calendar-header">
        <Button slot="previous" className="tui-round">
          <Icon name="previous" />
        </Button>
        <Heading />
        <Button slot="next" className="tui-round">
          <Icon name="next" />
        </Button>
      </header>
      <div className="tui-months">
        {Array.from({ length: months }, (_, i) => (
          <Month key={i} offset={i} today={today} />
        ))}
      </div>
    </>
  );
}

/** The first press of a range is already the start date, also when the calendar closes before the second. */
function AnchorWatch({ onAnchor }: { onAnchor: (date: IsoDate) => void }) {
  const anchor = toIso(useContext(RangeCalendarStateContext)?.anchorDate ?? null);
  useEffect(() => {
    if (anchor) onAnchor(anchor);
  }, [anchor]);
  return null;
}

/**
 * A date, or a departure and return pair, with a calendar. Typing works without opening it.
 * `onRange` makes it a range: two parts, one range calendar.
 */
export function DateBox({
  label,
  name,
  openLabel,
  parts,
  onRange,
  min,
  today,
  error,
}: {
  label: string;
  /** Names the field and its calendar aloud, when the visible label is not enough. */
  name?: string | undefined;
  openLabel: string;
  parts: readonly [DatePart] | readonly [DatePart, DatePart];
  onRange?: ((start: IsoDate, end: IsoDate | '') => void) | undefined;
  /** Earlier days cannot be picked. */
  min?: IsoDate | undefined;
  today?: IsoDate | undefined;
  error?: string | undefined;
}) {
  const errorId = useId();
  const field = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [start, end] = [parts[0].value, parts[1]?.value];
  const minValue = toDate(min);
  const focus = toDate(start) ?? toDate(today) ?? undefined;
  // Read when the calendar opens, in the browser.
  const months = () => (window.matchMedia('(min-width: 40rem)').matches ? 2 : 1);
  return (
    <div className="tui-field">
      <span className="tui-label" aria-hidden="true">
        {label}
      </span>
      <Group ref={field} className="tui-input tui-dates" aria-label={name ?? label} isInvalid={Boolean(error)}>
        {/* The dates wrap among themselves where narrow: the calendar button stays beside them. */}
        <div className="tui-date-parts">
          <Segments part={parts[0]} errorId={error ? errorId : undefined} />
          {parts[1] ? (
            // The dash wraps with the date it leads to.
            <div className="tui-date-end">
              <span className="tui-date-dash" aria-hidden="true">
                –
              </span>
              <Segments part={parts[1]} errorId={error ? errorId : undefined} />
            </div>
          ) : null}
        </div>
        <DialogTrigger isOpen={open} onOpenChange={setOpen}>
          <Button className="tui-round tui-open-calendar" aria-label={openLabel}>
            <Icon name="calendar" />
          </Button>
          <Overlay triggerRef={field} className="tui-calendar">
            <Dialog className="tui-dialog" aria-label={name ?? label}>
              {onRange ? (
                <RangeCalendar
                  aria-label={name ?? label}
                  autoFocus
                  visibleDuration={{ months: months() }}
                  value={toDate(start) && toDate(end) && end! >= start ? { start: toDate(start)!, end: toDate(end)! } : null}
                  {...(focus && { defaultFocusedValue: focus })}
                  {...(minValue && { minValue })}
                  commitBehavior="reset"
                  onChange={(range) => {
                    if (!range) return;
                    onRange(toIso(range.start), toIso(range.end));
                    setOpen(false);
                  }}
                >
                  <CalendarBody months={months()} today={today} />
                  <AnchorWatch onAnchor={(date) => onRange(date, '')} />
                </RangeCalendar>
              ) : (
                <Calendar
                  className="tui-single"
                  aria-label={name ?? label}
                  autoFocus
                  value={toDate(start)}
                  {...(focus && { defaultFocusedValue: focus })}
                  {...(minValue && { minValue })}
                  onChange={(date) => {
                    parts[0].onChange(toIso(date));
                    setOpen(false);
                  }}
                >
                  <CalendarBody months={1} today={today} />
                </Calendar>
              )}
            </Dialog>
          </Overlay>
        </DialogTrigger>
      </Group>
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}

/** A clock time typed by part, in the locale's 12 or 24 hours. */
export function TimeBox({ label, name, value, onChange }: { label: string; name: string; value: string; onChange: (value: string) => void }) {
  return (
    <TimeField className="tui-field" aria-label={name} shouldForceLeadingZeros value={value ? parseTime(value) : null} onChange={(time) => onChange(time ? time.toString().slice(0, 5) : '')}>
      <span className="tui-label" aria-hidden="true">
        {label}
      </span>
      <DateInput className="tui-input tui-parts">{(segment) => <DateSegment segment={segment} className="tui-part" />}</DateInput>
    </TimeField>
  );
}
