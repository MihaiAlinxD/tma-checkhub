import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {onboardingFacts,onboardingUiAckAt} from '../applications/tmadmin/marketing-onboarding-facts.js';
const now=1000,base={app:'autocheck',autocheckAuthObservation:{version:1,accountCreatedAt:100,lastSignInAt:400},autocheckFirstObservedSignIn:{version:1,signInAt:200,observedAt:300},autocheckOnboardingDecision:{version:1,accountCreatedAt:100,recordedAt:350}};
const empty={firstObservedSignInAt:null,firstPreferenceDecisionAt:null};
test('valid CRM evidence displayed as distinct facts',()=>assert.deepEqual(onboardingFacts(base,{},now),{firstObservedSignInAt:200,firstPreferenceDecisionAt:350}));
test('absence not inferred from last sign-in',()=>assert.deepEqual(onboardingFacts({...base,autocheckFirstObservedSignIn:undefined,autocheckOnboardingDecision:undefined},{},now),empty));
for(const [name,link,contact] of [['privacy',base,{privacyRestricted:true}],['erasure',base,{erasurePending:true}],['blocked',{...base,reviewBlocked:true},{}],['erased link',{...base,erasurePending:true},{}],['foreign app',{...base,app:'homecheck'},{}],['bad auth',{...base,autocheckAuthObservation:{version:1,accountCreatedAt:100,lastSignInAt:1001}},{}]])test('hides '+name,()=>assert.deepEqual(onboardingFacts(link,contact,now),empty));
test('future or malformed fact not displayed',()=>assert.deepEqual(onboardingFacts({...base,autocheckFirstObservedSignIn:{version:1,signInAt:200,observedAt:1001},autocheckOnboardingDecision:{version:1,accountCreatedAt:100,recordedAt:1001}},{},now),empty));
test('UI states source limitations and cache version',()=>{const s=readFileSync(new URL('../applications/tmadmin/marketing-contacts.js',import.meta.url),'utf8');assert.match(s,/marketing-onboarding-facts\.js\?v=c03p03f/);assert.match(s,/nu reprezintă obligatoriu prima autentificare istorică/);assert.match(s,/nu dovedește finalizarea interfeței/);});

test('decision independent from last sign-in after initial quarantine',()=>assert.deepEqual(onboardingFacts({...base,autocheckAuthObservation:undefined},{},now),{firstObservedSignInAt:null,firstPreferenceDecisionAt:350}));

const ack={...base,autocheckOnboardingUiAck:{version:1,decisionAt:350,observedAt:500}};
test('P03F valid app acknowledgment displays receive time only',()=>assert.equal(onboardingUiAckAt(ack,{},now),500));
for(const [name,link,contact] of [['no ack',base,{}],['no decision',{...ack,autocheckOnboardingDecision:undefined},{}],['mismatched decision',{...ack,autocheckOnboardingUiAck:{version:1,decisionAt:349,observedAt:500}},{}],['future',{...ack,autocheckOnboardingUiAck:{version:1,decisionAt:350,observedAt:1001}},{}],['restricted',ack,{privacyRestricted:true}],['foreign app',{...ack,app:'homecheck'},{}],['blocked',{...ack,reviewBlocked:true},{}]])test('P03F hides '+name,()=>assert.equal(onboardingUiAckAt(link,contact,now),null));
test('P03F UI explicitly labels acknowledgement and its limits',()=>{const s=readFileSync(new URL('../applications/tmadmin/marketing-contacts.js',import.meta.url),'utf8');assert.match(s,/Confirmare onboarding Android \(recepție CRM\)/);assert.match(s,/nu o dovadă independentă/);});
