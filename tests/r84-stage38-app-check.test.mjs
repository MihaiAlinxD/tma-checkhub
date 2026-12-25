import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../applications/tmadmin/'+p,import.meta.url),'utf8');
const source=read('central-app-check.js');
function fixture({initError=false,token='fixture-only',tokenError=false}={}){
 const calls=[],app={name:'control-center'},instance={};
 class Provider{constructor(key){this.key=key;}}
 const initialize=(actual,opts)=>{calls.push(['init',actual,opts]);if(initError)throw Error('private-detail');return instance;};
 const getToken=async(a,refresh)=>{calls.push(['token',a,refresh]);if(tokenError)throw Error('private-detail');return {token};};
 const body=source.replace(/^import .*;\n/gm,'').replace('export async function','async function');
 const ensure=new Function('centralApp','initializeAppCheck','ReCaptchaEnterpriseProvider','getToken',body+'\nreturn ensureCentralAppCheck;')(app,initialize,Provider,getToken);
 return {calls,app,instance,ensure};
}
test('Enterprise provider uses central app, public site key and automatic renewal',async()=>{
 const f=fixture();assert.equal(f.calls.length,1);const [kind,app,options]=f.calls[0];
 assert.equal(kind,'init');assert.equal(app,f.app);assert.equal(options.provider.key,'6Le7dVAuAAAAAD48FG5cePHYasK17aRMHTChVYf7');assert.equal(options.isTokenAutoRefreshEnabled,true);
 assert.equal(await f.ensure(),undefined);assert.deepEqual(f.calls[1],['token',f.instance,false]);
});
test('failed initialization does not throw during module loading and referral fails closed',async()=>{
 const f=fixture({initError:true});await assert.rejects(f.ensure(),/App Check indisponibil/);assert.equal(f.calls.length,1);
});
test('failed or missing attestation does not reveal tokens or SDK details',async()=>{
 for(const args of [{tokenError:true},{token:''},{token:null},{token:'  '}]){const f=fixture(args);await assert.rejects(f.ensure(),{message:'App Check indisponibil.'});}
});
test('no debug provider, direct recaptcha execution, manual token header or secret',()=>{
 assert.doesNotMatch(source,/FIREBASE_APPCHECK_DEBUG_TOKEN|CustomProvider|grecaptcha\.execute|X-Firebase-AppCheck|secretKey/);
 assert.match(source,/firebase-app-check\.js/);
});
test('initialization is early and referral checks session and scope after awaiting token',()=>{
 const html=read('index.html'),subs=read('subscriptions-center.js');
 assert.ok(html.indexOf('central-app-check.js?v=r84enterprise1')>=0);
 assert.ok(html.indexOf('central-app-check.js?v=r84enterprise1')<html.indexOf('auth.js?v=c03178incidents1'));
 assert.match(html,/subscriptions-center\.js\?v=c03p05e-closure11-c03182r15-r84stage9-appcheck1/);
 assert.match(subs,/import \{ensureCentralAppCheck\} from '\.\/central-app-check\.js\?v=r84enterprise1'/);
 assert.match(subs,/await ensureCentralAppCheck\(\);if\(rev!==revision\|\|scope!==referralEpoch\|\|select\.value!=='autocheck'\|\|auth\.currentUser\?\.uid!==user\.uid\|\|host\.closest\('\.advanced-inactive'\)\)throw Error\('scope'\);const reply=await httpsCallable\(fn,'ccReferralAdmin'\)\(data\)/);
});
