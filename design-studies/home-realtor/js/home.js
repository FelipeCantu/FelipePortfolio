/* Home page: the unlocking, the film in the window, the crossing, the key's path, neighborhood map, quotes. */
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

/* ---------- hero: the film, the pull back through the window, the crossing ---------- */
const root=document.documentElement;
const house=$('#house'), hf=$('#houseFloat'), hs=$('#houseShadow'), feat=$('#feat'), panel=$('#panel'), h1=$('#heroTitle'), h2=$('#heroTitle2');
const film=$('#film'), shade=$('#filmShade'), vid=$('#filmV'), zoom=$('#zoom'), zc=zoom.getContext('2d'), hImg=new Image(), card=$('#contactCard'), lockEl=$('#cLock');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;
// the lit upstairs window in house-hero-2400.webp: glass and white trim, in fractions of the picture
const GLASS={x:1143.5/2400,y:428.5/1210,w:204/2400,h:183/1210}, TRIM={x:1118/2400,y:404/1210,w:255/2400,h:236/1210};
const wide=()=>innerWidth>=900;

const V={w:1,h:1,vw:16,vh:9,base:null,p:0};
// sharp AV1 where the device decodes it in hardware, H.264 everywhere else
async function loadFilm(){
  const m=innerHeight>innerWidth, c=navigator.connection, name=m?'film-m':'film';
  if(m){V.vw=1080;V.vh=1920;} else {V.vw=2560;V.vh=1440;}
  if(c&&c.saveData) return;
  let av1=false;
  try{
    const i=await navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="av01.0.12M.08"',width:V.vw,height:V.vh,bitrate:8e6,framerate:30}});
    av1=i.supported&&i.smooth&&i.powerEfficient;
  }catch(e){}
  vid.src=`video/${name}${av1?'-av1':''}.mp4`; vid.load(); playFilm();
}
const playFilm=()=>{const p=vid.src&&vid.play(); p&&p.catch(()=>{});};
function sizeHero(){
  const st=$('.hero-stage'); V.w=st.clientWidth; V.h=st.clientHeight;
  const d=Math.min(devicePixelRatio||1,wide()?1.5:1.75); zoom.width=Math.round(V.w*d); zoom.height=Math.round(V.h*d); V.d=d;
  V.base={x:house.offsetLeft,y:house.offsetTop,w:house.offsetWidth,h:house.offsetWidth*1210/2400};
  paintHero();
}
// p: 0 = the film fills the screen, 1 = the house stands on the split and the film is one lit window
function paintHero(){
  const p=V.p, b=V.base; if(!b) return;
  const on=p<1;
  root.classList.toggle('on-film',p<.45);
  film.style.visibility=on?'visible':'hidden'; zoom.style.visibility=on&&p>0?'visible':'hidden';
  house.style.visibility=p>.985?'visible':'hidden';
  shade.style.opacity=clamp(1-p*5);
  if(!on){if(!vid.paused) vid.pause(); return;}
  if(vid.paused&&vid.src&&!document.hidden) playFilm();
  const s0=Math.max(V.w/(b.w*GLASS.w),V.h/(b.h*GLASS.h))*1.04, e=p*p*(3-2*p), s=Math.exp(Math.log(s0)*(1-e)), k=Math.pow((s-1)/(s0-1),.55);
  const gx=lerp(b.x+b.w*(GLASS.x+GLASS.w/2),V.w/2,k), gy=lerp(b.y+b.h*(GLASS.y+GLASS.h/2),V.h/2,k);
  const W=b.w*s, H=b.h*s, X=gx-W*(GLASS.x+GLASS.w/2), Y=gy-H*(GLASS.y+GLASS.h/2);
  const g={x:X+W*GLASS.x,y:Y+H*GLASS.y,w:W*GLASS.w,h:H*GLASS.h};
  // the film always covers the part of the glass that is on screen
  const ix=Math.max(0,g.x), iy=Math.max(0,g.y), iw=Math.min(V.w,g.x+g.w)-ix, ih=Math.min(V.h,g.y+g.h)-iy;
  const f=Math.max(iw/V.vw,ih/V.vh);
  vid.style.width=V.vw+'px'; vid.style.height=V.vh+'px';
  vid.style.transform=`translate(${ix+iw/2-V.vw*f/2}px,${iy+ih/2-V.vh*f/2}px) scale(${f})`;
  film.style.clipPath=p>0?`inset(${iy}px ${V.w-ix-iw}px ${V.h-iy-ih}px ${ix}px)`:'none';
  film.style.opacity=1;
  if(p<=0) return;
  const c=zc; c.setTransform(V.d,0,0,V.d,0,0); c.clearRect(0,0,V.w,V.h);
  if(hImg.complete&&hImg.naturalWidth){ // only the visible part of the picture is drawn
    const n=hImg.naturalWidth, m=hImg.naturalHeight, x0=Math.max(0,-X/W), y0=Math.max(0,-Y/H), x1=Math.min(1,(V.w-X)/W), y1=Math.min(1,(V.h-Y)/H);
    if(x1>x0&&y1>y0) c.drawImage(hImg,x0*n,y0*m,(x1-x0)*n,(y1-y0)*m,X+x0*W,Y+y0*H,(x1-x0)*W,(y1-y0)*H);
  }
  // near the glass the photo is soft, so the window is drawn sharp and hands over to the photo further out
  const near=clamp((s-1.5)/2.5), room=clamp((p-.86)/.12);
  if(near>0){
    const t={x:X+W*TRIM.x,y:Y+H*TRIM.y,w:W*TRIM.w,h:H*TRIM.h}, u=t.w/255;
    c.globalAlpha=near;
    const gr=c.createLinearGradient(0,t.y,0,t.y+t.h); gr.addColorStop(0,'#e3e4fb'); gr.addColorStop(.8,'#d9dbf6'); gr.addColorStop(1,'#cfd2f0');
    c.shadowColor='rgba(24,20,70,.45)'; c.shadowBlur=7*u; c.shadowOffsetY=3*u; c.fillStyle=gr; c.fillRect(t.x,t.y,t.w,t.h);
    c.shadowColor='transparent'; c.shadowBlur=0; c.shadowOffsetY=0;
    c.strokeStyle='rgba(60,58,120,.28)'; c.lineWidth=Math.max(.6,.7*u); c.strokeRect(t.x+20*u,t.y+20*u,t.w-40*u,t.h-42*u);
    c.fillStyle='#eceefe'; c.fillRect(t.x-3*u,t.y+t.h-22*u,t.w+6*u,3*u); c.fillStyle='rgba(40,38,96,.4)'; c.fillRect(t.x-3*u,t.y+t.h-19*u,t.w+6*u,1.2*u);
    c.globalAlpha=1;
  }
  c.globalCompositeOperation='destination-out'; c.globalAlpha=1-room; c.fillStyle='#000'; c.fillRect(g.x,g.y,g.w,g.h); c.globalCompositeOperation='source-over';
  c.globalAlpha=(1-room);
  const u=g.w/204;
  c.strokeStyle='rgba(30,26,70,.5)'; c.lineWidth=2.4*u; c.strokeRect(g.x,g.y,g.w,g.h);
  c.fillStyle='rgba(255,176,72,.1)'; c.fillRect(g.x,g.y,g.w,g.h);
  c.fillStyle='#e6e8fd'; c.fillRect(g.x+98*u,g.y,9*u,g.h); c.fillStyle='rgba(40,38,96,.35)'; c.fillRect(g.x+97*u,g.y,1*u,g.h);
  c.fillStyle='rgba(226,229,252,.9)';
  [50,155].forEach(x=>c.fillRect(g.x+x*u,g.y,2*u,g.h)); [.335,.67].forEach(y=>c.fillRect(g.x,g.y+g.h*y,g.w,2*u));
  c.globalAlpha=1;
}

/* ---------- the key ---------- */
const K=window.HRKey&&HRKey.create($('#key'));
if(!K) $('#key').remove(); else K.lost(e=>{e.preventDefault(); K.dead=true; $('#key').style.display='none';});
root.classList.add('at-hero');

let heroTop=0, heroLen=1;
// where the key is along the page: `at` is a scroll position, x and y are where it shows on screen then
function plotKey(){
  if(!K) return;
  const vw=innerWidth, vh=$('#key').clientHeight||innerHeight, sh=innerHeight, d=wide(), y0=heroTop, L=heroLen, S=[];
  const box=el=>{const r=(typeof el==='string'?$(el):el).getBoundingClientRect(); return {x:r.left,y:r.top+scrollY,w:r.width,h:r.height};};
  const put=(at,x,y,len,rx,ry,rz,o)=>S.push(Object.assign({at,x,y,len,rx,ry,rz,z:0,shade:1,hold:0},o));
  // fixed to a spot of the page: seen at height f of the screen when it gets there
  const spot=(docX,docY,f,len,rx,ry,rz,o)=>put(docY-f*sh,docX,f*sh,len,rx,ry,rz,o);
  if(d){
    put(y0,vw*.8,sh*.53,sh*.46,.12,-.5,-.42,{shade:0});
    put(y0+L*.17,vw*.8,sh*.56,sh*.4,.5,1.2,-1.1,{shade:0});
    put(y0+L*.43,vw*.487,sh*.24,sh*.25,.05,6.05,.06);
    put(y0+L*.55,vw*.487,sh*.25,sh*.25,.05,6.05,.06);
    put(y0+L*.76,vw*.125,sh*.55,sh*.28,.1,6.75,.5);
    put(y0+L,vw*.125,sh*.55,sh*.28,.1,6.9,.42);
    const lh=box('.list-head'), hood=box('#hoods .h2'), map=box('.hood-grid .map'), ph=box('.about-photo'), mr=box('.about .more-row'), cg=box('.calc-grid'), bl=box('.blogs .sec-head'), q=box('.quotes'), cd=box('.cards');
    // it rests in the empty parts of the layout and slips behind the photos and the map in between
    spot(lh.x+lh.w*.51,lh.y+lh.h*.5,.42,sh*.22,.2,8.2,1.25);
    spot(vw*.5,cd.y+cd.h*.36,.5,sh*.3,.6,10.5,2.2);
    spot(vw*.8,hood.y+hood.h*.45,.3,sh*.27,.15,12.2,-1.1);
    spot(map.x+map.w*.6,map.y+map.h*.55,.5,sh*.3,.5,14.4,.8);
    spot(ph.x+ph.w*.5,ph.y+ph.h*.55,.45,sh*.3,.3,16.4,1.5);
    spot(vw*.68,mr.y+mr.h*.62,.6,sh*.26,.2,18.6,1.3);
    spot(cg.x+cg.w*.2,cg.y+cg.h*1.03,.7,sh*.26,.15,19.6,1.35);
    spot(bl.x+bl.w*.72,bl.y+bl.h*.42,.4,sh*.22,.25,21.5,1.35);
    spot(vw*.16,q.y+q.h*.46,.5,sh*.44,.1,24.6,-.35);
  } else {
    put(y0,vw*.7,sh*.73,sh*.36,.12,-.45,-.5,{shade:0});
    put(y0+L*.17,vw*.72,sh*.7,sh*.32,.5,1.2,-1.1,{shade:0});
    put(y0+L*.43,vw*.8,sh*.44,sh*.2,.05,6,.25);
    put(y0+L*.55,vw*.8,sh*.44,sh*.2,.05,6,.25);
    put(y0+L*.76,vw*.5,sh*.73,sh*.17,.1,6.7,1.45);
    put(y0+L,vw*.5,sh*.73,sh*.17,.1,6.8,1.45);
    const lh=box('.list-head'), hood=box('#hoods .h2'), hg=box('.hood-grid'), stp=box('#stepRow'), cc=box('.calc-card'), bl=box('.blogs .h2'), q=box('.quotes');
    spot(vw*.88,lh.y+6,.3,sh*.17,.2,8.6,.6);
    spot(vw*.9,hood.y-6,.3,sh*.17,.2,11.6,-.4);
    spot(vw*.86,hg.y+hg.h*.97,.55,sh*.2,.2,14,.5);
    spot(vw*.9,stp.y+stp.h*.62,.5,sh*.16,.3,16.8,.7);
    spot(vw*.86,cc.y-30,.4,sh*.17,.2,19,.9);
    spot(vw*.88,bl.y,.35,sh*.17,.2,21,.5);
    spot(vw*.86,q.y+q.h-40,.6,sh*.2,.1,24.4,-.4);
  }
  // the end of the road: the lock on the contact card
  const lk=box(lockEl), cx=lk.x+lk.w/2, cy=lk.y+lk.h*.4, len=lk.w*3.5, R=Math.PI*8, u=len*(10*2*Math.tan(17.5*Math.PI/180))/vh;
  const end=Math.min(cy-sh*.5,ScrollTrigger.maxScroll(window)-4), span=Math.min(sh*.5,end*.2), tilt=.3, face=1.1;
  // the shank runs into the page, tipped a little so the house still reads
  [[end-span,1,-Math.PI/2,0],[end-span*.45,.18,-Math.PI/2,1],[end,.18,0,1]].forEach(([at,out,roll,hold],i)=>{
    const dx=-Math.sin(tilt)*Math.cos(face), dy=-Math.cos(face)*Math.cos(tilt);
    put(at,cx+dx*out*len,cy-at+dy*out*len,len,face,R+roll,tilt,{z:out*u*Math.sin(face),hold,shade:hold?.4:1});
  });
  plotKey.end=end; K.setStops(S);
}

/* ---------- build ---------- */
const mm2=gsap.matchMedia();
const fontsReady=Promise.race([document.fonts?document.fonts.ready:Promise.resolve(),new Promise(r=>setTimeout(r,800))]);
loadFilm();
fontsReady.then(()=>{
  const sp=el=>window.SplitText?SplitText.create(el,{type:'lines',mask:'lines',linesClass:'ln'}).lines:[el];
  const l1=sp(h1), l2=sp(h2);
  gsap.set([h1,h2,'#heroCta','#heroTag'],{visibility:'visible'}); gsap.set(l2,{yPercent:105});
  mm2.add({desk:'(min-width:900px)',mob:'(max-width:899px)'},ctx=>{
    const desk=ctx.conditions.desk;
    gsap.set(panel,{clipPath:desk?'inset(0% 0% 0% 48.7%)':'inset(60% 0% 0% 0%)'});
    sizeHero();
    const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'.hero',start:'top top',end:desk?'+=420%':'+=340%',pin:true,scrub:.6,invalidateOnRefresh:true,anticipatePin:1,
      onRefresh:s=>{heroTop=s.start; heroLen=s.end-s.start; HR.heroEnd=s.start+heroLen*.9; sizeHero(); plotKey();},
      onToggle:s=>root.classList.toggle('at-hero',s.isActive||s.progress===0)}});
    const hx=()=>innerWidth/2-(house.offsetLeft+house.offsetWidth/2);
    const hy=()=>innerHeight*(desk?.5:.53)-(house.offsetTop+house.offsetHeight/2);
    tl.to(l1,{yPercent:-110,duration:.07,stagger:.008,ease:'power2.in'},0)
      .to(['#heroCta','#heroTag','.scroll-cue'],{opacity:0,y:-20,duration:.05},0)
      .to(V,{p:1,duration:.38,onUpdate:paintHero},.045)
      .to(l2,{yPercent:0,duration:.08,stagger:.012,ease:'power3.out'},.385)
      .to(l2,{yPercent:-110,duration:.07,stagger:.008,ease:'power2.in'},.55)
      .to(panel,{clipPath:'inset(0% 0% 0% 0%)',duration:.2},.55)
      .to(house,{x:hx,y:hy,scale:desk?.88:.92,duration:.24,ease:'power2.inOut'},.56)
      .set(feat,{visibility:'visible'},.68)
      .from('.feat-head > *',{yPercent:60,opacity:0,duration:.09,stagger:.02},.7)
      .from('.feat-cta > *',{y:24,opacity:0,duration:.08,stagger:.02},.73)
      .from('.feat-specs',{opacity:0,duration:.06},.72)
      .from('.feat-specs div',{y:30,opacity:0,duration:.08,stagger:.015},.74)
      .to({},{duration:.12},.88);
    return ()=>{};
  });
  ScrollTrigger.refresh();
  hImg.onload=paintHero; hImg.src='img/house-hero-2400.webp';
  if(location.hash&&$(location.hash)) requestAnimationFrame(()=>goTo(location.hash,{immediate:true}));

  const arrive=(at=0)=>root.classList.add('arrived')||gsap.timeline({defaults:{ease:'expo.out'}})
    .from('.hdr .brand, .hdr .nav a, .menu-btn',{y:-16,opacity:0,duration:.9,stagger:.05,clearProps:'transform,opacity'},at)
    .from(l1,{yPercent:105,duration:1.1,stagger:.08},at+.05)
    .from(['#heroCta','#heroTag'],{y:20,opacity:0,duration:.9,stagger:.08},at+.4);
  gsap.fromTo('#cue',{yPercent:-100},{yPercent:100,duration:1.6,ease:'power2.inOut',repeat:-1,repeatDelay:.6});

  if(root.classList.contains('intro')&&scrollY<40) unlock(arrive); else {root.classList.remove('intro'); if(scrollY<40) arrive();}
});

/* ---------- first load: the key unlocks the doors ---------- */
function unlock(arrive){
  const doors=$('#doors'), word=$('.doors-w');
  try{sessionStorage.setItem('hr-intro','1');}catch(e){}
  HR.lenis&&HR.lenis.stop(); scrollTo(0,0);
  const done=()=>{K&&K.closeDoors(); root.classList.remove('intro','unlocking'); HR.lenis&&HR.lenis.start(); off();};
  const tl=gsap.timeline({onComplete:done});
  const hurry=()=>gsap.to(tl,{timeScale:3.2,duration:.3}), evs=['pointerdown','keydown','wheel','touchmove'];
  const off=()=>evs.forEach(e=>removeEventListener(e,hurry)); evs.forEach(e=>addEventListener(e,hurry,{passive:true}));
  if(!K||K.dead){ // no WebGL: the two halves simply slide apart
    tl.to('.doors i:nth-child(1)',{xPercent:-101,duration:1.3,ease:'power3.inOut'},.35).to('.doors i:nth-child(2)',{xPercent:101,duration:1.3,ease:'power3.inOut'},.35).add(()=>{arrive();},1);
    return;
  }
  const s=K.state, split=window.SplitText?SplitText.create(word,{type:'chars',mask:'chars'}).chars:[word];
  K.openDoors(); s.dist=10; K.frame(0,0,.016); root.classList.add('unlocking'); gsap.set(word,{visibility:'visible'});
  gsap.set(film,{scale:1.22});
  tl.fromTo(s,{draw:0},{draw:1,duration:1.15,ease:'power2.inOut'},.15)
    .from(split,{yPercent:110,duration:.8,stagger:.03,ease:'expo.out'},.5)
    .to(s,{hole:1,duration:.6,ease:'back.out(1.7)'},.95)
    .to(split,{yPercent:-110,duration:.45,stagger:.015,ease:'power2.in'},1.55)
    .to(s,{dist:5.6,yaw:.62,pitch:.24,duration:1.5,ease:'power2.inOut'},1.5)
    .set(s,{key:1},1.6)
    .fromTo(s,{zc:4.2,fly:1},{zc:2,fly:0,duration:1.15,ease:'power3.out'},1.6)
    .to(s,{zc:.62,duration:.45,ease:'power2.in'},2.75)
    .to(s,{roll:0,duration:.5,ease:'back.inOut(1.6)'},3.3)
    .to(s,{lit:1,duration:.3,ease:'power2.out'},3.65)
    .to(s,{yaw:0,pitch:0,duration:1.2,ease:'power2.inOut'},3.85)
    .to(s,{zc:2.1,duration:.5,ease:'power2.inOut'},3.8)
    .to(s,{page:1,duration:2,ease:'power2.inOut'},4.05)
    .to(s,{open:1,duration:2.2,ease:'power2.inOut'},4)
    .to(s,{dist:9,duration:1.15,ease:'power2.inOut'},3.85)
    .to(s,{dist:1.2,duration:1.35,ease:'power2.in'},5)
    .to(film,{scale:1,duration:2,ease:'power3.out',clearProps:'transform'},4.4)
    .add(()=>{arrive();},5.4)
    .to({},{duration:.8},5.75);
}

// one clock for the idle house and the key
let heroOn=true, px=0, py=0, lx=0, ly=0, idle=0, last=0;
ScrollTrigger.create({trigger:'.hero',start:'top bottom',end:'bottom top',onToggle:s=>heroOn=s.isActive});
if(matchMedia('(pointer:fine)').matches) addEventListener('pointermove',e=>{px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5; K&&K.pointer(px,py);},{passive:true});
const setX=gsap.quickSetter(hf,'x','px'), setY=gsap.quickSetter(hf,'y','px'), setR=gsap.quickSetter(hf,'rotation','deg'), setS=gsap.quickSetter(hs,'scaleX');
gsap.ticker.add(t=>{
  const dt=Math.max(.001,t-last); last=t;
  if(K&&!K.dead){K.frame(t,scrollY,dt); card.classList.toggle('open',scrollY>plotKey.end-8);}
  if(!heroOn) return;
  idle+=((V.p>=1?1:0)-idle)*(V.p>=1?.03:1);
  lx+=(px-lx)*.06; ly+=(py-ly)*.06;
  const f=Math.sin(t*1.2)*idle;
  setX(lx*-18*idle); setY(f*4+ly*-8*idle); setR(lx*-.6*idle); setS(1-f*.04);
});
let rz=0; addEventListener('resize',()=>{clearTimeout(rz); rz=setTimeout(()=>{K&&K.size(); sizeHero();},120);});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&V.p<1) playFilm();});

// quotes rotate while visible
qCall=gsap.delayedCall(5.5,()=>showQ((qi+1)%qs.length)).pause();
ScrollTrigger.create({trigger:'#qStage',start:'top bottom',end:'bottom top',onToggle:s=>s.isActive?qCall.restart(true):qCall.pause()});
})();
