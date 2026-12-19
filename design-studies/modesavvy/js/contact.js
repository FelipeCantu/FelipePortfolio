/* ModeSavvy contact: demo form (nothing is sent) and FAQ entries that open from links like /contact#returns. */
(function(){
'use strict';
const MS=window.MS, {$,$$}=MS;
const form=$('#contactForm'), err=$('#formErr'), done=$('#formDone');
const names={name:'your name',email:'an email address',message:'a message'};
form.addEventListener('submit',e=>{
  e.preventDefault();
  const bad=[];
  $$('[required]',form).forEach(i=>{
    const ok=i.type==='email'?/^\S+@\S+\.\S+$/.test(i.value.trim()):i.value.trim().length>0;
    i.setAttribute('aria-invalid',!ok);if(!ok)bad.push(i);
  });
  if(bad.length){err.textContent='Please add '+bad.map(i=>names[i.name]).join(', ').replace(/, ([^,]*)$/,' and $1')+'.';bad[0].focus();return;}
  err.textContent='';
  const first=form.elements.namedItem("name").value.trim().split(/\s+/)[0];
  done.innerHTML=`<h3>Thanks, ${MS.D.esc(first)}. This is a demo site, so nothing was sent.</h3><p>In the real boutique, someone from the studio would reply to ${MS.D.esc(form.elements.namedItem("email").value.trim())} within one working day.</p><button type="button" id="again">Write another message</button>`;
  form.hidden=true;done.hidden=false;done.focus();
  $('#again').addEventListener('click',()=>{form.reset();$$('[aria-invalid]',form).forEach(i=>i.removeAttribute('aria-invalid'));done.hidden=true;form.hidden=false;form.elements.namedItem("name").focus();});
});
form.addEventListener('input',e=>{if(e.target.getAttribute('aria-invalid')==='true'&&e.target.value.trim())e.target.removeAttribute('aria-invalid');});

/* open the FAQ entry a link points to */
function openHash(){
  const id=decodeURIComponent(location.hash.slice(1));if(!id)return;
  const el=document.getElementById(id);
  if(el&&el.tagName==='DETAILS'){el.open=true;
    setTimeout(()=>{MS.lenis?MS.lenis.scrollTo(el,{offset:-100}):el.scrollIntoView();},60);}
}
openHash();addEventListener('hashchange',openHash);
})();
