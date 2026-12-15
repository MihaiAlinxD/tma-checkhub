// P05A: only render an explicitly non-commercial, token-level aggregate.
const labels=Object.freeze({premium_monthly:'Premium lunar – termen activ',premium_annual:'Premium anual – termen activ',fleet_monthly:'Fleet lunar – termen activ',fleet_annual:'Fleet anual – termen activ',no_current_access:'Accesul actual nu este confirmat în registru',pending:'Achiziție în așteptare',deadline_passed:'Termen depășit – reverificare necesară',stale:'Verificare veche',unknown:'Date insuficiente sau neacceptate',ambiguous:'Produse active ambigue'});
const count=x=>Number.isSafeInteger(x)&&x>=0&&x<=10000;
export function subscriptionDiagnosticRows(d,records){
 if(!d||![1,2].includes(d.version)||d.authorization!==false||d.accountBinding!==false||d.coverage!=='observed_tokens_only'||d.maxAgeMs!==8*3600000||!Number.isSafeInteger(d.asOf)||d.asOf<=0||!count(d.records)||d.records!==records||!count(d.excludedSuperseded)||d.records+d.excludedSuperseded>10000||!d.counts||typeof d.counts!=='object'||Array.isArray(d.counts)||Object.keys(d.counts).length!==Object.keys(labels).length+(d.version===2?1:0))return null;
 const keys=[...Object.keys(labels),...(d.version===2?['test']:[])];if(keys.some(k=>!Object.hasOwn(d.counts,k)||!count(d.counts[k]))||keys.reduce((sum,k)=>sum+d.counts[k],0)!==records)return null;
 return [...keys.map(k=>[k==='test'?'Achiziții de test · fără utilizare comercială':labels[k],d.counts[k]]),['Înregistrări înlocuite – excluse',d.excludedSuperseded]];
}
