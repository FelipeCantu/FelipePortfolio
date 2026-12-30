# Salinas Taqueria: unofficial concept

Designed and built by Felipe Cantu Jr. A real taqueria in Arlington, TX that did not commission it. Every page says so.

## Idea
The taqueria sits inside a gas station, and gas stations put prices on a lit board. Here the board lists tacos. The home
page runs from 5:00 am to 8:45 pm in full-screen photos, each with the prices for that hour. Real photos only: no 3D, no
drawings, no generated pictures (Felipe's call, December 27, 2026). LED digits are only ever prices, counts or the time.

## Rules
- No gas brand in any photo. "Exxon" appears in text only, as the way to find the door.
- Menu and prices: the restaurant's Toast page, read December 27, 2026 (`src/data.mjs`). Hours: Google listing.
- Photos: Unsplash License, embedded from images.unsplash.com, each marked "Sample photo".
- noindex on every page and in the headers.

## Tokens
blue #1B3A8C, yellow #F6B81A, red #C8281B, masa #FFF3D6, ink #14110D. Bowlby One (headings), Yellowtail (the word
Taqueria), Work Sans (text), DSEG7 (LED).

## Pages
Written by `node src/build.mjs`. home, menu (search, list), visit, concept, 404. English and Spanish: `data-es` on each
piece of text. GSAP and Lenis only smooth the scroll and raise the headings; reduced motion turns both off.
`src/scene.js`, `js/scene.js`, `js/bag.js` and `img/sign*.webp` belong to the earlier 3D version and are not deployed.

## Customer system demo (branch salinas-demo)
`/demo` shows the site and the owner dashboard side by side; `/owner` is the dashboard alone. Data is in localStorage
(`js/demo-store.js`), shared between the two frames. The chat (`js/chat.js`) uses written rules over the menu, not an AI
service. Emails are shown, never sent.
