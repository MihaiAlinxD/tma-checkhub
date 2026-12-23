import {subscriptionWorkflowSegment} from './marketing-subscription-diagnostic.js?v=c03p05p7-closure19';
import {calendarTemplate} from './marketing-calendar-templates.js?v=c03p07c';
import {authFields,isAuthDateField,authOps,authAgeFields,isAuthAgeField,authAgeOps,authAgeValues,defaultUTC,formatUTC,parseUTC} from './marketing-auth-date-rules.js?v=c03p06a';
// C02 P06: workflow builder; configuration and simulation only.
const apps={autocheck:'AutoCheck',homecheck:'HomeCheck',tmacheckhub:'TMA CheckHub'};
const kinds={account_created:'Cont creat',first_login:'Prima autentificare',first_vehicle_added:'Primul vehicul (sursă indisponibilă pentru AutoCheck)',subscription_started:'Abonament activat',subscription_expiring:'Abonament aproape de expirare',subscription_expired:'Abonament expirat',inactivity_detected:'Inactivitate (sursă neconfirmată pentru AutoCheck)',activity_report_lapsed:'Raport activitate vechi de 30 zile (AutoCheck, simulare)',service_due:'Revizie apropiată (simulare generică)',document_expiring:'Document aproape de expirare (simulare generică)',periodic_update:'Noutăți periodice'};
const retiredCalendar=(app,type)=>app==='autocheck'&&['service_due','document_expiring'].includes(type);
const calendarTypes=Object.fromEntries(Object.entries({rca:'RCA',itp:'ITP / ITV',rovinieta:'Rovinietă',service:'Revizie'}).flatMap(([kind,label])=>[30,15,7,3,1,0].map(days=>[`calendar_${kind}_${days}d`,`${label} · ${days===0?'ziua termenului':days+' zile înainte'} (raport AutoCheck)`])));
Object.assign(kinds,calendarTypes);
const purposes={marketing:'Marketing general',marketing_news:'Noutăți',marketing_offers:'Oferte',marketing_cross_app:'Alte aplicații',service_reminders:'Remindere de serviciu'};
const fields={app:['Aplicație',Object.entries(apps)],type:['Tip',[['person','Persoană'],['company','Firmă']]],language:['Limbă',[['ro','RO'],['en','EN'],['es','ES'],['unknown','Necunoscută']]],permission:['Acord înregistrat',[['granted','Acordat'],['withdrawn','Retras'],['unknown','Necunoscut']]],preliminaryEligible:['Eligibilitate la prima verificare',[[true,'Da'],[false,'Nu']]],country:['Țară',null]};
const leaf=()=>({field:'language',op:'eq',value:'ro'});
export function previewRequest(flow,t,app,identityId){if(!flow||!t||flow.app!==app||t.app!==app||flow.triggerId!==t.id||!/^[a-f0-9]{64}$/.test(identityId)||retiredCalendar(app,t.type))throw Error('Invalid simulation selection');return {id:flow.id,revision:flow.revision,...(Object.hasOwn(calendarTypes,t.type)?{calendarIdentityId:identityId,calendarType:t.type}:t.type==='activity_report_lapsed'?{reactivationIdentityId:identityId}:app==='autocheck'&&['subscription_expiring','subscription_expired'].includes(t.type)?{subscriptionIdentityId:identityId,subscriptionType:t.type}:{event:{app,identityId:identityId,type:t.type,sourceEventId:crypto.randomUUID(),occurredAt:Date.now()-1000}})};}
function showPreview(r,t,simResult,el){simResult.replaceChildren();const messages={source_unavailable:'Sursă de vehicule asociată contului indisponibilă',preview:'Simulare finalizată',suppressed:'Contact restricționat sau indisponibil',capacity:'Capacitate depășită',trigger_not_matched_or_changed:'Declanșatorul nu se potrivește sau a fost modificat',template_changed:'Șablon modificat – salvează din nou automatizarea',condition_stopped:'Condiția nu se potrivește',blocked:'Șablon sau limbă incompatibilă'};
  el('p',`${((r.plan?.status||r.status)==='source_unavailable'&&Object.hasOwn(calendarTypes,t.type)?'Nu există termen eligibil și autorizare e-mail verificată pentru ziua UTC curentă':(r.plan?.status||r.status)==='source_unavailable'&&['subscription_started','subscription_expiring','subscription_expired'].includes(t.type)?(t.type==='subscription_started'?(t.app==='autocheck'?'Simularea activării abonamentului nu este disponibilă pentru AutoCheck. Abonamentul actual nu este evaluat de această simulare.':'Activarea abonamentului nu are încă o sursă verificată pentru această simulare'):t.type==='subscription_expiring'?'Nu s-a confirmat un abonament eligibil în următoarele 7 zile, cu dovadă și acord pentru oferte': 'Nu s-a confirmat expirarea abonamentului, cu dovadă și acord pentru oferte'):(r.plan?.status||r.status)==='source_unavailable'&&t.type==='inactivity_detected'?'Inactivitatea AutoCheck nu poate fi confirmată din raportul aplicației':(r.plan?.status||r.status)==='source_unavailable'&&t.type==='activity_report_lapsed'?'Nu există raport eligibil și autorizări verificate în fereastra de simulare':messages[r.plan?.status||r.status])||'Simulare indisponibilă'} · Fără autorizare de expediere.`,simResult);
  for(const s of r.plan?.steps||[])el('p',`${s.index+1}. ${s.kind==='delay'?`Așteptare ${s.minutes} minute`:s.kind==='condition'?`Condiție: ${s.matched?'potrivită':'nepotrivită'}`:s.plannedAt?`Email simulat la ${new Date(s.plannedAt).toLocaleString('ro-RO')}`:'Email blocat'}`,simResult);}
export function mountContactSimulation(host,call,link,isCurrent){
 const el=(tag,text,p)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;p.append(n);return n;};
 const status=el('p','',host);status.setAttribute('role','status');const flow=el('select','',host);flow.dataset.noEnhance='true';flow.setAttribute('aria-label','Flux salvat');const prev=el('button','Prima pagină',host),next=el('button','Pagina următoare',host),simulate=el('button','Simulează',host);for(const b of [prev,next,simulate])b.type='button';const result=el('div','',host);let busy=false,cursor=null,flows=[],triggers=[],triggerCursor=null;
 const live=()=>host.isConnected&&isCurrent();const controls=()=>{flow.disabled=busy;prev.disabled=busy;next.disabled=busy||!cursor;simulate.disabled=busy||!flows.some(w=>w.id===flow.value&&triggers.some(t=>t.id===w.triggerId&&!retiredCalendar(link.app,t.type)));};
 async function run(fn){if(busy||!live())return;busy=true;controls();try{await fn();}catch{if(live())status.textContent='Operațiunea nu a reușit. Actualizează datele sau revino la prima pagină.';}finally{busy=false;if(live())controls();}}
 async function load(anchor){result.replaceChildren();status.textContent='Se încarcă fluxurile salvate…';const [w,t]=await Promise.all([call('ccMarketingAutomationWorkflows',{app:link.app,cursor:anchor,limit:25}),call('ccMarketingAutomationTriggers',{app:link.app,cursor:null,limit:100})]);if(!live())return;if(!Array.isArray(w.items)||!Array.isArray(t.items))throw Error('Invalid listing');flows=w.items;triggers=t.items;cursor=w.cursor||null;triggerCursor=t.cursor||null;flow.replaceChildren();for(const x of flows){const trigger=triggers.find(t=>t.id===x.triggerId);const n=el('option',x.name+(trigger?' · '+(kinds[trigger.type]||'Declanșator neconfirmat'):' · Declanșator indisponibil'),flow);n.value=x.id;n.disabled=!trigger||retiredCalendar(link.app,trigger.type);}status.textContent=flows.length?(triggerCursor?'Lista declanșatorilor este parțială; fluxurile neverificate rămân indisponibile.':'Alege un flux salvat. Nu se trimite niciun email.'):'Nu există fluxuri salvate în această pagină.';}
 prev.onclick=()=>run(()=>load(null));next.onclick=()=>run(()=>load(cursor));flow.onchange=controls;simulate.onclick=()=>run(async()=>{const w=flows.find(x=>x.id===flow.value),t=triggers.find(x=>x.id===w?.triggerId);if(!w||!t)return;const r=await call('ccMarketingPreviewAutomationWorkflow',previewRequest(w,t,link.app,link.identityId));if(live())showPreview(r,t,result,el);});run(()=>load(null));
}
export function createAutomationWorkflows(parent,call){
 const el=(tag,text,p)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;p?.append(n);return n;};
 const button=(p,label,fn)=>{const n=el('button',label,p);n.type='button';n.onclick=fn;return n;};
 const input=(p,label,value='',type='text')=>{const l=el('label',label+' ',p),n=el('input',null,l);n.type=type;n.value=value;n.autocomplete='off';return n;};
 const select=(p,label,opts,value,fn)=>{const l=el('label',label+' ',p),n=el('select',null,l);n.dataset.noEnhance='true';for(const [v,t] of opts){const o=el('option',t,n);o.value=String(v);}if(value!=null)n.value=String(value);if(fn)n.onchange=()=>fn(n.value);return n;};
 const dialog=el('dialog',null,parent);dialog.className='mc-wizard';dialog.style.width='min(980px,94vw)';dialog.style.maxHeight='86vh';dialog.style.overflow='auto';
 dialog.setAttribute('aria-label','Automatizări CRM');
 const head=el('div',null,dialog);head.className='advanced-toolbar';el('h2','Automatizări · CRM Central',head);button(head,'Închide',()=>dialog.close());
 el('p','Configurează fluxuri, verifică simularea și urmărește execuțiile din coada existentă. Starea motorului indică dacă expedierea este configurată.',dialog);
 const status=el('p','',dialog);status.setAttribute('role','status');
 const content=el('div',null,dialog),top=el('div',null,content);top.className='advanced-toolbar';
 let app='autocheck',busy=false,generation=0,triggers=[],templates=[],segments=[],subscriptionSegments=[],workflows=[],editTrigger=null,editFlow=null,steps=[],chosenTrigger='',nextCursor=null,presets=[],templatesPartial=false;
 const appSelect=select(top,'Aplicație',Object.entries(apps),app,v=>{app=v;identity.value='';run(c=>load(c));});
 const monitor=el('section',null,content);monitor.className='ct-detail';
 el('h3','Monitorizare coadă · Toate aplicațiile',monitor);
 el('p','Contoare de contacte, nu de execuții. Citire la cerere; marcaje terminale din ultimele 30 de zile. Curățarea lor rulează când motorul este activ.',monitor);
 const monitorText=el('p','Apasă pentru actualizarea stării globale.',monitor);monitorText.setAttribute('role','status');
 button(monitor,'Actualizează starea cozii',()=>run(async c=>{
  monitorText.textContent='Se actualizează…';
  try{
   const r=await call('ccMarketingAutomationQueueStatus',{});
   if(!c())return;
   const fmt=k=>`${r.partial?.[k]?'≥ ':''}${Number(r[k]).toLocaleString('ro-RO')}`;
   if(r.scope!=='global'||r.authorization!==false||!['dueContacts','waitingContacts','contactsWithTerminalMarker'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0))throw Error('Invalid queue status');
   monitorText.textContent=`Motor automatizări: ${r.enabled?(r.mode==='delivery'?'Configurat pentru expediere':r.mode==='delivery_blocked'?'Expediere indisponibilă':'Simulare'):'Dezactivat'} · Scadente: ${fmt('dueContacts')} · În așteptare: ${fmt('waitingContacts')} · Marcaj terminal: ${fmt('contactsWithTerminalMarker')} · Actualizat: ${new Date(r.observedAt).toLocaleString('ro-RO')}.`;
  }catch(e){if(c())monitorText.textContent='Starea globală nu este disponibilă. Reîncearcă.';throw e;}
 }));
 const presetBox=el('section',null,content);presetBox.className='ct-detail';
 el('h3','Fluxuri preconfigurate',presetBox);
 el('p','Instalează un flux și declanșatorul său, dezactivat implicit. Alege un șablon din limba potrivită. Nu se trimit emailuri și nu se modifică fluxurile existente. Reminderele AutoCheck și noutățile periodice necesită evenimente furnizate de integrarea C03.',presetBox);
 const presetForm=el('div',null,presetBox);presetForm.className='advanced-toolbar';presetForm.style.flexWrap='wrap';
 const presetHost=el('span',null,presetForm),presetLanguage=select(presetForm,'Limbă',[['ro','RO'],['en','EN'],['es','ES']],'ro',()=>drawPresetTemplates());
 const presetTemplateHost=el('span',null,presetForm),presetSegmentHost=el('span',null,presetForm);
 let presetChoice,presetTemplate,presetSegment;
 const presetDetails=el('p','',presetBox);const presetInfo=el('p','',presetBox);presetInfo.setAttribute('role','status');
 function drawPresetTemplates(){
  presetTemplateHost.replaceChildren();
  presetTemplate=select(presetTemplateHost,'Șablon',[['','Alege…'],...templates.filter(x=>x.language===presetLanguage.value).map(x=>[x.id,x.name])],'');
 }
 function drawPresets(){
  presetHost.replaceChildren();presetSegmentHost.replaceChildren();
  presetChoice=select(presetHost,'Flux',[['','Alege…'],...presets.map(x=>[x.id,x.name])],'',v=>{const p=presets.find(x=>x.id===v);presetDetails.textContent=p?`${kinds[p.type]} · ${purposes[p.purpose]} · ${p.minutes?`Așteptare ${p.minutes} min.`:'Fără așteptare configurată'} · Filtru limbă obligatoriu.${p.purpose==='service_reminders'?' Remindere de serviciu, fără oferte comerciale.':p.type==='periodic_update'?' Semnal lunar, în prima zi UTC.':''}`:'';});presetDetails.textContent='';
  presetSegment=select(presetSegmentHost,'Segment opțional',[['','Fără segment'],...segments.map(x=>[x.id,x.name])],'');
  drawPresetTemplates();
 }
 button(presetForm,'Creează șablon reminder',()=>run(async c=>{
  const preset=presets.find(x=>x.id===presetChoice?.value),draft=calendarTemplate(preset?.type,presetLanguage.value);
  if(app!=='autocheck'||!draft){presetInfo.textContent='Selectează unul dintre cele patru fluxuri calendaristice AutoCheck și limba.';return;}
  if(templatesPartial){presetInfo.textContent='Lista șabloanelor este parțială; creează manual șablonul pentru a evita duplicatele.';return;}
  const existing=templates.filter(x=>x.name===draft.name&&x.language===draft.language);
  if(existing.length>1){presetInfo.textContent='Există mai multe șabloane cu acest nume; alege manual.';return;}
  if(existing.length===1){presetTemplate.value=existing[0].id;presetInfo.textContent='Șablon existent selectat; nu a fost suprascris.';return;}
  const result=await call('ccMarketingSaveTemplate',draft);if(!c())return;
  if(!/^[a-f0-9]{64}$/.test(result?.id))throw Error('Invalid template result');
  const latest=await call('ccMarketingTemplates');if(!c())return;templates=latest.items;templatesPartial=latest.partial===true;drawPresetTemplates();presetTemplate.value=result.id;presetInfo.textContent='Șablon de serviciu creat. Verifică textul înainte de folosire.';
 }));
 button(presetForm,'Instalează flux dezactivat',()=>run(async c=>{
  if(!presetChoice?.value||!presetTemplate?.value){presetInfo.textContent='Alege fluxul și șablonul.';return;}
  presetInfo.textContent='Se instalează…';
  try{
   const r=await call('ccMarketingInstallAutomationPreset',{app,presetId:presetChoice.value,language:presetLanguage.value,templateId:presetTemplate.value,segmentId:presetSegment.value||null});
   if(!c())return;
   if(r.authorization!==false||r.enabled!==false||!['installed','already_installed'].includes(r.status))throw Error('Invalid preset result');
   await load(c);
   if(c())presetInfo.textContent=(r.status==='installed'?'Flux instalat.':'Flux deja instalat.')+' Declanșatorul este dezactivat. Pentru simulare, activează declanșatorul și resalvează fluxul ca să actualizezi versiunea.';
  }catch(e){if(c())presetInfo.textContent=String(e?.code||'').endsWith('already-exists')?'Fluxul există, este modificat sau incomplet. Nu a fost suprascris.':'Instalare nereușită. Verifică șablonul, segmentul și limitele.';throw e;}
 }));
 const triggerBox=el('section',null,content);el('h3','1. Declanșatoare',triggerBox);
 el('p','AutoCheck: vehiculele sunt locale dispozitivului. Fluxul Primul vehicul poate fi configurat, dar nu poate fi declanșat sau simulat până când există o sursă verificabilă asociată contului.',triggerBox);
 if(app==='autocheck')el('p','AutoCheck: fluxurile nu pot fi declanșate sau simulate fără asocierea verificată a achiziției. Abonamentele aproape de expirare și expirate pot fi previzualizate manual cu acord de oferte verificat. Simularea automată în coada existentă necesită activarea separată a serverului (dezactivată implicit) și un segment salvat compatibil cu acord de oferte. După modificarea segmentului resalvează declanșatorul și fluxul. Activarea inițială a abonamentului nu declanșează încă un flux. Nicio expediere reală.',triggerBox);
 const triggerForm=el('div',null,triggerBox);triggerForm.className='advanced-toolbar';const triggerName=input(triggerForm,'Denumire');triggerName.maxLength=100;
 const triggerKind=select(triggerForm,'Eveniment',Object.entries(kinds).filter(([k])=>k!=='activity_report_lapsed'||app==='autocheck').filter(([k])=>!Object.hasOwn(calendarTypes,k)||app==='autocheck').filter(([k])=>!retiredCalendar(app,k)),'account_created',()=>drawTriggerSegment(''));
 if(app==='autocheck')el('p','Raport vechi de 30 zile: simulare automată doar cu autorizare separată și acord de oferte AutoCheck verificat. Un raport vechi nu dovedește inactivitatea. Alege scopul Oferte; urmărește execuțiile în istoricul contactului.',triggerBox);
 el('p','Remindere din raportul AutoCheck: alege categoria și intervalul exact, apoi scopul Remindere de serviciu și șablonul în limba utilizatorului. Intervalele selectate în AutoCheck au prioritate: fluxul CRM nu poate forța un interval refuzat. Acordul e-mail este verificat la sursa AutoCheck împreună cu restricțiile CRM. În modul de acord unic, nu este necesar un al doilea acord în CRM; doar simulare, pe ziua UTC curentă. Vechile declanșatoare generice AutoCheck sunt retrase; migrează explicit la o categorie și un interval.',triggerBox);
 const triggerSegmentHost=el('span',null,triggerForm);let triggerSegment;
 const enable=select(triggerForm,'Stare',[['false','Dezactivat'],['true','Activ']],'false');
 const triggerList=el('div',null,triggerBox);
 const flowBox=el('section',null,content);el('h3','2. Constructor flux',flowBox);
 const flowForm=el('div',null,flowBox);flowForm.className='advanced-toolbar';const flowName=input(flowForm,'Denumire');flowName.maxLength=100;
 const triggerHost=el('span',null,flowForm);
 const stepHost=el('div',null,flowBox),stepActions=el('div',null,flowBox);stepActions.className='advanced-toolbar';
 const result=el('p','',flowBox);result.setAttribute('aria-live','polite');
 const sim=el('div',null,flowBox);sim.className='advanced-toolbar';const identity=input(sim,'ID identitate CRM (64 hex)');identity.maxLength=64;
 const simResult=el('div',null,flowBox);
 const contactMonitor=el('section',null,flowBox);contactMonitor.className='ct-detail';
 el('h3','Execuții și istoric pentru contact',contactMonitor);
 el('p','Folosește identificatorul profilului CRM și aplicația selectată. Istoricul include cel mult 64 de rezultate pe contact, din ultimele 30 de zile. Rezultatele separă simulările de mesajele acceptate de furnizor. Acceptarea nu înseamnă livrare în inbox.',contactMonitor);
 el('p','Limite per contact, cumulat între aplicații: 3 acțiuni comerciale în 7 zile și 4 remindere de serviciu în 24 ore. O acțiune blocată de limită oprește fluxul.',contactMonitor);
 const historyHost=el('div',null,contactMonitor);historyHost.setAttribute('aria-live','polite');
 const labels={advanced:'Pas parcurs',waiting:'În așteptare',email_simulated:'Email simulat',email_reserved:'Expediere rezervată',email_accepted:'Email acceptat de furnizor',email_skipped:'Email netrimis',email_uncertain:'Expediere neconfirmată',delivery_already_claimed:'Expediere deja rezervată',completed_simulation:'Simulare finalizată',completed:'Flux finalizat',consent_blocked:'Consimțământ insuficient',condition_stopped:'Condiție neîndeplinită',template_changed:'Șablon modificat',template_changed_or_language:'Șablon sau limbă incompatibilă',trigger_changed_or_unmatched:'Declanșator modificat sau nepotrivit',workflow_deleted:'Flux șters',workflow_changed:'Flux modificat',purpose_mismatch:'Scop incompatibil',invalid_step:'Pas invalid',expired:'Execuție expirată',suppressed:'Contact indisponibil',retry_waiting:'Reîncercare programată',retry_exhausted:'Eșec terminal',cancelled_admin:'Anulată administrativ',frequency_blocked:'Limită de frecvență atinsă'};
 const date=v=>new Date(v).toLocaleString('ro-RO');
 async function loadHistory(c){
  historyHost.replaceChildren();
  const id=identity.value.trim(),selectedApp=app;
  if(!/^[a-f0-9]{64}$/.test(id)){el('p','Introdu un identificator valid al profilului CRM.',historyHost);return;}
  const r=await call('ccMarketingAutomationContactStatus',{app:selectedApp,identityId:id});
  if(!c()||identity.value.trim()!==id||app!==selectedApp)return;
  if(r.authorization!==false||!Array.isArray(r.runs)||!Array.isArray(r.history))throw Error('Invalid contact monitor');
  if(r.status!=='available'){el('p','Contact indisponibil pentru această aplicație.',historyHost);return;}
  const name=v=>workflows.find(x=>x.id===v.workflowId)?.name||`Flux ${v.workflowId.slice(0,12)}…`;
  el('p',`Execuții active pentru identitate: ${r.runs.length} · Rezultate disponibile pentru contact și aplicație: ${r.history.length}${r.historyMayBeTruncated?' (istoric posibil trunchiat)':''}`,historyHost);
  for(const v of r.runs){
   const line=el('div',null,historyHost);line.className='advanced-toolbar';line.style.flexWrap='wrap';
   el('strong',name(v),line);el('span',`Rev. ${v.revision} · Pas ${v.step+1} · Scadent ${date(v.dueAt)} · Reîncercări ${v.attempts}`,line);
   button(line,'Anulează execuția',()=>{if(identity.value.trim()!==id||app!==selectedApp)return;if(window.confirm('Anulezi această execuție simulată?'))run(async current=>{
    await call('ccMarketingCancelAutomationRun',{app:selectedApp,identityId:id,runId:v.id,token:v.token});
    if(current())await loadHistory(current);
   });});
  }
  el('h4','Rezultate recente pe flux',historyHost);
  const counts=new Map();
  for(const v of r.history){const g=counts.get(v.workflowId)||{v,total:0,sim:0,accepted:0};g.total++;if(v.status==='email_accepted')g.accepted++;if(['email_simulated','completed_simulation'].includes(v.status))g.sim++;counts.set(v.workflowId,g);}
  for(const g of counts.values())el('p',`${name(g.v)} · ${g.total} rezultate · ${g.sim} acțiuni email simulate · ${g.accepted} emailuri acceptate`,historyHost);
  el('h4','Istoric disponibil',historyHost);
  for(const v of r.history)el('p',`${date(v.at)} · ${name(v)} · Rev. ${v.revision} · Pas ${v.step+1} · ${labels[v.status]||'Rezultat necunoscut'}`,historyHost);
 }
 button(contactMonitor,'Actualizează istoricul contactului',()=>run(loadHistory));
 identity.addEventListener('input',()=>historyHost.replaceChildren());

 el('h3','3. Fluxuri salvate',flowBox);const saved=el('div',null,flowBox),pager=el('div',null,flowBox);pager.className='advanced-toolbar';
 function resetTrigger(){editTrigger=null;triggerName.value='';triggerKind.value='account_created';enable.value='false';drawTriggerSegment('');}
 function drawTriggerSegment(value){triggerSegmentHost.replaceChildren();const manual=subscriptionSegments.filter(x=>subscriptionWorkflowSegment(x,app,triggerKind.value));let opts=[['','Fără segment'],...segments.map(x=>[x.id,x.name]),...manual.map(x=>[x.id,`${x.name} · simulare oferte (rev. ${x.revision})`])];if(value&&!opts.some(x=>x[0]===value))opts.push([value,'Segment indisponibil / în altă pagină']);triggerSegment=select(triggerSegmentHost,'Segment',opts,value);}
 function resetFlow(){editFlow=null;flowName.value='';chosenTrigger=triggers[0]?.id||'';steps=[{kind:'email',templateId:templates[0]?.id||'',purpose:'marketing_news'}];drawSteps();drawTriggerChoice();simResult.replaceChildren();result.textContent='';}
 function drawTriggerChoice(){triggerHost.replaceChildren();const opts=[['','Alege…'],...triggers.map(t=>[t.id,`${t.name} · ${kinds[t.type]}${t.enabled?'':' · dezactivat'}`])];if(chosenTrigger&&!opts.some(x=>x[0]===chosenTrigger))opts.push([chosenTrigger,'Declanșator indisponibil']);select(triggerHost,'Declanșator',opts,chosenTrigger,v=>{chosenTrigger=v;});}
 function drawSteps(){
  stepHost.replaceChildren();let count=n=>1+(n.rules?n.rules.reduce((s,x)=>s+count(x),0):0);
  function group(p,n,depth,root){
   const box=el('fieldset',null,p);box.style.minWidth='0';box.style.padding='10px';el('legend',depth?'Grup':'Condiție – dacă nu se potrivește, fluxul se oprește',box);
   select(box,'Reguli',[['and','TOATE (AND)'],['or','ORICARE (OR)']],n.join,v=>{n.join=v;});
   for(const [i,r] of n.rules.entries()){
    const line=el('div',null,box);line.className='advanced-toolbar';line.style.flexWrap='wrap';
    if(r.rules)group(line,r,depth+1,root);
    else{
     select(line,'Câmp',[...Object.entries(fields).map(([k,v])=>[k,v[0]]),...(app==='autocheck'?Object.entries({...authFields,...authAgeFields}):[])],r.field,v=>{r.field=v;r.op=isAuthAgeField(v)?'lt':isAuthDateField(v)?'gte':'eq';r.value=isAuthAgeField(v)?7:isAuthDateField(v)?defaultUTC():v==='country'?'RO':fields[v][1][0][0];drawSteps();});
     select(line,'Operator',isAuthAgeField(r.field)?authAgeOps:isAuthDateField(r.field)?authOps:[['eq','Este'],['neq','Nu este (cunoscut)']],r.op,v=>{r.op=v;});
     if(isAuthAgeField(r.field)){select(line,'Interval',authAgeValues,r.value,v=>{r.value=Number(v);});el('small','Zile UTC de la autentificare/creare, nu utilizare efectivă.',line);}
     else if(isAuthDateField(r.field)){const x=input(line,'Limită fixă UTC',formatUTC(r.value),'datetime-local');x.step='0.001';x.oninput=()=>{r.value=parseUTC(x.value);};el('small','Autentificare, nu utilizare efectivă.',line);}
     else if(r.field==='country'){const x=input(line,'Cod țară',r.value);x.maxLength=2;x.oninput=()=>{r.value=x.value.toUpperCase();};}
     else select(line,'Valoare',fields[r.field][1],r.value,v=>{r.value=fields[r.field][1].find(([k])=>String(k)===v)[0];});
    }
    button(line,'Elimină regula',()=>{n.rules.splice(i,1);drawSteps();}).disabled=n.rules.length===1;
   }
   button(box,'+ Regulă',()=>{n.rules.push(leaf());drawSteps();}).disabled=n.rules.length>=10||count(root)>=40;
   if(depth<2)button(box,'+ Grup',()=>{n.rules.push({join:'and',rules:[leaf()]});drawSteps();}).disabled=n.rules.length>=10||count(root)>38;
  }
  for(const [i,s] of steps.entries()){
   const box=el('fieldset',null,stepHost);box.style.margin='10px 0';box.style.padding='12px';el('legend',`${i+1}. ${{delay:'Așteptare',condition:'Condiție',email:'Email simulat'}[s.kind]}`,box);
   const actions=el('div',null,box);actions.className='advanced-toolbar';
   button(actions,'↑',()=>{[steps[i-1],steps[i]]=[steps[i],steps[i-1]];drawSteps();}).disabled=i===0;
   button(actions,'↓',()=>{[steps[i+1],steps[i]]=[steps[i],steps[i+1]];drawSteps();}).disabled=i===steps.length-1;
   button(actions,'Elimină',()=>{steps.splice(i,1);drawSteps();});
   if(s.kind==='delay'){const n=input(box,'Minute (1–43.200)',s.minutes,'number');n.min=1;n.max=43200;n.oninput=()=>{s.minutes=Number(n.value);};}
   else if(s.kind==='condition')group(box,s.rule,0,s.rule);
   else{let opts=[['','Alege șablon…'],...templates.map(t=>[t.id,`${t.name} · ${t.language}`])];if(s.templateId&&!opts.some(x=>x[0]===s.templateId))opts.push([s.templateId,'Șablon indisponibil']);select(box,'Șablon',opts,s.templateId,v=>{s.templateId=v;});select(box,'Scop',Object.entries(purposes),s.purpose,v=>{s.purpose=v;});}
  }
 }
 async function run(fn){
  if(busy||!dialog.open)return;busy=true;const g=generation;content.inert=true;status.textContent='Se procesează…';
  const current=()=>dialog.open&&g===generation;
  try{await fn(current);if(current())status.textContent='';}catch(e){if(current())status.textContent=String(e?.code||'').endsWith('aborted')?'Versiune schimbată. Reîncarcă.':'Operațiune nereușită. Verifică datele și conexiunea.';}
  finally{busy=false;content.inert=false;}
 }
 function refreshTriggerKinds(){triggerKind.replaceChildren();for(const [k,v] of Object.entries(kinds).filter(([k])=>k!=='activity_report_lapsed'||app==='autocheck').filter(([k])=>!Object.hasOwn(calendarTypes,k)||app==='autocheck').filter(([k])=>!retiredCalendar(app,k))){const o=el('option',v,triggerKind);o.value=k;}triggerKind.value='account_created';}
 function renderTriggers(){triggerList.replaceChildren();for(const t of triggers){const row=el('div',null,triggerList);row.className='ct-detail';el('strong',t.name,row);el('span',`${kinds[t.type]} · rev. ${t.revision} · ${retiredCalendar(t.app,t.type)?'Retras · necesită migrare':t.enabled?'Activ':'Dezactivat'}`,row);
  button(row,retiredCalendar(t.app,t.type)?'Migrează':'Editează',()=>{editTrigger=t;triggerName.value=t.name;triggerKind.value=retiredCalendar(t.app,t.type)?'':t.type;enable.value=retiredCalendar(t.app,t.type)?'false':String(t.enabled);drawTriggerSegment(t.segmentId||'');});
  button(row,'Șterge',()=>{if(window.confirm('Ștergi declanșatorul? Fluxurile asociate devin indisponibile pentru simulare.'))run(async c=>{await call('ccMarketingDeleteAutomationTrigger',{id:t.id,revision:t.revision});if(c())await load(c);});});
 }}
 button(triggerForm,'Salvează declanșatorul',()=>run(async c=>{await call('ccMarketingSaveAutomationTrigger',{name:triggerName.value.trim(),app,type:triggerKind.value,enabled:enable.value==='true',segmentId:triggerSegment.value||null,...(editTrigger?{id:editTrigger.id,revision:editTrigger.revision}:{})});if(c())await load(c);}));
 button(triggerForm,'Declanșator nou',resetTrigger);
 for(const [k,l] of [['delay','+ Așteptare'],['condition','+ Condiție'],['email','+ Email']])button(stepActions,l,()=>{if(steps.length>=12)return;steps.push(k==='delay'?{kind:k,minutes:60}:k==='condition'?{kind:k,rule:{join:'and',rules:[leaf()]}}:{kind:k,templateId:templates[0]?.id||'',purpose:'marketing_news'});drawSteps();});
 button(stepActions,'Salvează flux',()=>run(async c=>{const r=await call('ccMarketingSaveAutomationWorkflow',{name:flowName.value.trim(),app,triggerId:chosenTrigger,steps:structuredClone(steps),...(editFlow?{id:editFlow.id,revision:editFlow.revision}:{})});if(c()){editFlow=r;result.textContent=`Salvat · rev. ${r.revision}. Exclusiv simulare.`;await listing(c,null);}}));
 button(stepActions,'Flux nou',resetFlow);
 button(sim,'Simulează fluxul salvat',()=>run(async c=>{
  if(!editFlow||!/^[a-f0-9]{64}$/.test(identity.value.trim()))throw Error('Select workflow and identity');
  const t=triggers.find(x=>x.id===editFlow.triggerId);if(!t)throw Error('Missing trigger');if(retiredCalendar(t.app,t.type)){simResult.textContent='Condiția de pornire nu mai este disponibilă. Alege o categorie și un interval AutoCheck, apoi salvează din nou automatizarea.';return;}
  const r=await call('ccMarketingPreviewAutomationWorkflow',previewRequest(editFlow,t,app,identity.value.trim()));if(c())showPreview(r,t,simResult,el);
 }));
 async function listing(c,cursor){
  const r=await call('ccMarketingAutomationWorkflows',{app,cursor,limit:25});if(!c())return;workflows=r.items;nextCursor=r.cursor;next.disabled=!nextCursor;saved.replaceChildren();
  if(!workflows.length)el('p','Niciun flux în această pagină.',saved);
  for(const v of workflows){const row=el('div',null,saved);row.className='ct-detail';el('strong',v.name,row);el('span',`${v.steps.length} pași · rev. ${v.revision} · simulare`,row);
   button(row,'Editează / Simulează',()=>{editFlow=v;flowName.value=v.name;chosenTrigger=v.triggerId;steps=structuredClone(v.steps);drawTriggerChoice();drawSteps();simResult.replaceChildren();result.textContent='Simularea folosește versiunea salvată, nu modificările nesalvate.';});
   button(row,'Șterge',()=>{if(window.confirm('Ștergi fluxul?'))run(async x=>{await call('ccMarketingDeleteAutomationWorkflow',{id:v.id,revision:v.revision});if(x()){resetFlow();await listing(x,null);}});});
  }
 }
 button(pager,'Prima pagină / Reîncarcă',()=>run(c=>listing(c,null)));
 const next=button(pager,'Pagina următoare',()=>run(c=>listing(c,nextCursor)));
 async function load(c){
  historyHost.replaceChildren();refreshTriggerKinds();triggers=[];templates=[];segments=[];subscriptionSegments=[];workflows=[];presets=[];presetInfo.textContent='';drawPresets();nextCursor=null;next.disabled=true;triggerList.replaceChildren();saved.replaceChildren();resetTrigger();resetFlow();
  const [t,m,s,p]=await Promise.all([call('ccMarketingAutomationTriggers',{app,cursor:null,limit:100}),call('ccMarketingTemplates'),call('ccMarketingDynamicSegments',{scope:'all',cursor:null,limit:100}),call('ccMarketingAutomationPresets',{app})]);if(!c())return;
  triggers=t.items;templates=m.items;templatesPartial=m.partial===true;segments=s.items.filter(x=>x.diagnosticOnly!==true&&(x.scope==='all'||x.scope===app));subscriptionSegments=s.items.filter(x=>x.diagnosticOnly===true&&x.scope===app);presets=p.items;drawPresets();resetTrigger();renderTriggers();resetFlow();
  if(m.partial||s.cursor)result.textContent='Listele șabloanelor/segmentelor sunt parțiale; primele rezultate disponibile.';
  await listing(c,null);
 }
 dialog.addEventListener('close',()=>{historyHost.replaceChildren();generation++;identity.value='';presetInfo.textContent='';simResult.replaceChildren();monitorText.textContent='Apasă pentru actualizarea stării globale.';});
 return {open(selectedIdentity=null){if(busy||dialog.open)return;generation++;const selected=selectedIdentity?.app||window.tmMarketingApp;app=Object.hasOwn(apps,selected)?selected:'autocheck';identity.value=selectedIdentity?.identityId||'';appSelect.value=app;dialog.showModal();run(c=>load(c));}};
}
