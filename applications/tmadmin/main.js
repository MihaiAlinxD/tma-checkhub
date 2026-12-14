'use strict';
let reviews=[];
const root=document.getElementById('reviews');
const brokerNames={'gcc-asigurari':'GCC Asigurări','broker-demo-promoted':'Broker DEMO Promovat','broker-demo-standard':'Broker DEMO Standard'};
const kindNames={review:'Recenzie',revision:'Revizie',reply:'Răspuns',report:'Raportare'};
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function render(){
 const broker=document.getElementById('broker').value,filter=document.getElementById('status').value;
 document.querySelectorAll("dialog[data-admin-review]").forEach(d=>d.close());root.replaceChildren();const scoped=reviews.filter(r=>broker==='all'||r.broker===broker);
 document.getElementById('pending').textContent=scoped.filter(r=>r.status==='pending'&&r.kind!=='report').length;
 document.getElementById('approved').textContent=scoped.filter(r=>r.status==='approved').length;
 document.getElementById('reported').textContent=scoped.filter(r=>r.kind==='report'&&r.status==='pending').length;
 const data=scoped;
 if(!data.length){root.append(el('p','empty','Nu există documente pentru filtrul selectat.'));return;}
 const wrap=el('div','mk-table-scroll'),table=el('table','mk-table'),head=el('tr'),body=el('tbody');for(const title of ['Tip','Autor','Broker','Status','Evaluare','Conținut','Acțiuni'])head.append(el('th','',title));const thead=el('thead');thead.append(head);table.append(thead,body);wrap.append(table);root.append(wrap);
 for(const r of data){
  const row=el('tr');for(const v of [kindNames[r.kind],r.author,brokerNames[r.broker]||r.broker,({pending:'În așteptare',approved:'Aprobat',rejected:'Respins'})[r.status]||r.status,r.stars?String(r.stars)+' / 5':'—'])row.append(el('td','',v));
  const content=el('td');content.textContent=r.comment.length>90?r.comment.slice(0,90)+'…':r.comment;row.append(content);const actions=el('td','admin-row-actions'),detail=el('button','action-btn','Detalii');detail.type='button';actions.append(detail);const decisionBox=el('div','admin-decision-actions');detail.onclick=()=>{const d=el('dialog','advanced-drawer');d.dataset.adminReview='';d.setAttribute('aria-label','Detalii moderare');const close=el('button','dashboard-drawer-close','×');close.type='button';close.setAttribute('aria-label','Închide');close.onclick=()=>d.close();d.append(close,el('h2','Detalii moderare'),el('h3',brokerNames[r.broker]||r.broker),el('p','',r.author),el('p','admin-review-text',r.comment),decisionBox);d.onclose=()=>{d.remove();if(detail.isConnected)detail.focus();};document.body.append(d);d.showModal();};
  if(r.kind==='review'){const b=el('button','action-btn','Răspunsuri');b.onclick=()=>{const existing=row.nextElementSibling;if(existing?.classList.contains('broker-reply-row')){existing.remove();b.textContent='Răspunsuri';return;}const extra=el('tr','broker-reply-row'),cell=el('td'),host=el('div','broker-replies');cell.colSpan=7;cell.append(host);extra.append(cell);row.after(extra);b.textContent='Închide răspunsuri';window.AutoCheckAdmin.openReplies(r,host);};actions.append(b);}
  const decisions=r.kind==='report'?[['Aprobă raportarea','remove_content'],['Respinge raportarea','dismiss']]:[['Aprobă','approve'],['Respinge','reject']];
  for(const [label,decision] of decisions){
    const b=el('button','action-btn',label);b.disabled=r.status!=='pending'||!window.AutoCheckAdmin.canModerate?.(r.kind);
    b.addEventListener('click',async()=>{b.disabled=true;try{if(!await window.AutoCheckAdmin.moderate(r,decision))b.disabled=false;}catch(e){alert('Moderarea a eșuat: '+(e.code||e.message||'eroare'));render();}});
    decisionBox.append(b);
  }
  row.append(actions);body.append(row);
 }
}
window.AutoCheckAdmin={role:null,setBrokerNames(items){for(const b of items)brokerNames[b.id]=b.name;},setRole(role){this.role=role;render();},setReviews(data){reviews=data;render();},setError(message){reviews=[];render();root.prepend(el('p','empty',message));},clear(){reviews=[];render();}};
document.getElementById('broker').addEventListener('change',render);
document.getElementById('status').addEventListener('change',render);
render();
