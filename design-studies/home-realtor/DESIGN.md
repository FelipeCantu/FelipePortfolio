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

## The key (home page, December 2026)

The headline says "Unlock", and the Figma split is a pair of doors. So the site now opens with a key.
`js/key.js` (three.js) draws one brass house key, with the logo's house as its bow, in one fixed canvas.
`js/key.bundle.js` is the built file the page loads; the build command is at the top of `js/key.js`.

1. **Intro, about 6 seconds, once per session** (`/?intro` replays it): the white and lavender halves are two closed
   doors. The logo draws itself across them with a keyhole in the middle, the key flies in, turns, the logo
   lights up and the doors swing open onto the film. A tap, key or scroll speeds it up.
2. **Scroll, pinned for 420% (340% on phones)**: the camera backs out of the room through a window, and the room turns
   out to be the lit upstairs window of 118 Larkspur Lane. The Figma poster comes together, then the house crosses the
   line into the featured home as before. The window's place in the photo is `GLASS` and `TRIM` in `js/home.js`.
3. **The key travels on** through the empty parts of each section and behind the photos and the map, and ends in the
   lock on the contact card, where it turns and light runs along the split. Its stops are in `plotKey()` in `js/home.js`,
   tied to page elements, so they follow layout changes.

Films, cut from the 4K originals: `video/film-av1.mp4` (2560x1440) and `video/film-m-av1.mp4` (1080x1920) where the device
decodes AV1 in hardware, `video/film.mp4` (1080p) and `video/film-m.mp4` as H.264 everywhere else.

Hero scale: from 900px up the hero is deliberately smaller than the Figma frame, and every size follows the window's
height as well as its width (last desktop block in `css/home.css`), so it fits a laptop with browser bars.
Checked at 1366x625, 1536x730 and 1920x945.
 Fallbacks: no WebGL slides the two halves apart and
leaves the key out; data saver keeps the still; reduced motion or no JavaScript gets the Figma poster and loads no film.
The mouse arrow stays normal.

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
The hero headline, wordmark and nav keep the Figma size ratios (60/1920 = 3.125vw, clamped).

Type scale (fit pass, Dec 2026). Below the hero the site follows the Figma's restraint: the hero
headline sets the scale, and no heading on any page may be much louder than it on a laptop.

| Role | Size | px at 1366 / 1920 / 390 |
|---|---|---|
| Hero h1 (Figma) | clamp(36px, 3.125vw, 76px); phone clamp(34px, 9.6vw, 52px), max-width 8.6em so it breaks in 4 lines like Figma | 43 / 60 / 37 |
| Page h1 (inner pages, `.h1`) | clamp(38px, .9rem + 3vw, 72px), text-wrap balance | 56 / 72 / 38 |
| Detail and article h1 | clamp(36px, .9rem + 2.8vw / 3vw, 64 / 68px) | 52-55 / 64-68 / 36 |
| Section h2 | clamp(32px, 1.1rem + 2.4vw, 64px), text-wrap balance | 50 / 64 / 32 |
| Featured title | clamp(36px, .5rem + 3vw, 68px) | 49 / 66 / 36 |
| Stats numbers | clamp(34px, 3.2vw, 56px) | 44 / 56 / 34 |
| Featured specs, page-head numbers | clamp(24px, 2vw, 40px) / clamp(28px, 2.6vw, 44px) | |
| Payment result | clamp(40px, 3.6vw, 60px) | 49 / 60 / 40 |
| Quote | clamp(26px, 1rem + 2vw, 46px), max 22ch | 43 / 46 / 26 |
| Sub-heads (`.h3`, detail h2, tour, article h2) | 26 to 36px | |
| Panel and card titles | hood clamp(30px, 2.6vw, 46px), steps and posts 20 to 24px, card price 24px | |
| Body | 17px / 1.55 (article prose 18px), leads max 44ch | |
| UI and meta | 12 to 15px | |

Before this pass: h1 up to 104px, h2 clamp(40px, 4.8vw, 82px), featured title 4.6vw up to 88px,
stats 4.4vw up to 72px, quote 3.8vw up to 60px, payment 5vw up to 78px. On a 1366x768 laptop that
pushed the map, the steps and the listing cards below the fold.

Spacing: one section token `--sec: clamp(64px, min(7vw, 12.5vh), 120px)` (was 80 to 170px) used by
every section on every page (`.sec`, `.hsec`, `.band`, the detail grid, the article), so a
section and its heading fit a 768px-tall screen. Heading to content: `--gap: clamp(28px, 3vw, 44px)`.
Buttons pad 14px 22px. Height caps: the map is at most 64vh tall, the about photo is 16:10 and at
most 58vh, the detail gallery clamp(320px, 56vh, 560px) and the page head clamp(400px, 58vh, 580px).
The home calculator card is at most 520px wide and the
contact card at most 1216px. Pinned featured state: title at max(104px, 14vh), specs at
max(28px, 5vh) from the bottom, house scaled .88 (desktop) / .92 (phone), so everything fits at
1280x720. Checked at 1920x1080, 1536x864, 1366x768, 1280x720, 768x1024 and 390x844.

Grid: Figma's text line sits at 15.8vw. Hero copy hangs on that line. Sections use a 12-column
wrap (max 1360, side padding clamp(20px, 5vw, 72px)). Rhythm alternates: poster hero, thin stats
strip, dense card grid, dark map spread, wide photo + steps, mist calculator, editorial blogs,
quote, split contact card.

Shape: one radius rule. 24 px for photo cards, panels, the calculator, the tour card and the
contact card; 16 px for small data tables (facts, stats, compare, offices); pills for buttons and tabs.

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

- Hero house and 118 Larkspur Lane: "House Lights Turned on" by Binyamin Mellish on Pexels
  (Pexels License), 5408x3605 original. The cut-out (`house-hero-2400.webp`, with
  `house-hero-1200.webp` for phones via srcset) is 2400x1210, about 2x its largest display size,
  and is also used in the listings page head. It was made with ML background removal for the
  silhouette, holes filled, a hand-drawn polygon for the porch behind the young maple, the leaves
  keyed against the dusk sky, and a straight base line with a short fade. `larkspur.webp` is a 4:3
  crop of the same photo, so the featured listing shows the same house.
- Other photos: rawpixel.com CC0 public domain images. All are listed in `img/credits.json` and the
  footer colophon. Replace with the owner's photography when available.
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
