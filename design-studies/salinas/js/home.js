/* The opening: scroll runs the clock from 5 am to 8:45 pm. Plus the taco counter. */
(() => {
  const S = window.Salinas, { $, $$ } = S, h = document.documentElement
  const beats = JSON.parse($('#beats').textContent), els = $$('.beat'), dial = $$('[data-dial]'), act = $('.act'), stage = $('.stage')
  const fallback = () => { h.classList.add('still'); window.ScrollTrigger?.refresh() }

  async function opening() {
    if (S.still || !window.gsap) return fallback()
    const probe = document.createElement('canvas')
    if (!probe.getContext('webgl2', { failIfMajorPerformanceCaveat: false })) return fallback()
    let scene
    try {
      const [{ createScene }] = await Promise.all([import('./scene.js'), ...['40px Bowlby', '40px Yellowtail', '40px DSEG7', '600 40px "Work Sans"', '700 40px "Work Sans"'].map((f) => document.fonts.load(f))])
      scene = createScene($('#scene'))
    } catch (e) { console.warn('The 3D sign could not start:', e); return fallback() }
    const rows = (i) => beats[i].rows.map((r) => ({ name: S.lang === 'es' ? r.es : r.en, price: r.price }))
    let now = 0
    scene.setRows(rows(0), true); scene.setHour(5); scene.resize(); h.classList.add('gl')

    /* lights on, one tube at a time, while the truck pulls in */
    const st = { power: 0, truck: 0 }
    gsap.to(st, { power: 1, duration: 2.1, delay: 0.25, ease: 'none', onUpdate: () => scene.setPower(st.power) })
    gsap.to(st, { truck: 1, duration: 3.4, delay: 0.5, ease: 'power1.inOut', onUpdate: () => scene.setTruck(st.truck) })

    function show(i) {
      if (i === now) return
      const dir = i > now ? 1 : -1, a = els[now], b = els[i]; now = i
      gsap.killTweensOf(els.flatMap((e) => [e, ...e.children]))
      els.forEach((e) => { if (e !== a && e !== b) { e.classList.remove('on'); gsap.set(e, { clearProps: 'all' }) } })
      gsap.to(a, { opacity: 0, y: -26 * dir, duration: 0.28, ease: 'power2.in', onComplete() { a.classList.remove('on'); gsap.set(a, { clearProps: 'all' }) } })
      b.classList.add('on'); gsap.set(b, { clearProps: 'all' })
      gsap.fromTo([...b.children], { opacity: 0, y: 34 * dir }, { opacity: 1, y: 0, duration: 0.7, delay: 0.2, stagger: 0.07, ease: 'expo.out', clearProps: 'all' })
      scene.setRows(rows(i)); dial.forEach((d, j) => d.classList.toggle('on', j === i))
    }
    dial[0].classList.add('on')
    /* each stop holds for a while, and the clock runs in between */
    const ease = (t) => t * t * (3 - 2 * t)
    ScrollTrigger.create({ trigger: act, start: 'top top', end: 'bottom bottom', onUpdate(self) {
      const p = self.progress * 3.35, i = Math.min(Math.floor(p), 2), f = p >= 3 ? 1 : ease(gsap.utils.clamp(0, 1, (p - i - 0.24) / 0.62))
      scene.setHour(beats[i].h + (beats[i + 1].h - beats[i].h) * f); scene.setCamera(i + f); show(f > 0.5 ? i + 1 : i)
      stage.classList.toggle('past', self.progress > 0.02)
    } })
    ScrollTrigger.refresh()
    new IntersectionObserver(([e]) => (e.isIntersecting ? scene.start() : scene.stop())).observe(stage)
    new ResizeObserver(() => scene.resize()).observe(stage)
    if (matchMedia('(hover:hover)').matches) stage.addEventListener('pointermove', (e) => scene.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1))
    document.addEventListener('lang', () => scene.setRows(rows(now), true))
    $('#scene').addEventListener('webglcontextlost', (e) => { e.preventDefault(); scene.stop(); h.classList.remove('gl'); fallback() })
    S.scene = scene
  }
  opening()

  /* how many tacos */
  const street = JSON.parse($('#street').textContent), icons = $$('.t-ico')
  const pick = () => street[$('[name=tort]:checked').value][$('[name=count]:checked').value]
  function count() {
    const n = +$('[name=count]:checked').value, it = pick()
    icons.forEach((t, i) => { t.style.transitionDelay = `${(i < n ? i : 10 - i) * 28}ms`; t.classList.toggle('on', i < n) })
    $('[data-m-total]').textContent = it.price.toFixed(2); $('[data-m-each]').textContent = (it.price / n).toFixed(2)
  }
  $$('[name=tort],[name=count]').forEach((i) => i.addEventListener('change', count)); count()
  $('[data-math-add]').addEventListener('click', () => S.add(pick()))
})()
