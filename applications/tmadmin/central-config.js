// Public Firebase web configuration; no private credentials.
import {initializeApp,getApps} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
export const centralConfig = Object.freeze({
 apiKey: 'AIzaSyBGBk-S7D1nH84bPTbOOcLLnLZJ3dV6uqs',
 authDomain: 'tma-control-center.firebaseapp.com',
 projectId: 'tma-control-center',
 storageBucket: 'tma-control-center.firebasestorage.app',
 messagingSenderId: '888116774304',
 appId: '1:888116774304:web:72de9dddf5aa2d2ab2d0c5'
});
export const centralApp = getApps().find(a=>a.name==='control-center') || initializeApp(centralConfig,'control-center');
