// Display only the verified metadata returned by CRM 360. Neither timestamp
// represents app activity or first-ever login; never infer a missing fact.
export function onboardingFacts(link,contact,now=Date.now()){
 const empty={firstObservedSignInAt:null,firstPreferenceDecisionAt:null};
 if(link?.app!=='autocheck'||!contact||contact.privacyRestricted===true||contact.erasurePending===true||link.reviewBlocked===true||link.erasurePending===true||!Number.isSafeInteger(now)||now<=0)return empty;
 const o=link.autocheckAuthObservation;
 const okAuth=o?.version===1&&Number.isSafeInteger(o.accountCreatedAt)&&o.accountCreatedAt>0&&Number.isSafeInteger(o.lastSignInAt)&&o.lastSignInAt>=o.accountCreatedAt&&o.lastSignInAt<=now;
 const first=link.autocheckFirstObservedSignIn,decision=link.autocheckOnboardingDecision;
 const okFirst=okAuth&&first?.version===1&&Number.isSafeInteger(first.signInAt)&&first.signInAt>=o.accountCreatedAt&&first.signInAt<=o.lastSignInAt&&Number.isSafeInteger(first.observedAt)&&first.observedAt>=first.signInAt&&first.observedAt<=now;
 const okDecision=decision?.version===1&&Number.isSafeInteger(decision.recordedAt)&&Number.isSafeInteger(decision.accountCreatedAt)&&decision.accountCreatedAt>0&&(!o||okAuth&&o.accountCreatedAt===decision.accountCreatedAt)&&decision.recordedAt>=decision.accountCreatedAt&&decision.recordedAt-decision.accountCreatedAt<=7*86400000&&decision.recordedAt<=now;
 return {firstObservedSignInAt:okFirst?first.signInAt:null,firstPreferenceDecisionAt:okDecision?decision.recordedAt:null};
}

// Separate acknowledgement from the preference decision. Not independent proof
// of human interaction, activity, permission or actual delivery.
export function onboardingUiAckAt(link,contact,now=Date.now()){
 const facts=onboardingFacts(link,contact,now),ack=link?.autocheckOnboardingUiAck;
 return facts.firstPreferenceDecisionAt!==null&&ack?.version===1&&Object.keys(ack).length===3&&ack.decisionAt===facts.firstPreferenceDecisionAt&&Number.isSafeInteger(ack.observedAt)&&ack.observedAt>=ack.decisionAt&&ack.observedAt<=now&&ack.observedAt-ack.decisionAt<=7*86400000?ack.observedAt:null;
}
