/* Demo data for the chat and the owner dashboard. Lives only in this browser: nothing is sent anywhere. */
(() => {
  const KEY = 'salinas-demo-v1', TZ = 'America/Chicago', subs = new Set()
  /* The restaurant's clock, wherever the visitor is */
  const now = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date()).map((x) => [x.type, x.value]))
    return { iso: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute }
  }
  const addDays = (iso, n) => { const t = new Date(iso + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10) }
  const dow = (iso) => new Date(iso + 'T12:00:00Z').getUTCDay()
  /* Google listing hours: 5 am to 9 pm, 5 am to 3 pm on weekends */
  const closes = (iso) => ([0, 6].includes(dow(iso)) ? 15 : 21) * 60
  const dayName = (iso, lang) => {
    const t = now().iso
    if (iso === t) return lang === 'es' ? 'Hoy' : 'Today'
    if (iso === addDays(t, 1)) return lang === 'es' ? 'Mañana' : 'Tomorrow'
    const s = new Date(iso + 'T12:00:00Z').toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' })
    return s[0].toUpperCase() + s.slice(1)
  }
  const time = (m) => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'am' : 'pm'}`

  const seed = () => {
    const t = now().iso, a = addDays(t, 1), b = addDays(t, 2)
    const r = (id, name, email, kind, day, min, x) => ({ id, name, email, kind, day, min, status: 'booked', seen: true, sample: true, at: Date.now() - 36e5 * 5, ...x })
    return { rows: [
      r('S-101', 'Marisol Vega', 'marisol@example.com', 'pickup', a, 690, { items: { en: '10 Corn Street Tacos, 2 Agua de Horchata', es: '10 tacos de maíz, 2 aguas de horchata' } }),
      r('S-102', 'Chris Boone', 'chris@example.com', 'table', a, 1080, { people: 4 }),
      r('S-103', 'Ana Ruiz', 'ana@example.com', 'pickup', b, 480, { items: { en: '4 Big Breakfast Burrito', es: '4 burritos grandes de desayuno' } }),
    ] }
  }
  function read() {
    try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && Array.isArray(v.rows)) return v } catch {}
    const s = seed(); write(s, true); return s
  }
  let memory
  function write(v, quiet) { memory = v; try { localStorage.setItem(KEY, JSON.stringify(v)) } catch {} if (!quiet) subs.forEach((f) => f()) }
  addEventListener('storage', (e) => { if (e.key === KEY) subs.forEach((f) => f()) })

  window.DemoStore = {
    now, addDays, dow, closes, dayName, time,
    rows: () => read().rows,
    add(row) {
      const v = read(), n = v.rows.reduce((a, r) => Math.max(a, +r.id.slice(2) || 0), 100) + 1
      const full = { ...row, id: 'S-' + n, at: Date.now(), seen: false }
      v.rows.unshift(full); v.rows = v.rows.slice(0, 60); write(v); return full
    },
    patch(id, x) { const v = read(), r = v.rows.find((y) => y.id === id); if (r) { Object.assign(r, x); write(v) } },
    reset() { write(seed()) },
    onChange(f) { subs.add(f) },
    /* Half-hour slots left on a day: an hour's notice, and three bookings fill a slot */
    slots(day) {
      const t = now(), from = day === t.iso ? Math.ceil((t.min + 60) / 30) * 30 : 330, out = [], rows = read().rows
      for (let m = Math.max(330, from); m <= closes(day) - 30; m += 30) if (rows.filter((r) => r.day === day && r.min === m && r.status === 'booked').length < 3) out.push(m)
      return out
    },
    days() { const t = now().iso, out = []; for (let i = 0; i < 7 && out.length < 4; i++) { const d = addDays(t, i); if (this.slots(d).length) out.push(d) } return out },
  }
})()
