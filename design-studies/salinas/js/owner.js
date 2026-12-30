/* Owner dashboard for the demo. Reads the same browser-only data as the chat. */
(() => {
  const D = window.DemoStore, d = document, $ = (s) => d.querySelector(s)
  let L = 'en', tab = 'book', known = new Set(D.rows().map((r) => r.id)); try { L = localStorage.getItem('salinas-owner-lang') || 'en' } catch {}
  const t = (en, es) => (L === 'es' ? es : en)
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const what = (r) => r.kind === 'table' ? t(`Table for ${+r.people}`, `Mesa para ${+r.people}`) : r.kind === 'question' ? r.question : r.items?.[L] || r.items?.en || ''
  const kind = (r) => ({ table: t('Table', 'Mesa'), pickup: t('Pickup', 'Para llevar'), question: t('Question', 'Pregunta') })[r.kind]
  const when = (r) => (r.day ? `${D.dayName(r.day, L)}, ${D.time(r.min)}` : t('No date', 'Sin fecha'))
  function bookings(rows) {
    const open = rows.filter((r) => r.status === 'booked'), asks = open.filter((r) => r.kind === 'question'), set = open.filter((r) => r.day).sort((a, b) => a.day.localeCompare(b.day) || a.min - b.min)
    const card = (r) => `<li class="bk${r.seen ? '' : ' new'}${known.has(r.id) ? '' : ' in'}"><div class="bk-t">${r.day ? `<b class="led amber">${D.time(r.min).split(' ')[0]}</b><small>${D.time(r.min).split(' ')[1]}</small>` : '<b class="q">?</b>'}</div>
      <div class="bk-m"><p class="nm">${esc(r.name)}${r.seen ? '' : `<span class="fresh">${t('New', 'Nuevo')}</span>`}</p><p>${esc(kind(r))}${r.kind === 'table' ? ` ${t('for', 'para')} ${+r.people}` : `: ${esc(what(r))}`}</p><p class="em">${esc(r.email)} · ${esc(r.id)}</p></div>
      <div class="bk-a"><button type="button" data-do="done" data-id="${esc(r.id)}">${r.kind === 'question' ? t('Answered', 'Respondida') : t('Done', 'Listo')}</button>${r.day ? `<button type="button" class="ghost" data-do="cancelled" data-id="${esc(r.id)}">${t('Cancel', 'Cancelar')}</button>` : ''}</div></li>`
    const days = [...new Set(set.map((r) => r.day))]
    return (asks.length ? `<h2>${t('Questions to answer', 'Preguntas por responder')}</h2><ul>${asks.map(card).join('')}</ul>` : '') + (days.map((x) => `<h2>${esc(D.dayName(x, L))}</h2><ul>${set.filter((r) => r.day === x).map(card).join('')}</ul>`).join('') || `<p class="empty">${t('No bookings yet. New ones show up here by themselves.', 'Aún no hay reservas. Las nuevas aparecen aquí solas.')}</p>`)
  }
  function customers(rows) {
    const by = new Map(); rows.forEach((r) => { const k = r.email.toLowerCase(); by.has(k) ? by.get(k).push(r) : by.set(k, [r]) })
    return `<ul class="ppl">${[...by.values()].map((x) => `<li><span class="av">${esc(x[0].name.trim()[0]?.toUpperCase())}</span><div><p class="nm">${esc(x[0].name)}</p><p class="em">${esc(x[0].email)}</p></div><p class="ct">${x.length} ${x.length === 1 ? t('request', 'solicitud') : t('requests', 'solicitudes')}<small>${esc(t('Latest: ', 'Última: ') + (x[0].kind === 'question' ? kind(x[0]) : when(x[0])))}</small></p></li>`).join('')}</ul>`
  }
  function emails(rows) {
    const out = rows.filter((r) => r.day).flatMap((r) => {
      const first = r.name.split(' ')[0], es = r.lang === 'es', w = (a, b) => (es ? b : a), slot = `${D.dayName(r.day, r.lang || 'en').replace(/^(Today|Tomorrow|Hoy|Mañana)$/, (x) => x.toLowerCase())}, ${D.time(r.min)}`
      const thing = r.kind === 'table' ? w(`table for ${+r.people}`, `mesa para ${+r.people}`) : w(`pickup (${r.items?.en})`, `pedido para llevar (${r.items?.es})`)
      const mail = (s, sub, body) => ({ s, to: r.email, sub, body })
      return r.status === 'cancelled' ? [mail(t('Would send now', 'Se enviaría ahora'), w('Your booking was cancelled', 'Tu reserva fue cancelada'), w(`Hi ${first}, your ${thing} for ${slot} was cancelled. Call us with any questions.`, `Hola ${first}, tu ${thing} para ${slot} fue cancelada. Llámanos si tienes dudas.`))]
        : [mail(t('Would send right away', 'Se enviaría al momento'), w(`You’re booked: ${slot}`, `Confirmado: ${slot}`), w(`Hi ${first}, we have your ${thing} for ${slot}. Your number is ${r.id}.`, `Hola ${first}, tenemos tu ${thing} para ${slot}. Tu número es ${r.id}.`)),
          ...(r.status === 'booked' ? [mail(t('Would send 2 hours before', 'Se enviaría 2 horas antes'), w('See you soon', 'Nos vemos pronto'), w(`Hi ${first}, a reminder of your ${thing} at ${D.time(r.min)}. We’re inside the Exxon.`, `Hola ${first}, te recordamos tu ${thing} a las ${D.time(r.min)}. Estamos dentro del Exxon.`))] : [])]
    })
    return `<p class="hint">${t('These are the emails the finished system would send. The demo doesn’t send any.', 'Estos son los correos que enviaría el sistema terminado. La demostración no envía ninguno.')}</p><ul class="mail">${out.map((m) => `<li><p class="em">${esc(m.s)} · ${esc(m.to)}</p><p class="nm">${esc(m.sub)}</p><p>${esc(m.body)}</p></li>`).join('')}</ul>`
  }
  function draw() {
    d.documentElement.lang = L
    const rows = D.rows(), open = rows.filter((r) => r.status === 'booked'), today = D.now().iso
    $('[data-title]').textContent = t('Bookings and customers', 'Reservas y clientes')
    ;[['up', open.filter((r) => r.day).length, t('Coming up', 'Próximas')], ['td', open.filter((r) => r.day === today).length, t('Today', 'Hoy')], ['pp', new Set(rows.map((r) => r.email.toLowerCase())).size, t('Customers', 'Clientes')]].forEach(([k, n, l]) => { $(`[data-n=${k}]`).textContent = n; $(`[data-l=${k}]`).textContent = l })
    d.querySelectorAll('[data-tab]').forEach((b) => { b.textContent = { book: t('Bookings', 'Reservas'), ppl: t('Customers', 'Clientes'), mail: t('Emails', 'Correos') }[b.dataset.tab]; b.setAttribute('aria-pressed', b.dataset.tab === tab) })
    $('[data-lang]').textContent = L === 'es' ? 'English' : 'Español'; $('[data-reset]').textContent = t('Reset demo', 'Reiniciar demo')
    $('#view').innerHTML = { book: bookings, ppl: customers, mail: emails }[tab](rows)
    const fresh = rows.filter((r) => !known.has(r.id)); known = new Set(rows.map((r) => r.id))
    if (fresh.length) { const r = fresh[0], n = $('.ping'); n.textContent = t(`New from ${r.name}: ${kind(r)}, ${when(r)}`, `Nuevo de ${r.name}: ${kind(r)}, ${when(r)}`); n.classList.add('up'); clearTimeout(draw.p); draw.p = setTimeout(() => n.classList.remove('up'), 5000); if (tab !== 'book') { tab = 'book'; known.delete(r.id); known = new Set([...known]); return redraw() } }
  }
  const redraw = () => draw()
  d.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return
    if (b.dataset.tab) { tab = b.dataset.tab; if (tab !== 'book') D.rows().filter((r) => !r.seen).forEach((r) => D.patch(r.id, { seen: true })); draw() }
    if (b.dataset.do) D.patch(b.dataset.id, { status: b.dataset.do, seen: true })
    if ('lang' in b.dataset) { L = L === 'es' ? 'en' : 'es'; try { localStorage.setItem('salinas-owner-lang', L) } catch {} draw() }
    if ('reset' in b.dataset) { known = new Set(['S-101', 'S-102', 'S-103']); D.reset() }
  })
  D.onChange(draw); draw()
})()
