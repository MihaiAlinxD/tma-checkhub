import {contact360ReportIdentity} from './marketing-contact360-preview.js?v=c03unified-release1';
// P07A: a short-lived report from one associated installation, not an email authorization.
const TTL=48*3600000,DAY=86400000,offsets=[30,15,7,3,1,0],kinds=['rca','itp','rovinieta','service'];
const time=x=>Number.isSafeInteger(x)&&x>0&&x<=253402300799999;
const validSelected=v=>Array.isArray(v)&&v.length<=offsets.length&&Array.from(v).every((n,i)=>offsets.includes(n)&&(i===0||v[i-1]>n));
const exact=(x,k)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(v=>Object.hasOwn(x,v));
export function reminderCalendar(r,link,contact,identities,now=Date.now()){
 if(!contact360ReportIdentity(link,contact,identities)||!exact(r,['version','status','scope','identityId','reportedAt','expiresAt','asOf','totalPairs','matches','authorization',...(Object.hasOwn(r??{},'selectedOffsets')?['selectedOffsets']:[])])||Object.hasOwn(r??{},'selectedOffsets')&&!validSelected(r.selectedOffsets)||r.version!==1||r.status!=='reported'||r.scope!=='authorized_installation_calendar'||r.authorization!==false||typeof r.identityId!=='string'||!/^[a-f0-9]{64}$/.test(r.identityId)||r.identityId!==link.identityId||!time(now)||!time(r.reportedAt)||!time(r.asOf)||r.asOf<r.reportedAt||r.asOf>now||Math.floor(r.asOf/DAY)!==Math.floor(now/DAY)||!time(r.expiresAt)||r.expiresAt!==r.reportedAt+TTL||r.expiresAt<=now||!Number.isInteger(r.totalPairs)||r.totalPairs<0||r.totalPairs>200||!Array.isArray(r.matches)||r.matches.length>24||r.matches.length>r.totalPairs)return null;
 const keys=new Set();for(const m of r.matches){if(!exact(m,['kind','daysBefore'])||!kinds.includes(m.kind)||!offsets.includes(m.daysBefore)||keys.has(m.kind+'|'+m.daysBefore))return null;keys.add(m.kind+'|'+m.daysBefore);}
 return {reportedAt:r.reportedAt,expiresAt:r.expiresAt,asOf:r.asOf,totalPairs:r.totalPairs,matches:r.matches.map(m=>({kind:m.kind,daysBefore:m.daysBefore})),...(Object.hasOwn(r,'selectedOffsets')?{selectedOffsets:[...r.selectedOffsets]}:{})};
}

// The preview contains day offsets, not raw document dates. Reconstruct only the
// validated UTC diagnostic day plus its reported offset, for display purposes.
export function calendarMatchDate(calendar,match){
 if(!time(calendar?.asOf)||!offsets.includes(match?.daysBefore))return 'Dată neconfirmată';
 const due=(Math.floor(calendar.asOf/DAY)+match.daysBefore)*DAY;
 if(!time(due))return 'Dată neconfirmată';
 const iso=new Date(due).toISOString().slice(0,10);
 return iso.split('-').reverse().join('.');
}

// P07F: this is a point-in-time effective source opt-in check, not a stored CRM grant.
export function reminderEmailConsent(r,calendar,link,contact,identities,now=Date.now()){
 if(!calendar||!contact360ReportIdentity(link,contact,identities)||!time(now)||r?.version!==1||r.identityId!==link.identityId||r.authorization!==false)return null;
 const keys=['version','status','identityId','authorization'];
 if(r.status==='unknown')return exact(r,keys)?{status:r.status}:null;
 if(r.status==='blocked')return exact(r,keys)?{status:r.status}:exact(r,[...keys,'reason'])&&typeof r.reason==='string'&&Object.hasOwn(blockReasons,r.reason)?{status:r.status,reason:r.reason}:null;
 if(r.status!=='verified'||!exact(r,[...keys,'authorizedAt','expiresAt','asOf'])||!time(r.authorizedAt)||r.authorizedAt>=calendar.reportedAt||r.expiresAt!==calendar.expiresAt||r.asOf!==calendar.asOf||r.expiresAt<=now||r.asOf>now)return null;
 return {status:'verified',authorizedAt:r.authorizedAt,expiresAt:r.expiresAt,asOf:r.asOf};
}

const blockReasons=Object.freeze({invalid_service_context:'Verificarea serviciului este indisponibilă.',contact_restricted:'Contactul este restricționat, exclus sau în curs de ștergere.',identity_ambiguous:'Există mai multe identități AutoCheck sau nu poate fi confirmată o singură asociere.',identity_restricted:'Un cont asociat este restricționat sau necesită verificare.',identity_unverified:'Identitatea contului nu poate fi verificată.',service_withdrawn:'Acordul de remindere de serviciu a fost retras în CRM.',service_unconfirmed:'Înregistrarea CRM pentru remindere de serviciu nu este validă sau confirmată.',service_stale:'Acordul CRM pentru remindere a fost înregistrat înainte de asocierea sau recuperarea identității contului.',post_erasure_preview_only:'Acord confirmat la sursă după ștergerea comercială. Disponibil doar pentru verificare; automatizarea prin e-mail nu este autorizată.',post_erasure_source_withdrawn:'Acordul de remindere prin e-mail a fost retras în AutoCheck. Calendarul rămâne independent.'});
export function reminderBlockLabel(reason){return Object.hasOwn(blockReasons,reason)?blockReasons[reason]:'Verifică asocierea conturilor, restricțiile și acordul pentru remindere de serviciu.';}
