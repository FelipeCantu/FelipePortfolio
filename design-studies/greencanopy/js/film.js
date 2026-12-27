/* GreenCanopy home film: the opening, the canopy that closes and parts as you scroll, and the vine's way down the page.
   The leaves themselves are drawn by js/canopy.js. */
(function () {
  'use strict';
  const { $, reduce, hasG } = window.GC;
  const root = document.documentElement, G = window.gsap;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const still = () => { root.classList.remove('film', 'intro', 'growing', 'canopy-top'); return false; };

  /* ---------- films: sharp AV1 where the device decodes it in hardware, H.264 elsewhere ---------- */
  const save = navigator.connection && navigator.connection.saveData;
  const play = (v) => { if (!v.src || !v.paused) return; const p = v.play(); if (p) p.catch(() => {}); };
  function show(v, src) {
    v.src = src; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); v.load(); play(v);
  }
  async function loadHills(v) {
    if (save) return;
    const tall = innerHeight > innerWidth, [w, h] = tall ? [1080, 1920] : [2560, 1440]; let av1 = false;
    try {
      const i = await navigator.mediaCapabilities.decodingInfo({ type: 'file', video: { contentType: 'video/mp4; codecs="av01.0.12M.08"', width: w, height: h, bitrate: 7e6, framerate: 30 } });
      av1 = i.supported && i.smooth && i.powerEfficient;
    } catch (e) { /* older browsers get H.264 */ }
    show(v, `video/hills${tall ? '-m' : ''}${av1 ? '-av1' : ''}.mp4`);
  }

  function start() {
    if (!root.classList.contains('film')) return false;
    if (reduce || !hasG || !window.GCCanopy) return still();
    const canvas = $('#canopy'), K = GCCanopy.create(canvas);
    if (!K) return still();
    const S = K.state, act = $('#act'), act2 = $('#act2'), hero = $('.hero'), adv = $('.adventure'), hills = $('#hills'), forest = $('#forest'), photo = $('[data-hero-photo]');
    const inner = $('.hero-inner'), tally = $('.tally');
    const wide = () => innerWidth > 760;
    let A = 1, H = 1, intro = root.classList.contains('intro') && scrollY < 40, forestOn = false;
    if (!intro) root.classList.remove('intro');
    G.set('[data-intro]', { opacity: 1 }); root.classList.add('ready');
    Object.assign(S, { off: 0, hole: intro ? -.6 : 1, light: intro ? .1 : 1, back: intro ? 1 : 0 });
    loadHills(hills);

    /* ---------- the vine's way down, tied to the layout ---------- */
    function plot() {
      const vw = innerWidth, vh = innerHeight, m = Math.min(vw / 1440, 1.25);
      A = act.offsetHeight - hero.offsetHeight; H = $('.hold').offsetHeight;
      const box = (q) => { const r = $(q).getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height }; };
      const cr = box('.creators'), vi = box('.vision'), be = box('.better'), np = box('.nonprofit'), yo = box('.yours'), yi = box('.yours-in');
      const P = [], to = (x, b, f, leaf, o) => P.push(Object.assign({ x: x * vw, y: b.y + b.h * f, leaf, gap: 175 * m }, o));
      let R;
      if (wide()) {
        to(1.06, cr, .03, 0); to(.87, cr, .115, 170 * m); to(.69, cr, .21, 190 * m); to(.655, cr, .4, 150 * m); to(.52, cr, .56, 120 * m); to(.345, cr, .62, 150 * m); to(.25, cr, .84, 210 * m, { gap: 150 * m });
        to(.12, cr, .95, 290 * m); to(.045, vi, .28, 300 * m, { gap: 200 * m }); to(.075, vi, .7, 270 * m); to(.2, vi, 1.03, 150 * m);
        to(.4, be, .4, 130 * m, { side: 1 }); to(.6, be, .43, 170 * m, { side: 1 }); to(.8, be, .27, 230 * m); to(.93, be, .48, 230 * m); to(.9, be, .84, 200 * m);
        to(.985, np, .14, 150 * m); to(.84, np, .5, 210 * m); to(.6, np, .8, 190 * m); to(.36, np, .93, 170 * m); to(.13, yo, .08, 190 * m); to(.1, yo, .34, 0);
        R = Math.min(yo.h * .335, vw * .3);
      } else {
        const L = Math.min(vw, 560) / 390; const g = { gap: 120 * L };
        to(1.1, cr, .03, 0, g); to(.9, cr, .1, 110 * L, g); to(.93, cr, .3, 90 * L, g); to(.6, cr, .55, 90 * L, g); to(.12, cr, .9, 120 * L, g);
        to(.06, vi, .01, 170 * L, { gap: 130 * L }); to(.4, vi, .1, 165 * L, { gap: 125 * L, side: -1 }); to(.84, vi, .17, 0, g); to(.975, vi, .4, 0, g); to(.95, vi, .92, 0, g);
        to(.93, be, .26, 0, g); to(.88, be, .36, 120 * L, g); to(.7, be, .62, 120 * L, g); to(.9, be, .86, 130 * L, g); to(.97, np, .06, 0, g); to(.95, np, .42, 0, g); to(.6, np, .62, 120 * L, g); to(.1, np, .82, 120 * L, g); to(.05, yo, .04, 100 * L, g); to(.06, yo, .22, 0, g);
        R = Math.min(yo.h * .4, vw * .435);
      }
      // the last stretch: round the words once and a bit, then down into the soil
      const cx = vw / 2, cy = yi.y + yi.h / 2, lf = wide() ? 135 * m : 62, at0 = yo.y - vh * .42, at1 = Math.max(at0 + vh * .3, yo.y + yo.h / 2 - vh * .6);
      const a0 = Math.PI, a1 = a0 + Math.PI * 3.5, N = 22;
      for (let i = 0; i <= N; i++) {
        const t = i / N, a = lerp(a0, a1, t), r = R * (1 + .035 * Math.sin(a * 3 + 1) + (t > .55 ? .03 : -.01));
        P.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, leaf: lf * (i > N - 2 ? .7 : 1), gap: wide() ? 104 * m : 62, side: -1, at: i === 0 ? at0 : i === N ? at1 - vh * .06 : undefined });
      }
      P.push({ x: cx - R * .1, y: cy + R * 1.2, leaf: 0 }, { x: cx, y: yo.y + yo.h + 6, leaf: 0, at: at1 });
      K.stem = wide() ? 7 * Math.max(.8, m) : 4.6; K.setVine(P);
    }

    /* ---------- one place decides what every scroll position looks like ---------- */
    let sy = scrollY, top = null, gone = null;
    const setTop = (v) => { if (top !== v) { top = v; root.classList.toggle('canopy-top', v); } };
    function pose() {
      const vh = innerHeight, p = clamp(sy / A), q = clamp((sy - A) / H), past = sy - A - H;
      if (!intro) {
        // close over the hills
        const c = smooth((p - .1) / .62), o = smooth((q - .04) / .8);
        S.off = past > vh ? 9 : (q > 0 ? .2 * o : 0) + Math.max(0, past) / (vh * .45);
        S.hole = q > 0 ? lerp(-.6, 1, o) : lerp(1, -.6, c);
        S.light = q > 0 ? lerp(.5, 1, smooth(o * 1.6)) : lerp(1, .5, smooth((c - .5) * 2));
        S.glow = q > 0 ? Math.sin(Math.PI * clamp(o * 1.15)) * .9 : Math.sin(Math.PI * clamp(c * 1.05)) * .75;
        S.back = q > 0 ? smooth((.3 - o) * 6) : smooth((c - .72) * 6);
        S.y = past > 0 ? -past : 0;
        setTop(q < .97);
      }
      const t = clamp(p / .16);
      inner.style.opacity = tally.style.opacity = 1 - smooth(t); inner.style.transform = `translateY(${-t * 60}px)`;
      photo.style.transform = `scale(${1 + smooth(p) * .16})`;
      const g = p > .84; if (gone !== g) { gone = g; hero.classList.toggle('gone', g); hero.toggleAttribute('inert', g); g ? hills.pause() : play(hills); }
      if (!forestOn && p > .3) { forestOn = true; if (!save) show(forest, 'video/forest.mp4'); }
      else if (forestOn) { const on = p > .7 && past < vh * 1.1; if (on) play(forest); else if (!forest.paused) forest.pause(); }
    }

    let mouse = [0, 0], last = 0;
    if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', (e) => { mouse = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; }, { passive: true });
    G.ticker.add((time) => {
      const dt = clamp(time - last, .001, .1); last = time;
      sy += (scrollY - sy) * Math.min(1, dt * 14); if (Math.abs(scrollY - sy) < .4 || Math.abs(scrollY - sy) > innerHeight * 3) sy = scrollY;
      if (document.hidden) return; if (K.dead) { setTop(false); if (root.classList.contains('film')) die(); return; }
      pose(); K.frame(time, scrollY, dt, mouse);
    });
    // a lost graphics context leaves a complete page behind
    function die() { still(); hero.classList.remove('gone'); hero.removeAttribute('inert'); inner.style.cssText = tally.style.cssText = photo.style.cssText = ''; ScrollTrigger.refresh(); }

    let rt = 0, rw = innerWidth, rh = innerHeight;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth === rw && Math.abs(innerHeight - rh) < 120) return; rw = innerWidth; rh = innerHeight; K.size(); plot(); }, 140); });
    ScrollTrigger.addEventListener('refresh', plot); plot();
    if (window.ResizeObserver) { let h = 0; new ResizeObserver(() => { const n = document.body.scrollHeight; if (Math.abs(n - h) > 4) { h = n; clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 160); } }).observe($('#main')); }
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !gone) play(hills); });
    // the finder waits under the canopy: reaching it by keyboard or link parts the leaves
    const toFinder = () => { const y = A + H * .9; if (scrollY < y) { GC.lenis ? GC.lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); } };
    adv.addEventListener('focusin', toFinder);
    const glide = GC.glide; GC.glide = (t, f) => { if (t && t.id === 'sites' || (t && adv.contains(t))) { toFinder(); if (f) f.focus({ preventScroll: true }); } else glide(t, f); };

    /* ---------- the greeting ---------- */
    let chars = [];
    if (window.SplitText) hero.querySelectorAll('#hello .line').forEach((l) => { chars = chars.concat(new SplitText(l, { type: 'chars', mask: 'chars' }).chars); });
    const greet = (at) => G.timeline({ delay: at })
      .from(chars.length ? chars : '#hello', { yPercent: 110, rotate: 8, transformOrigin: '0% 100%', duration: 1.2, stagger: .035 }, 0)
      .from('.hero-copy p', { y: 30, opacity: 0, duration: 1.1 }, .35).from('.hero-copy .btn', { y: 30, opacity: 0, duration: 1.1 }, .46)
      .fromTo(tally, { clipPath: 'inset(0% 100% 0% 0% round 99px)' }, { clipPath: 'inset(0% 0% 0% 0% round 99px)', duration: 1.2, ease: 'expo.inOut', clearProps: 'clipPath' }, .4);
    K.loaded.catch(() => { K.dead = true; });
    if (!intro) { K.loaded.then(() => K.jump()).catch(() => {}); if (scrollY < 40) greet(.1); return true; }

    /* ---------- first load: a seed grows into the logo, then the leaves part ---------- */
    const seed = $('#seed'), svg = $('svg', seed), word = $('b', seed), brand = $('.nav .brand svg');
    const trunk = $('[data-trunk]', seed), ring = $('[data-ring]', seed), twigs = seed.querySelectorAll('[data-twig]'), dot = $('[data-dot]', seed);
    [trunk, ring, ...twigs].forEach((p) => { const l = p.getTotalLength(); G.set(p, { strokeDasharray: l + 1, strokeDashoffset: l + 1, opacity: 0 }); });
    const letters = window.SplitText ? new SplitText(word, { type: 'chars', mask: 'chars' }).chars : [word];
    const greeting = greet(0).pause(); const tl = G.timeline({ paused: true });
    const hurry = () => G.to(tl, { timeScale: 3.4, duration: .3 }), evs = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
    const done = () => { evs.forEach((e) => removeEventListener(e, hurry)); intro = false; root.classList.remove('intro', 'growing'); GC.lenis && GC.lenis.start(); };
    GC.lenis && GC.lenis.stop(); scrollTo(0, 0); setTop(true);
    try { sessionStorage.setItem('gc-intro', '1'); } catch (e) { /* private mode */ }
    const grow = (el, d, at, ease = 'power2.inOut') => tl.set(el, { opacity: 1 }, at).to(el, { strokeDashoffset: 0, duration: d, ease }, at);
    tl.to(S, { light: .42, duration: 1.8, ease: 'power1.inOut' }, 0)
      .fromTo(dot, { y: -90, opacity: 0 }, { y: 0, opacity: 1, duration: .62, ease: 'bounce.out' }, .15);
    grow(trunk, .6, .75, 'power2.out'); grow(twigs[0], .35, 1.1); grow(twigs[1], .35, 1.2); grow(ring, .95, 1.15);
    tl.from(letters, { yPercent: 115, rotate: 8, transformOrigin: '0% 100%', duration: .9, stagger: .035, ease: 'expo.out' }, 1.35)
      .to(dot, { scale: 0, transformOrigin: '50% 50%', duration: .4 }, 1.5)
      // the sun finds the clearing
      .to(S, { back: 0, duration: .5 }, 1.75).to(S, { glow: 1, light: .8, duration: 1.1, ease: 'power2.out' }, 1.75)
      .to(S, { hole: .62, duration: 1.45, ease: 'power3.inOut' }, 1.7)
      .fromTo(photo, { filter: 'brightness(1.5)' }, { filter: 'brightness(1)', duration: 2.2, ease: 'power2.out', clearProps: 'filter' }, 2)
      .to(S, { hole: 1, duration: 1.7, ease: 'power3.inOut' }, 3.15).to(S, { glow: 0, light: 1, duration: 1.4 }, 3.4)
      .to(letters, { yPercent: -115, duration: .5, stagger: .014, ease: 'power2.in' }, 3.15)
      .add(() => {
        const a = svg.getBoundingClientRect(), b = brand.getBoundingClientRect();
        G.to(svg, { x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2, scale: b.width / a.width, duration: 1.15 / tl.timeScale(), ease: 'expo.inOut' });
        G.to('.nav', { opacity: 1, duration: .5, delay: .95 / tl.timeScale(), clearProps: 'opacity' });
      }, 3.4)
      .add(() => greeting.play(), 3.95).add(done, 4.95);
    const go = () => { root.classList.add('growing'); evs.forEach((e) => addEventListener(e, hurry, { passive: true })); tl.play(); };
    Promise.race([K.loaded, new Promise((r) => setTimeout(r, 2500))]).then(go, go);
    return true;
  }
  window.GCFilm = { start };
})();
