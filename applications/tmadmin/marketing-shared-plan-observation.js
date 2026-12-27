// Stage 15: administrative observation, never entitlement, revenue or marketing.
import {nonPositiveSubscription} from './marketing-subscription-candidate.js?v=c24-5-identity1';
const keys=['version','status','scope','app','identityId','plan','period','state','verifiedAt','expiresAt','authorization','commercialUse','accountBinding'];
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const time=x=>Number.isSafeInteger(x)&&x>0;
const blocked=x=>!x||x.reviewBlocked===true||x.erasurePending===true||x.privacyRestricted===true||x.excluded===true||Object.hasOwn(x,'minimizedAt');
export function sharedPlanView(response,link,now=Date.now()){
 const r=response?.sharedPlanObservation,contact=response?.contact,links=response?.identities;
 if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).length!==keys.length||!keys.every(k=>Object.hasOwn(r,k)))return null;
 if(blocked(link)||blocked(contact)||(response.marketing&&blocked(response.marketing))||link.app!=='autocheck'||link.reviewStatus!=='verified'||link.reviewBlocked!==false||link.autocheckProfile?.preferenceState!=='verified'||typeof contact.email!=='string'||!contact.email||contact.email!==link.email||!hex(link.identityId))return null;
 if(!Array.isArray(links)||links.length<1||links.length>100||links.some(l=>!l||!['autocheck','homecheck','tmacheckhub'].includes(l.app)))return null;
 const scoped=links.filter(l=>l.app==='autocheck'),live=scoped.filter(l=>l.reviewBlocked!==true);if(live.length!==1||live[0]!==link)return null;
 // Blocked historical identities never select the plan or provide authorization.
 for(const old of scoped){if(old===link)continue;
  if(old.reviewBlocked!==true||typeof old.reviewStatus!=='string'||!old.reviewStatus||old.reviewStatus==='verified'||/disput|contest|pending/i.test(old.reviewStatus)||old.erasurePending===true||old.privacyRestricted===true||old.excluded===true||Object.hasOwn(old,'minimizedAt')||!hex(old.identityId)||old.identityId===link.identityId||typeof old.uid!=='string'||!old.uid||typeof link.uid!=='string'||!link.uid||old.uid===link.uid||old.contactId!==link.contactId||old.email!==link.email)return null;
 }
 if(!nonPositiveSubscription(response.serviceSubscription,true)||!nonPositiveSubscription(response.subscriptionAttribution)||!nonPositiveSubscription(response.subscriptionCandidate)||response.subscriptionFreeObservation!=null)return null;
 if(![1,2].includes(r.version)||!['last_verified_purchase','last_reported_free'].includes(r.status)||r.scope!=='admin_observation_only'||r.app!=='autocheck'||r.identityId!==link.identityId||r.authorization!==false||r.commercialUse!==false||r.accountBinding!==false)return null;
 const free=r.status==='last_reported_free';
 const historical=r.version===2;
 if(![now,r.verifiedAt].every(time)||r.verifiedAt>now|| (historical?r.expiresAt!==null:(!time(r.expiresAt)||now>=r.expiresAt)))return null;
 if(free){if(r.plan!=='free'||r.period!==null||r.state!=='REPORTED'||!historical&&r.expiresAt!==r.verifiedAt+86400000)return null;}
 else if(!['premium','fleet'].includes(r.plan)||!['monthly','annual'].includes(r.period)||!['ACTIVE','CANCELED','IN_GRACE_PERIOD'].includes(r.state)||!historical&&r.expiresAt>r.verifiedAt+900000)return null;
 if(['linkedAt','recoveredAt','emailChangedAt'].some(k=>link[k]!==undefined&&(!time(link[k])||link[k]>r.verifiedAt)))return null;
 if(free)return {label:'Free',state:'Raportat de aplicație',verifiedAt:r.verifiedAt,expiresAt:r.expiresAt,free:true};
 return {label:(r.plan==='premium'?'Premium':'Fleet')+' · '+(r.period==='monthly'?'Lunar':'Anual'),state:{ACTIVE:'Activ la verificare',CANCELED:'Anulat, încă valabil la verificare',IN_GRACE_PERIOD:'În perioada de grație la verificare'}[r.state],verifiedAt:r.verifiedAt,expiresAt:r.expiresAt};
}
export function displaySharedPlan(response,link,value,note,live,{clock=Date.now,schedule=setTimeout}={}){
 const view=sharedPlanView(response,link,clock());
 if(!view||!live())return false;
 value.textContent=view.free?'Free · raportat':view.label+' · observat';
 note.textContent=view.free?'Ultimul plan raportat de aplicație · '+new Date(view.verifiedAt).toLocaleString('ro-RO')+' · Nu confirmă lipsa tuturor achizițiilor Google Play sau eligibilitatea pentru marketing.':'Ultima achiziție verificată · '+view.state+' · '+new Date(view.verifiedAt).toLocaleString('ro-RO')+' · verificare valabilă până la '+new Date(view.expiresAt).toLocaleString('ro-RO')+'. Nu confirmă titularul abonamentului sau acordul de marketing.';
 if(view.expiresAt===null){
  note.textContent=(view.free?'Ultimul plan raportat de aplicație':'Ultimul plan verificat · '+view.state)+' · '+new Date(view.verifiedAt).toLocaleString('ro-RO')+' · Istoric administrativ, nu confirmă starea curentă a abonamentului, titularul sau eligibilitatea pentru marketing.';
  return true;
 }
 function expire(){
  if(!live()||!value.isConnected||!note.isConnected)return;
  const left=view.expiresAt-clock();
  if(left>0){schedule(expire,left);return;}
  value.textContent='Necunoscut';note.textContent='Ultimul plan '+(view.free?'raportat':'verificat')+': '+view.label+' · '+new Date(view.verifiedAt).toLocaleString('ro-RO')+' · Verificarea a expirat. Actualizează profilul.';
 }
 schedule(expire,Math.max(1,view.expiresAt-clock()));
 return true;
}
