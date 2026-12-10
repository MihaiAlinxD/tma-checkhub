import {contact360ReportIdentity} from './marketing-contact360-preview.js?v=c03closure30';
// A source report, not a human activity or marketing permission.
const TTL=120*86400000;
const time=x=>Number.isSafeInteger(x)&&x>0&&x<=253402300799999;
export function activityObservation(r,link,contact,identities,now=Date.now()){
 if(!contact360ReportIdentity(link,contact,identities)||!r||Object.keys(r).length!==8||r.version!==1||r.status!=='reported'||r.scope!=='authenticated_app_report'||r.authorization!==false||typeof r.identityId!=='string'||!/^[a-f0-9]{64}$/.test(r.identityId)||r.identityId!==link.identityId||!time(now)||!time(r.authorizedAt)||!time(r.reportedAt)||r.reportedAt<r.authorizedAt||r.reportedAt>now||!time(r.expiresAt)||r.expiresAt!==r.authorizedAt+TTL||r.expiresAt<=now)return null;
 return {reportedAt:r.reportedAt,expiresAt:r.expiresAt};
}
