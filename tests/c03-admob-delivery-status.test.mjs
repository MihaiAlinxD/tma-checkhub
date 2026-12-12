import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../applications/tmadmin/admob-delivery-status.js',import.meta.url),'utf8');
const {admobDeliveryStatus:s}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
test('AdMob missing metrics never treated as zero',()=>{assert.match(s({requests:0,matched:null,impressions:0}),/insuficiente/);assert.match(s(null),/insuficiente/);});
test('AdMob zero requests distinguish from unmatched',()=>{assert.match(s({requests:0,matched:0,impressions:0}),/Nicio solicitare/);assert.match(s({requests:5,matched:0,impressions:0}),/nicio potrivire/);});
test('AdMob matched but no impressions and actual reported impressions',()=>{assert.match(s({requests:5,matched:4,impressions:0}),/nicio afișare/);assert.match(s({requests:5,matched:4,impressions:3}),/versiunea exactă.*nu este confirmată/);});
test('AdMob report labels existing matched metric and cache busts the module',()=>{const ui=readFileSync(new URL('../applications/tmadmin/admob-center.js',import.meta.url),'utf8'),html=readFileSync(new URL('../applications/tmadmin/index.html',import.meta.url),'utf8');assert.match(ui,/Solicitări potrivite',t.matched/);assert.match(ui,/admobDeliveryStatus\(t\)/);assert.match(html,/admob-center.js\?v=c03unified2/);});
