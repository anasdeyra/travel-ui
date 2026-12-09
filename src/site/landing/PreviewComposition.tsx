import { useState } from 'react';
import { formatMoney } from '@travel-ui/core';

import '../../../.storybook/blocks/blocks.css';
import { AvailabilityBadge } from '../../atoms/AvailabilityBadge/AvailabilityBadge';
import { BaggageAllowance } from '../../atoms/BaggageAllowance/BaggageAllowance';
import { CarrierLogo } from '../../atoms/CarrierLogo/CarrierLogo';
import { DateTime } from '../../atoms/DateTime/DateTime';
import { Duration } from '../../atoms/Duration/Duration';
import { LocationCode } from '../../atoms/LocationCode/LocationCode';
import { Price } from '../../atoms/Price/Price';
import { StopsIndicator } from '../../atoms/StopsIndicator/StopsIndicator';
import { baggage, legs, segments } from '../../fixtures';
import { repriceSteps, type RepriceStep } from './fixtures';
import './landing.css';

const segment = segments.codeshare;
const leg = legs.nonstop;

/** What a screen reader hears after a click: the new price, or that the offer sold out. */
const announce = (step: RepriceStep) => {
  const price = formatMoney(step.price, 'en');
  return step.availability.status === 'soldOut' ? `Sold out. Last price ${price}.` : `Price changed to ${price}.`;
};

/**
 * A flight offer built from the atoms only: the OfferCard (Sprint 6) does not exist yet. Site code, not a library
 * component. "Reprice" is the only trigger: nothing runs on a timer, so there is nothing to pause (WCAG 2.2.2).
 */
export function PreviewComposition() {
  const [index, setIndex] = useState(0);
  const [message, setMessage] = useState('');
  const step = repriceSteps[index]!;

  const reprice = () => {
    const next = (index + 1) % repriceSteps.length;
    setIndex(next);
    setMessage(announce(repriceSteps[next]!));
  };

  return (
    <section className="tui-landing-preview" aria-labelledby="tui-landing-preview-title">
      <p id="tui-landing-preview-title" className="tui-landing-preview__label">
        Preview: <code>OfferCard</code> arrives in Sprint 6. This card uses the atoms only.
      </p>
      <article className="tui-landing-offer" aria-label="Sample flight offer">
        <div className="tui-landing-offer__carrier">
          <CarrierLogo carrier={segment.marketingCarrier} operatingCarrier={segment.operatingCarrier} baseUrl="carriers/" showName />
        </div>
        <div className="tui-landing-offer__route">
          <div className="tui-landing-offer__end">
            <LocationCode location={segment.departure.location} className="tui-landing-offer__code" />
            <DateTime value={segment.departure.time} />
          </div>
          <div className="tui-landing-offer__trip">
            <Duration value={leg.duration} />
            <StopsIndicator leg={leg} />
          </div>
          <div className="tui-landing-offer__end">
            <LocationCode location={segment.arrival.location} className="tui-landing-offer__code" />
            <DateTime value={segment.arrival.time} relativeTo={segment.departure.time} />
          </div>
        </div>
        <BaggageAllowance allowance={baggage.standard} />
        <div className="tui-landing-offer__footer">
          <AvailabilityBadge availability={step.availability} />
          <Price value={step.price} previous={step.previous} className="tui-landing-offer__price" />
        </div>
      </article>
      <button type="button" className="tui-landing-reprice" onClick={reprice}>
        Reprice
      </button>
      <span role="status" className="tui-docs-sr-only">
        {message}
      </span>
    </section>
  );
}
