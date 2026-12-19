/* Site detail: site?id=<id>. Everything comes from js/data.js. */
(function () {
  'use strict';
  const { $, esc, fmt, money, store } = window.GC;
  const D = window.GC_DATA;
  const main = $('#main');
  const id = new URLSearchParams(location.search).get('id') || '';
  const s = D.site(id);
  const words = (t) => t.split(' ').map((w) => `<span class="line">${esc(w)}</span>`).join(' ');
  const leafSvg = '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M8 40C8 20 20 8 42 6c-1 22-13 34-34 34Z" fill="currentColor" opacity=".18"/><path d="M8 40C8 20 20 8 42 6c-1 22-13 34-34 34Zm0 0L30 18" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  if (!s) {
    document.title = 'Planting site not found | GreenCanopy (design study)';
    main.innerHTML = `<section class="notfound" aria-labelledby="nf-h">
      <h1 id="nf-h">Site not found.</h1>
      <p>${id ? `There is no planting site called “${esc(id)}”. The link may be missing a letter, or the site was renamed.` : 'This link does not say which planting site to show.'} All eight sites are on the planting sites page.</p>
      <a class="btn btn--lg" href="sites">See all planting sites</a>
    </section>`;
    return;
  }

  const pct = GC.pct(s);
  const age = D.age(s);
  const left = Math.max(0, s.goal - s.planted);
  const opening = s.status === 'opening';
  const lead = D.person(s.lead);
  const mine = store.get('receipts', []).filter((r) => r.site === s.id);
  const myTrees = mine.reduce((n, r) => n + r.trees, 0);

  document.title = `${s.name}, ${s.place} | GreenCanopy (design study)`;
  const md = $('meta[name="description"]');
  if (md) md.setAttribute('content', `${s.name} in ${s.place}: ${s.summary}`);

  // Where the site is on the ten-year plan.
  let nowIdx = -1;
  D.care.forEach((c, i) => { if (c.y <= age && !opening) nowIdx = i; });
  const done = nowIdx < 0 ? 0 : nowIdx / (D.care.length - 1);
  const yearLabel = opening ? `Planting starts in ${s.since}` : age >= 10 ? 'All ten years complete' : `Year ${age} of 10`;

  main.innerHTML = `
  <section class="phead" aria-labelledby="site-h">
    <div class="phead-photo"><img src="${D.src(s)}" srcset="${D.srcset(s)}" sizes="(max-width: 760px) 100vw, 62vw" width="${s.w}" height="${s.h}" alt="${esc(s.alt)}" fetchpriority="high" decoding="async" style="object-position:${s.pos};filter:${s.tone || 'none'}"></div>
    <div class="phead-panel" aria-hidden="true"></div>
    <div class="phead-inner">
      <a class="back" href="sites" data-intro>All planting sites</a>
      <h1 id="site-h" data-intro>${words(s.name)}</h1>
      <p class="lead" data-intro>${esc(s.place)}. ${esc(s.summary)}</p>
      <div class="acts" data-intro>
        <a class="btn btn--lg" href="plant?site=${s.id}">Plant here</a>
        <a class="btn btn--line" href="#care">See the ten-year plan</a>
      </div>
    </div>
    <p class="chip-note" data-intro><span class="pulse" aria-hidden="true"></span><span><b>${opening ? '60,000' : fmt(s.planted)}</b>${opening ? 'seedlings growing in the nursery' : `trees in the ground since ${s.since}`}</span></p>
  </section>

  <section class="band band--black" aria-labelledby="place-h">
    <div class="cols">
      <h2 class="h-sec" id="place-h" data-split>The place</h2>
      <div class="prose-lg" data-reveal>${s.story.map((p) => `<p>${esc(p)}</p>`).join('')}
        ${lead ? `<p>Site lead: <a class="link-u" href="team#${lead.id}">${esc(lead.n)}</a>.</p>` : ''}</div>
    </div>
    <dl class="facts" data-unfurl>
      <div><dt>Forest</dt><dd>${esc(s.forest)}</dd></div>
      <div><dt>Survival after three years</dt><dd>${s.survival ? s.survival + '%' : 'Not yet'}<small>${s.survival ? (age >= 3 ? 'from our last public count' : 'early count, full count in year three') : 'first count in ' + (s.since + 3)}</small></dd></div>
      <div><dt>Planting season</dt><dd>${esc(s.season)}</dd></div>
      <div><dt>Working with</dt><dd style="font-size:clamp(20px,1.6vw,28px);letter-spacing:-.02em">${esc(s.partner)}</dd></div>
    </dl>
  </section>

  <section class="band band--green" aria-labelledby="prog-h">
    <div class="progress-wrap">
      <div>
        <h2 class="h-mid" id="prog-h" data-reveal>${opening ? `Goal: ${fmt(s.goal)} trees from ${s.since}` : `${fmt(s.planted)} of ${fmt(s.goal)} trees`}</h2>
        <div class="meter meter--big" data-meter style="margin-top:28px">
          <div class="meter-track"><span class="meter-fill" style="--p:${Math.max(pct, opening ? 0 : 1).toFixed(1)}%"></span></div>
          <div class="meter-txt"><span><b>${Math.round(pct)}%</b> of the goal</span><span>${fmt(left)} to go</span></div>
        </div>
      </div>
      <div data-reveal>
        <p class="prose-lg" style="font-size:clamp(17px,1.3vw,22px)">${opening
          ? `Trees given now are raised in the Aït Hamza nursery this year and planted in the first season. ${money(D.PRICE)} plants one tree and cares for it for ten years.`
          : `${fmt(left)} more trees finish this site. At ${money(D.PRICE)} a tree, including ten years of care, that is ${money(left * D.PRICE)}.`}</p>
        ${myTrees ? `<p style="margin-top:14px;font-weight:700">You have given ${fmt(myTrees)} demo tree${myTrees === 1 ? '' : 's'} here from this device.</p>` : ''}
        <a class="btn" style="margin-top:24px" href="plant?site=${s.id}">Plant here</a>
      </div>
    </div>
  </section>

  <section class="band band--mist on-light" aria-labelledby="sp-h">
    <div class="band-head">
      <h2 class="h-sec" id="sp-h" data-split>Native species</h2>
      <p>Chosen with ${esc(s.partner.split(',')[0])}. Every tree here grew in this landscape before it was cleared, and every seed is collected nearby.</p>
    </div>
    <ul class="species" data-unfurl>
      ${s.species.map((x) => `<li>${leafSvg}<b>${esc(x.n)}</b><i>${esc(x.l)}</i><p>${esc(x.note)}</p></li>`).join('')}
    </ul>
  </section>

  <section class="band band--black" id="care" aria-labelledby="care-h">
    <div class="band-head">
      <h2 class="h-sec" id="care-h" data-split>Ten years of care</h2>
      <p><b>${yearLabel}.</b> We stay with every site until its canopy closes. Here is what happens each year, and where ${esc(s.name)} is now.</p>
    </div>
    <div class="timeline">
      <span class="timeline-grow" style="--done:${done.toFixed(3)}" aria-hidden="true"></span><ol>
      ${D.care.map((c, i) => {
        const cls = i < nowIdx ? 'is-done' : i === nowIdx ? 'is-now' : '';
        const yr = s.since + c.y;
        return `<li class="${cls}"${i === nowIdx ? ' aria-current="step"' : ''}><div class="yr"><small>Year</small>${c.y}<small>${yr}</small></div><div><h3>${esc(c.t)}${i === nowIdx ? '<span class="now">Now</span>' : ''}</h3><p>${esc(c.d)}</p></div></li>`;
      }).join('')}
    </ol></div>
  </section>

  <section class="band band--green" aria-labelledby="cta-h">
    <div class="plant-cta">
      <div>
        <h2 class="h-sec" id="cta-h" data-split style="max-width:18ch">Plant a tree at ${esc(s.name)}.</h2>
        <p class="big-lede" style="margin-top:18px;font-size:clamp(20px,2vw,36px)" data-reveal>${money(D.PRICE)} plants one native tree and pays for ten years of care.</p>
      </div>
      <a class="btn btn--lg" href="plant?site=${s.id}" data-reveal>Plant here</a>
    </div>
  </section>

  <section class="band band--mist on-light" aria-labelledby="more-h">
    <div class="band-head">
      <h2 class="h-mid" id="more-h">More planting sites</h2>
      <a class="link-u" href="sites">See all eight sites</a>
    </div>
    <div class="site-grid" data-unfurl>${D.sites.filter((x) => x.id !== s.id).sort((a, b) => GC.pct(a) - GC.pct(b)).slice(0, 3).map((x) => GC.siteCard(x)).join('')}</div>
  </section>`;
})();
