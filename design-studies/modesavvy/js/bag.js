/* ModeSavvy bag: line items, quantity and size, remove with undo, subtotal, demo checkout and demo confirmation.
   Nothing is charged and no payment details are ever asked for. */
(function(){
'use strict';
const MS=window.MS, {$,$$,D,reduce}=MS, esc=D.esc, fmt=D.fmt;
const app=$('#bagApp'), lead=$('#bagLead');
const title={set textContent(t){const h=$('.page-head h1');if(h.textContent!==t){MS.headSplit&&MS.headSplit.revert();h.textContent=t;}}};
const lbl=t=>`<span class="lbl"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;
const EXPRESS=18;
let view=location.hash==='#checkout'?'checkout':'bag', delivery='standard', lastOrder=null;

function totals(){
  const sub=MS.bag.subtotal();
  const ship=delivery==='express'?EXPRESS:(sub>=D.shipping.free||sub===0?0:D.shipping.flat);
  return {sub,ship,total:sub+ship,count:MS.bag.count()};
}
function summary(withLines){
  const t=totals(), items=MS.bag.items();
  const left=D.shipping.free-t.sub;
  return `<aside class="summary" aria-labelledby="sum-h">
    <h2 id="sum-h">${withLines?'Your order':'Summary'}</h2>
    ${withLines?`<ul class="slines">${items.map(x=>{const p=D.byId(x.id);return `<li class="sline"><span>${esc(p.name)}, ${x.size}${x.qty>1?' &times; '+x.qty:''}</span><span>${fmt(p.price*x.qty)}</span></li>`;}).join('')}</ul>`:''}
    ${!withLines&&delivery==='standard'?`<p class="freebar">${left>0?`Add ${fmt(left)} more for free shipping.`:'Your order ships free.'}<i aria-hidden="true"><b style="transform:scaleX(${Math.min(1,t.sub/D.shipping.free)})"></b></i></p>`:''}
    <dl>
      <dt>Subtotal, ${t.count} item${t.count===1?'':'s'}</dt><dd>${fmt(t.sub)}</dd>
      <dt>Shipping${delivery==='express'?', express':''}</dt><dd>${t.ship?fmt(t.ship):'Free'}</dd>
      <dt>Alterations</dt><dd>Free</dd>
      <dt class="tot">Total</dt><dd class="tot">${fmt(t.total)}</dd>
    </dl>
    ${withLines?'':`<a class="pill dark wide" href="#checkout" id="toCheckout">${lbl('Check out')}</a>
    <p class="note">Demo checkout: you can place an order, but nothing is charged or shipped.</p>`}
  </aside>`;
}

function renderBag(){
  const items=MS.bag.items();
  title.textContent='Your bag';
  if(!items.length){
    lead.textContent='Nothing in here yet.';
    const picks=['dusk','harvest','linen'].map(D.byId);
    app.innerHTML=`<div class="bag-empty"><h2 class="h2">Your bag is empty</h2><p>Add a dress from the shop and it will wait here, even if you close the page.</p><a class="pill" href="/shop">${lbl('Shop dresses')}</a></div>
    <section class="suggest" aria-labelledby="sug-h"><h2 class="h2" id="sug-h">A good place to start</h2><ul class="grid">${picks.map((p,i)=>D.cardHTML(p,i)).join('')}</ul></section>`;
    return;
  }
  const t=totals();
  lead.textContent=`${t.count} dress${t.count===1?'':'es'}, kept on this device until you check out.`;
  app.innerHTML=`<div class="bag-grid">
    <section aria-labelledby="lines-h"><h2 class="sr" id="lines-h">Items in your bag</h2>
    <ul class="lines">${items.map((x,i)=>{const p=D.byId(x.id);return `<li class="line" data-i="${i}">
      <a href="/dress?id=${p.id}&amp;size=${x.size}" tabindex="-1" aria-hidden="true"><img src="img/${p.img}.webp" width="800" height="1060" alt="" loading="lazy"></a>
      <div>
        <h3><a href="/dress?id=${p.id}&amp;size=${x.size}">${esc(p.name)}</a></h3>
        <p class="meta">${p.fabric}, ${p.length.toLowerCase()}, ${p.colourName.toLowerCase()}. ${fmt(p.price)} each</p>
        <div class="ctrls">
          <label><span class="sr">Size for ${esc(p.name)}</span><span class="select"><select data-act="size">${D.sizes.map(s=>`<option value="${s}"${s===x.size?' selected':''}${p.soldOut.includes(s)?' disabled':''}>Size ${s}${p.soldOut.includes(s)?', sold out':''}</option>`).join('')}</select></span></label>
          <span class="qty" role="group" aria-label="Quantity of ${esc(p.name)}">
            <button type="button" data-act="dec" aria-label="One fewer"${x.qty<=1?' disabled':''}>&minus;</button>
            <output aria-live="polite">${x.qty}</output>
            <button type="button" data-act="inc" aria-label="One more"${x.qty>=9?' disabled':''}>+</button>
          </span>
          <button type="button" class="remove" data-act="remove">Remove<span class="sr"> ${esc(p.name)}</span></button>
        </div>
      </div>
      <p class="lp">${fmt(p.price*x.qty)}</p>
    </li>`;}).join('')}</ul>
    <a class="back" href="/shop">Keep shopping</a>
    </section>
    ${summary(false)}
  </div>`;
}

function renderCheckout(){
  if(!MS.bag.count()){view='bag';history.replaceState(null,'',location.pathname);return renderBag();}
  title.textContent='Checkout';
  lead.textContent='Demo checkout. Fill it in as you like; nothing is charged, sent or saved.';
  app.innerHTML=`<div class="bag-grid">
    <section aria-labelledby="co-h">
      <a class="back" href="#bag" id="toBag">Back to your bag</a>
      <h2 class="h2" id="co-h">Where should we send it?</h2>
      <form class="form" id="coForm" novalidate>
        <div class="row2">
          <label class="fld"><span>Full name</span><input name="name" autocomplete="name" required></label>
          <label class="fld"><span>Email, for the order confirmation</span><input name="email" type="email" autocomplete="email" required></label>
        </div>
        <label class="fld"><span>Street address</span><input name="street" autocomplete="street-address" required></label>
        <div class="row2">
          <label class="fld"><span>City</span><input name="city" autocomplete="address-level2" required></label>
          <label class="fld"><span>ZIP code</span><input name="zip" autocomplete="postal-code" inputmode="numeric" required></label>
        </div>
        <fieldset class="radios"><legend>Delivery</legend>
          <label class="radio"><input type="radio" name="delivery" value="standard"${delivery==='standard'?' checked':''}><span><b>Standard</b>, 2 to 4 working days</span><span>${MS.bag.subtotal()>=D.shipping.free?'Free':fmt(D.shipping.flat)}</span></label>
          <label class="radio"><input type="radio" name="delivery" value="express"${delivery==='express'?' checked':''}><span><b>Express</b>, next working day</span><span>${fmt(EXPRESS)}</span></label>
        </fieldset>
        <p class="paynote"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><span>Payment is switched off on this demo site. You will not be asked for card details, and nothing is charged.</span></p>
        <p class="ferr" id="coErr" role="alert"></p>
        <button class="pill" type="submit">${lbl('Place demo order')}</button>
      </form>
    </section>
    <div id="coSum">${summary(true)}</div>
  </div>`;
  const form=$('#coForm');
  form.addEventListener('change',e=>{if(e.target.name==='delivery'){delivery=e.target.value;$('#coSum').innerHTML=summary(true);}});
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const bad=[];
    $$('input[required]',form).forEach(i=>{
      const ok=i.type==='email'?/^\S+@\S+\.\S+$/.test(i.value.trim()):i.value.trim().length>0;
      i.setAttribute('aria-invalid',!ok);if(!ok)bad.push(i);
    });
    if(bad.length){$('#coErr').textContent=`Please fill in ${bad.map(i=>i.closest('.fld').firstElementChild.textContent.split(',')[0].toLowerCase()).join(', ')}.`;bad[0].focus();return;}
    const fd=new FormData(form), t=totals();
    lastOrder={no:'MS-'+Math.floor(10000+Math.random()*89999),name:fd.get('name').trim().split(/\s+/)[0],email:fd.get('email').trim(),city:fd.get('city').trim(),items:MS.bag.items(),t,delivery};
    MS.bag.clear();view='done';history.replaceState(null,'',location.pathname);render(true);
  });
}

function renderDone(){
  const o=lastOrder;
  title.textContent='Order placed';
  lead.textContent='Demo order complete. Your bag is empty again.';
  app.innerHTML=`<div class="confirm">
    <section aria-labelledby="ok-h" tabindex="-1" id="okBox">
      <h2 id="ok-h">Thanks, ${esc(o.name)}. Your demo order is in.</h2>
      <p class="orderno">Order ${o.no}</p>
      <p class="big">In the real boutique we would email ${esc(o.email)} now, and your dress${o.t.count>1?'es':''} would reach ${esc(o.city)} ${o.delivery==='express'?'next working day':'in 2 to 4 working days'}.</p>
      <p class="muted">This is a demo site, so nothing was charged, sent or saved. ModeSavvy is a made-up brand.</p>
      <a class="pill" href="/shop">${lbl('Keep browsing')}</a>
    </section>
    <aside class="summary" aria-labelledby="sum-h">
      <h2 id="sum-h">Order ${o.no}</h2>
      <ul class="slines">${o.items.map(x=>{const p=D.byId(x.id);return `<li class="sline"><span>${esc(p.name)}, ${x.size}${x.qty>1?' &times; '+x.qty:''}</span><span>${fmt(p.price*x.qty)}</span></li>`;}).join('')}</ul>
      <dl><dt>Subtotal</dt><dd>${fmt(o.t.sub)}</dd><dt>Shipping</dt><dd>${o.t.ship?fmt(o.t.ship):'Free'}</dd><dt class="tot">Total, not charged</dt><dd class="tot">${fmt(o.t.total)}</dd></dl>
    </aside>
  </div>`;
}

function render(move){
  if(view==='checkout')renderCheckout();else if(view==='done'&&lastOrder)renderDone();else renderBag();
  if(move){
    window.scrollTo(0,0);MS.lenis&&MS.lenis.scrollTo(0,{immediate:true});
    const focus=view==='done'?$('#okBox'):view==='checkout'?$('#co-h'):null;
    if(focus){focus.setAttribute('tabindex','-1');focus.focus({preventScroll:true});}
    if(MS.motion&&!reduce)gsap.from(app.children,{y:30,opacity:0,duration:1,stagger:.06});
  }
  if(window.ScrollTrigger)ScrollTrigger.refresh();
}

/* line item controls */
app.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||b.tagName==='SELECT')return;
  const li=b.closest('.line');if(!li)return;const i=+li.dataset.i, x=MS.bag.items()[i];
  if(b.dataset.act==='inc')MS.bag.setQty(i,x.qty+1);
  if(b.dataset.act==='dec')MS.bag.setQty(i,x.qty-1);
  if(b.dataset.act==='remove'){
    const gone=MS.bag.remove(i),p=D.byId(gone.id);
    MS.say(`Removed ${p.name}, size ${gone.size}.`,{label:'Undo',action:()=>MS.bag.insert(i,gone)});
    const next=$$('.line .remove')[Math.min(i,MS.bag.items().length-1)];next?next.focus():$('.bag-empty a, #main').focus?.();
    return;
  }
  const again=$(`.line[data-i="${i}"] [data-act="${b.dataset.act}"]`);again&&!again.disabled?again.focus():$(`.line[data-i="${i}"] .remove`)?.focus();
});
app.addEventListener('change',e=>{
  if(e.target.dataset.act!=='size')return;
  const i=+e.target.closest('.line').dataset.i;MS.bag.setSize(i,e.target.value);
});
MS.bag.on(()=>{if(view==='bag')renderBag();});

addEventListener('hashchange',()=>{
  if(location.hash==='#checkout'){view='checkout';render(true);}
  else if(location.hash==='#bag'||!location.hash){view='bag';history.replaceState(null,'',location.pathname);render(true);}
});
render(false);
})();
