/* Writes the static pages. Run: node src/build.mjs. No dependencies. */
import { writeFileSync } from 'node:fs'
import { MENU, PHOTOS, TOAST, MAPS } from './data.mjs'
const OUT = new URL('../', import.meta.url).pathname
const esc = (s) => s.replace(/&(?!amp;|#|[a-z]+;)/g, '&amp;').replace(/"/g, '&quot;')
const T = (en, es, tag = 'span', attr = '') => `<${tag}${attr ? ' ' + attr : ''} data-es="${esc(es).replace(/</g, '&lt;')}">${en}</${tag}>`
const money = (n) => n.toFixed(2)
const ALL = Object.fromEntries(MENU.flatMap((c) => c.items).map((i) => [i.id, i]))

const src = (p, w, h, q = 78) => `https://images.unsplash.com/${PHOTOS[p].id}?auto=format&amp;fit=crop&amp;crop=entropy&amp;w=${w}&amp;h=${h}&amp;q=${q}`
function photo(p, ratio, sizes, { eager = false, cls = '' } = {}) {
  const f = PHOTOS[p], ws = [480, 800, 1200, 1800, 2400]
  return `<div class="ph ${cls}" style="--r:${ratio}"><img src="${src(p, 1200, Math.round(1200 / ratio))}" srcset="${ws.map((w) => `${src(p, w, Math.round(w / ratio), w > 1500 ? 70 : 78)} ${w}w`).join(', ')}" sizes="${sizes}" width="1200" height="${Math.round(1200 / ratio)}" alt="${esc(f.en)}" data-es-alt="${esc(f.es)}" ${eager ? '' : 'loading="lazy" '}decoding="async" referrerpolicy="strict-origin-when-cross-origin">${T('Sample photo', 'Foto de muestra', 'span', 'class="tag"')}</div>`
}
const arrow = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10.5 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const order = (en = 'Order on Toast', es = 'Ordenar en Toast', cls = 'btn') => `<a class="${cls}" href="${TOAST}" target="_blank" rel="noopener">${T(en, es)}${arrow}<span class="sr" data-es=" (abre en otra pestaña)"> (opens in a new tab)</span></a>`
const add = (id, cls = 'add') => { const i = ALL[id]; return `<button class="${cls}" type="button" data-add="${id}" data-en="${esc(i.en)}" data-esname="${esc(i.es)}" data-price="${i.price}" aria-label="${esc('Add ' + i.en + ' to your list')}" data-es-aria-label="${esc('Agregar ' + i.es + ' a tu lista')}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>` }
const tacoIcon = '<svg class="t-ico" viewBox="0 0 64 40" aria-hidden="true"><path d="M8 26c2-14 12-22 24-22s22 8 24 22" fill="#7d2c14"/><path d="M12 14l6 3M22 6l4 5M34 4l1 6M45 9l-4 5M53 18l-6 2" stroke="#3f9b3a" stroke-width="4" stroke-linecap="round"/><path d="M17 11l3 3M29 5l1 5M40 6l-2 5M50 14l-4 3" stroke="#fff7ea" stroke-width="3.4" stroke-linecap="round"/><path d="M2 36C3 20 15 9 32 9s29 11 30 27c0 2-1 3-3 3H5c-2 0-3-1-3-3z" fill="#f0b64c"/><path d="M14 30c3-8 10-13 18-13" fill="none" stroke="#d9952b" stroke-width="2.5" stroke-linecap="round"/></svg>'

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
<link rel="stylesheet" href="css/site.css">${(o.css || []).map((c) => `\n<link rel="stylesheet" href="css/${c}.css">`).join('')}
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
  <div class="stripes" aria-hidden="true"></div>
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
      ${T('This is an unofficial concept, designed and built by <a href="https://felipecantujr.com">Felipe Cantu Jr</a>. The restaurant is real. It did not order, approve or pay for this site. Menu and prices come from its public Toast page, read December 27, 2026, and may have changed. The food photos are free stock photos, not its food.', 'Este es un concepto no oficial, diseñado y hecho por <a href="https://felipecantujr.com">Felipe Cantu Jr</a>. El restaurante es real. No pidió, aprobó ni pagó este sitio. El menú y los precios vienen de su página pública de Toast, leída el 27 de diciembre de 2026, y pueden haber cambiado. Las fotos de comida son de archivo, no de su comida.', 'p')}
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
<script src="js/gsap.min.js" defer></script>
<script src="js/ScrollTrigger.min.js" defer></script>
<script src="js/lenis.min.js" defer></script>
<script src="js/site.js" defer></script>${(o.js || []).map((j) => `\n<script src="js/${j}.js" defer></script>`).join('')}
</body>
</html>
`
const page = (file, o, body) => writeFileSync(OUT + file, head(o) + body + foot(o))
const DESC = 'An unofficial concept site for Salinas Taqueria Tacos y Más in Arlington, TX, designed and built by Felipe Cantu Jr. Not the restaurant’s own site.'

/* ── Home ───────────────────────────────────────────────────────────────── */
const BEATS = [
  { h: 5, en: 'Tacos from<br>5 am.', es: 'Tacos desde<br>las 5 am.', p: 'A taqueria inside a gas station in Arlington, Texas: breakfast, birria, walking tacos and a Hot Cheetos menu.', ps: 'Una taquería dentro de una gasolinera en Arlington, Texas: desayuno, birria, walking tacos y un menú Hot Cheetos.',
    rows: [['Breakfast\nburrito', 'Burrito de\ndesayuno', 'big-burrito'], ['Breakfast\ntaco', 'Taco de\ndesayuno', 'taco-corn'], ['Chilaquiles', 'Chilaquiles', 'chilaquiles'], ['Menudo', 'Menudo', 'menudo']] },
  { h: 12, en: 'Birria<br>by noon.', es: 'Birria al<br>mediodía.', p: 'Three birria tacos for $12.49. Or take the birria as ramen, as a quesadilla, or rolled into a ball.', ps: 'Tres tacos de birria por $12.49. O pide la birria en ramen, en quesadilla o hecha bola.',
    rows: [['3 birria\ntacos', '3 tacos\nde birria', 'birria-3'], ['Birria\nramen', 'Ramen de\nbirria', 'birria-ramen'], ['Birria\nquesadilla', 'Quesadilla\nde birria', 'birria-quesadilla'], ['Birria Ball', 'Birria Ball', 'birria-ball']] },
  { h: 15.5, en: 'Walking tacos<br>at 3:30.', es: 'Walking tacos<br>a las 3:30.', p: 'Pick your chips and we fill the bag. Five dollars or ten, no plate needed.', ps: 'Escoge tus papitas y te llenamos la bolsa. Cinco dólares o diez, sin plato.',
    rows: [['Walking\ntaco', 'Walking\ntaco', 'walking-5'], ['Big walking\ntaco', 'Walking\ntaco grande', 'walking-10'], ['Hot Cheetos\nelote', 'Elote Hot\nCheetos', 'hc-elote'], ['Agua\nfresca', 'Agua\nfresca', 'horchata']] },
  { h: 20.75, en: 'One more<br>before 9.', es: 'Uno más antes<br>de las 9.', p: 'Ten corn street tacos are $22.99. On weekends come earlier: we close at 3 pm.', ps: 'Diez tacos de maíz por $22.99. Los fines de semana ven más temprano: cerramos a las 3 pm.',
    rows: [['1 street\ntaco', '1 taco', 'corn-1'], ['3 street\ntacos', '3 tacos', 'corn-3'], ['5 street\ntacos', '5 tacos', 'corn-5'], ['10 street\ntacos', '10 tacos', 'corn-10']] },
]
const beatData = BEATS.map((b) => ({ h: b.h, rows: b.rows.map(([en, es, id]) => ({ en, es, price: money(ALL[id].price) })) }))
const clock = (h) => { const H = Math.floor(h), m = Math.round((h - H) * 60); return `${((H + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${H < 12 ? 'am' : 'pm'}` }
const cap = (id, extra = '') => { const i = ALL[id]; return `<figcaption><div><h3 data-es="${esc(i.es)}">${esc(i.en)}</h3>${extra}</div><b class="led">${money(i.price)}</b>${add(id)}</figcaption>` }

page('index.html', { title: 'Salinas Taqueria: tacos from 5 am (unofficial concept)', desc: DESC, css: ['home'], js: ['home', 'bag'], body: 'home', theme: '#0a1033' }, `
<section class="act" id="top" aria-label="Salinas Taqueria, from 5 am to 9 pm" data-es-aria-label="Salinas Taqueria, de 5 am a 9 pm">
  <div class="stage">
    <picture class="poster" aria-hidden="true"><source media="(max-aspect-ratio: 95/100)" srcset="img/sign-m.webp"><img src="img/sign.webp" alt="" width="2400" height="1500"></picture>
    <canvas id="scene" role="img" aria-label="A roadside price sign at a gas station that lists tacos instead of fuel, with a big taco turning on top" data-es-aria-label="Un letrero de gasolinera que anuncia precios de tacos en vez de gasolina, con un taco grande girando encima"></canvas>
    <div class="scrim" aria-hidden="true"></div>
    <div class="beats">
${BEATS.map((b, i) => `      <div class="beat${i ? '' : ' on'}" data-beat="${i}">
        <p class="hour"><span class="led green">${clock(b.h).split(' ')[0]}</span> ${clock(b.h).split(' ')[1]}</p>
        <h${i ? 2 : 1} class="dsp" data-es="${esc(b.es).replace(/</g, '&lt;')}">${b.en}</h${i ? 2 : 1}>
        ${T(b.p, b.ps, 'p', 'class="lead"')}
        <ul class="beat-list">${b.rows.map(([en, es, id]) => `<li>${T(en.replace('\n', ' '), es.replace('\n', ' '))}<b class="led">${money(ALL[id].price)}</b></li>`).join('')}</ul>
      </div>`).join('\n')}
    </div>
    <div class="ctas">${order()}<a class="btn line" href="menu" data-es="Ver el menú">See the menu</a></div>
    <p class="cue" aria-hidden="true">${T('Scroll through the day', 'Baja para ver pasar el día')}</p>
    <ol class="dial" aria-hidden="true">${BEATS.map((b, i) => `<li data-dial="${i}"><span>${clock(b.h)}</span></li>`).join('')}</ol>
  </div>
</section>
<script type="application/json" id="beats">${JSON.stringify(beatData)}</script>

<section class="fill" id="fill">
  <div class="stripes" aria-hidden="true"></div>
  <div class="wrap fill-g">
    <div class="fill-c">
      <h2 class="dsp" data-rise data-es="Tú escoges las papitas. Nosotros llenamos la bolsa.">You pick the chips. We fill the bag.</h2>
      ${T('That’s a walking taco: a taco built right inside a bag of chips. Try one here.', 'Eso es un walking taco: un taco armado dentro de la bolsa de papitas. Prueba uno aquí.', 'p', 'class="lead"')}
      <div class="pump" data-pump>
        <div class="pump-head"><span data-es="Este taco">This taco</span><span class="led-box"><i>$</i><b class="led red" data-sale>0.00</b></span></div>
        <div class="pump-head"><span data-es="Bolsa llena">Bag filled</span><span class="led-box"><b class="led amber" data-gal>0</b><i>%</i></span></div>
        <fieldset><legend data-es="Tamaño">Size</legend>
          <div class="grades"><label><input type="radio" name="size" value="5" checked><span><small data-es="Chico">Regular</small>5</span></label><label><input type="radio" name="size" value="10"><span><small data-es="Grande">Big</small>10</span></label></div>
        </fieldset>
        <fieldset><legend data-es="Papitas">Chips</legend>
          <div class="chips"><label><input type="radio" name="chip" value="corn" checked><span data-es="Maíz">Corn</span></label><label><input type="radio" name="chip" value="cheese"><span data-es="Queso">Cheese</span></label><label><input type="radio" name="chip" value="hot"><span data-es="Picantes">Hot</span></label></div>
        </fieldset>
        <button class="pour" type="button" data-pour><span data-pour-t data-es="Mantén presionado para llenar">Hold to fill</span></button>
        <div class="done" hidden>
          <p data-es="Listo. Eso es un walking taco.">Done. That’s a walking taco.</p>
          <div class="done-a"><button class="btn blue" type="button" data-bag-add data-es="Agregar a mi lista">Add to my list</button><button class="btn line ink" type="button" data-again data-es="Otro">Another one</button></div>
        </div>
      </div>
    </div>
    <div class="bag-w"><canvas id="bag" role="img" aria-label="A bag of chips being filled with taco meat, cheese, salsa and crema" data-es-aria-label="Una bolsa de papitas que se llena con carne, queso, salsa y crema"></canvas></div>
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
      <div class="tacos" data-tacos>${tacoIcon.repeat(10)}</div>
      <div class="math-led"><div><span data-es="Total">Total</span><b class="led red" data-m-total>7.99</b></div><div><span data-es="Cada taco">Each taco</span><b class="led amber" data-m-each>2.66</b></div><button class="btn" type="button" data-math-add data-es="Agregar a mi lista">Add to my list</button></div>
    </div>
  </div>
  <script type="application/json" id="street">${JSON.stringify(Object.fromEntries(['corn', 'flour'].map((k) => [k, Object.fromEntries([1, 3, 5, 10].map((n) => { const i = ALL[`${k}-${n}`]; return [n, { id: i.id, en: i.en, es: i.es, price: i.price }] }))])))}</script>
</section>

<section class="hot">
  <div class="wrap">
    <h2 class="dsp" data-rise data-es="El menú Hot Cheetos.">The Hot Cheetos menu.</h2>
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
      <div class="row"><a class="btn blue" href="${MAPS}" target="_blank" rel="noopener">${T('Get directions', 'Cómo llegar')}${arrow}</a><a class="btn line ink" href="visit" data-es="Horario y mapa">Hours and map</a></div>
    </div>
    <div class="shirt">
      <svg viewBox="0 0 320 300" role="img" aria-label="A white Salinas Taqueria shirt, drawn" data-es-aria-label="Dibujo de una playera blanca de Salinas Taqueria"><path d="M104 18 52 42 10 108l52 32 18-22v164h160V118l18 22 52-32-42-66-52-24c-8 24-28 36-56 36s-48-12-56-36z" fill="#fffdf6" stroke="#14110d" stroke-width="7" stroke-linejoin="round"/><path d="M104 18c8 24 28 36 56 36s48-12 56-36" fill="none" stroke="#C8281B" stroke-width="7"/><text x="160" y="150" text-anchor="middle" font-family="Bowlby" font-size="29" fill="#1B3A8C">Salinas</text><text x="162" y="180" text-anchor="middle" font-family="Yellowtail" font-size="33" fill="#C8281B" transform="rotate(-4 160 184)">Taqueria</text></svg>
      <div><h3 data-es="Ponte la playera">Wear the shirt</h3><p class="shirt-p"><b class="led">20.00</b>${add('shirt')}</p></div>
    </div>
  </div>
</section>`)

/* ── Menu ───────────────────────────────────────────────────────────────── */
page('menu.html', { title: 'Menu: Salinas Taqueria (unofficial concept)', desc: 'The full Salinas Taqueria menu with prices, in English and Spanish. Unofficial concept by Felipe Cantu Jr.', css: ['pages'], js: ['menu'], body: 'inner', page: 'menu' }, `
<section class="phead">
  <div class="wrap"><h1 class="dsp" data-es="Cada platillo, con su precio.">Every dish, every price.</h1>
  <div class="find"><label class="sr" for="q" data-es="Buscar en el menú">Search the menu</label><input id="q" type="search" placeholder="Try birria, or horchata" data-es-placeholder="Prueba birria, u horchata" autocomplete="off"><p class="find-n" role="status"></p></div></div>
  <div class="stripes" aria-hidden="true"></div>
</section>
<nav class="cats" aria-label="Menu sections" data-es-aria-label="Secciones del menú"><div class="cats-in">${MENU.map((c) => `<a href="#${c.id}" data-es="${esc(c.es)}">${esc(c.en)}</a>`).join('')}</div></nav>
<div class="wrap menu-l">
${MENU.map((c) => `<section class="cat${c.photo ? ' has-ph' : ''}" id="${c.id}">
  <div class="cat-h"><h2 class="dsp" data-es="${esc(c.es)}">${esc(c.en)}</h2>${c.photo ? photo(c.photo, 1.25, '(max-width: 860px) 92vw, 30vw') : ''}</div>
  <ul class="items">
${c.items.map((i) => `    <li data-s="${esc((i.en + ' ' + i.es + ' ' + i.den + ' ' + i.des + ' ' + c.en + ' ' + c.es).toLowerCase())}"><div class="it"><h3 data-es="${esc(i.es)}">${esc(i.en)}</h3>${i.den ? T(i.den, i.des, 'p') : ''}</div><b class="pr">$${money(i.price)}${i.plus ? '+' : ''}</b>${add(i.id)}</li>`).join('\n')}
  </ul>
</section>`).join('\n')}
<p class="none" hidden data-es="Nada con ese nombre. Prueba otra palabra.">Nothing by that name. Try another word.</p>
<aside class="note"><b data-es="Nota del concepto">Concept note</b>${T('Items and prices were copied from the restaurant’s public Toast page on December 27, 2026. Toast also lists a 3% surcharge on card payments. The Toast page has the current menu.', 'Los platillos y precios se copiaron de la página pública de Toast del restaurante el 27 de diciembre de 2026. Toast también menciona un cargo del 3% al pagar con tarjeta. El menú vigente está en la página de Toast.', 'p')}</aside>
</div>`)

/* ── Visit ──────────────────────────────────────────────────────────────── */
const DAYS = [['Monday', 'Lunes'], ['Tuesday', 'Martes'], ['Wednesday', 'Miércoles'], ['Thursday', 'Jueves'], ['Friday', 'Viernes'], ['Saturday', 'Sábado'], ['Sunday', 'Domingo']]
page('visit.html', { title: 'Visit: Salinas Taqueria (unofficial concept)', desc: 'Hours, map and phone for Salinas Taqueria, inside the Exxon at 3401 W Division St, Arlington. Unofficial concept by Felipe Cantu Jr.', css: ['pages'], js: [], body: 'inner', page: 'visit' }, `
<section class="phead">
  <div class="wrap"><h1 class="dsp" data-es="Pásale. Estamos dentro del Exxon.">Pull in. We’re inside the Exxon.</h1><p class="open" data-open></p></div>
  <div class="stripes" aria-hidden="true"></div>
</section>
<div class="wrap visit-g">
  <section><h2 class="dsp sm" data-es="Horario">Hours</h2>
    <table class="hours"><tbody>${DAYS.map(([en, es], i) => `<tr data-day="${(i + 1) % 7}"><th scope="row" data-es="${es}">${en}</th><td>${i < 5 ? '5 am – 9 pm' : '5 am – 3 pm'}</td></tr>`).join('')}</tbody></table>
    <aside class="note"><b data-es="Nota del concepto">Concept note</b>${T('These hours are the ones on the restaurant’s Google listing. Its Toast page shows different ones, so call before a late or weekend trip.', 'Este horario es el de Google. La página de Toast muestra otro, así que llama antes de ir tarde o en fin de semana.', 'p')}</aside>
  </section>
  <section><h2 class="dsp sm" data-es="Dónde">Where</h2>
    <p class="addr">3401 W Division St, Suite 101<br>Arlington, TX 76012</p>
    ${T('Park in the gas station’s lot and walk in.', 'Estaciónate en la gasolinera y entra.', 'p')}
    <div class="row"><a class="btn blue" href="${MAPS}" target="_blank" rel="noopener">${T('Get directions', 'Cómo llegar')}${arrow}</a><a class="btn line ink" href="tel:+12147690038">(214) 769-0038</a></div>
    <div class="map"><iframe title="Map of 3401 W Division St, Arlington" data-es-title="Mapa de 3401 W Division St, Arlington" src="https://www.openstreetmap.org/export/embed.html?bbox=-97.1737%2C32.7291%2C-97.1577%2C32.7384&amp;layer=mapnik&amp;marker=32.73376%2C-97.16576" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
  </section>
</div>`)

/* ── Concept ────────────────────────────────────────────────────────────── */
page('concept.html', { title: 'About this concept: Salinas Taqueria by Felipe Cantu Jr', desc: DESC, css: ['pages'], js: [], body: 'inner', page: 'concept' }, `
<section class="phead">
  <div class="wrap"><h1 class="dsp" data-es="Un sitio que el restaurante no pidió.">A site the restaurant did not ask for.</h1>
  ${T('I’m Felipe Cantu Jr. I design and build websites. I liked that this taqueria sits inside a gas station, so I built what its site could be.', 'Soy Felipe Cantu Jr. Diseño y construyo sitios web. Me gustó que esta taquería esté dentro de una gasolinera, así que hice el sitio que podría tener.', 'p', 'class="lead"')}</div>
  <div class="stripes" aria-hidden="true"></div>
</section>
<div class="wrap about-g">
  <section><h2 class="dsp sm" data-es="La idea">The idea</h2>
    ${T('Gas stations put their prices on a sign you can read from the road. Here the sign lists tacos. Scroll, and the clock runs from 5 am to closing while the sign changes to what is good at that hour.', 'Las gasolineras ponen sus precios en un letrero que se lee desde la calle. Aquí el letrero anuncia tacos. Al bajar, el reloj corre de las 5 am al cierre y el letrero cambia según la hora.', 'p')}
    ${T('Below it, the walking taco fills up like a tank. The list you build can be shown at the counter in English and Spanish at once.', 'Más abajo, el walking taco se llena como un tanque. La lista que armas se puede mostrar en el mostrador en inglés y español a la vez.', 'p')}</section>
  <section><h2 class="dsp sm" data-es="Qué es real">What is real</h2>
    <ul class="ticks">
      ${T('The restaurant, its address, its phone number and its order page.', 'El restaurante, su dirección, su teléfono y su página para ordenar.', 'li')}
      ${T('Every item and price, from its Toast page on December 27, 2026.', 'Cada platillo y precio, de su página de Toast el 27 de diciembre de 2026.', 'li')}
    </ul></section>
  <section><h2 class="dsp sm" data-es="Qué es de muestra">What is a stand-in</h2>
    <ul class="ticks no">
      ${T('The food photos. They are free stock photos, marked “sample photo”, until the restaurant has its own.', 'Las fotos de comida. Son de archivo, marcadas como “foto de muestra”, hasta que el restaurante tenga las suyas.', 'li')}
      ${T('The gas station, the sign, the bag and the shirt. I drew them. The real ones look different.', 'La gasolinera, el letrero, la bolsa y la playera. Las dibujé yo. Las reales son distintas.', 'li')}
      ${T('The chip choices and toppings in the walking taco.', 'Las opciones de papitas e ingredientes del walking taco.', 'li')}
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
<section class="phead lost"><div class="wrap"><p class="led-box huge"><b class="led red">404</b></p><h1 class="dsp" data-es="Esta bomba está vacía.">This pump is empty.</h1>
<div class="row"><a class="btn" href="/" data-es="Ir al inicio">Go to the start</a><a class="btn line" href="/menu" data-es="Ver el menú">See the menu</a></div></div><div class="stripes" aria-hidden="true"></div></section>`)

writeFileSync(OUT + 'vercel.json', JSON.stringify({ cleanUrls: true, headers: [{ source: '/(.*)', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }, { source: '/fonts/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }] }, null, 1) + '\n')
writeFileSync(OUT + 'img/credits.json', JSON.stringify(Object.entries(PHOTOS).map(([slot, p]) => ({ slot, author: p.by, source: p.url, license: 'Unsplash License', embedded_from: 'images.unsplash.com/' + p.id })), null, 1) + '\n')
console.log('pages written')
