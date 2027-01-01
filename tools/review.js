// In the portable file, keep both views mounted so selections survive a switch.
function isControlRoute(){
 return ['#cisa','#verification'].includes(location.hash)||!!findControl(routeId());
}
function showPage(){
 const isCisa=isControlRoute(), active=isCisa?'cisa':'explorer';
 const changed=document.body.dataset.page!==active;
 document.body.dataset.page=active;
 $('#cisa').hidden=!isCisa;
 $('#explorer').hidden=isCisa;
 $('.skip').href='#'+active;
 const title=$('#'+active+' h1');
 document.title=title.textContent+' · Data Security Lab';
 for(const a of $$('nav a')){
  if(a.hash==='#'+active)a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 }
 if(changed){
  $('dialog')?.close();
  title.tabIndex=-1;
  title.focus({preventScroll:true});
  window.scrollTo(0,0);
 }
 const requested=findControl(routeId());
 if(requested&&requested!==current)selectControl(requested);
}
window.addEventListener('hashchange',showPage);
showPage();
