import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const root=new URL('../',import.meta.url), app=new URL('applications/tmadmin/',root);
const source=readFileSync(new URL('marketing.js',app),'utf8').replace(/^import .*;\s*$/gm,'').replace('export function createMarketingPanel','function createMarketingPanel');
class Element {
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.attrs={};this.listeners={};this.hidden=false;this.textContent='';}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=[...nodes]}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,f){this.listeners[k]=f}
 click(){this.listeners.click?.()}
 querySelectorAll(){return []}
}
function setup(call){const ids=Object.fromEntries(['marketing-admin','admin-navigation','admin-demo','admin-language'].map(k=>[k,new Element(k)]));const listeners={};const document={getElementById:k=>ids[k],createElement:k=>new Element(k),querySelector:()=>new Element('summary'),addEventListener:(k,f)=>listeners[k]=f};const ctx={document,call,enhanceDropdown(){},syncDropdown(){},uiAlert(){},uiConfirm(){},uiPrompt(){},topKpis(){}};const panel=runInNewContext(source+'\ncreateMarketingPanel(call)',ctx);return {panel,ids,route:detail=>listeners['tmadmin-report-visible']({detail}),nav:k=>ids['admin-navigation'].children.find(n=>n.dataset.advancedView===k)};}
const grant={authorized:true,role:'super_admin'};
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test('legacy marketing verifies access without loading dashboard or dormant feature placeholders',async()=>{const calls=[];const s=setup(async n=>{calls.push(n);return grant});await s.panel.enable();assert.deepEqual(calls,['getMarketingAdminAccess']);assert.equal(s.ids['marketing-admin'].hidden,true);assert.equal(s.ids['admin-demo'].hidden,false);assert.ok(s.nav('marketing-0'));assert.ok(s.nav('marketing-6'));assert.equal(s.ids['admin-navigation'].children.some(n=>n.disabled),false);});
test('explicit legacy dashboard navigation loads source; leaving invalidates late data and reopening loads again',async()=>{const calls=[];let finish;const s=setup(n=>{calls.push(n);return n==='getMarketingAdminAccess'?Promise.resolve(grant):new Promise(r=>{finish=r})});await s.panel.enable();s.nav('marketing-0').click();assert.equal(s.ids['marketing-admin'].hidden,false);assert.equal(calls.at(-1),'getMarketingDashboard');const pending=finish;s.route('cc-marketing-dashboard');assert.equal(s.ids['marketing-admin'].hidden,true);pending({verified:3,active:2,topics:{},languages:{}});await settle();assert.equal(s.ids['marketing-admin'].hidden,true);assert.equal(s.ids['marketing-admin'].children.length,0);s.nav('marketing-0').click();assert.equal(calls.filter(n=>n==='getMarketingDashboard').length,2);finish({verified:3,active:2,topics:{},languages:{}});await settle();assert.equal(s.ids['marketing-admin'].hidden,false);});
test('moderator does not receive marketing navigation or read source reports',async()=>{const calls=[];const s=setup(async n=>{calls.push(n);return {authorized:true,role:'broker_moderator'}});await s.panel.enable();assert.equal(s.nav('marketing-0'),undefined);assert.deepEqual(calls,['getMarketingAdminAccess']);});
test('logout during access check cannot restore legacy controls',async()=>{let finish;const s=setup(()=>new Promise(r=>{finish=r}));const waiting=s.panel.enable();s.panel.reset();finish(grant);await waiting;assert.equal(s.nav('marketing-0'),undefined);assert.equal(s.ids['marketing-admin'].hidden,true);});
test('old dashboard has no runtime entrypoint; central studio remains the sole central marketing dashboard mount',()=>{const index=readFileSync(new URL('index.html',app),'utf8');const auth=readFileSync(new URL('auth.js',app),'utf8');assert.match(index,/auth\.js\?v=c03p07d-audit1/);assert.match(auth,/marketing\.js\?v=c03p07d-audit1/);assert.equal(existsSync(new URL('marketing-dashboard.js',app)),false);assert.match(index,/src="\.\/marketing-studio\.js\?/);assert.doesNotMatch(index,/src="\.\/marketing-dashboard\.js/);});
