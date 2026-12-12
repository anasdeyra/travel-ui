'use client';

import { compareMoney, DEFAULT_LOCALE, elapsedMinutes, formatPlural, mergeMessages, parseIsoDuration } from '@travel-ui/core';
import type { FilterGroup, FlightOffer, LocaleProps } from '@travel-ui/core';
import { memo, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef, FocusEvent, KeyboardEvent } from 'react';

import { OfferCard } from '../../molecules/OfferCard/OfferCard';
import type { OfferCardMessages } from '../../molecules/OfferCard/OfferCard';
import { FilterChips } from '../FilterChips/FilterChips';
import type { FilterChipsMessages } from '../FilterChips/FilterChips';
import './ResultsList.css';

export type ResultsSort = 'recommended' | 'price' | 'duration';

/** One flat set: the keys of OfferCard and FilterChips (`results` and `loading` among them), plus the sort and empty texts. */
export type ResultsListMessages = OfferCardMessages &
  FilterChipsMessages & {
    /** Legend of the sort group. */
    sortBy: string;
    /** Sort option: the order the provider sent. */
    sortRecommended: string;
    /** Sort option: lowest price first. */
    sortCheapest: string;
    /** Sort option: shortest total duration first. */
    sortFastest: string;
    /** Shown under "No results" when the list is empty and not loading. */
    noResultsHint: string;
  };

export type ResultsListProps = Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'onChange' | 'defaultValue'> &
  LocaleProps<ResultsListMessages> & {
    /** The Offers to show, already filtered by the consumer. */
    offers: readonly FlightOffer[];
    /** The current instant (ISO 8601 with offset or Z), passed to every OfferCard. */
    now?: string | undefined;
    /** No offers yet: three placeholder cards. With offers: they stay, and the list is `aria-busy`. */
    loading?: boolean | undefined;
    /** Sort order (controlled). */
    sort?: ResultsSort | undefined;
    /** Sort order (uncontrolled start). Default 'recommended'. */
    defaultSort?: ResultsSort | undefined;
    onSortChange?: ((sort: ResultsSort) => void) | undefined;
    /** Filter groups: renders FilterChips (without its own region). The consumer filters and sends back `offers`. */
    filters?: readonly FilterGroup[] | undefined;
    filterValue?: readonly string[] | undefined;
    defaultFilterValue?: readonly string[] | undefined;
    onFilterChange?: ((ids: readonly string[]) => void) | undefined;
    /** Renders the Select button on every card. */
    onSelectOffer?: ((offer: FlightOffer) => void) | undefined;
    /** The picked Offer: `selected` on that card, `selected={false}` on the others. */
    selectedOfferId?: string | undefined;
    /** Where the logo files are served, passed to every OfferCard. Default '/carriers/'. */
    logoBaseUrl?: string | undefined;
  };

const defaultMessages = {
  sortBy: 'Sort by',
  sortRecommended: 'Recommended',
  sortCheapest: 'Cheapest',
  sortFastest: 'Fastest',
  noResultsHint: 'Try removing a filter',
  results: { '=0': 'No results', one: '{count} result', other: '{count} results' },
  loading: 'Loading…',
} satisfies Partial<ResultsListMessages>;

const SORTS = [
  ['recommended', 'sortRecommended'],
  ['price', 'sortCheapest'],
  ['duration', 'sortFastest'],
] as const satisfies readonly (readonly [ResultsSort, keyof ResultsListMessages])[];

// PURE: a module-scope call would otherwise keep OfferCard (and everything it imports) in every bundle that imports the package.
const Card = /*#__PURE__*/ memo(OfferCard);

function totalMinutes(offer: FlightOffer): number | undefined {
  let sum = 0;
  for (const leg of offer.legs) {
    const first = leg.segments[0];
    const last = leg.segments[leg.segments.length - 1];
    const minutes = (leg.duration ? parseIsoDuration(leg.duration) : undefined) ?? (last ? elapsedMinutes(first.departure.time, last.arrival.time) : undefined);
    if (minutes === undefined) return undefined;
    sum += minutes;
  }
  return sum;
}

/** Stable. Price: the first Offer's currency first, other currencies after, in received order (nothing is converted). Duration: unknown last. */
function sortOffers(offers: readonly FlightOffer[], sort: ResultsSort): readonly FlightOffer[] {
  if (sort === 'recommended') return offers;
  if (sort === 'price') {
    const currency = offers[0]?.price.currency;
    const same = (o: FlightOffer) => o.price.currency === currency;
    return [...offers].sort((a, b) => (same(a) === same(b) ? (same(a) ? (compareMoney(a.price, b.price) ?? 0) : 0) : same(a) ? -1 : 1));
  }
  const minutes = new Map(offers.map((o) => [o, totalMinutes(o)]));
  return [...offers].sort((a, b) => (minutes.get(a) ?? Infinity) - (minutes.get(b) ?? Infinity) || 0);
}

const CARDS = ':scope > [data-offer-id]';
const set = (el: HTMLElement, name: string, value: string) => el.getAttribute(name) !== value && el.setAttribute(name, value);
const TABBABLE = 'summary, button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
/** Roving tabindex: only the active card, and its own controls, are tab stops. Always re-queried: controls can appear after the first render. */
function rove(card: HTMLElement, on: boolean) {
  set(card, 'tabindex', on ? '0' : '-1');
  if (on) {
    card.querySelectorAll<HTMLElement>('[data-roved]').forEach((el) => {
      const original = el.dataset['roved']!;
      if (original) el.setAttribute('tabindex', original);
      else el.removeAttribute('tabindex');
      delete el.dataset['roved'];
    });
  } else {
    card.querySelectorAll<HTMLElement>(TABBABLE).forEach((el) => {
      if (el.dataset['roved'] !== undefined) return; // already parked: keep the original value
      el.dataset['roved'] = el.getAttribute('tabindex') ?? '';
      el.tabIndex = -1;
    });
  }
}
const NAV = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 } as const;

/**
 * Offers as a feed: sort (recommended, cheapest, fastest), consumer-side filters through FilterChips, an announced result count,
 * a roving keyboard model that survives a sort, and a transform-only reorder animation. It filters nothing and reads no clock.
 */
export function ResultsList({
  offers,
  now,
  loading,
  sort,
  defaultSort = 'recommended',
  onSortChange,
  filters,
  filterValue,
  defaultFilterValue,
  onFilterChange,
  onSelectOffer,
  selectedOfferId,
  logoBaseUrl,
  locale = DEFAULT_LOCALE,
  messages,
  className,
  ...rest
}: ResultsListProps) {
  const m = mergeMessages({ ...defaultMessages } as ResultsListMessages, messages);
  const name = useId();
  const [innerSort, setInnerSort] = useState<ResultsSort>(defaultSort);
  const current = sort ?? innerSort;
  const sorted = useMemo(() => sortOffers(offers, current), [offers, current]);
  const feed = useRef<HTMLDivElement>(null);
  const active = useRef<string | undefined>(undefined);
  const before = useRef<{ sort: ResultsSort; tops: Map<string, number> } | undefined>(undefined);
  const focused = useRef<HTMLElement | undefined>(undefined);
  const empty = !loading && offers.length === 0;

  const changeSort = (next: ResultsSort) => {
    const root = feed.current;
    if (root) {
      // Read every position in one pass, before React reorders the nodes. Relative to the feed, so a scroll does not matter.
      const top = root.getBoundingClientRect().top;
      const tops = new Map(Array.from(root.querySelectorAll<HTMLElement>(CARDS), (c): [string, number] => [c.dataset['offerId']!, c.getBoundingClientRect().top - top]));
      before.current = { sort: next, tops };
    }
    if (sort === undefined) setInnerSort(next);
    onSortChange?.(next);
  };

  useLayoutEffect(() => {
    const root = feed.current;
    if (!root) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>(CARDS));
    const activeId = cards.some((c) => c.dataset['offerId'] === active.current) ? active.current : cards[0]?.dataset['offerId'];
    const old = before.current;
    before.current = undefined;
    active.current = activeId;
    // A filter removed the focused card: focus fell to <body>. Hand it to the new active card.
    if (focused.current && !focused.current.isConnected && (!document.activeElement || document.activeElement === document.body)) {
      focused.current = undefined;
      cards.find((c) => c.dataset['offerId'] === activeId)?.focus();
    }
    cards.forEach((c, i) => {
      set(c, 'aria-posinset', String(i + 1));
      set(c, 'aria-setsize', String(cards.length));
      rove(c, c.dataset['offerId'] === activeId);
    });
    // A controlled parent may ignore onSortChange: then no reorder is coming, and the snapshot must not animate a later render.
    if (!old || old.sort !== current) return;
    // FLIP: all reads first, then all writes, so 200 cards cost one layout. Only cards that start or end on screen move:
    // an off-screen card has nothing to show, and animating 200 at once costs more than the 100 ms budget.
    const top = root.getBoundingClientRect().top;
    const rects = cards.map((c) => c.getBoundingClientRect());
    const onScreen = (y: number, h: number) => y + h > 0 && y < window.innerHeight;
    const moved = cards.filter((c, i) => {
      const rect = rects[i]!;
      const delta = (old.tops.get(c.dataset['offerId']!) ?? 0) - (rect.top - top);
      if (!delta || !(onScreen(rect.top, rect.height) || onScreen(rect.top + delta, rect.height))) return false;
      c.style.transition = 'none';
      c.style.transform = `translateY(${delta}px)`;
      return true;
    });
    requestAnimationFrame(() => {
      void root.offsetHeight;
      moved.forEach((c) => {
        c.style.transition = '';
        c.style.transform = '';
      });
    });
  });

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const card = event.target as HTMLElement;
    if (card.parentElement !== event.currentTarget || !card.matches('[data-offer-id]')) return;
    const cards = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(CARDS));
    const last = cards.length - 1;
    const index = cards.indexOf(card);
    const key = event.key;
    const target = key === 'Home' ? 0 : key === 'End' ? last : key in NAV ? index + NAV[key as keyof typeof NAV] : undefined;
    if (target === undefined) return;
    event.preventDefault();
    cards[Math.min(Math.max(target, 0), last)]?.focus();
  };

  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const card = (event.target as HTMLElement).closest<HTMLElement>('[data-offer-id]');
    if (!card || card.parentElement !== event.currentTarget) return;
    active.current = card.dataset['offerId'];
    focused.current = card;
    event.currentTarget.querySelectorAll<HTMLElement>(CARDS).forEach((c) => rove(c, c === card));
  };

  return (
    <div {...rest} className={className ? `tui-results-list ${className}` : 'tui-results-list'}>
      <fieldset className="tui-results-list__sort">
        <legend className="tui-results-list__legend">{m.sortBy}</legend>
        <div className="tui-results-list__options">
          {SORTS.map(([value, key]) => (
            <label key={value} className="tui-results-list__option">
              <input type="radio" name={name} className="tui-results-list__radio" checked={current === value} onChange={() => changeSort(value)} />
              {m[key]}
            </label>
          ))}
        </div>
      </fieldset>
      {filters ? (
        <FilterChips
          groups={filters}
          value={filterValue}
          defaultValue={defaultFilterValue}
          onChange={onFilterChange}
          locale={locale}
          {...(messages ? { messages } : {})}
        />
      ) : null}
      <p className="tui-results-list__status" role="status">
        {loading ? m.loading : formatPlural(m.results, offers.length, locale)}
      </p>
      {empty ? <p className="tui-results-list__hint">{m.noResultsHint}</p> : null}
      <div ref={feed} role={loading || offers.length ? 'feed' : undefined} aria-busy={loading ? 'true' : 'false'} className="tui-results-list__feed" onKeyDown={onKeyDown} onFocus={onFocus}>
        {loading && offers.length === 0
          ? [0, 1, 2].map((i) => <OfferCard key={i} loading locale={locale} {...(messages ? { messages } : {})} />)
          : sorted.map((offer) => (
              <Card
                key={offer.id}
                data-offer-id={offer.id}
                offer={offer}
                now={now}
                onSelectOffer={onSelectOffer}
                selected={selectedOfferId === undefined ? undefined : offer.id === selectedOfferId}
                logoBaseUrl={logoBaseUrl}
                locale={locale}
                {...(messages ? { messages } : {})}
              />
            ))}
      </div>
    </div>
  );
}
