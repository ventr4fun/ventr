# Light redesign: what changed

## Goals
Light, easy to read, friendly to browse, and unmistakably Ventr. Inspired by the *feel* of easy local-discovery apps (search first, quick category row, scannable list cards with a tile on the left, simple filters) but **not copying any app's layout, colors, icons or assets**. No stars, no review text, no red-and-white branding, no borrowed screens.

## Ventr's look, taken from your logo
| Role | Color | Where it comes from |
|---|---|---|
| Page background | `#F6F3E8` cream | your logo's cream |
| Text | `#213E4A` deep navy | the hiker's outline |
| Main buttons and links | `#1F5FBF` blue | your logo's sky blue, darkened so white text is readable |
| Selected chips and the "Find things near me" card | `#DDF28A` lime | your logo's lime outline |
| Secondary text | `#51656E` | softer navy |

Category tiles use a pastel background with a darker matching color for text:
Food, Cards, Sports, Trails, Fests, Shops, Music, Family, Culture, Outdoors.

## Readability (measured)
| Pair | Contrast ratio | Standard (4.5 needed for normal text) |
|---|---|---|
| Navy text on white | 11.3 | pass |
| Navy text on cream | 10.2 | pass |
| Secondary text on white / cream | 6.1 / 5.5 | pass |
| White on blue button | 6.1 | pass |
| Navy on lime chip | 9.3 | pass |
| All 10 category colors, text on tile and on white | 5.2 to 8.7 | pass |
Also: body text 16 px, smallest text 12 to 13 px (labels only), tap targets about 38 to 48 px, visible keyboard focus ring, every icon button has a text label for screen readers, and motion is switched off if the user's phone asks for reduced motion.

## Before and after
| Area | Before | After |
|---|---|---|
| Theme | Followed iPhone dark mode; saturated gradients | **Light only**, tells the phone not to darken it |
| Header | Text title | Your logo + name; location button |
| Home | Many stacked cards and chip rows | "Find things near me" first, then category circles, then Today's pick, Collections, Up next |
| List items | Colored left border | **Tile with the category emoji**, price and "Free" tags as small pills |
| Swipe cards | Full-color gradient, white text | **White card** with a tinted header, dark readable text, a "why this?" line |
| Filters | Two rows of chips on every screen | One **Filters** button, with a one-line summary and **Clear** |
| Location | Chip only | Chip, welcome prompt, and **Browse another area** |
| Detail sheet | Dark header | Tinted header, Apple Maps and Google Maps buttons |

## Not done yet
- **No photos.** Listings use emoji tiles. Real photos need images you have the right to use (the organizer's own, or licensed). Tell me where they'd come from and I'll add an `img` field.
- No custom font; the app uses the phone's system font, which is clear and fast.
- Needs your opinion on a real screen: ⚠ I could only check it through automated tests and the numbers above, because I can't view it on a phone from here. Your private preview in Claude shows the new look.

## Files changed for the design
`www/index.html` (styles, header, Home, cards), `assets/icon-only.png`, `assets/splash.png`, `www/icons/icon-192.png`, `www/icons/icon-512.png`, `www/manifest.webmanifest`.
