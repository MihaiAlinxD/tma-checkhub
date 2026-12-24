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
export function mountReferral(host,call,active){
 const root=el('details'),body=el('div'),status=el('p');
 root.append(el('summary','Promotori și coduri'),el('p','Codurile sunt valabile doar la abonamentele cu reînnoire automată. Promoțiile nu sunt active.'),status,body);
 status.setAttribute('role','status');host.append(root);
 let kind='Promoters',history=[null],busy=false,loaded=false;
 const live=()=>root.isConnected&&active();
 const invoke=async data=>{
  if(!live()||busy||!root.open)return;
  busy=true;body.inert=true;status.textContent='Se verifică…';let saved=false;
  try{
   if(data){
    const reply=await call({appId:'autocheck',action:'save',...data});
    if(!live())return;
    if(reply?.status!=='saved')throw Error('save');
    saved=true;
   }
   if(!live())return;
   const result=await call(referralRequest(kind,history.at(-1)));
   if(!live())return;
   if(!validReferralPage(result,kind))throw Error('invalid response');
   draw(result);loaded=true;
   status.textContent=(saved?'Modificările au fost salvate. ':'')+'Un cod per cont. Prima lună plătită: reducere de 10%. Primul an plătit: economie de 48% la Premium și 35% la Fleet față de 12 luni la tariful lunar. O lună gratuită la anual cu reînnoire, numai dacă există eligibilitate. Apoi tariful normal. Promoțiile nu sunt active.';
  }catch{
   if(!live())return;
   status.textContent=saved?'Salvat. Reîncarcă lista.':'Acces indisponibil. Reîncarcă lista pentru a vedea starea actuală. Nu repeta salvarea automat.';
   body.replaceChildren(button('Reîncarcă lista',()=>invoke()));
  }finally{busy=false;body.inert=false}
 };
 function draw({items,manage,after}){
  const toolbar=el('div');toolbar.className='advanced-toolbar';const promoters=kind==='Promoters';
  toolbar.append(button(promoters?'Vezi codurile':'Vezi promotorii',()=>{if(!live()||busy)return;kind=promoters?'Codes':'Promoters';history=[null];invoke();}),button('Actualizează',()=>invoke()));
  body.replaceChildren(el('h4',promoters?'Promotori':'Coduri promoționale'),toolbar);
  function save(name,promoter,enabled,version,k){
   if(!live()||busy||!manage)return;
   if(!label(name)||k==='Codes'&&!/^[A-Za-z0-9-]{1,64}$/.test(name)){status.textContent='Completează numele sau folosește un cod cu litere latine, cifre și cratime.';return;}
   if(!window.confirm((enabled?'Activezi ':'Dezactivezi ')+name+' în registrul intern? Aceasta nu activează oferta Google Play.'))return;
   invoke({kind:k,label:name,promoter,enabled,version});
  }
  if(manage&&promoters){
   const name=field('Numele promotorului',80);
   toolbar.append(name,button('Adaugă promotor',()=>save(name.value.trim(),null,true,0,kind)));
  }
  if(!items.length)body.append(el('p','Nu există înregistrări pe această pagină.'));
  for(const item of items){
   const row=el('div');row.className='advanced-toolbar';row.append(el('strong',item.label));
   if(!promoters)row.append(el('span',item.owner||'Promotor indisponibil'));
   row.append(el('span',item.effective?'Activ în registru':item.enabled?'Promotor inactiv':'Inactiv'));
   if(manage){
    row.append(button(item.enabled?'Dezactivează':'Activează',()=>save(item.label,item.promoter,!item.enabled,item.version,kind)));
    if(promoters&&item.enabled){const code=field('Cod pentru '+item.label,64);row.append(code,button('Adaugă cod',()=>save(code.value.trim(),item.id,true,0,'Codes')));}
   }
   body.append(row);
  }
  if(history.length>1)body.append(button('Pagina anterioară',()=>{if(!live()||busy)return;history.pop();invoke();}));
  if(after)body.append(button('Pagina următoare',()=>{if(!live()||busy)return;history.push(after);invoke();}));
 }
 root.ontoggle=()=>{if(root.open&&!loaded)invoke()};
 return root;
}
