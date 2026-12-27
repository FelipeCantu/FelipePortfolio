/* GreenCanopy home: hero intro, quick site finder, creators, the leaf signature, the dusk line.
   Shared nav, menu, smooth scroll, reveals and newsletter live in js/site.js. */
(function () {
  'use strict';
  const { $, $$, esc, fmt, reduce, hasG } = window.GC;
  const D = window.GC_DATA;
  const root = document.documentElement;
  const fine = matchMedia('(pointer: fine)').matches;
  const G = window.gsap;

  const isPhone = matchMedia('(max-width: 760px)').matches;

  /* ---------------- quick site finder (full search lives on the sites page) ---------------- */
  const results = $('#results');
  const q = $('#q');
  const featured = ['atlantic-forest', 'mount-kenya', 'cascade-foothills'];
  function render(term) {
    const t = term.trim().toLowerCase();
    const zip = /^\d{3,5}$/.test(t);
    let list = t
      ? D.sites.filter((x) => [x.name, x.place, x.country, x.zip || '', x.forest, D.regions[x.region], x.country === 'United States' ? 'usa us united states' : '', x.species.map((s) => s.n).join(' ')].join(' ').toLowerCase().includes(t))
      : featured.map(D.site);
    if (zip && !list.length) list = D.sites.filter((x) => x.zip);
    const more = `<a class="link-u" href="sites${t ? '?q=' + encodeURIComponent(term.trim()) : ''}">${t ? 'Open the full search' : `See all ${D.sites.length} sites`}</a>`;
    const status = t
      ? (list.length ? `${zip && !list.some((x) => x.zip === t) ? 'Our US sites' : `${list.length} site${list.length > 1 ? 's' : ''} found for “${esc(term.trim())}”`}. ${more}` : `No site near “${esc(term.trim())}” yet. Try a country, a tree or a US zip code like 97031. ${more}`)
      : `Most visited sites this season. ${more}`;
    results.innerHTML = `<p class="results-status">${status}</p>` + list.slice(0, 6).map((x) => `
      <article class="site">
        <small>${esc(x.place)}${x.zip ? ' ' + x.zip : ''}</small>
        <h3><a href="site?id=${x.id}">${esc(x.name)}</a></h3>
        <p>${esc(x.forest)}</p>
        <div class="row"><b>${fmt(x.planted)} trees</b><a class="btn" href="plant?site=${x.id}" aria-label="Plant here at ${esc(x.name)}">Plant here</a></div>
      </article>`).join('');
    if (hasG && !reduce) G.from($$('.site', results), { y: 24, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'expo.out', clearProps: 'all' });
  }
  render('');
  let qt;
  q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => render(q.value), 160); });
  $('#finder').addEventListener('submit', (e) => { e.preventDefault(); render(q.value); });

  /* ---------------- live tally ---------------- */
  const tallyEl = $('#tally');
  let tally = 2417306;
  const showTally = (v) => { tallyEl.textContent = fmt(v); };

  if (!hasG) {
    if (!reduce) setInterval(() => { tally += 1 + Math.floor(Math.random() * 3); showTally(tally); }, 1600);
    return;
  }
  if (reduce) return;

  const hasSplit = !!window.SplitText;
  const film = window.GCFilm ? GCFilm.start() : false;

  /* ---------------- hero intro: the canopy opens ---------------- */
  if (!film) {
  const panel = $('[data-hero-panel]');
  const photo = $('[data-hero-photo]');
  const h1Lines = $$('#hello .line');
  const panelFrom = isPhone ? 'polygon(0% 0%,100% 0%,100% 0%,0% 0%)' : 'polygon(0% 0%,0% 0%,0% 68%,0% 100%,0% 100%)';
  const panelTo = isPhone ? 'polygon(0% 0%,100% 0%,100% 82%,0% 100%)' : 'polygon(0% 0%,75.4% 0%,75.4% 68%,100% 100%,0% 100%)';

  let chars = [];
  if (hasSplit) h1Lines.forEach((l) => { chars = chars.concat(new SplitText(l, { type: 'chars', mask: 'chars' }).chars); });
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
  }
  let heroVisible = true;
  // The tally keeps ticking on the same clock while the hero is on screen.
  (function tick() {
    G.delayedCall(1.4 + Math.random(), () => { if (heroVisible) { tally += 1 + Math.floor(Math.random() * 3); showTally(tally); } tick(); });
  })();
  // Idle: the hills breathe, a slow drift of the whole photo.
  const drift = film ? null : G.to($('[data-hero-photo]'), { scale: 1.05, xPercent: -1.5, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.6 });
  ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: (s) => { heroVisible = s.isActive; if (drift) drift[s.isActive ? 'resume' : 'pause'](); } });

  // Hero scroll: the photo sinks, the greeting drifts out of frame.
  if (!film) G.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('[data-hero-photo] img', { yPercent: 14, ease: 'none' }, 0)
    .to('#hello', { xPercent: -8, ease: 'none' }, 0)
    .to('.hero-copy', { yPercent: -30, opacity: 0.2, ease: 'none' }, 0);

  if (!film) G.fromTo('[data-adv-bg] img', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.adventure', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Creator cards unfurl in sequence from their lower corner.
  G.from('[data-card]', { y: 90, rotate: 7, transformOrigin: '0% 100%', opacity: 0, duration: 1.4, stagger: 0.12, scrollTrigger: { trigger: '.team', start: 'top 82%' } });

  /* ---------------- SIGNATURE: the leaf unfurls and the vision is spoken ---------------- */
  // One driver: scroll progress moves the leaf AND lights the quote word by word.
  const leaf = $('[data-leaf]');
  const leafImg = $('[data-leaf-img]');
  const quoteP = $('[data-words]');
  let words = [];
  if (hasSplit) words = new SplitText(quoteP, { type: 'words' }).words;
  const sig = G.timeline({
    scrollTrigger: { trigger: '.vision', start: 'top 95%', end: isPhone ? 'top 5%' : 'top 15%', scrub: 1.2 }
  });
  if (!film) sig.fromTo(leaf, { rotate: -42, scale: 0.5, xPercent: -26, yPercent: 18 }, { rotate: 0, scale: 1, xPercent: 0, yPercent: 0, ease: 'none', duration: 1 }, 0);
  if (words.length) sig.fromTo(words, { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.06, duration: 0.3 }, 0.25);
  sig.fromTo('.quote figcaption', { opacity: 0, x: 30 }, { opacity: 1, x: 0, ease: 'none', duration: 0.2 }, 0.8);

  // Idle: the leaf keeps breathing in a slow wind, leaning toward the pointer. Paused off screen.
  let leafOn = false, px = 0, lean = 0;
  ScrollTrigger.create({ trigger: '.vision', start: 'top bottom', end: 'bottom top', onToggle: (s) => { leafOn = s.isActive; } });
  if (fine) addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - 0.5; }, { passive: true });
  const setRot = G.quickSetter(leafImg, 'rotate', 'deg');
  const setSkew = G.quickSetter(leafImg, 'skewY', 'deg');
  if (!film) G.ticker.add((time) => {
    if (!leafOn) return;
    lean += (px * 5 - lean) * 0.04;
    const wind = Math.sin(time * 0.9) * 1.8 + Math.sin(time * 2.3) * 0.6;
    setRot(wind + lean);
    setSkew(Math.sin(time * 1.3) * 0.8);
  });

  /* ---------------- dusk: the white line draws itself across nonprofit + footer ---------------- */
  G.fromTo('.np-cut', { rotate: -60, xPercent: -20 }, { rotate: -44.18, xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.nonprofit', start: 'top bottom', end: 'center center', scrub: true } });
  if (film) return; // the vine takes the line's place
  const line = $('[data-line]');
  const len = line.getTotalLength();
  G.set(line, { strokeDasharray: len, strokeDashoffset: len });
  G.to(line, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.dusk', start: 'top 70%', end: 'center 40%', scrub: true } });
})();
