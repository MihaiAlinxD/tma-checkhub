// Stage 15: administrative observation, never entitlement, revenue or marketing.
import {nonPositiveSubscription} from './marketing-subscription-candidate.js?v=c24-5-identity1';
const keys=['version','status','scope','app','identityId','plan','period','state','verifiedAt','expiresAt','authorization','commercialUse','accountBinding'];
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const time=x=>Number.isSafeInteger(x)&&x>0;
const blocked=x=>!x||x.reviewBlocked===true||x.erasurePending===true||x.privacyRestricted===true||x.excluded===true||Object.hasOwn(x,'minimizedAt');
export function sharedPlanView(response,link,now=Date.now()){
 const r=response?.sharedPlanObservation,contact=response?.contact,links=response?.identities;
 if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).length!==keys.length||!keys.every(k=>Object.hasOwn(r,k)))return null;
 if(!eligibleLink(response,link))return null;
 if(r.version!==1||!['last_verified_purchase','last_reported_free'].includes(r.status)||r.scope!=='admin_observation_only'||r.app!=='autocheck'||r.identityId!==link.identityId||r.authorization!==false||r.commercialUse!==false||r.accountBinding!==false)return null;
 const free=r.status==='last_reported_free';
 if(![now,r.verifiedAt,r.expiresAt].every(time)||r.verifiedAt>now||now>=r.expiresAt)return null;
 if(free){if(r.plan!=='free'||r.period!==null||r.state!=='REPORTED'||r.expiresAt!==r.verifiedAt+86400000)return null;}
 else if(!['premium','fleet'].includes(r.plan)||!['monthly','annual'].includes(r.period)||!['ACTIVE','CANCELED','IN_GRACE_PERIOD'].includes(r.state)||r.expiresAt>r.verifiedAt+900000)return null;
 if(['linkedAt','recoveredAt','emailChangedAt'].some(k=>link[k]!==undefined&&(!time(link[k])||link[k]>r.verifiedAt)))return null;
 if(free)return {label:'Free',state:'Raportat de aplicație',verifiedAt:r.verifiedAt,expiresAt:r.expiresAt,free:true};
 return {label:(r.plan==='premium'?'Premium':'Fleet')+' · '+(r.period==='monthly'?'Lunar':'Anual'),state:{ACTIVE:'Activ la verificare',CANCELED:'Anulat, încă valabil la verificare',IN_GRACE_PERIOD:'În perioada de grație la verificare'}[r.state],verifiedAt:r.verifiedAt,expiresAt:r.expiresAt};
}
export function displaySharedPlan(response,link,value,note,live,{clock=Date.now,schedule=setTimeout}={}){
 const view=sharedPlanView(response,link,clock());
 if(!view||!live())return false;
 value.textContent=view.free?'Free · raportat':view.label+' · observat';
 note.textContent=view.free?'Ultimul plan raportat de aplicație · '+new Date(view.verifiedAt).toLocaleString('ro-RO')+' · Nu confirmă lipsa tuturor achizițiilor Google Play sau eligibilitatea pentru marketing.':'Ultima achiziție verificată · '+view.state+' · '+new Date(view.verifiedAt).toLocaleString('ro-RO')+' · verificare valabilă până la '+new Date(view.expiresAt).toLocaleString('ro-RO')+'. Nu confirmă titularul abonamentului sau acordul de marketing.';
 function expire(){
  if(!live()||!value.isConnected||!note.isConnected)return;
  const left=view.expiresAt-clock();
  if(left>0){schedule(expire,left);return;}
  value.textContent='Necunoscut';note.textContent='Ultimul plan '+(view.free?'raportat':'verificat')+': '+view.label+' · '+new Date(view.verifiedAt).toLocaleString('ro-RO')+' · Verificarea a expirat. Actualizează profilul.';
 }
 schedule(expire,Math.max(1,view.expiresAt-clock()));
 return true;
}

function eligibleLink(response,link){
 const contact=response?.contact,links=response?.identities;
 if(blocked(link)||blocked(contact)||(response.marketing&&blocked(response.marketing))||link.app!=='autocheck'||link.reviewStatus!=='verified'||link.reviewBlocked!==false||link.autocheckProfile?.preferenceState!=='verified'||typeof contact.email!=='string'||!contact.email||contact.email!==link.email||!hex(link.identityId))return null;
 if(!Array.isArray(links)||links.length<1||links.length>100||links.some(l=>!l||!['autocheck','homecheck','tmacheckhub'].includes(l.app)))return null;
 const scoped=links.filter(l=>l.app==='autocheck'),live=scoped.filter(l=>l.reviewBlocked!==true);if(live.length!==1||live[0]!==link)return null;
 // Blocked historical identities never select the plan or provide authorization.
 for(const old of scoped){if(old===link)continue;
  if(old.reviewBlocked!==true||typeof old.reviewStatus!=='string'||!old.reviewStatus||old.reviewStatus==='verified'||/disput|contest|pending/i.test(old.reviewStatus)||old.erasurePending===true||old.privacyRestricted===true||old.excluded===true||Object.hasOwn(old,'minimizedAt')||!hex(old.identityId)||old.identityId===link.identityId||typeof old.uid!=='string'||!old.uid||typeof link.uid!=='string'||!link.uid||old.uid===link.uid||old.contactId!==link.contactId||old.email!==link.email)return null;
 }
 if(!nonPositiveSubscription(response.serviceSubscription,true)||!nonPositiveSubscription(response.subscriptionAttribution)||!nonPositiveSubscription(response.subscriptionCandidate)||response.subscriptionFreeObservation!=null)return null;
 return true;
}

const exactUsage=(x,fields)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));
const localTime=t=>new Date(t).toLocaleString('ro-RO');
const kinds={itp:'ITP',rca:'RCA',rovinieta:'Rovinietă',service:'Service'};
export function installationLines(response,link,now=Date.now()){
 const u=response?.sharedInstallationUsage;
 if(!exactUsage(u,['version','scope','identityId','installations','legacyPlan','authorization','commercialUse','accountBinding'])||
    !eligibleLink(response,link)||u.version!==1||u.scope!=='admin_installation_usage'||u.identityId!==link.identityId||
    u.authorization!==false||u.commercialUse!==false||u.accountBinding!==false||!Array.isArray(u.installations)||u.installations.length>192)return null;
 const lines=[],expires=[];
 const live=(x,keys,ttl)=>{
  if(!exactUsage(x,keys)||!time(x.reportedAt)||x.reportedAt>now||!time(x.expiresAt)||x.expiresAt<=now||x.expiresAt>x.reportedAt+ttl||
     ['linkedAt','recoveredAt','emailChangedAt'].some(k=>link[k]!==undefined&&(!time(link[k])||link[k]>x.reportedAt)))return false;
  expires.push(x.expiresAt);return true;
 };
 for(const [index,row] of u.installations.entries()){
  if(!exactUsage(row,['installation','plan','inventory','calendar','activity'])||row.installation!==index+1)return null;
  const plan=sharedPlanView({...response,sharedPlanObservation:row.plan},link,now);
  const items=[];
  if(plan){items.push(plan.label+' · '+plan.state+' · '+localTime(plan.verifiedAt));expires.push(plan.expiresAt);}
  const v=row.inventory,a=row.activity,c=row.calendar;
  if(live(v,['count','reportedAt','expiresAt'],2592000000)&&v.expiresAt===v.reportedAt+2592000000&&Number.isInteger(v.count)&&v.count>=0&&v.count<=100000)
   items.push('Vehicule raportate · '+v.count+' · '+localTime(v.reportedAt));
  if(live(a,['reportedAt','expiresAt'],10368000000))items.push('Ultima activitate raportată · '+localTime(a.reportedAt));
  if(live(c,['items','reportedAt','expiresAt'],172800000)&&c.expiresAt===c.reportedAt+172800000&&Array.isArray(c.items)&&c.items.length<=200){
   const day=Math.floor(c.reportedAt/86400000)*86400000;
   if(c.items.every(x=>exactUsage(x,['kind','dueDate'])&&typeof x.kind==='string'&&Object.hasOwn(kinds,x.kind)&&typeof x.dueDate==='string'&&/^20\d\d-\d\d-\d\d$/.test(x.dueDate)&&Date.parse(x.dueDate)>=day&&Date.parse(x.dueDate)<=day+31*86400000&&new Date(x.dueDate).toISOString().slice(0,10)===x.dueDate)){
    items.push('Calendar raportat · '+localTime(c.reportedAt));
    for(const x of [...c.items].sort((a,b)=>a.dueDate.localeCompare(b.dueDate)))items.push(kinds[x.kind]+' · '+x.dueDate.split('-').reverse().join('.'));
    if(!c.items.length)items.push('Niciun termen în intervalul raportat');
   }
  }
  if(items.length){if(!plan)items.unshift('Plan neconfirmat');lines.push({title:'Instalarea '+row.installation,items});}
 }
 return {lines,next:expires.length?Math.min(...expires):null};
}
export function displayInstallations(response,link,parent,current){
 const box=document.createElement('section');
 function draw(){
  if(!current())return;
  box.replaceChildren();
  const result=installationLines(response,link);
  if(!result?.lines.length)return;
  for(const row of result.lines){
   const title=document.createElement('strong');title.textContent=row.title;box.append(title);
   for(const text of row.items){const p=document.createElement('div');p.textContent=text;box.append(p);}
  }
  const note=document.createElement('small');
  note.textContent='Numerele instalărilor sunt orientative. Același vehicul sau abonament poate apărea pe mai multe telefoane.';
  box.append(note);
  if(result.next)setTimeout(()=>{if(box.isConnected)draw();},Math.min(2147483647,Math.max(1,result.next-Date.now())));
 }
 parent.append(box);draw();
}
