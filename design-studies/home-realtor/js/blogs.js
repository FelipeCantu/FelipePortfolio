/* Blogs index: filter posts by topic, kept in the URL (?topic=buying). */
(function(){
const {$,$$,MOTION,G,EASE}=HR;
const chips=$$('#cats .chip'), posts=$$('#postGrid .post');
const cats=chips.map(c=>c.dataset.cat);
let cur=new URLSearchParams(location.search).get('topic'); if(!cats.includes(cur)) cur='all';
function apply(animate){
  const fs=(MOTION&&animate&&window.Flip)?Flip.getState(posts):null;
  let n=0;
  posts.forEach(p=>{const ok=cur==='all'||p.dataset.cat===cur; p.hidden=!ok; if(ok) n++;});
  chips.forEach(c=>c.setAttribute('aria-pressed',c.dataset.cat===cur));
  $('#postCount').textContent=`${n} post${n===1?'':'s'}${cur==='all'?'':' about '+cur}`;
  history.replaceState(null,'',location.pathname+(cur==='all'?'':'?topic='+cur));
  if(fs) Flip.from(fs,{duration:.7,ease:'power3.inOut',absolute:true,onEnter:x=>gsap.fromTo(x,{opacity:0,y:30},{opacity:1,y:0,duration:.6,ease:EASE}),onLeave:x=>gsap.to(x,{opacity:0,duration:.3}),onComplete:()=>ScrollTrigger.refresh()});
  else if(G) ScrollTrigger.refresh();
}
chips.forEach(c=>c.addEventListener('click',()=>{cur=c.dataset.cat;apply(true);}));
apply(false);
})();
