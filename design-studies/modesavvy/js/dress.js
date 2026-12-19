/* ModeSavvy dress page: dress.html?id=… (or /dress?id=…). Gallery, size picker, add to bag, pairs well with. */
(function(){
'use strict';
const MS=window.MS, {$,$$,D,reduce}=MS, esc=D.esc;
const root=$('#dress');
const q=new URLSearchParams(location.search);
const p=D.byId((q.get('id')||'').toLowerCase());
const crumb=$('.crumbs [aria-current]');

if(!p){
  document.title='Dress not found · ModeSavvy (design study)';
  crumb.textContent='Not found';
  const picks=['dusk','harvest','lace'].map(id=>D.byId(id));
  root.innerHTML=`<div class="wrap">
    <div class="notfound">
      <h1 class="display">We could not find that dress</h1>
      <p>The link may be old, or the dress has sold out for the season. These are the ones people are choosing this week.</p>
      <a class="pill" href="/shop"><span class="lbl"><span>See all dresses</span><span aria-hidden="true">See all dresses</span></span></a>
    </div>
    <section class="pairs" aria-labelledby="pairs-h"><h2 class="h2" id="pairs-h">Popular right now</h2>
      <ul class="grid">${picks.map((x,i)=>D.cardHTML(x,i)).join('')}</ul></section>
  </div>`;
  return;
}

document.title=`${p.name} · ModeSavvy (design study)`;
const md=document.querySelector('meta[name=description]');
md&&md.setAttribute('content',`${p.name}: ${p.fabric.toLowerCase()} ${p.length.toLowerCase()} dress, ${D.fmt(p.price)}. ${p.blurb}`);
crumb.textContent=p.name;

const pre=(q.get('size')||'').toUpperCase();
const gal=p.gallery.map((g,i)=>({...g,alt:g.alt||p.alt,i}));
const imgTag=(g,extra='',alt=g.alt)=>{
  const st=g.zoom?` style="object-position:${g.pos};transform:scale(${g.zoom});transform-origin:${g.pos}"`:'';
  return `<img src="img/${g.src}.webp" alt="${esc(alt)}"${st}${extra} decoding="async">`;
};
const occ=p.occasions.map(id=>D.occasions.find(o=>o.id===id));
const pairs=p.pairs.map(D.byId).filter(Boolean);

root.innerHTML=`<div class="wrap">
  <div class="pdp">
    <div class="gallery">
      <div class="stage" id="stage">${imgTag(gal[0],' fetchpriority="high"')}${p.tag?`<span class="tag">${p.tag}</span>`:''}</div>
      <div class="thumbs" role="group" aria-label="Photos of ${esc(p.name)}">
        ${gal.map(g=>`<button type="button" aria-pressed="${g.i===0}" data-g="${g.i}" aria-label="Photo ${g.i+1} of ${gal.length}: ${esc(g.alt)}">${imgTag(g,' loading="lazy"','')}</button>`).join('')}
      </div>
    </div>
    <div class="info">
      <h1>${esc(p.name)}</h1>
      <p class="price-big">${D.fmt(p.price)}<span>${p.fabric}, ${p.length.toLowerCase()}, ${p.colourName.toLowerCase()}</span></p>
      <p class="blurb">${esc(p.blurb)}</p>
      <p class="occ">${occ.map(o=>`<a href="/shop?occasion=${o.id}">${o.name}</a>`).join('')}</p>
      <form id="addForm" novalidate>
        <fieldset class="sizes-pick" id="sizes" aria-describedby="addMsg">
          <legend><span>Size</span><a class="inline" href="/contact#sizes">Size guide</a></legend>
          <div class="opts">${D.sizes.map(s=>{const out=p.soldOut.includes(s);return `<label><input type="radio" name="size" value="${s}"${out?' disabled':''}${s===pre&&!out?' checked':''}><span>${s}<b class="sr">${out?', sold out':''}</b></span></label>`;}).join('')}</div>
        </fieldset>
        <div class="add-row"><button class="pill wide" type="submit"><span class="lbl"><span>Add to bag</span><span aria-hidden="true">Add to bag</span></span></button></div>
        <p class="add-msg" id="addMsg" role="status"></p>
      </form>
      <ul class="mini"><li>Free alterations</li><li>30 days to return</li><li>${p.price>=D.shipping.free?'Free shipping':'Free shipping over $'+D.shipping.free}</li></ul>
      <div class="acc">
        <details open><summary>Fabric and care<i aria-hidden="true"></i></summary><div class="ans"><ul>${p.details.map(d=>`<li>${esc(d)}</li>`).join('')}</ul></div></details>
        <details><summary>Fit<i aria-hidden="true"></i></summary><div class="ans"><p>${esc(p.fit)}</p><p>Our model is 5 ft 7 in (170 cm) and wears a size S.</p></div></details>
        <details><summary>Delivery and returns<i aria-hidden="true"></i></summary><div class="ans"><p>Sent within 2 working days. Free shipping over $${D.shipping.free}, otherwise $${D.shipping.flat}. Return it unworn within 30 days for a full refund. <a class="inline" href="/contact#returns">How returns work</a>.</p></div></details>
      </div>
    </div>
  </div>
  <section class="pairs" aria-labelledby="pairs-h">
    <h2 class="display" id="pairs-h">Pairs well with</h2>
    <ul class="grid">${pairs.map((x,i)=>D.cardHTML(x,i)).join('')}</ul>
  </section>
</div>`;

/* gallery: the new photo unveils from a hem-shaped clip, like photos on the home page */
const stage=$('#stage'), thumbs=$$('.thumbs button');
let cur=0;
function show(i){
  if(i===cur)return;cur=i;
  thumbs.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.g===i));
  const old=stage.querySelector('img');
  const tmp=document.createElement('div');tmp.innerHTML=imgTag(gal[i]);
  const img=tmp.firstChild;
  stage.insertBefore(img,stage.querySelector('.tag'));
  if(MS.motion&&!reduce){
    gsap.fromTo(img,{clipPath:'ellipse(140% 0% at 50% 100%)'},{clipPath:'ellipse(140% 140% at 50% 100%)',duration:1.1,ease:'expo.inOut',onComplete:()=>old.remove()});
  }else old.remove();
}
thumbs.forEach(b=>b.addEventListener('click',()=>show(+b.dataset.g)));
$('.thumbs').addEventListener('keydown',e=>{
  if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft'&&e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
  e.preventDefault();const n=(cur+(e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1)+gal.length)%gal.length;show(n);thumbs[n].focus();
});

/* add to bag */
const form=$('#addForm'), msg=$('#addMsg'), fs=$('#sizes');
form.addEventListener('change',()=>{fs.classList.remove('err');msg.textContent='';msg.classList.remove('ok');});
form.addEventListener('submit',e=>{
  e.preventDefault();
  const s=form.querySelector('input[name=size]:checked');
  if(!s){fs.classList.add('err');msg.classList.remove('ok');msg.textContent='Pick a size first.';form.querySelector('input:not(:disabled)').focus();return;}
  MS.bag.add(p.id,s.value);
  msg.classList.add('ok');msg.innerHTML=`Added in size ${s.value}. <a class="inline" href="/bag">View bag</a>`;
  MS.say(`${p.name}, size ${s.value}, is in your bag.`,{href:'/bag',label:'View bag'});
  const b=$('#bagCount');if(MS.motion&&!reduce)gsap.fromTo(b,{scale:1.8},{scale:1,duration:.6,ease:'back.out(3)'});
});

if(MS.motion&&!reduce){
  gsap.from('.stage',{clipPath:'inset(100% 0% 0% 0% round 36px)',duration:1.5,ease:'expo.inOut',clearProps:'clipPath'});
  gsap.from('.info>*',{y:30,opacity:0,duration:1.1,stagger:.05,delay:.2});
}
})();
