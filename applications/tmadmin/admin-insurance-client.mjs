const caps=Object.freeze({review:'moderate_review',revision:'moderate_revision',reply:'moderate_reply',report:'moderate_report',rating:'recalculate_rating'});
export function insuranceGrants(profile){return new Set(profile?.apps?.find(a=>a.id==='autocheck')?.sections?.insurance||[]);}
export function canModerate(grants,kind){return grants.has('view')&&Object.hasOwn(caps,kind)&&grants.has(caps[kind]);}
export function listPayload({kind,brokerId,reviewId,status,pageSize,cursor}){return {appId:'autocheck',kind,brokerId,...(kind==='reply'?{reviewId}:{}),status,pageSize,...(cursor==null?{}:{cursor})};}
export function moderationPayload(item,action){const base={appId:'autocheck',kind:item.kind,confirm:true};switch(item.kind){case 'review':case 'revision':return {...base,brokerId:item.broker,reviewId:item.reviewId,action};case 'reply':return {...base,brokerId:item.broker,reviewId:item.reviewId,replyId:item.id,action};case 'report':return {...base,reportId:item.id,action};case 'rating':return {...base,brokerId:item.broker};default:throw Error('Unsupported action');}}
// Navigation only. Server-side membership and callable checks remain authoritative.
export function routesForProfile(profile){
 if(profile?.globalRole==='super_admin')return ['*'];
 const routes=new Set(['6:0']);const apps=Array.isArray(profile?.apps)?profile.apps:[];
 const add=(g,indices)=>indices.forEach(i=>routes.add(`${g}:${i}`));
 if(apps.some(a=>a.analyticsAllowed===true)){add(0,[0,1,2,3,4]);add(1,[0,3,4,6]);}
 if(apps.some(a=>a.financeAllowed===true)){add(1,[2,5]);add(2,[0,2,3,5]);add(3,[0,1,2,3]);add(4,[0,1,2,3,4,5]);}
 const insurance=insuranceGrants(profile);if(insurance.has('view')){add(6,[1,3]);if(canModerate(insurance,'rating'))add(6,[2]);}
 return [...routes];
}
