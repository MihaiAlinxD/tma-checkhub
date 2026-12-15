import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../applications/tmadmin/marketing-contacts.js',import.meta.url),'utf8');
test('R8 contact labels distinguish account association, blocked account and protected profile',()=>{
 for(const text of ['Conturi asociate','Cont de referință',' · cont asociat',' · cont blocat','Profil protejat · date personale limitate','Asociere neconfirmată','Confirmarea configurării inițiale'])assert.ok(src.includes("'"+text+"'"),text);
 assert.match(src,/link\.reviewBlocked\?' · cont blocat':' · cont asociat'/);
 assert.doesNotMatch(src,/'Identități asociate'|'Detalii tehnice'/);
});
test('R8 general agreement is not individual agreement or authority to send',()=>{
 assert.match(src,/Acordul general este separat de preferințele individuale\. În fila Acorduri găsești preferințele pentru fiecare tip de mesaj\. Acordul general nu confirmă singur că poți trimite e-mailuri\./);
 assert.match(src,/Eligibile la prima verificare/);
 assert.match(src,/Înainte de trimitere se verifică separat acordul pentru aplicație și tipul mesajului/);
 assert.match(src,/Contact extern fără acord comercial înregistrat/);
});
test('R8 retains paid/free/unknown separation, deletion and reporting caveats',()=>{
 assert.match(src,/Planul Free este raportat de aplicație\. Nu confirmă lipsa unui abonament Google Play și nu permite utilizarea comercială/);
 assert.match(src,/Abonament neconfirmat/);
 assert.match(src,/Datele nu au fost șterse prin această acțiune/);
 assert.match(src,/Nu autorizează trimiterea de e-mailuri/);
});
