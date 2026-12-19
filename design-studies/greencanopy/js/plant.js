/* Plant a tree / donate: demo checkout that ends in a demo receipt. Nothing is charged or sent. */
(function () {
  'use strict';
  const { $, $$, esc, fmt, money, store, hasG, reduce } = window.GC;
  const D = window.GC_DATA;
  const form = $('#giveForm');
  if (!form) return;
  const siteSel = $('#site');
  const count = $('#count');
  const ded = $('#ded');
  const dedBox = $('#dedBox');
  const view = $('#receiptView');
  const params = new URLSearchParams(location.search);

  const neediest = () => D.sites.filter((s) => s.status === 'planting').sort((a, b) => GC.pct(a) - GC.pct(b))[0];
  const chosenSite = () => (siteSel.value === 'need' ? neediest() : D.site(siteSel.value));
  const trees = () => Math.min(10000, Math.max(1, parseInt(count.value, 10) || 1));
  const freq = () => $('input[name="freq"]:checked').value;

  // Prefill from links such as plant?site=osa-peninsula&trees=25
  if (params.get('site') && D.site(params.get('site'))) siteSel.value = params.get('site');
  if (params.get('trees') && +params.get('trees') > 0) count.value = Math.min(10000, parseInt(params.get('trees'), 10));
  if (params.get('freq') === 'monthly') $('input[name="freq"][value="monthly"]').checked = true;

  function syncPacks() {
    const n = trees();
    $$('input[name="pack"]').forEach((r) => { r.checked = +r.value === n; });
  }

  function update() {
    const s = chosenSite();
    const n = trees();
    const f = freq();
    const total = n * D.PRICE;
    $('#sSite').textContent = siteSel.value === 'need' ? `Needed most (now ${s.name})` : s.name;
    $('#sTrees').textContent = fmt(n);
    $('#sFreq').textContent = f === 'monthly' ? 'Every month' : 'Once';
    const dn = $('#dname').value.trim();
    $('#sDed').textContent = ded.checked && dn ? `${$('input[name="dtype"]:checked').value === 'memory' ? 'In memory of' : 'In honor of'} ${dn}` : 'None';
    $('#sTotal').textContent = money(total) + (f === 'monthly' ? '/mo' : '');
    $('#giveBtn').textContent = `Plant ${fmt(n)} tree${n === 1 ? '' : 's'}${f === 'monthly' ? ' a month' : ''}`;
    const pct = GC.pct(s);
    $('#sitePick').innerHTML = s.status === 'opening'
      ? `${esc(s.name)} opens in ${s.since}. Your trees grow in the nursery until then. <a class="link-u" href="site?id=${s.id}">About this site</a>`
      : `${esc(s.name)} is at ${Math.round(pct)}% of its goal, with ${fmt(s.goal - s.planted)} trees to go. <a class="link-u" href="site?id=${s.id}">About this site</a>`;
  }

  $$('input[name="pack"]').forEach((r) => r.addEventListener('change', () => { count.value = r.value; update(); }));
  $$('[data-step]').forEach((b) => b.addEventListener('click', () => {
    count.value = Math.min(10000, Math.max(1, trees() + +b.dataset.step));
    syncPacks(); update();
  }));
  count.addEventListener('input', () => { syncPacks(); update(); });
  count.addEventListener('blur', () => { count.value = trees(); update(); });
  form.addEventListener('change', update);
  $('#dname').addEventListener('input', update);

  function setDed(open) {
    dedBox.classList.toggle('open', open);
    if (open) dedBox.removeAttribute('inert'); else dedBox.setAttribute('inert', '');
    ded.setAttribute('aria-expanded', String(open));
    if (hasG) setTimeout(() => ScrollTrigger.refresh(), 650);
  }
  ded.addEventListener('change', () => { setDed(ded.checked); if (ded.checked) setTimeout(() => $('#dname').focus(), 250); });
  setDed(ded.checked);
  const msg = $('#dmsg');
  msg.addEventListener('input', () => { $('#dmsg-count').textContent = `${140 - msg.value.length} characters left`; });

  function invalid(el, text) {
    const err = $('#' + el.id + '-err');
    el.setAttribute('aria-invalid', text ? 'true' : 'false');
    if (err) err.textContent = text || '';
    return !!text;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fn = $('#fname'), em = $('#gemail'), dn = $('#dname');
    const bad = [
      invalid(fn, fn.value.trim() ? '' : 'Add your first name so we can thank you.') && fn,
      invalid(em, em.value.trim() && em.checkValidity() ? '' : 'Add an email like name@example.com for your receipt.') && em,
      invalid(dn, !ded.checked || dn.value.trim() ? '' : 'Add the name of the person you are dedicating these trees to.') && dn
    ].filter(Boolean);
    if (bad.length) { bad[0].focus(); GC.say('A few details are missing. Check the highlighted fields.'); return; }

    const s = chosenSite();
    const n = trees();
    const f = freq();
    const r = {
      no: 'GC-DEMO-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      date: new Date().toISOString(),
      site: s.id, trees: n, freq: f, amount: n * D.PRICE,
      name: fn.value.trim(),
      ded: ded.checked ? { type: $('input[name="dtype"]:checked').value, to: dn.value.trim(), msg: msg.value.trim() } : null
    };
    const all = store.get('receipts', []);
    all.push(r);
    store.set('receipts', all);
    showReceipt(r, all);
  });

  function showReceipt(r, all) {
    const s = D.site(r.site);
    const totalTrees = all.reduce((x, y) => x + y.trees, 0);
    const sitesCount = new Set(all.map((x) => x.site)).size;
    const date = new Date(r.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    view.innerHTML = `<div class="receipt" role="region" aria-labelledby="rc-h">
      <span class="stamp">Demo receipt: nothing was charged</span>
      <h2 id="rc-h">Thank you, ${esc(r.name)}.</h2>
      <p class="lead">Your ${fmt(r.trees)} tree${r.trees === 1 ? ' is' : 's are'} reserved at ${esc(s.name)}${r.freq === 'monthly' ? ', every month' : ''}. This is a demo site, so no money was taken and no email was sent.</p>
      <dl>
        <dt>Receipt number</dt><dd>${r.no}</dd>
        <dt>Date</dt><dd>${date}</dd>
        <dt>Planting site</dt><dd>${esc(s.name)}, ${esc(s.place)}</dd>
        <dt>Trees</dt><dd>${fmt(r.trees)}${r.freq === 'monthly' ? ' a month' : ''}</dd>
        ${r.ded ? `<dt>Dedication</dt><dd>${r.ded.type === 'memory' ? 'In memory of' : 'In honor of'} ${esc(r.ded.to)}${r.ded.msg ? `<br><span style="font-weight:400">“${esc(r.ded.msg)}”</span>` : ''}</dd>` : ''}
        <dt>Gift amount</dt><dd>${money(r.amount)}${r.freq === 'monthly' ? ' a month' : ''}</dd>
        <dt>Charged</dt><dd>$0.00 (demo)</dd>
      </dl>
      <div class="acts">
        <a class="btn" href="site?id=${s.id}">See your site</a>
        <button class="btn btn--line" type="button" id="again">Plant more trees</button>
        <button class="btn btn--line" type="button" id="printBtn">Print receipt</button>
      </div>
      <p style="margin-top:24px;font-size:15px;color:var(--muted)">On this device you have given ${fmt(totalTrees)} demo tree${totalTrees === 1 ? '' : 's'} across ${sitesCount} site${sitesCount === 1 ? '' : 's'}. Demo gifts are kept only in this browser.</p>
    </div>`;
    GC.hush();
    form.hidden = true;
    view.hidden = false;
    view.focus({ preventScroll: true });
    if (GC.glide) GC.glide(view); else view.scrollIntoView();
    if (hasG && !reduce) gsap.from('.receipt', { y: 80, rotate: 3, transformOrigin: '0% 100%', opacity: 0, duration: 1.2, ease: 'expo.out' });
    if (hasG) ScrollTrigger.refresh();
    $('#again').addEventListener('click', () => {
      view.hidden = true; form.hidden = false;
      $('#fname').focus({ preventScroll: true });
      if (GC.glide) GC.glide($('#give')); else $('#give').scrollIntoView();
      if (hasG) ScrollTrigger.refresh();
    });
    $('#printBtn').addEventListener('click', () => window.print());
  }

  syncPacks();
  update();
})();
