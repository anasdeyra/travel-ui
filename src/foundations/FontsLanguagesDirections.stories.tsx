import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { expectEveryAmountShown, expectFontIndependentLayout } from '../offer/PriceBreakdown/checks';
import { maxContent } from '../offer/PriceBreakdown/fixtures';
import { expectNoOverflow as expectCardFits } from '../offer/FlightOfferCard/checks';
import { maxContent as fullOffer } from '../offer/FlightOfferCard/fixtures';
import { FlightOfferCard, type FlightOfferCardMessages } from '../offer/FlightOfferCard/FlightOfferCard';
import { referenceMessages as cardMessages } from '../offer/FlightOfferCard/messages';
import { referenceMessages as priceMessages } from '../offer/PriceBreakdown/messages';
import { PriceBreakdown } from '../offer/PriceBreakdown/PriceBreakdown';
import { expectNoOverflow as expectTimelineFits } from '../itinerary/ItineraryTimeline/checks';
import { maxContent as longLeg } from '../itinerary/ItineraryTimeline/fixtures';
import { ItineraryTimeline, type ItineraryTimelineMessages } from '../itinerary/ItineraryTimeline/ItineraryTimeline';
import { referenceMessages as timelineMessages } from '../itinerary/ItineraryTimeline/messages';
import { expectNoOverflow as expectFormFits } from '../traveler/TravelerForm/checks';
import { maxOffer, maxValue } from '../traveler/TravelerForm/fixtures';
import { referenceMessages as formMessages } from '../traveler/TravelerForm/messages';
import { TravelerForm } from '../traveler/TravelerForm/TravelerForm';

// These two share no message key. FlightOfferCard reuses some of the timeline's key names, so it gets its own set below.
const referenceMessages = {
  fr: { ...priceMessages.fr, ...timelineMessages.fr },
  de: { ...priceMessages.de, ...timelineMessages.de },
  ar: { ...priceMessages.ar, ...timelineMessages.ar },
  ja: { ...priceMessages.ja, ...timelineMessages.ja },
};

// One component per row of this page: add each new component here with its max-content fixture (docs/dev/typography.md).
const meta = preview.meta({
  title: 'Foundations/Fonts, languages and directions',
  component: PriceBreakdown,
  args: { locale: 'en', ...maxContent },
  parameters: { frame: { width: '20rem', card: true, flush: true }, messages: referenceMessages },
  globals: { audience: 'agent' },
  render: (args) => (
    <>
      <PriceBreakdown {...args} />
      <ItineraryTimeline
        leg={longLeg}
        audience="agent"
        locale={args.locale}
        messages={args.messages as Partial<ItineraryTimelineMessages> | undefined}
        style={{ paddingInline: 'var(--tui-space-4)', marginBlockStart: 'var(--tui-space-4)' }}
      />
      <FlightOfferCard
        offer={fullOffer}
        audience="agent"
        locale={args.locale}
        messages={cardMessages[args.locale as keyof typeof cardMessages] as Partial<FlightOfferCardMessages> | undefined}
        itineraryMessages={timelineMessages[args.locale as keyof typeof timelineMessages]}
        priceMessages={priceMessages[args.locale as keyof typeof priceMessages]}
      />
      <TravelerForm
        offer={maxOffer}
        defaultValue={maxValue}
        onSubmit={() => {}}
        onInfantSeatRequest={() => {}}
        audience="agent"
        locale={args.locale}
        messages={formMessages[args.locale as keyof typeof formMessages]}
        style={{ marginBlockStart: 'var(--tui-space-4)' }}
      />
    </>
  ),
});

/** Layout holds in this font: no overflow, line box unchanged. */
const font = (name: 'roboto' | 'apple' | 'microsoft' | 'open-sans' | 'montserrat' | 'oswald' | 'merriweather') =>
  ({
    globals: { font: name },
    play: async ({ canvasElement }: { canvasElement: HTMLElement }) => {
      await expectFontIndependentLayout(canvasElement);
      await expectTimelineFits(canvasElement);
      await expectCardFits(canvasElement);
      await expectFormFits(canvasElement);
    },
  }) as const;

// An OS font cannot be bundled: it differs per machine, so Chromatic does not snapshot it. The checks still run.
const osFont = { chromatic: { disableSnapshot: true } };

export const Roboto = meta.story(font('roboto'));
export const AppleSystem = meta.story({ ...font('apple'), parameters: osFont });
export const MicrosoftSystem = meta.story({ ...font('microsoft'), parameters: osFont });
export const OpenSans = meta.story(font('open-sans'));
/** Wide, geometric. */
export const Montserrat = meta.story(font('montserrat'));
/** Narrow and tall. */
export const Oswald = meta.story(font('oswald'));
/** Serif: other shapes and x-height. */
export const Merriweather = meta.story(font('merriweather'));

export const English = meta.story({
  play: async ({ canvasElement }) => expectEveryAmountShown(canvasElement, maxContent, 'en'),
});

export const French = meta.story({
  globals: { locale: 'fr' },
  play: async ({ canvasElement }) => {
    await expectEveryAmountShown(canvasElement, maxContent, 'fr');
    await expect(canvasElement.textContent).toContain(referenceMessages.fr.total);
    await expectFormFits(canvasElement);
  },
});

/** Long words. */
export const German = meta.story({
  globals: { locale: 'de' },
  play: async ({ canvasElement }) => {
    await expectEveryAmountShown(canvasElement, maxContent, 'de');
    await expect(canvasElement.textContent).toContain(referenceMessages.de.notIncludedHeading);
    await expectFormFits(canvasElement);
  },
});

/** CJK: no spaces to wrap on. */
export const Japanese = meta.story({
  globals: { locale: 'ja' },
  play: async ({ canvasElement }) => {
    await expectEveryAmountShown(canvasElement, maxContent, 'ja');
    await expect(canvasElement.textContent).toContain(referenceMessages.ja.notIncludedHeading);
    await expectFormFits(canvasElement);
  },
});

/** Right to left, in Arabic: logical CSS mirrors the layout, the text and the digits come from the Arabic message set and `Intl`. */
export const RTLArabic = meta.story({
  name: 'RTL Arabic',
  globals: { dir: 'rtl', locale: 'ar' },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(canvasElement.querySelector('.tui-price-breakdown')!).direction).toBe('rtl');
    await expectEveryAmountShown(canvasElement, maxContent, 'ar');
    await expect(canvasElement.textContent).toContain(referenceMessages.ar.total);
    await expectFormFits(canvasElement);
  },
});
