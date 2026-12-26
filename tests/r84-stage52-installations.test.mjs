import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installationLines} from '../applications/tmadmin/marketing-shared-plan-observation.js';
const now=1800000000000,id='a'.repeat(64),link={app:'autocheck',identityId:id,email:'fixture@example.invalid',reviewStatus:'verified',reviewBlocked:false,autocheckProfile:{preferenceState:'verified'}};
const obs={version:1,status:'last_verified_purchase',scope:'admin_observation_only',app:'autocheck',identityId:id,plan:'premium',period:'monthly',state:'ACTIVE',verifiedAt:now-1000,expiresAt:now+899000,authorization:false,commercialUse:false,accountBinding:false};
const base={contact:{email:link.email},identities:[link],sharedPlanObservation:obs,serviceSubscription:{version:1,status:'unknown',authorization:false,scope:'account_observation',commercialUse:false}};

const free={...obs,status:'last_reported_free',period:null,plan:'free',state:'REPORTED',expiresAt:obs.verifiedAt+86400000};
const row=(installation,plan,count,kind)=>({installation,plan,inventory:{count,reportedAt:now,expiresAt:now+2592000000},calendar:{reportedAt:now,expiresAt:now+172800000,items:[{kind,dueDate:new Date(now).toISOString().slice(0,10)}]},activity:{reportedAt:now,expiresAt:now+86400000}});
const sharedInstallationUsage={version:1,scope:'admin_installation_usage',identityId:id,installations:[row(1,obs,2,'itp'),row(2,free,1,'rca')],legacyPlan:null,authorization:false,commercialUse:false,accountBinding:false};
const response={...base,sharedInstallationUsage};
test('two phones retain independent plans, counts and terms',()=>{
 const {lines}=installationLines(response,link,now);
 assert.equal(lines.length,2);
 for(const [i,l] of lines.entries()){
  assert.match(l.items[0],i?/Free/:/Premium · Lunar/);
  assert.match(l.items[1],i?/· 1 ·/:/· 2 ·/);
  assert.match(l.items.at(-1),i?/RCA/:/ITP/);
 }
});
test('expired Premium is not presented as Free',()=>{
 const v=installationLines(response,link,obs.expiresAt);
 assert.equal(v.lines[0].items[0],'Plan neconfirmat');
 assert.match(v.lines[1].items[0],/Free/);
});
test('blocked, foreign or commercial evidence fails closed',()=>{
 for(const patch of [{identityId:'a'.repeat(64)===id?'b'.repeat(64):'a'.repeat(64)},{authorization:true},{commercialUse:true},{accountBinding:true}])
 assert.equal(installationLines({...response,sharedInstallationUsage:{...sharedInstallationUsage,...patch}},link,now),null);
 assert.equal(installationLines({...response,contact:{...base.contact,privacyRestricted:true}},link,now),null);
});
