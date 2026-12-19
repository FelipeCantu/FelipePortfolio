# Home Realtor: design notes

Design study for a made-up brokerage. The Figma frame (`Frame 1`, 1920x924) is the source of truth
for the hero: white left half (935 px), periwinkle right half (#8686E1), house-outline logo and
"Home Realtor" wordmark, the headline "Unlock Your Dream Home with Home Realtor Realty" in Inter
Extra Light, nav Home / About / Blogs / Contact in Inter Light, and a cut-out photo of a two-storey
house straddling the split. Everything below the hero extends that language.

## Brief

- Subject: Home Realtor Realty, a fictional local brokerage (placeholder brand, clearly labelled).
- Audience: first-time and move-up buyers browsing on a phone or laptop.
- Job: get a visitor from "nice house" to "book a tour" in one scroll.
- Stack: single static `index.html` (Vercel project root, no build step) with GSAP, ScrollTrigger,
  SplitText, Flip and Lenis from jsdelivr. Reason: the study is deployed as a standalone static site.

## Concept card

```
Idea:        The split line in the design is a threshold: scroll and the house crosses it, the
             lavender floods the page, and you are standing in front of the featured home.
Metaphor:    Crossing a property line / the front door. White is "browsing", lavender is "home".
Signature:   Pinned hero scrub. The lavender panel's clip edge sweeps from 48.7% to 0, the
             headline steps back, the cut-out house travels to centre stage and the listing
             sheet for 118 Larkspur Lane (price, beds, baths, area, CTAs) assembles around it.
Emotion:     Calm, airy, a little proud. The first three seconds read as the Figma poster.
Motion verb: "Cross the line": things slide across a threshold (text rolls up through a mask,
             fills sweep in from the left, images rise through their frame).
Screenshot:  The Figma hero: thin black headline on white, house breaking into the lavender.
```

Alternatives considered: (1) a blueprint that draws itself into the photo (fit 4, portability 3,
too close to the old version), (2) a key that unlocks each section (fit 3, gimmicky). The threshold
won because the split is literally the user's own design move.

## System

Palette

| Role | Hex | Notes |
|---|---|---|
| ground | #FFFFFF | Figma left half |
| ink | #0E0E14 | Figma black, softened a touch |
| lavender (curtain) | #8686E1 | Figma panel. Ink on it is 6.3:1. White on it fails AA, never used for text |
| lavender deep (accent text) | #4D48B8 | Links and small accents on white, 7.1:1 |
| mist | #F3F3FC | Calm section ground |
| muted | #55556A | Body secondary on white, 7.3:1 |

Type: Inter only (Google Fonts), as in Figma. 200 for display (tracking -0.02 to -0.035em,
leading 1.02 to 1.2), 300 for UI and body, 400/500 for small labels and numbers. Body 17 px / 1.55.
The hero headline uses the Figma size ratio (60/1920 = 3.125vw, clamped).

Grid: Figma's text line sits at 15.8vw. Hero copy hangs on that line. Sections use a 12-column
wrap (max 1360, side padding clamp(20px, 5vw, 72px)). Rhythm alternates: poster hero, thin stats
strip, dense card grid, dark map spread, wide photo + steps, mist calculator, editorial blogs,
quote, split contact card.

Shape: one radius rule. 24 px for photo cards and panels, pills for buttons and tabs.

Motion: one ease (expo-ish `power3.out` / CSS `cubic-bezier(.22,1,.36,1)`), 0.5 to 0.9 s for
UI, 1.1 to 1.4 s for big things, staggers 40 to 70 ms. One clock (gsap.ticker drives Lenis and the
idle loop). No scroll listeners; ScrollTrigger handles header state, active nav and steps.

Idle: the hero house floats a few pixels on the ticker with its contact shadow breathing, and
leans toward the pointer on desktop. Paused once the hero is off screen; off under reduced motion.

Reduced motion / no JS: no Lenis, no pin, no scrub. The hero shows the Figma frame as-is and the
featured listing appears as a normal lavender block with its own photo below it.

## Composition plan

```
HERO (pinned)        | logo  wordmark        |  Home About Blogs Contact |
                     |                    [ HOUSE crossing the split ]   |
                     | Unlock Your Dream  [                          ]   |
                     | Home with ...      [__________________________]   |
                     | [See homes]  scroll                                |
  -> scrub ->        | Featured . Maple Row                [View] [Est.] |
                     | 118 Larkspur Lane      [ HOUSE centred ]          |
                     | Price | Beds | Baths | Area                       |
STATS                | 4 counters on hairlines                            |
LISTINGS             | H2 left / tabs + selects right; 3-col photo cards; dialog detail
NEIGHBORHOODS (ink)  | map with listing pins (7 cols) | detail panel (5 cols)
ABOUT                | wide photo with caption | three steps on a drawn line
PAYMENTS (mist)      | copy left | calculator card right
BLOGS                | three posts, the first wider, expandable in place
QUOTES               | one large rotating quote
CONTACT              | lavender half (ink text) | ink half form
FOOTER               | brand, nav, colophon with photo credits
```

## Genericness test

- A generic build would put a gradient blob and a stock hero photo full-bleed: replaced by the
  Figma split and a real cut-out that breaks the line.
- Generic "fade up on every section": replaced by mask line reveals tied to the motion verb and
  Flip-animated filtering.
- Generic purple accent everywhere: the lavender is only a ground, never text; accents use ink.

## Assets and placeholders

- Photos: rawpixel.com CC0 public domain images, listed in `img/credits.json` and the footer
  colophon. The hero cut-out was made from one of them (ML background removal, then a hand mask
  for the planting bed). Replace with the owner's photography when available.
- Listings, people, numbers and quotes are invented for the study; the footer says so.

## Pages (multi-page build)

Static pages generated from one data file (`js/data.js`: homes, neighborhoods, agents, posts, map).
Shared CSS in `css/site.css` (+ `css/home.css` for the hero), shared JS in `js/site.js`, one small
script per page. Clean URLs (vercel.json cleanUrls): `/`, `/listings` (filters in the URL:
`?type=house&hood=lakeside&beds=3&max=550000&sort=low`), `/home?id=larkspur` (detail),
`/saved`, `/neighborhoods`, `/blogs` (`?topic=buying`), `/post?id=staging`, `/about`, `/contact`
(`?topic=tour&home=quarry&agent=ben` prefill). Inner pages open with a compressed Figma split
(white text half, lavender half). Between pages a lavender curtain sweeps across (motion only).
Saved homes and tour requests live in localStorage. Every form is a demo and sends nothing.
