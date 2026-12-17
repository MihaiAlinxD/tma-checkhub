import {contact360ReportIdentity} from './marketing-contact360-preview.js?v=c03unified-release1';
// P05D: safe display of a unique diagnostic match, never a verified account entitlement.
// Operational display only: retain all privacy vetoes and accept the intact
// initial quarantine for missing optional preferences, not any other restriction.
export function operationalPlanLink(link,contact){
 const restricted=x=>!x||x.privacyRestricted===true||x.erasurePending===true||x.excluded===true||x.minimizedAt!==undefined;
 if(restricted(link)||restricted(contact)||contact.reviewBlocked===true||link.app!=='autocheck'||link.email!==contact.email)return false;
 if(link.reviewBlocked===false&&link.reviewStatus==='verified'&&link.autocheckProfile?.preferenceState==='verified')return true;
 return link.reviewBlocked===true&&['source_missing','verified'].includes(link.reviewStatus)&&Number.isSafeInteger(link.autocheckInitialQuarantineAt)&&link.autocheckInitialQuarantineAt>0&&link.autocheckInitialQuarantineAt===link.createdAt&&link.autocheckProfile?.preferenceState==='source_missing'&&link.autocheckProfile.preferenceUpdatedAt===null&&['recoveredAt','emailChangedAt','linkedAt','linkedFromIdentityId','minimizedAt'].every(k=>link[k]===undefined);
}
// Only exact negative observation envelopes permit the independent Free report.
export function nonPositiveSubscription(r,service=false){
 if(r==null)return true;
 if(r.version!==1||r.status!=='unknown'||r.authorization!==false)return false;
 return service?Object.keys(r).length===5&&r.scope==='account_observation'&&r.commercialUse===false:Object.keys(r).length===4&&r.accountBinding===false;
}

export function subscriptionCandidate(r,link,contact,now=Date.now(),operational=false){
 const blocked=x=>!x||x.privacyRestricted===true||x.erasurePending===true||x.reviewBlocked===true||x.excluded===true||x.minimizedAt!==undefined;
 if((operational?!operationalPlanLink(link,contact):blocked(link)||blocked(contact)||link.app!=='autocheck'||link.email!==contact.email||link.autocheckProfile?.preferenceState!=='verified')||!r||Object.keys(r).length!==11||typeof r.identityId!=='string'||!/^[a-f0-9]{64}$/.test(r.identityId)||r.identityId!==link.identityId||r.version!==1||r.status!=='candidate'||r.authorization!==false||r.accountBinding!==false||r.app!=='autocheck'||!['premium','fleet'].includes(r.plan)||!['monthly','annual'].includes(r.period)||!['ACTIVE','IN_GRACE_PERIOD','CANCELED'].includes(r.state)||!Number.isSafeInteger(r.verifiedAt)||r.verifiedAt<=0||r.verifiedAt>now||now-r.verifiedAt>=8*3600000||!Number.isSafeInteger(r.expiresAt)||r.expiresAt<=now)return null;
 return {plan:r.plan==='premium'?'Premium':'Fleet',period:r.period==='monthly'?'Lunar':'Anual',state:{ACTIVE:'Activ',IN_GRACE_PERIOD:'Perioadă de grație',CANCELED:'Anulat, încă valabil'}[r.state],expiresAt:r.expiresAt,verifiedAt:r.verifiedAt};
}

// P05E: only the unique AutoCheck link is eligible; do not reuse another app’s candidate.
export function scopedSubscriptionCandidate(r,link,contact,links,now=Date.now(),operational=false){
 if(!Array.isArray(links)||links.length<1||links.length>100||links.some(l=>!l||!['autocheck','homecheck','tmacheckhub'].includes(l.app)))return null;
 const scoped=links.filter(l=>l.app==='autocheck');
 if(scoped.length!==1||scoped[0]!==link)return null;
 return subscriptionCandidate(r,link,contact,now,operational);
}

// P05M: explicit V3 attribution is distinct from a diagnostic candidate.
export function scopedSubscriptionAttribution(r,link,contact,links,now=Date.now()){
 if(r?.status==='expired_attributed')return scopedExpiredAttribution(r,link,contact,links,now);
 if(!r||Object.keys(r).length!==12||r.version!==1||r.status!=='attributed'||!Number.isSafeInteger(r.retainUntil)||r.retainUntil<=now||r.retainUntil>now+366*86400000)return null;
 const {retainUntil,...candidate}=r;
 const visible=scopedSubscriptionCandidate({...candidate,status:'candidate'},link,contact,links,now);
 return visible?{...visible,retainUntil}:null;
}

// P05O: device-reported absence of visible purchases, NOT account-level Free.
export function scopedFreeObservation(r,link,contact,links,now=Date.now()){
 const blocked=x=>!x||x.privacyRestricted===true||x.erasurePending===true||x.reviewBlocked===true||x.excluded===true||x.minimizedAt!==undefined;
 if(blocked(link)||blocked(contact)||link.app!=='autocheck'||link.email!==contact.email||link.autocheckProfile?.preferenceState!=='verified'||!Array.isArray(links)||links.length<1||links.length>100||links.some(l=>!l||!['autocheck','homecheck','tmacheckhub'].includes(l.app)))return null;
 const scoped=links.filter(l=>l.app==='autocheck');if(scoped.length!==1||scoped[0]!==link)return null;
 if(!r||Object.keys(r).length!==8||r.version!==1||r.status!=='device_reported'||r.app!=='autocheck'||r.scope!=='device_only'||r.commercialUse!==false||typeof r.identityId!=='string'||!/^[a-f0-9]{64}$/.test(r.identityId)||r.identityId!==link.identityId||!Number.isSafeInteger(r.reportedAt)||r.reportedAt<=0||r.reportedAt>now||!Number.isSafeInteger(r.expiresAt)||r.expiresAt!==r.reportedAt+86400000||r.expiresAt<=now)return null;
 return {reportedAt:r.reportedAt,expiresAt:r.expiresAt};
}

// P05P4: last observed expired purchase, never a current account plan.
function scopedExpiredAttribution(r,link,contact,links,now){
 const blocked=x=>!x||x.privacyRestricted===true||x.erasurePending===true||x.reviewBlocked===true||x.excluded===true||x.minimizedAt!==undefined;
 if(blocked(link)||blocked(contact)||link.app!=='autocheck'||link.email!==contact.email||link.autocheckProfile?.preferenceState!=='verified'||!Array.isArray(links)||links.length<1||links.length>100||links.some(l=>!l||!['autocheck','homecheck','tmacheckhub'].includes(l.app)))return null;
 const scoped=links.filter(l=>l.app==='autocheck');if(scoped.length!==1||scoped[0]!==link)return null;
 if(Object.keys(r).length!==12||r.version!==1||r.status!=='expired_attributed'||r.app!=='autocheck'||r.authorization!==false||r.accountBinding!==false||r.identityId!==link.identityId||typeof r.identityId!=='string'||!/^[a-f0-9]{64}$/.test(r.identityId)||!['premium','fleet'].includes(r.plan)||!['monthly','annual'].includes(r.period)||r.state!=='EXPIRED'||!Number.isSafeInteger(r.verifiedAt)||r.verifiedAt<=0||r.verifiedAt>now||now-r.verifiedAt>=8*3600000||!Number.isSafeInteger(r.expiresAt)||r.expiresAt<=0||r.expiresAt>r.verifiedAt||!Number.isSafeInteger(r.retainUntil)||r.retainUntil<=now||r.retainUntil>r.expiresAt+86400000)return null;
 return {plan:r.plan==='premium'?'Premium':'Fleet',period:r.period==='monthly'?'Lunar':'Anual',state:'Expirat · plan istoric',expiresAt:r.expiresAt,verifiedAt:r.verifiedAt,retainUntil:r.retainUntil,historical:true};
}

// Admin service envelope only; never infer paid ownership or Free from a missing row.
// Contact360 has independently selected the current identity at the source. Keep
// all other identities visible; only the service observation's validator uses this scope.
function operationalServiceLinks(links,link,contact,proof){
 if(!Array.isArray(links)||!links.length||links.length>100||links.some(l=>!l||!['autocheck','homecheck','tmacheckhub'].includes(l.app)))return links;
 const peers=links.filter(l=>l.app==='autocheck');
 if(peers.length<2||!peers.includes(link)||!proof||!['default_free','verified_paid','verified_expired'].includes(proof.status)||proof.identityId!==link?.identityId||proof.authorization!==false||proof.commercialUse!==false||link.reviewStatus!=='verified'||link.reviewBlocked!==false||link.autocheckProfile?.preferenceState!=='verified'||!operationalPlanLink(link,contact)||!contact360ReportIdentity(link,contact,links))return links;
 if(peers.some(p=>p!==link&&(p.reviewBlocked!==true||p.reviewStatus!=='missing'||p.privacyRestricted===true||p.erasurePending===true||p.excluded===true||p.minimizedAt!==undefined)))return links;
 return [link];
}

// Closure11: account service observation, not commercial attribution or authorization.
export function scopedServiceSubscription(r,link,contact,links,now=Date.now()){
 links=operationalServiceLinks(links,link,contact,r);
 if(!r||Object.keys(r).length!==15||!['verified_paid','verified_expired'].includes(r.status)||r.scope!=='account_observation'||r.provider!=='google_play'||r.commercialUse!==false||r.offerConsentVerified!==false||!['recurring','prepaid'].includes(r.billing)||!Number.isSafeInteger(r.validUntil)||r.validUntil!==(r.status==='verified_expired'?r.verifiedAt+8*3600000:Math.min(r.expiresAt,r.verifiedAt+8*3600000))||r.validUntil<=now)return null;
 if(r.status==='verified_expired'){
  if(!operationalPlanLink(link,contact)||!Array.isArray(links)||links.length<1||links.length>100||links.some(l=>!l||!['autocheck','homecheck','tmacheckhub'].includes(l.app)))return null;
  const scoped=links.filter(l=>l.app==='autocheck');if(scoped.length!==1||scoped[0]!==link||!['version','status','scope','authorization','provider','plan','period','billing','state','expiresAt','verifiedAt','validUntil','identityId','commercialUse','offerConsentVerified'].every(k=>Object.hasOwn(r,k))||r.version!==1||r.authorization!==false||r.identityId!==link.identityId||!/^[a-f0-9]{64}$/.test(r.identityId)||!['premium','fleet'].includes(r.plan)||!['monthly','annual'].includes(r.period)||r.state!=='EXPIRED'||!Number.isSafeInteger(r.expiresAt)||r.expiresAt<=0||!Number.isSafeInteger(r.verifiedAt)||r.expiresAt>r.verifiedAt||r.verifiedAt>now)return null;
  return {plan:r.plan==='premium'?'Premium':'Fleet',period:r.period==='monthly'?'Lunar':'Anual',state:'Expirat · plan anterior',expiresAt:r.expiresAt,verifiedAt:r.verifiedAt,historical:true};
 }
 const {scope,provider,commercialUse,offerConsentVerified,billing,validUntil,...rest}=r;
 return scopedSubscriptionCandidate({...rest,status:'candidate',accountBinding:false,app:'autocheck'},link,contact,links,now,true);
}

// One administrative display projection, ordered by evidence quality. No new
// entitlement, marketing permission, or inference from absent purchases.
// Default is the base plan calculated by the existing administrative backend.
// This is neither paid authority nor a claim that Google Play has no historical purchases.
export function scopedDefaultFree(response,link){
 const r=response?.serviceSubscription,contact=response?.contact,links=operationalServiceLinks(response?.identities,link,contact,r);
 if(!operationalPlanLink(link,contact)||response.marketing?.excluded===true||!Array.isArray(links)||!links.length||links.length>100||links.some(l=>!l||!['autocheck','homecheck','tmacheckhub'].includes(l.app)))return null;
 const scoped=links.filter(l=>l.app==='autocheck');if(scoped.length!==1||scoped[0]!==link)return null;
 if(!r||Object.keys(r).length!==7||r.version!==1||r.status!=='default_free'||r.scope!=='account_plan'||r.authorization!==false||r.commercialUse!==false||r.plan!=='free'||typeof r.identityId!=='string'||!/^[a-f0-9]{64}$/.test(r.identityId)||r.identityId!==link.identityId)return null;
 if(!nonPositiveSubscription(response.subscriptionAttribution)||!nonPositiveSubscription(response.subscriptionCandidate))return null;
 return {kind:'default_free',plan:'Free'};
}

export function subscriptionDisplay(response,link,now=Date.now()){
 const {contact,identities}=response;
 const args=[link,contact,identities,now];
 const service=scopedServiceSubscription(response.serviceSubscription,...args);
 if(service)return {...service,kind:service.historical?'verified_expired':'verified_paid',validUntil:response.serviceSubscription.validUntil};
 const attributed=scopedSubscriptionAttribution(response.subscriptionAttribution,...args);
 if(attributed)return {...attributed,kind:attributed.historical?'expired_attributed':'attributed'};
 const candidate=scopedSubscriptionCandidate(response.subscriptionCandidate,...args);
 if(candidate)return {...candidate,kind:'candidate'};
 const free=scopedFreeObservation(response.subscriptionFreeObservation,...args);
 if(free)return {...free,kind:'device_free'};
 return {kind:'unknown'};
}
