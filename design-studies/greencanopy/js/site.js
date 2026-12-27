/* GreenCanopy shared runtime: nav, menu, toast, newsletter, smooth scroll, reveals.
   One clock (gsap.ticker), one ease family (expo), a reduced-motion path, and a no-JS-library path. */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap;
  const hasG = !!(G && window.ScrollTrigger);
  const page = document.body.dataset.page || '';
  window.__gcReady = true;

  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const money = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- small storage helper (demo state that survives page changes) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('gc-' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('gc-' + k, JSON.stringify(v)); } catch (e) { /* private mode: keep going */ } }
  };

  /* ---------- toast ---------- */
  const toast = $('#toast');
  let toastT;
  function say(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('show'), 4200);
  }

  const hush = () => { if (toast) toast.classList.remove('show'); };
  window.GC = { $, $$, reduce, hasG, fmt, money, esc, store, say, hush, lenis: null };

  /* ---------- shared site card (sites page, detail page, posts) ---------- */
  const D = window.GC_DATA;
  GC.pct = (s) => (s.goal ? Math.min(100, (s.planted / s.goal) * 100) : 0);
  GC.siteCard = function (s, extra) {
    extra = extra || '';
    const pct = GC.pct(s);
    const tag = s.status === 'opening' ? `<span class="tag">Opens ${s.since}</span>` : '';
    const left = s.status === 'opening' ? 'In the nursery' : `${s.survival}% survive`;
    return `<article class="scard">
      <div class="scard-photo"><img src="${D.src(s)}" srcset="${D.srcset(s)}" sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 33vw" width="${s.w}" height="${s.h}" alt="${esc(s.alt)}" loading="lazy" decoding="async" style="object-position:${s.pos};filter:${s.tone || 'none'}">${tag}</div>
      <div class="scard-body">
        <small>${esc(s.place)}${s.zip ? ' ' + s.zip : ''}</small>
        <h3><a href="site?id=${s.id}">${esc(s.name)}</a></h3>
        <p>${esc(s.forest)}</p>
        ${extra}
        <div class="meter" style="margin-top:14px">
          <div class="meter-track"><span class="meter-fill" style="--p:${pct.toFixed(1)}%"></span></div>
          <div class="meter-txt"><span><b>${fmt(s.planted)}</b> planted</span><span>${Math.round(pct)}% of ${fmt(s.goal)}</span></div>
        </div>
        <div class="row"><span style="font-size:14px;font-weight:600">${left}</span><a class="btn" href="plant?site=${s.id}" aria-label="Plant here at ${esc(s.name)}">Plant here</a></div>
      </div>
    </article>`;
  };

  /* ---------- phone menu: the link to the footer upgrades to a real menu ---------- */
  const menuBtn = $('#menuBtn');
  const menu = $('#menu');
  if (menuBtn && menu) {
    menuBtn.setAttribute('role', 'button');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-controls', 'menu');
    const setMenu = (open) => {
      root.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.querySelector('span').textContent = open ? 'Close' : 'Menu';
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (open) { menu.removeAttribute('inert'); setTimeout(() => { const a = $('a', menu); a && a.focus(); }, 60); if (GC.lenis) GC.lenis.stop(); }
      else { menu.setAttribute('inert', ''); if (GC.lenis) GC.lenis.start(); }
    };
    menu.setAttribute('inert', '');
    menuBtn.addEventListener('click', (e) => { e.preventDefault(); setMenu(!root.classList.contains('menu-open')); });
    menuBtn.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); menuBtn.click(); } });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); } });
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  }

  /* ---------- newsletter (every page) ---------- */
  const nl = $('#nlForm');
  if (nl) nl.addEventListener('submit', (e) => {
    e.preventDefault();
    const em = $('#email');
    if (!em.value || !em.checkValidity()) { em.focus(); say('Please enter an email address like name@example.com.'); return; }
    em.value = '';
    say('Thanks, you are on the list. This is a demo site, so nothing was sent or stored.');
  });

  /* ---------- no GSAP: plain but complete ---------- */
  if (!hasG) { root.classList.add('ready'); return; }

  G.registerPlugin(ScrollTrigger);
  const hasSplit = !!window.SplitText;
  if (hasSplit) G.registerPlugin(SplitText);
  G.defaults({ ease: 'expo.out' });

  /* ---------- smooth scroll on the one clock ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ autoRaf: false, lerp: 0.1, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    G.ticker.add((t) => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
    GC.lenis = lenis;
  }
  function glide(target, focusEl) {
    if (lenis) lenis.scrollTo(target === 'top' ? 0 : target, { offset: -90, duration: 1.4 });
    else if (target === 'top') scrollTo({ top: 0 });
    else target.scrollIntoView();
    if (focusEl) setTimeout(() => focusEl.focus({ preventScroll: true }), lenis ? 900 : 0);
  }
  GC.glide = glide;
  // In-page links glide; focus follows for keyboard users.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.id === 'menuBtn') return;
    const id = a.getAttribute('href');
    if (id === '#') return;
    const target = id === '#top' ? 'top' : $(id);
    if (!target) return;
    e.preventDefault();
    const f = a.hasAttribute('data-focus') ? $(a.dataset.focus) : (id === '#main' ? $('#main') : null);
    glide(target, f);
    history.replaceState(null, '', id === '#top' ? location.pathname + location.search : id);
  });

  /* ---------- nav: goes solid past the head, hides on the way down ---------- */
  const nav = $('#nav');
  ScrollTrigger.create({
    start: 'top -80', end: 'max',
    onUpdate: (s) => {
      nav.classList.toggle('is-solid', s.scroll() > innerHeight * 0.6);
      nav.classList.toggle('is-hidden', s.direction === 1 && s.scroll() > innerHeight && !nav.contains(document.activeElement) && !root.classList.contains('menu-open'));
    },
    onLeaveBack: () => nav.classList.remove('is-solid', 'is-hidden')
  });

  /* ---------- tree counter: without the film it fades out as the hero leaves, so it never slides under the nav ---------- */
  const tally = $('.tally'), heroEl = $('.hero');
  if (tally && heroEl) ScrollTrigger.create({
    trigger: heroEl, start: 'top top', end: '45% top',
    onUpdate: (s) => {
      if (root.classList.contains('film')) return;
      tally.style.opacity = 1 - s.progress;
      tally.style.visibility = s.progress > 0.99 ? 'hidden' : '';
    }
  });

  // Page scripts render their content before DOMContentLoaded, so bind motion after them.
  document.addEventListener('DOMContentLoaded', () => {
    if (location.hash && $(location.hash)) setTimeout(() => glide($(location.hash), $(location.hash).matches('input,select,textarea') ? $(location.hash) : null), 400);
    if (reduce) { root.classList.add('ready'); return; }
    motion();
    addEventListener('load', () => ScrollTrigger.refresh());
  });

  function motion() {
    /* ----- inner page head: the canopy opens, the title rises from its base ----- */
    const ph = $('.phead');
    if (ph) {
      const isPhone = matchMedia('(max-width: 760px)').matches;
      const panel = $('.phead-panel', ph);
      const img = $('.phead-photo img', ph);
      let chars = [];
      const splits = [];
      if (hasSplit) $$('h1 .line', ph).forEach((l) => { const sp = new SplitText(l, { type: 'chars', mask: 'chars' }); splits.push(sp); chars = chars.concat(sp.chars); });
      // Masks clip descenders once the letters have landed, so hand the plain text back.
      const tl = G.timeline({ delay: 0.05, onComplete: () => { root.classList.add('ready'); splits.forEach((sp) => sp.revert()); } });
      G.set('[data-intro]', { opacity: 1 });
      if (!isPhone && panel) tl.fromTo(panel, { clipPath: 'polygon(0% 0%,0% 0%,0% 68%,0% 100%,0% 100%)' }, { clipPath: 'polygon(0% 0%,75.4% 0%,75.4% 68%,100% 100%,0% 100%)', duration: 1.4, ease: 'expo.inOut' }, 0);
      if (img) tl.fromTo(img, { scale: 1.28 }, { scale: 1.06, duration: 2.2 }, 0);
      tl.from(chars.length ? chars : $('h1', ph), { yPercent: 110, rotate: 8, transformOrigin: '0% 100%', duration: 1.15, stagger: 0.03 }, isPhone ? 0.1 : 0.5)
        .from($$('.lead, .acts, .back, .chip-note', ph), { y: 26, opacity: 0, duration: 1, stagger: 0.08 }, isPhone ? 0.35 : 0.85);
      if (img) G.to(img, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: ph, start: 'top top', end: 'bottom top', scrub: true } });
    } else if (page !== 'home') {
      root.classList.add('ready');
    }

    /* ----- headings: words unfurl from their base ----- */
    $$('[data-split]').forEach((el) => {
      if (!hasSplit) { G.from(el, { y: 60, opacity: 0, duration: 1.2, scrollTrigger: { trigger: el, start: 'top 88%' } }); return; }
      const s = new SplitText(el, { type: 'lines,words', mask: 'lines', linesClass: 'ln' });
      G.from(s.words, { yPercent: 115, rotate: 6, transformOrigin: '0% 100%', duration: 1.3, stagger: 0.05, onComplete: () => s.revert(), scrollTrigger: { trigger: el, start: 'top 88%' } });
    });

    /* ----- blocks rise; groups of cards unfurl from their lower-left corner ----- */
    G.set('[data-reveal]', { y: 50, opacity: 0 });
    ScrollTrigger.batch('[data-reveal]', { start: 'top 90%', onEnter: (els) => G.to(els, { y: 0, opacity: 1, duration: 1.2, stagger: 0.08, overwrite: true }) });
    $$('[data-unfurl]').forEach((group) => {
      G.from(group.children, { y: 80, rotate: 5, transformOrigin: '0% 100%', opacity: 0, duration: 1.3, stagger: 0.09, scrollTrigger: { trigger: group, start: 'top 85%' } });
    });

    /* ----- photos grow upward like a shoot breaking soil ----- */
    $$('[data-grow]').forEach((el) => {
      G.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } });
    });
    $$('[data-parallax]').forEach((img) => {
      G.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* ----- fills grow: meters from the left, spend columns from the base ----- */
    $$('[data-meter]').forEach((m) => {
      G.from($('.meter-fill', m), { scaleX: 0, duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: m, start: 'top 92%' } });
    });
    $$('[data-rise]').forEach((b, i) => {
      G.from(b, { scaleY: 0, duration: 1.5, ease: 'expo.inOut', delay: (i % 4) * 0.08, scrollTrigger: { trigger: b.closest('[data-rise-group]') || b, start: 'top 80%' } });
    });
    // Timeline: the sun line grows down to "now" as you read.
    $$('.timeline').forEach((t) => {
      const g = $('.timeline-grow', t);
      if (!g) return;
      const done = parseFloat(getComputedStyle(g).getPropertyValue('--done')) || 0;
      G.fromTo(g, { scaleY: 0 }, { scaleY: done, ease: 'none', scrollTrigger: { trigger: t, start: 'top 70%', end: 'bottom 60%', scrub: 0.8 } });
    });

    // The small leaf on inner pages sways in the same slow wind as the home signature.
    $$('[data-sway]').forEach((el) => {
      G.fromTo(el, { rotate: -30, scale: 0.6 }, { rotate: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 100%', end: 'top 55%', scrub: 1.2 } });
    });
  }
})();
