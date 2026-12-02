export function renderAppFinance(host,app,month){
 const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
 const panel=el('section','');panel.className='advanced-report-card';panel.append(el('h4',`Indicatori financiari · ${month}`));
 const status=s=>({ok:'Raport disponibil',no_imports:'Fără rapoarte',limit:'Limită depășită',unavailable:'Indisponibil',unconfigured:'Neconfigurat'})[s]||'Indisponibil';
 panel.append(el('p',`Venituri: ${status(app.finance?.status)} · Costuri: ${status(app.costs?.status)}`));
 const rows=app.financialIndicators?.rows||[];
 const money=(r,k)=>Number.isSafeInteger(r[k])?(r[k]/10**r.minorDigits).toLocaleString(window.TMAI18n.locale(),{minimumFractionDigits:r.minorDigits,maximumFractionDigits:r.minorDigits}):'—';
 if(rows.length)window.TMAPolish.table(panel,['Monedă','Brut','Net','Costuri','Rezultat raportat'],rows.map(r=>[r.currency,money(r,'grossMinor'),money(r,'netMinor'),money(r,'costMinor'),money(r,'resultMinor')]));else panel.append(el('p','Indicatori indisponibili pentru perioada selectată.'));
 panel.append(el('small','Rezultatul folosește numai costurile raportate direct pentru acest serviciu; nu reprezintă profit contabil. Costurile comune nu sunt repartizate.'));
 host.append(panel);
}
