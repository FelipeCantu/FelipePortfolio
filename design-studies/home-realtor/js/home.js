/* Home page: the pinned crossing, neighborhood map, quotes. */
(function(){
const {$,$$,MOTION,G,EASE,goTo,hoodMap}=HR;

hoodMap($('#hoods'));

// "Estimate the payment" carries the featured price into the calculator
$$('[data-price]').forEach(a=>a.addEventListener('click',e=>{
  e.preventDefault(); const c=$('#calc [data-calc]'); c&&c._calc&&c._calc.setPrice(+a.dataset.price); goTo('#calc');
}));

/* ---------- quotes ---------- */
const qs=$$('.q'), dots=$$('#qDots button'); let qi=0, qCall=null;
function showQ(i){
  const prev=qs[qi]; qi=i;
  dots.forEach((d,j)=>d.setAttribute('aria-pressed',j===i));
  if(MOTION&&prev!==qs[i]){
    gsap.to(prev,{autoAlpha:0,y:-20,duration:.5,ease:'power2.in',onComplete:()=>prev.classList.remove('on')});
    qs[i].classList.add('on'); gsap.fromTo(qs[i],{autoAlpha:0,y:24},{autoAlpha:1,y:0,duration:.9,ease:EASE,delay:.25});
  } else qs.forEach((q,j)=>q.classList.toggle('on',j===i));
  if(qCall) qCall.restart(true);
}
dots.forEach((d,i)=>d.addEventListener('click',()=>showQ(i)));

if(!MOTION) return;

/* ---------- hero: intro, signature scrub, idle ---------- */
const house=$('#house'), hf=$('#houseFloat'), hs=$('#houseShadow'), feat=$('#feat'), panel=$('#panel'), h1=$('#heroTitle');
const mm2=gsap.matchMedia();
const fontsReady=Promise.race([document.fonts?document.fonts.ready:Promise.resolve(),new Promise(r=>setTimeout(r,800))]);
fontsReady.then(()=>{
  const split=window.SplitText?SplitText.create(h1,{type:'lines',mask:'lines',linesClass:'ln'}):null;
  gsap.set([h1,'#heroCta','#heroTag'],{visibility:'visible'});
  const intro=gsap.timeline({defaults:{ease:'expo.out'}});
  mm2.add({desk:'(min-width:900px)',mob:'(max-width:899px)'},ctx=>{
    const desk=ctx.conditions.desk;
    const from=desk?'inset(0% 0% 0% 100%)':'inset(100% 0% 0% 0%)', to=desk?'inset(0% 0% 0% 48.7%)':'inset(60% 0% 0% 0%)';
    intro.fromTo(panel,{clipPath:from},{clipPath:to,duration:1.3},0)
         .from(house,{xPercent:desk?18:0,yPercent:desk?0:12,opacity:0,duration:1.4},.15)
         .from('.hdr .brand, .hdr .nav a, .menu-btn',{y:-16,opacity:0,duration:.9,stagger:.05},.25);
    if(split) intro.from(split.lines,{yPercent:105,duration:1.1,stagger:.08},.3); else intro.from(h1,{opacity:0,y:30,duration:1},.3);
    intro.from(['#heroCta','#heroTag'],{y:20,opacity:0,duration:.9,stagger:.08},.7)
         .fromTo('#cue',{yPercent:-100},{yPercent:100,duration:1.6,ease:'power2.inOut',repeat:-1,repeatDelay:.6},1.2);

    // signature: the house crosses the line and the featured home assembles around it
    const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'.hero',start:'top top',end:desk?'+=130%':'+=95%',pin:true,scrub:.8,invalidateOnRefresh:true,anticipatePin:1}});
    const hx=()=>innerWidth/2-(house.offsetLeft+house.offsetWidth/2);
    const hy=()=>innerHeight*(desk?.5:.53)-(house.offsetTop+house.offsetHeight/2);
    tl.to(panel,{clipPath:'inset(0% 0% 0% 0%)',duration:.5},0)
      .to(h1,{x:desk?-80:0,y:desk?0:-60,opacity:0,duration:.32},0)
      .to(['#heroCta','#heroTag','.scroll-cue'],{opacity:0,y:20,duration:.06},0)
      .to(house,{x:hx,y:hy,scale:desk?.88:.92,duration:.62,ease:'power2.inOut'},.04)
      .set(feat,{visibility:'visible'},.42)
      .from('.feat-head > *',{yPercent:60,opacity:0,duration:.25,stagger:.05},.44)
      .from('.feat-cta > *',{y:24,opacity:0,duration:.22,stagger:.05},.5)
      .from('.feat-specs',{opacity:0,duration:.15},.46)
      .from('.feat-specs div',{y:30,opacity:0,duration:.22,stagger:.04},.52)
      .to({},{duration:.25});
    return ()=>{};
  });
  ScrollTrigger.refresh();
  // arriving at /#calc etc.: jump once the pin spacing exists
  if(location.hash&&$(location.hash)) requestAnimationFrame(()=>goTo(location.hash,{immediate:true}));
});

// idle: the house breathes and leans toward the pointer, only while the hero is on screen
let heroOn=true, px=0, py=0, lx=0, ly=0;
ScrollTrigger.create({trigger:'.hero',start:'top bottom',end:'bottom top',onToggle:s=>heroOn=s.isActive});
if(matchMedia('(pointer:fine)').matches){
  $('.hero').addEventListener('pointermove',e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5;});
  $('.hero').addEventListener('pointerleave',()=>{px=0;py=0;});
}
const setX=gsap.quickSetter(hf,'x','px'), setY=gsap.quickSetter(hf,'y','px'), setR=gsap.quickSetter(hf,'rotation','deg'), setS=gsap.quickSetter(hs,'scaleX');
gsap.ticker.add(t=>{
  if(!heroOn) return;
  lx+=(px-lx)*.06; ly+=(py-ly)*.06;
  const f=Math.sin(t*1.2);
  setX(lx*-18); setY(f*4+ly*-8); setR(lx*-.6); setS(1-f*.04);
});

// quotes rotate while visible
qCall=gsap.delayedCall(5.5,()=>showQ((qi+1)%qs.length)).pause();
ScrollTrigger.create({trigger:'#qStage',start:'top bottom',end:'bottom top',onToggle:s=>s.isActive?qCall.restart(true):qCall.pause()});
})();
