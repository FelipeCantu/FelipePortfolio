/* Home Realtor: shared behaviour for every page (motion setup, header, menu, page curtain,
   saved homes, tour store, cards, calculator, map helpers, demo forms, reveals). */
(function(){
const D=window.HR_DATA||{homes:[],hoods:[],agents:[],posts:[],map:{districts:[],labels:[]},office:{}};
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const root=document.documentElement;
const G=!!(window.gsap&&window.ScrollTrigger);
let MOTION=root.classList.contains('motion')&&G;
if(!MOTION) root.classList.remove('motion');
const EASE='power3.out';
const fmt=n=>'$'+Math.round(n).toLocaleString('en-US');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if(G){gsap.registerPlugin(ScrollTrigger); window.SplitText&&gsap.registerPlugin(SplitText); window.Flip&&gsap.registerPlugin(Flip);}

/* ---------- smooth scroll on the one clock ---------- */
let lenis=null;
if(MOTION&&window.Lenis){
  lenis=new Lenis({lerp:.1,anchors:{offset:-80}});
  lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(t=>lenis.raf(t*1000));
  gsap.ticker.lagSmoothing(0);
}
const goTo=(target,opts={})=>{const el=typeof target==='string'?$(target):target; if(!el) return; if(lenis) lenis.scrollTo(el,{offset:-80,immediate:!!opts.immediate}); else el.scrollIntoView({behavior:(MOTION&&!opts.immediate)?'smooth':'auto'});};

/* ---------- lookups ---------- */
const home=id=>D.homes.find(h=>h.id===id);
const hood=slug=>D.hoods.find(h=>h.slug===slug);
const agent=id=>D.agents.find(a=>a.id===id);
const post=id=>D.posts.find(p=>p.id===id);
const TYPE={house:'House',town:'Townhome',new:'New build'};
const baths=b=>`${b} bath${b===1?'':'s'}`;
const listed=d=>d===0?'today':d===1?'yesterday':`${d} days ago`;
function payment(P,down=20,rate=6.25,years=30){const L=P*(1-down/100), r=rate/100/12, n=years*12; return r?L*r/(1-Math.pow(1+r,-n)):L/n;}
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const FULLDAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], FULLMONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const parseDay=iso=>{const [y,m,d]=iso.split('-').map(Number); return new Date(y,m-1,d);};
const isoDay=dt=>`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
const longDate=iso=>{const d=parseDay(iso); return `${FULLDAYS[d.getDay()]}, ${FULLMONTHS[d.getMonth()]} ${d.getDate()}`;};

/* ---------- tiny store (localStorage, safe when blocked) ---------- */
function read(k){try{const v=JSON.parse(localStorage.getItem(k)); return Array.isArray(v)?v:[];}catch(e){return [];}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function emitter(){const fns=[]; return {on:f=>fns.push(f), emit:(...a)=>fns.forEach(f=>f(...a))};}

const SAVED='hr-saved', TOURS='hr-tours';
const savedBus=emitter(), toursBus=emitter();
const saved={
  list:()=>read(SAVED).filter(id=>home(id)),
  has:id=>read(SAVED).includes(id),
  toggle(id){const l=read(SAVED); const i=l.indexOf(id); if(i>-1) l.splice(i,1); else l.unshift(id); write(SAVED,l); syncSaved(); savedBus.emit(id,i===-1); return i===-1;},
  on:savedBus.on
};
const tours={
  list:()=>read(TOURS).filter(t=>home(t.home)),
  add(t){const l=read(TOURS); t.key=Date.now()+''+Math.floor(Math.random()*1e3); l.push(t); write(TOURS,l); toursBus.emit(); return t;},
  remove(key){write(TOURS,read(TOURS).filter(t=>t.key!==key)); toursBus.emit();},
  on:toursBus.on
};
function syncSaved(){
  const l=saved.list();
  $$('[data-save]').forEach(b=>{
    const id=b.dataset.save, on=l.includes(id), h=home(id);
    b.setAttribute('aria-pressed',on);
    if(b.classList.contains('heart')&&h) b.setAttribute('aria-label',`${on?'Remove':'Save'} ${h.a}${on?' from saved homes':''}`);
    const lab=$('[data-save-label]',b); if(lab) lab.textContent=on?'Saved':'Save this home';
  });
  $$('[data-saved-count]').forEach(el=>el.textContent=l.length||'');
  $$('.saved-link').forEach(a=>a.setAttribute('aria-label',l.length?`Saved homes, ${l.length} saved`:'Saved homes'));
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-save]'); if(!b) return;
  e.preventDefault();
  const on=saved.toggle(b.dataset.save);
  if(MOTION){const s=$('svg',b); s&&gsap.fromTo(s,{scale:.55},{scale:1,duration:.6,ease:'back.out(3)'});
    if(on) $$('.saved-link svg').forEach(s=>gsap.fromTo(s,{scale:.6},{scale:1,duration:.7,ease:'back.out(3)'}));}
});
addEventListener('storage',e=>{if(e.key===SAVED){syncSaved(); savedBus.emit();} if(e.key===TOURS) toursBus.emit();});

/* ---------- cards ---------- */
const HEART='<svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true"><path d="M9 15S1 10 1 5a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 10-8 10Z"/></svg>';
function card(h){
  return `<article class="card" data-id="${h.id}">
  <div class="card-media">
   <img src="img/${h.img}.webp" width="${h.w}" height="${h.ht}" loading="lazy" decoding="async" alt="${esc(h.alt)}">
   ${h.b?`<span class="badge">${esc(h.b)}</span>`:''}
   <span class="card-go" aria-hidden="true">View home →</span>
   <button class="heart" type="button" data-save="${h.id}" aria-pressed="false" aria-label="Save ${esc(h.a)}">${HEART}</button>
  </div>
  <div class="card-body">
   <div class="card-top"><b>${fmt(h.p)}</b><span>${hood(h.h).n}</span></div>
   <h3><a class="card-link" href="/home?id=${h.id}">${esc(h.a)}</a></h3>
   <div class="specs"><span>${h.bd} beds</span><span>${baths(h.ba)}</span><span>${h.sf.toLocaleString('en-US')} sq ft</span></div>
  </div>
 </article>`;
}
const roll=t=>`<span class="roll"><span>${t}</span><span aria-hidden="true">${t}</span></span>`;

/* ---------- payment calculator (same maths on the home page and every listing) ---------- */
function calcHTML(pfx,price,h){
  const ex=h?`<div class="extras" data-extras data-tax="${h.tax}" data-hoa="${h.hoa}">
        <div><span>Principal and interest</span><span data-o="pi"></span></div>
        <div><span>Property tax</span><span data-o="tax"></span></div>
        <div><span>Home insurance (estimate)</span><span data-o="ins"></span></div>
        <div><span>HOA</span><span data-o="hoa"></span></div>
        <div class="tot"><span>Estimated total</span><span data-o="total"></span></div></div>`:'';
  const rng=(id,lab,o,r,min,max,step,val)=>`<div class="range"><div class="range-top"><label for="${pfx}${id}">${lab}</label><output data-o="${o}" for="${pfx}${id}"></output></div><input id="${pfx}${id}" data-r="${r}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
  return `<div class="calc-card" data-calc>
      ${rng('Price','Home price','price','p',150000,1200000,1000,price)}
      ${rng('Down','Down payment','down','d',3,40,1,20)}
      ${rng('Rate','Interest rate','rate','i',3,9,.125,6.25)}
      ${rng('Years','Loan length','years','y',10,30,5,30)}
      <div class="result"><b data-o="pay" aria-live="polite">$0</b><small>estimated principal and interest per month</small></div>
      <div class="donut"><svg viewBox="0 0 74 74" aria-hidden="true"><circle cx="37" cy="37" r="30" stroke="#dcdcf7"/><circle data-arc cx="37" cy="37" r="30" stroke="#8686e1" stroke-dasharray="0 999" stroke-linecap="round"/></svg>
        <div class="legend"><span><i style="background:#8686e1"></i><span data-o="int">Interest</span></span><span><i style="background:#dcdcf7"></i><span data-o="prin">Principal</span></span></div></div>
      ${ex}
    </div>`;
}
function initCalc(el){
  if(el._calc) return el._calc;
  const r={p:$('[data-r="p"]',el),d:$('[data-r="d"]',el),i:$('[data-r="i"]',el),y:$('[data-r="y"]',el)};
  const o=k=>$(`[data-o="${k}"]`,el);
  const ex=$('[data-extras]',el);
  const pay={v:+(o('pay').textContent.replace(/\D/g,''))||0}, C=2*Math.PI*30;
  const fill=x=>x.style.setProperty('--fill',((x.value-x.min)/(x.max-x.min)*100)+'%');
  function calc(){
    Object.values(r).forEach(fill);
    const P=+r.p.value, d=+r.d.value/100, rate=+r.i.value/100/12, n=+r.y.value*12;
    const L=P*(1-d), m=rate?L*rate/(1-Math.pow(1+rate,-n)):L/n, total=m*n, interest=total-L;
    o('price').textContent=fmt(P); o('down').textContent=r.d.value+'% · '+fmt(P*d);
    o('rate').textContent=(+r.i.value).toFixed(3).replace(/0+$/,'').replace(/\.$/,'')+'%'; o('years').textContent=r.y.value+' years';
    o('int').textContent='Interest '+fmt(interest); o('prin').textContent='Principal '+fmt(L);
    if(ex){const tax=+ex.dataset.tax/12, ins=P*.0035/12, hoa=+ex.dataset.hoa;
      o('pi').textContent=fmt(m); o('tax').textContent=fmt(tax); o('ins').textContent=fmt(ins); o('hoa').textContent=hoa?fmt(hoa):'None'; o('total').textContent=fmt(m+tax+ins+hoa);}
    const arc=$('[data-arc]',el), dash=`${(interest/total*C).toFixed(1)} ${C}`;
    if(MOTION){gsap.to(pay,{v:m,duration:.6,ease:EASE,overwrite:true,onUpdate:()=>o('pay').textContent=fmt(pay.v)});gsap.to(arc,{attr:{'stroke-dasharray':dash},duration:.6,ease:EASE,overwrite:true});}
    else{o('pay').textContent=fmt(m);arc.setAttribute('stroke-dasharray',dash);}
  }
  Object.values(r).forEach(x=>x.addEventListener('input',calc)); calc();
  el._calc={setPrice(p){r.p.value=Math.min(+r.p.max,Math.max(+r.p.min,p));calc();}};
  return el._calc;
}
$$('[data-calc]').forEach(initCalc);

/* ---------- map (one SVG drawing for home, neighborhoods and listing pages) ---------- */
function mapSVG(onHood,pinId){
  const M=D.map;
  const ds=M.districts.map((d,i)=>`<path class="d${i===onHood?' on':''}" d="${d.d}"/>`).join('');
  const labels=M.labels.map(([x,y],i)=>`<text x="${x}" y="${y}"${i===onHood?' class="on"':''}>${D.hoods[i].n}</text>`).join('');
  const pins=D.homes.map(h=>`${h.id===pinId?`<circle class="pin-ring" cx="${h.pin[0]}" cy="${h.pin[1]}" r="7"/>`:''}<circle class="pin${h.id===pinId?' on':''}" cx="${h.pin[0]}" cy="${h.pin[1]}" r="${h.id===pinId?8:5}"/>`).join('');
  return `<svg viewBox="0 0 600 460" role="img" aria-label="Map of the five neighborhoods with this home marked in ${D.hoods[onHood].n}">${ds}
   <g class="grid-l" stroke-width="1.5" aria-hidden="true"><path d="M0 74 L600 92M0 142 L600 160M0 210 L600 228M0 278 L600 296M0 346 L600 364M0 414 L600 432M76 0 L100 460M168 0 L192 460M260 0 L284 460M352 0 L376 460M444 0 L468 460M536 0 L560 460"/></g>
   <path d="M0 300 C120 280 200 340 320 320 S520 250 600 280" stroke="#8686e1" stroke-width="6" fill="none" opacity=".5" aria-hidden="true"/>
   <g aria-hidden="true">${labels}</g><g aria-hidden="true">${pins}</g></svg>`;
}
/* interactive dark map with the numbers panel (home + neighborhoods pages) */
function hoodMap(sec,opts={}){
  if(!sec) return;
  const panel=$('#hoodPanel',sec), tabs=$('#hoodTabs',sec), labels=$$('.labels text',sec), ds=$$('.map .d',sec);
  tabs.innerHTML=D.hoods.map((h,i)=>`<button type="button" aria-pressed="${i===0}" data-h="${i}">${h.n}</button>`).join('');
  let cur=0;
  function show(i,force){
    if(i===cur&&!force) return; cur=i; const h=D.hoods[i], n=D.homes.filter(x=>x.h===h.slug).length;
    $('.hp h3',panel).textContent=h.n; $('.hp-d',panel).textContent=h.d;
    $$('.hp dd',panel).forEach((dd,j)=>dd.textContent=[h.m,h.t,h.s,h.w][j]);
    const b=$('[data-hood-btn]',panel); b.href='/listings?hood='+h.slug;
    $$('.roll span',b).forEach(s=>s.textContent=n?`See ${n} home${n>1?'s':''} here`:'Ask about homes coming soon');
    const l=$('[data-hood-link]',panel); if(l){l.href=(opts.samePage?'#':'/neighborhoods#')+h.slug; l.textContent=(opts.samePage?'Jump to ':'About ')+h.n;}
    ds.forEach(d=>d.classList.toggle('on',+d.dataset.h===i));
    labels.forEach((t,j)=>t.classList.toggle('on',j===i));
    $$('button',tabs).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.h===i));
    if(MOTION) gsap.from($$('.hp > *',panel),{y:18,opacity:0,duration:.6,stagger:.05,ease:EASE});
  }
  ds.forEach(d=>{
    const i=+d.dataset.h;
    d.addEventListener('mouseenter',()=>show(i)); d.addEventListener('focus',()=>show(i));
    d.addEventListener('click',()=>{show(i); opts.onPick&&opts.onPick(D.hoods[i]);});
    d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(i);opts.onPick&&opts.onPick(D.hoods[i]);}});
  });
  tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.h);});
  show(0,true);
}

/* ---------- demo forms: validate, confirm, send nothing ---------- */
function demoForm(form,opts={}){
  if(!form||form._demo) return; form._demo=1;
  const msg=$('.formmsg',form)||$('[role="status"]',form);
  form.addEventListener('submit',e=>{
    e.preventDefault();
    let bad=null;
    $$('[required]',form).forEach(f=>{
      const ok=f.type==='email'?/^\S+@\S+\.\S+$/.test(f.value.trim()):!!f.value.trim();
      f.setAttribute('aria-invalid',!ok); if(!ok&&!bad) bad=f;
    });
    const extra=opts.validate?opts.validate():null;
    if(bad||extra){
      msg.classList.remove('ok');
      msg.textContent=extra||(bad.type==='email'&&bad.value.trim()?'Check the email address, it looks incomplete.':'Add your name and email so we can reply.');
      (bad||$(opts.focusOnError||'input',form)).focus(); return;
    }
    const nameEl=form.querySelector('[name="name"]'); const first=nameEl?nameEl.value.trim().split(/\s+/)[0]:'';
    msg.classList.add('ok');
    msg.textContent=`Thanks, ${first}. This is a demo site, so nothing was sent.`;
    if(MOTION) gsap.fromTo(msg,{y:10,opacity:0},{y:0,opacity:1,duration:.6,ease:EASE});
    opts.onDone&&opts.onDone(first,form);
  });
  form.addEventListener('input',e=>{if(e.target.getAttribute('aria-invalid')==='true') e.target.removeAttribute('aria-invalid');});
}
$$('form.demo-form').forEach(f=>demoForm(f));

/* ---------- mobile menu ---------- */
const mm=$('#mmenu'), mb=$('#menuBtn');
function menu(open){
  mm.classList.toggle('open',open); mm.setAttribute('aria-hidden',!open); mb.setAttribute('aria-expanded',open);
  open?lenis&&lenis.stop():lenis&&lenis.start();
  if(open){$('#menuClose').focus(); if(MOTION) gsap.from($$('a',mm),{yPercent:60,opacity:0,duration:.7,stagger:.04,ease:EASE,delay:.15});}
  else mb.focus({preventScroll:true});
}
if(mm&&mb){
  mb.addEventListener('click',()=>menu(true)); $('#menuClose').addEventListener('click',()=>menu(false));
  mm.addEventListener('keydown',e=>{
    if(e.key==='Escape') menu(false);
    if(e.key==='Tab'){const f=$$('a,button',mm), a=f[0], z=f[f.length-1]; if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();} else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}
  });
  $$('a',mm).forEach(a=>a.addEventListener('click',()=>{const u=new URL(a.href); if(u.pathname===location.pathname&&u.hash){mm.classList.remove('open');mm.setAttribute('aria-hidden','true');mb.setAttribute('aria-expanded','false');lenis&&lenis.start();}}));
}

/* ---------- page curtain: lavender crosses the line on the way out ---------- */
const curtain=$('.curtain');
if(MOTION&&curtain){
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download')) return;
    const u=new URL(a.href,location.href);
    if(u.origin!==location.origin||!/^https?:$/.test(u.protocol)) return;
    if(u.pathname===location.pathname&&u.search===location.search) return; // same page (anchors handled by Lenis/browser)
    e.preventDefault();
    try{sessionStorage.setItem('hr-curtain','1');}catch(err){}
    gsap.fromTo(curtain,{visibility:'visible',clipPath:'inset(0% 100% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:.55,ease:'power3.inOut',onComplete:()=>{location.href=u.href;}});
    gsap.fromTo($('svg',curtain),{opacity:0,y:10},{opacity:.85,y:0,duration:.4,delay:.2});
  });
  addEventListener('pageshow',e=>{if(e.persisted){gsap.set(curtain,{visibility:'hidden',clearProps:'clipPath'}); root.classList.remove('arriving');}});
}

/* ---------- header: compact bar, hides on the way down ---------- */
const hdr=$('#hdr'), isHome=document.body.dataset.page==='home';
let compact=hdr.classList.contains('compact'), hidden=false;
function setCompact(on){
  if(on===compact) return; compact=on;
  hdr.classList.toggle('compact',on); hidden=false;
  if(MOTION) gsap.fromTo(hdr,{yPercent:-100},{yPercent:0,duration:.6,ease:EASE,overwrite:true});
}
if(G) ScrollTrigger.create({start:0,end:'max',onUpdate:self=>{
  const y=self.scroll();
  if(isHome) setCompact(y>(MOTION?HR.heroEnd:innerHeight*.8));
  const hide=compact&&self.direction===1&&y>(isHome?HR.heroEnd+innerHeight:520)&&!(mm&&mm.classList.contains('open'))&&!document.querySelector('dialog[open]');
  if(MOTION&&hide!==hidden){hidden=hide;gsap.to(hdr,{yPercent:hide?-110:0,duration:.5,ease:EASE,overwrite:'auto'});}
}});
// keep the bar in view when keyboard focus lands in it
hdr.addEventListener('focusin',()=>{if(hidden&&MOTION){hidden=false;gsap.to(hdr,{yPercent:0,duration:.4,ease:EASE,overwrite:'auto'});}});

/* ---------- reveals (run after page scripts have rendered) ---------- */
function reveal(){
  syncSaved();
  if(!MOTION) return;
  if(!isHome){
    gsap.from('.hdr .brand, .hdr .nav a, .hdr-actions > *, .hdr .menu-btn',{y:-14,opacity:0,duration:.8,stagger:.04,ease:EASE,delay:.15,clearProps:'transform,opacity'});
    const pr=$('.phead-r');
    if(pr){
      gsap.fromTo(pr,{clipPath:innerWidth>=900?'inset(0% 0% 0% 100%)':'inset(100% 0% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',duration:1.3,ease:'expo.out',delay:.1,clearProps:'clipPath'});
      const img=$('img',pr); img&&gsap.from(img,{scale:1.18,duration:1.6,ease:'expo.out',delay:.1});
      gsap.from($$('.pnums div, .figcap, .big, address',pr),{y:30,opacity:0,duration:.9,stagger:.06,ease:EASE,delay:.45,clearProps:'transform,opacity'});
    }
    gsap.from($$('.phead-l .kicker, .phead-l .lead, .phead-l .hood-index, .crumbs'),{y:24,opacity:0,duration:.9,stagger:.06,ease:EASE,delay:.35,clearProps:'transform,opacity'});
  }
  $$('[data-split]').forEach(el=>{
    if(!window.SplitText) return gsap.from(el,{y:30,opacity:0,duration:1,ease:EASE,scrollTrigger:{trigger:el,start:'top 88%',once:true}});
    SplitText.create(el,{type:'lines',mask:'lines',autoSplit:true,onSplit:self=>gsap.from(self.lines,{yPercent:105,duration:1.1,stagger:.08,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 90%',once:true}})});
  });
  ScrollTrigger.batch('.rv,.hpanel,.map[data-hoodmap],.c-left,.c-right',{start:'top 90%',once:true,onEnter:b=>gsap.from(b,{y:36,opacity:0,duration:1,stagger:.07,ease:EASE,clearProps:'transform,opacity'})});
  ScrollTrigger.batch('.card',{start:'top 92%',once:true,onEnter:b=>{gsap.from(b,{y:50,opacity:0,duration:1.1,stagger:.08,ease:EASE,clearProps:'transform,opacity'});gsap.from(b.map(c=>$('.card-media img',c)),{scale:1.18,duration:1.6,ease:'expo.out',stagger:.08,clearProps:'transform'});}});
  $$('[data-parallax] img').forEach(img=>gsap.fromTo(img,{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:img.parentNode,start:'top bottom',end:'bottom top',scrub:true}}));
  $$('[data-count]').forEach(el=>{
    const end=+el.dataset.count, dec=+(el.dataset.dec||0), o={v:0};
    el.textContent=dec?'0.0':'0';
    gsap.to(o,{v:end,duration:1.6,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 92%',once:true},onUpdate:()=>el.textContent=dec?o.v.toFixed(dec):Math.round(o.v).toLocaleString('en-US')});
  });
  const row=$('#stepRow');
  if(row) gsap.matchMedia().add({desk:'(min-width:900px)',mob:'(max-width:899px)'},ctx=>{
    const els=$$('.step',row);
    gsap.fromTo('#stepFill',ctx.conditions.desk?{scaleX:0,scaleY:1}:{scaleY:0,scaleX:1},{scaleX:1,scaleY:1,ease:'none',scrollTrigger:{trigger:row,start:'top 75%',end:'bottom 60%',scrub:true,onUpdate:s=>els.forEach((el,i)=>el.classList.toggle('on',s.progress>=i/2.4))}});
  });
  $$('svg').forEach(svg=>{
    const rings=$$('.pin-ring',svg); if(!rings.length) return;
    const pulse=gsap.fromTo(rings,{scale:1,opacity:.9,transformOrigin:'50% 50%'},{scale:3,opacity:0,duration:2.2,ease:'power2.out',repeat:-1,stagger:{each:.35,repeat:-1},paused:true});
    ScrollTrigger.create({trigger:svg,start:'top bottom',end:'bottom top',onToggle:s=>s.isActive?pulse.play():pulse.pause()});
  });
  addEventListener('load',()=>ScrollTrigger.refresh());
  document.fonts&&document.fonts.ready.then(()=>ScrollTrigger.refresh());
}
document.addEventListener('DOMContentLoaded',reveal);
if(!MOTION) syncSaved();

window.HR={heroEnd:innerHeight*3,D,$,$$,fmt,esc,MOTION,G,EASE,lenis,goTo,home,hood,agent,post,TYPE,baths,listed,payment,saved,tours,syncSaved,card,roll,calcHTML,initCalc,mapSVG,hoodMap,demoForm,DAYS,MONTHS,parseDay,isoDay,longDate};
})();
