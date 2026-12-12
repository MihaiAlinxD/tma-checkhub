// History uses the existing authorized Contact360 callable. No client-side database reads.
export function mountHistory(host,contactId,isCurrent,call,purposeLabel,statusLabel){
 const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;};
 const tools=el('div','',host);tools.className='ct360-history-tools';const status=el('p','',host);status.setAttribute('role','status');
 const footer=el('div','',host);footer.className='ct360-history-footer';const sizeLabel=el('label','Pe pagină ',footer),size=el('select','',sizeLabel);size.dataset.noEnhance='true';for(const n of [5,10,20]){const opt=el('option',String(n),size);opt.value=String(n);}size.value='10';
 const back=el('button','‹ Anterior',footer),next=el('button','Următor ›',footer),first=el('button','Prima pagină',footer);for(const b of [back,next,first])b.type='button';
 const filter=(label,choices)=>{const l=el('label',label,tools),n=el('select','',l);n.dataset.noEnhance='true';for(const [v,t] of choices){const o=el('option',t,n);o.value=v;}n.value=choices[0][0];return n;};
 const purpose=filter('Scop ',[['','Toate'],['marketing_news','Noutăți'],['marketing_offers','Oferte'],['marketing_cross_app','Alte aplicații'],['service_reminders','Remindere'],['marketing','Marketing general']]);
 const state=filter('Stare ',[['','Toate'],['granted','Acordat'],['withdrawn','Retras'],['unknown','Necunoscut']]);
 const order=filter('Ordine ',[['desc','Cele mai recente'],['asc','Cele mai vechi']]);
 const dateLabel=el('label','Data (UTC) ',tools),day=el('input','',dateLabel);day.type='date';day.value='';
 const reset=el('button','Resetează filtrele',tools);reset.type='button';
 const tableWrap=el('div','',host);tableWrap.className='ct360-history-table';host.append(footer);
 let stack=[],cursor=null,page=1,request=0,loading=false;
 const live=()=>host.isConnected&&isCurrent();
 function controls(){back.disabled=loading||!stack.length;next.disabled=loading||cursor===null;first.disabled=loading||page===1;size.disabled=loading;for(const f of [purpose,state,order,day,reset])f.disabled=loading;}
 async function load(target,proposedStack,proposedPage){
  if(loading||!live())return;loading=true;const seq=++request;controls();status.textContent='Se încarcă istoricul…';
  try{
   const limit=Number(size.value),r=await call('ccCrmContact360',{contactId,historyOnly:true,limit,cursor:target,purpose:purpose.value,state:state.value,order:order.value,day:day.value});
   if(!live()||seq!==request)return;
   if(r?.version!==1||!Array.isArray(r.history)||r.history.length>limit||!(r.cursor===null||typeof r.cursor==='string'&&/^[a-f0-9]{64}$/.test(r.cursor))||(r.cursor!==null&&((r.history.length!==limit&&r.scanLimited!==true)||r.cursor===target)))throw Error('History contract');
   stack=proposedStack;page=proposedPage;cursor=r.cursor;tableWrap.replaceChildren();
   const table=el('table','',tableWrap),head=el('thead','',table),tr=el('tr','',head);for(const v of ['Data și ora','Scop','Decizie','Rezultat'])el('th',v,tr);const body=el('tbody','',table);
   for(const h of r.history){const row=el('tr','',body);for(const v of [Number.isSafeInteger(h.receivedAt)?new Date(h.receivedAt).toLocaleString('ro-RO'):'—',purposeLabel(h.purpose),({granted:'Acordat',withdrawn:'Retras',unknown:'Necunoscut'})[h.state]||'Necunoscut',h.status?statusLabel(h.status):'—'])el('td',v,row);}
   status.textContent=`Pagina ${page} · ${r.history.length} evenimente${cursor!==null?' · mai există evenimente de verificat':''}${r.scanLimited===true?' · scanare limitată, continuă cu Următor':''}`;
   if(!r.history.length)el('p',cursor===null?'Nu există rezultate în intervalul rămas.':'Nicio potrivire în acest lot. Continuă cu Următor.',tableWrap);
  }catch{if(live()&&seq===request){status.textContent='Istoricul nu a putut fi încărcat. Reîncarcă prima pagină.';tableWrap.replaceChildren();cursor=null;stack=[];page=1;}}
  finally{if(live()&&seq===request){loading=false;controls();first.disabled=false;}}
 }
 // The stack stores the anchor used for the current page; first page uses null.
 let currentAnchor=null;
 next.onclick=()=>{const anchor=cursor;if(anchor!==null)navigate(anchor,[...stack,currentAnchor],page+1);};
 back.onclick=()=>{if(stack.length)navigate(stack.at(-1),stack.slice(0,-1),page-1);};
 async function navigate(anchor,s,p){if(loading||!live())return;await load(anchor,s,p);if(live())currentAnchor=page===p?anchor:null;}
 first.onclick=()=>navigate(null,[],1);size.onchange=()=>navigate(null,[],1);for(const f of [purpose,state,order,day])f.onchange=()=>navigate(null,[],1);reset.onclick=()=>{if(loading)return;purpose.value='';state.value='';order.value='desc';day.value='';navigate(null,[],1);};navigate(null,[],1);
}
