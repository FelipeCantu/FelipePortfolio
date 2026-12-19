/* ModeSavvy home: hero intro, the two big hems, rail filter and the pinned sideways rail. */
(function(){
'use strict';
const MS=window.MS, {$,$$,D,reduce}=MS, html=document.documentElement;

/* ---------- rail filter (deep-links into the shop) ---------- */
const chips=$$('.match .chip'), cards=$$('#track .card'), countEl=$('#count'), more=$('#railMore');
const total=cards.length;
function applyFilter(f){
  const state=MS.motion&&window.Flip&&!reduce?Flip.getState(cards):null;
  let shown=0;
  cards.forEach(c=>{const on=f==='all'||c.dataset.occ.split(' ').includes(f);c.classList.toggle('is-hidden',!on);if(on)shown++;});
  const occ=D.occasions.find(o=>o.id===f);
  countEl.textContent=f==='all'?`Showing all ${total} dresses`:`Showing ${shown} of ${total} dresses`;
  more.href=f==='all'?'/shop':'/shop?occasion='+f;
  more.querySelectorAll('.roll span').forEach(s=>s.textContent=f==='all'?'Shop all dresses':`Shop ${occ.name.toLowerCase()} dresses`);
  if(state){Flip.from(state,{duration:.8,ease:'power3.inOut',scale:true,absolute:true,
    onEnter:els=>gsap.fromTo(els,{opacity:0,scale:.9},{opacity:1,scale:1,duration:.7,ease:'power3.out'}),
    onLeave:els=>gsap.to(els,{opacity:0,scale:.9,duration:.4}),
    onComplete:()=>ScrollTrigger.refresh()});}
  else if(window.ScrollTrigger) ScrollTrigger.refresh();
}
chips.forEach(b=>b.addEventListener('click',()=>{
  if(b.getAttribute('aria-pressed')==='true')return;
  chips.forEach(x=>x.setAttribute('aria-pressed',x===b));applyFilter(b.dataset.f);
}));

if(!MS.motion)return;

/* ---------- the hem driver: one input (scroll velocity + time) shapes every curve ---------- */
const H=MS.H; H.lift=reduce?0:-210;
const p1c=$('#hem1c'), p1b=$('#hem1b'), p2=$('#hem2b');
const f=n=>n.toFixed(1);
MS.addHem($('.welcome'),()=>{
  const t=H.t, s=i=>Math.sin(t*.55+i*1.9), L=H.lift+H.vel*1.6;
  const y0=420+10*s(0)-L*.35, c1=330+18*s(1)-L, c2=150+14*s(2)-L*.9, y3=70+9*s(3)-L*.45;
  const b0=380+10*s(4)+L*.12, b1=400+14*s(5)+L*.22, b2=690+8*s(6)+Math.min(L,0)*.1, b3=600+8*s(7)+L*.1;
  p1c.setAttribute('d',`M0 ${f(y0)} C380 ${f(c1)} 940 ${f(c2)} 1440 ${f(y3)} L1440 ${f(b0)} C1080 ${f(b1)} 600 ${f(b2)} 0 ${f(b3)} Z`);
  p1b.setAttribute('d',`M0 ${f(b3)} C600 ${f(b2)} 1080 ${f(b1)} 1440 ${f(b0)} L1440 721 L0 721 Z`);
});
MS.addHem($('.wardrobe'),()=>{
  const t=H.t, s=i=>Math.sin(t*.55+i*1.9), V=Math.min(H.vel*.6,48);
  p2.setAttribute('d',`M0 0 H1440 V${f(70+8*s(8))} C1240 ${f(90+10*s(9)+V*.4)} 1060 ${f(290+8*s(10)+V)} 820 ${f(280+8*s(11)+V)} C520 ${f(270+8*s(12)+V)} 200 ${f(120+10*s(13))} 0 ${f(90+8*s(14))} Z`);
});

/* ---------- intro ---------- */
const heroImg=$('.hero-media img'), h1=$('.hero h1'), heroCta=$('.hero-cta');
if(reduce)html.classList.add('go');
else{
  document.fonts.ready.then(()=>{
    const split=SplitText.create(h1,{type:'lines',mask:'lines',linesClass:'ln'});
    gsap.timeline({defaults:{ease:'expo.out'}})
      .fromTo(heroImg,{scale:1.16},{scale:1.03,duration:2.6},0)
      .to(H,{lift:0,duration:2.2,ease:'elastic.out(1,.55)'},.15)
      .from(split.lines,{yPercent:110,duration:1.4,stagger:.07},.25)
      .from(heroCta.children,{y:24,opacity:0,duration:1.1,stagger:.08},.75);
    html.classList.add('go');
  });
  gsap.to(heroImg,{yPercent:14,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  gsap.to('.hero-copy',{yPercent:-22,opacity:0,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'65% top',scrub:true}});
  $$('[data-draw]').forEach((p,i)=>{
    const len=p.getTotalLength(); gsap.set(p,{strokeDasharray:len,strokeDashoffset:len});
    gsap.to(p,{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:'.curves',start:'top 85%',end:'bottom 30%',scrub:1+i*.4}});
  });
}

/* ---------- shop rail: pinned sideways on desktop ---------- */
gsap.matchMedia().add({desk:'(min-width: 900px)',motion:'(prefers-reduced-motion: no-preference)'},ctx=>{
  const {desk,motion}=ctx.conditions;
  if(!desk||!motion)return;
  const track=$('#track'), rail=$('#rail'), bar=$('#bar');
  const dist=()=>Math.max(0,track.scrollWidth-rail.clientWidth);
  gsap.to(track,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:'.match',start:'top top',end:()=>'+='+Math.max(dist(),innerHeight*.4),pin:true,scrub:1,invalidateOnRefresh:true,
    onUpdate:s=>gsap.set(bar,{scaleX:s.progress})}});
  gsap.from('#track .card',{x:120,opacity:0,duration:1.3,stagger:.07,scrollTrigger:{trigger:'.match',start:'top 70%',once:true}});
});
})();
