import { useState } from 'react';

import '../../../.storybook/blocks/blocks.css';
import { OfferCard } from '../../molecules/OfferCard/OfferCard';
import { repriceSteps } from './fixtures';
import './landing.css';

/**
 * The real OfferCard, stepped through a bookable, a repriced and a sold-out Offer (FR-D2). Site code, not a library
 * component. "Reprice" is the only trigger: nothing runs on a timer, so there is nothing to pause (WCAG 2.2.2). The
 * card owns the one live region, so a reprice is announced once.
 */
export function PreviewComposition() {
  const [index, setIndex] = useState(0);

  return (
    <section className="tui-landing-preview" aria-labelledby="tui-landing-preview-title">
      <p id="tui-landing-preview-title" className="tui-landing-preview__label">
        Preview: the real <code>OfferCard</code>, repriced by hand.
      </p>
      <OfferCard offer={repriceSteps[index]!} logoBaseUrl="carriers/" aria-label="Sample flight offer" />
      <button type="button" className="tui-landing-reprice" onClick={() => setIndex((index + 1) % repriceSteps.length)}>
        Reprice
      </button>
    </section>
  );
}
