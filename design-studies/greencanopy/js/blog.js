/* Field updates index: newest post featured, the rest in a grid, filter by kind of update. */
(function () {
  'use strict';
  const { $, $$, esc, hasG, reduce } = window.GC;
  const D = window.GC_DATA;
  const list = $('#posts');
  const feat = $('#feature');
  const dfmt = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const who = (p) => (D.person(p.author) || { n: 'GreenCanopy' }).n;
  const img = (p, sizes, eager) => `<img src="img/${p.img}-1200.webp" srcset="img/${p.img}-700.webp 700w, img/${p.img}-1200.webp ${p.w}w" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}"${eager ? '' : ' loading="lazy"'} decoding="async">`;
  GC.postCard = (p) => `<article class="pcard">
      <div class="pcard-photo">${img(p, '(max-width: 760px) 100vw, 33vw')}</div>
      <p class="meta">${D.cats[p.cat]}, ${dfmt(p.date)}</p>
      <h3><a href="post?id=${p.id}">${esc(p.t)}</a></h3>
      <p>${esc(p.dek)}</p>
    </article>`;
  if (!list) return;

  function render(animate) {
    const cat = ($('input[name="cat"]:checked') || {}).value || 'all';
    const posts = D.posts.slice().sort((a, b) => b.date.localeCompare(a.date)).filter((p) => cat === 'all' || p.cat === cat);
    const [first, ...rest] = posts;
    feat.innerHTML = first ? `<article class="pcard feature">
        <div class="pcard-photo">${img(first, '(max-width: 760px) 100vw, 55vw', true)}</div>
        <div style="display:flex;flex-direction:column;gap:12px">
          <span class="cat-tag">${D.cats[first.cat]}</span>
          <h3><a href="post?id=${first.id}">${esc(first.t)}</a></h3>
          <p>${esc(first.dek)}</p>
          <p class="meta">${esc(who(first))}, ${dfmt(first.date)}, ${first.mins} minute read</p>
        </div>
      </article>` : '';
    list.innerHTML = rest.map(GC.postCard).join('');
    $('#postCount').textContent = posts.length === 1 ? 'One update' : `${posts.length} updates`;
    const p = new URLSearchParams(location.search);
    if (cat === 'all') p.delete('cat'); else p.set('cat', cat);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
    if (animate && hasG && !reduce) gsap.from([feat.firstElementChild, ...list.children].filter(Boolean), { y: 50, rotate: 3, transformOrigin: '0% 100%', opacity: 0, duration: 1, stagger: 0.07, ease: 'expo.out', clearProps: 'transform,opacity' });
    if (hasG) ScrollTrigger.refresh();
  }
  const c = new URLSearchParams(location.search).get('cat');
  const r = c && $(`input[name="cat"][value="${CSS.escape(c)}"]`);
  if (r) r.checked = true;
  render(false);
  $$('input[name="cat"]').forEach((x) => x.addEventListener('change', () => render(true)));
})();
