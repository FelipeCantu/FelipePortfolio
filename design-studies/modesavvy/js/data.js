/* ModeSavvy shared data: every page reads dresses from here. A made-up boutique, nothing is for sale. */
window.MS_DATA = (function(){
'use strict';
const occasions = [
  {id:'day', name:'Day'},
  {id:'evening', name:'Evening'},
  {id:'wedding', name:'Wedding guest'},
  {id:'holiday', name:'Holiday'}
];
const colours = [
  {id:'red', name:'Red', hex:'#b3262e'},
  {id:'rust', name:'Rust', hex:'#a5421f'},
  {id:'cream', name:'Cream', hex:'#e6d6b8'},
  {id:'white', name:'White', hex:'#f7f5f2'},
  {id:'stone', name:'Stone gingham', hex:'#a89c8c'}
];
const sizes = ['XS','S','M','L','XL'];
const sorts = [
  {id:'featured', name:'Featured'},
  {id:'newest', name:'Newest first'},
  {id:'price-asc', name:'Price, low to high'},
  {id:'price-desc', name:'Price, high to low'}
];

/* gallery entries: src, alt, and an optional crop (object-position + zoom) to show a detail of the same photo */
const products = [
  {id:'harvest', name:'Harvest Wrap', fabric:'Viscose crepe', length:'Midi', price:148, occasions:['day','wedding'], colour:'red', colourName:'Poppy on red',
    tag:'New', added:'2026-11-20', img:'dress-harvest', soldOut:['XL'],
    alt:'A woman in a red floral wrap dress with flutter sleeves looks back over her shoulder in a wheat field at dusk.',
    blurb:'A true wrap with flutter sleeves and a skirt that moves when you do. The tie sits at your natural waist, so it adjusts through the day.',
    details:['100% viscose crepe, lightly textured','Self-tie wrap with an inside button, so it stays put','Midi length, 116 cm from shoulder in size S','Machine wash cold, hang to dry'],
    fit:'True to size. Between sizes? Take the smaller one; the wrap gives you room.',
    gallery:[{src:'dress-harvest'},{src:'dress-harvest',pos:'52% 42%',zoom:1.9,alt:'Close up of the flutter sleeve and floral print.'},{src:'dress-harvest',pos:'50% 92%',zoom:1.7,alt:'Close up of the skirt against the wheat.'}],
    pairs:['longroad','gingham','ember']},
  {id:'ember', name:'Ember Satin', fabric:'Silk satin', length:'Midi', price:212, occasions:['evening','wedding'], colour:'red', colourName:'Ember red',
    added:'2026-09-02', img:'dress-ember', soldOut:['L'],
    alt:'A woman in a fitted red satin dress stands in a garden path lit by low orange sun.',
    blurb:'Bias-cut silk satin with a soft cowl at the neck. It catches the last of the light and looks just as good by candlelight.',
    details:['100% mulberry silk satin, 19 momme','Cut on the bias, with a cowl neck','Midi length, 118 cm from shoulder in size S','Dry clean, or hand wash cool with care'],
    fit:'Close fitting through the hip. If you are between sizes, size up.',
    gallery:[{src:'dress-ember'},{src:'dress-ember',pos:'50% 72%',zoom:1.8,alt:'Close up of the satin catching the evening light.'},{src:'dress-dusk',alt:'The same evening garden at dusk, styled with the Dusk Off-Shoulder.'}],
    pairs:['dusk','lace','harvest']},
  {id:'meadow', name:'Meadow Prairie', fabric:'Linen blend', length:'Maxi', price:186, occasions:['day','holiday'], colour:'cream', colourName:'Cream',
    added:'2026-07-14', img:'dress-meadow', soldOut:[],
    alt:'A woman in a long cream prairie dress with embroidered bodice reaches into tall golden pampas grass.',
    blurb:'A long prairie dress with a hand embroidered bodice and a tiered skirt. Made for slow afternoons and long walks home.',
    details:['55% linen, 45% cotton','Hand embroidered bodice, covered buttons at the back','Maxi length, 140 cm from shoulder in size S','Machine wash cold, iron while damp'],
    fit:'Relaxed fit. Take your usual size.',
    gallery:[{src:'dress-meadow'},{src:'dress-meadow',pos:'50% 48%',zoom:2.1,alt:'Close up of the embroidered bodice.'},{src:'dress-meadow',pos:'55% 90%',zoom:1.6,alt:'Close up of the tiered hem in the grass.'}],
    pairs:['linen','gingham','longroad']},
  {id:'dusk', name:'Dusk Off-Shoulder', fabric:'Silk crepe', length:'Maxi', price:228, occasions:['evening','wedding'], colour:'rust', colourName:'Rust',
    tag:'Bestseller', added:'2026-06-30', img:'dress-dusk', soldOut:['XS'],
    alt:'A woman in a red off-shoulder dress turns toward the camera among trees glowing in evening light.',
    blurb:'Off the shoulder, with a gathered tie at one arm. Silk crepe that drapes rather than clings, in a warm rust that suits most skin tones.',
    details:['100% silk crepe de chine','Off-shoulder neckline with a gathered tie','Maxi length, 138 cm from shoulder in size S','Dry clean only'],
    fit:'True to size. The neckline has an inner elastic, so it stays in place.',
    gallery:[{src:'dress-dusk'},{src:'inset',alt:'Portrait of a woman in the rust off-shoulder dress among white blossoms.'},{src:'dress-dusk',pos:'60% 60%',zoom:2,alt:'Close up of the gathered tie at the arm.'}],
    pairs:['ember','lace','meadow']},
  {id:'linen', name:'Long Table Linen', fabric:'Washed linen', length:'Midi', price:164, occasions:['day','holiday'], colour:'white', colourName:'Chalk white',
    added:'2026-05-18', img:'dress-linen', soldOut:[],
    alt:'A woman in a white linen dress with a beaded waist smiles down in a sunlit park.',
    blurb:'Washed linen with sheer sleeves and a beaded waistband. Cool on hot days, and it gets softer every time you wear it.',
    details:['100% European washed linen, sheer cotton voile sleeves','Hand beaded waistband','Midi length, 120 cm from shoulder in size S','Machine wash cold, line dry'],
    fit:'Relaxed through the body, fitted at the waist. Take your usual size.',
    gallery:[{src:'dress-linen'},{src:'dress-linen',pos:'52% 82%',zoom:2.2,alt:'Close up of the beaded waistband.'},{src:'dress-linen',pos:'40% 60%',zoom:1.7,alt:'Close up of the sheer sleeve.'}],
    pairs:['meadow','gingham','harvest']},
  {id:'longroad', name:'Long Road Maxi', fabric:'Viscose', length:'Maxi', price:172, occasions:['day','holiday'], colour:'red', colourName:'Poppy print',
    added:'2026-08-09', img:'dress-longroad', soldOut:['XS','XL'],
    alt:'A woman in a long red print dress walks through wheat toward a pale setting sun.',
    blurb:'A long, light maxi in our poppy print, with a skirt that trails in the wind. The one to pack when you do not know what the day holds.',
    details:['100% viscose, light and fluid','Short sleeves with a keyhole back','Maxi length, 142 cm from shoulder in size S','Machine wash cold, hang to dry'],
    fit:'Relaxed fit with a tie back. Take your usual size.',
    gallery:[{src:'dress-longroad'},{src:'welcome',alt:'Seen from behind, the poppy print maxi trails in the wind as she walks into the wheat.'},{src:'welcome',pos:'50% 75%',zoom:1.8,alt:'Close up of the poppy print skirt.'}],
    pairs:['harvest','meadow','dusk']},
  {id:'lace', name:'Solstice Lace Gown', fabric:'Embroidered tulle', length:'Maxi', price:264, occasions:['evening','wedding'], colour:'white', colourName:'Ivory',
    tag:'New', added:'2026-12-01', img:'wardrobe', soldOut:['XL'],
    alt:'A woman in a sheer white lace gown lifts her skirt and laughs in a field, backlit by the setting sun.',
    blurb:'Floral lace on soft tulle, with a plunging neckline and a full skirt that lifts in the breeze. For garden parties and late summer evenings.',
    details:['Embroidered polyester tulle, fully lined in nude','Plunging neckline with a low back','Maxi length, 146 cm from shoulder in size S','Dry clean only'],
    fit:'Fitted bodice, full skirt. If you are between sizes, size up.',
    gallery:[{src:'wardrobe'},{src:'wardrobe',pos:'45% 55%',zoom:1.9,alt:'Close up of the floral lace on the bodice.'},{src:'wardrobe',pos:'55% 92%',zoom:1.6,alt:'Close up of the lace skirt lifting in the breeze.'}],
    pairs:['ember','dusk','linen']},
  {id:'gingham', name:'Picnic Gingham Midi', fabric:'Cotton seersucker', length:'Midi', price:138, occasions:['day','holiday'], colour:'stone', colourName:'Stone gingham',
    added:'2026-10-11', img:'dress-gingham', soldOut:[],
    alt:'A woman in a stone gingham midi dress rides a pale blue bicycle with a wicker basket through long grass.',
    blurb:'Puff sleeves, a square neck and a full skirt you can ride a bike in. Seersucker cotton that never needs an iron.',
    details:['100% cotton seersucker','Square neck, puff sleeves, side pockets','Midi length, 114 cm from shoulder in size S','Machine wash warm, no ironing needed'],
    fit:'True to size, with a smocked back for extra give.',
    gallery:[{src:'dress-gingham'},{src:'hero-1000',alt:'Wide view: riding through the meadow at sunset in the gingham midi.'},{src:'dress-gingham',pos:'35% 40%',zoom:1.9,alt:'Close up of the puff sleeve and gingham check.'}],
    pairs:['linen','harvest','meadow']}
];

const byId = id => products.find(p => p.id === id);
const fmt = n => '$' + n.toFixed(0);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);

/* one product card, shared by the home rail, the shop grid and "pairs well with".
   The same markup is written into index.html and shop.html so they work without JS. */
function cardHTML(p, i){
  const inStock = sizes.filter(s => !p.soldOut.includes(s));
  const url = '/dress?id=' + p.id;
  return `<li class="card" data-id="${p.id}" data-occ="${p.occasions.join(' ')}" data-colour="${p.colour}" data-sizes="${inStock.join(' ')}" data-price="${p.price}" data-added="${p.added}" data-i="${i}">
  <article aria-labelledby="c-${p.id}">
    <div class="card-media">
      <a href="${url}" tabindex="-1" aria-hidden="true"><img src="img/${p.img}.webp" width="800" height="1060" alt="${esc(p.alt)}" loading="lazy" decoding="async"></a>
      ${p.tag ? `<span class="tag">${p.tag}</span>` : ''}
      <div class="card-add" role="group" aria-label="Quick add ${esc(p.name)}">
        <p aria-hidden="true">Quick add, pick a size</p>
        <div class="qa">${sizes.map(s => `<button type="button" data-add="${p.id}" data-size="${s}"${p.soldOut.includes(s) ? ' disabled aria-label="'+s+', sold out"' : ' aria-label="Add '+esc(p.name)+' in size '+s+' to bag"'}>${s}</button>`).join('')}</div>
      </div>
    </div>
    <div class="card-info"><div><h3 id="c-${p.id}"><a href="${url}">${esc(p.name)}</a></h3><p>${p.fabric}, ${p.length.toLowerCase()}</p></div><span class="price">${fmt(p.price)}</span></div>
  </article>
</li>`;
}
return {occasions, colours, sizes, sorts, products, byId, fmt, esc, cardHTML, shipping:{free:150, flat:8}};
})();
