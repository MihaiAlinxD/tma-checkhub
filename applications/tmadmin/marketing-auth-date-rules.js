// P03C: fixed UTC cutoffs, never imply first login or app activity.
export const authFields=Object.freeze({accountCreatedAt:'Data creării contului (Auth)',lastSignInAt:'Ultima autentificare (Auth)'});
export const isAuthDateField=key=>Object.hasOwn(authFields,key);
export const authOps=[['gte','La sau după'],['lt','Înainte de']];
export const defaultUTC=()=>Date.parse(new Date().toISOString().slice(0,10)+'T00:00:00Z');
export function formatUTC(ms){return Number.isSafeInteger(ms)&&ms>0&&ms<=253402300799999?new Date(ms).toISOString().slice(0,23):'';}
export function parseUTC(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?$/.test(value))return null;
 const ms=Date.parse(value+'Z');
 if(!Number.isSafeInteger(ms)||ms<=0||ms>253402300799999)return null;
 const normalized=value.length===16?value+':00.000':value.length===19?value+'.000':value.padEnd(23,'0');
 return formatUTC(ms)===normalized?ms:null;
}

export const authAgeFields=Object.freeze({accountAgeDays:'Vechimea contului (Auth)',signInAgeDays:'Zile de la ultima autentificare (Auth)'});
export const isAuthAgeField=key=>Object.hasOwn(authAgeFields,key);
export const authAgeOps=[['lt','Mai puțin de'],['gte','Cel puțin']];
export const authAgeValues=[7,15,30,60,90].map(n=>[n,`${n} zile`]);
