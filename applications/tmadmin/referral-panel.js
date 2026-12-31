// R84 candidate only. No commercial activation, no code redemption or purchase.
const el=(tag,value='')=>{const n=document.createElement(tag);n.textContent=value;return n};
const button=(text,action)=>{const b=el('button',text);b.type='button';b.onclick=action;return b};
const field=(label,maxLength)=>{const input=el('input');input.placeholder=label;input.maxLength=maxLength;input.setAttribute('aria-label',label);return input};
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const label=x=>typeof x==='string'&&x.length>0&&x.length<=80;
export function validReferralPage(r,kind){
 if(!r||!['Promoters','Codes'].includes(kind)||typeof r.manage!=='boolean'||!Array.isArray(r.items)||r.items.length>25||!(r.after===null||hex(r.after)))return false;
 const seen=new Set();
 for(const x of r.items){
  if(!x||!hex(x.id)||seen.has(x.id)||!label(x.label)||!Number.isSafeInteger(x.version)||x.version<1||typeof x.enabled!=='boolean'||typeof x.effective!=='boolean'||(x.effective&&!x.enabled))return false;
  if(kind==='Codes'&&(!hex(x.promoter)||!/^[A-Z0-9-]{1,64}$/.test(x.label)||!(x.owner===null||label(x.owner))))return false;
  if(kind==='Promoters'&&(x.promoter!==null||x.owner!==null||x.effective!==x.enabled))return false;
  seen.add(x.id);
 }
 return r.after===null||(r.items.length===25&&r.after===r.items.at(-1).id);
}
export function referralRequest(kind,after){if(!['Promoters','Codes'].includes(kind)||!(after===null||hex(after)))throw Error('invalid list');return {appId:'autocheck',action:'list',kind,after};}

export function detailedRequest(kind,after){return {...referralRequest(kind,after),action:'listDetailed'};}
export function validDetailedPage(r,kind){
 if(!validReferralPage(r,kind))return false;
 return r.items.every(x=>{
  const qa=Object.hasOwn(x,'qaOnly');
  const keys='effective,enabled,id,label,owner,ownerEnabled,ownerVersion,promoter,'+(qa?'qaOnly,':'')+'retiredTo,subscribers,version';
  if(Object.keys(x).sort().join(',')!==keys)return false;
  if(qa&&(kind!=='Codes'||x.qaOnly!==true||x.effective||x.subscribers!==null))return false;
  if(!(x.subscribers===null||Number.isSafeInteger(x.subscribers)&&x.subscribers>=0))return false;
  if(!(x.retiredTo===null||kind==='Codes'&&hex(x.retiredTo)&&x.retiredTo!==x.id&&!x.enabled&&!x.effective))return false;
  return kind==='Promoters'?x.ownerVersion===null&&x.ownerEnabled===null:
    x.owner===null?x.ownerVersion===null&&x.ownerEnabled===null&&!x.effective:
    Number.isSafeInteger(x.ownerVersion)&&x.ownerVersion>0&&typeof x.ownerEnabled==='boolean'&&x.effective===(!qa&&x.enabled&&x.ownerEnabled);
 });
}
export function editReferralRequest(kind,id,name,version,enabled){
 if(!['Promoters','Codes'].includes(kind)||!hex(id)||!label(name)||name.trim()!==name||
  (kind==='Codes'&&!/^[A-Za-z0-9-]{1,64}$/.test(name))||!Number.isSafeInteger(version)||version<1||typeof enabled!=='boolean')throw Error('invalid edit');
 return {appId:'autocheck',action:'edit',kind,id,label:name,version,enabled};
}
const countText=n=>n===null?'—':String(n);
const stateText=x=>x.qaOnly===true?(x.enabled?'Test licență · activat în registru, fără efect comercial':'Test licență · dezactivat'):x.retiredTo?'Înlocuit · istoric':x.effective?'Activ în registru':x.enabled?'Promotor inactiv':'Inactiv';
export function mountReferral(host,call,active){
 const root=el('details'),body=el('div'),status=el('p'),rules=el('details');
 root.className='r84-referral-registry';rules.append(el('summary','Condiții promoționale'),el('p','Beneficiul promoțional se acordă o singură dată per cont Google Play eligibil. Ofertele pregătite sunt pentru plata automată: 10% reducere la primele 12 plăți lunare; la anual, economie totală de 48% Premium și 35% Fleet față de 12 luni la tariful lunar, în primul an plătit. O lună gratuită la anual numai dacă există eligibilitate. Apoi tariful normal. Plata anticipată nu are ofertă promoțională activă.'));
 root.append(el('summary','Promotori și coduri'),el('p','Validarea codurilor este disponibilă în backend. Ofertele promoționale Google Play nu sunt active.'),rules,status,body);
 status.setAttribute('role','status');host.append(root);
 let kind='Codes',history=[null],busy=false,loaded=false;
 const live=()=>root.isConnected&&root.open&&active();
 const invoke=async data=>{
  if(!live()||busy)return;
  busy=true;body.inert=true;status.textContent=data?'Se salvează…':'Se actualizează…';let saved=false;
  try{
   if(data){
    const reply=await call(data);
    if(!live())return;
    if(reply?.status!=='saved')throw Error('save');
    saved=true;
   }
   if(!live())return;
   const result=await call(detailedRequest(kind,history.at(-1)));
   if(!live())return;
   if(!validDetailedPage(result,kind))throw Error('invalid response');
   draw(result);loaded=true;
   status.textContent=saved?'Modificările au fost salvate.':'Registru actualizat.';
  }catch{
   if(!live())return;
   status.textContent=saved?'Salvat. Reîncarcă lista.':data?'Salvarea nu a fost confirmată. Reîncarcă lista înainte de a repeta.':'Registrul nu a putut fi încărcat. Reîncearcă.';
   body.replaceChildren(button('Reîncarcă lista',()=>invoke()));loaded=false;
  }finally{busy=false;body.inert=false}
 };
 function draw({items,manage,after}){
  const toolbar=el('div');toolbar.className='advanced-toolbar';
  const form=el('div');form.className='advanced-toolbar';form.hidden=true;
  const promoters=kind==='Promoters';
  function switchTo(k){if(!live()||busy||k===kind)return;kind=k;history=[null];invoke();}
  for(const [k,name] of [['Codes','Coduri și performanță'],['Promoters','Promotori']]){
   const b=button(name,()=>switchTo(k));b.setAttribute('aria-pressed',String(kind===k));b.disabled=kind===k;toolbar.append(b);
  }
  const refresh=button('Actualizează',()=>invoke());refresh.className='advanced-refresh';toolbar.append(refresh);
  const openForm=(title,initial,max,make,confirmation)=>{
   if(!live()||busy||!manage)return;
   form.hidden=false;const input=field(title,max);input.value=initial;
   const save=()=>{
    if(!live()||busy||!manage)return;
    const value=input.value.trim();let req;
    try{req=make(value);}catch{status.textContent='Nume sau cod invalid. Codurile acceptă litere latine, cifre și cratimă.';return;}
    if(!window.confirm(confirmation(value)))return;
    invoke(req);
   };
   form.replaceChildren(el('strong',title),input,button('Salvează',save),button('Renunță',()=>{form.hidden=true;form.replaceChildren()}));
   input.focus?.();
  };
  const create=(k,promoter,name)=>{
   if(!label(name)||k==='Codes'&&!/^[A-Za-z0-9-]{1,64}$/.test(name))throw Error('invalid');
   return {appId:'autocheck',action:'save',kind:k,label:name,promoter,enabled:true,version:0};
  };
  if(manage)toolbar.append(button('Adaugă promotor',()=>openForm('Numele promotorului','',80,v=>create('Promoters',null,v),v=>'Adaugi promotorul '+v+'?')));
  const note=el('p',promoters?'Total abonări confirmate pentru fiecare promotor, inclusiv codurile vechi.':'Abonări confirmate per cod, inclusiv perioada gratuită. Nu sunt numărate verificările, reînnoirile sau dispozitivele. — = statistică indisponibilă. Codurile de test sunt separate de abonările comerciale și se administrează doar prin fluxul QA controlat.');
  const summary=el('p',items.length+' înregistrări pe pagina '+history.length+(after?' · mai sunt rezultate':''));
  const wrap=el('div');wrap.className='cc-report-wrap r84-referral-table';
  const table=el('table'),thead=el('thead'),head=el('tr'),tbody=el('tbody');
  const headers=promoters?['Nume promotor','Abonați · total','Stare','Acțiuni']:['Nume promotor','Cod promotor','Abonați','Stare','Acțiuni'];
  for(const title of headers){const th=el('th',title);th.scope='col';head.append(th);}
  thead.append(head);table.append(thead,tbody);wrap.append(table);
  const toggle=(k,item)=>{if(!live()||busy||!manage)return;if(!window.confirm((item.enabled?'Dezactivezi ':'Activezi ')+item.label+' în registru?'))return;invoke(editReferralRequest(k,item.id,item.label,item.version,!item.enabled));};
  const renamePromoter=(id,name,version,enabled)=>openForm('Editează numele promotorului',name,80,v=>editReferralRequest('Promoters',id,v,version,enabled),v=>'Salvezi numele '+v+'? Identitatea și istoricul rămân neschimbate.');
  const addCode=(id,name)=>openForm('Cod pentru '+name,'',64,v=>create('Codes',id,v),v=>'Adaugi codul '+v+' pentru '+name+'?');
  for(const item of items){
   const tr=el('tr'),actions=el('div');actions.className='actions r84-referral-actions';
   const cells=promoters?[item.label,countText(item.subscribers),stateText(item)]:[item.owner||'Promotor indisponibil',item.label,item.qaOnly===true?'Nu se aplică':countText(item.subscribers),stateText(item)];
   for(const v of cells)tr.append(el('td',v));
   if(manage){
    if(promoters){
     actions.append(button('Editează numele',()=>renamePromoter(item.id,item.label,item.version,item.enabled)),button(item.enabled?'Dezactivează':'Activează',()=>toggle(kind,item)));
     if(item.enabled)actions.append(button('Adaugă cod',()=>addCode(item.id,item.label)));
    }else if(!item.retiredTo&&item.qaOnly!==true){
     if(item.owner!==null)actions.append(button('Editează numele',()=>renamePromoter(item.promoter,item.owner,item.ownerVersion,item.ownerEnabled)));
     actions.append(button('Editează codul',()=>openForm('Cod promotor',item.label,64,v=>editReferralRequest('Codes',item.id,v,item.version,item.enabled),v=>v.toUpperCase()===item.label?'Salvezi codul?':'Înlocuiești '+item.label+' cu '+v+'? Codul vechi devine inactiv și rămâne în istoric.')));
     if(item.enabled||item.ownerEnabled===true)actions.append(button(item.enabled?'Dezactivează':'Activează',()=>toggle(kind,item)));
    }
   }
   if(!actions.children.length)actions.append(el('span','—'));
   const td=el('td');td.append(actions);tr.append(td);tbody.append(tr);
  }
  if(!items.length){const tr=el('tr'),td=el('td',promoters?'Nu există promotori.':(manage?'Nu există coduri. Adaugă un cod din fila Promotori.':'Nu există coduri.'));td.colSpan=headers.length;tr.append(td);tbody.append(tr);}
  body.replaceChildren(toolbar,form,note,wrap,summary);
  const nav=el('div');nav.className='advanced-pagination';
  if(history.length>1)nav.append(button('Pagina anterioară',()=>{if(!live()||busy)return;history.pop();invoke();}));
  if(after)nav.append(button('Pagina următoare',()=>{if(!live()||busy)return;history.push(after);invoke();}));
  body.append(nav);
 }
 root.ontoggle=()=>{if(root.open&&!loaded)invoke();};
 return root;
}
