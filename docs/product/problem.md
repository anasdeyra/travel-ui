# Problem

Every travel product rebuilds the same UI: prices, flight times, durations, airport codes, segments, offers, booking steps. Each team hits the same bugs:

- Money formatted by hand: wrong decimals for JPY or KWD, float rounding, different currencies added together.
- Flight times converted to the viewer's zone instead of the airport's, and no "+1" on overnight arrivals.
- Layouts built for one flight that break on multi-segment, open-jaw or codeshare trips.
- No designed state for sold-out, expired or repriced offers, so each app invents one.
- Right-to-left languages and long translations that overflow.

General design systems (MUI, Chakra, Radix, shadcn/ui) cover buttons and dialogs, not these cases. Travel vendor widgets are heavy, run in iframes, or only work with their own API.

A normal npm component library has one more limit: you can only change what its props allow. Travel apps have provider rules, branding and odd itineraries, so teams need to own the component code, not just restyle it.
