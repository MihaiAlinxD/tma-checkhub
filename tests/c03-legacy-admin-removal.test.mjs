import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
test('P04G old admin directory removed; central admin remains',()=>{
 assert.equal(existsSync(join(root,'autocheck/tmadmin')),false);
 for(const name of ['index.html','auth.js','main.js','marketing.js','style.css'])assert.ok(existsSync(join(root,'applications/tmadmin',name)),name);
});
test('P04G no active text source links to retired admin route',()=>{
 function visit(dir){for(const e of readdirSync(dir,{withFileTypes:true})){if(['.git','node_modules','tests'].includes(e.name))continue;const p=join(dir,e.name);if(e.isDirectory())visit(p);else if(/\.(html?|js|mjs|css|json|xml)$/i.test(e.name)){assert.doesNotMatch(readFileSync(p,'utf8'),/autocheck\s*\/\s*tmadmin(?:\/|["'?#\s]|$)/i,p);}}}visit(root);
});
test('P04G central moderation interface retained',()=>{
 const s=readFileSync(join(root,'applications/tmadmin/main.js'),'utf8');assert.match(s,/AutoCheckAdmin/);assert.match(s,/broker-reply-row/);assert.match(s,/setReviews/);
});
