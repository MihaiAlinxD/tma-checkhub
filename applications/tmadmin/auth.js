import { createControlCenter } from './control-center.js';
import { enhanceDropdown } from './dropdown.js?v=92';
import { createMarketingPanel } from './marketing.js?v=c03p07d-audit1';
// AutoCheck Admin Web — Etapa 2. Numai autentificare; NU acordă roluri sau acces la Firestore.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js';
import { getFirestore, doc, getDoc, collection, query, where, limit, getDocs, orderBy, documentId, startAfter } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyBFSarhddXeLgB_G5NGw0waz1goFa99N0Q',
  authDomain: 'autocheck-62675.firebaseapp.com',
  projectId: 'autocheck-62675',
  storageBucket: 'autocheck-62675.firebasestorage.app',
  messagingSenderId: '657873797400',
  appId: '1:657873797400:web:4e2517c59c815d5d7e9e6d'
};
const status = document.getElementById('auth-status');
const login = document.getElementById('login-google');
const logout = document.getElementById('logout-google');
const userBox = document.getElementById('auth-user');
const photo = document.getElementById('auth-photo');
const name = document.getElementById('auth-name');
const email = document.getElementById('auth-email');
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const functions = getFunctions(app, 'europe-west1');
const center = createControlCenter();
const marketing = createMarketingPanel((name, data) => httpsCallable(functions, name)(data).then(r => r.data));
const recalculateRating = httpsCallable(functions, 'recalculateBrokerRating');
const moderateReview = httpsCallable(functions, 'moderateBrokerReview');
const moderateReply = httpsCallable(functions, 'moderateBrokerReply');
const moderateReport = httpsCallable(functions, 'moderateBrokerReport');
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
    const ref=kind==='report'?collection(db,'brokerReports'):kind==='revision'?collection(db,'brokers',broker,'pendingRevisions'):kind==='reply'?collection(db,'brokers',broker,'reviews',reviewIdInput.value.trim(),'replies'):collection(db,'brokers',broker,'reviews');
    const constraints=[];
    if(kind==='report')constraints.push(where('status','==','pending'));
    else if(filter!=='all')constraints.push(where('status','==',filter));
    else if(kind==='review')constraints.push(where('status','in',['approved','pending']));
    constraints.push(orderBy(documentId()));if(pageCursor)constraints.push(startAfter(pageCursor));constraints.push(limit(count));
    const snap=await getDocs(query(ref,...constraints));
    for(const d of snap.docs){if(!current())return;const r=d.data();
      if(kind==='report'){
        if(!r.brokerId||!r.reviewId||(broker!=='all'&&broker!==r.brokerId))continue;
        const review=await getDoc(doc(db,'brokers',r.brokerId,'reviews',r.reviewId));if(!review.exists()||review.get('status')!=='approved')continue;
        if(r.contentType==='reply'){if(!r.replyId)continue;const reply=await getDoc(doc(db,'brokers',r.brokerId,'reviews',r.reviewId,'replies',r.replyId));if(!reply.exists()||reply.get('status')!=='approved')continue;}
        items.push({kind,id:d.id,broker:r.brokerId,reviewId:r.reviewId,replyId:r.replyId||null,author:'Raportare',status:r.status,comment:[r.reason,r.details].filter(Boolean).join(' — ')});
      }else items.push({kind,id:d.id,reviewId:kind==='reply'?reviewIdInput.value.trim():d.id,broker,author:r.authorName||(kind==='revision'?'Modificare recenzie':'Utilizator Google'),stars:r.stars||0,status:r.status,comment:r.comment||''});
    }
    if(!current())return;
    nextCursor=snap.size===count?snap.docs.at(-1):null;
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
 const clauses=[orderBy(documentId())];if(cursor)clauses.push(startAfter(cursor));clauses.push(limit(15));
 const snap=await getDocs(query(collection(db,'brokers',item.broker,'reviews',item.reviewId,'replies'),...clauses));if(!active())return;
 host.replaceChildren();next=snap.size===15?snap.docs.at(-1):null;
 if(!snap.size)host.append(document.createTextNode('Nu există răspunsuri pe această pagină.'));
 for(const d of snap.docs){const r=d.data(),box=document.createElement('div');box.className='broker-reply';const title=document.createElement('strong');title.textContent=(r.authorName||'Utilizator Google')+' · '+({pending:'În așteptare',approved:'Aprobat',rejected:'Respins'}[r.status]||r.status);const text=document.createElement('p');text.textContent=r.comment||'';box.append(title,text);
 if(r.status==='pending')for(const [label,decision] of [['Aprobă','approve'],['Respinge','reject']]){const btn=document.createElement('button');btn.textContent=label;btn.onclick=async()=>{btn.disabled=true;try{if(await window.AutoCheckAdmin.moderate({kind:'reply',id:d.id,broker:item.broker,reviewId:item.reviewId,status:r.status},decision,true))await load();}catch(e){alert('Moderarea a eșuat: '+(e.code||e.message));}finally{btn.disabled=false;}};box.append(btn);}host.append(box);}
 const nav=document.createElement('div');nav.className='broker-pagination';for(const [label,disabled,fn] of [['Anterior',!trail.length,()=>{cursor=trail.pop();load();}],['Următor',!next,()=>{trail.push(cursor);cursor=next;load();}]]){const btn=document.createElement('button');btn.textContent=label;btn.disabled=disabled;btn.onclick=fn;nav.append(btn);}host.append(nav);
 }catch(e){if(active())host.textContent='Citirea răspunsurilor a eșuat ('+(e.code||'eroare')+').';}finally{busy=false;}}
 await load();
};

function lockPanel(message) {
  pageRevision++;pageCursor=null;pageTrail=[];nextCursor=null;
  center.lock();
  marketing.reset();
  document.getElementById("admin-sidebar").hidden = true;
  demoPanel.hidden = true;
  ratingPanel.hidden = true;
  roleLabel.hidden = true;
  roleLabel.textContent = '';
  status.textContent = message;
}
const provider = new GoogleAuthProvider();
provider.setCustomParameters({prompt:'select_account'});

onAuthStateChanged(auth, async user => {
  const revision = ++authRevision;
  login.hidden = Boolean(user);
  logout.hidden = !user;
  login.disabled = false;
  logout.disabled = false;
  userBox.hidden = !user;
  lockPanel(user ? 'Se verifică rolul administrativ...' : 'Conectează-te cu un cont Google autorizat pentru a accesa panoul.');
  applyRoleScope(null);
  currentRole = null;
  ratingPanel.hidden = true;
  ratingStatus.textContent = '';
  window.AutoCheckAdmin.setRole(null);
  window.AutoCheckAdmin.clear();
  if (!user) {
    name.textContent = ''; email.textContent = '';
    photo.hidden = true; photo.removeAttribute('src');
    return;
  }
  name.textContent = user.displayName || 'Cont Google';
  email.textContent = user.email || '';
  photo.hidden = !user.photoURL;
  if (user.photoURL) photo.src = user.photoURL;
  else photo.removeAttribute('src');
  try {
    // Documentul este citit exclusiv prin regulile Firestore, pentru UID-ul conectat.
    const snap = await getDoc(doc(db, 'adminUsers', user.uid));
    if (revision !== authRevision) return;
    const data = snap.exists() ? snap.data() : null;
    const isAdmin = data?.active === true && data?.role === 'super_admin';
    const isModerator = data?.active === true && data?.role === 'broker_moderator';
    if (!isAdmin && !isModerator) {
      lockPanel('Contul Google este conectat, dar nu are un rol administrativ activ. Acces refuzat.');
      return;
    }
    currentRole = isAdmin ? 'super_admin' : 'broker_moderator';
    ratingPanel.hidden = !isAdmin;
    window.AutoCheckAdmin.setRole(currentRole);
    roleLabel.textContent = isAdmin ? 'Super Admin – Acces autorizat' : 'Moderator – Acces autorizat';
    roleLabel.hidden = false;
    demoPanel.hidden = false;
    document.getElementById("admin-sidebar").hidden = false;
    center.unlock(currentRole);
    marketing.showBroker();
    if (isAdmin) marketing.enable();
    status.textContent = 'Acces autorizat. Se încarcă recenziile...';
    await loadBrokerCatalog();
    if(revision!==authRevision)return;
    applyRoleScope(isModerator ? 'broker_moderator' : 'super_admin');
    try { await resetBrokerPage(); }
    catch (readError) {
      if (revision !== authRevision) return;
      window.AutoCheckAdmin.setError('Citirea recenziilor a eșuat ('+(readError.code||'eroare')+'). Verifică regulile Firestore și conexiunea.');
      status.textContent='Rol autorizat, dar recenziile nu au putut fi citite.';
    }
  } catch (error) {
    if (revision !== authRevision) return;
    lockPanel('Nu s-a putut verifica rolul în Firestore (' + (error.code || 'eroare') + '). Acces blocat.');
  }
}, error => {
  ++authRevision;
  lockPanel('Nu s-a putut verifica autentificarea: ' + (error.code || 'eroare necunoscută'));
  login.disabled = false;
});

login.addEventListener('click', async () => {
  login.disabled = true;
  status.textContent = 'Se deschide autentificarea Google...';
  try { await signInWithPopup(auth, provider); }
  catch(error) {
    status.textContent = error.code === 'auth/popup-closed-by-user' ? 'Autentificarea a fost anulată.' : 'Autentificarea a eșuat: ' + (error.code || 'eroare necunoscută');
  } finally { login.disabled = false; }
});
logout.addEventListener('click', async () => {
  logout.disabled = true;
  try { await signOut(auth); }
  catch(error) { status.textContent = 'Deconectarea a eșuat: ' + (error.code || 'eroare necunoscută'); logout.disabled = false; }
});

// Client actions are gated by Firestore security rules; UI checks are supplementary.
window.AutoCheckAdmin.moderate = async (item, decision, keepPage=false) => {
  if (!auth.currentUser || !currentRole || item.status !== 'pending') throw new Error('Acțiune nepermisă.');
  const uid=auth.currentUser.uid;
  const message = item.kind === 'report'
    ? (decision === 'remove_content'
      ? 'Aprobi raportarea? Conținutul va fi ascuns din aplicație, iar raportările vor rămâne în Firestore ca dovezi.'
      : 'Respingi raportarea? Conținutul va rămâne public, iar raportarea va fi păstrată în Firestore ca dovadă.')
    : 'Confirmi acțiunea de moderare: '+decision+'?';
  if (!window.confirm(message)) return false;
  if (item.kind === 'review' || item.kind === 'revision') {
    await moderateReview({brokerId:item.broker,reviewId:item.reviewId,target:item.kind === 'revision' ? 'revision' : 'review',action:decision});
  } else if (item.kind === 'reply') {
    await moderateReply({brokerId:item.broker,reviewId:item.reviewId,replyId:item.id,action:decision});
  } else if (item.kind === 'report') {
    await moderateReport({reportId:item.id,action:decision});
  } else throw new Error('Tip necunoscut');
  if (!keepPage && auth.currentUser?.uid === uid && currentRole) await resetBrokerPage();
  return true;
};
window.AutoCheckAdmin.refresh = resetBrokerPage;

// Recalculare manuală numai pentru Super Admin. Autorizarea reală este verificată și în Cloud Function.
ratingButton.addEventListener('click', async () => {
  if (!auth.currentUser || currentRole !== 'super_admin') return;
  const brokerId = ratingBroker.value;
  if (!brokerId || !window.confirm('Recalculezi ratingul pentru ' + ratingBroker.options[ratingBroker.selectedIndex].text + '?')) return;
  const userUid = auth.currentUser.uid;
  ratingButton.disabled = true;
  ratingStatus.textContent = 'Se recalculează ratingul...';
  try {
    const response = await recalculateRating({brokerId});
    if (auth.currentUser?.uid !== userUid || currentRole !== 'super_admin') return;
    const result = response.data;
    ratingStatus.textContent = 'Rating actualizat: ' + Number(result.ratingAverage).toLocaleString('ro-RO', {maximumFractionDigits:2}) + ' / 5 (' + result.ratingCount + ' recenzii aprobate).';
  } catch (error) {
    if (auth.currentUser?.uid !== userUid || currentRole !== 'super_admin') return;
    ratingStatus.textContent = 'Recalcularea a eșuat (' + (error.code || 'eroare') + '). Verifică autentificarea și jurnalul Cloud Functions.';
  } finally {
    ratingButton.disabled = false;
  }
});
