// A read-only point-in-time preview, never an eligibility signal.
export function reportedVehicleInventory(value,link,contact,now=Date.now()){
 if(!link||link.app!=='autocheck'||link.reviewBlocked===true||link.erasurePending===true||link.minimizedAt!==undefined||!contact||contact.privacyRestricted===true||contact.erasurePending===true||contact.minimizedAt!==undefined)return null;
 if(!value||Object.keys(value).length!==8||value.version!==1||value.status!=='reported'||value.scope!=='authorized_installation'||value.authorization!==false||typeof link.identityId!=='string'||!(/^[a-f0-9]{64}$/).test(link.identityId)||value.identityId!==link.identityId)return null;
 if(!Number.isSafeInteger(now)||now<=0||!Number.isSafeInteger(value.count)||value.count<0||value.count>100000||!Number.isSafeInteger(value.reportedAt)||value.reportedAt<=0||value.reportedAt>now||!Number.isSafeInteger(value.expiresAt)||value.expiresAt!==value.reportedAt+30*86400000||value.expiresAt<=now)return null;
 return {count:value.count,reportedAt:value.reportedAt,expiresAt:value.expiresAt};
}
