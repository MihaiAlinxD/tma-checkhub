// Text cells are escaped for spreadsheet consumers; numeric cells remain numeric.
export function csvText(value){const s=String(value??'');return '"'+(/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(s)?"'"+s:s).replaceAll('"','""')+'"';}
export function csvNumber(value){if(value==null)return '';if(!Number.isSafeInteger(value))throw Error('Valoare numerică CSV invalidă');return String(value);}
export function financeCsv(rows){return ['app,month,currency,netMinor,minorDigits,grossMinor,source',...rows.map(r=>[csvText(r.app),csvText(r.month),csvText(r.currency),csvNumber(r.netMinor),csvNumber(r.minorDigits),csvNumber(r.grossMinor),csvText(r.source)].join(','))].join('\r\n');}
