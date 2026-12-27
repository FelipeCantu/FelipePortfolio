/* The walking taco: a bag drawn on canvas that fills while you hold the handle. */
(() => {
  const S = window.Salinas, { $, $$ } = S, cv = $('#bag'), g = cv.getContext('2d'), wrap = cv.parentElement
  const W = 520, H = 640, SKINS = { corn: ['#1B3A8C', '#2a52b8', '#F6B81A', '#eeab35'], cheese: ['#e07b12', '#f59a2c', '#fff3d6', '#f08a1d'], hot: ['#b51d12', '#d8321f', '#F6B81A', '#d43a1c'] }
  let size = 5, chip = 'corn', k = 0, pouring = false, auto = false, finished = false, vis = false, raf = 0, last = 0, scale = 1, dpr = 1, squash = 0
  let pieces = [], bed
  const L = 96, R = 424, TOP = 176, BOT = 600
  const rnd = (() => { let s = 9; return () => (s = (s * 16807) % 2147483647) / 2147483647 })()
  function make() {
    const N = 330; pieces = []
    const kinds = [['chip', 0.4], ['meat', 0.58], ['cheese', 0.7], ['chip', 0.78], ['meat', 0.86], ['cheese', 0.92], ['pico', 0.98], ['green', 1]]
    for (let i = 0; i < N; i++) {
      const f = i / N, kind = kinds.find(([, m]) => f <= m)[0], x = L + 26 + rnd() * (R - L - 52), c = 1 - Math.pow((x - W / 2) / ((R - L) / 2), 2)
      const lvl = BOT - 24 - f * (BOT - TOP + 6) - f * f * c * 84
      pieces.push({ kind, x, y: lvl + (rnd() - 0.5) * 22, r: rnd() * 6.3, s: 0.8 + rnd() * 0.5, h: rnd(), f, t: 0, done: false })
    }
    bed = document.createElement('canvas'); bed.width = W * 2; bed.height = H * 2
  }
  function piece(c, p, y) {
    c.save(); c.translate(p.x, y); c.rotate(p.r + (y - p.y) * 0.01); c.scale(p.s, p.s)
    if (p.kind === 'chip') {
      c.fillStyle = SKINS[chip][3]; c.strokeStyle = '#5a2a0a66'; c.lineWidth = 2; c.beginPath(); c.moveTo(-28, 20); c.quadraticCurveTo(0, 28, 29, 17); c.quadraticCurveTo(18, -8, 3, -28); c.quadraticCurveTo(-16, -8, -28, 20); c.fill(); c.stroke()
      c.fillStyle = '#ffffff3d'; c.beginPath(); c.ellipse(-3, 4, 12, 4, -0.5, 0, 7); c.fill(); c.fillStyle = '#7a2c0c40'; for (const [a, b] of [[8, 6], [-8, 12], [4, -8]]) { c.beginPath(); c.arc(a, b, 2, 0, 7); c.fill() }
    } else if (p.kind === 'meat') { c.fillStyle = p.h > 0.5 ? '#6f2a14' : '#8d3a1c'; c.beginPath(); c.ellipse(0, 0, 17, 12, 0, 0, 7); c.fill(); c.fillStyle = '#ffffff1f'; c.beginPath(); c.ellipse(-4, -4, 7, 3, 0, 0, 7); c.fill() } else if (p.kind === 'cheese') { c.strokeStyle = p.h > 0.5 ? '#ffd23f' : '#ffe9a3'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-18, 0); c.quadraticCurveTo(0, 9, 18, -2); c.stroke() } else if (p.kind === 'pico') { c.fillStyle = p.h > 0.45 ? '#d8321f' : '#fffaf0'; c.beginPath(); c.roundRect(-8, -8, 16, 16, 4); c.fill() } else { c.fillStyle = '#3f9b3a'; c.beginPath(); c.ellipse(0, 0, 11, 5, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(5, -5, 7, 5, 1, 0, 7); c.fill() }
    c.restore()
  }
  const rim = (c, front) => { /* torn edge */ const y = front ? TOP + 34 : TOP - 22; c.lineTo(L - 6, y); const n = 15; for (let i = 0; i <= n; i++) { const x = L - 6 + ((R - L + 12) * i) / n; c.lineTo(x, y + (i % 2 ? 9 : 0) + Math.sin((i / n) * Math.PI) * (front ? 26 : -18)) } }
  function shell(c, front) { c.beginPath(); c.moveTo(L + 14, BOT); c.bezierCurveTo(L - 22, 480, L - 24, 330, L - 6, front ? TOP + 34 : TOP - 22); rim(c, front); c.bezierCurveTo(R + 24, 330, R + 22, 480, R - 14, BOT); c.quadraticCurveTo(W / 2, BOT + 14, L + 14, BOT); c.closePath() }
  const windowPath = (c) => { c.moveTo(150, 520); c.bezierCurveTo(150, 432, 200, 400, 260, 400); c.bezierCurveTo(320, 400, 370, 432, 370, 520); c.quadraticCurveTo(370, 534, 356, 534); c.lineTo(164, 534); c.quadraticCurveTo(150, 534, 150, 520); c.closePath() }
  function draw() {
    const big = size === 10 ? 1 : 0.86
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height)
    const s = scale * big * dpr; g.setTransform(s, 0, 0, s, (cv.width - W * s) / 2, cv.height - (H - 4) * s)
    const [c0, c1, c2] = SKINS[chip]
    g.fillStyle = '#00000026'; g.beginPath(); g.ellipse(W / 2, BOT + 10, 196, 16, 0, 0, 7); g.fill()
    g.save(); g.translate(W / 2, BOT); g.scale(1 + squash * 0.02, 1 - squash * 0.025); g.translate(-W / 2, -BOT)
    /* back of the bag, silver inside */
    shell(g, false); const inG = g.createLinearGradient(0, TOP - 40, 0, BOT); inG.addColorStop(0, '#d9dce4'); inG.addColorStop(0.3, '#8d93a3'); inG.addColorStop(1, '#4d5261'); g.fillStyle = inG; g.fill()
    g.save(); g.beginPath(); g.moveTo(L + 14, BOT); g.bezierCurveTo(L - 18, 480, L - 20, 330, L + 2, TOP + 10); g.lineTo(L + 2, -200); g.lineTo(R - 2, -200); g.lineTo(R - 2, TOP + 10); g.bezierCurveTo(R + 20, 330, R + 18, 480, R - 14, BOT); g.closePath(); g.clip()
    g.drawImage(bed, 0, 0, W, H)
    pieces.forEach((p) => { if (!p.done && p.t > 0) piece(g, p, -70 + (p.y + 70) * p.t * p.t) })
    if (k > 0.97) crema()
    g.restore()
    /* front, with a window cut in it */
    g.save(); shell(g, true); windowPath(g); const fr = g.createLinearGradient(L, 0, R, 0); fr.addColorStop(0, c0); fr.addColorStop(0.24, c1); fr.addColorStop(0.62, c0); fr.addColorStop(0.86, c1); fr.addColorStop(1, c0); g.fillStyle = fr; g.fill('evenodd')
    g.clip('evenodd'); g.globalAlpha = 0.16; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(130, 190); g.bezierCurveTo(108, 330, 118, 460, 134, 600); g.lineTo(156, 600); g.bezierCurveTo(132, 460, 134, 330, 164, 190); g.fill(); g.beginPath(); g.moveTo(404, 230); g.bezierCurveTo(424, 360, 414, 470, 398, 600); g.lineTo(388, 600); g.bezierCurveTo(402, 470, 408, 360, 390, 230); g.fill()
    g.fillStyle = '#000'; g.globalAlpha = 0.13; for (const [x, y, w] of [[96, 300, 60], [380, 410, 60], [100, 560, 90], [330, 575, 90]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y + 12, x + w, y - 6); g.quadraticCurveTo(x + w / 2, y + 22, x, y); g.fill() }
    g.globalAlpha = 1; g.restore()
    g.lineWidth = 7; g.strokeStyle = c2; g.beginPath(); windowPath(g); g.stroke()
    g.textAlign = 'center'; g.save(); g.translate(W / 2, 324); g.rotate(-0.03); g.font = '66px Bowlby'; g.fillStyle = '#0000003d'; g.fillText('Salinas', 4, 5); g.fillStyle = c2; g.fillText('Salinas', 0, 0); g.font = '45px Yellowtail'; g.fillStyle = '#fff'; g.fillText('Walking taco', 4, 50); g.restore()
    /* bottom seam */
    g.fillStyle = '#00000022'; g.fillRect(L + 12, BOT - 26, R - L - 24, 3); g.fillRect(L + 12, BOT - 18, R - L - 24, 3)
    g.restore()
  }
  function crema() { const a = Math.min((k - 0.97) / 0.03, 1); g.save(); g.lineWidth = 13; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#fffdf4'; g.shadowColor = '#0004'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.beginPath(); const n = 60; for (let i = 0; i <= n * a; i++) { const t = i / n, x = L + 48 + t * (R - L - 96), y = TOP - 38 - Math.sin(t * Math.PI) * 44 + Math.sin(t * 24) * 17; i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke(); g.restore() }
  function settle(p) { p.done = true; const c = bed.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); piece(c, p, p.y) }
  function meters() { $('[data-sale]').textContent = (size * k).toFixed(2); $('[data-gal]').textContent = Math.round(k * 100); $('[data-pour]').style.setProperty('--k', k) }
  function tick(n) {
    const dt = Math.min((n - last) / 1000, 0.1); last = n
    if ((pouring || auto) && k < 1) { k = Math.min(1, k + dt / (size === 10 ? 4.4 : 3)); meters() }
    let moving = false
    pieces.forEach((p) => { if (!p.done && p.f <= k && k > 0) { p.t += dt / 0.38; moving = true; if (p.t >= 1) { settle(p); squash = Math.min(1, squash + 0.16) } } })
    squash *= Math.exp(-dt * 9)
    draw()
    if (k >= 1 && !moving && !finished) { finished = true; auto = pouring = false; $('.done').hidden = false; $('[data-pour]').hidden = true; const b = $('[data-bag-add]'); if (document.activeElement === document.body || document.activeElement === null) b.focus({ preventScroll: true }) }
    raf = vis && (pouring || auto || moving || squash > 0.01 || (k > 0.97 && !finished)) ? requestAnimationFrame(tick) : 0
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }
  function reset() { k = 0; finished = false; pouring = auto = false; make(); $('.done').hidden = true; $('[data-pour]').hidden = false; meters(); draw() }
  function resize() { dpr = Math.min(devicePixelRatio || 1, 2); const r = wrap.getBoundingClientRect(); cv.width = r.width * dpr; cv.height = r.height * dpr; scale = Math.min(r.width / (W - 60), r.height / H); draw() }
  /* hold to fill; a quick tap or the keyboard fills it to the top */
  const b = $('[data-pour]'); let t0 = 0
  const instant = () => { k = 1; pieces.forEach((p) => !p.done && settle(p)); meters(); wake() }
  b.addEventListener('pointerdown', (e) => { if (e.button) return; t0 = performance.now(); if (S.still) return; b.setPointerCapture(e.pointerId); pouring = true; auto = false; wake() })
  const up = () => { if (!pouring) return; pouring = false; if (performance.now() - t0 < 260) { auto = true; wake() } }
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', (e) => e.preventDefault())
  b.addEventListener('click', (e) => { if (S.still) return instant(); if (e.detail === 0) { auto = true; wake() } })
  $('[data-again]').addEventListener('click', () => { reset(); b.focus({ preventScroll: true }) })
  $$('[name=size]').forEach((i) => i.addEventListener('change', () => { size = +i.value; reset() })); $$('[name=chip]').forEach((i) => i.addEventListener('change', () => { chip = i.value; reset() }))
  $('[data-bag-add]').addEventListener('click', () => S.add(size === 10 ? { id: 'walking-10', en: '$10 Walking Taco', es: 'Walking Taco de $10', price: 10 } : { id: 'walking-5', en: '$5 Walking Taco', es: 'Walking Taco de $5', price: 5 }))
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) wake() }).observe(cv)
  Promise.all(['40px Bowlby', '40px Yellowtail'].map((f) => document.fonts.load(f))).then(() => { reset(); new ResizeObserver(resize).observe(wrap) })
})()
