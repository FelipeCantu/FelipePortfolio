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

## The canopy (home page, December 2026)
The name became the opening. Real monstera leaves (one photograph, bent and lit in WebGL2) close over the screen and part.
`js/canopy.js` draws the leaves and the vine, `js/film.js` directs them. No library beyond GSAP and Lenis, no build step.

1. **Intro, about 5 seconds, once per session** (`/?intro` replays it): a dark canopy fills the page, a yellow seed drops and
   grows into the tree logo, sunlight comes through the leaves, and they part onto misty hills at sunrise while the logo flies
   to the nav. A tap, key or scroll speeds it up.
2. **Scroll, 230vh sticky act**: the canopy closes over the bare hills, then opens on a living forest from above with the site
   finder in it. The finder is sticky for another 95vh (`.hold`) while the leaves part.
3. **The vine** grows down the page with the scroll and unfurls leaves behind its tip. It runs behind the cards and the words, takes the place
   of the photo leaf and the white dusk line, and ends as the logo: a ring round "The next one is yours." and a trunk into the
   footer. Its stops are in `plot()` in `js/film.js`, tied to page elements, with separate lists for desktop and phone.

Films: Pexels 16607105 from the 4K original (`video/hills-av1.mp4` 2560x1440, `hills-m-av1.mp4` 1080x1920, H.264 at 1080p elsewhere)
and 10883694 (`video/forest.mp4`, 1080p). `img/leaf-map.webp` holds the leaf's veins in grey and its outline in alpha.
Hero type is smaller than before (`min(7.6vw, 14.5vh)`, max 146px) so the film shows and it fits laptop screens.
Fallbacks: reduced motion, no JavaScript or no WebGL2 get the Figma split panel, the photo leaf and a drawn ring, and load no film;
data saver keeps the stills. The mouse arrow stays normal.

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
- Display: 700/800, tracking -0.04 to -0.055em, line-height .85 to 1.05. The Figma px at 1920 is the character, not the
  size: a 1:1 vw copy was too big on real laptops (1366x768, 1280x720 at Windows scaling), so every display size now
  sits about 10 to 25% under the Figma ratio and the big ones are height-aware (`min(vw, vh)`), so each section's
  heading plus its key content or CTA fits in one 720px-tall screen.
  | Role | Token (clamp) | @1366x768 | @1920x1080 |
  |---|---|---|---|
  | Hero "Hello, there." | `clamp(64px, min(9.2vw, 17.5vh), 184px)` (portrait tablet 11vw) | 126 | 177 |
  | Creators | `clamp(64px, min(10.4vw, 19vh), 210px)` | 142 | 200 |
  | Adventure | `clamp(52px, min(7.8vw, 14.5vh), 152px)` (one line on laptops) | 107 | 150 |
  | Inner page title (`.phead h1`) | `clamp(48px, min(7vw, 13.5vh), 136px)`; phone `clamp(44px, 13vw, 64px)` | 96 | 134 |
  | Nonprofit statement | `clamp(42px, min(6.3vw, 12.5vh), 124px)`, max 12.4em so it breaks in 3 lines like Figma | 86 | 121 |
  | Section heading (`.h-sec`) | `clamp(40px, min(5vw, 10vh), 96px)`; phone `clamp(36px, 10.5vw, 52px)` | 68 | 96 |
  | Plant better H2 | `clamp(32px, 4.3vw, 84px)` | 59 | 83 |
  | Welcome statement | `clamp(30px, 3.9vw, 78px)`, max-width 60vw | 53 | 75 |
  | Mid heading (`.h-mid`), newsletter H2 | `clamp(28px, 2.8vw, 54px)` | 38 | 54 |
  | Big numbers (stats, spend, total) | `clamp(36 to 40px, 3.6vw, 68px)` | 49 | 68 |
- Lead: 300, `clamp(18px, 1.4 to 1.8vw, 26 to 34px)` (hero and page-head lead, finder line, Plant better columns),
  `.big-lede` `clamp(22px, 2.3vw, 44px)`, quotes `2.4 to 2.8vw`; tracking -0.01 to -0.025em, measure 22 to 34ch.
- Body / UI: 15 to 17px, 1.4 to 1.55 leading. Footer links and taglines `clamp(15px, 1.1vw, 21px)`, footer heads
  `clamp(18px, 1.5vw, 30px)`, card titles `1.5 to 1.7vw` capped at 28 to 32px.
- Controls: `.btn--lg` is `clamp(52px, 3.8vw, 72px)` tall with 16 to 22px type (was up to 108px); search pill
  `clamp(58px, 4.6vw, 88px)`, newsletter field and button `clamp(52px, 3.6vw, 68px)`.

## Grid, rhythm, shape
- Side padding `clamp(20px, 4.2vw, 80px)`; positions mirror Figma (quote column at 58%, statement at 31%).
- Sections alternate full-bleed photo, solid green, mist, black: no two neighbours share a ground.
- Section heights: hero 100svh; inner page heads `clamp(560px, 84svh, 940px)`; Plant better and Nonprofit
  `clamp(..., min(52vw, 100svh), 1000px)` so they never outgrow a short screen; Vision `clamp(520px, 44vw, 860px)`
  (just past the leaf's bottom); spend columns `clamp(340px, min(30vw, 56vh), 540px)`. Bands pad
  `clamp(72px, 6.5vw, 128px)`, section paddings run about 5 to 8vw (was 7 to 14vw). Portrait tablets centre the
  hero stack instead of leaving the lower half empty.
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
