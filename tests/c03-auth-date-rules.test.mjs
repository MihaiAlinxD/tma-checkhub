import test from 'node:test';
import assert from 'node:assert/strict';
import {parseUTC,formatUTC,isAuthDateField,defaultUTC} from '../applications/tmadmin/marketing-auth-date-rules.js';
for(const v of ['2026-12-07T10:15','2026-12-07T10:15:30','2026-12-07T10:15:30.1','2026-12-07T10:15:30.123','2024-02-29T00:00'])test('UTC round trip '+v,()=>assert.equal(parseUTC(v),Date.parse(v+'Z')));
for(const v of ['', '2026-02-30T10:00','2026-12-07','2026-12-07T24:00','2026-12-07T10:00Z','abc','1970-01-01T00:00'])test('invalid UTC '+v,()=>assert.equal(parseUTC(v),null));
test('format preserves milliseconds',()=>assert.equal(formatUTC(parseUTC('2026-12-07T10:15:30.123')),'2026-12-07T10:15:30.123'));
test('known auth fields only',()=>{assert.equal(isAuthDateField('lastSignInAt'),true);assert.equal(isAuthDateField('constructor'),false);});
test('default cutoff UTC midnight',()=>assert.equal(defaultUTC()%86400000,0));
