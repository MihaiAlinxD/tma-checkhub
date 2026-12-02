export function summarize(rows,{app='all',currency='all',year='all',annual=false}={}){
 const groups=new Map();
 for(const r of rows){if(app!=='all'&&r.app!==app||currency!=='all'&&r.currency!==currency||year!=='all'&&!r.month.startsWith(year+'-'))continue;
 const period=annual?r.month.slice(0,4):r.month,key=JSON.stringify([period,r.currency,r.minorDigits]);
 const g=groups.get(key)||{period,currency:r.currency,minorDigits:r.minorDigits,netMinor:0,grossMinor:0,count:0};
 g.grossMinor=g.grossMinor===null||r.grossMinor==null?null:g.grossMinor+r.grossMinor;if(g.grossMinor!==null&&!Number.isSafeInteger(g.grossMinor))throw Error('Overflow');g.netMinor+=r.netMinor;if(!Number.isSafeInteger(g.netMinor))throw Error('Total prea mare');g.count++;groups.set(key,g);
 }return [...groups.values()].sort((a,b)=>a.period.localeCompare(b.period)||a.currency.localeCompare(b.currency));
}
export function renderSummary(host,rows){
 const make=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
 const select=(label,values)=>{const l=make('label',label+' '),s=make('select','');for(const v of ['all',...values]){const o=make('option',v==='all'?'Toate':v);o.value=v;s.append(o);}l.append(s);host.append(l);return s;};
 const app=select('Aplicație',[...new Set(rows.map(r=>r.app))]),currency=select('Monedă',[...new Set(rows.map(r=>r.currency))]),year=select('An',[...new Set(rows.map(r=>r.month.slice(0,4)))].sort());
 const label=make('label',' Agregare anuală '),annual=make('input','');annual.type='checkbox';label.append(annual);host.append(label);const result=make('div','');host.append(result);
 function draw(){result.replaceChildren();let groups;try{groups=summarize(rows,{app:app.value,currency:currency.value,year:year.value,annual:annual.checked});}catch{result.textContent='Total imposibil de calculat.';return;}if(!groups.length){result.textContent='Nu există rapoarte importate pentru filtrele selectate.';return;}
 const scales=new Map();for(const g of groups){const k=g.currency+':'+g.minorDigits;scales.set(k,Math.max(scales.get(k)||1,Math.abs(g.netMinor)));}
 for(const g of groups){const p=make('p',`${g.period} · Brut: ${g.grossMinor===null?'—':(g.grossMinor/10**g.minorDigits).toFixed(g.minorDigits)} ${g.currency} · Net: ${(g.netMinor/10**g.minorDigits).toFixed(g.minorDigits)} ${g.currency} · ${g.count} rapoarte`);const meter=make('meter','');meter.min=0;meter.max=scales.get(g.currency+':'+g.minorDigits);meter.value=Math.abs(g.netMinor);meter.setAttribute('aria-label',p.textContent);p.append(' ',meter);result.append(p);} }
 for(const s of [app,currency,year,annual])s.addEventListener('change',draw);draw();
}
