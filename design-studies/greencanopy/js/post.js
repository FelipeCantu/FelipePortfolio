/* One field update: post?id=<id>. */
(function () {
  'use strict';
  const { $, esc } = window.GC;
  const D = window.GC_DATA;
  const main = $('#main');
  const id = new URLSearchParams(location.search).get('id') || '';
  const p = D.post(id);
  const words = (t) => t.split(' ').map((w) => `<span class="line">${esc(w)}</span>`).join(' ');
  if (!p) {
    document.title = 'Update not found | GreenCanopy (design study)';
    main.innerHTML = `<section class="notfound" aria-labelledby="nf-h">
      <h1 id="nf-h">Update not found.</h1>
      <p>${id ? `There is no field update called “${esc(id)}”.` : 'This link does not say which update to show.'} Every update from the sites is on the field updates page.</p>
      <a class="btn btn--lg" href="blog">See all field updates</a>
    </section>`;
    return;
  }
  const a = D.person(p.author) || { n: 'GreenCanopy', r: '' };
  const s = D.site(p.site);
  const date = new Date(p.date + 'T12:00:00').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const initials = a.n.split(' ').map((w) => w[0]).slice(0, 2).join('');
  document.title = `${p.t} | GreenCanopy (design study)`;
  const md = $('meta[name="description"]');
  if (md) md.setAttribute('content', p.dek);
  const body = p.body.map(([k, t]) => k === 'h' ? `<h2>${esc(t)}</h2>` : k === 'q' ? `<blockquote><p>${esc(t)}</p></blockquote>` : `<p>${esc(t)}</p>`).join('');
  const more = D.posts.filter((x) => x.id !== p.id).sort((x, y) => y.date.localeCompare(x.date)).slice(0, 3);

  main.innerHTML = `
  <section class="phead" aria-labelledby="post-h">
    <div class="phead-photo"><img src="img/${p.img}-1200.webp" srcset="img/${p.img}-700.webp 700w, img/${p.img}-1200.webp ${p.w}w" sizes="(max-width: 760px) 100vw, 62vw" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" fetchpriority="high" decoding="async"></div>
    <div class="phead-panel" aria-hidden="true"></div>
    <div class="phead-inner">
      <a class="back" href="blog?cat=${p.cat}" data-intro>${D.cats[p.cat]}</a>
      <h1 id="post-h" data-intro style="font-size:clamp(44px,5.6vw,108px);max-width:13ch">${words(p.t)}</h1>
      <p class="lead" data-intro>${esc(p.dek)}</p>
    </div>
  </section>
  <article class="band band--paper on-light" aria-labelledby="post-h">
    <div class="article">
      <div class="byline">
        ${a.img ? `<img src="img/${a.img}" alt="" width="56" height="56">` : `<span class="mono" aria-hidden="true">${initials}</span>`}
        <div><b>${esc(a.n)}</b><span>${esc(a.r)}. ${date}, ${p.mins} minute read.</span></div>
      </div>
      ${p.film ? `<figure class="film-still"><img src="img/${p.img}-1200.webp" alt="Still from the film: ${esc(p.alt.toLowerCase())}" loading="lazy" width="${p.w}" height="${p.h}"><figcaption>A still from the film. The six-minute video is not part of this design study, so these are the film notes.</figcaption></figure>` : ''}
      ${body}
      ${s ? `<aside class="post-site" aria-label="The site in this update">
        <img src="${D.src(s)}" alt="" loading="lazy" style="object-position:${s.pos};filter:${s.tone || 'none'}">
        <div><b>${esc(s.name)}</b><span>${esc(s.place)}. ${Math.round(GC.pct(s))}% of its goal.</span></div>
        <a class="btn" href="site?id=${s.id}">Visit the site</a>
      </aside>` : ''}
    </div>
  </article>
  <section class="band band--black" aria-labelledby="more-h">
    <div class="band-head"><h2 class="h-mid" id="more-h">More from the field</h2><a class="link-u" href="blog">All field updates</a></div>
    <div class="post-grid" data-unfurl>${more.map(GC.postCard).join('')}</div>
  </section>`;
})();
