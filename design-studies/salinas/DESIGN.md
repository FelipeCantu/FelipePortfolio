# Salinas Taqueria: unofficial concept

Designed and built by Felipe Cantu Jr. A real taqueria in Arlington, TX that did not commission it. Every page says so.

## Idea
The taqueria sits inside a gas station, so the site is one: the roadside price sign lists tacos. Scroll runs the clock from
5:00 am to 8:45 pm; sky, prices and headline change with the hour (`src/scene.js`, Three.js, all drawn in code).
The walking taco fills like a tank (`js/bag.js`). LED digits are only ever prices, counts or the time.

## Rules
- No gas brand anywhere in the drawings. "Exxon" appears in text only, as the way to find the door.
- Menu and prices: the restaurant's Toast page, read December 27, 2026 (`src/data.mjs`). Hours: Google listing.
- Photos: Unsplash License, embedded from images.unsplash.com, each marked "Sample photo".
- noindex on every page and in the headers.

## Tokens
blue #1B3A8C, yellow #F6B81A, red #C8281B, masa #FFF3D6, ink #14110D. Bowlby One (headings), Yellowtail (the word
Taqueria), Work Sans (text), DSEG7 (LED). Stripes red, yellow, cream come from the station's canopy.

## Pages
Written by `node src/build.mjs`; scene bundled with esbuild from `src/scene.js` to `js/scene.js`.
home, menu (search, list), visit, concept, 404. English and Spanish: `data-es` on each piece of text.
Fallback: reduced motion or no WebGL2 shows `img/sign.webp` and the four hours as a list.
