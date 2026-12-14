import { createControlCenter } from './control-center.js';
import {createMarketingPanel} from './marketing.js?v=c03178incidents1';
import {incidentTransport,sourceIncidentTab} from './admin-source-incidents-client.mjs?v=c03178incidents1';
import { enhanceDropdown } from './dropdown.js?v=92';
import {centralApp} from './central-config.js?v=1320';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFunctions,httpsCallable} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js';
import {insuranceGrants,canModerate,listPayload,moderationPayload,routesForProfile} from './admin-insurance-client.mjs?v=c03178admin1';
const auth=getAuth(centralApp),functions=getFunctions(centralApp,'europe-west1');
const call=(name,data)=>httpsCallable(functions,name)(data).then(r=>r.data);
const center=createControlCenter();
const status=document.getElementById('auth-status');
let grants=new Set();
const publishAccess=profile=>document.dispatchEvent(new CustomEvent('tmadmin-admin-access',{detail:routesForProfile(profile)}));
const ratingPanel = document.getElementById('rating-admin-panel');
const ratingButton = document.getElementById('rating-recalculate');
const ratingBroker = document.getElementById('rating-broker');
const ratingStatus = document.getElementById('rating-result');
const demoPanel = document.getElementById('admin-demo');
const brokerSelect = document.getElementById('broker');
const fallbackBrokers = [...brokerSelect.options].filter(o=>o.value!=='all').map(o=>({id:o.value,name:o.textContent}));
let catalog = fallbackBrokers;
const fold = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const searchPairs = [[brokerSelect,document.getElementById('broker-search')],[ratingBroker,document.getElementById('rating-broker-search')]];
function filterBrokerOptions(select,input){
  const selected=select.value;
  const all=select===brokerSelect && kindSelect.value==='report';
  const matches=catalog.filter(b=>fold(b.name).includes(fold(input.value)));
  const options=[];
  if(all)options.push(new Option('Toți brokerii (raportări)','all'));
  else if(select===brokerSelect){const hidden=new Option('Toți brokerii (raportări)','all');hidden.hidden=true;options.push(hidden);}
  for(const b of matches)options.push(new Option(b.name,b.id));
  if(selected && selected!=='all' && !matches.some(b=>b.id===selected)){
    const b=catalog.find(b=>b.id===selected);if(b)options.push(new Option(b.name+' (selectat)',b.id));
  }
  select.replaceChildren(...options);
  if([...select.options].some(o=>o.value===selected&&!o.hidden))select.value=selected;
  else select.value='';
  input.setCustomValidity('');
  input.setAttribute('aria-description',matches.length+' brokeri găsiți');
  pickerViews.get(select)?.();
}
for(const [select,input] of searchPairs){input.addEventListener('input',()=>filterBrokerOptions(select,input));input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const matches=catalog.filter(b=>fold(b.name).includes(fold(input.value)));if(matches.length===1){select.value=matches[0].id;select.dispatchEvent(new Event('change'));}}});}
// Bounded native-option mirror; original select remains the source of truth.
const pickerViews = new Map();
for (const [select,input] of searchPairs) {
  const wrap=document.createElement('div'); wrap.className='broker-dropdown';
  const toggle=document.createElement('button'); toggle.type='button'; toggle.className='broker-dropdown-toggle'; toggle.setAttribute('aria-expanded','false');
  const list=document.createElement('div'); list.className='broker-dropdown-list'; list.hidden=true; list.id=select.id+'-choices'; toggle.setAttribute('aria-controls',list.id);
  select.after(wrap); wrap.append(toggle,list); select.hidden=true;
  const close=()=>{list.hidden=true;toggle.setAttribute('aria-expanded','false');};
  const render=()=>{toggle.textContent=(select.selectedOptions[0]?.textContent || 'Selectează brokerul'); list.replaceChildren(); for(const option of select.options){if(option.hidden)continue;const b=document.createElement('button');b.type='button';b.textContent=option.textContent;b.setAttribute('aria-pressed',String(option.selected));b.addEventListener('click',()=>{select.value=option.value;close();select.dispatchEvent(new Event('change'));toggle.focus();});list.append(b);} if(!list.children.length){const p=document.createElement('span');p.textContent='Niciun broker găsit';list.append(p);}};
  pickerViews.set(select,render);
  toggle.addEventListener('click',()=>{if(!list.hidden){close();return;}render();list.hidden=false;toggle.setAttribute('aria-expanded','true');list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});});
  select.addEventListener('change',()=>{render();close();});
  input.addEventListener('input',()=>{render();});
  wrap.addEventListener('keydown',e=>{if(e.key==='Escape'){close();toggle.focus();}});
  document.addEventListener('click',e=>{if(!wrap.contains(e.target)&&e.target!==input)close();});
  render();
}
for(const select of document.querySelectorAll('select:not([hidden]):not(#cc-app)'))if(!select.closest('.b35-controls'))enhanceDropdown(select);
function refreshBrokerPickers(){for(const render of pickerViews.values())render();}
async function loadBrokerCatalog(){
  try{const response=await fetch('../../partners/brokers.json',{cache:'no-cache'});if(!response.ok)throw Error('catalog');const data=await response.json();const map=new Map(fallbackBrokers.map(b=>[b.id,b]));for(const b of data.brokers){if(typeof b.id==='string'&&b.id&&!b.id.includes('/')&&b.id!=='all'&&typeof b.name==='string'&&b.name.trim())map.set(b.id,{id:b.id,name:b.name.trim()});}catalog=[...map.values()].sort((a,b)=>a.name.localeCompare(b.name,'ro'));}catch(e){console.warn('Catalog brokeri indisponibil; se folosesc opțiunile locale.');}
  window.AutoCheckAdmin.setBrokerNames(catalog);for(const [select,input] of searchPairs)filterBrokerOptions(select,input);
}

function applyRoleScope(role) {
  const isModerator = role === 'broker_moderator';
  for(const [select,input] of searchPairs){input.value="";filterBrokerOptions(select,input);}
  brokerSelect.value = knownBrokers[0];
  brokerSelect.disabled = false;
  refreshBrokerPickers();
  document.getElementById('scope-description').textContent = isModerator
    ? 'Moderator activ: poate modera conținutul conform permisiunilor verificate de Cloud Functions.'
    : 'Selectează brokerul pentru recenzii și revizii. Raportările pot fi consultate pentru toți brokerii.';

}

const roleLabel = document.getElementById('admin-role');
let authRevision = 0;
let currentRole = null;
const knownBrokers = ['gcc-asigurari','broker-demo-promoted','broker-demo-standard'];
let pageRevision=0, pageCursor=null, pageTrail=[], nextCursor=null;
const kindSelect=document.getElementById('broker-kind');
const pageSize=document.getElementById('broker-size');
const reviewIdInput=document.getElementById('broker-review-id');
const previousButton=document.getElementById('broker-prev');
const nextButton=document.getElementById('broker-next');
async function loadAdminReviews(isModerator, revision) {
  if (!currentRole || !auth.currentUser) return;
  const request=++pageRevision;
  const current=()=>revision===authRevision&&request===pageRevision&&currentRole;
  syncBrokerControls();
  const broker=brokerSelect.value, kind=kindSelect.value, filter=document.getElementById('status').value;
  const count=Number(pageSize.value), items=[];
  previousButton.disabled=true;nextButton.disabled=true;
  document.getElementById('broker-page-info').textContent='Se încarcă...';
  window.AutoCheckAdmin.clear();
  status.textContent='Se încarcă pagina...';
  try {
    if(!broker||(kind!=='report'&&broker==='all')){status.textContent='';window.AutoCheckAdmin.setError('Selectează un broker pentru această categorie.');return;}
    if(kind==='reply'&&!reviewIdInput.value.trim()){status.textContent='Introdu identificatorul recenziei.';return;}
    const response=await call('ccAdminInsuranceList',listPayload({kind,brokerId:broker,reviewId:reviewIdInput.value.trim(),status:filter,pageSize:count,cursor:pageCursor}));
    if(!current())return;
    items.push(...response.items);nextCursor=response.nextCursor??null;
    window.AutoCheckAdmin.setReviews(items);status.textContent='';
    document.getElementById('broker-page-info').textContent=`Pagina ${pageTrail.length+1} · ${items.length} rezultate afișate`;
    previousButton.disabled=!pageTrail.length;nextButton.disabled=!nextCursor;
  }catch(e){if(current()){window.AutoCheckAdmin.setError('Citirea paginii a eșuat ('+(e.code||'eroare')+').');status.textContent='';previousButton.disabled=!pageTrail.length;}}
}
function resetBrokerPage(){pageCursor=null;pageTrail=[];nextCursor=null;return loadAdminReviews(currentRole==='broker_moderator',authRevision);}
function syncBrokerControls(){const report=kindSelect.value==='report';brokerSelect.querySelector('[value=all]').hidden=!report;if(!report&&brokerSelect.value==='all'){document.getElementById('broker-search').value='';filterBrokerOptions(brokerSelect,document.getElementById('broker-search'));brokerSelect.value=knownBrokers[0];}reviewIdInput.parentElement.hidden=kindSelect.value!=='reply';document.getElementById('status').disabled=report;refreshBrokerPickers();}
for(const control of [brokerSelect,kindSelect,pageSize,document.getElementById('status')])control.addEventListener('change',()=>{syncBrokerControls();resetBrokerPage();});
reviewIdInput.addEventListener('change',resetBrokerPage);
previousButton.onclick=()=>{if(pageTrail.length){pageCursor=pageTrail.pop();loadAdminReviews(false,authRevision);}};
nextButton.onclick=()=>{if(nextCursor){pageTrail.push(pageCursor);pageCursor=nextCursor;loadAdminReviews(false,authRevision);}};
window.AutoCheckAdmin.openReplies=async(item,host)=>{
 const revision=authRevision, uid=auth.currentUser?.uid;
 let cursor=null, trail=[], next=null, busy=false;
 const active=()=>revision===authRevision&&uid===auth.currentUser?.uid&&currentRole&&host.isConnected;
 async function load(){if(busy||!active())return;busy=true;host.replaceChildren();host.textContent='Se încarcă răspunsurile...';try{
 const response=await call('ccAdminInsuranceList',listPayload({kind:'reply',brokerId:item.broker,reviewId:item.reviewId,status:'all',pageSize:15,cursor}));if(!active())return;
 host.replaceChildren();next=response.nextCursor??null;
 if(!response.items.length)host.append(document.createTextNode('Nu există răspunsuri pe această pagină.'));
 for(const r of response.items){const box=document.createElement('div');box.className='broker-reply';const title=document.createElement('strong');title.textContent=r.author+' · '+({pending:'În așteptare',approved:'Aprobat',rejected:'Respins'})[r.status];const text=document.createElement('p');text.textContent=r.comment;box.append(title,text);
 if(r.status==='pending'&&canModerate(grants,'reply'))for(const [label,decision] of [['Aprobă','approve'],['Respinge','reject']]){const btn=document.createElement('button');btn.textContent=label;btn.onclick=async()=>{btn.disabled=true;try{if(await window.AutoCheckAdmin.moderate(r,decision,true))await load();}catch(e){alert('Moderarea a eșuat: '+(e.code||'eroare'));}finally{btn.disabled=false;}};box.append(btn);}host.append(box);}
 const nav=document.createElement('div');nav.className='broker-pagination';for(const [label,disabled,fn] of [['Anterior',!trail.length,()=>{cursor=trail.pop();load();}],['Următor',!next,()=>{trail.push(cursor);cursor=next;load();}]]){const btn=document.createElement('button');btn.textContent=label;btn.disabled=disabled;btn.onclick=fn;nav.append(btn);}host.append(nav);
 }catch(e){if(active())host.textContent='Citirea răspunsurilor a eșuat ('+(e.code||'eroare')+').';}finally{busy=false;}}
 await load();
};

const legacyMarketing=document.getElementById('marketing-admin');
const sourcePanel=createMarketingPanel(incidentTransport(call,()=>!!auth.currentUser&&currentRole==='super_admin'));
function syncLegacyRoute(){
 const marketing=document.body.dataset.legacyPage==='marketing';
 const tab=marketing?sourceIncidentTab(document.body.dataset.marketingRoute):null;
 if(marketing&&currentRole==='super_admin'&&tab!==null){sourcePanel.showTab(tab);demoPanel.hidden=true;return;}
 sourcePanel.suspend();legacyMarketing.hidden=true;
 if(marketing&&currentRole==='super_admin'){legacyMarketing.hidden=false;legacyMarketing.textContent='Această secțiune necesită verificarea echivalenței cu CRM Central înainte de publicare.';}
 demoPanel.hidden=marketing||!currentRole;
}
document.addEventListener('tmadmin-report-visible',syncLegacyRoute);
function lockPanel(message){
 pageRevision++;pageCursor=null;pageTrail=[];nextCursor=null;currentRole=null;grants=new Set();sourcePanel.reset();
 center.lock();document.getElementById('cc-legacy').hidden=false;
 document.getElementById('admin-sidebar').hidden=true;ratingPanel.hidden=true;roleLabel.hidden=true;roleLabel.textContent='';
 ratingStatus.textContent='';status.textContent=message;
 window.AutoCheckAdmin.setRole(null);window.AutoCheckAdmin.clear();syncLegacyRoute();
}
window.AutoCheckAdmin.canModerate=kind=>canModerate(grants,kind);
onAuthStateChanged(auth,async user=>{
 const revision=++authRevision;publishAccess(null);lockPanel(user?'Se verifică permisiunile centrale...':'Conectează-te în Cont Control Center.');
 if(!user)return;
 try{
  const profile=await call('ccAdminAccessProfile',{});if(revision!==authRevision||auth.currentUser?.uid!==user.uid)return;
  publishAccess(profile);grants=insuranceGrants(profile);if(!grants.has('view')){lockPanel('Nu ai acces la moderarea AutoCheck.');return;}
  currentRole=profile.globalRole==='super_admin'?'super_admin':'broker_moderator';
  sourcePanel.enable(profile);
  center.unlock(currentRole);ratingPanel.hidden=!canModerate(grants,'rating');roleLabel.hidden=false;roleLabel.textContent='Acces central autorizat';window.AutoCheckAdmin.setRole(currentRole);
  syncLegacyRoute();await loadBrokerCatalog();if(revision!==authRevision)return;
  applyRoleScope(currentRole);await resetBrokerPage();
 }catch(e){if(revision===authRevision)lockPanel('Acces central indisponibil sau neautorizat.');}
},()=>{++authRevision;publishAccess(null);lockPanel('Autentificare centrală indisponibilă.');});

// Central callables verify authorization again; client controls are supplementary.
window.AutoCheckAdmin.moderate = async (item, decision, keepPage=false) => {
  if (!auth.currentUser || !currentRole || !canModerate(grants,item.kind) || item.status !== 'pending') throw new Error('Acțiune nepermisă.');
  const uid=auth.currentUser.uid;
  const message = item.kind === 'report'
    ? (decision === 'remove_content'
      ? 'Aprobi raportarea? Conținutul va fi ascuns din aplicație, iar raportările vor rămâne în Firestore ca dovezi.'
      : 'Respingi raportarea? Conținutul va rămâne public, iar raportarea va fi păstrată în Firestore ca dovadă.')
    : 'Confirmi acțiunea de moderare: '+decision+'?';
  if (!window.confirm(message)) return false;
  await call('ccAdminInsuranceModerate',moderationPayload(item,decision));
  if (!keepPage && auth.currentUser?.uid === uid && currentRole) await resetBrokerPage();
  return true;
};
window.AutoCheckAdmin.refresh = resetBrokerPage;

// Recalculare manuală numai pentru Super Admin. Autorizarea reală este verificată și în Cloud Function.
ratingButton.addEventListener('click', async () => {
  if (!auth.currentUser || currentRole !== 'super_admin' || !canModerate(grants,'rating')) return;
  const brokerId = ratingBroker.value;
  if (!brokerId || !window.confirm('Recalculezi ratingul pentru ' + ratingBroker.options[ratingBroker.selectedIndex].text + '?')) return;
  const userUid = auth.currentUser.uid;
  ratingButton.disabled = true;
  ratingStatus.textContent = 'Se recalculează ratingul...';
  try {
    const result = await call('ccAdminInsuranceModerate',moderationPayload({kind:'rating',broker:brokerId}));
    if (auth.currentUser?.uid !== userUid || currentRole !== 'super_admin' || !canModerate(grants,'rating')) return;
    ratingStatus.textContent = 'Rating actualizat: ' + Number(result.ratingAverage).toLocaleString('ro-RO', {maximumFractionDigits:2}) + ' / 5 (' + result.ratingCount + ' recenzii aprobate).';
  } catch (error) {
    if (auth.currentUser?.uid !== userUid || currentRole !== 'super_admin' || !canModerate(grants,'rating')) return;
    ratingStatus.textContent = 'Recalcularea a eșuat (' + (error.code || 'eroare') + '). Verifică autentificarea și jurnalul Cloud Functions.';
  } finally {
    ratingButton.disabled = false;
  }
});
