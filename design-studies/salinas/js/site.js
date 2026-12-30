/* Shared: language, header, list, open or closed, smooth scroll, heading rises. */
(() => {
  const d = document, h = d.documentElement, $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)]
  const store = { get(k) { try { return localStorage.getItem(k) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch {} } }
  const still = h.classList.contains('still')
  const S = (window.Salinas = { still, $, $$, lang: 'en' })
  const say = (en, es) => (S.lang === 'es' ? es : en)
  S.say = say

  /* ── language ── */
  const keep = new WeakMap()
  function setLang(l) {
    S.lang = l; h.lang = l
    $$('[data-es]').forEach((el) => { if (!keep.has(el)) keep.set(el, el.innerHTML); el.innerHTML = l === 'es' ? el.dataset.es : keep.get(el) })
    ;['aria-label', 'alt', 'placeholder', 'title'].forEach((a) => $$(`[data-es-${a}]`).forEach((el) => {
      const k = 'en' + a; el.__a = el.__a || {}; if (!(k in el.__a)) el.__a[k] = el.getAttribute(a)
      el.setAttribute(a, l === 'es' ? el.getAttribute(`data-es-${a}`) : el.__a[k]) }))
    const b = $('[data-lang]'); b.firstElementChild.textContent = l === 'es' ? 'EN' : 'ES'; b.setAttribute('aria-label', l === 'es' ? 'Switch to English' : 'Cambiar a español'); b.lang = l === 'es' ? 'en' : 'es'
    openState(); drawTicket()
    d.dispatchEvent(new CustomEvent('lang', { detail: l }))
  }

  /* ── open now, by the Google listing's hours, in Arlington's time ── */
  function openState() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value]))
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), t = +p.hour + +p.minute / 60, close = day === 0 || day === 6 ? 15 : 21, open = t >= 5 && t < close
    $$('[data-open]').forEach((el) => { el.classList.toggle('is', open); const c = close - 12; el.textContent = open ? say(`Open now, until ${c} pm`, `Abierto ahora, hasta las ${c} pm`) : say('Closed now. Opens at 5 am', 'Cerrado ahora. Abre a las 5 am') })
    $$('.hours tr').forEach((r) => r.classList.toggle('now', +r.dataset.day === day))
  }

  /* ── the list ── */
  const dlg = $('#ticket'); let list = []
  try { const raw = JSON.parse(store.get('salinas-list') || '[]'); if (Array.isArray(raw)) list = raw.filter((i) => i && typeof i.id === 'string' && typeof i.en === 'string' && typeof i.es === 'string' && i.price > 0 && i.n > 0) } catch {}
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  function drawTicket() {
    const n = list.reduce((a, i) => a + i.n, 0), sum = list.reduce((a, i) => a + i.n * i.price, 0)
    $$('[data-count]').forEach((e) => (e.textContent = n)); dlg.classList.toggle('none', !n)
    $('.tk-list').innerHTML = list.map((i) => `<li><div><b>${esc(say(i.en, i.es))}</b><small>${esc(say(i.es, i.en))}</small></div><div class="q"><button type="button" data-q="-1" data-id="${esc(i.id)}" aria-label="${esc(say('One less: ', 'Uno menos: ') + say(i.en, i.es))}">−</button><span>${i.n}</span><button type="button" data-q="1" data-id="${esc(i.id)}" aria-label="${esc(say('One more: ', 'Uno más: ') + say(i.en, i.es))}">+</button></div><span>$${(i.n * i.price).toFixed(2)}</span></li>`).join('')
    $('[data-total]').textContent = sum.toFixed(2)
    $$('[data-add]').forEach((b) => b.classList.toggle('in', list.some((i) => i.id === b.dataset.add)))
    store.set('salinas-list', JSON.stringify(list))
  }
  let tt
  const toast = (m) => { const el = $('.toast'); el.textContent = m; el.classList.add('up'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('up'), 2200) }
  S.add = (it) => { const f = list.find((i) => i.id === it.id); if (f) f.n++; else list.push({ ...it, n: 1 }); drawTicket(); toast(say(`${it.en} is on your list`, `${it.es} está en tu lista`)) }
  d.addEventListener('click', (e) => {
    const a = e.target.closest('[data-add]'); if (a) return S.add({ id: a.dataset.add, en: a.dataset.en, es: a.dataset.esname, price: +a.dataset.price })
    const q = e.target.closest('[data-q]'); if (q) { const id = q.dataset.id, s = q.dataset.q, i = list.find((x) => x.id === id); i.n += +s; list = list.filter((x) => x.n > 0); drawTicket(); ($(`[data-id="${CSS.escape(id)}"][data-q="${s}"]`) || $('.ticket .x')).focus(); return }
    if (e.target.closest('[data-ticket]')) { dlg.classList.remove('counter'); dlg.showModal(); S.lenis?.stop(); return }
    if (e.target.closest('[data-show]')) { dlg.classList.add('counter'); $('.ticket .x').focus(); return }
    if (e.target === dlg) dlg.close()
  })
  dlg.addEventListener('close', () => { dlg.classList.remove('counter'); S.lenis?.start() })

  /* ── header ── */
  const top = $('[data-top]'), burger = $('.burger')
  const menu = (o) => { top.classList.toggle('nav-open', o); burger.setAttribute('aria-expanded', o) }
  burger.addEventListener('click', () => menu(!top.classList.contains('nav-open')))
  $('#nav').addEventListener('click', (e) => e.target.closest('a') && menu(false))
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && top.classList.contains('nav-open')) { menu(false); burger.focus() } })
  const strip = $('.concept'); new ResizeObserver(() => h.style.setProperty('--strip', strip.offsetHeight + 'px')).observe(strip)
  let ly = scrollY
  const act = $('.beat')
  const onScroll = () => {
    const y = scrollY, end = !act ? 0 : getComputedStyle(act).position === 'sticky' ? act.parentElement.offsetTop + act.offsetHeight - 80 : 60
    top.classList.toggle('solid', !act || y > end)
    if (Math.abs(y - ly) > 6) { top.classList.toggle('away', y > ly && y > end + 300 && !top.classList.contains('nav-open') && !top.contains(d.activeElement)); ly = y }
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll()
  top.addEventListener('focusin', () => top.classList.remove('away'))

  S.setLang = (l) => { store.set('salinas-lang', l); setLang(l) }
  $('[data-lang]').addEventListener('click', () => { const l = S.lang === 'es' ? 'en' : 'es'; store.set('salinas-lang', l); setLang(l); window.ScrollTrigger?.refresh() })
  setLang(h.lang === 'es' ? 'es' : 'en')
  setInterval(openState, 60000)

  /* ── motion ── */
  if (still || !window.gsap) return
  gsap.registerPlugin(ScrollTrigger)
  if (window.Lenis) {
    const lenis = (S.lenis = new Lenis({ lerp: 0.12, anchors: true }))
    lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0)
  }
  /* headings lift into place */
  const rises = []
  function lines(el) {
    const words = []; el.dataset.txt = el.innerHTML
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(' ')
    let y = null; $$('.w', el).forEach((w) => { if (y === null || Math.abs(w.offsetTop - y) > 6) { words.push([]); y = w.offsetTop } words.at(-1).push(w.textContent) })
    el.innerHTML = words.map((l) => `<span class="ln"><span>${esc(l.join(' '))}</span></span>`).join(' ')
  }
  function rise(el) {
    lines(el)
    const tw = gsap.from($$('.ln>span', el), { yPercent: 108, duration: 0.95, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: el, start: 'top 86%', once: true }, onComplete() { el.innerHTML = S.lang === 'es' ? el.dataset.es : keep.get(el) } })
    rises.push([el, tw])
  }
  d.fonts.ready.then(() => { $$('[data-rise]').forEach(rise); ScrollTrigger.refresh() })
  d.addEventListener('lang', () => rises.forEach(([, tw]) => { tw.scrollTrigger?.kill(); tw.kill() }))
})()
