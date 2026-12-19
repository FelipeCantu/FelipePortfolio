/* Neighborhoods: the map jumps to each area's section. */
(function(){
const {$,goTo,hoodMap}=HR;
hoodMap($('#hoods'),{samePage:true,onPick:h=>goTo('#'+h.slug)});
// arriving with a hash (from a listing page): land on the section once layout settles
if(location.hash&&$(location.hash)) addEventListener('load',()=>goTo(location.hash,{immediate:true}));
})();
