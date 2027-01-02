(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var seg = function (x, a, b) { return clamp((x - a) / (b - a)); };
  var ease = function (t) { return t * t * (3 - 2 * t); };
  var root = document.documentElement;
  var GO = root.classList.contains('go');

  /* ---------- small things that work everywhere ---------- */
  var body = document.body;
  var rec = $('#record');
  function spin() { rec.classList.toggle('playing'); }
  rec.addEventListener('click', spin);
  rec.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); spin(); } });

  /* menu on phones */
  var navEl = $('#nav'), burger = $('#burger');
  function menu(open) {
    navEl.classList.toggle('open', open); burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    body.classList.toggle('locked', open);
  }
  burger.addEventListener('click', function () { menu(!navEl.classList.contains('open')); });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });

  /* dialog for videos and notices */
  var modal = $('#modal'), mTitle = $('#m-title'), mBody = $('#m-body'), mBox = $('.m-box', modal), lastFocus = null;
  function openModal(title, html, notice) {
    lastFocus = document.activeElement;
    mTitle.textContent = title; mBody.innerHTML = html; mBox.classList.toggle('notice', !!notice);
    modal.hidden = false; body.classList.add('locked');
    setTimeout(function () { $('.m-x', modal).focus(); }, 30);
  }
  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true; mBody.innerHTML = ''; body.classList.remove('locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('[data-close]', modal).forEach(function (el) { el.addEventListener('click', closeModal); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); menu(false); }
    if (e.key === 'Tab' && !modal.hidden) {
      var f = $$('button, a[href], iframe', mBox); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* her performances play in YouTube's own player, loaded only when pressed */
  $$('[data-yt]').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-yt'), t = b.getAttribute('data-title');
      openModal(t,
        '<div class="frame"><iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1" title="' + t.replace(/"/g, '&quot;') + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>' +
        '<p class="m-small" style="margin-top:12px">Playing from YouTube. <a href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener" style="color:#cfe6dc">Open on YouTube ↗</a></p>');
    });
  });

  /* the music player: her EP on Spotify, or her SoundCloud, loaded only when pressed */
  var SRC = {
    spotify: { url: 'https://open.spotify.com/embed/album/54t91wCj5R6zgLGQm9Ol7a?theme=0', h: 352, title: 'Getting By on Spotify' },
    soundcloud: { url: 'https://w.soundcloud.com/player/?url=' + encodeURIComponent('https://soundcloud.com/jadecastlemusic') + '&color=%234fa387&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&visual=false', h: 400, title: 'Jade Castle on SoundCloud' }
  };
  var pane = $('#pane'), paneHTML = pane.innerHTML, current = 'spotify';
  function wireLoad() { var l = $('#load'); if (l) l.addEventListener('click', function () { loadPlayer(current); }); }
  function loadPlayer(k) {
    var c = SRC[k];
    pane.innerHTML = '<iframe src="' + c.url + '" height="' + c.h + '" title="' + c.title + '" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>';
    rec.classList.add('playing');
  }
  function showTab(k) {
    current = k;
    $$('.tabs button').forEach(function (t) { t.setAttribute('aria-selected', t.getAttribute('data-src') === k ? 'true' : 'false'); });
    if (k === 'spotify') pane.innerHTML = paneHTML;
    else pane.innerHTML = '<p class="meta" style="margin-top:0">Sixteen tracks on her SoundCloud, from Oklahoma City.</p><button class="btn load" id="load"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span>Play here</span></button><p class="fine">Loads SoundCloud\'s own player on this page.</p>';
    wireLoad();
  }
  $$('.tabs button').forEach(function (t) { t.addEventListener('click', function () { showTab(t.getAttribute('data-src')); }); });
  wireLoad();
  $$('[data-play]').forEach(function (a) { a.addEventListener('click', function () { if (current === 'spotify' && $('#load')) setTimeout(function () { loadPlayer('spotify'); }, 700); }); });

  /* booking: the form works all the way through, then says plainly that this is a concept */
  $$('[data-topic]').forEach(function (a) { a.addEventListener('click', function () { $('#topic').value = a.getAttribute('data-topic'); }); });
  $('#form').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#f-name'), email = $('#f-email'), err = $('#err'), bad = [];
    name.removeAttribute('aria-invalid'); email.removeAttribute('aria-invalid');
    if (!name.value.trim()) { bad.push('your name'); name.setAttribute('aria-invalid', 'true'); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { bad.push('an email address'); email.setAttribute('aria-invalid', 'true'); }
    if (bad.length) { err.textContent = 'Please add ' + bad.join(' and ') + '.'; (bad[0] === 'your name' ? name : email).focus(); return; }
    err.textContent = '';
    e.target.reset();
    openModal('This is a concept site',
      '<p>Thanks for trying it. This page is an unofficial website idea made by Felipe Cantu Jr, not Jade Castle\'s own site, so nothing you typed was sent or saved.</p>' +
      '<p>To reach Jade about a show or lessons, use her own pages:</p>' +
      '<div class="btns"><a class="btn small" href="https://www.facebook.com/jadecastlemusic" target="_blank" rel="noopener">Jade on Facebook ↗</a><a class="btn small ghost" href="https://www.gigsalad.com/jade_castle_oklahoma_city" target="_blank" rel="noopener">Jade on GigSalad ↗</a></div>' +
      '<p class="m-small" style="margin-top:22px">Want a website like this for your band or business? <a href="https://felipecantujr.com" target="_blank" rel="noopener" style="color:#cfe6dc">felipecantujr.com ↗</a></p>', true);
  });

  /* headings and blocks rise in as they come into view */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && GO) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    rv.forEach(function (el) { io.observe(el); });
    setTimeout(function () { rv.forEach(function (el) { el.classList.add('in'); }); }, 12000);
  } else rv.forEach(function (el) { el.classList.add('in'); });

  var nav = navEl, film = $('#film');
  if (!GO) { nav.classList.add('solid'); $('.hero').classList.add('in'); return; }

  /* ---------- the film ---------- */
  var N = 180, SPAN = N / 4;
  var stage = $('.stage', film), cv = $('canvas', stage), ctx = cv.getContext('2d', { alpha: false });
  var hero = $('.hero', stage), caps = $$('.cap', stage), rail = $('.rail', stage), railSpans = $$('span', rail);
  var kinds = { d: { w: 1280, h: 720, bias: 0.5, cap: 36 }, p: { w: 540, h: 960, bias: 0.32, cap: 36 } };
  var kind = null, K = null, gen = 0;
  var files = {}, pics = {}, busy = {}, active = 0, wanted = [];
  var W = 0, H = 0, top0 = 0, run = 1, lastY = -1, idleAt = 0;
  var shown = '', fadeOK = true, slow = 0;
  if (location.search.indexOf('nofade') >= 0) fadeOK = false;
  var M = location.search.indexOf('meas') >= 0 ? (window.__m = { draws: 0, ticks: 0, mixes: 0, misses: 0 }) : null;

  /* write a style only when it changes, so a page at rest does no work */
  function put(el, k, v) { var s = el.__s || (el.__s = {}); if (s[k] !== v) { s[k] = v; el.style[k] = v; } }

  function name(n) { return ('00' + n).slice(-3); }
  function decode(blob) {
    if (window.createImageBitmap) return createImageBitmap(blob);
    return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = URL.createObjectURL(blob); });
  }
  /* pictures are decoded ahead of time, off the main thread, a window of them around where you are */
  function pump() {
    for (var k = 0; k < wanted.length && active < 3; k++) (function (n, mine) {
      if (pics[n] || busy[n] || !files[n]) return;
      busy[n] = 1; active++;
      decode(files[n]).then(function (b) {
        active--; delete busy[n];
        if (mine !== gen) { if (b.close) b.close(); return; }
        pics[n] = b; tidy(); wake(); pump();
      }, function () { active--; delete busy[n]; pump(); });
    })(wanted[k], gen);
  }
  function tidy() {
    var keys = Object.keys(pics); if (keys.length <= K.cap) return;
    keys.forEach(function (n) { n = +n; if (n !== 0 && wanted.indexOf(n) < 0) { if (pics[n].close) pics[n].close(); delete pics[n]; } });
  }
  function load(k) {
    kind = k; K = kinds[k]; var mine = ++gen, list = [], seen = {}, pos = 0;
    Object.keys(pics).forEach(function (n) { if (pics[n].close) pics[n].close(); });
    files = {}; pics = {}; busy = {}; shown = ''; wantKey = ''; wanted = [0, 1, 2, 3];
    cv.width = K.w; cv.height = K.h;
    /* the first picture, then the whole film coarse to fine, so any scroll position soon has a near picture */
    [N, 16, 8, 4, 2, 1].forEach(function (step) { for (var n = 0; n < N; n += step) if (!seen[n]) { seen[n] = 1; list.push(n); } });
    function next() {
      if (mine !== gen || pos >= list.length) return; var n = list[pos++];
      fetch('f3/' + k + '/' + name(n) + '.webp').then(function (r) { if (!r.ok) throw 0; return r.blob(); })
        .then(function (b) { if (mine === gen) { files[n] = b; pump(); } next(); }, next);
    }
    for (var i = 0; i < 6; i++) next();
  }

  /* measured when the layout changes, never while scrolling */
  function size() {
    W = stage.clientWidth; H = stage.clientHeight;
    var k = W < H ? 'p' : 'd'; if (k !== kind) load(k);
    var S = Math.max(W / K.w, H / K.h), cw = K.w * S, ch = K.h * S;
    cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    cv.style.left = ((W - cw) / 2) + 'px'; cv.style.top = ((H - ch) * K.bias) + 'px';
    var r = film.getBoundingClientRect();
    top0 = r.top + scrollY; run = Math.max(1, film.offsetHeight - H);
    lastY = -1; shown = ''; wake();
  }

  /* a follower that eases in and out: a notch of the mouse wheel becomes a glide */
  var g = { x: 0, v: 0 };
  function glide(goal, dt) {
    var w = 2 / 0.2, k = w * dt, e = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k), d = g.x - goal, t = (g.v + w * d) * dt;
    g.v = (g.v - w * t) * e; g.x = goal + (d + t) * e;
    if (Math.abs(g.x - goal) < 1e-3 && Math.abs(g.v) < 1e-2) { g.x = goal; g.v = 0; }
    return g.x;
  }

  function nearest(n) {
    if (pics[n]) return n;
    for (var d = 1; d < N; d++) { if (pics[n - d]) return n - d; if (pics[n + d]) return n + d; }
    return -1;
  }
  function draw(f) {
    var a = Math.floor(f), b = Math.min(N - 1, a + 1), t = f - a;
    var A = nearest(a); if (A < 0) return false;
    var B = (fadeOK && mixNow && t > 0.02 && pics[b] && A === a) ? b : -1;
    var key = A + ':' + (B < 0 ? '' : B + ':' + Math.round(t * 32));
    if (key === shown) return true;
    var t0 = performance.now();
    ctx.globalAlpha = 1; ctx.drawImage(pics[A], 0, 0, K.w, K.h);
    if (B >= 0) { ctx.globalAlpha = Math.round(t * 32) / 32; ctx.drawImage(pics[B], 0, 0, K.w, K.h); ctx.globalAlpha = 1; }
    shown = key;
    if (M) { M.draws++; if (B >= 0) M.mixes++; if (A !== a) M.misses++; }
    /* a slow machine stops mixing two pictures and just shows the nearest one */
    var dtd = performance.now() - t0; slow = slow * 0.9 + (dtd > 9 ? 1 : 0) * 0.1; if (slow > 0.6) fadeOK = false;
    return A === a;
  }

  function overlay(f) {
    // the opening text leaves as soon as you scroll
    var L = N - 1, h = seg(f, 0.004 * L, 0.045 * L);
    put(hero, 'opacity', (1 - h).toFixed(3));
    put(hero, 'transform', 'translate3d(0,' + (-60 * ease(h)).toFixed(1) + 'px,0)');
    put(hero, 'visibility', h >= 1 ? 'hidden' : 'visible');
    caps.forEach(function (c, i) {
      var s = i * SPAN, inA = i ? s + 0.05 * SPAN : 0.19 * SPAN, inB = inA + 0.16 * SPAN,
          outA = i < 3 ? s + 0.64 * SPAN : 0.925 * L, outB = i < 3 ? s + 0.8 * SPAN : 0.985 * L;
      var o = seg(f, inA, inB) * (1 - seg(f, outA, outB));
      var y = (1 - ease(seg(f, inA, inB))) * 40 - ease(seg(f, outA, outB)) * 40;
      put(c, 'opacity', o.toFixed(3));
      put(c, 'transform', 'translate3d(0,' + y.toFixed(1) + 'px,0)');
      put(c, 'visibility', o > 0.001 ? 'visible' : 'hidden');
    });
    rail.classList.toggle('on', f > 0.03 * L && f < 0.975 * L);
    rail.style.setProperty('--p', (f / L).toFixed(4));
    var ch = Math.min(3, Math.floor(f / SPAN));
    railSpans.forEach(function (s, i) { s.classList.toggle('now', i === ch); });
  }

  var wantKey = '', mixNow = true, gap = 1 / 60, prevF = 0;
  function want(f, dir) {
    var a = Math.floor(f), key = a + ':' + dir; if (key === wantKey) return; wantKey = key;
    var list = [a, a + 1];
    for (var d = 1; d <= 14; d++) { list.push(a + 1 + d * dir); if (d <= 6) list.push(a - d * dir); }
    wanted = list.filter(function (n) { return n >= 0 && n < N; });
    tidy(); pump();
  }

  var raf = 0, last = 0;
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = 0; if (M) M.ticks++;
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var y = scrollY;
    if (y !== lastY) { lastY = y; idleAt = now; }
    var p = clamp((y - top0) / run), goal = p * (N - 1);
    /* at rest, settle on a whole picture so it is sharp */
    if (now - idleAt > 180) goal = Math.round(goal);
    var f = glide(goal, dt);
    var step = Math.abs(f - prevF); prevF = f;
    if (step > 0) { gap = gap * 0.9 + dt * 0.1; if (gap > 0.026) fadeOK = false; }
    mixNow = step < 0.7;
    want(f, goal >= f ? 1 : -1);
    var exact = draw(f);
    overlay(f);
    nav.classList.toggle('solid', y > top0 + run + H * 0.6);
    if (g.v !== 0 || g.x !== goal || !exact || now - idleAt < 400 || active) raf = requestAnimationFrame(tick);
  }

  hero.classList.add('in');
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', function () { clearTimeout(size.t); size.t = setTimeout(size, 120); });
  if (window.ResizeObserver) new ResizeObserver(function () { clearTimeout(size.t); size.t = setTimeout(size, 120); }).observe(document.body);
  size();
  g.x = clamp((scrollY - top0) / run) * (N - 1);
  wake();
})();
