// V52 – visible, student-only workflow. No claim of server-enforced browser navigation.
import {supervisionSnapshot,restriction52,validPlan52,resolved} from './v52-policy.mjs';
const STUDENT_FINGERPRINT='3e34fa8e96920d152f53f4e1e9157be4256a4ecc8cddecdb6d818fb98513082d';
let actor='',student=false,roleGeneration=0,identityPending='',overrides=[],lastOverride=0,overrideLoading=false,opened='',lastPopup='',lastLevel=-1,auditBusy=false;
const rawGo=go,rawWrite=v28Write,rawBegin=begin,rawOfficial=startOfficial;
const resources=new Set(['home','tasks33','category33','agenda','study','revise','reviseFull','reviseExpress','reviseTools','courses','flash','more','backup','releaseHistory39','formation','digital33','aiHistory34','goals33','review33','vacances','formationEdit33','formationLegacy33','report']);
const allowed=(view,level)=>level===0||resources.has(view)||(level===1&&['bilan','stats49','history','chapters','errors','levels'].includes(view));
const titleFor=id=>{const [i,j]=String(id).split('-').map(Number);return V32_GROUPS[i]?.[2]?.[j]?.split('|')[0]||null};
const snapshot=()=>supervisionSnapshot(S,Date.now(),titleFor,[{...a42ResourceTask,at:'2026-12-15T00:00:00Z',rev:'baseline'}]);
const policy=()=>restriction52(snapshot(),overrides);
const isStudent=()=>student&&cloudReady&&cloudAuthorized&&cloudUser?.uid===actor;
const auditKey=id=>'aps-v52-unsent-audit-'+id;
function readQueue(id){try{const q=JSON.parse(localStorage.getItem(auditKey(id))||'[]');return Array.isArray(q)?q:[]}catch{return []}}
function putQueue(id,rows){try{localStorage.setItem(auditKey(id),JSON.stringify(rows.slice(-300)))}catch{}}
function record(type,taskKey='',view='',detail=''){
 if(!isStudent())return;
 const q=readQueue(actor);q.push({id:crypto.randomUUID(),type,taskKey,view,detail});
 putQueue(actor,q);flushAudit();
}
async function flushAudit(){
 if(!isStudent()||auditBusy||!navigator.onLine)return;
 auditBusy=true;const owner=actor;
 try{
   for(let n=0;n<30;n++){
     if(!isStudent()||actor!==owner)break;
     const row=readQueue(owner)[0];if(!row)break;
     try{await cloud.audit52(row)}catch{break}
     putQueue(owner,readQueue(owner).filter(x=>x.id!==row.id));
   }
 }finally{auditBusy=false}
}
async function refreshOverrides(force=false){
 if(!isStudent()||overrideLoading||!force&&Date.now()-lastOverride<30000)return;
 overrideLoading=true;const owner=actor;lastOverride=Date.now();
 try{const x=await cloud.loadOverrides52();if(isStudent()&&actor===owner)overrides=x}catch{}finally{overrideLoading=false}
}
function resetIdentity(){
 student=false;actor='';overrides=[];lastLevel=-1;lastPopup='';lastOverride=0;opened='';dialog.close();
}
async function refreshIdentity(){
 const uid=cloudReady&&cloudAuthorized&&cloudUser?.uid||'';
 if(uid===actor||uid===identityPending)return;
 const gen=++roleGeneration;resetIdentity();identityPending=uid;
 if(!uid||!crypto.subtle){identityPending='';return}
 try{
   const buffer=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(uid));
   if(gen!==roleGeneration||!cloudReady||cloudUser?.uid!==uid)return;
   actor=uid;student=Array.from(new Uint8Array(buffer),n=>n.toString(16).padStart(2,'0')).join('')===STUDENT_FINGERPRINT;
   if(student){await refreshOverrides(true);if(isStudent()){opened=uid;record('open','','home');check(true)}}
 }finally{if(gen===roleGeneration)identityPending=''}
}
const dialog=document.createElement('dialog');dialog.id='v52gate';
dialog.setAttribute('aria-label','Régularisation des tâches');
dialog.addEventListener('cancel',e=>e.preventDefault());
document.body.append(dialog);
const css=document.createElement('style');css.textContent='#v52gate{width:min(500px,calc(100% - 24px));max-height:85dvh;overflow:auto;background:var(--v33card,#1a2334);color:var(--v33text,#fff);border:1px solid #999;border-radius:18px;padding:18px}#v52gate::backdrop{background:#0008}#v52gate form{border-top:1px solid #8885;padding:12px 0}#v52gate input{display:block;width:100%;padding:8px;border-radius:8px}#v52gate button{max-width:100%;white-space:normal}#v52gate small{display:block}';document.head.append(css);
function localDateTime(ms){
 const d=new Date(ms), pad=n=>String(n).padStart(2,'0');
 return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
}
function plan(row,when){
 if(!isStudent())return false;
 const current=snapshot().late.find(x=>x.key===row.key);
 if(!validPlan52(current,when)){alert('Choisis un créneau futur dans les 48 h initiales. Un retard critique ne peut plus être reporté.');return false}
 const existing=(current.kind==='events'?a29Rows():v28Rows(current.kind)).find(x=>x.id===current.id);
 if(!existing)return false;
 const at=new Date().toISOString(), iso=new Date(when).toISOString(), day=localDateTime(when).slice(0,10), time=localDateTime(when).slice(11);
 const eventId='v52-plan:'+current.kind+':'+current.id;
 // Record the plan and its calendar companion in a single local progress update.
 const ok=updateProgress(p=>{
   p.v28Records??={};
   (p.v28Records[current.kind]??=[]).push({id:current.id,rev:v28Id(),at,deleted:false,data:{...existing.data,regularization52:{scheduledAt:iso,started:current.started}}});
   (p.v28Records.events??=[]).push({id:eventId,rev:v28Id(),at,deleted:false,data:{title:'Régularisation : '+current.title,kind:'Révision',status:'Prévu',date:day,time,allDay:false,description:'Créneau choisi pour une tâche en retard.',regularizationFor:current.key}});
 });
 if(ok)record('plan',current.key,'agenda',iso);
 return ok;
}
function openTask(row){
 dialog.close();
 if(row.kind==='events')open47(row.id);
 else{const [i,j]=row.id.split('-').map(Number);v43OpenCategory(i,j)}
}
function renderPopup(p){
 if(!isStudent()||!p.pending.length||session?.active)return;
 const rows=p.pending.filter(r=>!r.planned||r.critical);
 if(!rows.length)return;
 dialog.replaceChildren();
 const heading=document.createElement('h2');heading.textContent=p.level===2?'Régularisation obligatoire':'Tâches à planifier';dialog.append(heading);
 const info=document.createElement('p');info.textContent=p.level===2?'Le délai initial de 48 h est dépassé. Termine les tâches pour retrouver les fonctions restreintes. Les cours restent accessibles.':'Choisis un créneau avant la limite initiale de 48 h pour retrouver l’accès normal. Les reports ne repoussent pas la limite.';info.textContent+=' Les actions de suivi, reports et régularisations sont journalisés.';dialog.append(info);
 for(const row of rows){
   const form=document.createElement('form');const title=document.createElement('strong');title.textContent=row.title;form.append(title);
   const line=document.createElement('small');line.textContent='Limite : '+new Date(row.started+48*3600000).toLocaleString('fr-CH');form.append(line);
   const open=document.createElement('button');open.type='button';open.textContent='Ouvrir la tâche';open.onclick=()=>openTask(row);form.append(open);
   if(!row.critical){
     const label=document.createElement('label');label.textContent='Mon créneau de régularisation';
     const input=document.createElement('input');input.type='datetime-local';input.required=true;input.min=localDateTime(Date.now()+60000);input.max=localDateTime(row.started+48*3600000);label.append(input);form.append(label);
     const submit=document.createElement('button');submit.type='submit';submit.className='primary';submit.textContent='Planifier';form.append(submit);
     form.onsubmit=e=>{e.preventDefault();if(plan(row,Date.parse(input.value))){dialog.close();lastPopup='';check(true);if(!dialog.open)rawGo('agenda')}};
   }
   dialog.append(form);
 }
 const tasks=document.createElement('button');tasks.textContent='Aller à mes tâches';tasks.onclick=()=>{dialog.close();rawGo('tasks33')};dialog.append(tasks);
 if(!dialog.open)dialog.showModal();
}
function check(force=false){
 if(!isStudent()){if(dialog.open)dialog.close();return}
 const p=policy();
 if(p.level!==lastLevel){record('restriction','','',String(p.level));lastLevel=p.level}
 if(p.level===0){if(dialog.open)dialog.close();lastPopup='';return}
 const sig=p.level+':'+p.pending.map(r=>r.key+':'+r.critical+':'+r.planned).join('|');
 if(!session?.active&&!document.hidden&&(force||sig!==lastPopup)&&!document.querySelector('#a30dialog[open],#v34dialog[open],#v43dialog[open],#box46[open]')){
   lastPopup=sig;record('popup','','',String(p.level));renderPopup(p);
 }
}
go=function(view,...args){
 if(isStudent()){
   const p=policy();
   if(!allowed(view,p.level)){record('blocked','',String(view));check(true);return}
   if(view!==currentView)record('view','',String(view));
 }
 const result=rawGo(view,...args);if(isStudent()){if(view==='backup'){const app=document.getElementById('app');const note=document.createElement('p');note.textContent='Suivi pédagogique : les ouvertures, actions, reports et régularisations sont journalisés.';app?.append(note)}queueMicrotask(()=>check())}return result;
};
begin=function(...args){if(isStudent()&&policy().level){record('blocked','','qcm');check(true);return}return rawBegin(...args)};
startOfficial=function(...args){if(isStudent()&&policy().level){record('blocked','','exam');check(true);return}return rawOfficial(...args)};
v28Write=function(kind,data,id,deleted=false){
 if(!isStudent())return rawWrite(kind,data,id,deleted);
 const row=snapshot().late.find(x=>x.kind===kind&&x.id===id);
 if(row){
   const existing=(kind==='events'?a29Rows():v28Rows(kind)).find(x=>x.id===id)?.data||{};
   const done=kind==='events'?data.status==='Terminé':data.status==='done';
   if(deleted||(!done&&resolved(kind,data))){alert('Une tâche en retard doit être régularisée, pas supprimée ou annulée.');return false}
   // Preserve the original deadline and the confirmed recovery slot during regular edits.
   if(kind==='events')data={...data,date:existing.date,deadline48:existing.deadline48||'',endDate:existing.endDate||'',regularization52:existing.regularization52||null};
   else data={...data,due:existing.due||'',regularization52:existing.regularization52||null};
   const ok=rawWrite(kind,data,id,deleted);
   if(ok){record(done?'complete':'task_update',row.key,'',String(data.status||''));if(done){
      const companion=v28Rows('events').find(x=>x.id==='v52-plan:'+kind+':'+id);
      if(companion)rawWrite('events',{...companion.data,status:'Terminé'},companion.id);
   }queueMicrotask(()=>check())}
   return ok;
 }
 const ok=rawWrite(kind,data,id,deleted);
 if(ok&&['events','coaching'].includes(kind))record('task_update',kind+':'+String(id||'new'),'',String(data.status||''));
 return ok;
};
setInterval(()=>{refreshIdentity();if(isStudent()){refreshOverrides().then(()=>check());flushAudit()}},15000);
window.addEventListener('focus',()=>{refreshIdentity();refreshOverrides(true).then(()=>check());flushAudit()});
window.addEventListener('online',()=>{refreshOverrides(true).then(()=>check());flushAudit()});
new MutationObserver(()=>{refreshIdentity()}).observe(document.getElementById('app'),{childList:true});
refreshIdentity();
