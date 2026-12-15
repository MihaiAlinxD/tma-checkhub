import {purposeChoices,purposeLanguages,purposeRule,purposeTree,validPurposePage} from './marketing-purpose-segment.mjs?v=c03178purpose1';
import {authFields,isAuthDateField,authOps,authAgeFields,isAuthAgeField,authAgeOps,authAgeValues,defaultUTC,formatUTC,parseUTC} from './marketing-auth-date-rules.js?v=c03p06a';
import {subscriptionDiagnosticChoices,validSubscriptionDiagnostic,attributedSubscriptionChoices,attributedOfferChoices,serviceSubscriptionChoices,validAttributedSubscriptionDiagnostic,validSavedServiceDiagnostic} from './marketing-subscription-diagnostic.js?v=c03p05p7-closure19';
import {activityRule,activityTree,activityChoices,validActivityPage} from './marketing-activity-segment.js?v=c03p06b';
// C02.03a · Dynamic segment rules and resumable aggregate refresh.
const labels={app:'Aplicație asociată',type:'Tip contact',language:'Limbă',country:'Țară',permission:'Acord general înregistrat',preliminaryEligible:'Eligibilitate la prima verificare'};
const choices={app:[['autocheck','AutoCheck'],['homecheck','HomeCheck'],['tmacheckhub','TMA CheckHub']],type:[['person','Persoană fizică'],['company','Firmă']],language:[['ro','Română'],['en','Engleză'],['es','Spaniolă'],['unknown','Necunoscută']],permission:[['granted','Acordat'],['withdrawn','Retras'],['unknown','Necunoscut']],preliminaryEligible:[[true,'Da'],[false,'Nu']]};
const scopes={all:'Toate aplicațiile',autocheck:'AutoCheck',homecheck:'HomeCheck',tmacheckhub:'TMA CheckHub'};
const leaf=()=>({field:'language',op:'eq',value:'ro'});
const fresh=()=>({join:'and',rules:[leaf()]});
const offerChoices=[['premium_candidate','2–5 vehicule · acord oferte'],['fleet_candidate','6–10 vehicule · acord oferte']];
const liveBucket=t=>t?.join==='and'&&t.rules?.length===1&&t.rules[0]?.field==='vehicleOfferBucket'&&t.rules[0].op==='eq'&&offerChoices.some(([v])=>v===t.rules[0].value)?t.rules[0].value:null;
const liveTree=v=>({join:'and',rules:[{field:'vehicleOfferBucket',op:'eq',value:v}]});
const serviceBucket=t=>t?.join==='and'&&t.rules?.length===1&&t.rules[0]?.field==='serviceSubscriptionBucket'&&t.rules[0].op==='eq'&&serviceSubscriptionChoices.some(([v])=>v===t.rules[0].value)?t.rules[0].value:null;
const serviceTree=v=>({join:'and',rules:[{field:'serviceSubscriptionBucket',op:'eq',value:v}]});
export function createDynamicSegments(parent,call){
 const el=(tag,text,p)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;p?.append(n);return n;};
 const btn=(p,label,fn)=>{const b=el('button',label,p);b.type='button';b.onclick=fn;return b;};
 const select=(p,label,options,value,fn)=>{const l=el('label',label+' ',p),s=el('select',null,l);s.dataset.noEnhance='true';for(const [v,t] of options){const o=el('option',t,s);o.value=String(v);}s.value=String(value);s.onchange=()=>fn(s.value);return s;};
 const dialog=el('dialog',null,parent);dialog.className='mc-wizard';dialog.style.width='min(920px,94vw)';dialog.style.maxHeight='86vh';dialog.style.overflow='auto';dialog.setAttribute('aria-label','Segmente dinamice CRM');
 const head=el('div',null,dialog);head.className='advanced-toolbar';el('h2','Segmente dinamice · CRM Central',head);btn(head,'Închide',()=>dialog.close());
 el('p','Definiții de audiență, previzualizate la cerere și recalculate în loturi. Potrivirea nu înseamnă acord pentru expediere. Contactele restricționate, șterse sau excluse nu intră în rezultat.',dialog);
 const status=el('p','',dialog);status.setAttribute('role','status');
 const form=el('div',null,dialog);form.className='advanced-toolbar';
 const nl=el('label','Denumire ',form),name=el('input',null,nl);name.maxLength=100;name.autocomplete='off';
 const scopeLabel=el('strong','',form);
 const rulesHost=el('section',null,dialog),actions=el('div',null,dialog);actions.className='advanced-toolbar';
 const result=el('p','',dialog);result.setAttribute('aria-live','polite');
 // Separate from the rule editor: diagnostic aggregates only, never persisted audiences.
 const vehiclePanel=el('details',null,dialog);vehiclePanel.className='ct-detail';vehiclePanel.hidden=true;
 el('summary','Diagnostic inventar raportat · AutoCheck',vehiclePanel);
 el('p','Estimare din copia CRM, posibil întârziată. Numărul aparține unei instalări asociate, nu inventarului complet al contului. Nu este eligibilitate comercială, nu verifică abonamentul și nu poate fi salvat ca segment comercial. Opțiunile de verificare a acordului pentru oferte recitesc sursa pentru maximum 10 contacte per lot.',vehiclePanel);
 const vehicleActions=el('div',null,vehiclePanel);vehicleActions.className='advanced-toolbar';
 const vehicleResult=el('p','',vehiclePanel);vehicleResult.setAttribute('aria-live','polite');
 let vehicleBucket='zero',vehicleCursor=null;
 function resetVehicle(){vehicleCursor=null;vehicleResult.textContent='';nextVehicle.disabled=true;}
 select(vehicleActions,'Grup diagnostic',[['zero','0 vehicule raportate'],['one','1 vehicul raportat'],['multiple','2+ vehicule raportate'],['premium_candidate','2–5 vehicule (interval Premium)'],['fleet_candidate','6–10 vehicule (interval Fleet)'],['unknown','Număr necunoscut / expirat'],['offer_premium','Premium · verificare acord oferte la sursă'],['offer_fleet','Fleet · verificare acord oferte la sursă'],['offer_transition','0 → 1 observat în sesiune · acord oferte']],vehicleBucket,v=>{vehicleBucket=v;resetVehicle();});
 async function vehiclePreview(current,cursor){
  if(listScope!=='autocheck')return;
  const bucket=vehicleBucket;vehicleResult.textContent='';vehicleCursor=null;nextVehicle.disabled=true;
  if(bucket==='offer_premium'||bucket==='offer_fleet'||bucket==='offer_transition'){
   const offerBucket=bucket==='offer_premium'?'premium_candidate':bucket==='offer_fleet'?'fleet_candidate':'observed_zero_to_one';
   const r=await call('ccMarketingPreviewDynamicSegment',{scope:'autocheck',vehicleOfferDiagnostic:offerBucket,cursor,limit:10});if(!current()||vehicleBucket!==bucket)return;
   if(r?.diagnostic!==true||r.authorization!==false||r.commercialUse!==false||r.source!=='live_inventory_and_offer_consent'||r.vehicleOfferDiagnostic!==offerBucket||r.consistency!=='point_in_time_per_contact'||![r.matched,r.examined,r.scanned].every(Number.isSafeInteger)||r.matched<0||r.matched>r.examined||r.examined!==r.scanned||r.scanned>10)throw Error('Invalid offer diagnostic result');
   vehicleResult.textContent=`Lot curent: ${r.matched} potriviri cu acord de oferte concordant din ${r.scanned} candidați verificați. ${r.partial?'Mai există loturi.':'Ultimul lot.'} Verificare punctuală; nu confirmă abonamentul și nu autorizează campanii.${bucket==='offer_transition'?' Tranziție observată doar în sesiunea autorizată activă, nu primul vehicul din istoricul contului.':''}`;
   vehicleCursor=r.cursor;nextVehicle.disabled=!vehicleCursor;return;
  }
  const r=await call('ccMarketingPreviewDynamicSegment',{scope:'autocheck',vehicleDiagnostic:bucket,cursor,limit:50});if(!current()||vehicleBucket!==bucket)return;
  if(r?.diagnostic!==true||r.authorization!==false||r.commercialUse!==false||r.source!=='cached_authorized_installation'||r.vehicleDiagnostic!==bucket||r.consistency!=='eventual'||![r.matched,r.examined,r.scanned].every(Number.isSafeInteger)||r.matched<0||r.matched>r.examined||r.examined>r.scanned||r.scanned>50)throw Error('Invalid diagnostic result');
  vehicleResult.textContent=`Lot curent: ${r.matched} potriviri din ${r.examined} contacte admise (${r.scanned} candidați citiți). ${r.partial?'Mai există loturi.':'Ultimul lot.'} Date asincrone; nu se pot utiliza pentru campanii.`;
  vehicleCursor=r.cursor;nextVehicle.disabled=!vehicleCursor;
 }
 btn(vehicleActions,'Verifică lotul',()=>run(c=>vehiclePreview(c,null)));
 const nextVehicle=btn(vehicleActions,'Verifică următorul grup',()=>run(c=>vehiclePreview(c,vehicleCursor)));nextVehicle.disabled=true;
 // P05F: independent manual diagnostic, never part of a persistent rule.
 const subPanel=el('details',null,dialog);subPanel.className='ct-detail';subPanel.hidden=true;
 el('summary','Diagnostic abonamente · AutoCheck',subPanel);
 el('p','Verificare punctuală: dovezi temporare cu acord de oferte sau observații autorizate asociate, istorice și Free la nivel de dispozitiv. Acordul pentru asociere nu este acord pentru oferte. Pentru grupele cu acord de oferte concordant se verifică din nou sursa și CRM. Maximum 5 contacte per lot. Nu confirmă proprietatea sau planul Free, nu este audiență comercială și nu poate fi salvat ca segment ori automatizare comercială. Grupele de cont asociat pot fi salvate separat numai ca definiții diagnostice.',subPanel);
 const subActions=el('div',null,subPanel);subActions.className='advanced-toolbar';
 const subResult=el('p','',subPanel);subResult.setAttribute('aria-live','polite');
 let subBucket='premium_monthly',subCursor=null;
 function resetSub(){subCursor=null;subResult.textContent='';nextSub.disabled=true;}
 select(subActions,'Grup diagnostic',[...subscriptionDiagnosticChoices,...attributedSubscriptionChoices,...attributedOfferChoices,...serviceSubscriptionChoices],subBucket,v=>{subBucket=v;resetSub();});
 async function subPreview(current,cursor){
  if(listScope!=='autocheck')return;const bucket=subBucket;resetSub();
  const service=serviceSubscriptionChoices.some(([v])=>v===bucket);
  const offer=attributedOfferChoices.some(([v])=>v===bucket)||service&&bucket.startsWith('offer_');
  const attributed=service||offer||attributedSubscriptionChoices.some(([v])=>v===bucket);
  const r=await call('ccMarketingPreviewDynamicSegment',attributed?{scope:'autocheck',attributedSubscriptionDiagnostic:bucket,cursor,limit:5}:{scope:'autocheck',subscriptionDiagnostic:bucket,cursor,limit:5});
  if(!current()||subBucket!==bucket)return;
  if(!(attributed?validAttributedSubscriptionDiagnostic(r,bucket):validSubscriptionDiagnostic(r,bucket)))throw Error('Invalid subscription diagnostic result');
  subResult.textContent=`Lot curent: ${r.matched} ${offer?'observații asociate cu acord de oferte concordant la sursă și CRM':attributed?'observații autorizate, fără dovadă de acord pentru oferte':'potriviri diagnostice cu acord de oferte concordant'} din ${r.scanned} candidați verificați. ${r.partial?'Mai există loturi.':'Ultimul lot.'} Fără potrivire nu înseamnă Free. Nu autorizează campanii.`;
  subCursor=r.cursor;nextSub.disabled=!subCursor;
 }
 btn(subActions,'Verifică lotul de abonamente',()=>run(c=>subPreview(c,null)));
 const nextSub=btn(subActions,'Lot abonamente următor',()=>run(c=>subPreview(c,subCursor)));nextSub.disabled=true;
 el('h3','Definiții salvate',dialog);const rows=el('div',null,dialog),pager=el('div',null,dialog);pager.className='advanced-toolbar';
 let scope='all',listScope='all',tree=fresh(),editing=null,busy=false,generation=0,previewCursor=null,listCursor=null;
 const valid=()=>dialog.open;
 function invalidate(){previewCursor=null;result.textContent='';nextPreview.disabled=true;}
 function count(node){return 1+(node.rules?node.rules.reduce((n,r)=>n+count(r),0):0);}
 function reset(){scope=listScope;scopeLabel.textContent=scopes[scope];editing=null;name.value='';tree=fresh();invalidate();draw();}
 function draw(){
  rulesHost.replaceChildren();
  const scopedPurpose=purposeRule(tree);
  if(scope==='autocheck'&&scopedPurpose){
   el('strong','Consimțământ AutoCheck pe scop · diagnostic salvat',rulesHost);
   select(rulesHost,'Scop',purposeChoices,scopedPurpose.purpose,v=>{tree=purposeTree(v,scopedPurpose.language);invalidate();draw();});
   select(rulesHost,'Limbă',purposeLanguages,scopedPurpose.language,v=>{tree=purposeTree(scopedPurpose.purpose,v);invalidate();draw();});
   el('p','Verificare manuală a dovezilor din AutoCheck și CRM, maximum 5 candidați per lot. Contactele restricționate și identitățile ambigue sunt excluse. Nu autorizează campanii sau automatizări.',rulesHost);return;
  }
  if(scope==='autocheck'&&!editing)btn(rulesHost,'Regulă de verificare a acordurilor',()=>{tree=purposeTree('marketing_news','all');invalidate();draw();});
  if(scope==='autocheck'&&serviceBucket(tree)){
   el('strong','Abonamente asociate · diagnostic salvat',rulesHost);
   select(rulesHost,'Grup',serviceSubscriptionChoices,serviceBucket(tree),v=>{tree=serviceTree(v);invalidate();});
   el('p','Se salvează regula, nu lista de utilizatori. Verificare punctuală la sursă, maximum 5 candidați per lot. Lipsa potrivirii nu înseamnă Free. Nu autorizează campanii sau automatizări.',rulesHost);return;
  }
  if(scope==='autocheck'&&activityRule(tree)){
   const rule=activityRule(tree);el('strong','Activitate raportată · diagnostic salvat',rulesHost);
   select(rulesHost,'Operator',[['lt','Ultimul raport în mai puțin de'],['gte','Ultimul raport acum cel puțin']],rule.op,v=>{tree=activityTree(v,rule.value);invalidate();draw();});
   select(rulesHost,'Interval',activityChoices,rule.value,v=>{tree=activityTree(rule.op,Number(v));invalidate();});
   el('p','Verificare la sursă, maximum 5 contacte per lot. Lipsa unui raport valid nu înseamnă inactivitate. Recalculare agregată, nu audiență comercială sau automatizare.',rulesHost);return;
  }
  if(scope==='autocheck'&&liveBucket(tree)){
   el('strong','Regulă de verificare a datelor din aplicație',rulesHost);
   select(rulesHost,'Interval',offerChoices,liveBucket(tree),v=>{tree=liveTree(v);invalidate();});
   el('p','Se salvează numai regula, fără destinatari sau consimțământ. Previzualizare manuală, maximum 10 contacte per lot. Nu poate fi folosită în automatizări.',rulesHost);return;
  }
  if(scope==='autocheck'&&!editing)btn(rulesHost,'Definiție diagnostică de abonamente',()=>{tree=serviceTree('service_premium');invalidate();draw();});
  if(scope==='autocheck'&&!editing)btn(rulesHost,'Regulă de verificare a activității',()=>{tree=activityTree('lt',7);invalidate();draw();});
  if(scope==='autocheck'&&!editing)btn(rulesHost,'Regulă de verificare a acordului pentru oferte',()=>{tree=liveTree('premium_candidate');invalidate();draw();});
  function group(p,node,depth){
   const box=el('fieldset',null,p);box.style.minWidth='0';box.style.padding='12px';box.style.margin='8px 0';el('legend',depth?'Grup de condiții':'Reguli segment',box);
   select(box,'Potrivire',[['and','TOATE (AND)'],['or','ORICARE (OR)']],node.join,v=>{node.join=v;invalidate();});
   for(const [i,r] of node.rules.entries()){
    const line=el('div',null,box);line.className='advanced-toolbar';line.style.flexWrap='wrap';
    if(r.rules)group(line,r,depth+1);
    else{
     select(line,'Câmp',Object.entries(scope==='autocheck'?{...labels,...authFields,...authAgeFields}:labels),r.field,v=>{r.field=v;r.op=isAuthAgeField(v)?'lt':isAuthDateField(v)?'gte':'eq';r.value=isAuthAgeField(v)?7:isAuthDateField(v)?defaultUTC():v==='country'?'RO':choices[v][0][0];invalidate();draw();});
     select(line,'Operator',isAuthAgeField(r.field)?authAgeOps:isAuthDateField(r.field)?authOps:[['eq','Este'],['neq','Nu este (valoare cunoscută)']],r.op,v=>{r.op=v;invalidate();});
     if(isAuthAgeField(r.field)){select(line,'Interval',authAgeValues,r.value,v=>{r.value=Number(v);invalidate();});el('small','Zile UTC de la autentificare/creare, nu utilizare efectivă.',line);}
     else if(isAuthDateField(r.field)){const l=el('label','Limită fixă UTC ',line),x=el('input',null,l);x.type='datetime-local';x.step='0.001';x.value=formatUTC(r.value);x.oninput=()=>{r.value=parseUTC(x.value);invalidate();};el('small','Doar autentificări verificate, nu utilizarea aplicației.',line);}
     else if(r.field==='country'){const x=el('input',null,line);x.maxLength=2;x.value=r.value;x.setAttribute('aria-label','Cod țară');x.oninput=()=>{r.value=x.value.toUpperCase();invalidate();};}
     else select(line,'Valoare',choices[r.field],r.value,v=>{r.value=choices[r.field].find(([k])=>String(k)===v)[0];invalidate();});
    }
    const remove=btn(line,'Elimină',()=>{node.rules.splice(i,1);invalidate();draw();});remove.disabled=node.rules.length===1;
   }
   const add=btn(box,'+ Condiție',()=>{node.rules.push(leaf());invalidate();draw();});add.disabled=node.rules.length>=10||count(tree)>=40;
   if(depth<2){const g=btn(box,'+ Grup',()=>{node.rules.push(fresh());invalidate();draw();});g.disabled=node.rules.length>=10||count(tree)>38;}
  }
  group(rulesHost,tree,0);
 }
 async function run(fn){
  if(busy||!valid())return;busy=true;const g=generation;status.textContent='Se procesează…';
  // Inert only while the request runs; leave close accessible.
  form.inert=rulesHost.inert=actions.inert=rows.inert=pager.inert=vehicleActions.inert=true;subActions.inert=true;
  const current=()=>valid()&&g===generation;
  try{await fn(current);if(current())status.textContent='';}
  catch(e){if(current())status.textContent=String(e?.code||'').endsWith('aborted')?'Versiune modificată. Reîncarcă definiția.':'Operațiune nereușită. Verifică regulile, accesul și conexiunea.';}
  finally{busy=false;form.inert=rulesHost.inert=actions.inert=rows.inert=pager.inert=vehicleActions.inert=false;subActions.inert=false;}
 }
 const body=()=>({scope,rule:structuredClone(tree)});
 async function preview(current,cursor){
  const scopedPurpose=purposeRule(tree);
  if(scopedPurpose){
   const r=await call('ccMarketingPreviewDynamicSegment',{...body(),cursor,limit:5});if(!current())return;
   if(!validPurposePage(r,scopedPurpose))throw Error('Invalid scoped consent diagnostic');
   result.textContent=`Lot curent: ${r.matched} potriviri cu dovezi concordante din ${r.scanned} candidați. ${r.partial?'Mai există loturi.':'Ultimul lot.'} Verificare punctuală între proiecte, nu listă de destinatari autorizați.`;
   previewCursor=r.cursor;nextPreview.disabled=!previewCursor;return;
  }
  const service=serviceBucket(tree);
  if(service){
   const pin=editing&&serviceBucket(editing.rule)===service?{id:editing.id,revision:editing.revision}:null;
   const r=await call('ccMarketingPreviewDynamicSegment',pin?{savedServiceSubscription:pin,cursor,limit:5}:{...body(),cursor,limit:5});if(!current())return;
   if(!validSavedServiceDiagnostic(r,service,pin))throw Error('Invalid saved service diagnostic result');
   result.textContent=`${pin?`Definiție salvată · rev. ${pin.revision}. `:'Regulă nesalvată · diagnostic. '}Lot curent: ${r.matched} potriviri din ${r.scanned} candidați. ${r.partial?'Mai există loturi.':'Ultimul lot.'} Fără potrivire nu înseamnă Free. Nu autorizează campanii.`;
   previewCursor=r.cursor;nextPreview.disabled=!previewCursor;return;
  }
  const bucket=liveBucket(tree),activity=activityRule(tree);
  const pin=bucket&&editing&&liveBucket(editing.rule)===bucket?{id:editing.id,revision:editing.revision}:null;
  const request=pin?{savedVehicleOfferDiagnostic:pin,cursor,limit:10}:{...body(),cursor,limit:activity?5:bucket?10:100};
  const r=await call('ccMarketingPreviewDynamicSegment',request);if(!current())return;
  if(pin&&(r?.savedVehicleOfferDiagnostic?.id!==pin.id||r.savedVehicleOfferDiagnostic.revision!==pin.revision))throw Error('Saved diagnostic revision mismatch');
  if(bucket&&(r?.diagnostic!==true||r.authorization!==false||r.commercialUse!==false||r.source!=='live_inventory_and_offer_consent'||r.vehicleOfferDiagnostic!==bucket||r.consistency!=='point_in_time_per_contact'||![r.matched,r.examined,r.scanned].every(Number.isSafeInteger)||r.matched<0||r.matched>r.examined||r.examined!==r.scanned||r.scanned>10))throw Error('Invalid saved diagnostic response');
  if(activity&&!validActivityPage(r,activity))throw Error('Invalid activity diagnostic response');
  if(activity){result.textContent=`Lot curent: ${r.matched} potriviri din ${r.examined} rapoarte valabile · ${r.scanned-r.examined} candidați fără raport verificabil. ${r.partial?'Mai există loturi.':'Ultimul lot.'} Nu confirmă inactivitatea și nu autorizează campanii.`;previewCursor=r.cursor;nextPreview.disabled=!previewCursor;return;}
  result.textContent=`${bucket?(pin?`Definiție salvată · rev. ${pin.revision}. `:'Regulă nesalvată · diagnostic. '):''}Lot curent: ${r.matched} potriviri din ${r.examined} contacte admise la evaluare (${r.scanned} candidați citiți). ${r.partial?'Mai există loturi.':'Ultimul lot.'} Nu este o listă de destinatari autorizați.`;
  previewCursor=r.cursor;nextPreview.disabled=!previewCursor;
 }
 btn(actions,'Previzualizează',()=>run(c=>preview(c,null)));
 const nextPreview=btn(actions,'Lot următor',()=>run(c=>preview(c,previewCursor)));nextPreview.disabled=true;
 btn(actions,'Salvează definiția',()=>run(async c=>{const data={...body(),name:name.value.trim(),...(editing?{id:editing.id,revision:editing.revision}:{})};if(!data.name)throw Error('Missing name');await call('ccMarketingSaveDynamicSegment',data);if(c()){reset();await listing(c,null);}}));
 btn(actions,'Definiție nouă',reset);
 async function listing(current,cursor){
  const r=await call('ccMarketingDynamicSegments',{scope:listScope,cursor,limit:25});if(!current())return;rows.replaceChildren();listCursor=r.cursor;nextList.disabled=!listCursor;
  if(!r.items.length)el('p','Nicio definiție în această pagină.',rows);
  for(const item of r.items){
   const row=el('div',null,rows);row.className='ct-detail';el('strong',item.name,row);el('span',`${scopes[item.scope]} · rev. ${item.revision}`,row);
   const refreshStatus=el('p','',row);refreshStatus.setAttribute('role','status');
   const refreshButton=btn(row,item.activityDiagnostic===true?'Calculează rezultatul verificării':'Calculează audiența',()=>run(async c=>{
    const v=await call('ccMarketingRefreshDynamicSegment',{id:item.id,revision:item.revision});if(c()){item.refresh=v;showRefresh();}
   }));
   function showRefresh(){
    const v=item.refresh;
    if(!v){refreshStatus.textContent=item.activityDiagnostic===true?'Verificarea nu a fost calculată pentru această versiune.':'Audiență necalculată pentru această versiune.';refreshButton.textContent=item.activityDiagnostic===true?'Calculează rezultatul verificării':'Calculează audiența';return;}
    const complete=v.status==='complete';
    const date=new Date(v.updatedAt).toLocaleString('ro-RO');
    refreshStatus.textContent=`${complete?'Ultima scanare completă':'Calcul parțial'}: ${v.matched} potriviri · ${v.examined} admise · ${v.scanned} candidați · ${v.pages} loturi · ${date}. Datele se pot modifica în timpul scanării; nu reprezintă destinatari autorizați.`;
    refreshButton.textContent=complete?(item.activityDiagnostic===true?'Recalculează rezultatul verificării':'Recalculează audiența'):item.activityDiagnostic===true?'Continuă calculul (5 candidați)':'Continuă calculul (100 candidați)';
   }
   if(item.activityDiagnostic===true&&activityRule(item.rule)){showRefresh();el('small','Diagnostic de activitate: agregate pe loturi, nu destinatari. Rapoartele lipsă, expirate sau retrase nu sunt inactivitate.',row);}else if(item.diagnosticOnly===true||liveBucket(item.rule)||serviceBucket(item.rule)||purposeRule(item.rule)){refreshButton.hidden=true;refreshButton.disabled=true;refreshStatus.textContent='Verificare salvată · analiză manuală, fără listă de destinatari utilizabilă la trimitere.';}else showRefresh();
   btn(row,'Editează',()=>{editing=item;scope=item.scope;scopeLabel.textContent=scopes[scope];name.value=item.name;tree=structuredClone(item.rule);invalidate();draw();});
   btn(row,'Șterge',()=>{if(!window.confirm('Ștergi această definiție de segment?'))return;run(async c=>{await call('ccMarketingDeleteDynamicSegment',{id:item.id,revision:item.revision});if(c()){reset();await listing(c,null);}});});
  }
 }
 btn(pager,'Prima pagină / Reîncarcă',()=>run(c=>listing(c,null)));
 const nextList=btn(pager,'Pagina următoare',()=>run(c=>listing(c,listCursor)));nextList.disabled=true;
 dialog.addEventListener('close',()=>{generation++;});
 function open(){if(dialog.open||busy)return;generation++;scope=window.tmMarketingApp||'all';if(!Object.hasOwn(scopes,scope))scope='all';listScope=scope;vehiclePanel.hidden=scope!=='autocheck';vehiclePanel.open=false;resetVehicle();subPanel.hidden=scope!=='autocheck';subPanel.open=false;resetSub();scopeLabel.textContent=scopes[scope];reset();rows.replaceChildren();dialog.showModal();run(c=>listing(c,null));}
 return {open};
}
