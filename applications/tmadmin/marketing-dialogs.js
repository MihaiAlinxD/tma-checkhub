// R69: asynchronous, themed confirmations; no action is approved on dismissal.
let queue=Promise.resolve();
function show(kind,message,value=''){
 const task=()=>new Promise(resolve=>{
  const previous=document.activeElement, d=document.createElement('dialog');d.className='r69-dialog';d.setAttribute('aria-labelledby','r69-dialog-title');
  const title=document.createElement('h2');title.id='r69-dialog-title';title.textContent=kind==='alert'?'Informații':kind==='prompt'?'Detalii operațiune':'Confirmă operațiunea';
  const text=document.createElement('p');text.textContent=String(message);d.append(title,text);
  const form=document.createElement('form');form.method='dialog';d.append(form);let input;
  if(kind==='prompt'){input=document.createElement('textarea');input.value=value;input.rows=3;input.setAttribute('aria-label','Detalii operațiune');form.append(input);}
  const actions=document.createElement('div');actions.className='r69-dialog-actions';form.append(actions);
  if(kind!=='alert'){const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Renunță';cancel.onclick=()=>d.close('cancel');actions.append(cancel);cancel.autofocus=true;}
  const ok=document.createElement('button');ok.type='submit';ok.textContent=kind==='alert'?'Închide':'Confirmă';ok.className='r69-primary';actions.append(ok);form.onsubmit=e=>{e.preventDefault();d.close('ok');};
  d.addEventListener('close',()=>{const accepted=d.returnValue==='ok';d.remove();if(previous?.isConnected)previous.focus();resolve(kind==='prompt'?(accepted?input.value:null):accepted);},{once:true});
  document.body.append(d);try{d.showModal();}catch{d.remove();resolve(kind==='prompt'?null:false);}
 });const result=queue.then(task,task);queue=result.catch(()=>{});return result;
}
export const uiAlert=m=>show('alert',m),uiConfirm=m=>show('confirm',m),uiPrompt=(m,v='')=>show('prompt',m,v);
