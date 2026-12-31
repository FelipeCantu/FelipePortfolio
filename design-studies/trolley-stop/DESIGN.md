# Trolley Stop Record Shop: design notes

Unofficial homepage concept by Felipe Cantu Jr. The shop did not ask for it. The previous version is in `v1/` in the project files.

**Idea.** The record is a trolley wheel. It plays under a lit theater marquee, stands up, rolls down a steel rail through the whole page, and comes to a stop at the shop's hours.

1. **House lights** (36 frames, plays once on load): bulbs run round the marquee, the sign flickers on, its name lies upside down in the record's shine, and the needle drops. At rest the record keeps turning (40-frame loop).
2. **The scroll** (114 frames): up and over the record, the arm goes home, the record lifts, faces you and rolls off along the rail.
3. **Hand-over.** The last frame is swapped for the same scene without the record, and a cut-out of the record rendered with the same camera and light takes its place. From there it is part of the page: turn = distance / radius, and only the label turns, so the shine stays where the light is.
4. **Bins.** The record files itself behind whichever divider is open.
5. **Stage.** It rolls in, stops, and the theater's stage opens out of its label.
6. **Last stop.** It rolls up to a buffer stop beside the hours; the label shows today's.

Scene: Blender Cycles, `render/scene.py`, built on Felipe's own `vinyl_scene.py` from November (vinyl, walnut and tonearm), with a new set, story and camera. Frames are WebP, one wide set and one upright set.

Fallbacks: reduced motion or no JavaScript gets the lit marquee as a still and a normal page. No WebGL is used. Needle sound is off until pressed, made in the browser, crackle only.

Type: League Gothic, Libre Franklin. Colour: divider yellow #f0be2e, sleeve #eff0ec, sign #fbfcf8, letter red #b3231b, night #030303.
Facts: TravelOK, Google, Oklahoma Gazette, read December 31, 2026. No invented stock, prices, reviews or history.
