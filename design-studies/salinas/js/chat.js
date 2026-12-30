/* The chat: answers from the menu and hours, books a table or a pickup. Written rules, no AI service behind it. */
(() => {
  const D = window.DemoStore, S = window.Salinas, MENU = window.SALINAS_MENU, d = document, $ = S.$
  const say = (en, es) => S.say(en, es), lang = () => S.lang
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const money = (n) => '$' + n.toFixed(2)
  const root = $('#chat'), log = $('.ch-log'), form = $('.ch-form'), input = $('.ch-form input'), opener = $('.ch-open')
  let flow = null, started = false, busy = 0

  function bubble(text, who = 'bot') { const p = d.createElement('p'); p.className = 'ch-b ' + who; p.textContent = text; log.append(p); end(); return p }
  const end = () => (log.scrollTop = log.scrollHeight)
  const clearChips = () => S.$$('.ch-chips', log).forEach((c) => c.remove())
  function chips(list) {
    clearChips()
    const w = d.createElement('div'); w.className = 'ch-chips'
    list.forEach(([label, fn, main]) => { const b = d.createElement('button'); b.type = 'button'; b.textContent = label; if (main) b.className = 'main'
      b.onclick = () => { if (busy) return; clearChips(); bubble(label, 'me'); fn(); input.focus({ preventScroll: true }) }; w.append(b) })
    log.append(w); end()
  }
  /* A short pause with dots, then the reply */
  function reply(text, then) {
    busy++; clearChips()
    const dots = d.createElement('p'); dots.className = 'ch-b bot dots'; dots.setAttribute('aria-hidden', 'true'); dots.innerHTML = '<i></i><i></i><i></i>'; log.append(dots); end()
    setTimeout(() => { dots.remove(); busy--; [].concat(text).forEach((t) => bubble(t)); then?.() }, S.still ? 60 : 650)
  }
  const starters = () => chips([
    [say('Schedule a pickup', 'Programar para llevar'), () => begin('pickup'), true],
    [say('Book a table', 'Reservar mesa'), () => begin('table'), true],
    [say('What birria do you have?', '¿Qué hay de birria?'), () => answer('birria')],
    [say('Are you open now?', '¿Están abiertos?'), () => answer(say('open now', 'abierto'))],
  ])
  function hello() { started = true; reply(say('Hi! Ask me about the menu or hours, or set a time to come by.', '¡Hola! Pregúntame del menú o el horario, o aparta una hora para venir.'), starters) }

  /* ── answers ── */
  const STOP = new Set('the a an is are do you have how much what whats which of in for and or your to i can get some it me with on does cost price prices menu taco tacos el la los las un una de del que cual cuales cuanto cuesta cuestan tienen tiene hay y o para con en me precio precios quiero want like'.split(' '))
  function find(q) {
    const words = norm(q).replace(/[^a-z0-9$ ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => (w.length > 4 ? w.replace(/e?s$/, '') : w))
    if (!words.length) return /taco/.test(norm(q)) ? MENU.filter((i) => ['corn-1', 'corn-3', 'corn-10', 'birria-3'].includes(i.id)) : []
    const scored = MENU.map((i) => { const name = norm(i.en + ' ' + i.es), all = name + ' ' + norm(i.den + ' ' + i.des); return [i, words.reduce((a, w) => a + (name.includes(w) ? 3 : all.includes(w) ? 1 : 0), 0)] }).filter((x) => x[1] > 0)
    const top = Math.max(0, ...scored.map((x) => x[1])); return scored.filter((x) => x[1] === top).map((x) => x[0]).slice(0, 5)
  }
  const more = () => chips([[say('Schedule a pickup', 'Programar para llevar'), () => begin('pickup'), true], [say('Book a table', 'Reservar mesa'), () => begin('table'), true]])
  function answer(raw) {
    const q = norm(raw), has = (r) => r.test(q)
    if (has(/\b(hola|cuanto|tienen|abiert|horario|mesa|reservar|donde|quiero|cuesta|para llevar|gracias)/) && lang() !== 'es') S.setLang?.('es')
    if (has(/allerg|alerg|gluten|vegan|vegetarian|celiac|\bnuts?\b|nuez|cacahuate|peanut|dairy|lacteo/))
      return reply(say('I can’t confirm ingredients or allergens here. Please ask the kitchen directly at (214) 769-0038.', 'No puedo confirmar ingredientes ni alérgenos aquí. Pregunta directo a la cocina al (214) 769-0038.'), more)
    if (has(/cancel|change my|cambiar mi/)) return reply(say('To change or cancel, please call (214) 769-0038.', 'Para cambiar o cancelar, llama al (214) 769-0038.'), more)
    if (has(/\b(book|reserv|table|mesa|apartar)/)) return begin('table')
    if (has(/pick ?up|llevar|recoger|to ?go|catering|\border\b|ordenar|pedido/)) return begin('pickup')
    if (has(/hour|open|close|horario|abiert|abren|cierran|cierra|hora/)) {
      const t = D.now(), c = D.closes(t.iso), on = t.min >= 300 && t.min < c
      return reply([on ? say(`Yes, we’re open until ${D.time(c)} today.`, `Sí, hoy abrimos hasta las ${D.time(c)}.`) : say('We’re closed right now. We open at 5:00 am.', 'Ahora está cerrado. Abrimos a las 5:00 am.'), say('Monday to Friday 5 am to 9 pm, weekends 5 am to 3 pm.', 'Lunes a viernes de 5 am a 9 pm, fines de semana de 5 am a 3 pm.')], more)
    }
    if (has(/where|address|direction|park|donde|direccion|ubicac|estacion/)) return reply(say('3401 W Division St, Suite 101, Arlington. Look for the Exxon, we’re inside. You can park in the gas station’s lot.', '3401 W Division St, Suite 101, Arlington. Busca el Exxon, estamos adentro. Puedes estacionarte en la gasolinera.'), more)
    if (has(/phone|call|telefono|llamar|person|human|persona/)) return reply(say('You can call (214) 769-0038.', 'Puedes llamar al (214) 769-0038.'), more)
    if (has(/^(thanks|thank you|gracias)/)) return reply(say('Anytime. See you soon!', '¡Con gusto! Nos vemos pronto.'), more)
    if (has(/^(hi|hello|hey|hola|buen)\b/)) return reply(say('Hi! What can I help with?', '¡Hola! ¿En qué te ayudo?'), starters)
    const hits = find(raw)
    if (hits.length) return reply([say('Here’s what I found:', 'Esto encontré:') + '\n' + hits.map((i) => `${say(i.en, i.es)}, ${money(i.price)}${i.plus ? '+' : ''}`).join('\n')], more)
    reply(say('I don’t know that one. Do you want me to pass your question to the owner?', 'Eso no lo sé. ¿Le paso tu pregunta al dueño?'), () => chips([
      [say('Yes, send it', 'Sí, mándala'), () => { flow = { kind: 'question', question: raw.slice(0, 240) }; askName() }, true],
      [say('No, thanks', 'No, gracias'), () => reply(say('No problem. What else can I help with?', 'Está bien. ¿En qué más te ayudo?'), starters)],
    ]))
  }

  /* ── booking ── */
  function begin(kind) {
    flow = { kind }
    if (kind === 'table') return reply(say('How many people?', '¿Cuántas personas?'), () => { flow.want = 'people'; chips([1, 2, 3, 4, 5, 6].map((n) => [String(n), () => people(n)])) })
    let list = []; try { list = JSON.parse(localStorage.getItem('salinas-list') || '[]') } catch {}
    list = Array.isArray(list) ? list.map((x) => [MENU.find((m) => m.id === x?.id), Math.min(99, Math.max(1, Math.floor(+x?.n) || 1))]).filter((x) => x[0]) : []
    const line = (l) => ({ en: l.map(([i, n]) => (n > 1 ? `${n} × ` : '') + i.en).join(', '), es: l.map(([i, n]) => (n > 1 ? `${n} × ` : '') + i.es).join(', '), total: l.reduce((a, [i, n]) => a + i.price * n, 0) })
    const one = (id) => { const i = MENU.find((m) => m.id === id); return [`${say(i.en, i.es)} ${money(i.price)}`, () => items(line([[i, 1]]))] }
    reply(say('What would you like to pick up? Choose one, or type it.', '¿Qué quieres para llevar? Escoge uno o escríbelo.'), () => {
      flow.want = 'items'
      chips([...(list.length ? [[say('Everything on my list', 'Todo lo de mi lista'), () => items(line(list)), true]] : []), one('corn-10'), one('birria-3'), one('big-burrito')])
    })
  }
  function people(n) { flow.people = n; if (n > 6) return reply(say('For more than 6, please call (214) 769-0038 so we can fit everyone.', 'Para más de 6, llama al (214) 769-0038 para acomodarlos a todos.'), () => { flow = null; more() }); askDay() }
  function items(x) { flow.items = x; askDay() }
  function askDay() { flow.want = 'day'; reply(say('Which day?', '¿Qué día?'), () => chips(D.days().map((x) => [D.dayName(x, lang()), () => { flow.day = x; askTime() }]))) }
  function askTime(from = 0) {
    flow.want = 'time'
    const all = D.slots(flow.day), meals = [[330, 660, say('Breakfast', 'Desayuno')], [660, 900, say('Lunch', 'Comida')], [900, 1440, say('Later', 'Más tarde')]].filter(([a, b]) => all.some((m) => m >= a && m < b))
    if (!from && meals.length > 1) return reply(say('Around what time?', '¿A qué hora, más o menos?'), () => chips(meals.map(([a, b, n]) => [n, () => times(all.filter((m) => m >= a && m < b))])))
    times(all)
  }
  function times(list) { reply(say('These times are open:', 'Estas horas están libres:'), () => chips(list.map((m) => [D.time(m), () => { flow.min = m; askName() }]))) }
  function askName() {
    flow.want = 'name'
    reply(say('What name should I put it under?', '¿A nombre de quién?'), () => chips([[say('Use a sample customer: Dana Flores', 'Usar cliente de muestra: Dana Flores'), () => { flow.name = 'Dana Flores'; flow.email = 'dana@example.com'; review() }]]))
  }
  function askEmail() { flow.want = 'email'; reply(say('And an email for the confirmation? This is a demo, so nothing is really sent. A made-up one is fine.', '¿Y un correo para la confirmación? Es una demostración, no se envía nada. Puede ser inventado.'), () => chips([['demo@example.com', () => { flow.email = 'demo@example.com'; review() }]])) }
  const what = (f, l = lang()) => { const w = (a, b) => (l === 'es' ? b : a); return f.kind === 'table' ? w(`Table for ${f.people}`, `Mesa para ${f.people}`) : f.kind === 'question' ? w('Question for the owner', 'Pregunta para el dueño') : w(`Pickup: ${f.items.en}`, `Para llevar: ${f.items.es}`) }
  function review() {
    flow.want = null
    if (flow.kind === 'question') { D.add({ kind: 'question', name: flow.name, email: flow.email, question: flow.question, status: 'booked' }); flow = null; return reply(say('Sent. The owner will see your question in the dashboard.', 'Listo. El dueño verá tu pregunta en su panel.'), more) }
    const total = flow.items?.total ? `\n${say('Menu total', 'Total del menú')}: ${money(flow.items.total)} ${say('before tax, paid at pickup', 'sin impuestos, se paga al recoger')}` : ''
    reply(`${what(flow)}\n${D.dayName(flow.day, lang())}, ${D.time(flow.min)}\n${flow.name}${total}`, () => chips([
      [say('Confirm', 'Confirmar'), confirm, true], [say('Pick another time', 'Otra hora'), () => askDay()],
    ]))
  }
  function confirm() {
    if (!D.slots(flow.day).includes(flow.min)) return reply(say('That time was just taken. Let’s pick another.', 'Esa hora se acaba de ocupar. Escojamos otra.'), askDay)
    const { kind, people: p, items: it, day, min, name, email } = flow
    const r = D.add({ kind, people: p, items: it && { en: it.en, es: it.es }, day, min, name, email, lang: lang(), status: 'booked' }); flow = null
    reply([say(`You’re set, ${name.split(' ')[0]}. ${D.dayName(day, 'en')} at ${D.time(min)}. Your number is ${r.id}.`, `Listo, ${name.split(' ')[0]}. ${D.dayName(day, 'es')} a las ${D.time(min)}. Tu número es ${r.id}.`), say('This is a demo, so the restaurant won’t receive it.', 'Es una demostración: el restaurante no la recibirá.')], more)
  }
  function typed(t) {
    const w = flow?.want
    if (w === 'people') { const n = parseInt(t, 10); if (n > 0) return people(n) }
    else if (w === 'items' && t.length > 2) return items({ en: t.slice(0, 160), es: t.slice(0, 160) })
    else if (w === 'name' && t.length > 1) { flow.name = t.slice(0, 60); return askEmail() }
    else if (w === 'email') { if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t)) return reply(say('That email doesn’t look right. Try again?', 'Ese correo no se ve bien. ¿Lo intentas otra vez?')); flow.email = t.slice(0, 120); return review() }
    else if (w === 'day' || w === 'time') { return reply(say('Please tap one of the options.', 'Toca una de las opciones, por favor.'), w === 'day' ? askDay : () => askTime()) }
    flow = null; answer(t)
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); const t = input.value.trim(); if (!t || busy) return; input.value = ''; clearChips(); bubble(t, 'me'); typed(t) })

  function toggle(o, focus = true) { root.classList.toggle('on', o); root.toggleAttribute('inert', !o); opener.setAttribute('aria-expanded', o); opener.classList.toggle('gone', o); if (o && !started) hello(); if (focus) (o ? input : opener).focus({ preventScroll: true }) }
  opener.addEventListener('click', () => toggle(true)); $('.ch-x').addEventListener('click', () => toggle(false))
  root.addEventListener('keydown', (e) => e.key === 'Escape' && toggle(false))
  d.addEventListener('lang', () => { if (started && !flow && !busy) starters() })
  if (new URLSearchParams(location.search).get('chat') === 'open') toggle(true, false)
})()
