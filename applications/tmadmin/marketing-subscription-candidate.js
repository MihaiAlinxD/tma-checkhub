// P05D: safe display of a unique diagnostic match, never a verified account entitlement.
export function subscriptionCandidate(r,link,contact,now=Date.now()){
 const blocked=x=>!x||x.privacyRestricted===true||x.erasurePending===true||x.reviewBlocked===true||x.excluded===true||x.minimizedAt!==undefined;
 if(blocked(link)||blocked(contact)||link.app!=='autocheck'||link.email!==contact.email||link.autocheckProfile?.preferenceState!=='verified'||!r||Object.keys(r).length!==11||typeof r.identityId!=='string'||!/^[a-f0-9]{64}$/.test(r.identityId)||r.identityId!==link.identityId||r.version!==1||r.status!=='candidate'||r.authorization!==false||r.accountBinding!==false||r.app!=='autocheck'||!['premium','fleet'].includes(r.plan)||!['monthly','annual'].includes(r.period)||!['ACTIVE','IN_GRACE_PERIOD','CANCELED'].includes(r.state)||!Number.isSafeInteger(r.verifiedAt)||r.verifiedAt<=0||r.verifiedAt>now||now-r.verifiedAt>=8*3600000||!Number.isSafeInteger(r.expiresAt)||r.expiresAt<=now)return null;
 return {plan:r.plan==='premium'?'Premium':'Fleet',period:r.period==='monthly'?'Lunar':'Anual',state:{ACTIVE:'Activ',IN_GRACE_PERIOD:'Perioadă de grație',CANCELED:'Anulat, încă valabil'}[r.state],expiresAt:r.expiresAt,verifiedAt:r.verifiedAt};
}

// P05E: only the unique AutoCheck link is eligible; do not reuse another app’s candidate.
export function scopedSubscriptionCandidate(r,link,contact,links,now=Date.now()){
 if(!Array.isArray(links)||links.length<1||links.length>100||links.some(l=>!l||!['autocheck','homecheck','tmacheckhub'].includes(l.app)))return null;
 const scoped=links.filter(l=>l.app==='autocheck');
 if(scoped.length!==1||scoped[0]!==link)return null;
 return subscriptionCandidate(r,link,contact,now);
}
