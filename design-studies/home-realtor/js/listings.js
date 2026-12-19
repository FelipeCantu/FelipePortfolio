/* Listings: filter, sort and keep the search in the URL so it can be shared. */
(function(){
const {D,$,$$,card,MOTION,G,EASE,hood}=HR;
const grid=$('#cards'), empty=$('#empty');
// render from the shared data (the static HTML is the no-JS fallback)
grid.innerHTML=D.homes.map(card).join('');
grid.append(empty);
const els=$$('.card',grid);
const byId=Object.fromEntries(D.homes.map(h=>[h.id,h]));

const DEF={type:'all',hood:'all',beds:0,max:0,sort:'new'};
const TYPES=['all','house','town','new'], SORTS=['new','low','high','size'];
const q=new URLSearchParams(location.search);
const state={
  type:TYPES.includes(q.get('type'))?q.get('type'):DEF.type,
  hood:hood(q.get('hood'))?q.get('hood'):DEF.hood,
  beds:Math.max(0,Math.min(5,parseInt(q.get('beds'))||0)),
  max:Math.max(0,parseInt(q.get('max'))||0),
  sort:SORTS.includes(q.get('sort'))?q.get('sort'):DEF.sort
};
const fHood=$('#fHood'), fBeds=$('#fBeds'), fMax=$('#fMax'), fSort=$('#fSort');
// a deep link may carry a price that is not in the list: add it so the select can show it
if(state.max&&![...fMax.options].some(o=>+o.value===state.max)){const o=new Option('$'+Math.round(state.max/1000)+'k',state.max); fMax.add(o);}
function toControls(){
  fHood.value=state.hood; fBeds.value=String(state.beds); fMax.value=String(state.max); fSort.value=state.sort;
  $$('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===state.type));
}

const pill=$('#tabPill');
function movePill(instant){
  const b=$('#tabs [aria-pressed="true"]'); if(!b) return;
  const v={x:b.offsetLeft-4,width:b.offsetWidth};
  if(MOTION&&!instant) gsap.to(pill,{...v,duration:.6,ease:EASE}); else if(G) gsap.set(pill,v); else {pill.style.transform=`translateX(${v.x}px)`;pill.style.width=v.width+'px';}
}

function isDefault(){return Object.keys(DEF).every(k=>state[k]===DEF[k]);}
function toURL(){
  const p=new URLSearchParams();
  Object.keys(DEF).forEach(k=>{if(state[k]!==DEF[k]) p.set(k,state[k]);});
  const s=p.toString();
  history.replaceState(null,'',location.pathname+(s?'?'+s:''));
}
function apply(animate){
  const fs=(MOTION&&animate&&window.Flip)?Flip.getState(els):null;
  const ids=D.homes.map(h=>h.id).sort((a,b)=>{const A=byId[a],B=byId[b];
    return state.sort==='low'?A.p-B.p:state.sort==='high'?B.p-A.p:state.sort==='size'?B.sf-A.sf:A.days-B.days;});
  let shown=0;
  els.forEach(el=>{
    const h=byId[el.dataset.id];
    const ok=(state.type==='all'||h.k===state.type)&&(state.hood==='all'||h.h===state.hood)&&h.bd>=state.beds&&(!state.max||h.p<=state.max);
    el.hidden=!ok; if(ok) shown++;
    el.style.order=ids.indexOf(h.id);
  });
  empty.hidden=!!shown;
  const bits=[];
  if(state.type!=='all') bits.push({house:'houses',town:'townhomes',new:'new builds'}[state.type]);
  if(state.hood!=='all') bits.push('in '+hood(state.hood).n);
  if(state.beds) bits.push(`with ${state.beds}+ beds`);
  if(state.max) bits.push('up to $'+Math.round(state.max/1000)+'k');
  $('#count').innerHTML=`Showing <b>${shown}</b> of ${D.homes.length} homes${bits.length?' · '+bits.join(', '):''}`;
  $('#copyLink').hidden=$('#clearF').hidden=isDefault();
  toURL();
  if(fs){
    Flip.from(fs,{duration:.75,ease:'power3.inOut',absolute:true,stagger:.03,
      onEnter:x=>gsap.fromTo(x,{opacity:0,scale:.94},{opacity:1,scale:1,duration:.6,ease:EASE}),
      onLeave:x=>gsap.to(x,{opacity:0,scale:.94,duration:.4}),
      onComplete:()=>ScrollTrigger.refresh()});
  } else if(G) ScrollTrigger.refresh();
}
$$('#tabs button').forEach(b=>b.addEventListener('click',()=>{state.type=b.dataset.k;toControls();movePill();apply(true);}));
fHood.addEventListener('change',()=>{state.hood=fHood.value;apply(true);});
fBeds.addEventListener('change',()=>{state.beds=+fBeds.value;apply(true);});
fMax.addEventListener('change',()=>{state.max=+fMax.value;apply(true);});
fSort.addEventListener('change',()=>{state.sort=fSort.value;apply(true);});
function reset(){Object.assign(state,DEF);toControls();movePill();apply(true);}
$('#resetF').addEventListener('click',reset); $('#clearF').addEventListener('click',reset);
$('#copyLink').addEventListener('click',e=>{
  const b=e.currentTarget, done=t=>{b.textContent=t;setTimeout(()=>b.textContent='Copy link to this search',2200);};
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).then(()=>done('Link copied'),()=>done('Copy it from the address bar'));
  else done('Copy it from the address bar');
});

toControls(); apply(false);
addEventListener('load',()=>movePill(true));
document.fonts&&document.fonts.ready.then(()=>movePill(true));
if(G) ScrollTrigger.addEventListener('refreshInit',()=>movePill(true));
movePill(true);
})();
