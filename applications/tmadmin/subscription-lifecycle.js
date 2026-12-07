// P05E: aggregate records, never people or entitlement decisions.
const stateLabels={active:'Active',grace:'Perioadă de grație',canceled_valid:'Anulate, încă valabile',pending:'În așteptare',paused:'Suspendate temporar',on_hold:'Plată suspendată',expired:'Expirate (stare Play)',pending_canceled:'Achiziții în așteptare anulate',deadline_passed:'Termen depășit',unknown:'Date insuficiente',stale:'Verificare veche',ambiguous:'Ambigue'};
const modeLabels={recurring_renewing:'Recurente · reînnoire activă',recurring_not_renewing:'Recurente · reînnoire dezactivată',prepaid:'Preplătite',unknown:'Tip de plată neconfirmat'};
const expiryLabels={within_7d:'Termen în maximum 7 zile',over_7_to_30d:'Termen peste 7 și până la 30 zile',over_30d:'Termen peste 30 zile'};
const integer=n=>Number.isSafeInteger(n)&&n>=0;
function rows(values,labels,total){
 if(!values||typeof values!=='object'||Array.isArray(values)||Object.keys(values).length!==Object.keys(labels).length||!Object.keys(labels).every(k=>Object.hasOwn(values,k)&&integer(values[k]))||Object.values(values).reduce((a,b)=>a+b,0)!==total)return null;
 return Object.entries(labels).map(([k,label])=>[label,values[k]]);
}
export function subscriptionLifecycleRows(r,expected){
 if(!r||Object.keys(r).length!==12||r.version!==1||r.coverage!=='observed_tokens_only'||r.authorization!==false||r.accountBinding!==false||r.maxAgeMs!==28800000||!integer(r.asOf)||r.asOf===0||!integer(r.records)||r.records!==expected||!integer(r.excludedSuperseded)||r.records+r.excludedSuperseded>10000||!integer(r.current)||r.current>r.records)return null;
 const states=rows(r.states,stateLabels,r.records),billing=rows(r.billing,modeLabels,r.current),expiry=rows(r.expiry,expiryLabels,r.current);
 if(!states||!billing||!expiry||r.states.active+r.states.grace+r.states.canceled_valid!==r.current)return null;
 return {states,billing,expiry};
}
