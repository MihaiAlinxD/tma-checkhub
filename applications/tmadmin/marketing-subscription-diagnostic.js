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
