import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {subscriptionDiagnosticRows} from '../applications/tmadmin/subscription-diagnostic.js';
const counts={premium_monthly:1,premium_annual:0,fleet_monthly:0,fleet_annual:1,no_current_access:0,pending:0,deadline_passed:0,stale:1,unknown:0,ambiguous:0};
const d={version:1,authorization:false,accountBinding:false,coverage:'observed_tokens_only',maxAgeMs:28800000,asOf:1796666400000,records:3,excludedSuperseded:1,counts};
test('P05A shows known token buckets and excluded superseded records only',()=>{const r=subscriptionDiagnosticRows(d,3);assert.equal(r.length,11);assert.deepEqual(r[0],['Premium lunar – termen activ',1]);assert.deepEqual(r.at(-1),['Înregistrări înlocuite – excluse',1]);});
for(const patch of [{authorization:true},{accountBinding:true},{coverage:'all_users'},{counts:{...counts,free:0}},{counts:{...counts,premium_monthly:2}},{counts:{...counts,stale:-1}},{records:2},{excludedSuperseded:10000},{maxAgeMs:1},{asOf:0}])test('P05A rejects unsafe aggregate '+JSON.stringify(patch),()=>assert.equal(subscriptionDiagnosticRows({...d,...patch},3),null));
test('P05A absent diagnostic remains hidden',()=>assert.equal(subscriptionDiagnosticRows(undefined,0),null));
const root=new URL('../applications/tmadmin/',import.meta.url),source=f=>readFileSync(new URL(f,root),'utf8');
test('P05A existing subscription section labels scope and does not request CRM writes',()=>{const s=source('subscriptions-center.js');assert.match(s,/subscriptionDiagnosticRows\(r\.subscriptionDiagnostic,r\.records\)/);assert.match(s,/nu utilizatori unici/);assert.match(s,/nu confirmă planul Free/);assert.match(s,/subscription-diagnostic\.js\?v=c03p05a/);assert.match(source('index.html'),/subscriptions-center\.js\?v=c03p05e/);assert.doesNotMatch(s,/ccMarketing|crmIdentities/);});
test('P05A workflow source unavailable message distinguishes purchases from vehicles',()=>{const s=source('marketing-automation-workflows.js');assert.match(s,/nu pot fi declanșate sau simulate fără asocierea verificată/);assert.match(s,/Sursă de abonamente asociată contului indisponibilă/);assert.match(s,/Sursă de vehicule asociată contului indisponibilă/);});

test('Closure11 version 2 renders separate test bucket without changing version 1 contract',()=>{const v2={...d,version:2,records:4,counts:{...counts,test:1}};assert.deepEqual(subscriptionDiagnosticRows(v2,4).at(-2),['Achiziții de test · fără utilizare comercială',1]);assert.equal(subscriptionDiagnosticRows({...v2,version:1},4),null);assert.equal(subscriptionDiagnosticRows({...d,version:2},3),null);});
