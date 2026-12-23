import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../applications/tmadmin/marketing-contacts.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../applications/tmadmin/index.html',import.meta.url),'utf8');
test('Closure20 central exclusion renders separately from privacy and permission; no grant action',()=>{assert.match(src,/if\(r\.contact\?\.excluded===true\)\{profileFields\.permission\.textContent='Comunicări blocate';for\(const b of actions\.querySelectorAll\('button'\)\)b\.disabled=true/);assert.match(src,/Abonamentul rămâne independent/);assert.match(src,/if\(r\.contact\?\.privacyRestricted\)/);});
test('Closure20 browser imports updated contact UI',()=>{assert.match(html,/marketing-contacts\.js\?v=c03r82-functional-fix1/);});
test('Unified Contact 360 updates name and initials using text content, independent of legacy marketing permissions',()=>{assert.match(src,/const displayName=r\.displayName\|\|r\.marketing\?\.name\|\|''/);assert.match(src,/heading\.textContent=displayName\|\|item\.email/);assert.match(src,/k==='name'\?displayName:r\.marketing\?\.\[k\]/);});
