# Design notes

## Portfolio index (`/portfolio`, `components/ProjectIndex.tsx`)

Concept card:

```
Idea:        The screen is the only light in the room: the page is dark, and whichever
             live site is on the monitor lights it in its own color.
Metaphor:    A dark room lit by a monitor at night.
Signature:   Sticky monitor (desktop) swaps sites as you scroll or point at the list:
             a load line crosses the address bar, the domain types in, the new site
             paints in top to bottom, and the room light cross-fades to its color.
Emotion:     Quiet, focused, a little cinematic.
Motion verb: Load and paint (things arrive top to bottom, after a thin load line).
Screenshot:  "Selected work" beside the lit monitor, the page washed in the site's color.
```

Anchor: every showcased project is a live URL, and each screenshot carries its own
palette in Sanity (`tone` = `palette.vibrant`, falling back to lightVibrant, dominant).

Driver: one variable, `active` (row crossing the viewport middle, pointer, focus). It
picks the monitor screen, the room light layer, the lit row, and which frame carries
the `view-transition-name` for the card-to-case-study morph.

System (inside the site's "Midnight Signal" tokens, nothing new added to the palette):
- Type: Bricolage Grotesque 800 for the title (`.work-title`, 4rem to 9.5rem on phones,
  5rem to 8rem beside the monitor, tracking -0.055em) and row titles (2.25rem to 4.25rem).
  JetBrains Mono for meta and the address bar.
- Grid: 12 columns, 6 for the title and the rows, 6 for the monitor, which bleeds off the
  right edge of the viewport.
- Row states (desktop): the lit row is fg / muted with a 2 px rule in its site's color;
  the others drop to subtle (still AA). Hover: the title slides 0.14em, the arrow leaves.
- Phones: one column, each row carries its own address bar and screen, painted in the
  first time it scrolls into view. The room light follows the row in the middle.
- Idle: the monitor slowly pans across the (wider) screenshot, like someone browsing.
  The room light is deliberately static (it sits under the navbar's backdrop blur; a
  breathing light cost ~20 fps).
- Performance: the paint wipe is two opposing translates, never clip-path, so it stays
  on the compositor. Hidden screens pause their pan.
- Reduced motion: no pan, no wipes or typing; every screen and line shows at once.
