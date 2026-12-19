/* ModeSavvy shared behaviour: bag (localStorage), toast, menu, newsletter, smooth scroll, hems and reveals.
   Content never depends on this file to be visible. */
(function(){
'use strict';
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const html=document.documentElement;
const D=window.MS_DATA;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const MS=window.MS={$,$$,D,reduce,lenis:null,motion:false,H:{t:0,vel:0}};

/* ---------- bag store ---------- */
const KEY='modesavvy-bag-v1';
const subs=[];
function read(){try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v.filter(x=>D.byId(x.id)&&D.sizes.includes(x.size)&&x.qty>0):[];}catch(e){return [];}}
function write(items){try{localStorage.setItem(KEY,JSON.stringify(items));}catch(e){} MS.bag._items=items; notify();}
function notify(){subs.forEach(f=>f(MS.bag.items()));updateBadge();}
MS.bag={
  _items:read(),
  items(){return this._items.map(x=>({...x}));},
  count(){return this._items.reduce((n,x)=>n+x.qty,0);},
  subtotal(){return this._items.reduce((n,x)=>n+D.byId(x.id).price*x.qty,0);},
  add(id,size,qty=1){const it=this.items();const f=it.find(x=>x.id===id&&x.size===size);if(f)f.qty=Math.min(9,f.qty+qty);else it.push({id,size,qty});write(it);},
  setQty(i,q){const it=this.items();if(!it[i])return;it[i].qty=Math.max(1,Math.min(9,q));write(it);},
  setSize(i,size){const it=this.items();if(!it[i])return;const dup=it.findIndex((x,j)=>j!==i&&x.id===it[i].id&&x.size===size);
    if(dup>-1){it[dup].qty=Math.min(9,it[dup].qty+it[i].qty);it.splice(i,1);}else it[i].size=size;write(it);},
  remove(i){const it=this.items();const [gone]=it.splice(i,1);write(it);return gone;},
  insert(i,item){const it=this.items();it.splice(i,0,item);write(it);},
  clear(){write([]);},
  on(f){subs.push(f);}
};
addEventListener('storage',e=>{if(e.key===KEY){MS.bag._items=read();notify();}});

const bagBtn=$('#bagBtn'), bagCount=$('#bagCount');
function updateBadge(bump){
  if(!bagCount)return;
  const n=MS.bag.count();
  bagCount.textContent=n;bagCount.dataset.n=n;
  bagBtn.setAttribute('aria-label',n?`Bag, ${n} item${n>1?'s':''}`:'Bag, empty');
  if(bump&&window.gsap&&!reduce)gsap.fromTo(bagCount,{scale:1.8},{scale:1,duration:.6,ease:'back.out(3)'});
}
updateBadge();

/* ---------- toast ---------- */
const toast=$('#toast');let tt;
MS.say=function(msg,link){
  if(!toast)return;
  toast.textContent='';
  const s=document.createElement('span');s.textContent=msg;toast.append(s);
  if(link){const a=document.createElement(link.href?'a':'button');if(link.href)a.href=link.href;else{a.type='button';a.className='toast-btn';a.addEventListener('click',()=>{toast.classList.remove('show');link.action();});}a.textContent=link.label;toast.append(a);}
  toast.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('show'),link?4200:3000);
};

document.addEventListener('click',e=>{
  const a=e.target.closest('[data-add]');
  if(a&&a.dataset.size){
    const p=D.byId(a.dataset.add);if(!p)return;
    MS.bag.add(p.id,a.dataset.size);updateBadge(true);
    MS.say(`${p.name}, size ${a.dataset.size}, is in your bag.`,{href:'/bag',label:'View bag'});return;
  }
  const s=e.target.closest('[data-say]');
  if(s)MS.say(s.dataset.say);
});

/* ---------- newsletter (any form[data-news]) ---------- */
$$('form[data-news]').forEach(f=>f.addEventListener('submit',e=>{
  e.preventDefault();const v=f.querySelector('input[type=email]').value.trim(), m=$('#'+f.dataset.news);
  m.textContent=/^\S+@\S+\.\S+$/.test(v)?'Thank you. This is a demo site, so nothing was sent or saved.':'Please enter an email address, like ana@example.com.';
}));

/* ---------- menu ---------- */
const menuBtn=$('#menuBtn'), sheet=$('#sheet');let sheetT;
function menu(open){clearTimeout(sheetT);
  if(open){sheet.hidden=false;sheet.offsetWidth;}else{sheetT=setTimeout(()=>{sheet.hidden=true;},900);}
  html.classList.toggle('menu-open',open);menuBtn.setAttribute('aria-expanded',open);menuBtn.firstElementChild.textContent=open?'Close':'Menu';
  if(open){sheet.querySelector('a').focus();MS.lenis&&MS.lenis.stop();}else{MS.lenis&&MS.lenis.start();}}
if(menuBtn){
  menuBtn.addEventListener('click',()=>menu(!html.classList.contains('menu-open')));
  sheet.addEventListener('click',e=>{if(e.target.closest('a'))menu(false);});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&html.classList.contains('menu-open')){menu(false);menuBtn.focus();}});
}

/* ---------- motion ---------- */
MS.hems=[];
MS.addHem=function(trigger,draw){MS.hems.push({trigger,draw,on:true});};
if(!window.gsap||!window.ScrollTrigger){html.classList.add('go');return;}
MS.motion=true;
gsap.registerPlugin(ScrollTrigger);
window.SplitText&&gsap.registerPlugin(SplitText);
window.Flip&&gsap.registerPlugin(Flip);
gsap.defaults({ease:'expo.out',duration:1.2});

if(!reduce&&window.Lenis){
  MS.lenis=new Lenis({lerp:.1,anchors:{offset:-90}});
  MS.lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(t=>MS.lenis.raf(t*1000));
  gsap.ticker.lagSmoothing(0);
}

/* nav: hide on the way down, return on the way up */
const nav=$('#nav');
ScrollTrigger.create({start:0,end:'max',onUpdate:self=>{
  if(html.classList.contains('menu-open'))return;
  nav.classList.toggle('is-hidden',self.direction>0&&self.scroll()>innerHeight*.6);
}});

/* page head hem: one driver (scroll velocity + time) shapes it, like the home hems */
const ph=$('#hemPage');
const H=MS.H; H.drop=reduce?1:0;
const f=n=>n.toFixed(1);
if(ph){
  MS.addHem($('.page-head'),()=>{
    const t=H.t, s=i=>Math.sin(t*.55+i*1.9), V=Math.min(H.vel*.5,40), m=H.drop;
    const y0=(34+6*s(0))*m, y1=(46+8*s(1)+V*.3)*m, y2=(128+8*s(2)+V)*m, y3=(132+6*s(3)+V)*m, y4=(118+8*s(4)+V*.8)*m, y5=(54+8*s(5))*m, y6=(40+6*s(6))*m;
    ph.setAttribute('d',`M0 0 H1440 V${f(y0)} C1180 ${f(y1)} 1000 ${f(y2)} 760 ${f(y3)} C480 ${f(y4)} 220 ${f(y5)} 0 ${f(y6)} Z`);
  });
}
function tick(time,dt){
  H.t=time;
  const v=MS.lenis?Math.abs(MS.lenis.velocity):0;
  H.vel+=(Math.min(v,90)-H.vel)*Math.min(1,dt/1000*5);
  MS.hems.forEach(h=>{if(h.on)h.draw(H);});
}
requestAnimationFrame(()=>{
  if(reduce){MS.hems.forEach(h=>h.draw(H));return;}
  MS.hems.forEach(h=>{if(h.trigger)ScrollTrigger.create({trigger:h.trigger,start:'top bottom',end:'bottom top',onToggle:s=>h.on=s.isActive});});
  gsap.ticker.add(tick);
});

/* page intro (not the home page, which has its own) */
const page=document.body.dataset.page;
if(page!=='home'){
  if(reduce||!window.SplitText){html.classList.add('go');}
  else document.fonts.ready.then(()=>{
    const h1=$('.page-head h1');
    const tl=gsap.timeline();
    tl.to(H,{drop:1,duration:2,ease:'elastic.out(1,.5)'},.1);
    if(h1){const sp=SplitText.create(h1,{type:'lines',mask:'lines',linesClass:'ln'});tl.from(sp.lines,{yPercent:110,duration:1.3,stagger:.07,onComplete:()=>sp.revert()},.05);MS.headSplit=sp;}
    tl.from('.page-head [data-intro]',{y:20,opacity:0,duration:1,stagger:.06},.35);
    html.classList.add('go');
  });
}

if(!reduce){
  /* headline lines rise from a mask */
  window.SplitText&&$$('[data-split]').forEach(el=>{
    SplitText.create(el,{type:'lines',mask:'lines',linesClass:'ln',autoSplit:true,onSplit(self){
      return gsap.from(self.lines,{yPercent:110,duration:1.3,stagger:.08,scrollTrigger:{trigger:el,start:'top 88%',once:true}});
    }});
  });
  $$('[data-rise]').forEach(el=>gsap.from(el,{y:34,opacity:0,duration:1.2,scrollTrigger:{trigger:el,start:'top 92%',once:true}}));

  /* photos unveil from a hem-shaped clip, then drift inside their frame */
  $$('[data-unveil]').forEach(fr=>{
    const img=fr.querySelector('img');
    const r=parseFloat(getComputedStyle(fr).borderTopLeftRadius)||0;
    gsap.fromTo(fr,{clipPath:`inset(100% 0% 0% 0% round ${r}px)`},{clipPath:`inset(0% 0% 0% 0% round ${r}px)`,duration:1.6,ease:'expo.inOut',scrollTrigger:{trigger:fr,start:'top 90%',once:true}});
    gsap.fromTo(img,{scale:1.3},{scale:1,duration:2,ease:'expo.out',scrollTrigger:{trigger:fr,start:'top 90%',once:true}});
    if(img.hasAttribute('data-parallax'))gsap.fromTo(img,{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:fr,start:'top bottom',end:'bottom top',scrub:true}});
  });
  $$('[data-pop]').forEach(el=>gsap.from(el,{scale:.4,rotate:-18,opacity:0,duration:1.4,ease:'back.out(1.4)',scrollTrigger:{trigger:el,start:'top 92%',once:true}}));

  /* newsletter field drifts */
  if($('.news'))gsap.fromTo('.news-media img',{yPercent:-8},{yPercent:8,ease:'none',scrollTrigger:{trigger:'.news',start:'top bottom',end:'bottom top',scrub:true}});

  /* footer wordmark: letters settle like fabric */
  const word=$('[data-word]');
  if(word&&window.SplitText){
    const ws=SplitText.create(word,{type:'chars'});
    gsap.from(ws.chars,{yPercent:60,rotate:()=>gsap.utils.random(-14,14),opacity:0,duration:1.6,stagger:.05,ease:'elastic.out(1,.6)',scrollTrigger:{trigger:'footer',start:'top 80%',once:true}});
  }

  /* pointer ring (augments the native cursor) */
  if(matchMedia('(pointer:fine)').matches){
    const ring=$('#ring');
    const xTo=gsap.quickTo(ring,'x',{duration:.45,ease:'power3'}), yTo=gsap.quickTo(ring,'y',{duration:.45,ease:'power3'});
    let shown=false;
    addEventListener('pointermove',e=>{xTo(e.clientX);yTo(e.clientY);if(!shown){shown=true;gsap.set(ring,{x:e.clientX,y:e.clientY});gsap.to(ring,{opacity:1,duration:.4});}},{passive:true});
    document.addEventListener('pointerover',e=>{gsap.to(ring,{scale:e.target.closest('a,button,select,label,.card-media')?1.9:1,duration:.5,ease:'expo.out'});});
    document.addEventListener('pointerleave',()=>gsap.to(ring,{opacity:0,duration:.3}));
  }
}
addEventListener('load',()=>ScrollTrigger.refresh());
})();
