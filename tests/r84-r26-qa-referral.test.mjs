import test from 'node:test';
import assert from 'node:assert/strict';
import {validDetailedPage,mountReferral,detailedRequest} from '../applications/tmadmin/referral-panel.js';
const id='a'.repeat(64),owner='b'.repeat(64),qaId='c'.repeat(64);
const real={id,label:'SYNTHETIC-REAL',version:1,enabled:true,promoter:owner,owner:'Demo',effective:true,ownerVersion:1,ownerEnabled:true,retiredTo:null,subscribers:7};
const qa={...real,id:qaId,label:'SYNTHETIC-QA',effective:false,subscribers:null,qaOnly:true};
const page=(items,manage=true)=>({manage,items,after:null});
test('mixed commercial and QA rows accepted with exact contract',()=>{
 assert.equal(validDetailedPage(page([real,qa]),'Codes'),true);
 assert.equal(validDetailedPage(page([{...qa,enabled:false}]),'Codes'),true);
 assert.equal(validDetailedPage(page([{...qa,owner:null,ownerVersion:null,ownerEnabled:null}]),'Codes'),true);
 assert.equal(validDetailedPage(page([{...qa,ownerEnabled:false}]),'Codes'),true);
});
test('QA marker cannot be forged into commercial row or count',()=>{
 for(const patch of [{qaOnly:false},{qaOnly:null},{qaOnly:'true'},{effective:true},{subscribers:0},{ownerVersion:0},{unknown:1},{ownerEnabled:'true'}]) assert.equal(validDetailedPage(page([{...qa,...patch}]),'Codes'),false);
 const p={...real,label:'Demo',promoter:null,owner:null,ownerEnabled:null,ownerVersion:null};
 assert.equal(validDetailedPage(page([p]),'Promoters'),true);
 assert.equal(validDetailedPage(page([{...p,qaOnly:true,effective:false,subscribers:null}]),'Promoters'),false);
 assert.equal(validDetailedPage(page([{...real,effective:false}]),'Codes'),false);
});
class E{constructor(tag){this.tagName=tag;this.children=[];this.isConnected=true;this.open=false;this.textContent='';}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}setAttribute(){}focus(){}}
const flatten=n=>[n,...n.children.flatMap(flatten)];const settle=()=>new Promise(r=>setImmediate(r));
async function mount(result){globalThis.document={createElement:t=>new E(t)};globalThis.window={confirm:()=>true};const calls=[];const root=mountReferral(new E('div'),async q=>{calls.push(q);return result},()=>true);root.open=true;root.ontoggle();await settle();return {root,calls};}
test('QA row is explicitly noncommercial, count not applicable, no mutation controls; commercial row unchanged',async()=>{
 const {root,calls}=await mount(page([real,qa]));
 const rows=flatten(root).filter(x=>x.tagName==='tr');
 const texts=r=>flatten(r).map(x=>x.textContent);
 assert.equal(rows.length,3);
 assert.ok(texts(rows[1]).includes('7'));assert.ok(texts(rows[1]).includes('Editează codul'));
 assert.ok(texts(rows[2]).includes('Nu se aplică'));assert.ok(texts(rows[2]).some(x=>x.startsWith('Test licență')));
 assert.equal(flatten(rows[2]).filter(x=>x.tagName==='button').length,0);
 assert.deepEqual(calls,[detailedRequest('Codes',null)]);
});
test('disabled QA stays read-only and viewer cannot modify either kind',async()=>{
 const {root,calls}=await mount(page([real,{...qa,enabled:false}],false));
 const texts=flatten(root).map(x=>x.textContent);assert.ok(texts.includes('Test licență · dezactivat'));
 assert.ok(!texts.includes('Editează codul'));assert.ok(!texts.includes('Adaugă promotor'));
 assert.equal(calls.length,1);
});
test('malformed QA data fails closed without rendering or mutations',async()=>{
 const {root,calls}=await mount(page([{...qa,subscribers:1}]));
 assert.ok(flatten(root).some(x=>x.textContent==='Registrul nu a putut fi încărcat. Reîncearcă.'));
 assert.ok(!flatten(root).some(x=>x.textContent===qa.label));
 assert.equal(calls.length,1);
});

import {readFileSync} from 'node:fs';
test('new referral contract is delivered with explicit cache version at both import levels',()=>{
 const s=f=>readFileSync(new URL('../applications/tmadmin/'+f,import.meta.url),'utf8');
 assert.ok(s('index.html').includes('subscriptions-center.js?v=c03p05e-closure11-c03182r15-r84stage9-appcheck1-r84registry42-r26qa'));
 assert.ok(s('subscriptions-center.js').includes('referral-panel.js?v=c03r84registry42-r26qa'));
});
