// Both requirement tabs share the reader in the single-file offline build.
function showPage(){
 if(location.hash==='#requirements-title')return;
 const requested=findControl(routeId());
 const active=requested?tabOf(requested):'explorer';
 const previous=document.body.dataset.page;
 document.body.dataset.page=active;
 $('#cisa').hidden=!requested;
 $('#explorer').hidden=!!requested;
 $('.skip').href=requested?'#requirements-title':'#explorer';
 if(requested){
  if(current!==requested)selectControl(requested);
  else if(previous!==active)renderCatalogue();
 }else{
  markTab(active);
  document.title=$('#explorer h1').textContent+' · Data Security Lab';
 }
 if(previous!==active){
  $('dialog')?.close();
  const title=$(requested?'#requirements-title':'#explorer h1');
  title.tabIndex=-1;
  title.focus({preventScroll:true});
  window.scrollTo(0,0);
 }
}
window.addEventListener('hashchange',showPage);
showPage();
