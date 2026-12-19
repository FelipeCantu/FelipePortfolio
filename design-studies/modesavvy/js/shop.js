/* ModeSavvy shop: filter by occasion, colour and size, sort, all kept in the URL (?occasion=&colour=&size=&sort=). */
(function(){
'use strict';
const MS=window.MS, {$,$$,D,reduce}=MS;
const grid=$('#grid'), cards=$$('.card',grid), total=cards.length;
const rcount=$('#rcount'), empty=$('#empty'), sortSel=$('#sort'), clearBtn=$('#clear'), fsum=$('#fsum'), drawer=$('#fdrawer');
const groups={occasion:D.occasions.map(o=>o.id),colour:D.colours.map(c=>c.id),size:D.sizes};
const state={occasion:'',colour:'',size:'',sort:'featured'};

/* read the URL; ignore anything unknown */
const q=new URLSearchParams(location.search);
Object.keys(groups).forEach(k=>{const v=q.get(k);if(v){const m=groups[k].find(x=>x.toLowerCase()===v.toLowerCase());if(m)state[k]=m;}});
if(D.sorts.some(s=>s.id===q.get('sort')))state.sort=q.get('sort');

/* drawer: open on desktop, closed on phones unless a filter is set */
const mq=matchMedia('(max-width: 899px)');
function syncDrawer(){drawer.open=!mq.matches||Object.keys(groups).some(k=>state[k]);}
syncDrawer();mq.addEventListener('change',syncDrawer);
drawer.querySelector('summary').addEventListener('click',e=>{if(!mq.matches)e.preventDefault();});

function writeURL(){
  const p=new URLSearchParams();
  Object.keys(groups).forEach(k=>{if(state[k])p.set(k,state[k]);});
  if(state.sort!=='featured')p.set('sort',state.sort);
  const s=p.toString();
  history.replaceState(null,'',location.pathname+(s?'?'+s:''));
}
function label(k,v){
  if(k==='occasion')return D.occasions.find(o=>o.id===v).name;
  if(k==='colour')return D.colours.find(c=>c.id===v).name;
  return 'Size '+v;
}
function render(animate){
  const flip=animate&&MS.motion&&window.Flip&&!reduce?Flip.getState(cards):null;
  let shown=0;
  cards.forEach(c=>{
    const on=(!state.occasion||c.dataset.occ.split(' ').includes(state.occasion))
      &&(!state.colour||c.dataset.colour===state.colour)
      &&(!state.size||c.dataset.sizes.split(' ').includes(state.size));
    c.classList.toggle('is-hidden',!on);if(on)shown++;
  });
  const by={featured:(a,b)=>a.dataset.i-b.dataset.i,newest:(a,b)=>b.dataset.added.localeCompare(a.dataset.added),
    'price-asc':(a,b)=>a.dataset.price-b.dataset.price,'price-desc':(a,b)=>b.dataset.price-a.dataset.price}[state.sort];
  [...cards].sort(by).forEach(c=>grid.appendChild(c));
  $$('.frow').forEach(row=>{const k=row.dataset.group;$$('.chip',row).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===state[k]));});
  sortSel.value=state.sort;
  const active=Object.keys(groups).filter(k=>state[k]);
  clearBtn.hidden=!active.length;
  fsum.textContent=active.length?active.map(k=>label(k,state[k])).join(', '):'';
  rcount.textContent=shown===total&&!active.length?`Showing all ${total} dresses`:`Showing ${shown} of ${total} dresses`+(active.length?`: ${active.map(k=>label(k,state[k]).toLowerCase()).join(', ')}`:'');
  empty.hidden=shown>0;
  if(flip)Flip.from(flip,{duration:.8,ease:'power3.inOut',absolute:true,scale:true,
    onEnter:els=>gsap.fromTo(els,{opacity:0,scale:.92},{opacity:1,scale:1,duration:.7,ease:'power3.out'}),
    onLeave:els=>gsap.to(els,{opacity:0,scale:.92,duration:.35}),
    onComplete:()=>ScrollTrigger.refresh()});
}
$$('.frow').forEach(row=>row.addEventListener('click',e=>{
  const b=e.target.closest('.chip');if(!b)return;
  state[row.dataset.group]=b.dataset.v;writeURL();render(true);
}));
sortSel.addEventListener('change',()=>{state.sort=sortSel.value;writeURL();render(true);});
function clearAll(){state.occasion=state.colour=state.size='';writeURL();render(true);}
clearBtn.addEventListener('click',clearAll);
$('#clear2').addEventListener('click',()=>{clearAll();$('.frow .chip').focus();});
render(false);

/* cards rise in once, as a group */
if(MS.motion&&!reduce)gsap.from($$('.card:not(.is-hidden)',grid).slice(0,6),{y:60,opacity:0,duration:1.2,stagger:.07,delay:.25});
})();
