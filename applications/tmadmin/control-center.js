// Transitional shell: legacy authorization remains scoped to AutoCheck only.
export function createControlCenter() {
 const select=document.getElementById('cc-app'), nav=document.getElementById('admin-navigation');
 const legacy=document.getElementById('cc-legacy'), overview=document.getElementById('cc-overview'), context=document.getElementById('cc-context');
 let role=null;
 function render(){
  const active=!!role, auto=active&&select.value==='autocheck';
  legacy.hidden=!auto;nav.hidden=!auto;overview.hidden=!active||auto;
  context.textContent=!active?'':auto?'Conexiune AutoCheck existentă.':'Infrastructură centrală neconfigurată.';
  overview.replaceChildren();
  if(!active||auto)return;
  const h=document.createElement('h2');h.textContent=select.value==='all'?'Toate aplicațiile':'HomeCheck';overview.append(h);
  const p=document.createElement('p');p.textContent='Nu există încă o conexiune administrativă autorizată pentru această selecție. Nu sunt disponibile date agregate.';overview.append(p);
 }
 select.addEventListener('change',render);
 return {lock(){role=null;select.value='autocheck';render();},unlock(value){role=value;select.value='autocheck';for(const o of select.options)o.disabled=o.value!=='autocheck'&&role!=='super_admin';render();}};
}
