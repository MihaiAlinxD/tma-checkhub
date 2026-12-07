import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const base=new URL('../applications/tmadmin/',import.meta.url),s=readFileSync(new URL('marketing-dynamic-segments.js',base),'utf8');
test('P04F diagnostics separate and only AutoCheck',()=>{assert.match(s,/vehiclePanel.hidden=scope!=='autocheck'/);assert.match(s,/vehicleDiagnostic:bucket,cursor,limit:50/);assert.match(s,/const body=\(\)=>\(\{scope,rule:structuredClone\(tree\)\}\)/);});
test('P04F diagnostic result explicitly non-commercial, rejects unlabelled response',()=>{for(const r of [/r\?\.diagnostic!==true/,/r.authorization!==false/,/r.commercialUse!==false/,/r.consistency!=='eventual'/,/nu poate fi salvat ca segment/])assert.match(s,r);});
test('P04F diagnostics require manual click and separate cursor',()=>{assert.match(s,/btn\(vehicleActions,'Verifică lotul',\(\)=>run\(c=>vehiclePreview\(c,null\)\)\)/);assert.match(s,/vehicleCursor=null/);assert.match(s,/vehicleActions.inert=true/);assert.match(s,/vehiclePanel.open=false;resetVehicle\(\)/);});
test('P04I live offer checks have separate bounded request and clear source label',()=>{assert.match(s,/vehicleOfferDiagnostic:offerBucket,cursor,limit:10/);assert.match(s,/r.source!=='live_inventory_and_offer_consent'/);assert.match(s,/r.consistency!=='point_in_time_per_contact'/);assert.match(s,/nu confirmă abonamentul și nu autorizează campanii/);});
test('P04I offer diagnostic remains aggregate, shares manual action and resets cursor on mode change',()=>{assert.match(s,/offer_premium/);assert.match(s,/offer_fleet/);assert.match(s,/vehicleBucket=v;resetVehicle\(\)/);assert.match(s,/const body=\(\)=>\(\{scope,rule:structuredClone\(tree\)\}\)/);assert.match(s,/r.scanned>10/);});
