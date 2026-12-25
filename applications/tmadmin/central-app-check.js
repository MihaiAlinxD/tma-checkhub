// Central Web App Check. Public site key, not a credential or debug token.
import {centralApp} from './central-config.js?v=1320';
import {initializeAppCheck,ReCaptchaEnterpriseProvider,getToken} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app-check.js';
const SITE_KEY='6Le7dVAuAAAAAD48FG5cePHYasK17aRMHTChVYf7';
let appCheck=null;
try {
  appCheck=initializeAppCheck(centralApp,{
    provider:new ReCaptchaEnterpriseProvider(SITE_KEY),
    isTokenAutoRefreshEnabled:true
  });
} catch {
  // Do not disable existing administrative views if App Check is unavailable.
  // Sensitive referral calls below must still fail closed.
}
export async function ensureCentralAppCheck(){
  if(!appCheck)throw Error('App Check indisponibil.');
  try {
    const result=await getToken(appCheck,false);
    if(typeof result?.token!=='string'||!result.token.trim())throw Error('invalid attestation');
  } catch {
    throw Error('App Check indisponibil.');
  }
}
