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
