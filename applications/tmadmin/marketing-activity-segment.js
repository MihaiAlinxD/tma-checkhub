// P06B read-only, scoped, aggregate diagnostic. Not an audience or event.
const days=[7,15,30,60,90];
export const activityChoices=days.map(x=>[x,`${x} zile`]);
const exact=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
export function activityRule(tree){
 if(!exact(tree,['join','rules'])||tree.join!=='and'||!Array.isArray(tree.rules)||tree.rules.length!==1)return null;
 const n=tree.rules[0];return exact(n,['field','op','value'])&&n.field==='activityReportAgeDays'&&['lt','gte'].includes(n.op)&&days.includes(n.value)?n:null;
}
export function activityTree(op,value){return {join:'and',rules:[{field:'activityReportAgeDays',op,value}]};}
export function validActivityPage(r,rule){
 const n=activityRule({join:'and',rules:[rule]}),a=activityRule({join:'and',rules:[r?.activityRule]});
 return !!n&&!!a&&a.op===n.op&&a.value===n.value&&exact(r,['scanned','examined','matched','cursor','partial','authorization','population','asOf','diagnostic','source','activityRule','consistency','commercialUse'])&&r.authorization===false&&r.commercialUse===false&&r.diagnostic===true&&r.population==='crm_central'&&r.source==='authorized_activity_report'&&r.consistency==='point_in_time_per_contact'&&Number.isSafeInteger(r.asOf)&&r.asOf>0&&[r.scanned,r.examined,r.matched].every(Number.isSafeInteger)&&r.scanned<=5&&r.matched>=0&&r.matched<=r.examined&&r.examined<=r.scanned&&r.partial===(r.cursor!==null)&&(r.cursor===null||r.scanned>0&&exact(r.cursor,['key','fingerprint'])&&hex(r.cursor.key)&&hex(r.cursor.fingerprint));
}
