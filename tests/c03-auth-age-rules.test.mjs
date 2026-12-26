import test from 'node:test';
import assert from 'node:assert/strict';
import {authAgeFields,isAuthAgeField,authAgeOps,authAgeValues,isAuthDateField} from '../applications/tmadmin/marketing-auth-date-rules.js';
import {readFileSync} from 'node:fs';
const root=new URL('../applications/tmadmin/',import.meta.url);
const source=f=>readFileSync(new URL(f,root),'utf8');
test('relative fields are distinct from fixed date fields',()=>{assert.deepEqual(Object.keys(authAgeFields),['accountAgeDays','signInAgeDays']);for(const key of Object.keys(authAgeFields)){assert.equal(isAuthAgeField(key),true);assert.equal(isAuthDateField(key),false);}assert.equal(isAuthAgeField('lastSignInAt'),false);assert.equal(isAuthAgeField('constructor'),false);});
test('relative operators match backend contract',()=>assert.deepEqual(authAgeOps.map(x=>x[0]),['lt','gte']));
test('relative intervals are numeric 7,15,30,60,90',()=>assert.deepEqual(authAgeValues.map(x=>x[0]),[7,15,30,60,90]));
for(const f of ['marketing-dynamic-segments.js','marketing-automation-workflows.js'])test(`${f}: scoped relative inputs and numeric serialization`,()=>{const s=source(f);assert.match(s,/isAuthAgeField\(v\)\?7:/);assert.match(s,/isAuthAgeField\(r\.field\)\?authAgeOps/);assert.match(s,/authAgeValues,r\.value,v=>\{r\.value=Number\(v\)/);assert.match(s,/==='autocheck'\?/);assert.match(s,/nu utilizare efectivă/);});
test('all changed module imports have version cache busting',()=>{assert.match(source('index.html'),/marketing-contacts\.js\?v=c03r82-functional-fix1/);const s=source('marketing-contacts.js');assert.match(s,/marketing-dynamic-segments\.js\?v=c03p06b/);assert.match(s,/marketing-automation-workflows\.js\?v=c03r82-functional-fix1/);for(const f of ['marketing-dynamic-segments.js','marketing-automation-workflows.js'])assert.match(source(f),/marketing-auth-date-rules\.js\?v=c03p06a/);});

test('Unified Contact 360 uses one release version across all changed imports',()=>{
 const files=['index.html','marketing-contacts.js','marketing-reminder-calendar.js','marketing-activity-observation.js'];
 const targets=['contacts','contact360-preview','reminder-calendar','activity-observation','subscription-candidate'];
 const seen=new Set();for(const f of files)for(const m of source(f).matchAll(/marketing-(contacts|contact360-preview|reminder-calendar|activity-observation|subscription-candidate)\.js\?v=([^"'\s]+)/g)){seen.add(m[1]);assert.equal(m[2],m[1]==='contacts'?'c03r82-functional-fix1-r84stage15-r84stage48-r84stage50-r84stage52':m[1]==='subscription-candidate'?'c24-5-identity1':m[1]==='reminder-calendar'?'c03178ux1-c03182r15':'c03unified-release1');}
 assert.deepEqual([...seen].sort(),targets.sort());
});
