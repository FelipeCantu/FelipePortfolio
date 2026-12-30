/* Writes the static pages. Run: node src/build.mjs. No dependencies. */
import { writeFileSync } from 'node:fs'
import { MENU, PHOTOS, TOAST, MAPS } from './data.mjs'
const OUT = new URL('../', import.meta.url).pathname
const esc = (s) => s.replace(/&(?!amp;|#|[a-z]+;)/g, '&amp;').replace(/"/g, '&quot;')
const T = (en, es, tag = 'span', attr = '') => `<${tag}${attr ? ' ' + attr : ''} data-es="${esc(es).replace(/</g, '&lt;')}">${en}</${tag}>`
const money = (n) => n.toFixed(2)
const ALL = Object.fromEntries(MENU.flatMap((c) => c.items).map((i) => [i.id, i]))

const src = (p, w, h, q = 78) => `https://images.unsplash.com/${PHOTOS[p].id}?auto=format&amp;fit=crop&amp;${PHOTOS[p].crop || 'crop=entropy'}&amp;w=${w}&amp;h=${h}&amp;q=${q}`
function photo(p, ratio, sizes, { eager = false, cls = '' } = {}) {
  const f = PHOTOS[p], ws = [480, 800, 1200, 1800, 2400]
  return `<div class="ph ${cls}" style="--r:${ratio}"><img src="${src(p, 1200, Math.round(1200 / ratio))}" srcset="${ws.map((w) => `${src(p, w, Math.round(w / ratio), w > 1500 ? 70 : 78)} ${w}w`).join(', ')}" sizes="${sizes}" width="1200" height="${Math.round(1200 / ratio)}" alt="${esc(f.en)}" data-es-alt="${esc(f.es)}" ${eager ? '' : 'loading="lazy" '}decoding="async" referrerpolicy="strict-origin-when-cross-origin">${T('Sample photo', 'Foto de muestra', 'span', 'class="tag"')}</div>`
}
const arrow = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10.5 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const order = (en = 'Order on Toast', es = 'Ordenar en Toast', cls = 'btn') => `<a class="${cls}" href="${TOAST}" target="_blank" rel="noopener">${T(en, es)}${arrow}<span class="sr" data-es=" (abre en otra pestaña)"> (opens in a new tab)</span></a>`
const add = (id, cls = 'add') => { const i = ALL[id]; return `<button class="${cls}" type="button" data-add="${id}" data-en="${esc(i.en)}" data-esname="${esc(i.es)}" data-price="${i.price}" aria-label="${esc('Add ' + i.en + ' to your list')}" data-es-aria-label="${esc('Agregar ' + i.es + ' a tu lista')}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>` }
/* a photo that fills its frame, cropped by the page and not by the server */
const full = (p, sizes, { eager = false, pos = '50% 50%' } = {}) => { const f = PHOTOS[p], u = (w, q) => `https://images.unsplash.com/${f.id}?auto=format&amp;fit=max&amp;w=${w}&amp;q=${q}`
  return `<img class="full" src="${u(1600, 78)}" srcset="${[[800, 78], [1200, 78], [1800, 76], [2600, 72], [3600, 66]].map(([w, q]) => `${u(w, q)} ${w}w`).join(', ')}" sizes="${sizes}" style="object-position:${pos}" alt="${esc(f.en)}" data-es-alt="${esc(f.es)}" ${eager ? 'fetchpriority="high" ' : 'loading="lazy" '}decoding="async" referrerpolicy="strict-origin-when-cross-origin">` }
const TAG = T('Sample photo', 'Foto de muestra', 'span', 'class="tag"')
const phead = (p, inner, pos) => `<section class="phead">${full(p, '100vw', { eager: true, pos })}<div class="wrap">${inner}</div>${TAG}</section>`

const NAV = [['menu', 'Menu', 'Menú'], ['./#fill', 'Walking taco', 'Walking taco'], ['visit', 'Visit', 'Visítanos'], ['concept', 'The concept', 'El concepto']]
const head = (o) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>${o.title}</title>
<meta name="description" content="${o.desc}">
<meta name="theme-color" content="${o.theme || '#1B3A8C'}">
<meta property="og:type" content="website">
<meta property="og:title" content="${o.title}">
<meta property="og:description" content="${o.desc}">
<meta property="og:image" content="https://salinas-concept-felipe.vercel.app/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="fonts/bowlby-one-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/work-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preconnect" href="https://images.unsplash.com">
<link rel="stylesheet" href="css/site.css">
<link rel="stylesheet" href="css/chat.css">${(o.css || []).map((c) => `\n<link rel="stylesheet" href="css/${c}.css">`).join('')}
<script>
(function(d){var h=d.documentElement;h.classList.add('js');
if(matchMedia('(prefers-reduced-motion: reduce)').matches)h.classList.add('still');
try{var q=new URLSearchParams(location.search).get('lang'),l=q||localStorage.getItem('salinas-lang');if(l==='es')h.lang="es"}catch(e){}})(document)
</script>
</head>
<body class="${o.body || ''}">
<a class="skip" href="#main" data-es="Saltar al contenido">Skip to content</a>
<aside class="concept" aria-label="About this site" data-es-aria-label="Sobre este sitio">
  <p>${T('<b>Unofficial concept</b> by Felipe Cantu Jr. Not the restaurant’s own site.', '<b>Concepto no oficial</b> de Felipe Cantu Jr. No es el sitio del restaurante.')} <a href="concept" data-es="Detalles">Details</a></p>
</aside>
<header class="top" data-top>
  <a class="logo" href="./" aria-label="Salinas Taqueria, home" data-es-aria-label="Salinas Taqueria, inicio"><b>Salinas</b><i>Taqueria</i></a>
  <nav aria-label="Main" data-es-aria-label="Principal" id="nav">
    ${NAV.map(([h, en, es]) => `<a href="${h}"${o.page === h ? ' aria-current="page"' : ''} data-es="${es}">${en}</a>`).join('\n    ')}
  </nav>
  <div class="top-r">
    <button class="lang" type="button" data-lang aria-label="Cambiar a español"><span>ES</span></button>
    <button class="tick-btn" type="button" data-ticket aria-haspopup="dialog"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 2.5h12v15l-2.4-1.6-1.8 1.6-1.8-1.6-1.8 1.6-1.8-1.6L4 17.5zM7 7h6M7 10.5h6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/></svg>${T('My list', 'Mi lista', 'span', 'class="tx"')} <span class="n" data-count>0</span></button>
    <button class="burger" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu" data-es-aria-label="Menú"><i></i><i></i></button>
  </div>
</header>
<main id="main">
`
const foot = (o) => `
</main>
<footer class="foot">
  <div class="wrap foot-g">
    <div>
      <a class="logo big" href="./"><b>Salinas</b><i>Taqueria</i></a>
      <p>3401 W Division St, Suite 101<br>Arlington, TX 76012</p>
      <p><a href="tel:+12147690038">(214) 769-0038</a></p>
    </div>
    <nav aria-label="Footer" data-es-aria-label="Pie de página">
      ${NAV.map(([h, en, es]) => `<a href="${h}" data-es="${es}">${en}</a>`).join('\n      ')}
      <a href="${TOAST}" target="_blank" rel="noopener" data-es="Ordenar en Toast">Order on Toast</a>
    </nav>
    <div class="colophon">
      ${T('This is an unofficial concept, designed and built by <a href="https://felipecantujr.com">Felipe Cantu Jr</a>. The restaurant is real. It did not order, approve or pay for this site. Menu and prices come from its public Toast page, read December 27, 2026, and may have changed. The photos are free stock photos, not its food or its building.', 'Este es un concepto no oficial, diseñado y hecho por <a href="https://felipecantujr.com">Felipe Cantu Jr</a>. El restaurante es real. No pidió, aprobó ni pagó este sitio. El menú y los precios vienen de su página pública de Toast, leída el 27 de diciembre de 2026, y pueden haber cambiado. Las fotos son de archivo, no de su comida ni de su local.', 'p')}
      <p class="cred">${T('Photos from Unsplash by', 'Fotos de Unsplash por')} ${Object.values(PHOTOS).map((p) => `<a href="${p.url}">${p.by}</a>`).join(', ')}.</p>
    </div>
  </div>
</footer>
<dialog class="ticket" id="ticket" aria-labelledby="tk-h">
  <form method="dialog"><button class="x" aria-label="Close" data-es-aria-label="Cerrar">×</button></form>
  <div class="tk-in">
    <h2 id="tk-h" data-es="Mi lista">My list</h2>
    <p class="tk-empty" data-es="Tu lista está vacía. Toca + en el menú para agregar algo.">Your list is empty. Tap + on the menu to add something.</p>
    <ul class="tk-list"></ul>
    <div class="tk-sum"><span data-es="Antes de impuestos">Before tax</span><b class="led" data-total>0.00</b></div>
    <div class="tk-act">
      <button class="btn blue" type="button" data-show>${T('Show it at the counter', 'Muéstrala en el mostrador')}</button>
      ${order('Order on Toast', 'Ordenar en Toast', 'btn')}
    </div>
    <p class="tk-note" data-es="Esta lista vive solo en este teléfono. Los pedidos se hacen en la página de Toast del restaurante.">This list lives only on this device. Orders are placed on the restaurant’s Toast page.</p>
  </div>
</dialog>
<p class="toast" role="status" aria-live="polite"></p>
<button class="btn ch-open" type="button" aria-expanded="false" aria-controls="chat">${T('Ask or book', 'Pregunta o reserva')}</button>
<section class="chat" id="chat" role="dialog" aria-label="Chat" data-lenis-prevent inert>
  <div class="ch-h"><div><h2 data-es="Pregunta o reserva">Ask or book</h2>${T('Demo chat, not the restaurant', 'Chat de demostración, no es el restaurante', 'p')}</div><button class="ch-x" type="button" aria-label="Close chat" data-es-aria-label="Cerrar chat">×</button></div>
  <div class="ch-log" role="log" aria-live="polite" tabindex="0"></div>
  <form class="ch-form"><input type="text" maxlength="240" autocomplete="off" aria-label="Your message" data-es-aria-label="Tu mensaje" placeholder="Type a question" data-es-placeholder="Escribe una pregunta"><button type="submit" aria-label="Send" data-es-aria-label="Enviar">${arrow}</button></form>
</section>
<script src="js/gsap.min.js" defer></script>
<script src="js/ScrollTrigger.min.js" defer></script>
<script src="js/lenis.min.js" defer></script>
<script src="js/site.js" defer></script>
<script src="js/menu-data.js" defer></script>
<script src="js/demo-store.js" defer></script>
<script src="js/chat.js" defer></script>${(o.js || []).map((j) => `\n<script src="js/${j}.js" defer></script>`).join('')}
</body>
</html>
`
const page = (file, o, body) => writeFileSync(OUT + file, head(o) + body + foot(o))
const DESC = 'An unofficial concept site for Salinas Taqueria Tacos y Más in Arlington, TX, designed and built by Felipe Cantu Jr. Not the restaurant’s own site.'

/* ── Home ───────────────────────────────────────────────────────────────── */
const BEATS = [
  { h: 5, kind: 'split flame', photo: 'table', pos: '32% 100%', top: true, en: 'Tacos from<br>5 am.', es: 'Tacos desde<br>las 5 am.', p: 'A taqueria inside a gas station in Arlington, Texas: breakfast, birria, walking tacos and a Hot Cheetos menu.', ps: 'Una taquería dentro de una gasolinera en Arlington, Texas: desayuno, birria, walking tacos y un menú Hot Cheetos.' },
  { h: 5, kind: 'wide', photo: 'dawn', pos: '0 46%', en: 'Breakfast<br>at the pump.', es: 'Desayuno en<br>la gasolinera.', p: 'The doors open at 5. Get a breakfast burrito, chilaquiles or a bowl of menudo.', ps: 'Abrimos a las 5. Pide un burrito de desayuno, chilaquiles o un plato de menudo.',
    rows: [['Breakfast burrito', 'Burrito de desayuno', 'big-burrito'], ['Breakfast taco', 'Taco de desayuno', 'taco-corn'], ['Chilaquiles', 'Chilaquiles', 'chilaquiles'], ['Menudo', 'Menudo', 'menudo']] },
  { h: 12, kind: 'split dark', photo: 'birria', pos: '60% 34%',  en: 'Birria<br>by noon.', es: 'Birria al<br>mediodía.', p: 'Three birria tacos for $12.49. Or take the birria as ramen, as a quesadilla, or rolled into a ball.', ps: 'Tres tacos de birria por $12.49. O pide la birria en ramen, en quesadilla o hecha bola.',
    rows: [['3 birria\ntacos', '3 tacos\nde birria', 'birria-3'], ['Birria\nramen', 'Ramen de\nbirria', 'birria-ramen'], ['Birria\nquesadilla', 'Quesadilla\nde birria', 'birria-quesadilla'], ['Birria Ball', 'Birria Ball', 'birria-ball']] },
  { h: 15.5, kind: 'split sun', photo: 'hot', pos: '50% 70%', en: 'Snacks<br>at 3:30.', es: 'Antojitos<br>a las 3:30.', p: 'A walking taco in its own bag of chips, Hot Cheetos elote in a cup, and an agua fresca.', ps: 'Un walking taco en su bolsa de papitas, elote con Hot Cheetos en vaso y un agua fresca.',
    rows: [['Walking\ntaco', 'Walking\ntaco', 'walking-5'], ['Big walking\ntaco', 'Walking\ntaco grande', 'walking-10'], ['Hot Cheetos\nelote', 'Elote Hot\nCheetos', 'hc-elote'], ['Agua\nfresca', 'Agua\nfresca', 'horchata']] },
  { h: 20.75, kind: 'wide', photo: 'night', pos: '0 52%',  en: 'One more<br>before 9.', es: 'Uno más antes<br>de las 9.', p: 'Ten corn street tacos are $22.99. On weekends come earlier: we close at 3 pm.', ps: 'Diez tacos de maíz por $22.99. Los fines de semana ven más temprano: cerramos a las 3 pm.',
    rows: [['1 street\ntaco', '1 taco', 'corn-1'], ['3 street\ntacos', '3 tacos', 'corn-3'], ['5 street\ntacos', '5 tacos', 'corn-5'], ['10 street\ntacos', '10 tacos', 'corn-10']] },
]
const clock = (h) => { const H = Math.floor(h), m = Math.round((h - H) * 60); return `${((H + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${H < 12 ? 'am' : 'pm'}` }
const cap = (id, extra = '') => { const i = ALL[id]; return `<figcaption><div><h3 data-es="${esc(i.es)}">${esc(i.en)}</h3>${extra}</div><b class="led">${money(i.price)}</b>${add(id)}</figcaption>` }

page('index.html', { title: 'Salinas Taqueria: tacos from 5 am (unofficial concept)', desc: DESC, css: ['home'], js: ['home'], body: 'home', theme: '#120d0b' }, `
<div class="day" id="top">
${BEATS.map((b, i) => `<section class="beat ${b.kind}" ${b.top ? '' : `aria-label="${clock(b.h)}"`}>
  <div class="shot">${full(b.photo, b.kind === 'wide' ? '(max-aspect-ratio: 95/100) 150vh, max(136vw, 150vh)' : b.photo === 'birria' ? '(max-aspect-ratio: 95/100) 100vw, 60vw' : b.top ? '(max-aspect-ratio: 95/100) 110vh, max(70vw, 190vh)' : '(max-aspect-ratio: 95/100) 90vh, max(60vw, 150vh)', { eager: !i, pos: b.pos })}${TAG}</div>
  <div class="beat-in"><div class="beat-c">
    <h${i ? 2 : 1} class="dsp" data-es="${esc(b.es).replace(/</g, '&lt;')}">${b.en}</h${i ? 2 : 1}>
    ${T(b.p, b.ps, 'p', 'class="lead"')}
    ${i ? '' : `<div class="ctas">${order()}<a class="btn line" href="menu" data-es="Ver el menú">See the menu</a></div>`}
  </div>
  ${b.top ? `<p class="open" data-open></p>` : `<div class="board"><p class="hour"><b class="led green">${clock(b.h).split(' ')[0]}</b><span>${clock(b.h).split(' ')[1]}</span></p>
    <ul>${b.rows.map(([en, es, id], j) => `<li>${T(en.replace('\n', ' '), es.replace('\n', ' '))}<b class="led ${j % 2 ? 'amber' : 'red'}">${money(ALL[id].price)}</b></li>`).join('')}</ul></div>`}
  </div>
</section>`).join('\n')}
</div>

<section class="fill" id="fill">
  <div class="wrap fill-g">
    <div class="fill-c">
      <h2 class="dsp" data-rise data-es="Tú escoges las papitas. Nosotros llenamos la bolsa.">You pick the chips. We fill the bag.</h2>
      ${T('That’s a walking taco: meat, cheese and salsa poured right into a bag of chips.', 'Eso es un walking taco: carne, queso y salsa servidos dentro de la bolsa de papitas.', 'p', 'class="lead"')}
      <div class="pump">
        <fieldset><legend data-es="Tamaño">Size</legend>
          <div class="grades"><label><input type="radio" name="size" value="5" checked><span><small data-es="Chico">Regular</small>$5</span></label><label><input type="radio" name="size" value="10"><span><small data-es="Grande">Big</small>$10</span></label></div>
        </fieldset>
        <fieldset><legend data-es="Papitas">Chips</legend>
          <div class="chips"><label><input type="radio" name="chip" value="corn" checked><span data-es="Maíz">Corn</span></label><label><input type="radio" name="chip" value="cheese"><span data-es="Queso">Cheese</span></label><label><input type="radio" name="chip" value="hot"><span data-es="Picantes">Hot</span></label></div>
        </fieldset>
        <div class="pump-t"><span data-es="Tu walking taco">Your walking taco</span><b class="led red" data-sale>5.00</b><button class="btn" type="button" data-bag-add data-es="Agregar a mi lista">Add to my list</button></div>
      </div>
    </div>
    ${photo('chips', 0.92, '(max-width: 900px) 92vw, 46vw')}
  </div>
</section>

<section class="plates">
  <div class="wrap">
    <div class="plates-h"><h2 class="dsp" data-rise data-es="Vale la pena pararse.">Worth pulling in for.</h2>
    <a class="btn" href="menu">${T('Full menu', 'Menú completo')}${arrow}</a></div>
    <div class="plates-g">
      <figure class="p1">${photo('birria', 0.8, '(max-width: 760px) 92vw, 42vw')}${cap('birria-3')}</figure>
      <figure class="p2">${photo('street', 0.8, '(max-width: 760px) 92vw, 34vw')}${cap('corn-3')}</figure>
      <figure class="p3">${photo('burrito', 1.5, '(max-width: 760px) 92vw, 48vw')}${cap('big-burrito')}</figure>
      <figure class="p4">${photo('chilaquiles', 1.18, '(max-width: 760px) 92vw, 38vw')}${cap('chilaquiles')}</figure>
    </div>
  </div>
</section>

<section class="math" id="tacos">
  <div class="wrap math-g">
    <div>
      <h2 class="dsp" data-rise data-es="¿Cuántos tacos?">How many tacos?</h2>
      ${T('Street tacos cost less each when you buy ten.', 'Los tacos salen más baratos si pides diez.', 'p', 'class="lead"')}
      <fieldset class="seg"><legend class="sr" data-es="Tortilla">Tortilla</legend><label><input type="radio" name="tort" value="corn" checked><span data-es="Maíz">Corn</span></label><label><input type="radio" name="tort" value="flour"><span data-es="Harina">Flour</span></label></fieldset>
      <fieldset class="grades four"><legend class="sr" data-es="Cantidad">How many</legend>${[1, 3, 5, 10].map((n) => `<label><input type="radio" name="count" value="${n}"${n === 3 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>
    </div>
    <div class="math-r" aria-live="polite">
      ${photo('tray', 1.5, '(max-width: 900px) 92vw, 50vw')}
      <div class="math-led"><div><span data-es="Total">Total</span><b class="led red" data-m-total>7.99</b></div><div><span data-es="Cada taco">Each taco</span><b class="led amber" data-m-each>2.66</b></div><button class="btn" type="button" data-math-add data-es="Agregar a mi lista">Add to my list</button></div>
    </div>
  </div>
  <script type="application/json" id="street">${JSON.stringify(Object.fromEntries(['corn', 'flour'].map((k) => [k, Object.fromEntries([1, 3, 5, 10].map((n) => { const i = ALL[`${k}-${n}`]; return [n, { id: i.id, en: i.en, es: i.es, price: i.price }] }))])))}</script>
</section>

<section class="hot">
  <div class="wrap hot-g">
    <div class="hot-h"><h2 class="dsp" data-rise data-es="El menú Hot Cheetos.">The Hot Cheetos menu.</h2>
    ${photo('sprinkle', 0.86, '(max-width: 900px) 92vw, 38vw')}</div>
    <ul class="hot-l">
      ${['birria-ball', 'hc-elote', 'hc-ramen', 'hc-hotdog', 'hc-burger', 'hc-nachos', 'hc-quesadilla', 'hc-burrito'].map((id) => { const i = ALL[id]; const n = (s) => s.replace(/^Hot Cheetos /, '').replace(/ Hot Cheetos$/, ''); return `<li><span class="nm" data-es="${esc(n(i.es))}">${esc(n(i.en))}</span>${T(i.den, i.des, 'span', 'class="ds"')}<b class="led">${money(i.price)}</b>${add(id)}</li>` }).join('\n      ')}
    </ul>
  </div>
</section>

<section class="come">
  <div class="wrap come-g">
    <div>
      <h2 class="dsp" data-rise data-es="Busca el Exxon. Estamos adentro.">Look for the Exxon. We’re inside.</h2>
      <p class="open" data-open></p>
      <p class="addr">3401 W Division St, Suite 101<br>Arlington, TX 76012</p>
      <div class="row"><a class="btn blue" href="${MAPS}" target="_blank" rel="noopener">${T('Get directions', 'Cómo llegar')}${arrow}</a><a class="btn line ink" href="visit" data-es="Ver horario">See the hours</a></div>
    </div>
    ${photo('basket', 1.12, '(max-width: 900px) 92vw, 44vw')}
  </div>
</section>`)

/* ── Menu ───────────────────────────────────────────────────────────────── */
page('menu.html', { title: 'Menu: Salinas Taqueria (unofficial concept)', desc: 'The full Salinas Taqueria menu with prices, in English and Spanish. Unofficial concept by Felipe Cantu Jr.', css: ['pages'], js: ['menu'], body: 'inner', page: 'menu' }, `
${phead('tray', `<h1 class="dsp" data-es="Cada platillo, con su precio.">Every dish, every price.</h1>
  <div class="find"><label class="sr" for="q" data-es="Buscar en el menú">Search the menu</label><input id="q" type="search" placeholder="Try birria, or horchata" data-es-placeholder="Prueba birria, u horchata" autocomplete="off"><p class="find-n" role="status"></p></div>`, '50% 60%')}
<nav class="cats" aria-label="Menu sections" data-es-aria-label="Secciones del menú"><div class="cats-in">${MENU.map((c) => `<a href="#${c.id}" data-es="${esc(c.es)}">${esc(c.en)}</a>`).join('')}</div></nav>
<div class="wrap menu-l">
${MENU.map((c) => `<section class="cat${c.photo ? ' has-ph' : ''}" id="${c.id}">
  <div class="cat-h"><h2 class="dsp" data-es="${esc(c.es)}">${esc(c.en)}</h2>${c.photo ? photo(c.photo, PHOTOS[c.photo].tall ? 0.95 : 1.25, '(max-width: 860px) 92vw, 30vw') : ''}</div>
  <ul class="items">
${c.items.map((i) => `    <li data-s="${esc((i.en + ' ' + i.es + ' ' + i.den + ' ' + i.des + ' ' + c.en + ' ' + c.es).toLowerCase())}"><div class="it"><h3 data-es="${esc(i.es)}">${esc(i.en)}</h3>${i.den ? T(i.den, i.des, 'p') : ''}</div><b class="pr">$${money(i.price)}${i.plus ? '+' : ''}</b>${add(i.id)}</li>`).join('\n')}
  </ul>
</section>`).join('\n')}
<p class="none" hidden data-es="Nada con ese nombre. Prueba otra palabra.">Nothing by that name. Try another word.</p>
<aside class="note"><b data-es="Nota del concepto">Concept note</b>${T('Items and prices were copied from the restaurant’s public Toast page on December 27, 2026. Toast also lists a 3% surcharge on card payments. The Toast page has the current menu.', 'Los platillos y precios se copiaron de la página pública de Toast del restaurante el 27 de diciembre de 2026. Toast también menciona un cargo del 3% al pagar con tarjeta. El menú vigente está en la página de Toast.', 'p')}</aside>
</div>`)

/* ── Visit ──────────────────────────────────────────────────────────────── */
const DAYS = [['Monday', 'Lunes'], ['Tuesday', 'Martes'], ['Wednesday', 'Miércoles'], ['Thursday', 'Jueves'], ['Friday', 'Viernes'], ['Saturday', 'Sábado'], ['Sunday', 'Domingo']]
page('visit.html', { title: 'Visit: Salinas Taqueria (unofficial concept)', desc: 'Hours, address and phone for Salinas Taqueria, inside the Exxon at 3401 W Division St, Arlington. Unofficial concept by Felipe Cantu Jr.', css: ['pages'], js: [], body: 'inner', page: 'visit' }, `
${phead('night', `<h1 class="dsp" data-es="Pásale. Estamos dentro del Exxon.">Pull in. We’re inside the Exxon.</h1><p class="open" data-open></p>`, '50% 54%')}
<div class="wrap visit-g">
  <section><h2 class="dsp sm" data-es="Horario">Hours</h2>
    <table class="hours"><tbody>${DAYS.map(([en, es], i) => `<tr data-day="${(i + 1) % 7}"><th scope="row" data-es="${es}">${en}</th><td>${i < 5 ? '5 am – 9 pm' : '5 am – 3 pm'}</td></tr>`).join('')}</tbody></table>
    <aside class="note"><b data-es="Nota del concepto">Concept note</b>${T('These hours are the ones on the restaurant’s Google listing. Its Toast page shows different ones, so call before a late or weekend trip.', 'Este horario es el de Google. La página de Toast muestra otro, así que llama antes de ir tarde o en fin de semana.', 'p')}</aside>
  </section>
  <section><h2 class="dsp sm" data-es="Dónde">Where</h2>
    <p class="addr">3401 W Division St, Suite 101<br>Arlington, TX 76012</p>
    ${T('Park in the gas station’s lot and walk in.', 'Estaciónate en la gasolinera y entra.', 'p')}
    <div class="row"><a class="btn blue" href="${MAPS}" target="_blank" rel="noopener">${T('Get directions', 'Cómo llegar')}${arrow}</a><a class="btn line ink" href="tel:+12147690038">(214) 769-0038</a></div>
    <figure class="road">${photo('aguas', 1.6, '(max-width: 860px) 92vw, 44vw')}<figcaption><h3 data-es="Un agua fresca para el camino">An agua fresca for the road</h3><b class="pr">$5.00</b>${add('horchata')}</figcaption></figure>
  </section>
</div>`)

/* ── Concept ────────────────────────────────────────────────────────────── */
page('concept.html', { title: 'About this concept: Salinas Taqueria by Felipe Cantu Jr', desc: DESC, css: ['pages'], js: [], body: 'inner', page: 'concept' }, `
${phead('dawn', `<h1 class="dsp" data-es="Un sitio que el restaurante no pidió.">A site the restaurant did not ask for.</h1>
  ${T('I’m Felipe Cantu Jr. I design and build websites. I liked that this taqueria sits inside a gas station, so I built what its site could be.', 'Soy Felipe Cantu Jr. Diseño y construyo sitios web. Me gustó que esta taquería esté dentro de una gasolinera, así que hice el sitio que podría tener.', 'p', 'class="lead"')}`, '50% 62%')}
<div class="wrap about-g">
  <section><h2 class="dsp sm" data-es="La idea">The idea</h2>
    ${T('Gas stations put their prices on a lit board you can read from the road. Here the board lists tacos. Scroll down the home page and the clock runs from 5 am to closing, with what is good at each hour.', 'Las gasolineras ponen sus precios en un letrero iluminado que se lee desde la calle. Aquí el letrero anuncia tacos. Al bajar por el inicio, el reloj va de las 5 am al cierre, con lo mejor de cada hora.', 'p')}
    ${T('Tap + on any dish to build a list. You can show it at the counter in English and Spanish at once.', 'Toca + en cualquier platillo para armar tu lista. La puedes mostrar en el mostrador en inglés y español a la vez.', 'p')}</section>
  <section><h2 class="dsp sm" data-es="Qué es real">What is real</h2>
    <ul class="ticks">
      ${T('The restaurant, its address, its phone number and its order page.', 'El restaurante, su dirección, su teléfono y su página para ordenar.', 'li')}
      ${T('Every item and price, from its Toast page on December 27, 2026.', 'Cada platillo y precio, de su página de Toast el 27 de diciembre de 2026.', 'li')}
    </ul></section>
  <section><h2 class="dsp sm" data-es="Qué es de muestra">What is a stand-in</h2>
    <ul class="ticks no">
      ${T('Every photo. They are real photos of other food and other gas stations, free to use, and marked “sample photo” until the restaurant has its own.', 'Todas las fotos. Son fotos reales de otra comida y otras gasolineras, de uso libre, marcadas como “foto de muestra” hasta que el restaurante tenga las suyas.', 'li')}
      ${T('The chat, the bookings and the owner dashboard. They are a working demo with made-up customers: everything stays in your browser and nothing reaches the restaurant.', 'El chat, las reservas y el panel del dueño. Son una demostración con clientes inventados: todo se queda en tu navegador y nada le llega al restaurante.', 'li')}
      ${T('The chip choices for the walking taco.', 'Las opciones de papitas del walking taco.', 'li')}
    </ul></section>
  <section><h2 class="dsp sm" data-es="Por confirmar con el dueño">To confirm with the owner</h2>
    <ol class="nums">
      ${T('The name to use: Google adds “Tacos y Más”, Toast does not.', 'El nombre: Google agrega “Tacos y Más”, Toast no.', 'li')}
      ${T('The hours: Google and Toast list different ones.', 'El horario: Google y Toast muestran distintos.', 'li')}
      ${T('The phone number to print: the two listings differ.', 'El teléfono que se debe usar: los dos listados no coinciden.', 'li')}
      ${T('Their own photos, logo and colors.', 'Sus propias fotos, logotipo y colores.', 'li')}
    </ol></section>
  <aside class="own"><h2 class="dsp sm" data-es="¿Es tu restaurante?">Is this your restaurant?</h2>
    ${T('Write to me, whether you like it or want something changed.', 'Escríbeme, te guste o quieras cambiar algo.', 'p')}
    <div class="row"><a class="btn" href="https://felipecantujr.com/contact">${T('Write to me', 'Escríbeme')}${arrow}</a><a class="btn line" href="https://felipecantujr.com/portfolio" data-es="Ver mis otros sitios">See my other sites</a></div></aside>
</div>`)

/* ── 404 ────────────────────────────────────────────────────────────────── */
page('404.html', { title: 'Page not found: Salinas Taqueria (unofficial concept)', desc: DESC, css: ['pages'], body: 'inner nf' }, `
<section class="phead lost">${full('dawn', '100vw', { eager: true, pos: '50% 60%' })}<div class="wrap"><p class="led-box huge"><b class="led red">404</b></p><h1 class="dsp" data-es="Esta bomba está vacía.">This pump is empty.</h1>
<div class="row"><a class="btn" href="/" data-es="Ir al inicio">Go to the start</a><a class="btn line" href="/menu" data-es="Ver el menú">See the menu</a></div></div></section>`)

/* ── Owner dashboard and side by side demo ──────────────────────────────── */
const bare = (title, cls, body, js) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<title>${title}</title>
<link rel="icon" href="img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="css/site.css">
<link rel="stylesheet" href="css/owner.css">
</head>
<body class="${cls}">
<aside class="concept" aria-label="About this demo"><p><b>Unofficial demo</b> by Felipe Cantu Jr, with made-up customers. Not the restaurant’s own system. <a href="concept" target="_top">Details</a></p></aside>
${body}
${js}
</body>
</html>
`
writeFileSync(OUT + 'owner.html', bare('Owner dashboard demo: Salinas Taqueria (unofficial concept)', 'own-p', `<header class="o-top"><div class="o-row"><h1 data-title>Bookings and customers</h1><div class="o-btns"><button type="button" data-lang>Español</button><button type="button" data-reset>Reset demo</button></div></div>
<div class="o-led">${['up', 'td', 'pp'].map((k, i) => `<div><b class="led ${['red', 'amber', 'green'][i]}" data-n="${k}">0</b><span data-l="${k}"></span></div>`).join('')}</div></header>
<nav class="o-tabs" aria-label="Dashboard">${['book', 'ppl', 'mail'].map((k) => `<button type="button" data-tab="${k}"></button>`).join('')}</nav>
<main id="view"></main><p class="ping" role="status" aria-live="polite"></p>`, '<script src="js/demo-store.js"></script>\n<script src="js/owner.js"></script>'))
writeFileSync(OUT + 'demo.html', bare('Website + Customer System demo by Felipe Cantu Jr', 'side', `<header class="s-h"><h1 class="dsp">Book on the left. Watch the right.</h1><p>Everything stays in this browser. No order, booking or email reaches the restaurant.</p></header>
<div class="s-t"><button type="button" aria-pressed="true" data-p="0">Customer</button><button type="button" aria-pressed="false" data-p="1">Owner</button></div>
<main class="s-g"><section class="pane phone show"><h2>What your customer sees</h2><iframe src="./?chat=open" title="Customer website with chat"></iframe></section><section class="pane"><h2>What the owner sees</h2><iframe src="owner" title="Owner dashboard"></iframe></section></main>`,
`<script>document.querySelector('.s-t').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;document.querySelectorAll('.s-t button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});document.querySelectorAll('.pane').forEach(function(p,i){p.classList.toggle('show',i==b.dataset.p)})})</script>`))
writeFileSync(OUT + 'js/menu-data.js', 'window.SALINAS_MENU=' + JSON.stringify(MENU.flatMap((c) => c.items)) + '\n')

writeFileSync(OUT + 'vercel.json', JSON.stringify({ cleanUrls: true, headers: [{ source: '/(.*)', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }, { source: '/fonts/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }] }, null, 1) + '\n')
writeFileSync(OUT + 'img/credits.json', JSON.stringify(Object.entries(PHOTOS).map(([slot, p]) => ({ slot, author: p.by, source: p.url, license: 'Unsplash License', embedded_from: 'images.unsplash.com/' + p.id })), null, 1) + '\n')
console.log('pages written')
