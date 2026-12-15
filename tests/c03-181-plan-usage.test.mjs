import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../applications/tmadmin/marketing-contacts.js',import.meta.url),'utf8');
const declaration=src.split('\n').find(l=>l.startsWith('const crmUsagePlan='));
const usage=Function(declaration+';return crmUsagePlan;')();
test('account paid evidence and device-only Free remain distinct',()=>{assert.equal(usage({kind:'verified_paid',plan:'Premium'}),'Premium');assert.equal(usage({kind:'verified_paid',plan:'Fleet'}),'Fleet');assert.equal(usage({kind:'device_free'}),'Free · pe dispozitiv');for(const kind of ['unknown','verified_expired','expired_attributed','candidate','attributed'])assert.equal(usage({kind,plan:'Premium'}),'Neconfirmat');});
test('Contact360 shows plan and provider subscription separately',()=>{assert.match(src,/el\('span','Plan AutoCheck',usageLine\)/);assert.match(src,/el\('strong',crmUsagePlan\(plan\),usageLine\)/);assert.match(src,/el\('span','Abonament Google Play',billingLine\)/);assert.match(src,/summaryRow\(integration,'Plan AutoCheck',crmUsagePlan\(plan\)\)/);});
