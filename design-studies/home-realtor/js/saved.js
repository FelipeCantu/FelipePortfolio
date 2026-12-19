/* Saved homes: favourites from localStorage, a comparison table and tour requests. */
(function(){
const {D,$,$$,fmt,esc,MOTION,EASE,G,home,hood,agent,card,payment,saved,tours,syncSaved,longDate,parseDay,DAYS,MONTHS,isoDay}=HR;
const grid=$('#savedGrid'), empty=$('#savedEmpty');

function renderHomes(){
  const ids=saved.list();
  grid.innerHTML=ids.map(id=>card(home(id))).join('');
  grid.hidden=!ids.length; empty.hidden=!!ids.length;
  $('#nSaved').textContent=ids.length;
  renderCompare(ids);
  syncSaved();
  if(G) ScrollTrigger.refresh();
}
function renderCompare(ids){
  const sec=$('#compare');
  if(ids.length<2){sec.hidden=true; return;}
  sec.hidden=false;
  const hs=ids.map(home);
  const rows=[
    ['Price',h=>h.p,fmt,'min'],
    ['Price per sq ft',h=>h.p/h.sf,fmt,'min'],
    ['Monthly estimate',h=>payment(h.p),v=>fmt(v)+'/mo','min'],
    ['Bedrooms',h=>h.bd,v=>v,'max'],
    ['Bathrooms',h=>h.ba,v=>v,'max'],
    ['Floor area',h=>h.sf,v=>v.toLocaleString('en-US')+' sq ft','max'],
    ['Lot',h=>h.lot,v=>v,null],
    ['Built',h=>h.yr,v=>v,null],
    ['Neighborhood',h=>hood(h.h).n,v=>v,null],
    ['Listed',h=>h.days,v=>v===1?'yesterday':v+' days ago',null],
  ];
  $('#cmpTable').innerHTML=`<thead><tr><td></td>${hs.map(h=>`<th scope="col"><a href="/home?id=${h.id}">${esc(h.a)}</a></th>`).join('')}</tr></thead>
  <tbody>${rows.map(([t,get,f,best])=>{
    const vals=hs.map(get); const b=best?(best==='min'?Math.min(...vals):Math.max(...vals)):null;
    const unique=best&&vals.filter(v=>v===b).length===1;
    return `<tr><th scope="row">${t}</th>${vals.map(v=>`<td${unique&&v===b?' class="best"':''}>${f(v)}</td>`).join('')}</tr>`;}).join('')}</tbody>`;
}
function renderTours(){
  const list=tours.list().sort((a,b)=>a.day.localeCompare(b.day)||a.time.localeCompare(b.time));
  const today=isoDay(new Date());
  $('#nTours').textContent=list.length;
  $('#toursEmpty').hidden=!!list.length;
  $('#toursList').innerHTML=list.map(t=>{const h=home(t.home), a=agent(h.agent), d=parseDay(t.day);
    return `<li><span class="cal" aria-hidden="true">${DAYS[d.getDay()]}<b>${d.getDate()}</b>${MONTHS[d.getMonth()]}</span>
    <div><h3><a href="/home?id=${h.id}">${esc(h.a)}</a></h3><p>${longDate(t.day)} at ${t.time} · ${t.mode} · with ${a.n}${t.day<today?' · this date has passed':''}</p></div>
    <button type="button" data-cancel="${t.key}" aria-label="Cancel the tour of ${esc(h.a)} on ${longDate(t.day)}">Cancel tour</button></li>`;}).join('');
}
$('#toursList').addEventListener('click',e=>{
  const b=e.target.closest('[data-cancel]'); if(!b) return;
  const li=b.closest('li'), key=b.dataset.cancel;
  const go=()=>{tours.remove(key); const next=$('#toursList button'); if(next) next.focus(); else {const t=$('#toursTitle'); t.setAttribute('tabindex','-1'); t.focus();}};
  if(MOTION) gsap.to(li,{x:40,opacity:0,duration:.4,ease:'power2.in',onComplete:go}); else go();
});

// un-saving from this page: let the card leave, then redraw
saved.on((id,on)=>{
  const el=id&&!on&&$(`.card[data-id="${id}"]`,grid);
  if(el&&MOTION){gsap.to(el,{scale:.94,opacity:0,duration:.45,ease:'power2.in',onComplete:renderHomes});}
  else renderHomes();
});
tours.on(renderTours);
renderHomes(); renderTours();
})();
