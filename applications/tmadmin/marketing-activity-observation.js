// A source report, not a human activity or marketing permission.
const TTL=120*86400000;
const time=x=>Number.isSafeInteger(x)&&x>0&&x<=253402300799999;
const blocked=x=>!x||x.reviewBlocked===true||x.erasurePending===true||x.privacyRestricted===true||x.excluded===true||x.minimizedAt!==undefined;
export function activityObservation(r,link,contact,identities,now=Date.now()){
 if(blocked(link)||blocked(contact)||link.app!=='autocheck'||!Array.isArray(identities)||identities.filter(l=>l?.app==='autocheck').length!==1||!r||Object.keys(r).length!==8||r.version!==1||r.status!=='reported'||r.scope!=='authenticated_app_report'||r.authorization!==false||typeof r.identityId!=='string'||!/^[a-f0-9]{64}$/.test(r.identityId)||r.identityId!==link.identityId||!time(now)||!time(r.authorizedAt)||!time(r.reportedAt)||r.reportedAt<r.authorizedAt||r.reportedAt>now||!time(r.expiresAt)||r.expiresAt!==r.authorizedAt+TTL||r.expiresAt<=now)return null;
 return {reportedAt:r.reportedAt,expiresAt:r.expiresAt};
}
