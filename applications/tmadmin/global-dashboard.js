import {centralConfig} from './central-config.js?v=1320';
import {getApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFunctions,httpsCallable} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js';
import {renderBoard} from './board35.js?v=c03r79-r84receipts2';
const host=document.getElementById('cc-global-dashboard');
if(centralConfig){const app=getApp('control-center'),fn=getFunctions(app,'europe-west1');let epoch=0;onAuthStateChanged(getAuth(app),user=>{const e=++epoch;host.replaceChildren();if(!user)return;renderBoard(host,(name,args)=>httpsCallable(fn,name)(args).then(r=>r.data),()=>e===epoch);});}else host.textContent='Serviciul central nu este configurat.';
