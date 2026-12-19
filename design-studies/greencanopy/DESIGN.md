# GreenCanopy Reforestation Foundation: design system

A design study by Felipe Cantu Jr. GreenCanopy is a made-up nonprofit. Layout source of truth:
Figma file `Ksz2skBxP6jD3TgiGxTF8u`, frame `84:4` ("Frame 1", 1920 x 7720).

## Brief
- Subject: a reforestation foundation that plants native trees with local communities and cares for them for ten years.
- Audience: would-be donors, volunteers and partner communities.
- Job: get a visitor to pick a planting site and plant a tree, or join the newsletter.
- Constraints: one static page (Vercel project root, no build step), match the Figma structure and palette, real photography.
- Assumptions (invented, flagged in the colophon): the team names other than Edward Miles Jr., the six sites, tree counts, the quote author.

## Concepts considered
| Concept | Signature | Anchor | Orig | Fit | Feas | Port. |
|---|---|---|---|---|---|---|
| **Unfurl**: everything on the page grows like a plant, from its base upward | The Figma monstera cut-out unfurls across the section seam as you scroll and the quote lights up word by word with it | The leaf that overlaps Creators and the quote in the Figma file | 4 | 5 | 5 | 2 |
| Canopy closes: a live drawn forest fills the hero as you scroll | Canvas forest density bound to scroll | Old version of the site | 3 | 4 | 4 | 3 |
| Ten-year timeline: scroll scrubs a site from bare soil to forest | Before/after photo scrub | The ten-year care promise | 3 | 4 | 3 | 3 |

Picked **Unfurl**: it comes straight from the user's own Figma composition (the leaf crossing the seam, the panel with the slanted edge), so it can't be moved to another brand.

## Concept card
```
Idea:        A foundation that grows forests; the page itself grows, from the base up.
Metaphor:    A plant breaking soil and unrolling its leaves.
Signature:   The monstera unfurls (rotate -42 to 0, scale .5 to 1, pivot at the stem) across the
             Creators/Vision seam while the quote is spoken word by word: one scrubbed timeline,
             one driver. It then keeps swaying in a slow wind and leans toward the pointer.
Emotion:     Calm and hopeful, then a small "oh" when the leaf opens.
Motion verb: Unfurl: things rise from their lower edge with a slight rotation, fills grow up from below.
Screenshot:  The leaf fully open over the grey quote, overlapping the green Creators section.
```

## Palette (from Figma)
| Role | Hex | Use |
|---|---|---|
| canopy | `#066306` | hero panel, Creators, footer (Figma #0A9A0A under two 20% black layers) |
| leaf | `#0A9A0A` | tint over the desk photo (multiply), accents |
| sun | `#FFF200` | every primary button, highlight marker (Figma pure yellow, a touch warmer) |
| mist | `#D9D9D9` | Vision and newsletter grounds |
| ink | `#0B130B` | text on mist (Figma used white text on grey, which fails contrast, so ink replaces it) |
| black / white | `#000` / `#FFF` | Plant better, nonprofit, base bar |

## Type
Inter (Google Fonts) 300 / 400 / 600 / 700 / 800, as in Figma.
- Display: 700/800, tracking -0.04 to -0.055em, line-height .85 to 1.05. Sizes follow the Figma px at 1920 as vw (200px = 10.4vw, 250px = 13vw, 150px = 7.8vw, 100px = 5.2vw), clamped for phones.
- Lead: 300, 2 to 3.1vw, tracking -0.01 to -0.025em.
- Body / UI: 15 to 17px, 1.4 to 1.55 leading.

## Grid, rhythm, shape
- Side padding `clamp(20px, 4.2vw, 80px)`; positions mirror Figma (quote column at 58%, statement at 31%).
- Sections alternate full-bleed photo, solid green, mist, black: no two neighbours share a ground.
- Radius rule: controls are full pills; photos take big soft corners (cards 29% of their side, panels `clamp(28px, 5.3vw, 102px)`, the nonprofit photo 13vw), exactly as the Figma ratios.

## Motion language
- One ease: `expo.out` (`expo.inOut` for clip reveals). Big things 1.4 to 1.6 s, text 1.1 to 1.3 s, UI .35 to .6 s. Stagger 35 to 120 ms.
- One clock: Lenis is driven by `gsap.ticker`; the leaf idle and tally ticks also run on it. No scroll listeners or own rAF loops.
- Intro: the green panel opens to its slanted Figma edge while the photo wipes in, then "Hello, there." letters rise from their base.
- Reveals: headings rise word by word from a mask with a 6 deg tilt; photos grow upward (clip inset from the bottom); cards unfurl from their lower-left corner.
- Hovers: buttons fill from below with a curved "soil" edge (yellow fills black, outline fills white or yellow), arrow sprouts upward; cards zoom and reveal a bio; search icon tilts; footer links underline from the centre; socials lift and turn yellow.
- Idle: the leaf sways (two sine winds plus pointer lean), the hero tally ticks, the live dot pulses.
- Reduced motion: no Lenis, no scrub, no intro; everything visible; transitions shortened to nothing.

## Composition plan
```
HERO        [green panel w/ slanted edge | photo full height]  "Hello, there." spans both, tally chip bottom right
ADVENTURE   [full-bleed green-tinted desk photo] centred huge H2, white search pill + yellow round button, results row
CREATORS    [solid green] giant left-aligned H2, 3 rounded portrait cards, centred yellow "Our team"
VISION      [mist] leaf cut-out crossing the seam at left, quote right column, big statement offset 31%
BETTER      [black] half-width rounded forest photo left, H2 across the top, two text columns + buttons
NONPROFIT   [black] huge statement, rounded photo right cut by a rotated black capsule, white line drawn into the footer
FOOTER      [green] brand + socials, three centred link columns
NEWSLETTER  [mist] heading left, email pill + yellow subscribe right
BASE        [black] mark, copyright, colophon with photo credits
```
Phone (390): hero panel on top with a slanted bottom over the photo; creators become a snap carousel with bios visible; the leaf sits above the quote and still unfurls; forest and planting photos become full-width rounded panels.

## Genericness test
- A generic pass would centre a hero over a gradient: replaced by the Figma split panel with its slanted edge.
- A generic pass would fade-up every section: reveals here are all one "unfurl" verb, and the signature is a single scrubbed moment.
- The search bar became a real planting-site finder instead of decoration.

## Images
Free Unsplash photos, credited in the colophon and in `img/credits.json`. WebP, 2000px max, all under 300 KB.
The monstera is an Unsplash studio shot on white, keyed to transparency.

## Multi-page build (demo)
Every menu and footer link now goes to a real page. Pages share `css/site.css`, `js/site.js` (nav, phone menu, toast, newsletter, Lenis, reveals) and one data file, `js/data.js` (sites, people, posts, FAQ, care plan, price).
- `index.html` home, signature unchanged (`app.js`: hero, quick finder, leaf, dusk line)
- `sites.html` all sites: search by place, tree or US zip (nearest first), region/status chips, sort, URL-synced
- `site.html?id=` place, facts, progress meter, native species, ten-year timeline with "now", plant CTA, not-found state
- `plant.html` site, trees, once/monthly, dedication, details, demo receipt (localStorage, $0.00 charged)
- `team.html`, `vision.html` (mission, promise, care years, spend columns), `blog.html` + `post.html?id=`, `about.html` (#policies), `contact.html` (form + #faq)
Inner pages open with the same split panel and slanted edge as the hero; the title letters rise from their base. Fills grow from the soil: meters left to right, spend columns from the base, the timeline line down to "now". Grounds alternate as on the home page.
Extra photos are crops of the existing Unsplash images (`img/site-*.webp`), credited in the colophon and `img/credits.json`.
