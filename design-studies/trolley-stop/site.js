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

/* a record of radius r that has travelled x pixels has turned exactly x/r */
var TRUE=.985;
function roll(rec,x,y,s){rec.style.transform='translate('+x+'px,'+(y||0)+'px)'+(s&&s!==1?' scale('+s+')':'');$('.lb',rec).style.transform='rotate('+(x/(rec.offsetWidth/2*TRUE))+'rad)'}

/* ---------- the film: 36 frames of house lights, then 114 more on the scroll ---------- */
var film=$('#film'),set=$('.set',film),cv=$('canvas',film),ctx=cv.getContext('2d'),rec=$('.rec',film),
    open=$('.open',film),intro=$('.intro',film),tag=$('small',film),caps=$$('.cap',film),top=$('.top');
var LIT=36,LAST=149,PLATE=150,LOOP=40,SPLIT=.76;
var kinds={d:{w:1600,h:900,r:347.6,bias:.15},p:{w:720,h:1280,r:251.5,bias:.45}};
var kind=null,K,frames={},gen=0,W=0,H=0,S=1,ox=0,oy=0,shown=-1;
var pad=function(n){return('00'+n).slice(-3)};
function fetchList(list,mine,each){
  var at=0;
  function next(){
    if(mine!==gen||at>=list.length)return;
    var n=list[at++],im=new Image();im.decoding='async';
    im.onload=function(){if(mine===gen){frames[n]=im;if(each)each(n)}next()};
    im.onerror=next;im.src='f/'+kind+'/'+pad(n)+'.webp';
  }
  for(var k=0;k<6;k++)next();
}
function load(k){
  kind=k;K=kinds[k];frames={};shown=-1;var mine=++gen,first=[],rest=[],seen={},n;
  cv.width=K.w;cv.height=K.h;
  for(n=0;n<=LIT;n++)first.push(n);
  [16,8,4,2,1].forEach(function(step){for(n=LAST;n>LIT;n-=step)if(!seen[n]){seen[n]=1;rest.push(n)}});
  for(n=200;n<200+LOOP;n++)rest.push(n);
  fetchList(first.concat([PLATE],rest),mine);
}
function size(){
  W=set.clientWidth;H=set.clientHeight;var k=W<H?'p':'d';if(k!==kind)load(k);
  if(k==='p'){S=W/K.w;oy=H>K.h*S?H-K.h*S:(H-K.h*S)*K.bias;ox=0}
  else{S=Math.max(W/K.w,H/K.h);ox=(W-K.w*S)/2;oy=(H-K.h*S)*K.bias}
  cv.style.left=ox+'px';cv.style.top=oy+'px';cv.style.width=K.w*S+'px';cv.style.height=K.h*S+'px';
  var d=2*K.r*S*.1525/.1502;rec.style.width=rec.style.height=d+'px';
}
function draw(n){
  var m=n;if(!frames[m])for(var k=1;k<18;k++){if(frames[n-k]){m=n-k;break}if(n<200&&frames[n+k]){m=n+k;break}}
  if(!frames[m]||m===shown)return;ctx.drawImage(frames[m],0,0);shown=m;
}
/* surface noise, made in the browser, only while the needle is down and only if asked for */
var btn=$('.snd'),AC=window.AudioContext||window.webkitAudioContext,ac,vol,on=false,down=false;
function hush(d){if(d!==down){down=d;level()}btn.style.opacity=at>=LIT?1-seg(p,.42,.5):0;btn.style.visibility=p>.5||at<LIT?'hidden':'visible'}
function level(){if(ac)vol.gain.setTargetAtTime(on&&down?.5:0,ac.currentTime,.12)}
if(AC){btn.hidden=false;btn.onclick=function(){
  if(!ac){ac=new AC();vol=ac.createGain();vol.gain.value=0;vol.connect(ac.destination);
    var n=ac.sampleRate*5,buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0),x,y;
    for(x=0;x<n;x++)d[x]+=(Math.random()-.5)*.014;
    for(x=0;x<n;x++)if(Math.random()<.0003){var amp=(Math.random()*.5+.08)*(Math.random()<.5?-1:1);for(y=0;y<46&&x+y<n;y++)d[x+y]+=amp*Math.exp(-y/7)}
    var src=ac.createBufferSource(),hp=ac.createBiquadFilter();src.buffer=buf;src.loop=true;hp.type='highpass';hp.frequency.value=600;src.connect(hp);hp.connect(vol);src.start()}
  on=!on;ac.resume();level();btn.setAttribute('aria-pressed',on);btn.textContent='Needle sound: '+(on?'on':'off')}}

var t0=0,at=0,p=0,last=0,loopT=0,live=false;
function filmTick(now,dt){
  var b=film.getBoundingClientRect(),span=b.height-H,want=clamp((parseFloat(getComputedStyle(set).top)-b.top)/span);
  p+=(want-p)*(1-Math.exp(-dt*11));if(Math.abs(want-p)<.0002)p=want;
  if(b.bottom<0){hush(false);return}
  /* house lights: run once, faster if the visitor is already scrolling */
  if(at<LIT){
    var ready=0;for(var n=0;n<=LIT;n++)if(frames[n])ready++;
    if(!t0)t0=now;
    if(want>.12)at=LIT;else if(ready>LIT*.8||now-t0>3200)at=Math.min(LIT,at+dt*(p>.004?48:15));
    draw(Math.floor(at));
  }else if(p<.003){
    loopT=(loopT+dt/1.8*LOOP)%LOOP;var f=200+Math.floor(loopT);if(frames[200+LOOP-1])draw(f);else draw(LIT);
  }else{loopT=0;draw(Math.round(LIT+(LAST-LIT)*seg(p,.003,SPLIT)))}
  var fr=LIT+(LAST-LIT)*seg(p,.003,SPLIT);
  var o=(at>=LIT?1:seg(at,24,LIT))*(1-seg(p,.02,.06));open.style.opacity=o;open.style.visibility=o?'visible':'hidden';
  caps.forEach(function(c){var a=+c.dataset.a,z=+c.dataset.b,v=out(seg(fr,a,a+6))*(1-io(seg(fr,z-5,z)));c.style.opacity=v;c.style.transform='translateY('+(1-v)*28+'px)'});
  /* hand the record from the film to the page: same place, same size, same light */
  var over=p>=SPLIT,q=seg(p,SPLIT+.025,.95),wide=kind==='d',swap=seg(p,SPLIT,SPLIT+.025);
  rec.style.opacity=over?1:0;
  if(over&&frames[PLATE]&&frames[LAST]){ctx.globalAlpha=1;ctx.drawImage(frames[LAST],0,0);ctx.globalAlpha=swap;ctx.drawImage(frames[PLATE],0,0);ctx.globalAlpha=1;shown=-1}
  var r=rec.offsetWidth/2,cx=K.w/2*S+ox,cy=K.h/2*S+oy,go=(wide?W*.765-cx:W-cx+r*1.1)*io(q);
  rec.style.left=cx-r+'px';rec.style.top=cy-r+'px';roll(rec,go);
  var z=out(seg(p,SPLIT+(wide?.1:.12),.96));
  intro.style.opacity=z;intro.style.visibility=z?'visible':'hidden';
  intro.style.transform='translate('+(1-z)*-28+'px,'+(wide?(cy-H/2)-intro.offsetHeight/2:(cy+K.r*S-28-intro.offsetHeight-H/2))+'px)';
  hush(fr>=33&&at>=33&&fr<70);
}

/* ---------- the stage opens out of the label ---------- */
var st=$('#stage'),ss=$('.set',st),sr=$('.rec',st),iris=$('.iris',st),pic=$('img',iris),say=$('.say',st),stag=$('small',st),srail=$('.rail',st);
function stageTick(){
  var b=st.getBoundingClientRect();if(b.top>innerHeight||b.bottom<0)return;
  var w=ss.clientWidth,h=ss.clientHeight,d=sr.offsetWidth;
  var a=clamp((innerHeight-b.top)/(innerHeight+h*.45)),q=clamp((38-b.top)/(b.height-h));
  var s=1+.35*io(seg(q,.16,.7));roll(sr,-(w/2+d/2+20)*(1-out(a)),0,s);srail.style.transform='translateY('+d*.4925*(s-1)+'px)';
  var g=io(seg(q,.12,.36)),e=Math.pow(seg(q,.34,.76),2.2),R=d*.166*(1+.35*io(seg(q,.16,.7)))*g+(Math.hypot(w,h)/2+10-d*.2)*e;
  iris.style.clipPath='circle('+Math.max(0,R)+'px at 50% 50%)';pic.style.transform='scale('+(1.3-.3*seg(q,.1,.85))+')';
  var v=out(seg(q,.74,.9));say.style.opacity=v;say.style.transform='translateY('+(1-v)*40+'px)';stag.style.opacity=v;
}

/* ---------- last stop ---------- */
var tr=$('.track'),er=$('.rec',tr);
function endTick(){
  var b=tr.getBoundingClientRect();if(b.top>innerHeight||b.bottom<0)return;
  var room=tr.clientWidth-er.offsetWidth-14,t=clamp((innerHeight-b.top)/(innerHeight*.62)),from=-(er.offsetWidth+b.left+20);
  var x=from+(room-from)*out(t);
  er.style.transform='translateX('+x+'px)';$('.lb',er).style.transform='rotate('+((x-room)/(er.offsetWidth/2*TRUE))+'rad)';
}
var crate=$('.crate');
if('IntersectionObserver'in window)new IntersectionObserver(function(e,o){if(e[0].isIntersecting){crate.classList.add('in');o.disconnect()}},{rootMargin:'0px 0px -35% 0px'}).observe(crate);else crate.classList.add('in');

addEventListener('resize',size);size();
function tick(now){var dt=Math.min(.06,(now-last)/1000||.016);last=now;filmTick(now,dt);stageTick();endTick();top.classList.toggle('solid',film.getBoundingClientRect().bottom<90);requestAnimationFrame(tick)}
requestAnimationFrame(tick);
})();
