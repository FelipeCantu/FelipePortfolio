# Jade Castle: design notes

Unofficial concept website by Felipe Cantu Jr. Jade Castle did not ask for it. Earlier versions are in `v1/` (Dec 12, 2026) and `v2/` (Jan 1, 2027) in the project files.

**Idea: four homes, one window.** A window seat at night: a jade mug, a candle, an open notebook, two record sleeves, a guitar against the seat and fairy lights round the frame. As you scroll, the camera leans in toward the window and the world outside moves through the places in her story:

1. **Japan** (where she was born): dawn, a snow-capped mountain, a blossom branch, petals drifting.
2. **United Kingdom** (where she grew up): rain, rooftops and chimneys, lit windows, drops on the glass.
3. **California** (where she grew up too): a low sun over the sea, palms.
4. **Oklahoma** (home now): a big moon, stars, a lone tree, a fence line, fireflies.

The room moves too (v3, Jan 2): the camera swings through it, a record turns on a turntable, the fairy lights twinkle, the curtains sway, steam rises from the mug, and a keepsake for each home grows in on the seat: a paper crane, a teacup, a seashell and sunglasses, a jar of little lights. The film ends on the mug and the Oklahoma night, and the page takes over: music, her story, live, lessons, contact.

**Film.** Blender Cycles (the `bpy` module, CPU), `render/scene.py`; every frame's state is set in Python, no keyframes. 180 frames, one wide set (1280x720) and one upright set (540x960). `render/enc.py` bakes the text shade into each frame and writes WebP (about 15 KB a frame, 2.2 MB wide, less upright).

**Smoothness, built in from the start.**
- All frames are fetched coarse to fine, so any scroll position soon has a near picture.
- Pictures are decoded ahead, off the main thread, in a window around where you are (at most 36 held).
- The film follows the scroll through an eased follower, so a wheel notch becomes a glide. No scroll hijacking.
- While you scroll slowly, the two neighbouring pictures are mixed so there are no steps; at rest it settles on a whole picture.
- A computer that can't keep up stops mixing and shows the nearest picture.
- The text shade is baked into the pictures, so the browser paints nothing extra over the film.
- Measured in headless Chrome with no graphics card, 1440x900, processor slowed 4 times: 23 to 43 screen refreshes a second after these changes.

**Fallback.** Reduced motion or no JavaScript: the first frame as a still and a normal page.

**Facts** come only from her Norman Music Festival 2026 page (read again January 1, 2027) and an Arts Council OKC event page from May 2021. Nothing about her is invented. Lessons, booking email, shows and releases are marked to confirm with her.

Type: Fraunces, Inter, Caveat. Colour: night #120c09, paper #f6eee2, jade #4fa387, amber #e3a452.

## v3: a working site (Jan 2, 2027)
- **Music:** her EP Getting By (Spotify: released February 12, 2021; Spinning, Rain Song, Anxiety, Your Song) and the 2020 single. Spotify's or SoundCloud's own player loads on the page when pressed. The sleeve is drawn for this concept; her real cover shows only inside Spotify's player.
- **Watch:** six performances from her public YouTube playlist "Jade Castle Performances" (27 videos). The cards are our own design, with no copied thumbnails; YouTube's own player opens in a dialog when pressed.
- **Shows:** no upcoming show found (searched January 2, 2027), so the next show points to her Facebook. "Stages she's played" lists only what her NMF page and the video titles show.
- **Book:** the form checks the name and email, then says plainly that this is a concept, that nothing was sent or saved, and points to her own Facebook and GigSalad pages, and to felipecantujr.com. Her services (singing guitarist, acoustic band; parties, business events, fundraisers) come from her GigSalad page.
- **Works on phones:** a menu button, a dialog that closes with Escape or the ×, keyboard focus kept in the dialog.
