// Shared visual selector; native select remains the authoritative value and event source.
const views=new WeakMap();
let active=null;
export function syncDropdown(select){views.get(select)?.();}
export function enhanceDropdown(select){
 if(views.has(select))return;
 const wrap=document.createElement('div');wrap.className='broker-dropdown admin-dropdown';
 const toggle=document.createElement('button');toggle.type='button';toggle.className='broker-dropdown-toggle';toggle.setAttribute('aria-expanded','false');
 const list=document.createElement('div');list.className='broker-dropdown-list';list.hidden=true;
 list.id='admin-choices-'+(++enhanceDropdown.count);toggle.setAttribute('aria-controls',list.id);
 const label=select.closest('label');const labelText=label?[...label.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim():'';
 select.after(wrap);wrap.append(toggle,list);select.hidden=true;
 const close=()=>{list.hidden=true;toggle.setAttribute('aria-expanded','false');if(active===close)active=null;};
 const render=()=>{toggle.textContent=select.selectedOptions[0]?.textContent||'';toggle.setAttribute('aria-label',[labelText,toggle.textContent].filter(Boolean).join(': '));toggle.disabled=select.disabled; if(select.disabled)close();};
 const options=()=>[...list.querySelectorAll('button:not(:disabled)')];
 const open=()=>{if(select.disabled||toggle.disabled)return;active?.();list.replaceChildren();for(const option of select.options){if(option.hidden)continue;const b=document.createElement('button');b.type='button';b.textContent=option.textContent;b.disabled=option.disabled||!!option.closest('optgroup')?.disabled;b.setAttribute('aria-pressed',String(option.selected));b.addEventListener('click',()=>{if(select.disabled||toggle.disabled)return;const changed=select.value!==option.value;select.value=option.value;close();render();toggle.focus();if(changed)select.dispatchEvent(new Event('change',{bubbles:true}));});list.append(b);}list.hidden=false;toggle.setAttribute('aria-expanded','true');active=close;const selected=list.querySelector('[aria-pressed=true]:not(:disabled)')||options()[0];selected?.focus({preventScroll:true});selected?.scrollIntoView({block:'nearest'});};
 toggle.addEventListener('click',()=>list.hidden?open():close());
 wrap.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();toggle.focus();}else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();if(list.hidden){open();return;}const a=options(),i=a.indexOf(document.activeElement);const next=e.key==='Home'?0:e.key==='End'?a.length-1:e.key==='ArrowDown'?Math.min(a.length-1,i+1):Math.max(0,i-1);a[next]?.focus();}});
 wrap.addEventListener('focusout',e=>{if(!wrap.contains(e.relatedTarget))close();});
 select.addEventListener('change',()=>{close();render();});
 new MutationObserver(render).observe(select,{attributes:true,childList:true,subtree:true,characterData:true});
 views.set(select,render);render();
}
enhanceDropdown.count=0;
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.admin-dropdown'))active?.();});
