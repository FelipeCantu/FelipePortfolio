/* ModeSavvy home: the film, the silk intro and scroll scene, the hems, rail filter and the pinned sideways rail. */
(function(){
'use strict';
const MS=window.MS, {$,$$,D,reduce}=MS, html=document.documentElement;

/* ---------- rail filter (deep-links into the shop) ---------- */
const chips=$$('.match .chip'), cards=$$('#track .card'), countEl=$('#count'), more=$('#railMore');
const total=cards.length, track=$('#track');
let filterRun=0;
function applyFilter(f){
  const state=MS.motion&&window.Flip&&!reduce?Flip.getState(cards):null;
  const run=++filterRun, w=track.offsetWidth, h=track.offsetHeight;
  let shown=0;
  cards.forEach(c=>{const on=f==='all'||c.dataset.occ.split(' ').includes(f);c.classList.toggle('is-hidden',!on);if(on)shown++;});
  const occ=D.occasions.find(o=>o.id===f);
  countEl.textContent=f==='all'?`Showing all ${total} dresses`:`Showing ${shown} of ${total} dresses`;
  more.href=f==='all'?'/shop':'/shop?occasion='+f;
  more.querySelectorAll('.roll span').forEach(s=>s.textContent=f==='all'?'Shop all dresses':`Shop ${occ.name.toLowerCase()} dresses`);
  /* Flip lifts the cards out of the flow while they move, so hold the rail open or it collapses and hides them */
  if(state){track.style.minWidth=w+'px';track.style.minHeight=h+'px';
    Flip.from(state,{duration:.8,ease:'power3.inOut',scale:true,absolute:true,
    onEnter:els=>gsap.fromTo(els,{opacity:0,scale:.9},{opacity:1,scale:1,duration:.7,ease:'power3.out'}),
    onLeave:els=>gsap.to(els,{opacity:0,scale:.9,duration:.4}),
    onComplete:()=>{if(run!==filterRun)return;track.style.minWidth=track.style.minHeight='';ScrollTrigger.refresh();}});}
  else if(window.ScrollTrigger) ScrollTrigger.refresh();
}
chips.forEach(b=>b.addEventListener('click',()=>{
  if(b.getAttribute('aria-pressed')==='true')return;
  chips.forEach(x=>x.setAttribute('aria-pressed',x===b));applyFilter(b.dataset.f);
}));

/* ---------- the film: picked by screen shape, never loaded under reduced motion ---------- */
const video=$('#filmVideo'), filmBtn=$('#filmBtn');
let filmWanted=true, filmSeen=true;
function playFilm(){if(filmWanted&&filmSeen&&!document.hidden)video.play().catch(()=>{});else video.pause();}
if(!reduce){
  video.src=matchMedia('(max-aspect-ratio: 1/1)').matches?video.dataset.tall:video.dataset.wide;
  video.addEventListener('playing',()=>{video.classList.add('on');filmBtn.hidden=false;},{once:true});
  filmBtn.addEventListener('click',()=>{filmWanted=!filmWanted;playFilm();
    filmBtn.classList.toggle('is-paused',!filmWanted);filmBtn.setAttribute('aria-label',filmWanted?'Pause the film':'Play the film');});
  new IntersectionObserver(e=>{filmSeen=e[0].isIntersecting;playFilm();}).observe($('#film'));
  document.addEventListener('visibilitychange',playFilm);
  playFilm();
}

if(!MS.motion){html.classList.remove('stage','intro');return;}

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

/* ---------- the silk ---------- */
const silk=html.classList.contains('stage')?MS.makeSilk($('#silk')):null;
if(!silk)html.classList.remove('stage','intro');
MS.live=true;
const {clamp,interpolate}=gsap.utils, h1=$('.hero h1'), heroCta=$('.hero-cta');
const upright=()=>innerWidth/innerHeight<1;

/* Ribbon poses: nine points of [x, y, half width, twist, depth]. x is in screen widths, everything else in
   screen heights. The scroll blends from one pose to the next, so the same ribbon crosses every section. */
const WIDE={
  off:    [[-.5,1.3,.05,0,0],[-.35,1.3,.05,.4,0],[-.2,1.32,.05,.8,0],[0,1.34,.05,.4,0],[.3,1.34,.05,0,0],[.6,1.34,.05,.4,0],[.9,1.34,.05,.8,0],[1.2,1.3,.05,.4,0],[1.5,1.2,.05,0,0]],
  hero:   [[-.12,.80,.07,.2,0],[.04,.93,.085,.5,.05],[.22,.96,.06,1.0,.1],[.42,.89,.075,.5,.05],[.62,.90,.095,.1,0],[.80,.97,.075,.7,-.08],[.90,.86,.05,1.25,-.2],[.79,.80,.06,.8,.12],[1.14,.62,.12,.2,.2]],
  sweep:  [[-.25,1.05,.42,.1,0],[-.05,.98,.46,.25,.05],[.13,.88,.48,.4,.1],[.31,.74,.46,.3,.05],[.50,.60,.44,.1,0],[.68,.48,.44,.3,0],[.86,.33,.46,.4,.05],[1.05,.18,.48,.2,.1],[1.28,.02,.46,.1,.1]],
  land:   [[-.14,.98,.10,.2,0],[.02,.93,.11,.5,.05],[.17,.95,.08,1.0,.1],[.34,.99,.09,.5,.05],[.52,.93,.12,.1,0],[.68,.84,.115,.45,0],[.82,.88,.075,1.1,.05],[.95,.80,.09,.6,.1],[1.14,.50,.13,.1,.1]],
  drape: [[-.16,-.34,.10,.2,0],[.30,-.24,.11,.5,.05],[.72,-.06,.10,1.0,.1],[.97,.18,.10,.6,.05],[.92,.48,.12,.1,0],[.68,.68,.11,.6,0],[.60,.88,.07,1.2,.1],[.78,1.0,.09,.6,.1],[1.14,1.02,.12,.1,.1]],
  rail:   [[-.12,.20,.05,.2,0],[.06,.10,.07,.6,.05],[.24,.12,.08,1.0,.1],[.40,.30,.09,.5,.05],[.52,.56,.10,.1,0],[.66,.80,.11,.5,0],[.80,.90,.08,1.1,.05],[.94,.82,.09,.6,.1],[1.14,.70,.12,.1,.1]],
  rail2: [[-.12,.03,.06,.2,0],[.08,.10,.08,.6,.05],[.26,.05,.07,1.1,.1],[.44,.10,.09,.5,.05],[.60,.10,.10,.1,0],[.73,.36,.11,.5,0],[.83,.76,.08,1.1,.05],[.95,.94,.09,.6,.1],[1.14,.80,.12,.1,.1]],
  end:    [[-.12,1.3,.1,.2,0],[.05,1.28,.1,.6,0],[.2,1.3,.1,1,0],[.36,1.3,.1,.5,0],[.52,1.28,.1,.1,0],[.66,1.3,.1,.5,0],[.8,1.3,.1,1,0],[.94,1.3,.1,.6,0],[1.14,1.3,.1,.1,0]]
};
/* upright screens: the same journey with slimmer cloth, kept off faces and small text */
const slim=(p,k)=>p.map(a=>[a[0],a[1],a[2]*k,a[3],a[4]*k]);
const TALL={
  off:slim(WIDE.off,.6),
  hero: [[-.3,.90,.04,.2,0],[-.08,.955,.045,.5,.03],[.16,.975,.03,1.05,.05],[.40,.94,.04,.5,.03],[.64,.955,.05,.1,0],[.84,.985,.04,.7,-.04],[.95,.93,.028,1.2,-.1],[.80,.895,.034,.8,.06],[1.3,.80,.06,.2,.1]],
  sweep:  WIDE.sweep,
  land:   [[-.4,.40,.05,.2,0],[-.16,.47,.06,.5,.03],[.04,.55,.045,1.05,.05],[.12,.66,.05,.5,.03],[.34,.735,.055,.1,0],[.62,.72,.05,.5,0],[.86,.69,.036,1.1,.03],[1.04,.62,.045,.6,.05],[1.4,.50,.07,.1,.05]],
  drape: [[-.4,-.3,.05,.2,0],[.2,-.2,.055,.5,.03],[.80,-.04,.045,1.0,.05],[1.06,.20,.05,.5,.03],[.88,.44,.06,.1,0],[.84,.64,.055,.6,0],[1.04,.80,.035,1.2,.05],[.96,.98,.045,.6,.05],[1.4,1.1,.06,.1,.05]],
  rail:   slim(WIDE.rail,.5), rail2:slim(WIDE.rail2,.5), end:slim(WIDE.end,.5)
};
const mix=(a,b,t)=>a.map((p,i)=>p.map((v,j)=>v+(b[i][j]-v)*t));
const smooth=t=>t*t*(3-2*t);

if(silk){
  const act=$('#act'), clip=$('#filmClip'), move=$('#filmMove'), slot=$('.stage .welcome-photo .frame');
  const welcome=$('.act .welcome'), mark=$('#introMark'), markText=mark.firstElementChild;
  /* open: size of the dress opening; slit: how far it has parted; film: how far the picture has settled;
     ribbon: 0 off screen, 1 following the scroll */
  const S={open:1,slit:0,film:0,ribbon:0,pull:.10,sheet:html.classList.contains('intro'),p:0};
  let W=1,Hh=1,keys=[],box={x:0,y:0,w:1,h:1},first=true;

  function measure(){
    W=act.clientWidth;Hh=$('#film').clientHeight;silk.size();
    const copy=$('.act-copy').getBoundingClientRect(), r=slot.getBoundingClientRect();
    box={x:r.left-copy.left,y:r.top-copy.top,w:r.width,h:r.height};
    const y=el=>el.getBoundingClientRect().top+scrollY, end=y(act)+act.offsetHeight-Hh, rail=ScrollTrigger.getById('rail');
    const P=upright()?TALL:WIDE, a=rail?rail.start:y($('.match')), b=rail?rail.end:a+$('.match').offsetHeight-Hh;
    keys=[[0,P.hero],[end*.08,P.hero],[end*.46,P.sweep],[end*.84,P.land],[end,P.land],[y($('.wardrobe'))+Hh*.12,P.drape],[y($('.wardrobe'))+Hh*.45,P.drape],[a,P.rail],[Math.max(b,a+1),P.rail2],[b+Hh*.8,P.end]];
    place();
  }
  function poseAt(y){
    let i=1;while(i<keys.length-1&&y>keys[i][0])i++;
    const [y0,a]=keys[i-1],[y1,b]=keys[i];
    if(y>=keys[keys.length-1][0])return null;
    return mix(a,b,smooth(clamp(0,1,(y-y0)/Math.max(1,y1-y0))));
  }
  /* the film: full screen at first, then cut down to the photo frame of the next section */
  function place(){
    const e=smooth(clamp(0,1,(S.p-.2)/.56)), up=upright(), fx=up?.5:.35, fy=up?.42:.48;
    const r=parseFloat(getComputedStyle(slot).borderTopLeftRadius)||24;
    const L=box.x*e,T=box.y*e,R=(W-box.x-box.w)*e,B=(Hh-box.y-box.h)*e;
    clip.style.clipPath=e>0?`inset(${T.toFixed(1)}px ${R.toFixed(1)}px ${B.toFixed(1)}px ${L.toFixed(1)}px round ${(r*Math.min(1,e*3)).toFixed(1)}px)`:'none';
    clip.style.setProperty('--scrim',(1-clamp(0,1,(S.p-.06)/.3)).toFixed(3));
    const s1=Math.max(box.h/Hh*1.06,box.w/(W*(up?.98:.66)));
    /* during the intro the picture starts small and centred, so she stands inside the dress, then grows with it */
    const o=S.sheet?S.open:99, g=smooth(clamp(0,1,(o-1)/.6)), k=1-smooth(clamp(0,1,(o-1.3)/2.2));
    const s=interpolate(interpolate(up?.8:.74,1+.07*(1-S.film),g),s1,e), ox=W*(.5-fx)*k, oy=Hh*.05*k;
    const cx=interpolate(fx*W,box.x+box.w/2,e), cy=interpolate(fy*Hh,box.y+box.h/2,e);
    let tx=cx-fx*W*s+ox, ty=cy-fy*Hh*s+oy;
    if(k===0){tx=clamp(L+(W-L-R)-W*s,L,tx);ty=clamp(T+(Hh-T-B)-Hh*s,T,ty);}
    move.style.transform=`translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
  }

  gsap.ticker.add(t=>{
    let sheet=null,pose=null;
    if(S.sheet){const k=Hh*(upright()?.50:.62)/300*S.open;sheet={cx:W/2,cy:Hh*.5+k*55/S.open,kx:k*S.slit,ky:k*(.7+.3*S.slit),pull:S.pull};}
    if(S.ribbon>0){pose=poseAt(scrollY);if(pose&&S.ribbon<1)pose=mix((upright()?TALL:WIDE).off,pose,S.ribbon);}
    silk.render(t,sheet,pose);
    if(first){first=false;html.classList.add('silk-on');}
  });

  const topBar=()=>html.classList.toggle('at-top',scrollY<=80);
  addEventListener('scroll',topBar,{passive:true});topBar();

  /* scroll scene */
  const head=$('.welcome h2'), text=[...$('.welcome-text').children];
  const scene=gsap.timeline({paused:true,defaults:{ease:'none'}});
  scene.to({}, {duration:1},0)
    .to('.hero-copy',{y:()=>-innerHeight*.16,autoAlpha:0,duration:.2,ease:'power1.in'},.03)
    .to(filmBtn,{autoAlpha:0,duration:.06},.03)
    .set(welcome,{visibility:'visible'},.44)
    .from('.act .cap',{autoAlpha:0,y:14,duration:.08,ease:'power2.out'},.78);
  document.fonts.ready.then(()=>{
    let lines;
    SplitText.create(head,{type:'lines',mask:'lines',linesClass:'ln',autoSplit:true,onSplit(self){
      if(lines){scene.remove(lines);lines.kill();}
      lines=gsap.from(self.lines,{yPercent:112,duration:.2,stagger:.045,ease:'power3.out'});scene.add(lines,.5);
      scene.progress(0).progress(S.p);return lines;}});
    scene.from(text,{y:36,autoAlpha:0,duration:.16,stagger:.035,ease:'power2.out'},.66);
    scene.progress(0).progress(S.p);
  });
  ScrollTrigger.create({trigger:act,start:'top top',end:'bottom bottom',onUpdate:s=>{S.p=s.progress;scene.progress(S.p);place();},
    onRefresh:s=>{S.p=s.progress;scene.progress(S.p);}});
  ScrollTrigger.addEventListener('refresh',measure);
  measure();

  /* intro */
  document.fonts.ready.then(()=>{
    const split=SplitText.create(h1,{type:'lines',mask:'lines',linesClass:'ln'});
    const settle=gsap.timeline({defaults:{ease:'expo.out'},onComplete:()=>split.revert()})
      .to(S,{ribbon:1,duration:2.6,ease:'power3.out'},0)
      .from(split.lines,{yPercent:110,duration:1.4,stagger:.07},.35)
      .from(heroCta.children,{y:24,autoAlpha:0,duration:1.1,stagger:.08},.8);
    html.classList.add('go');
    const quick=!html.classList.contains('intro')||scrollY>40;
    if(quick){
      S.sheet=false;S.film=1;html.classList.remove('intro');place();
      if(scrollY>40)settle.progress(1);
      return;
    }
    settle.pause();
    MS.lenis&&MS.lenis.stop();
    const nav=$('#nav'), logo=$('#nav .logo');
    gsap.set(mark,{autoAlpha:1,xPercent:-50,yPercent:-50,x:0,y:0,transform:'translate(-50%,-50%)'});
    gsap.set(markText,{clipPath:'inset(0% 100% 0% 0%)'});
    const fly=()=>{const a=mark.getBoundingClientRect(),b=logo.getBoundingClientRect(),k=parseFloat(getComputedStyle(logo).fontSize)/parseFloat(getComputedStyle(mark).fontSize);
      return {k,x:b.left+2+a.width*k/2-(a.left+a.width/2),y:b.top+b.height/2+3-(a.top+a.height/2)};};
    let to;
    const tl=gsap.timeline({onComplete:done});
    tl.to(S,{slit:1,duration:1.5,ease:'expo.inOut'},.15)
      .to(markText,{clipPath:'inset(0% 0% 0% 0%)',duration:1.5,ease:'power2.inOut'},.55)
      .add(()=>{to=fly();gsap.set(logo,{autoAlpha:0});},2.35)
      .to(S,{open:15,duration:1.55,ease:'power3.in',onUpdate:place},2.2)
      .to(S,{pull:.34,duration:1.55,ease:'power2.in'},2.2)
      .to(S,{film:1,duration:1.7,ease:'power2.out',onUpdate:place},3)
      .to(mark,{x:()=>fly().x,y:()=>fly().y,scale:()=>fly().k,duration:1.25,ease:'power3.inOut'},2.55)
      .to(nav,{opacity:1,duration:.6,ease:'none'},3.2)
      .set(S,{sheet:false},3.76)
      .add(()=>settle.play(),3.1);
    const hurry=()=>tl.timeScale(4);
    ['wheel','touchstart','pointerdown','keydown'].forEach(n=>addEventListener(n,hurry,{once:true,passive:true}));
    function done(){
      ['wheel','touchstart','pointerdown','keydown'].forEach(n=>removeEventListener(n,hurry));
      gsap.set(logo,{clearProps:'all'});gsap.set(nav,{clearProps:'opacity'});mark.remove();
      html.classList.remove('intro');MS.lenis&&MS.lenis.start();
      try{sessionStorage.setItem('modesavvy-intro','1');}catch(e){}
      ScrollTrigger.refresh();
    }
  });
}else if(reduce)html.classList.add('go');
else{
  /* no WebGL: the film with the SVG hem rising over it */
  document.fonts.ready.then(()=>{
    const split=SplitText.create(h1,{type:'lines',mask:'lines',linesClass:'ln'});
    gsap.timeline({defaults:{ease:'expo.out'}})
      .to(H,{lift:0,duration:2.2,ease:'elastic.out(1,.55)'},.15)
      .from(split.lines,{yPercent:110,duration:1.4,stagger:.07},.25)
      .from(heroCta.children,{y:24,opacity:0,duration:1.1,stagger:.08},.75);
    html.classList.add('go');
  });
  gsap.to('.hero-copy',{yPercent:-22,opacity:0,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'65% top',scrub:true}});
}
if(!reduce)$$('[data-draw]').forEach((p,i)=>{
  const len=p.getTotalLength(); gsap.set(p,{strokeDasharray:len,strokeDashoffset:len});
  gsap.to(p,{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:'.curves',start:'top 85%',end:'bottom 30%',scrub:1+i*.4}});
});

/* ---------- shop rail: pinned sideways on desktop ---------- */
gsap.matchMedia().add({desk:'(min-width: 900px)',motion:'(prefers-reduced-motion: no-preference)'},ctx=>{
  const {desk,motion}=ctx.conditions;
  if(!desk||!motion)return;
  const rail=$('#rail'), bar=$('#bar');
  const dist=()=>Math.max(0,track.scrollWidth-(rail.clientWidth-parseFloat(getComputedStyle(rail).paddingLeft)));
  gsap.to(track,{x:()=>-dist(),ease:'none',scrollTrigger:{id:'rail',trigger:'.match',start:'top top',end:()=>'+='+Math.max(dist(),innerHeight*.4),pin:true,scrub:1,invalidateOnRefresh:true,
    onUpdate:s=>gsap.set(bar,{scaleX:s.progress})}});
  gsap.from('#track .card',{x:120,opacity:0,duration:1.3,stagger:.07,scrollTrigger:{trigger:'.match',start:'top 70%',once:true}});
});
})();
