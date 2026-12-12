// Administrative display only. The backend proves historical deletion;
 // this helper never authorizes a message, automation or account recovery.
const blocked=x=>!x||x.reviewBlocked===true||x.erasurePending===true||x.privacyRestricted===true||x.excluded===true||x.minimizedAt!==undefined;
const validId=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
export function contact360ReportIdentity(link,contact,identities){
 if(blocked(link)||blocked(contact)||link.app!=='autocheck'||!Array.isArray(identities)||!validId(link.identityId))return false;
 const peers=identities.filter(l=>l?.app==='autocheck');
 const matches=peers.filter(l=>l.identityId===link.identityId);
 if(matches.length!==1||blocked(matches[0]))return false;
 if(peers.length===1)return true;
 // Never infer historical deletion from the email alone. For a multi-identity
 // contact accept only the unique verified, unblocked link returned by the
 // server; all other links must be explicitly missing and blocked.
 if(peers.length>10||!validId(link.contactId)||typeof link.uid!=='string'||!link.uid||typeof contact.email!=='string'||!contact.email||link.email!==contact.email)return false;
 const current=matches[0];
 if(link.reviewStatus!=='verified'||link.reviewBlocked!==false||current.reviewStatus!=='verified'||current.reviewBlocked!==false||current.uid!==link.uid)return false;
 const ids=new Set(),uids=new Set();
 for(const p of peers){
  if(!validId(p.identityId)||ids.has(p.identityId)||typeof p.uid!=='string'||!p.uid||uids.has(p.uid)||p.contactId!==link.contactId||p.email!==contact.email)return false;
  ids.add(p.identityId);uids.add(p.uid);
  if(p.identityId!==link.identityId&&(p.reviewStatus!=='missing'||p.reviewBlocked!==true||p.erasurePending===true))return false;
 }
 return true;
}

// Always request a fresh, complete administrative preview, never merge
// stale results. Subscription diagnostics remain an explicit opt-in read.
export function contact360Request(contactId,subscriptionRequested=false){
 return {contactId,includeVehicleInventory:true,includeActivityObservation:true,includeReminderCalendar:true,includeReminderOffsets:true,includeReminderBlockReason:true,...(subscriptionRequested===true?{includeSubscriptionDiagnostic:true}:{})};
}
