import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chart} from '../applications/tmadmin/board35.js';
class Node {
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.events={};this.textContent='';this.classList={add(){}};}
 append(...n){this.children.push(...n);}
 setAttribute(k,v){this.attrs[k]=String(v);}
 addEventListener(k,v){this.events[k]=v;}
}
const walk=n=>[n,...n.children.flatMap(walk)];
function setup(series,fn){const prior=globalThis.document;globalThis.document={createElement:t=>new Node(t),createElementNS:(_,t)=>new Node(t),activeElement:null};try{const host=new Node('div');chart(host,series);const nodes=walk(host),bars=nodes.filter(n=>n.attrs.role==='button'),tip=nodes.find(n=>n.attrs['pointer-events']==='none'&&n.tagName==='g');fn({host,nodes,bars,tip});}finally{globalThis.document=prior;}}
test('Romanian day-month labels retain the reported date, including year boundary',()=>setup([['2026-12-31',3],['2027-01-01',5]],({nodes,bars})=>{assert.ok(nodes.some(n=>n.textContent==='31 dec'));assert.ok(nodes.some(n=>n.textContent==='1 ian'));assert.equal(bars[0].attrs['aria-label'],'31 dec 2026: 3 utilizatori activi raportați');}));
test('pointer hover displays exact report count and hides when pointer leaves',()=>setup([['2026-12-12',9],['2026-12-13',1234]],({bars,tip})=>{assert.equal(tip.attrs.visibility,'hidden');bars[0].events.pointerenter();assert.equal(tip.attrs.visibility,'visible');assert.equal(tip.children[1].textContent,'12 dec 2026');assert.equal(tip.children[2].textContent,'Utilizatori activi: 9');bars[1].events.pointerenter();assert.equal(tip.children[2].textContent,`Utilizatori activi: ${(1234).toLocaleString('ro-RO')}`);bars[0].events.pointerleave();assert.equal(tip.attrs.visibility,'visible');bars[1].events.pointerleave();assert.equal(tip.attrs.visibility,'hidden');}));
test('keyboard and tap expose zero counts without fabricating missing values',()=>setup([['2026-12-12',0],['2026-12-13',null]],({bars,tip})=>{assert.equal(bars.length,1);assert.equal(bars[0].attrs.tabindex,'0');bars[0].events.focus();assert.equal(tip.children[2].textContent,'Utilizatori activi: 0');bars[0].events.keydown({key:'Escape'});assert.equal(tip.attrs.visibility,'hidden');bars[0].events.click();assert.equal(tip.attrs.visibility,'visible');bars[0].events.blur();assert.equal(tip.attrs.visibility,'hidden');}));
test('long ranges keep every reported day inspectable while reducing label density',()=>setup(Array.from({length:90},(_,i)=>[new Date(Date.UTC(2026,8,1+i)).toISOString().slice(0,10),i]),({nodes,bars,tip})=>{assert.equal(bars.length,90);assert.ok(nodes.filter(n=>n.attrs['text-anchor']==='middle').length<=9);bars.at(-1).events.pointerenter();assert.equal(tip.children[2].textContent,'Utilizatori activi: 89');assert.match(tip.attrs.transform,/^translate\(436 /);}));
test('empty analytics remains unavailable and cache chain is bumped',()=>{setup([] ,({host,bars})=>{assert.equal(bars.length,0);assert.equal(host.children[0].textContent,'Nu există date disponibile');});const base=new URL('../applications/tmadmin/',import.meta.url);assert.match(readFileSync(new URL('index.html',base),'utf8'),/global-dashboard\.js\?v=c03178chart1/);assert.match(readFileSync(new URL('global-dashboard.js',base),'utf8'),/board35\.js\?v=c03178chart1/);});
