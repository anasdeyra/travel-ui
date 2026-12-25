import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import type { FlightOffer } from '@travel-ui/core';

import preview from '../../../.storybook/preview';
import { TravelerForm } from './TravelerForm';
import { expectNoOverflow } from './checks';
import { alex, clients, complete, domestic, family, household, infantWithSeat, maxOffer, maxValue, twoInfants, wrong } from './fixtures';

const meta = preview.meta({
  title: 'Traveler/TravelerForm',
  component: TravelerForm,
  tags: ['status:accepted'],
  args: { locale: 'en', offer: family, onSubmit: fn() },
  // Real use: the main column of a checkout page. The form draws its own cards.
  parameters: { audience: true, frame: { width: '44rem' } },
});

const hidden = { tags: ['!dev', '!autodocs'] };

/** One Traveler's section, by the name on its row. */
const section = (canvasElement: HTMLElement, name: string | RegExp) =>
  within(canvasElement).getByRole('heading', { name, hidden: true }).closest<HTMLDetailsElement>('details')!;
const fill = async (scope: ReturnType<typeof within>, values: Record<string, string>) => {
  for (const [label, text] of Object.entries(values)) {
    const input = scope.getByLabelText(new RegExp(`^${label}`));
    await userEvent.clear(input);
    await userEvent.type(input, text);
  }
  await userEvent.tab();
};
/** A Traveler's whole row: the accordion and the search button on its title. */
const row = (canvasElement: HTMLElement, name: string | RegExp) => section(canvasElement, name).parentElement!;
/** A shared menu: its button is named by the value it shows, then its label. */
const menu = (scope: HTMLElement, label: RegExp) => within(scope).getByRole('button', { name: label });
/** Lists open at the end of the form, outside the row that asked for them. */
const choose = async (canvasElement: HTMLElement, select: HTMLElement, option: string | RegExp) => {
  await userEvent.click(select);
  await userEvent.click(within(canvasElement).getByRole('option', { name: option }));
};
/** Opens the extra whose chip starts with this. */
const openChip = (scope: HTMLElement, name: RegExp) => userEvent.click(within(scope).getByRole('button', { name }));

/** A guest: everything is typed by hand. One Traveler at a time. */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    await expect(section(canvasElement, 'Adult 1').open).toBe(true);
    await expect(section(canvasElement, 'Adult 2').open).toBe(false);
    // The country code starts filled in, from the country of departure.
    await expect(canvasElement.querySelector('.tui-tf-contact .tui-tf-calling input')).toHaveValue('FR +33');
    // Nobody is told off before they type.
    await expect(canvasElement.querySelector('[aria-invalid], [data-invalid]')).toBeNull();
  },
});

/** Signed in: search the Saved travelers, and one pick fills a whole Traveler. */
export const Traveler = meta.story({
  args: { audience: 'traveler', savedTravelers: household },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(within(row(canvasElement, 'Adult 1')).getByRole('button', { name: 'Choose a saved traveler' }));
    await expect(canvas.getByRole('option', { name: /^Alex Example/ })).toBeVisible();
    // Only people whose age fits the fare, and a passport that runs out too early says so.
    await expect(canvas.queryByRole('option', { name: /^Sam Example/ })).toBeNull();
    await expect(canvas.getByRole('option', { name: /^Kim Sample.*expires before the trip ends/ })).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect(section(canvasElement, 'Child 1').open).toBe(false);
  },
});

/** Every row closed, codes first. */
export const Agent = meta.story({
  args: { audience: 'agent', savedTravelers: clients },
  parameters: { frame: { width: '64rem' } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('details.tui-tf-traveler[open]')).toHaveLength(0);
    await expect(within(canvasElement).getByRole('heading', { name: 'ADT Adult 1' })).toBeVisible();
    await expect(within(row(canvasElement, 'ADT Adult 1')).getByRole('button', { name: 'Find a client' })).toBeVisible();
  },
});

/** One country, any ID: the passport is optional, so it moves to an extra. */
export const NoPassportNeeded = meta.story({
  args: { offer: domestic },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('As shown on the ID used to travel')).toBeVisible();
    await expect(canvas.getByText('Travel documents')).toBeVisible();
    await expect(canvas.getByLabelText(/^Passport number/)).not.toBeVisible();
  },
});

/** Each closed row names the pairing, and the open one can change it. */
export const LapInfants = meta.story({
  args: { offer: twoInfants, onInfantSeatRequest: fn() },
  play: async ({ canvasElement }) => {
    // The infant's row says it. The adult's does not.
    await expect(section(canvasElement, 'Alex Example').querySelector('.tui-tf-lap')).toBeNull();
    await expect(section(canvasElement, 'Noor Example')).toHaveTextContent('On Alex’s lap');
    await expect(section(canvasElement, 'Milo Example')).toHaveTextContent('On Robin’s lap');
    await expect(within(section(canvasElement, 'Alex Example')).getByLabelText(/Infant on Alex’s lap/)).toHaveTextContent('Noor');
  },
});

export const InfantOwnSeat = meta.story({
  args: { offer: infantWithSeat, onInfantSeatRequest: fn() },
  play: async ({ canvasElement }) => {
    await expect(section(canvasElement, 'Milo Example')).toHaveTextContent('Own seat');
    await expect(section(canvasElement, 'Robin Example').querySelector('.tui-tf-lap')).toBeNull();
  },
});

/** Back from a later step: everyone is ready, so every row is closed and says who it is. */
export const Complete = meta.story({
  args: { defaultValue: complete, savedTravelers: household },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('4 of 4 travelers ready')).toBeVisible();
    await expect(section(canvasElement, 'Alex Example')).toHaveTextContent('Born March 27, 1988');
    await expect(section(canvasElement, 'Alex Example')).toHaveTextContent('Passport ending 567');
  },
});

/** An expired passport, a teenager on a child fare, an infant who turns 2 on the way, and a short phone number. */
export const DetailsToCheck = meta.story({
  args: { defaultValue: wrong },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Expires before January 20, 2027. Use a renewed document.')).toBeVisible();
    await expect(section(canvasElement, 'Sam Example')).toHaveTextContent('1 detail to check');
    await expect(section(canvasElement, 'Robin Example')).toHaveTextContent('Ready');
  },
});

/** Most content: six Travelers, long names, every extra filled. */
export const MaxContent = meta.story({
  args: { offer: maxOffer, defaultValue: maxValue, savedTravelers: clients, onInfantSeatRequest: fn() },
  globals: { audience: 'agent' },
  play: async ({ canvasElement }) => expectNoOverflow(canvasElement),
});

/** Most content at phone width. */
export const Mobile = meta.story({
  args: { offer: maxOffer, defaultValue: maxValue, savedTravelers: clients, onInfantSeatRequest: fn() },
  parameters: { frame: { width: '20rem' } },
  globals: { audience: 'traveler' },
  play: async ({ canvasElement }) => {
    await expectNoOverflow(canvasElement);
    // A long Name on ticket is clipped inside each name: the slash and the title stay.
    const ticket = canvasElement.querySelector<HTMLElement>('.tui-tf-traveler[open] .tui-tf-chip-name')!;
    await expect(ticket).toHaveTextContent(/FEATHERSTONEHAUGH.*\/MAXIMILIANA.* MR$/);
    for (const name of ticket.children) await expect(name.scrollWidth).toBeGreaterThan(name.clientWidth);
    await expect(ticket.scrollWidth).toBeLessThanOrEqual(ticket.clientWidth);
    for (const input of canvasElement.querySelectorAll<HTMLElement>('.tui-input')) {
      if (!input.checkVisibility()) continue;
      await expect(input.offsetHeight).toBeGreaterThanOrEqual(44);
      await expect(parseFloat(getComputedStyle(input).fontSize)).toBeGreaterThanOrEqual(16);
    }
  },
});

/** On a phone the open chip heads its own fields, and Continue stays on one line. */
export const MobileChips = Mobile.extend({
  ...hidden,
  play: async ({ canvasElement }) => {
    const chip = within(canvasElement.querySelector<HTMLElement>('.tui-tf-traveler[open]')!).getByRole('button', { name: /^Name on ticket/ });
    if (chip.getAttribute('aria-expanded') !== 'true') await userEvent.click(chip);
    const panel = chip.nextElementSibling as HTMLElement;
    await expect(panel).toBeVisible();
    // The open chip shows the whole Name on ticket.
    await expect(chip.querySelector('.tui-tf-chip-name')).not.toHaveStyle({ display: 'grid' });
    await expect(Math.abs(panel.getBoundingClientRect().top - chip.getBoundingClientRect().bottom)).toBeLessThan(1);
    await expect(panel.offsetWidth).toBe(chip.offsetWidth);
    const end = canvasElement.querySelector<HTMLElement>('.tui-tf-end')!;
    const [progress, submit] = [...end.children].map((child) => child.getBoundingClientRect());
    await expect(progress!.top).toBeLessThan(submit!.bottom);
    await expect(progress!.bottom).toBeGreaterThan(submit!.top);
    await expectNoOverflow(canvasElement);
  },
});

const openExtras = async (canvasElement: HTMLElement) => {
  for (const panel of canvasElement.querySelectorAll<HTMLElement>('.tui-tf-panel')) panel.hidden = false;
  for (const fold of canvasElement.querySelectorAll<HTMLDetailsElement>('.tui-tf-docs, .tui-tf-other')) fold.open = true;
  await Promise.all(canvasElement.getAnimations({ subtree: true }).map((a) => a.finished));
  await expectNoOverflow(canvasElement);
};
// Only the agent view keeps several rows open, so only it opens them all.
export const MaxContentOpen = MaxContent.extend({
  ...hidden,
  play: async ({ canvasElement }) => {
    for (const fold of canvasElement.querySelectorAll<HTMLDetailsElement>('.tui-tf-traveler')) fold.open = true;
    await openExtras(canvasElement);
  },
});
// Every panel at once finds any overflow. The snapshot then shows one, as a phone does. Clicking through every chip
// took longer than Chromatic's 15 s limit for a play function.
export const MobileOpen = Mobile.extend({
  ...hidden,
  play: async ({ canvasElement }) => {
    await openExtras(canvasElement);
    for (const panel of canvasElement.querySelectorAll<HTMLElement>('.tui-tf-panel')) panel.hidden = true;
    await userEvent.click(canvasElement.querySelector<HTMLElement>('.tui-tf-traveler[open] .tui-tf-chip')!);
  },
});

/** By hand, in the formats people really type. The form tidies each one and moves on with Enter. */
export const TypedByHand = meta.story({
  ...hidden,
  args: { offer: { ...family, travelers: [{ id: 'a1', type: 'adult' }] } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const adult = within(canvasElement.querySelector<HTMLElement>('.tui-tf-traveler fieldset')!);
    const contact = within(canvasElement.querySelector<HTMLElement>('.tui-tf-contact')!);
    const passportSection = canvasElement.querySelector<HTMLDetailsElement>('.tui-tf-docs')!;
    await expect(passportSection.open).toBe(false);
    await fill(adult, { 'First name': ' alex  marie', 'Last name': 'EXAMPLE' });
    await fill(adult, { 'Date of birth': '03271988' });
    await expect(adult.getByLabelText(/^First name/)).toHaveValue('Alex Marie');
    await expect(adult.getByLabelText(/^Last name/)).toHaveValue('Example');
    await expect(canvas.getByText('March 27, 1988, age 38 on departure')).toBeVisible();
    await fill(adult, { 'Date of birth': '1988-03-28' });
    await expect(canvas.getByText('March 28, 1988, age 38 on departure')).toBeVisible();
    await fill(adult, { 'Date of birth': '27 March 1988' });
    await expect(canvas.getByText('March 27, 1988, age 38 on departure')).toBeVisible();
    await choose(canvasElement, menu(canvasElement, /Gender/), 'Female');
    // The four are filled, so the passport section opens by itself.
    await waitFor(() => expect(passportSection.open).toBe(true));
    const travel = within(passportSection);
    // A two-letter code and Enter is enough, and Enter here stays in the form.
    const nationality = travel.getByRole('combobox', { name: 'Nationality' });
    await userEvent.type(nationality, 'fr{Enter}');
    await expect(nationality).toHaveValue('France');
    // The issuer follows the nationality, so most people never touch it.
    await expect(canvas.getByText('Issued by France')).toBeVisible();
    await fill(travel, { 'Passport number': 'x12 345-67' });
    await fill(within(passportSection.querySelector<HTMLElement>('.tui-tf-grid')!), { 'Expiry date': '19AUG31' });
    await expect(travel.getByLabelText(/^Passport number/)).toHaveValue('X1234567');
    await expect(canvas.getByText('Valid until August 19, 2031')).toBeVisible();
    await expect(canvas.getByRole('button', { name: /EXAMPLE\/ALEX MARIE MS$/ })).toBeVisible();
    // Enter ends this Traveler and goes to the contact details.
    await userEvent.type(travel.getByLabelText(/^Passport number/), '{Enter}');
    await waitFor(() => expect(contact.getByLabelText(/^Email/)).toHaveFocus());
    await expect(section(canvasElement, /Alex Marie/).open).toBe(false);
    await userEvent.type(contact.getByLabelText(/^Email/), 'alex@gmial.com');
    await userEvent.tab();
    await userEvent.click(canvas.getByRole('button', { name: 'Did you mean alex@gmail.com?' }));
    // A number typed with "00", or pasted with "+", brings its own country code.
    await userEvent.type(contact.getByLabelText(/^Mobile number/, { selector: 'input' }), '0041780000000');
    await userEvent.tab();
    await expect(canvasElement.querySelector('.tui-tf-contact .tui-tf-calling input')).toHaveValue('CH +41');
    await userEvent.clear(contact.getByLabelText(/^Mobile number/, { selector: 'input' }));
    await userEvent.click(contact.getByLabelText(/^Mobile number/, { selector: 'input' }));
    await userEvent.paste('+44 7700 900123');
    await userEvent.tab();
    await expect(canvasElement.querySelector('.tui-tf-contact .tui-tf-calling input')).toHaveValue('GB +44');
    // The country code is found by its digits.
    const dial = contact.getByRole('combobox', { name: 'Country code' });
    await userEvent.click(dial);
    await userEvent.keyboard('+216{Enter}');
    await expect(canvasElement.querySelector('.tui-tf-contact .tui-tf-calling input')).toHaveValue('TN +216');
    // Enter on text that matches nothing stays put.
    await userEvent.click(dial);
    await userEvent.keyboard('zzz{Enter}');
    await expect(args.onSubmit).not.toHaveBeenCalled();
    await userEvent.tab();
    await userEvent.click(dial);
    await userEvent.keyboard('united kingdom{Enter}');
    await userEvent.click(canvas.getByRole('button', { name: 'Continue' }));
    await expect(args.onSubmit).toHaveBeenCalledWith({
      travelers: [
        {
          id: 'a1',
          type: 'adult',
          givenName: 'Alex Marie',
          familyName: 'Example',
          bornOn: '1988-03-27',
          sex: 'F',
          title: 'ms',
          nationality: 'FR',
          documents: [{ type: 'passport', number: 'X1234567', expiresOn: '2031-08-19', issuingCountry: 'FR' }],
        },
      ],
      contact: { email: 'alex@gmail.com', phone: '+447700900123' },
    });
  },
});

/** A complete Saved traveler closes the row and opens the next one. Anything missing keeps it open, on the first gap. */
export const PickedFromSaved = meta.story({
  ...hidden,
  args: { audience: 'traveler', savedTravelers: household },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const find = async (scope: HTMLElement, name: RegExp) => choose(canvasElement, within(scope.parentElement!).getByRole('button', { name: 'Choose a saved traveler' }), name);
    await find(section(canvasElement, 'Adult 1'), /^Alex Example/);
    await expect(section(canvasElement, 'Alex Example').open).toBe(false);
    const second = section(canvasElement, 'Adult 2');
    await expect(second.open).toBe(true);
    await waitFor(() => expect(second.querySelector('summary')).toHaveFocus());
    // Taken people leave the list, and their contact details fill the booking contact.
    const secondTitle = within(second.parentElement!);
    await userEvent.click(secondTitle.getByRole('button', { name: 'Choose a saved traveler' }));
    await expect(canvas.queryByRole('option', { name: /^Alex Example/ })).toBeNull();
    // Escape shuts the list, then turns the box back into the button.
    await userEvent.keyboard('{Escape}{Escape}');
    await expect(secondTitle.queryByRole('combobox', { name: 'Choose a saved traveler' })).toBeNull();
    await expect(canvas.getByLabelText(/^Email/, { selector: '[id*=contact]' })).toHaveValue('alex@example.com');
    // Lou has no passport saved: focus lands on the first empty field.
    await find(second, /^Lou Sample/);
    await waitFor(() => expect(within(second).getByLabelText(/^Passport number/)).toHaveFocus());
    await userEvent.click(within(second).getByRole('button', { name: 'Choose someone else' }));
    await find(second, /^Robin Example/);
    await find(section(canvasElement, 'Child 1'), /^Sam Example/);
    await find(section(canvasElement, 'Infant 1'), /^Noor Example/);
    await expect(canvas.getByText('4 of 4 travelers ready')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Continue' }));
    const { travelers } = (args.onSubmit as ReturnType<typeof fn>).mock.calls[0]![0] as Parameters<typeof args.onSubmit>[0];
    await expect(travelers.map((t) => [t.savedTravelerId, t.lapInfantId])).toEqual([['s1', 'i1'], ['s2', undefined], ['s3', undefined], ['s4', undefined]]);
  },
});

/** Restored details stay in reach, even where the form would not ask for them. Enter on the Booking contact submits. */
export const RestoredDetails = meta.story({
  ...hidden,
  args: {
    offer: { ...domestic, travelers: [{ id: 'c1', type: 'child' }] },
    savedTravelers: [],
    defaultValue: {
      travelers: [{ ...alex, id: 'c1', bornOn: '2018-06-14', email: 'bad', savedTravelerId: 's9', save: true }],
      contact: { email: 'alex@example.com', phone: '+33639980012' },
    },
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const child = section(canvasElement, 'Alex Example');
    await expect(within(child).getByRole('button', { name: /^Frequent flyer/ })).toBeVisible();
    await openChip(child, /^Own contact details/);
    await fill(within(child), { Email: 'sam@example.com' });
    await userEvent.type(canvas.getByLabelText(/^Email/, { selector: '[id*=contact]' }), '{Enter}');
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalled());
    const { travelers } = (args.onSubmit as ReturnType<typeof fn>).mock.calls[0]![0] as Parameters<typeof args.onSubmit>[0];
    await expect(travelers[0]).toMatchObject({ savedTravelerId: 's9', save: true, email: 'sam@example.com', loyalty: alex.loyalty });
  },
});

/** One adult and one infant, laps only: nothing to choose, so it is said, not asked. */
export const OneLap = meta.story({
  ...hidden,
  args: { offer: { ...family, travelers: [{ id: 'a1', type: 'adult' }, { id: 'i1', type: 'infant' }] } },
  play: async ({ canvasElement }) => {
    const adult = section(canvasElement, 'Adult 1');
    await expect(within(adult).queryByLabelText(/^Infant on/)).toBeNull();
    await expect(adult.querySelector('.tui-tf-seat, .tui-tf-lap')).toBeNull();
    await expect(section(canvasElement, 'Infant 1').querySelector('.tui-tf-seat')).toHaveTextContent('On Adult 1’s lap');
  },
});

/** `dateOrder` sets how dates are typed, whatever the locale. */
export const DayFirst = meta.story({
  args: { dateOrder: 'dmy', offer: { ...family, travelers: [{ id: 'a1', type: 'adult' }] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const born = canvas.getByLabelText(/^Date of birth/);
    await expect(born).toHaveAttribute('placeholder', 'DD/MM/YYYY');
    await userEvent.type(born, '05031988');
    await expect(born).toHaveValue('05/03/1988');
    await expect(canvas.getByText(/^March 5, 1988/)).toBeVisible();
  },
});

/** A chip opens its panel, one at a time, and then says what it holds. */
export const ExtrasChips = meta.story({
  ...hidden,
  args: { offer: { ...family, travelers: [{ id: 'a1', type: 'adult' }] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const meals = canvas.getByRole('button', { name: 'Meal and assistance' });
    await userEvent.click(meals);
    await choose(canvasElement, menu(canvasElement, /Meal \(/), 'Vegan');
    await userEvent.click(canvas.getByRole('button', { name: 'Own contact details' }));
    await expect(meals).toHaveAttribute('aria-expanded', 'false');
    // The middle name joins the Name on ticket, which its chip shows.
    await userEvent.type(canvas.getByLabelText(/^First name/), 'Alex');
    await userEvent.type(canvas.getByLabelText(/^Last name/), 'Example');
    const ticket = canvas.getByRole('button', { name: /^Name on ticket/ });
    await userEvent.click(ticket);
    await userEvent.type(canvas.getByLabelText(/^Middle name/), 'sam');
    await expect(ticket).toHaveAccessibleName(/EXAMPLE\/ALEX SAM$/);
    await expect(meals).toHaveAccessibleName(/Vegan/);
    await expectNoOverflow(canvasElement);
  },
});

/** The title counts exactly the errors the fields show, also for a field emptied again. */
export const TitleCounts = meta.story({
  ...hidden,
  args: { offer: { ...family, travelers: [{ id: 'a1', type: 'adult' }] } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const title = canvasElement.querySelector('.tui-tf-traveler > summary')!;
    await expect(title.querySelectorAll('circle')).toHaveLength(7);
    await fill(canvas, { 'First name': 'Alex', 'Last name': 'Example' });
    await expect(title.querySelectorAll('[data-dash="done"]')).toHaveLength(2);
    await userEvent.clear(canvas.getByLabelText(/^First name/));
    await userEvent.clear(canvas.getByLabelText(/^Last name/));
    await userEvent.tab();
    await expect(title).toHaveTextContent('2 details to check');
    await expect(title).toHaveTextContent('5 fields left');
    await expect(title.querySelector('.tui-tf-ring')).toHaveAttribute('data-state', 'bad');
    await expect(title.querySelectorAll('circle')).toHaveLength(0);
  },
});

/** "Continue" with gaps lists each person, and each line leads to the field. */
export const ContinueTooEarly = meta.story({
  ...hidden,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Continue' }));
    await expect(args.onSubmit).not.toHaveBeenCalled();
    const summary = canvas.getByRole('group', { name: 'Some details need your attention' });
    await waitFor(() => expect(summary).toHaveFocus());
    await expect(within(summary).getAllByRole('link')).toHaveLength(5);
    await expect(within(section(canvasElement, 'Adult 1')).getByText('Enter the first name.')).toBeVisible();
    await userEvent.click(within(summary).getByRole('link', { name: /^Child 1/ }));
    const child = section(canvasElement, 'Child 1');
    await expect(child.open).toBe(true);
    await waitFor(() => expect(within(child).getByLabelText(/^First name/)).toHaveFocus());
  },
});

/** Agent rows start closed: open one by its title. */
const openRow = async (fold: HTMLDetailsElement) => {
  await userEvent.click(fold.querySelector('summary')!);
  await waitFor(() => expect(fold.open).toBe(true));
};

/** The same setting from both sides: a change on the adult shows on the infant, and the other infant moves over. */
export const InfantChangesLap = meta.story({
  ...hidden,
  args: { offer: twoInfants, onInfantSeatRequest: fn(), audience: 'agent' },
  play: async ({ canvasElement, args }) => {
    const alex = section(canvasElement, /Alex Example/);
    const noor = section(canvasElement, /Noor Example/);
    const milo = section(canvasElement, /Milo Example/);
    for (const fold of [alex, noor, milo]) await openRow(fold);
    await openChip(alex, /^Lap infant/);
    await choose(canvasElement, menu(alex, /Infant on Alex’s lap/), /^Milo/);
    await expect(within(alex).getByText('Noor is now on Robin’s lap.')).toBeVisible();
    await openChip(noor, /^Seat/);
    await expect(menu(noor, /Where will Noor sit/)).toHaveTextContent('Robin');
    await choose(canvasElement, menu(noor, /Where will Noor sit/), /Alex/);
    await openChip(milo, /^Seat/);
    await expect(menu(milo, /Where will Milo sit/)).toHaveTextContent('Robin');
    await expect(args.onInfantSeatRequest).not.toHaveBeenCalled();
  },
});

/** The app answers a seat request with a new Offer. Until then the lap stays, and the booking waits. */
export const InfantAsksForSeat = meta.story({
  ...hidden,
  args: { offer: twoInfants, onInfantSeatRequest: fn(), audience: 'agent' },
  render: function Repricing(args) {
    const [offer, setOffer] = useState<FlightOffer>(args.offer);
    return (
      <>
        <TravelerForm {...args} offer={offer} />
        <button type="button" onClick={() => setOffer(infantWithSeat)}>
          New price
        </button>
      </>
    );
  },
  play: async ({ canvasElement, args }) => {
    const milo = section(canvasElement, /Milo Example/);
    await openRow(milo);
    await openRow(section(canvasElement, /Robin Example/));
    await openChip(milo, /^Seat/);
    await choose(canvasElement, menu(milo, /Where will Milo sit/), /seat/i);
    await expect(args.onInfantSeatRequest).toHaveBeenCalledWith('i2', 'own');
    await expect(within(milo).getByText(/^Own seat requested/)).toBeVisible();
    await expect(within(section(canvasElement, /Robin Example/)).getByRole('button', { name: /^Lap infant: Milo/ })).toBeInTheDocument();
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'New price' }));
    await expect(within(milo).queryByText(/^Own seat requested/)).toBeNull();
    await expect(section(canvasElement, /Robin Example/).querySelector('.tui-tf-lap')).toBeNull();
    // And back again, from the adult's side.
    await openChip(section(canvasElement, /Robin Example/), /^Lap infant/);
    await choose(canvasElement, menu(section(canvasElement, /Robin Example/), /Infant on Robin’s lap/), /^Milo/);
    await expect(args.onInfantSeatRequest).toHaveBeenLastCalledWith('i2', 'lap');
  },
});

/** A long client list: found by name, email or phone. */
export const AgentFindsClient = meta.story({
  ...hidden,
  args: { audience: 'agent', savedTravelers: clients },
  play: async ({ canvasElement }) => {
    const first = section(canvasElement, 'ADT Adult 1');
    const title = within(first.parentElement!);
    await userEvent.click(title.getByRole('button', { name: 'Find a client' }));
    await userEvent.type(title.getByRole('combobox', { name: 'Find a client' }), 'client7@{Enter}');
    await expect(section(canvasElement, 'ADT Clienth Placeholder').open).toBe(false);
    // The pick opens the next Traveler with something left, and only that one.
    await expect(canvasElement.querySelectorAll('details.tui-tf-traveler[open]')).toHaveLength(1);
  },
});
