import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../applications/tmadmin/marketing-automation-workflows.js',import.meta.url),'utf8');
test('P04A vehicle trigger shows source unavailable, preserving configured event key',()=>{assert.match(src,/first_vehicle_added:'Primul vehicul \(sursă indisponibilă pentru AutoCheck\)'/);assert.match(src,/nu poate fi declanșat sau simulat/);});
test('P04A source unavailable has explicit simulation explanation',()=>assert.match(src,/source_unavailable:'Sursă de vehicule asociată contului indisponibilă'/));
