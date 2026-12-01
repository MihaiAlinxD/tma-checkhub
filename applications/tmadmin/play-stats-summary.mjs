export function summarize(kind,rows){
 const keys=kind==='installs'?['Daily User Installs','Daily User Uninstalls','Daily Device Installs','Daily Device Uninstalls']:kind==='store'?['Store listing visitors','Store listing acquisitions']:[];
 const result={};for(const k of keys){const values=rows.map(r=>r[k]).filter(Number.isFinite);result[k]=values.length?values.reduce((a,b)=>a+b,0):null;}
 if(kind==='ratings'||kind==='installs'){for(const k of kind==='ratings'?['Total Average Rating','Daily Average Rating']:['Active Device Installs','Total User Installs']){const sorted=rows.filter(r=>Number.isFinite(r[k])).sort((a,b)=>b.date.localeCompare(a.date));result[k]=sorted[0]?.[k]??null;}}
 if(kind==='reviews'){result['Recenzii importate']=rows.length;for(let i=1;i<=5;i++)result[i+' stele']=rows.filter(r=>r.stars===i).length;result['Media recenziilor']=rows.length?rows.reduce((n,r)=>n+r.stars,0)/rows.length:null;}
 if(kind==='store'){const v=result[keys[0]],a=result[keys[1]];result['Conversie orientativă (%)']=v>0&&a!==null?100*a/v:null;}return result;
}
export function previousMonth(month){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw Error('Invalid month');const [y,m]=month.split('-').map(Number);return `${String(m===1?y-1:y).padStart(4,'0')}-${String(m===1?12:m-1).padStart(2,'0')}`;}
export function exportCsv(rows){const keys=[...new Set(rows.flatMap(Object.keys))];const cell=v=>{let s=String(v??'');if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};return [keys.map(cell).join(','),...rows.map(r=>keys.map(k=>cell(r[k])).join(','))].join('\r\n');}
export function dailySeries(rows,key,additive){const days=new Map();for(const r of rows){if(!Number.isFinite(r[key]))continue;if(!additive&&days.has(r.date)){days.set(r.date,null);continue;}days.set(r.date,(days.get(r.date)||0)+r[key]);}return [...days].sort(([a],[b])=>a.localeCompare(b)).filter(([,v])=>v!==null);}
