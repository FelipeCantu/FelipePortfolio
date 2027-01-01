(function(){
'use strict';
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var clamp=function(x){return x<0?0:x>1?1:x},seg=function(x,a,b){return clamp((x-a)/(b-a))},io=function(t){return t*t*(3-2*t)},out=function(t){return 1-Math.pow(1-t,3)};

/* today's hours, in the shop's own time zone */
var name=new Date().toLocaleDateString('en-US',{weekday:'long',timeZone:'America/Chicago'});
var i=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].indexOf(name);
if(i>=0){
  $('#today').textContent=name+(i?' 10 to 7':' 1 to 6');
  $('.today em').textContent=name;$('.today strong').textContent=i?'10 to 7':'1 to 6';
  var row=$('[data-d="'+i+'"]');if(row)row.className='now';
}

/* opening a lower divider closes the one above it: keep the tab you pressed in view, with room for its record */
$$('.crate summary').forEach(function(s){s.addEventListener('click',function(){
  var y=s.getBoundingClientRect().top;
  requestAnimationFrame(function(){requestAnimationFrame(function(){
    scrollBy({top:s.getBoundingClientRect().top-Math.max(innerHeight*.32,Math.min(y,innerHeight*.45)),behavior:'instant'})})})})});

if(!document.documentElement.classList.contains('go'))return;

/* write a style only when it really changed, so a resting page does no work */
function put(el,k,v){var s=el.__s||(el.__s={});if(s[k]!==v){s[k]=v;el.style[k]=v}}
/* a follower that eases in as well as out: one notch of a mouse wheel becomes a glide */
function Glide(time){this.x=0;this.v=0;this.time=time}
Glide.prototype.to=function(goal,dt){var w=2/this.time,k=w*dt,e=1/(1+k+.48*k*k+.235*k*k*k),d=this.x-goal,t=(this.v+w*d)*dt;this.v=(this.v-w*t)*e;this.x=goal+(d+t)*e;
  if(Math.abs(this.x-goal)<2e-5&&Math.abs(this.v)<2e-4){this.x=goal;this.v=0}return this.x};
/* a record of radius r that has travelled x pixels has turned exactly x/r */
var TRUE=.985;
function roll(rec,x,y,s,r){put(rec,'transform','translate3d('+x.toFixed(2)+'px,'+(y||0).toFixed(2)+'px,0)'+(s&&s!==1?' scale('+s.toFixed(4)+')':''));put(rec.lastElementChild,'transform','rotate('+(x/(r*TRUE)).toFixed(4)+'rad)')}

/* ---------- the film: 36 frames of house lights, then 227 more on the scroll ---------- */
var film=$('#film'),set=$('.set',film),cv=$('canvas',film),ctx=cv.getContext('2d',{alpha:false}),rec=$('.rec',film),
    open=$('.open',film),intro=$('.intro',film),caps=$$('.cap',film),top=$('.top');
var LIT=36,LAST=149,PLATE=150,LOOP=40,SPLIT=.76;
var kinds={d:{w:1600,h:900,r:347.6,bias:.15,cap:26,halves:true},p:{w:720,h:1280,r:251.5,bias:.45,cap:22}};
var kind=null,K,gen=0,W=0,H=0,S=1,ox=0,oy=0,cx=0,cy=0,rr=0,introH=0,BAR=38;
/* files: compressed frames, all kept. pics: decoded frames, only the few around the current one, decoded off the main thread before they are needed */
var files={},pics={},busy={},active=0,wanted=[],shown='';
var nameOf=function(n){var k=Math.floor(n);return('00'+k).slice(-3)+(n>k?'h':'')};
function decode(blob){
  if(window.createImageBitmap)return createImageBitmap(blob);
  return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=URL.createObjectURL(blob)});
}
function pump(){
  for(var k=0;k<wanted.length&&active<3;k++)(function(n,mine){
    if(pics[n]||busy[n]||!files[n])return;
    busy[n]=1;active++;
    decode(files[n]).then(function(b){active--;delete busy[n];if(mine!==gen){if(b.close)b.close();return}pics[n]=b;tidy();pump()},function(){active--;delete busy[n];delete files[n];pump()});
  })(wanted[k],gen);
}
function tidy(){
  var keys=Object.keys(pics);if(keys.length<=K.cap)return;
  keys.forEach(function(n){if(wanted.indexOf(+n)<0&&+n!==PLATE&&+n!==ghost){if(pics[n].close)pics[n].close();delete pics[n]}});
}
function load(k){
  kind=k;K=kinds[k];var mine=++gen,list=[],seen={},n,pos=0;
  Object.keys(pics).forEach(function(n){if(pics[n].close)pics[n].close()});files={};pics={};busy={};shown='';ghost=-1;moves=null;
  fetch('f/'+k+'/move.json').then(function(r){return r.json()}).then(function(m){if(mine===gen)moves=m},function(){});
  cv.width=K.w;cv.height=K.h;
  for(n=0;n<=LIT;n++)list.push(n);list.push(PLATE);
  [16,8,4,2,1].forEach(function(step){for(n=LAST;n>LIT;n-=step)if(!seen[n]){seen[n]=1;list.push(n)}});
  for(n=200;n<200+LOOP;n++)list.push(n);
  function next(){
    if(mine!==gen||pos>=list.length)return;var n=list[pos++];
    fetch('f/'+kind+'/'+nameOf(n)+'.webp').then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){if(mine===gen){files[n]=b;pump()}next()},next);
  }
  for(n=0;n<8;n++)next();
  /* the in-between pictures are only fetched once somebody scrolls */
  more=function(){more=null;if(!K.halves||navigator.connection&&navigator.connection.saveData)return;
    var idle=pos>=list.length;for(var h=LIT+.5;h<LAST;h++)list.push(h);if(idle)for(h=0;h<6;h++)next()};
}
/* where things are on the page: measured when the layout changes, never while scrolling */
var at0={};
function size(){
  W=set.clientWidth;H=set.clientHeight;BAR=parseFloat(getComputedStyle(set).top)||0;var k=W<H?'p':'d';if(k!==kind)load(k);
  if(k==='p'){S=W/K.w;oy=H>K.h*S?H-K.h*S:(H-K.h*S)*K.bias;ox=0}
  else{S=Math.max(W/K.w,H/K.h);ox=(W-K.w*S)/2;oy=(H-K.h*S)*K.bias}
  cv.style.left=ox+'px';cv.style.top=oy+'px';cv.style.width=K.w*S+'px';cv.style.height=K.h*S+'px';
  rr=K.r*S*.1525/.1502;cx=K.w/2*S+ox;cy=K.h/2*S+oy;
  rec.style.width=rec.style.height=2*rr+'px';rec.style.left=cx-rr+'px';rec.style.top=cy-rr+'px';introH=intro.offsetHeight;
  var y=scrollY,f=film.getBoundingClientRect(),s=st.getBoundingClientRect(),e=tr.getBoundingClientRect();
  at0={vh:innerHeight,film:f.top+y,filmH:f.height,st:s.top+y,stH:s.height,w:ss.clientWidth,h:ss.clientHeight,d:sr.offsetWidth,end:e.top+y,endL:e.left,endW:tr.clientWidth,ed:er.offsetWidth};
  var D=Math.hypot(at0.w,at0.h)+20;at0.D=D;
  iris.style.width=iris.style.height=D+'px';iris.style.left=(at0.w-D)/2+'px';iris.style.top=(at0.h-D)/2+'px';
  pic.style.width=at0.w+'px';pic.style.height=at0.h+'px';pic.style.left=(D-at0.w)/2+'px';pic.style.top=(D-at0.h)/2+'px';
}
/* ask for the frames around x, the ones ahead first */
function around(x,dir){
  var l=[],st=K.halves&&lite<2?.5:1,c=Math.round(x/st)*st,ahead=K.cap*.6,i,n;
  for(i=0;i<ahead;i++){n=c+dir*i*st;if(n>=LIT&&n<=LAST&&files[n])l.push(n);if(i&&i<5){n=c-dir*i*st;if(n>=LIT&&n<=LAST&&files[n])l.push(n)}}
  if(x>LAST-12)l.push(PLATE);
  wanted=l;tidy();pump();
}
function show(key,a,b,t){
  if(!a||key===shown)return;shown=key;
  ctx.drawImage(a,0,0);if(b&&t>.03){ctx.globalAlpha=t;ctx.drawImage(b,0,0);ctx.globalAlpha=1}
}
/* draw the film at x: the nearest picture, moved by how far the camera travels between it and the next one.
   MOVE holds that travel (measured from the renders) as an affine step, so motion is continuous and always sharp, never a mix of two pictures */
function drawAt(x){
  var n,near=-1;
  for(n in pics){n=+n;if(n>=LIT&&n<=LAST&&(near<0||Math.abs(n-x)<Math.abs(near-x)))near=n}
  if(near<0)return;
  var t=Math.round((x-near)*50)/50,key=near+'/'+t;if(key===shown)return;
  var m=moves&&moves.at,g=m&&moves.step,f=Math.max(-1,Math.min(1,t/g)),s=m&&m[(near-LIT)/g+(t<0?-1:0)];
  if(lite||!t||!s)return show(near+'/0',pics[near]);
  shown=key;
  if(f<0){var A=s[0],B=s[1],C=s[2],D=s[3],q=A*D-B*C;s=[D/q,-B/q,-C/q,A/q,(C*s[5]-D*s[4])/q,(B*s[4]-A*s[5])/q];f=-f}
  ctx.setTransform(1+(s[0]-1)*f,s[1]*f,s[2]*f,1+(s[3]-1)*f,s[4]*f,s[5]*f);ctx.drawImage(pics[near],0,0);ctx.setTransform(1,0,0,1,0,0);
}
var moves=null,more=null;
var ghost=-1,ghostT=0,lite=0,slow=0;
/* surface noise, made in the browser, only while the needle is down and only if asked for */
var btn=$('.snd'),AC=window.AudioContext||window.webkitAudioContext,ac,vol,on=false,down=false;
function hush(d){if(d!==down){down=d;level()}put(btn,'opacity',(at>=LIT?1-seg(p,.42,.5):0).toFixed(3));put(btn,'visibility',p>.5||at<LIT?'hidden':'visible')}
function level(){if(ac)vol.gain.setTargetAtTime(on&&down?.5:0,ac.currentTime,.12)}
if(AC){btn.hidden=false;btn.onclick=function(){
  if(!ac){ac=new AC();vol=ac.createGain();vol.gain.value=0;vol.connect(ac.destination);
    var n=ac.sampleRate*5,buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0),x,y;
    for(x=0;x<n;x++)d[x]+=(Math.random()-.5)*.014;
    for(x=0;x<n;x++)if(Math.random()<.0003){var amp=(Math.random()*.5+.08)*(Math.random()<.5?-1:1);for(y=0;y<46&&x+y<n;y++)d[x+y]+=amp*Math.exp(-y/7)}
    var src=ac.createBufferSource(),hp=ac.createBiquadFilter();src.buffer=buf;src.loop=true;hp.type='highpass';hp.frequency.value=600;src.connect(hp);hp.connect(vol);src.start()}
  on=!on;ac.resume();level();btn.setAttribute('aria-pressed',on);btn.textContent='Needle sound: '+(on?'on':'off')}}

var t0=0,at=0,p=0,last=0,loopT=0,glide=new Glide(.26);
function filmTick(now,dt){
  var y=scrollY,span=at0.filmH-H,want=clamp((y+BAR-at0.film)/span);
  /* come to rest on a whole frame, so a still picture is always a sharp one */
  if(want>.003&&want<SPLIT){var g=LIT+(LAST-LIT)*seg(want,.003,SPLIT),h=Math.round(g*2)/2;if(lite>1||!files[h])h=Math.round(g);want=.003+(h-LIT)/(LAST-LIT)*(SPLIT-.003)}
  if(Math.abs(want-glide.x)>.35){glide.x=want;glide.v=0}
  if(want>0&&more&&at>=LIT)more();
  var was=p;p=clamp(glide.to(want,dt));
  if(y>at0.film+at0.filmH){hush(false);return}
  /* a machine that can't keep up first stops moving the pictures, then does without the in-between ones */
  if(p!==was&&dt>0){slow=slow*.94+(dt>.025?1:0)*.06;if(slow>.55&&lite<2){lite++;slow=0}}
  var x=LIT+(LAST-LIT)*seg(p,.003,SPLIT),n;
  if(at<LIT){
    /* house lights: run once, faster if the visitor is already scrolling */
    var ready=0;for(n=0;n<=LIT;n++)if(files[n])ready++;
    if(!t0)t0=now;
    var l=[];for(n=Math.floor(at);n<=Math.min(LIT,at+12);n++)l.push(n);wanted=l;tidy();pump();
    if(want>.12)at=LIT;else if((at>0||pics[0])&&(ready>LIT*.8||now-t0>3200))at=Math.min(LIT,at+dt*(p>.004?48:15));
    for(n=Math.floor(at);n>=0;n--)if(pics[n]){show(n+'/0',pics[n]);break}
  }else if(p<.003){
    var go=files[200]&&files[200+LOOP-1]&&lite<2,f=Math.floor(loopT);
    if(go){l=[];for(n=0;n<10;n++)l.push(200+(f+n)%LOOP);wanted=l;tidy();pump();
      if(pics[200+f]){show(200+f+'/0',pics[200+f]);ghost=200+f;loopT=(loopT+dt/1.8*LOOP)%LOOP}}
    else{around(LIT,1);drawAt(LIT)}
    ghostT=1;
  }else if(p<SPLIT){
    around(x,glide.v<0?-1:1);
    if(ghostT>0&&pics[ghost]&&p<.06){var near=pics[x]||pics[Math.round(x)]||pics[LIT];ghostT=Math.max(0,ghostT-dt*6);if(near){shown='';show('g'+now,near,pics[ghost],ghostT)}}
    else{if(ghostT){ghostT=0;ghost=-1}loopT=0;drawAt(x)}
  }
  var o=(at>=LIT?1:seg(at,24,LIT))*(1-seg(p,.02,.06));put(open,'opacity',o.toFixed(3));put(open,'visibility',o?'visible':'hidden');
  caps.forEach(function(c){var a=+c.dataset.a,z=+c.dataset.b,v=out(seg(x,a,a+6))*(1-io(seg(x,z-5,z)));put(c,'opacity',v.toFixed(3));put(c,'visibility',v?'visible':'hidden');put(c,'transform','translate3d(0,'+((1-v)*28).toFixed(1)+'px,0)')});
  /* hand the record from the film to the page: same place, same size, same light */
  var over=p>=SPLIT,q=seg(p,SPLIT+.025,.95),wide=kind==='d',swap=Math.round(seg(p,SPLIT,SPLIT+.025)*12)/12;
  if(over){around(LAST,1);if(pics[PLATE]&&swap>=1)show('plate',pics[PLATE]);else if(pics[PLATE]&&pics[LAST])show('swap'+swap,pics[LAST],pics[PLATE],swap);else drawAt(LAST)}
  put(rec,'opacity',over?1:0);
  if(over)roll(rec,(wide?W*.765-cx:W-cx+rr*1.1)*io(q),0,1,rr);
  var z=out(seg(p,SPLIT+(wide?.1:.12),.96));
  put(intro,'opacity',z.toFixed(3));put(intro,'visibility',z?'visible':'hidden');
  put(intro,'transform','translate3d('+((1-z)*-28).toFixed(1)+'px,'+(wide?(cy-H/2)-introH/2:(cy+K.r*S-28-introH-H/2)).toFixed(1)+'px,0)');
  hush(x>=33&&at>=33&&x<70);
}

/* ---------- the stage opens out of the label ---------- */
/* a round window that only ever scales, with the photo scaled back inside it: nothing is repainted */
var st=$('#stage'),ss=$('.set',st),sr=$('.rec',st),iris=$('.iris',st),pic=$('img',iris),say=$('.say',st),stag=$('small',st),srail=$('.rail',st),gq=new Glide(.2),ga=new Glide(.2);
function stageTick(dt){
  var y=scrollY,b=at0.st-y;if(b>at0.vh+200||b+at0.stH<-200)return;
  var w=at0.w,h=at0.h,d=at0.d;
  var a=clamp(ga.to(clamp((at0.vh-b)/(at0.vh+h*.45)),dt)),q=clamp(gq.to(clamp((BAR-b)/(at0.stH-h)),dt));
  var s=1+.35*io(seg(q,.16,.7));roll(sr,-(w/2+d/2+20)*(1-out(a)),0,s,d/2);put(srail,'transform','translate3d(0,'+(d*.489*(s-1)).toFixed(2)+'px,0)');
  var g=io(seg(q,.12,.36)),e=Math.pow(seg(q,.34,.76),2.2),R=d*.166*s*g+(Math.hypot(w,h)/2+10-d*.2)*e;
  var k=Math.min(1,Math.max(.004,R*2/at0.D));put(iris,'visibility',R>.5?'visible':'hidden');
  put(iris,'transform','scale('+k.toFixed(5)+')');put(pic,'transform','scale('+((1.3-.3*seg(q,.1,.85))/k).toFixed(4)+')');
  var v=out(seg(q,.74,.9));put(say,'opacity',v.toFixed(3));put(say,'visibility',v?'visible':'hidden');put(say,'transform','translate3d(0,'+((1-v)*40).toFixed(1)+'px,0)');put(stag,'opacity',v.toFixed(3));
}

/* ---------- last stop ---------- */
var tr=$('.track'),er=$('.rec',tr),ge=new Glide(.2);
function endTick(dt){
  var b=at0.end-scrollY;if(b>at0.vh+100||b<-at0.ed-200)return;
  var room=at0.endW-at0.ed-14,t=clamp(ge.to(clamp((at0.vh-b)/(at0.vh*.62)),dt)),from=-(at0.ed+at0.endL+20);
  var x=from+(room-from)*out(t);
  put(er,'transform','translate3d('+x.toFixed(2)+'px,0,0)');put(er.lastElementChild,'transform','rotate('+((x-room)/(at0.ed/2*TRUE)).toFixed(4)+'rad)');
}
var crate=$('.crate');
if('IntersectionObserver'in window)new IntersectionObserver(function(e,o){if(e[0].isIntersecting){crate.classList.add('in');o.disconnect()}},{rootMargin:'0px 0px -35% 0px'}).observe(crate);else crate.classList.add('in');

var due=0;function resized(){cancelAnimationFrame(due);due=requestAnimationFrame(size)}
addEventListener('resize',resized);if('ResizeObserver'in window)new ResizeObserver(resized).observe(document.body);size();
var solid=null;
function tick(now){
  var dt=Math.min(.05,(now-last)/1000||.016);last=now;filmTick(now,dt);stageTick(dt);endTick(dt);
  var s=at0.film+at0.filmH-scrollY<220;if(s!==solid){solid=s;top.classList.toggle('solid',s)}
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
})();
