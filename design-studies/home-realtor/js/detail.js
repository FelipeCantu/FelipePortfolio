/* Listing detail: /home?id=larkspur. Gallery + lightbox, facts, map pin, payment estimate,
   tour booking (demo), save toggle, similar homes. */
(function(){
const {D,$,$$,fmt,esc,MOTION,EASE,lenis,home,hood,agent,TYPE,baths,listed,payment,card,roll,calcHTML,initCalc,mapSVG,tours,DAYS,MONTHS,isoDay,longDate,parseDay}=HR;
const root=$('#detail');
const id=new URLSearchParams(location.search).get('id');
const h=home(id);
const setMeta=(t,d)=>{document.title=t; const m=$('meta[name="description"]'); m&&m.setAttribute('content',d);};

if(!h){
  setMeta('Listing not found · Home Realtor (design study)','This listing is not available. Browse the homes Home Realtor has for sale now.');
  root.innerHTML=`<div class="wrap nf">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/listings">Listings</a><span aria-hidden="true">/</span><span aria-current="page">Not found</span></nav>
    <span class="kicker">Listing not found</span>
    <h1 class="h1">This home isn't on our books</h1>
    <p>${id?`We couldn't find a listing called “${esc(id)}”. It may have sold, or the link may be cut short.`:'This page needs a listing in the address, like /home?id=larkspur.'} Every home we have for sale right now is on the listings page.</p>
    <div class="band-cta">${'<a class="btn" href="/listings">'+roll('See all homes for sale')+'</a>'}<a class="tlink" href="/saved">Check your saved homes</a></div>
  </div>`;
  return;
}

const hd=hood(h.h), ag=agent(h.agent), hix=D.hoods.indexOf(hd);
const pi=payment(h.p), monthly=pi+h.tax/12+h.p*.0035/12+h.hoa;
setMeta(`${h.a}, ${hd.n} · ${fmt(h.p)} · Home Realtor (design study)`,`${h.bd} beds, ${baths(h.ba)}, ${h.sf.toLocaleString('en-US')} sq ft in ${hd.n} for ${fmt(h.p)}. ${h.d}`);
const G_=h.gallery;
const gal=G_.map((g,i)=>`<button class="gal-item" type="button" data-photo="${i}" aria-label="Open photo ${i+1} of ${G_.length}: ${esc(g.cap.toLowerCase())}"><img src="img/${g.src}.webp" width="${g.w}" height="${g.h}" ${i?'loading="lazy"':'fetchpriority="high"'} decoding="async" alt="${esc(g.alt)}">${i===0?`<span class="gal-all"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><rect x="1" y="1" width="5" height="5" stroke="currentColor"/><rect x="8" y="1" width="5" height="5" stroke="currentColor"/><rect x="1" y="8" width="5" height="5" stroke="currentColor"/><rect x="8" y="8" width="5" height="5" stroke="currentColor"/></svg>View ${G_.length} photos</span>`:''}</button>`).join('');
const thumbs=G_.map((g,i)=>`<button type="button" data-photo="${i}" aria-label="Open photo ${i+1}"><img src="img/${g.src}.webp" width="${g.w}" height="${g.h}" loading="lazy" alt=""></button>`).join('');
const facts=[['Bedrooms',h.bd],['Bathrooms',h.ba],['Floor area',h.sf.toLocaleString('en-US')+' sq ft'],['Lot',h.lot],['Built',h.yr],['Type',TYPE[h.k]],['Price per sq ft',fmt(h.p/h.sf)],['Property tax',fmt(h.tax)+' a year'],['HOA',h.hoa?fmt(h.hoa)+' a month':'None']];
const similar=D.homes.filter(x=>x.id!==h.id).sort((a,b)=>((a.h===h.h?0:1)-(b.h===h.h?0:1))||(Math.abs(a.p-h.p)-Math.abs(b.p-h.p))).slice(0,3);

root.innerHTML=`<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/listings">Listings</a><span aria-hidden="true">/</span><a href="/listings?hood=${hd.slug}">${hd.n}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(h.a)}</span></nav>
  <div class="gal" id="gal">${gal}</div>
  <div class="gal-thumbs" aria-label="More photos">${thumbs}</div>
  <div class="d-head">
    <div><p class="kicker" style="margin-bottom:10px">${hd.n} · ${TYPE[h.k]} · listed ${listed(h.days)}${h.b?' · '+esc(h.b):''}</p><h1 id="pageTitle">${esc(h.a)}</h1></div>
    <div>
      <p class="d-price">${fmt(h.p)}<small>About ${fmt(monthly)} a month with 20% down</small></p>
      <div class="d-tools">
        <button class="save-btn" type="button" data-save="${h.id}" aria-pressed="false"><svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true"><path d="M9 15S1 10 1 5a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 10-8 10Z"/></svg><span data-save-label>Save this home</span></button>
        <button class="share-btn" type="button" id="share"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M5.5 8.5l3-3M6 3.5l1.2-1.2a2.6 2.6 0 0 1 3.7 3.7L9.7 7.2M8 10.5l-1.2 1.2a2.6 2.6 0 0 1-3.7-3.7L4.3 6.8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg><span>Copy link</span></button>
      </div>
    </div>
  </div>
  <div class="d-grid">
    <div class="d-main">
      <section aria-labelledby="hFacts"><h2 id="hFacts">The facts</h2>
        <dl class="facts rv">${facts.map(([t,v])=>`<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>
      </section>
      <section aria-labelledby="hAbout"><h2 id="hAbout">About this home</h2>
        <div class="prose rv"><p>${esc(h.d)}</p><p>${esc(h.more)}</p>${h.open?`<p><b style="font-weight:500">${esc(h.open)}.</b> No need to book, just come by.</p>`:''}</div>
        <ul class="feat-list rv">${h.features.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
      </section>
      <section aria-labelledby="hWhere"><h2 id="hWhere">Where it is</h2>
        <div class="d-map rv">
          <div class="map light">${mapSVG(hix,h.id)}</div>
          <div><h3>${hd.n}</h3><p>${esc(hd.d)}</p>
            <ul><li><span>Median price</span> · ${hd.m}</li><li><span>Homes sell in</span> · ${hd.t}</li><li><span>Schools</span> · ${hd.s}</li><li><span>Commute</span> · ${hd.commute}</li></ul>
            <a class="tlink" href="/neighborhoods#${hd.slug}">More about ${hd.n}</a></div>
        </div>
      </section>
      <section aria-labelledby="hPay"><h2 id="hPay">What it could cost each month</h2>
        <p class="muted" style="max-width:56ch;margin:-8px 0 22px">Starts at this home's asking price with 20% down. Drag to try your own numbers. Tax is this home's last bill; insurance is a rough estimate. Your lender has the final word.</p>
        <div class="d-calc rv">${calcHTML('d',h.p,h)}</div>
      </section>
    </div>
    <aside class="d-aside" aria-label="Book a tour">
      <div class="tour" id="tour"></div>
      <p class="aside-note">Prefer to talk first? Call ${ag.n.split(' ')[0]} on <a class="tlink" style="font-size:13px;padding:0" href="tel:${ag.phone.replace(/[^\d]/g,'')}">${ag.phone}</a> or <a class="tlink" style="font-size:13px;padding:0" href="/contact?topic=question&amp;home=${h.id}">send a question</a>.</p>
    </aside>
  </div>
</div>
<section class="sec related" style="padding-top:clamp(64px,7vw,100px)" aria-labelledby="simTitle">
  <div class="wrap">
    <div class="sec-head"><div><span class="kicker">Keep looking</span><h2 class="h2" id="simTitle" data-split>Similar homes</h2></div><a class="tlink" href="/listings">All ${D.homes.length} homes</a></div>
    <div class="cards">${similar.map(card).join('')}</div>
  </div>
</section>`;

initCalc($('.d-calc [data-calc]'));

/* ---------- share ---------- */
$('#share').addEventListener('click',e=>{
  const s=$('span',e.currentTarget), done=t=>{s.textContent=t;setTimeout(()=>s.textContent='Copy link',2200);};
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).then(()=>done('Link copied'),()=>done('Copy it from the address bar'));
  else done('Copy it from the address bar');
});

/* ---------- lightbox ---------- */
const lb=$('#lb'), lbImg=$('#lbImg'); let li=0, opener=null;
function showPhoto(i,dir){
  li=(i+G_.length)%G_.length; const g=G_[li];
  const set=()=>{lbImg.src=`img/${g.src}.webp`; lbImg.alt=g.alt; $('#lbCap').textContent=`${g.cap}. ${g.alt}.`; $('#lbCount').textContent=`${li+1} / ${G_.length}`;};
  if(MOTION&&dir){gsap.to(lbImg,{yPercent:-6*dir,opacity:0,duration:.25,ease:'power2.in',onComplete:()=>{set();gsap.fromTo(lbImg,{yPercent:8*dir,opacity:0,clipPath:'inset(100% 0 0 0)'},{yPercent:0,opacity:1,clipPath:'inset(0% 0 0 0)',duration:.7,ease:'expo.out'});}});}
  else set();
}
function openLB(i,btn){
  opener=btn; showPhoto(i); lb.showModal(); lenis&&lenis.stop();
  if(MOTION){gsap.fromTo(lb,{opacity:0},{opacity:1,duration:.4}); gsap.fromTo(lbImg,{scale:1.08,clipPath:'inset(8% 8% 8% 8% round 20px)'},{scale:1,clipPath:'inset(0% 0% 0% 0% round 20px)',duration:.9,ease:'expo.out'});}
}
function closeLB(){const done=()=>{lb.close();lenis&&lenis.start();opener&&opener.focus({preventScroll:true});}; if(MOTION) gsap.to(lb,{opacity:0,duration:.25,onComplete:done}); else done();}
root.addEventListener('click',e=>{const b=e.target.closest('[data-photo]'); if(b) openLB(+b.dataset.photo,b);});
$('#lbX').addEventListener('click',closeLB);
$('#lbPrev').addEventListener('click',()=>showPhoto(li-1,-1));
$('#lbNext').addEventListener('click',()=>showPhoto(li+1,1));
lb.addEventListener('cancel',e=>{e.preventDefault();closeLB();});
lb.addEventListener('keydown',e=>{if(e.key==='ArrowRight')showPhoto(li+1,1); if(e.key==='ArrowLeft')showPhoto(li-1,-1);});
lb.addEventListener('click',e=>{if(e.target===lb||e.target.classList.contains('lb-stage')) closeLB();});

/* ---------- tour booking (demo) ---------- */
const tourEl=$('#tour');
const SLOTS=['9:30 AM','11:00 AM','12:30 PM','2:00 PM','3:30 PM','5:30 PM'];
const today=new Date(); today.setHours(0,0,0,0);
const days=[]; for(let d=new Date(today);days.length<9;){d.setDate(d.getDate()+1); if(d.getDay()!==0) days.push(new Date(d));}
// a stable "already booked" pattern per home and day so the picker looks lived-in
const booked=(iso,s)=>{let x=0; const k=h.id+iso+s; for(const c of k) x=(x*31+c.charCodeAt(0))>>>0; return x%4===0;};
const sel={mode:'in person',day:isoDay(days[0]),time:''};
function slotsHTML(){
  return SLOTS.map((s,i)=>{const off=booked(sel.day,s); if(off&&sel.time===s) sel.time='';
    return `<label><input type="radio" name="time" value="${s}"${off?' disabled':''}${sel.time===s?' checked':''}><span>${s}${off?'<span class="sr"> (booked)</span>':''}</span></label>`;}).join('');
}
function renderForm(prefill={}){
  tourEl.innerHTML=`<div class="agent-mini"><span class="mono" aria-hidden="true">${ag.ini}</span><div><b>${ag.n}</b><span>${ag.role} · ${ag.areas}</span></div></div>
  <h2>Book a tour</h2><p class="sub">Pick a day and a time. Tours take about 30 minutes, and ${ag.n.split(' ')[0]} will meet you at the door.</p>
  <form id="tourForm" novalidate>
    <fieldset><legend>How would you like to see it?</legend><div class="seg">
      <label><input type="radio" name="mode" value="in person"${sel.mode==='in person'?' checked':''}><span>In person</span></label>
      <label><input type="radio" name="mode" value="video call"${sel.mode==='video call'?' checked':''}><span>Video call</span></label></div></fieldset>
    <fieldset><legend>Day</legend><div class="dates" id="dates">${days.map(d=>{const iso=isoDay(d); return `<label><input type="radio" name="day" value="${iso}"${sel.day===iso?' checked':''}><span>${DAYS[d.getDay()]}<b>${d.getDate()}</b>${MONTHS[d.getMonth()]}</span></label>`;}).join('')}</div></fieldset>
    <fieldset><legend>Time</legend><div class="slots" id="slots">${slotsHTML()}</div><p class="slots-note">Crossed-out times are already booked.</p></fieldset>
    <div class="field"><label for="tName">Your name</label><input id="tName" name="name" autocomplete="name" required value="${esc(prefill.name||'')}"></div>
    <div class="field"><label for="tEmail">Email</label><input id="tEmail" name="email" type="email" autocomplete="email" required value="${esc(prefill.email||'')}"></div>
    <div class="field"><label for="tPhone">Phone, for a reminder text (optional)</label><input id="tPhone" name="phone" type="tel" autocomplete="tel" value="${esc(prefill.phone||'')}"></div>
    <button class="btn" type="submit">${roll('Request this tour')}</button>
    <p class="tour-msg" role="status"></p>
  </form>`;
  const f=$('#tourForm',tourEl);
  f.addEventListener('change',e=>{
    const t=e.target;
    if(t.name==='mode') sel.mode=t.value;
    if(t.name==='day'){sel.day=t.value; $('#slots',f).innerHTML=slotsHTML(); if(MOTION) gsap.from($$('#slots label',f),{y:10,opacity:0,duration:.45,stagger:.03,ease:EASE});}
    if(t.name==='time') sel.time=t.value;
    if(t.name==='time'||t.name==='day') $('.tour-msg',f).textContent='';
  });
  f.addEventListener('input',e=>{if(e.target.getAttribute('aria-invalid')==='true') e.target.removeAttribute('aria-invalid');});
  f.addEventListener('submit',e=>{
    e.preventDefault();
    const msg=$('.tour-msg',f), n=$('#tName',f), m=$('#tEmail',f);
    if(!sel.time){msg.textContent='Choose a time for your tour.'; ($('#slots input:not(:disabled)',f)||n).focus(); return;}
    const okN=!!n.value.trim(), okM=/^\S+@\S+\.\S+$/.test(m.value.trim());
    n.setAttribute('aria-invalid',!okN); m.setAttribute('aria-invalid',!okM);
    if(!okN||!okM){msg.textContent=!okN?'Add your name so we know who is coming.':'Check the email address, it looks incomplete.'; (okN?m:n).focus(); return;}
    const first=n.value.trim().split(/\s+/)[0];
    tours.add({home:h.id,day:sel.day,time:sel.time,mode:sel.mode,name:first});
    done(first,{name:n.value,email:m.value,phone:$('#tPhone',f).value});
  });
}
function done(first,prefill){
  tourEl.innerHTML=`<div class="tour-done" tabindex="-1">
    <div class="tick" aria-hidden="true"><svg width="22" height="16" viewBox="0 0 22 16" fill="none"><path d="M1.5 8.5 8 14.5 20.5 1.5" stroke="currentColor" stroke-width="1.8"/></svg></div>
    <h2>Tour requested</h2>
    <p class="when">${longDate(sel.day)} at ${sel.time}, ${sel.mode}, with ${ag.n}</p>
    <p>Thanks, ${esc(first)}. This is a demo site, so nothing was sent. On a real booking ${ag.n.split(' ')[0]} would text you to confirm within the hour.</p>
    <div class="acts"><a class="btn" href="/saved">${roll('See your tours and saved homes')}</a><button class="tlink" type="button" id="again">Pick another time</button></div>
  </div>`;
  const box=$('.tour-done',tourEl); box.focus({preventScroll:true});
  if(MOTION){gsap.from($$('.tour-done > *',tourEl),{y:20,opacity:0,duration:.7,stagger:.06,ease:EASE}); gsap.from('.tick',{scale:0,rotation:-30,duration:.8,ease:'back.out(2)'});}
  $('#again').addEventListener('click',()=>{sel.time=''; renderForm(prefill); $('#tName',tourEl).focus();});
}
renderForm();
})();
