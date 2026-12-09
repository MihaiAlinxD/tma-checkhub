// P05F: aggregate diagnostic only, never a list of recipients.
export const subscriptionDiagnosticChoices=Object.freeze([
 ['premium_monthly','Premium lunar'],['premium_annual','Premium anual'],['fleet_monthly','Fleet lunar'],['fleet_annual','Fleet anual'],['expiring_7d','Termen activ · maximum 7 zile'],['canceled_valid','Anulat · încă valabil'],['grace','Perioadă de grație']
].map(Object.freeze));
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const keys=['scanned','examined','matched','cursor','partial','authorization','accountBinding','population','asOf','diagnostic','source','subscriptionDiagnostic','consistency','commercialUse'];
const exact=(x,k)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(v=>Object.hasOwn(x,v));
export function validSubscriptionDiagnostic(r,bucket){
 if(!subscriptionDiagnosticChoices.some(([v])=>v===bucket)||!exact(r,keys)||r.diagnostic!==true||r.authorization!==false||r.accountBinding!==false||r.commercialUse!==false||r.source!=='play_candidate_and_offer_consent'||r.population!=='crm_central'||r.subscriptionDiagnostic!==bucket||r.consistency!=='point_in_time_per_contact')return false;
 if(![r.scanned,r.examined,r.matched,r.asOf].every(Number.isSafeInteger)||r.asOf<=0||r.scanned<0||r.scanned>5||r.examined!==r.scanned||r.matched<0||r.matched>r.scanned||typeof r.partial!=='boolean')return false;
 return r.partial?(r.scanned>0&&exact(r.cursor,['key','fingerprint'])&&hex(r.cursor.key)&&hex(r.cursor.fingerprint)):r.cursor===null;
}

// P05P6: separate observations from temporary offer-consent correlations.
export const attributedSubscriptionChoices=Object.freeze([
 ['attributed_premium_monthly','Asociat · Premium lunar'],['attributed_premium_annual','Asociat · Premium anual'],['attributed_fleet_monthly','Asociat · Fleet lunar'],['attributed_fleet_annual','Asociat · Fleet anual'],['attributed_expiring_7d','Asociat · expiră în maximum 7 zile'],['attributed_canceled_valid','Asociat · anulat, încă valabil'],['attributed_grace','Asociat · perioadă de grație'],['historical_expired_premium','Istoric · Premium expirat'],['historical_expired_fleet','Istoric · Fleet expirat'],['device_free_reported','Free raportat · numai dispozitiv']
].map(Object.freeze));
export const attributedOfferChoices=Object.freeze(attributedSubscriptionChoices.filter(([key])=>key!=='device_free_reported').map(([key,label])=>Object.freeze(['offer_'+key,label+' · acord oferte concordant'])));
export const serviceSubscriptionChoices=Object.freeze([['service_premium','Cont asociat · Premium'],['service_fleet','Cont asociat · Fleet'],['service_expired_premium','Cont asociat · Premium expirat'],['service_expired_fleet','Cont asociat · Fleet expirat'],['offer_service_expired_premium','Cont asociat · Premium expirat · acord oferte concordant'],['offer_service_expired_fleet','Cont asociat · Fleet expirat · acord oferte concordant'],['offer_service_premium','Cont asociat · Premium · acord oferte concordant'],['offer_service_fleet','Cont asociat · Fleet · acord oferte concordant']].map(Object.freeze));
export function validAttributedSubscriptionDiagnostic(r,bucket){
 const service=serviceSubscriptionChoices.some(([v])=>v===bucket);
 const offer=attributedOfferChoices.some(([v])=>v===bucket)||service&&bucket.startsWith('offer_');
 if(!service&&!offer&&!attributedSubscriptionChoices.some(([v])=>v===bucket)||!exact(r,keys.map(k=>k==='subscriptionDiagnostic'?'attributedSubscriptionDiagnostic':k))||r.source!==(service?(offer?'verified_service_and_offer_consent':'verified_service_observation'):(offer?'authorized_subscription_and_offer_consent':'authorized_subscription_observation'))||r.attributedSubscriptionDiagnostic!==bucket)return false;
 const {attributedSubscriptionDiagnostic:ignored,...rest}=r;
 return validSubscriptionDiagnostic({...rest,source:'play_candidate_and_offer_consent',subscriptionDiagnostic:'premium_monthly'},'premium_monthly');
}

// Only the saved definition pin is additional metadata; the same strict
// aggregate validator rejects recipient arrays and commercial authorization.
export function validSavedServiceDiagnostic(r,bucket,pin=null){
 if(!serviceSubscriptionChoices.some(([v])=>v===bucket))return false;
 if(!pin)return validAttributedSubscriptionDiagnostic(r,bucket);
 if(!exact(pin,['id','revision'])||!hex(pin.id)||!Number.isSafeInteger(pin.revision)||pin.revision<1||!r||!exact(r.savedServiceSubscription,['id','revision'])||r.savedServiceSubscription.id!==pin.id||r.savedServiceSubscription.revision!==pin.revision)return false;
 const {savedServiceSubscription:ignored,...page}=r;
 return validAttributedSubscriptionDiagnostic(page,bucket);
}

// Saved subscription groups are selectable only for manual offer simulations.
export function subscriptionWorkflowSegment(item,app,type){
 if(app!=='autocheck'||item?.scope!=='autocheck'||item.diagnosticOnly!==true||!Number.isSafeInteger(item.revision)||item.revision<1)return false;
 const t=item.rule;if(!t||Object.keys(t).length!==2||t.join!=='and'||!Array.isArray(t.rules)||t.rules.length!==1)return false;
 const n=t.rules[0];if(!n||Object.keys(n).length!==3||n.field!=='serviceSubscriptionBucket'||n.op!=='eq')return false;
 return type==='subscription_expiring'?['offer_service_premium','offer_service_fleet'].includes(n.value):type==='subscription_expired'&&['offer_service_expired_premium','offer_service_expired_fleet'].includes(n.value);
}
