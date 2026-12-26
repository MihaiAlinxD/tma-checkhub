import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {contact360ReportIdentity,contact360Request} from '../applications/tmadmin/marketing-contact360-preview.js';
import {activityObservation} from '../applications/tmadmin/marketing-activity-observation.js';
import {reminderCalendar,reminderEmailConsent} from '../applications/tmadmin/marketing-reminder-calendar.js';
import {reportedVehicleInventory} from '../applications/tmadmin/marketing-vehicle-inventory.js';
const now=Date.parse('2026-12-10T21:16:48.592Z'),day=86400000;
const contact={email:'test@example.invalid'};
const current={app:'autocheck',identityId:'a'.repeat(64),contactId:'c'.repeat(64),uid:'current',email:contact.email,reviewStatus:'verified',reviewBlocked:false};
const historical={...current,identityId:'b'.repeat(64),uid:'historical',reviewStatus:'missing',reviewBlocked:true};
const common={version:1,identityId:current.identityId,authorization:false};
const activity={...common,status:'reported',scope:'authenticated_app_report',reportedAt:now-100000,authorizedAt:now-101000,expiresAt:now-101000+120*day};
const calendar={...common,status:'reported',scope:'authorized_installation_calendar',reportedAt:now-50000,expiresAt:now-50000+2*day,asOf:now,totalPairs:0,matches:[]};
const vehicle={...common,status:'reported',scope:'authorized_installation',count:2,reportedAt:now-60000,expiresAt:now-60000+30*day};
const email={...common,status:'blocked'};
const peers=[current,historical];
const a=(ls=peers,l=current,c=contact,r=activity)=>activityObservation(r,l,c,ls,now);
const k=(ls=peers,l=current,c=contact,r=calendar)=>reminderCalendar(r,l,c,ls,now);
test('Closure29 response: current + missing history displays activity, two vehicles, zero dates and blocked email',()=>{
 assert.equal(a().reportedAt,activity.reportedAt);
 assert.equal(reportedVehicleInventory(vehicle,current,contact,now).count,2);
 const cal=k();assert.equal(cal.totalPairs,0);assert.deepEqual(cal.matches,[]);
 assert.deepEqual(reminderEmailConsent(email,cal,current,contact,peers,now),{status:'blocked'});
});
test('historical row never receives current reports',()=>{
 assert.equal(a(peers,historical),null);assert.equal(k(peers,historical),null);
 assert.equal(reminderEmailConsent(email,k(),historical,contact,peers,now),null);
});
for(const [name,patch] of Object.entries({
 'second active':{reviewStatus:'verified',reviewBlocked:false},
 'unblocked missing':{reviewBlocked:false},
 'disabled not missing':{reviewStatus:'disabled'},
 'email changed':{reviewStatus:'email_changed'},
 'pending deletion':{erasurePending:true},
 'wrong email':{email:'other@example.invalid'},
 'wrong contact':{contactId:'d'.repeat(64)},
 'duplicate uid':{uid:current.uid},
 'duplicate identity':{identityId:current.identityId},
 'invalid identity id':{identityId:'invalid'},
 'missing uid':{uid:null}
}))test('ambiguous history fails closed: '+name,()=>{
 const ls=[current,{...historical,...patch}];assert.equal(a(ls),null);assert.equal(k(ls),null);
 assert.equal(reminderEmailConsent(email,k(),current,contact,ls,now),null);
});
for(const patch of [{reviewBlocked:true},{reviewStatus:'missing'},{erasurePending:true},{privacyRestricted:true},{excluded:true},{minimizedAt:1}])test('current restrictions: '+JSON.stringify(patch),()=>{
 const l={...current,...patch};assert.equal(a([l,historical],l),null);assert.equal(k([l,historical],l),null);
});
for(const patch of [{privacyRestricted:true},{excluded:true},{erasurePending:true},{minimizedAt:1}])test('contact restriction: '+JSON.stringify(patch),()=>{
 const c={...contact,...patch};assert.equal(a(peers,current,c),null);assert.equal(k(peers,current,c),null);
});
test('missing selected link and excessive history fail closed',()=>{
 assert.equal(contact360ReportIdentity(current,contact,[historical]),false);
 const extra=Array.from({length:10},(_,i)=>({...historical,uid:'h'+i,identityId:(i+1).toString(16).repeat(64)}));
 assert.equal(contact360ReportIdentity(current,contact,[current,...extra]),false);
});
test('no relaxation of report authorization or freshness',()=>{
 assert.equal(a(peers,current,contact,{...activity,authorization:true}),null);
 assert.equal(k(peers,current,contact,{...calendar,authorization:true}),null);
 assert.equal(a(peers,current,contact,{...activity,identityId:historical.identityId}),null);
 assert.equal(k(peers,current,contact,{...calendar,identityId:historical.identityId}),null);
 assert.equal(reminderEmailConsent({...email,authorization:true},k(),current,contact,peers,now),null);
 assert.equal(reminderCalendar(calendar,current,contact,peers,calendar.expiresAt),null);
 assert.equal(activityObservation(activity,current,contact,peers,activity.expiresAt),null);
});
test('every refresh requests fresh complete report; subscription remains explicit',()=>{
 const expected={contactId:'contact',includeVehicleInventory:true,includeActivityObservation:true,includeReminderCalendar:true,includeReminderOffsets:true,includeReminderBlockReason:true};
 assert.deepEqual(contact360Request('contact'),expected);
 assert.deepEqual(contact360Request('contact',true),{...expected,includeSubscriptionDiagnostic:true});
 assert.deepEqual(contact360Request('other'),{...expected,contactId:'other'});
 assert.deepEqual(contact360Request('contact','true'),expected);
});
test('UI requests subscription on first opening and preserves it across refreshes; stale responses fenced',()=>{
 const ui=readFileSync(new URL('../applications/tmadmin/marketing-contacts.js',import.meta.url),'utf8');
 assert.match(ui,/let request=0,subscriptionRequested=true/);
 assert.match(ui,/if\(includeSubscriptionDiagnostic===true\)subscriptionRequested=true/);
 assert.match(ui,/call\('ccCrmContact360',\{\.\.\.contact360Request\(item.id,subscriptionRequested\),\.\.\.\(subscriptionRequested\?\{includeSharedPlanObservation:true,includeSharedPlanInstallations:true,includeSharedInstallationUsage:true\}:\{\}\),omitHistory:true,includeApplicationScope:true\}\)/);
 assert.equal((ui.match(/Actualizează datele',\(\)=>refreshCrm\(\)/g)||[]).length,1);
 for(const label of ['Verifică activitatea raportată','Verifică inventarul raportat','Verifică termenele raportate','Actualizează CRM','Verifică abonamentul'])assert.ok(!ui.includes("'"+label+"',()=>refreshCrm("));
 assert.match(ui,/if\(e!==epoch\|\|seq!==request\|\|!crm.isConnected\|\|!drawer.open\)return/);
 assert.match(ui,/content.replaceChildren\(\)/);
 assert.match(ui,/calendar\?String\(calendar.totalPairs\)/);
 assert.match(ui,/reminderConsent\?\.status==='blocked'\?\(reminderConsent.reason==='post_erasure_source_withdrawn'\?'Acord retras în AutoCheck':reminderConsent.reason==='post_erasure_preview_only'\?'Acord confirmat · expediere neautorizată':'Expediere restricționată'\)/);
});
