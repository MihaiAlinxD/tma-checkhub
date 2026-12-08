// P07A: a short-lived report from one associated installation, not an email authorization.
const TTL=48*3600000,DAY=86400000,offsets=[30,15,7,3,1,0],kinds=['rca','itp','rovinieta','service'];
const time=x=>Number.isSafeInteger(x)&&x>0&&x<=253402300799999;
const blocked=x=>!x||x.reviewBlocked===true||x.erasurePending===true||x.privacyRestricted===true||x.excluded===true||x.minimizedAt!==undefined;
const exact=(x,k)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(v=>Object.hasOwn(x,v));
export function reminderCalendar(r,link,contact,identities,now=Date.now()){
 if(blocked(link)||blocked(contact)||link.app!=='autocheck'||!Array.isArray(identities)||identities.filter(l=>l?.app==='autocheck').length!==1||!exact(r,['version','status','scope','identityId','reportedAt','expiresAt','asOf','totalPairs','matches','authorization'])||r.version!==1||r.status!=='reported'||r.scope!=='authorized_installation_calendar'||r.authorization!==false||typeof r.identityId!=='string'||!/^[a-f0-9]{64}$/.test(r.identityId)||r.identityId!==link.identityId||!time(now)||!time(r.reportedAt)||!time(r.asOf)||r.asOf<r.reportedAt||r.asOf>now||Math.floor(r.asOf/DAY)!==Math.floor(now/DAY)||!time(r.expiresAt)||r.expiresAt!==r.reportedAt+TTL||r.expiresAt<=now||!Number.isInteger(r.totalPairs)||r.totalPairs<0||r.totalPairs>200||!Array.isArray(r.matches)||r.matches.length>24||r.matches.length>r.totalPairs)return null;
 const keys=new Set();for(const m of r.matches){if(!exact(m,['kind','daysBefore'])||!kinds.includes(m.kind)||!offsets.includes(m.daysBefore)||keys.has(m.kind+'|'+m.daysBefore))return null;keys.add(m.kind+'|'+m.daysBefore);}
 return {reportedAt:r.reportedAt,expiresAt:r.expiresAt,asOf:r.asOf,totalPairs:r.totalPairs,matches:r.matches.map(m=>({kind:m.kind,daysBefore:m.daysBefore}))};
}

// P07F: this is a point-in-time effective source opt-in check, not a stored CRM grant.
export function reminderEmailConsent(r,calendar,link,contact,identities,now=Date.now()){
 if(!calendar||blocked(link)||blocked(contact)||link.app!=='autocheck'||!Array.isArray(identities)||identities.filter(l=>l?.app==='autocheck').length!==1||!time(now)||r?.version!==1||r.identityId!==link.identityId||r.authorization!==false)return null;
 const keys=['version','status','identityId','authorization'];
 if(['blocked','unknown'].includes(r.status))return exact(r,keys)?{status:r.status}:null;
 if(r.status!=='verified'||!exact(r,[...keys,'authorizedAt','expiresAt','asOf'])||!time(r.authorizedAt)||r.authorizedAt>=calendar.reportedAt||r.expiresAt!==calendar.expiresAt||r.asOf!==calendar.asOf||r.expiresAt<=now||r.asOf>now)return null;
 return {status:'verified',authorizedAt:r.authorizedAt,expiresAt:r.expiresAt,asOf:r.asOf};
}
