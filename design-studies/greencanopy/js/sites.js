/* Planting sites: search by place, species or US zip code, filter by region and status, sort. */
(function () {
  'use strict';
  const { $, $$, esc, fmt, hasG, reduce } = window.GC;
  const D = window.GC_DATA;
  const form = $('#finder');
  const q = $('#q');
  const grid = $('#grid');
  const count = $('#count');
  const clear = $('#clear');
  const sort = $('#sort');
  const nearOpt = $('#sort option[value="near"]');

  // Rough centre of each US zip zone (first digit). Good enough to rank sites, not for directions.
  const zones = [[42, -72], [41.5, -76], [37, -79], [32.5, -85], [40, -84.5], [44.5, -95], [39.5, -93], [31.5, -95.5], [39, -110], [40, -121]];
  const miles = (a, b) => {
    const r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLng = (b[1] - a[1]) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLng / 2) ** 2;
    return 3959 * 2 * Math.asin(Math.sqrt(h));
  };
  const hay = (s) => [s.name, s.place, s.country, s.zip || '', D.regions[s.region], s.forest, s.partner,
    s.country === 'United States' ? 'usa us united states america' : '', s.species.map((x) => x.n + ' ' + x.l).join(' ')].join(' ').toLowerCase();

  function state() {
    return {
      q: q.value.trim(),
      region: ($('input[name="region"]:checked') || {}).value || 'all',
      status: ($('input[name="status"]:checked') || {}).value || 'all',
      sort: sort.value
    };
  }

  function render(animate) {
    const st = state();
    const zip = /^\d{5}$/.test(st.q) ? st.q : null;
    nearOpt.disabled = !zip;
    if (zip && st.sort !== 'near' && render.lastZip !== zip) { sort.value = 'near'; st.sort = 'near'; }
    if (!zip && st.sort === 'near') { sort.value = 'need'; st.sort = 'need'; }
    render.lastZip = zip;

    let list = D.sites.slice();
    let from = null;
    if (zip) {
      from = zones[+zip[0]];
      list.forEach((s) => { s._d = s.zip === zip ? 0 : miles(from, [s.lat, s.lng]); });
    } else if (st.q) {
      const words = st.q.toLowerCase().split(/\s+/);
      list = list.filter((s) => { const h = hay(s); return words.every((w) => h.includes(w)); });
    }
    if (st.region !== 'all') list = list.filter((s) => s.region === st.region);
    if (st.status !== 'all') list = list.filter((s) => s.status === st.status);

    const by = {
      need: (a, b) => GC.pct(a) - GC.pct(b),
      most: (a, b) => b.planted - a.planted,
      survival: (a, b) => (b.survival || 0) - (a.survival || 0),
      newest: (a, b) => b.since - a.since,
      near: (a, b) => a._d - b._d
    }[st.sort] || ((a, b) => 0);
    list.sort(by);

    const filtered = st.q || st.region !== 'all' || st.status !== 'all';
    clear.hidden = !filtered;
    count.textContent = zip
      ? `All ${list.length} sites, nearest to ${zip} first`
      : list.length ? `${list.length} planting site${list.length === 1 ? '' : 's'}${st.q ? ` matching “${st.q}”` : ''}` : 'No sites match';

    if (!list.length) {
      grid.innerHTML = `<div class="empty"><h3>Nothing grows here yet.</h3><p>No site matches ${st.q ? `“${esc(st.q)}”` : 'those filters'}${st.region !== 'all' ? ' in ' + D.regions[st.region] : ''}. Try a country, a tree like “oak”, or a US zip code such as 97031.</p><button class="btn" type="button" data-clear>Show all sites</button></div>`;
    } else {
      grid.innerHTML = list.map((s) => {
        let extra = '';
        if (zip) extra = `<span class="dist">${s._d === 0 ? 'In your zip code' : s.country === 'United States' ? `About ${fmt(Math.round(s._d / 10) * 10)} miles away` : `About ${fmt(Math.round(s._d / 100) * 100)} miles away`}</span>`;
        return GC.siteCard(s, extra);
      }).join('');
    }

    const p = new URLSearchParams();
    if (st.q) p.set('q', st.q);
    if (st.region !== 'all') p.set('region', st.region);
    if (st.status !== 'all') p.set('status', st.status);
    if (st.sort !== 'need' && st.sort !== 'near') p.set('sort', st.sort);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash);

    if (animate && hasG && !reduce) gsap.from(grid.children, { y: 40, rotate: 3, transformOrigin: '0% 100%', opacity: 0, duration: 0.9, stagger: 0.05, ease: 'expo.out', clearProps: 'transform,opacity' });
    if (hasG) ScrollTrigger.refresh();
  }

  // Start from the URL so links like sites?q=kenya and sites?region=africa work.
  const params = new URLSearchParams(location.search);
  if (params.get('q')) q.value = params.get('q');
  ['region', 'status'].forEach((k) => {
    const v = params.get(k);
    const r = v && $(`input[name="${k}"][value="${CSS.escape(v)}"]`);
    if (r) r.checked = true;
  });
  if (params.get('sort') && $(`#sort option[value="${CSS.escape(params.get('sort'))}"]`)) sort.value = params.get('sort');
  render(false);

  let t;
  q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => render(true), 180); });
  form.addEventListener('submit', (e) => { e.preventDefault(); render(true); });
  form.addEventListener('change', (e) => { if (e.target !== q) render(true); });
  function reset() {
    q.value = '';
    $$('input[value="all"]', form).forEach((r) => { r.checked = true; });
    sort.value = 'need';
    render(true);
    q.focus();
  }
  clear.addEventListener('click', reset);
  grid.addEventListener('click', (e) => { if (e.target.closest('[data-clear]')) reset(); });
})();
