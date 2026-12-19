/* Contact: prefill from links like /contact?topic=tour&home=larkspur&agent=ben */
(function(){
const {$,home,agent}=HR;
const q=new URLSearchParams(location.search);
const topic=q.get('topic'), h=home(q.get('home')), a=agent(q.get('agent'));
const what=$('#cWhat');
if(topic&&[...what.options].some(o=>o.value===topic)) what.value=topic;
else if(h) what.value='tour';
if(h){$('#cHome').value=h.id; if(!q.get('agent')) $('#cAgent').value=h.agent;}
if(a) $('#cAgent').value=a.id;
})();
