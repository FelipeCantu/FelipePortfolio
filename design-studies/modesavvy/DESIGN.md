# ModeSavvy: design notes

A design study for a made-up dress boutique, built from Felipe's Figma frame (file
`FCz6QSSDA1HoKxmB3tOJKf`, frame 31:19). The Figma sets the structure, order, palette and type;
this build polishes it and adds motion. Nothing is for sale.

## Brief

- Subject: ModeSavvy, an online dress boutique (fictional).
- Audience: people who look at Felipe's portfolio; inside the fiction, women shopping for an
  occasion dress.
- Job: show that the Figma design can become a finished, living storefront.
- Constraints: static HTML pages, no build step, deployed as its own Vercel project (cleanUrls, so `/shop` serves `shop.html`).

## Concepts considered

| Concept | Anchor | Orig | Fit | Feas | Port |
|---|---|---|---|---|---|
| **The hem.** Every section edge is a crimson silk hem that sways with scroll speed and breathes at rest | The Figma's crimson wave bands and curved lines | 4 | 5 | 5 | 2 |
| Golden hour clock: the whole page grades from afternoon to dusk as you scroll | Wheat field photography | 3 | 4 | 3 | 3 |
| Fitting room: hover a dress and the page re-dresses in its colour | Shop filter | 3 | 3 | 4 | 4 |

Picked **the hem**: it grows straight out of shapes already in the Figma, so the motion reads as
the design coming alive, not as effects bolted on.

## Concept card

```
Idea:        A boutique whose sections are cut like a dress: every edge is a crimson hem in the wind.
Metaphor:    Silk in a wheat field at golden hour.
Signature:   The crimson hem sweeps up over the cycling photo as you leave the hero, lifting higher
             the faster you scroll, then settles and keeps swaying. One driver (scroll velocity + time)
             shapes every hem path, the curved lines and the photo parallax.
Emotion:     Warm, unhurried, a little cinematic.
Motion verb: "sway like silk": long eases, curves that overshoot gently, fills that rise like a hem.
Screenshot:  The cyclist in the wheat with the crimson hem cutting across, headline riding on it.
```

## The filmed opening and scroll scene (home, December 2026)

The hem became real cloth. `js/silk.js` draws crimson satin in one WebGL2 canvas that sits between the
section grounds (layer 0) and the copy and photos (layer 2).

1. **Intro, about 4 seconds, once per session** (`/?intro` replays it): satin covers the page, a dress-shaped cut
   parts in the middle with the film playing inside, and the script logotype is written across it. The dress
   then opens until the film fills the screen and the logotype flies to its place in the nav. A tap, key or
   scroll speeds it up. The neckline of the dress draws the M.
2. **Scroll, 330svh sticky act**: the hero copy leaves, the ribbon swells and sweeps the screen, and the film is
   cut down behind it to the photo frame of "Discover the perfect dress", still playing.
3. **The ribbon travels on**: it drapes down the wardrobe section and runs behind the shop rail. Its shapes are the
   poses `WIDE` and `TALL` in `js/home.js`: nine points of x, y, half width, twist and depth, blended by scroll.

Films: `video/film.mp4` (wide) and `video/film-m.mp4` (upright), looped with a one second dissolve and graded warm.
Fallbacks: no WebGL2 gets the film with the SVG hems; reduced motion gets a still and the SVG hems, and never
loads the video; no JavaScript gets the still.

## System

Palette

| Role | Hex |
|---|---|
| Ground (dark sections) | `#000000` |
| Crimson (hem, CTAs, footer) | `#95223e` (from Figma) |
| Crimson deep (footer bar, pressed) | `#6b1529` |
| Ink on dark | `#ffffff` |
| Muted on dark | `rgba(255,255,255,.74)` |
| Wheat (small accents, focus on crimson) | `#e7c27d` |

Type
- Inter (Google, variable 200 to 800). Display bold with negative tracking (-0.035em at the
  largest size), hero line in ExtraLight like the Figma, body 17px / 1.55.
- Ingrid Darling (Google) for the script logotype only, nav and footer.
- Scale (sized from the Figma's 1920x1080 ratios, then capped by height so 1366x768 and
  1280x720 laptops keep the key content in the fold). Tokens live in `css/site.css`:

  | Role | Size | 1920x1080 | 1366x768 | 390 |
  |---|---|---|---|---|
  | Hero line (home h1, ExtraLight) | `clamp(28px, min(2.55vw, 4.6vh), 48px)` | 48 | 35 | 26 |
  | `--display` (home welcome) | `clamp(40px, min(5.6vw, 10.2vh), 108px)` | 108 | 76 | 44 |
  | `--title` (inner page h1 in the crimson head) | `clamp(44px, min(5.4vw, 10vh), 100px)`; phone `clamp(40px, 12vw, 56px)` | 100 | 74 | 47 |
  | Wardrobe heading (one line on desktop) | `clamp(40px, min(4.6vw, 9vh), 72px)` | 72 | 63 | 44 |
  | Newsletter heading | `clamp(36px, min(4.4vw, 8.4vh), 84px)` | 84 | 60 | 36 |
  | `--h-sect` (about/contact section headings) | `clamp(34px, min(4vw, 7.6vh), 64px)` | 64 | 55 | 34 |
  | Dress name (h1) | `clamp(34px, min(3.4vw, 6.4vh), 60px)` | 60 | 46 | 34 |
  | `--h-post` (journal titles) | `clamp(30px, min(3.4vw, 6.6vh), 54px)` | 54 | 46 | 30 |
  | Shop rail heading (home) | `clamp(30px, min(2.7vw, 5.4vh), 48px)` | 48 | 37 | 30 |
  | Footer wordmark (about a third of the width, as in the Figma) | `clamp(88px, 10.5vw, 190px)`; phone `clamp(76px, 24vw, 120px)` | 190 | 143 | 94 |
  | Body | 17px / 1.55 (16px on phones) | | | |

- Sizes on the page: pills `clamp(48px, 3.2vw, 56px)` tall, 16px label; newsletter field and
  send button `clamp(52px, 3.4vw, 64px)`. Page heads start `clamp(104px, 17vh, 170px)` from the
  top (slim head `clamp(88px, 13vh, 116px)`). Tall photos are capped by height: home section
  photos 72svh, dress stage 80svh, about story photo 76svh, journal photos 80svh. On tablet and
  phone the home photos take 80% (welcome) and 72% (wardrobe) of the width. Rail cards are
  `clamp(240px, min(22vw, 54svh x 442/581), 380px)` wide so the pinned rail fits a 720px-tall
  screen; the home rail header column is the page lead plus `clamp(320px, 26vw, 420px)`, and the
  rail's padding is height-based (`clamp(88px, 13svh, 150px)` top).

Grid: 12 columns, max content width 1280px, gutters `clamp(18px, 4vw, 48px)`. Display type hangs
on the first column. Section rhythm varies: overlapping hero/welcome, split wardrobe, pinned
horizontal shop, short newsletter strip, tall footer.

Shape: photos use one radius, 36px (24px on phones); buttons are full pills; the wardrobe inset
is a circle (from the Figma).

Motion: one ease family (`expo.out` / `power3.inOut` in GSAP, `cubic-bezier(.22,1,.36,1)` in CSS).
Large things 1.2 to 1.6s, small things 0.4 to 0.6s, staggers 40 to 70ms. Only transform,
opacity, clip-path and SVG path data move. Lenis smooth scroll runs on gsap.ticker; no other
rAF loops. Reduced motion: native scroll, no pin, static hems, everything visible.

Interaction treatments (one per role)
- Primary pills: a curved crimson or black fill rises from below like a hem, label slides up.
- Nav links: label rolls up to a duplicate, current section underlined.
- Product cards: photo scales slowly, a hem panel rises with "Add to bag".
- Utility links (footer, credits): colour and underline only.

Idle state: the hems keep swaying slowly on the shared clock (paused when off screen, off under
reduced motion).

## Composition

```
NAV   [ModeSavvy script]        Home Shop About Contact              [bag 0]
HERO  full-bleed photo: woman cycling through wheat at golden hour
                 Step into a world of style and elegance... (h1, light)
                        (shop here)   learn more
      ~~~~~~~ crimson hem rises from bottom-left ~~~~~~~
WELCOME  DISCOVER THE PERFECT DRESS / FOR EVERY OCCASION  (rides the hem)
         [para on crimson]              [ tall rounded dress photo ]
         black below
WARDROBE black dome over crimson
         [ tall portrait ]   ELEGANCE WARDROBE
              (o inset)      para / (Explore the shop)     ~ white curves ~
MATCH (black, pinned on desktop)
         Perfect match /      [card][card][card][card]...  -> scrolls sideways
         for every occasion   filter chips, count
NEWS  wheat field strip: Subscribe to our newsletter / para / [mail ......  (>)]
FOOTER crimson: big script ModeSavvy; Services Company Contact Policies; socials
       photo credits; bar: (c) ModeSavvy, a made-up brand
```

## Genericness check

- A generic build would put a centred hero over a gradient and fade-up every section. Here the
  hero is a real photograph, the section edges are live curves, and only headlines and photos
  reveal (lines from a mask, photos from a hem-shaped clip).
- A generic shop grid would be three equal cards. Here it is a pinned sideways rail with a FLIP
  filter, as in the Figma's row of tall photos that runs off the right edge.

## Images

Unsplash License photos, chosen as one warm golden-hour set (see `img/credits.json`, credited in
the footer). They stand in for real product photography.

## Pages (demo store)

| Page | File | What works |
|---|---|---|
| Home | `index.html` | Hero, hems, rail filter that deep-links to the shop (`/shop?occasion=evening`) |
| Shop | `shop.html` | Filter by occasion, colour, size in stock; sort; state lives in the URL (`?occasion=&colour=&size=&sort=`) |
| Dress | `dress.html?id=harvest` | Gallery (photo unveils from a hem clip), size picker, add to bag, pairs well with, not-found state |
| Bag | `bag.html` | Change size and quantity, remove with undo, free-shipping meter, demo checkout (`#checkout`) and demo confirmation. No payment fields |
| About | `about.html` | Story, how a dress reaches you, sustainability, careers, full photo credits |
| Journal | `journal.html` | Four styling notes with shop-the-look links |
| Contact | `contact.html` | Demo form, studio hours, FAQ entries that open from links (`/contact#returns`) |

Shared files: `css/site.css` (tokens, nav, pills, hems, cards, footer), `css/home.css`, `css/pages.css`,
`js/data.js` (every dress, plus the card template), `js/site.js` (bag in localStorage under
`modesavvy-bag-v1`, nav count, toast, menu, Lenis, the hem driver, reveals), and one script per page.
Every inner page opens with a crimson page head whose lower edge is a live hem driven by the same
scroll velocity + time clock as the home hems; it drops into place on load like fabric settling.
The shop grid and home rail are written into the HTML so they show without JavaScript; if `js/data.js`
changes, update those cards too.
