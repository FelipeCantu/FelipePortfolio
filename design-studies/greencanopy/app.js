/* GreenCanopy: one clock (gsap.ticker), one driver per idea, a reduced-motion path. */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const G = window.gsap;
  const hasG = !!(G && window.ScrollTrigger);
  window.__gcReady = true;

  /* ---------------- toast ---------------- */
  const toast = $('#toast');
  let toastT;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  /* ---------------- site finder ---------------- */
  const sites = [
    { n: 'Sierra Madre slopes', p: 'Jalisco, Mexico', s: 'Pine and oak', t: 312000, k: 'mexico jalisco latin america pine oak' },
    { n: 'Atlantic Forest corridor', p: 'Bahia, Brazil', s: 'Native rainforest mix', t: 905000, k: 'brazil bahia rainforest south america' },
    { n: 'Mount Kenya farms', p: 'Meru, Kenya', s: 'Fruit and shade trees', t: 540000, k: 'kenya meru africa fruit farm' },
    { n: 'Cascade foothills', p: 'Hood River, Oregon 97031', s: 'Douglas fir and western red cedar', t: 128000, k: 'usa us united states oregon or 97031 970 fir cedar pacific northwest' },
    { n: 'Appalachian ridge', p: 'Hazard, Kentucky 41701', s: 'Oak, hickory and chestnut', t: 96000, k: 'usa us united states kentucky ky 41701 417 appalachia oak' },
    { n: 'Osa Peninsula', p: 'Puntarenas, Costa Rica', s: 'Tropical hardwoods', t: 210000, k: 'costa rica central america tropical puntarenas' }
  ];
  const results = $('#results');
  const q = $('#q');
  const fmt = (n) => n.toLocaleString('en-US');
  function render(term) {
    const t = term.trim().toLowerCase();
    let list = t ? sites.filter((x) => (x.n + ' ' + x.p + ' ' + x.s + ' ' + x.k).toLowerCase().includes(t)) : sites.slice(0, 3);
    const status = t
      ? (list.length ? `${list.length} site${list.length > 1 ? 's' : ''} found for “${term.trim()}”` : `No site near “${term.trim()}” yet. Try a country, a region or a US zip code like 97031.`)
      : 'Most visited sites this season. Search to see all six.';
    results.innerHTML = `<p class="results-status">${status}</p>` + list.map((x) => `
      <article class="site">
        <small>${x.p}</small>
        <h3>${x.n}</h3>
        <p>${x.s}</p>
        <div class="row"><b>${fmt(x.t)} trees</b><button class="btn" type="button" data-plant="${x.n}" aria-label="Plant here at ${x.n}">Plant here</button></div>
      </article>`).join('');
    if (hasG && !reduce) G.from($$('.site', results), { y: 24, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'expo.out', clearProps: 'all' });
  }
  render('');
  let qt;
  q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => render(q.value), 160); });
  $('#finder').addEventListener('submit', (e) => { e.preventDefault(); render(q.value); });
  results.addEventListener('click', (e) => {
    const b = e.target.closest('[data-plant]');
    if (b) say(`Thank you! A sapling is reserved at ${b.dataset.plant}. This is a design study, so nothing is charged.`);
  });

  /* ---------------- team toggle ---------------- */
  const teamBtn = $('#teamBtn');
  const teamMore = $('#teamMore');
  teamBtn.addEventListener('click', () => {
    const open = teamBtn.getAttribute('aria-expanded') !== 'true';
    teamBtn.setAttribute('aria-expanded', open);
    teamMore.classList.toggle('open', open);
    teamBtn.textContent = open ? 'Show less' : 'Our team';
    if (hasG) setTimeout(() => ScrollTrigger.refresh(), 750);
  });

  /* ---------------- newsletter ---------------- */
  $('#nlForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const em = $('#email');
    if (!em.value || !em.checkValidity()) { em.focus(); say('Please enter a valid email address.'); return; }
    em.value = '';
    say('You are on the list. (Design study: nothing was sent or stored.)');
  });

  /* ---------------- live tally ---------------- */
  const tallyEl = $('#tally');
  let tally = 2417306;
  const showTally = (v) => { tallyEl.textContent = fmt(Math.round(v)); };

  /* ---------------- no GSAP: plain but complete ---------------- */
  if (!hasG) {
    root.classList.add('ready');
    if (!reduce) setInterval(() => { tally += 1 + Math.floor(Math.random() * 3); showTally(tally); }, 1600);
    return;
  }

  G.registerPlugin(ScrollTrigger);
  const hasSplit = !!window.SplitText;
  if (hasSplit) G.registerPlugin(SplitText);
  const ease = 'expo.out';
  G.defaults({ ease });

  /* ---------------- smooth scroll on the one clock ---------------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ autoRaf: false, lerp: 0.1, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    G.ticker.add((t) => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
  }
  // In-page links go through Lenis so they glide; focus follows for keyboard users.
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? document.body : $(id);
    if (!target) return;
    e.preventDefault();
    const focusTarget = a.hasAttribute('data-focus-search') ? q : (id === '#main' ? $('#main') : null);
    if (lenis) lenis.scrollTo(id === '#top' ? 0 : target, { offset: 0, duration: 1.4 });
    else if (id === '#top') scrollTo({ top: 0 });
    else target.scrollIntoView();
    if (focusTarget) setTimeout(() => focusTarget.focus({ preventScroll: true }), lenis ? 900 : 0);
    history.replaceState(null, '', id === '#top' ? location.pathname : id);
  }));

  /* ---------------- reduced motion: everything visible, no scrub ---------------- */
  if (reduce) {
    root.classList.add('ready');
    navState();
    return;
  }

  /* ---------------- hero intro: the canopy opens ---------------- */
  const panel = $('[data-hero-panel]');
  const photo = $('[data-hero-photo]');
  const h1Lines = $$('#hello .line');
  const isPhone = matchMedia('(max-width: 760px)').matches;
  const panelFrom = isPhone ? 'polygon(0% 0%,100% 0%,100% 0%,0% 0%)' : 'polygon(0% 0%,0% 0%,0% 68%,0% 100%,0% 100%)';
  const panelTo = isPhone ? 'polygon(0% 0%,100% 0%,100% 82%,0% 100%)' : 'polygon(0% 0%,75.4% 0%,75.4% 68%,100% 100%,0% 100%)';

  let chars = [];
  if (hasSplit) {
    h1Lines.forEach((l) => { const s = new SplitText(l, { type: 'chars', mask: 'chars' }); chars = chars.concat(s.chars); });
  }
  const intro = G.timeline({ delay: 0.1, onComplete: () => root.classList.add('ready') });
  G.set('[data-intro]', { opacity: 1 });
  intro
    .fromTo(panel, { clipPath: panelFrom }, { clipPath: panelTo, duration: 1.5, ease: 'expo.inOut' }, 0)
    .fromTo($('img', photo), { scale: 1.3 }, { scale: 1.08, duration: 2.4, ease: 'expo.out' }, 0)
    .from(chars.length ? chars : '#hello', { yPercent: 110, rotate: 8, transformOrigin: '0% 100%', duration: 1.2, stagger: 0.035 }, 0.55)
    .from('.hero-copy p', { y: 30, opacity: 0, duration: 1.1 }, 0.95)
    .from('.hero-copy .btn', { y: 30, opacity: 0, duration: 1.1 }, 1.08)
    .from('.tally', { y: 20, opacity: 0, duration: 1 }, 1.2)
    .add(() => {
      const o = { v: tally - 4200 };
      G.to(o, { v: tally, duration: 2, ease: 'expo.out', onUpdate: () => showTally(o.v) });
    }, 1.2);
  // The tally keeps ticking on the same clock while the hero is on screen.
  (function tick() {
    G.delayedCall(1.4 + Math.random(), () => { if (heroVisible) { tally += 1 + Math.floor(Math.random() * 3); showTally(tally); } tick(); });
  })();
  // Idle: the hills breathe, a slow drift of the whole photo (container, so it never fights the scroll tween).
  const drift = G.to(photo, { scale: 1.05, xPercent: -1.5, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 });
  let heroVisible = true;
  ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: (s) => { heroVisible = s.isActive; drift[s.isActive ? 'resume' : 'pause'](); } });

  // Hero scroll: the photo sinks, the greeting drifts out of frame.
  G.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to($('img', photo), { yPercent: 14, ease: 'none' }, 0)
    .to('#hello', { xPercent: -8, ease: 'none' }, 0)
    .to('.hero-copy', { yPercent: -30, opacity: 0.2, ease: 'none' }, 0);

  /* ---------------- headings: lines unfurl from their base ---------------- */
  $$('[data-split]').forEach((el) => {
    if (!hasSplit) { G.from(el, { y: 60, opacity: 0, duration: 1.2, scrollTrigger: { trigger: el, start: 'top 85%' } }); return; }
    const s = new SplitText(el, { type: 'lines,words', mask: 'lines', linesClass: 'ln' });
    G.from(s.words, { yPercent: 115, rotate: 6, transformOrigin: '0% 100%', duration: 1.3, stagger: 0.05, scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  /* ---------------- reveals ---------------- */
  G.set('[data-reveal]', { y: 50, opacity: 0 });
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    onEnter: (els) => G.to(els, { y: 0, opacity: 1, duration: 1.2, stagger: 0.08, overwrite: true })
  });
  // Photos grow upward like a shoot breaking soil.
  $$('[data-grow]').forEach((el) => {
    G.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 80%' } });
  });
  $$('[data-parallax]').forEach((img) => {
    G.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  G.fromTo('[data-adv-bg] img', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.adventure', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Creator cards unfurl in sequence from their lower corner.
  G.from('[data-card]', { y: 90, rotate: 7, transformOrigin: '0% 100%', opacity: 0, duration: 1.4, stagger: 0.12, scrollTrigger: { trigger: '.team', start: 'top 82%' } });

  /* ---------------- SIGNATURE: the leaf unfurls and the vision is spoken ---------------- */
  // One driver: scroll progress p (0..1) moves the leaf AND lights the quote word by word.
  const leaf = $('[data-leaf]');
  const leafImg = $('[data-leaf-img]');
  const quoteP = $('[data-words]');
  let words = [];
  if (hasSplit) words = new SplitText(quoteP, { type: 'words' }).words;
  const sig = G.timeline({
    scrollTrigger: { trigger: '.vision', start: 'top 95%', end: isPhone ? 'top 5%' : 'top 15%', scrub: 1.2 }
  });
  sig.fromTo(leaf, { rotate: -42, scale: 0.5, xPercent: -26, yPercent: 18 }, { rotate: 0, scale: 1, xPercent: 0, yPercent: 0, ease: 'none', duration: 1 }, 0);
  if (words.length) sig.fromTo(words, { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.06, duration: 0.3 }, 0.25);
  sig.fromTo('.quote figcaption', { opacity: 0, x: 30 }, { opacity: 1, x: 0, ease: 'none', duration: 0.2 }, 0.8);

  // Idle: the leaf keeps breathing in a slow wind, leaning toward the pointer. Paused off screen.
  let leafOn = false, px = 0, lean = 0;
  ScrollTrigger.create({ trigger: '.vision', start: 'top bottom', end: 'bottom top', onToggle: (s) => { leafOn = s.isActive; } });
  if (fine) addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - 0.5; }, { passive: true });
  const setRot = G.quickSetter(leafImg, 'rotate', 'deg');
  const setSkew = G.quickSetter(leafImg, 'skewY', 'deg');
  G.ticker.add((time) => {
    if (!leafOn) return;
    lean += (px * 5 - lean) * 0.04;
    const wind = Math.sin(time * 0.9) * 1.8 + Math.sin(time * 2.3) * 0.6;
    setRot(wind + lean);
    setSkew(Math.sin(time * 1.3) * 0.8);
  });

  /* ---------------- dusk: the white line draws itself across nonprofit + footer ---------------- */
  const line = $('[data-line]');
  const len = line.getTotalLength();
  G.set(line, { strokeDasharray: len, strokeDashoffset: len });
  G.to(line, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.dusk', start: 'top 70%', end: 'center 40%', scrub: true } });
  G.fromTo('.np-cut', { rotate: -60, xPercent: -20 }, { rotate: -44.18, xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.nonprofit', start: 'top bottom', end: 'center center', scrub: true } });

  /* ---------------- nav ---------------- */
  navState();
  function navState() {
    const nav = $('#nav');
    const links = $$('.nav-links a:not(.btn)');
    ScrollTrigger.create({
      start: 'top -80', end: 'max',
      onUpdate: (s) => {
        nav.classList.toggle('is-solid', s.scroll() > innerHeight * 0.7);
        nav.classList.toggle('is-hidden', s.direction === 1 && s.scroll() > innerHeight && !nav.contains(document.activeElement));
      },
      onLeaveBack: () => nav.classList.remove('is-solid', 'is-hidden')
    });
    links.forEach((a) => {
      const sec = $(a.getAttribute('href'));
      if (sec) ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => a.setAttribute('aria-current', s.isActive ? 'true' : 'false') });
    });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
