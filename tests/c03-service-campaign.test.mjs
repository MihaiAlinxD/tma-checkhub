import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../applications/tmadmin/marketing-campaigns.js',import.meta.url),'utf8'),html=readFileSync(new URL('../applications/tmadmin/index.html',import.meta.url),'utf8');
test('Closure21 campaign picker loads CRM list only for an open wizard and selects a pinned offer segment',()=>{assert.match(src,/wizard\.open&&!serviceLoaded&&/);assert.match(src,/savedServiceSubscription:serviceChoices\.get\(segment\.value\)/);assert.match(src,/serviceChoices\.set\(k,\{id:x\.id,revision:x\.revision\}\)/);assert.match(src,/Alege AutoCheck și scopul Oferte/);});
test('Closure21 campaign estimate explicitly displays page counts and never offers real start or schedule',()=>{assert.match(src,/a\.diagnostic!==true\|\|a\.commercialUse!==false/);assert.match(src,/Contacte cu dovadă concordantă în acest lot/);assert.match(src,/if\(!Object\.hasOwn\(x,'serviceSubscriptionAudience'\)\)button\(p,'Trimite acum'/);assert.match(src,/if\(x\.status==='draft'&&!Object\.hasOwn\(x,'serviceSubscriptionAudience'\)\)button\(p,'Programează'/);});
test('Closure21 campaign module cache version updated',()=>assert.match(html,/marketing-campaigns\.js\?v=c03p05-closure21/));
