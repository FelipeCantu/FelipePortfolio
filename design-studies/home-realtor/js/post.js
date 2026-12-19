/* Blog post: /post?id=staging, built from the shared data file. */
(function(){
const {D,$,esc,post,agent,roll}=HR;
const root=$('#article');
const id=new URLSearchParams(location.search).get('id');
const p=post(id);
const setMeta=(t,d)=>{document.title=t; const m=$('meta[name="description"]'); m&&m.setAttribute('content',d);};
const nice=iso=>{const [y,m,d]=iso.split('-').map(Number); return new Date(y,m-1,d).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});};
const teaser=x=>`<article class="post rv" data-cat="${x.cat.toLowerCase()}">
  <div class="post-media"><img src="img/${x.img}.webp" width="${x.w}" height="${x.ht}" loading="lazy" decoding="async" alt="${esc(x.alt)}"></div>
  <div><p class="post-meta">${x.cat} · ${x.mins} min read</p><h3><a class="stretch" href="/post?id=${x.id}">${esc(x.t)}</a></h3><p class="ex">${esc(x.ex)}</p></div></article>`;

if(!p){
  setMeta('Post not found · Home Realtor (design study)','This blog post is not available. Read the latest notes from Home Realtor agents.');
  root.innerHTML=`<div class="wrap nf">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/blogs">Blogs</a><span aria-hidden="true">/</span><span aria-current="page">Not found</span></nav>
    <span class="kicker">Post not found</span><h1 class="h1">That note isn't here</h1>
    <p>${id?`There is no post called “${esc(id)}”. The link may be cut short.`:'This page needs a post in the address, like /post?id=staging.'} The latest posts are below and on the blog.</p>
    <div class="band-cta"><a class="btn" href="/blogs">${roll('Read the blog')}</a></div>
  </div>
  <section class="sec related" aria-label="Latest posts"><div class="wrap"><div class="posts">${D.posts.slice(0,3).map(teaser).join('')}</div></div></section>`;
  return;
}
const a=agent(p.agent);
setMeta(`${p.t} · Home Realtor blog (design study)`,p.ex);
const body=p.body.map(([t,x])=>t==='p'?`<p>${x}</p>`:t==='h2'?`<h2>${esc(x)}</h2>`:t==='ul'?`<ul>${x.map(li=>`<li>${esc(li)}</li>`).join('')}</ul>`:t==='quote'?`<blockquote class="pull rv"><p>“${esc(x)}”</p></blockquote>`:'').join('');
const more=D.posts.filter(x=>x.id!==p.id).sort((x,y)=>(x.cat===p.cat?0:1)-(y.cat===p.cat?0:1)).slice(0,2);
root.innerHTML=`<header class="article-head">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/blogs">Blogs</a><span aria-hidden="true">/</span><a href="/blogs?topic=${p.cat.toLowerCase()}">${p.cat}</a></nav>
    <h1 data-split>${esc(p.t)}</h1>
    <div class="article-meta">
      <div class="agent-mini"><span class="mono" aria-hidden="true">${a.ini}</span><div><b>${a.n}</b><span>${a.role}</span></div></div>
      <p class="facts-inline">${nice(p.date)} · ${p.mins} min read</p>
    </div>
  </div>
</header>
<div class="article-hero"><figure><img src="img/${p.img}.webp" width="${p.w}" height="${p.ht}" fetchpriority="high" alt="${esc(p.alt)}"></figure></div>
<div class="prose-wrap"><div class="prose">${body}</div>
  <p class="muted" style="margin-top:40px;padding-top:20px;border-top:1px solid var(--line);font-size:15px">Questions about this? <a class="tlink" href="/contact?topic=question&amp;agent=${a.id}">Ask ${a.n.split(' ')[0]} directly</a></p>
</div>
<section class="sec related" aria-labelledby="moreTitle">
  <div class="wrap">
    <div class="sec-head"><div><span class="kicker">Keep reading</span><h2 class="h2" id="moreTitle" data-split>More from the open houses</h2></div><a class="tlink" href="/blogs">All ${D.posts.length} posts</a></div>
    <div class="posts blog-grid more">${more.map(teaser).join('')}</div>
  </div>
</section>`;
})();
