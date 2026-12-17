// V53, supervision. Never copies remote progress into S or local progress.
// Identity check only controls navigation; Firestore rules are the authorization boundary.
import {supervisionSnapshot,restriction52} from './v52-policy.mjs';
import {readTarget,rememberTarget,forgetTarget} from './v53-supervision-storage.mjs';
import {projectStudent} from './v53-student-view.mjs';
const HK_FINGERPRINT='7c477a93b45d63e4bf5496fca3321fa3fcc6b03b49c42d2ba9d6fb09746ee27e';
const hex = bytes => Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
async function isHK(){
  const id=cloudReady&&cloudAuthorized&&cloudUser?.uid;
  if(!id||!crypto.subtle)return false;
  const hash=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id)));
  return cloudReady&&cloudAuthorized&&cloudUser?.uid===id&&hash===HK_FINGERPRINT;
}
const storage53=()=>{let p,s;try{p=localStorage}catch{}try{s=sessionStorage}catch{}return [p,s]};
function titleFor(id){const [i,j]=id.split('-').map(Number);return V32_GROUPS[i]?.[2]?.[j]?.split('|')[0]||null;}
const status53={done:'Terminée',todo:'À faire',doing:'En cours',waiting:'En attente',blocked:'Bloquée',na:'Non applicable',confirm:'À confirmer'};
const mirror53=p=>projectStudent(p,V32_GROUPS,V35_LESSONS,a29ISO(new Date()),[...a37Official,a42ResourceTask],a29Occurs);
function aiLabel53(m){try{return ai51(a29ISO(new Date()),m.coaching,m.aiDone,m.ai.length)[0]}catch{return 'Activité à actualiser'}}
function aiMarkup53(m,detail=false){
 const pct=Math.round(100*m.aiDone/Math.max(1,m.ai.length)),brief='<div class="v33row">'+v33Icon('sparkles','purple')+'<span class="v33label"><strong>Intelligence artificielle</strong><small>'+m.aiDone+'/'+m.ai.length+' apprentissages terminés</small><small>'+esc(aiLabel53(m))+'</small><span class="v43bar"><i style="width:'+pct+'%"></i></span></span></div><div class="v33grid"><div class="v33tile"><small>Expériences réalisées</small><strong>'+m.experiences+'/'+m.skills.length+'</strong></div><div class="v33tile"><small>Compétences consolidées</small><strong>'+m.mastered+'/'+m.skills.length+'</strong></div></div>';
 if(!detail)return brief;
 return brief+'<details><summary>Actions initiales ('+m.aiDone+'/'+m.ai.length+')</summary>'+m.ai.map(t=>'<div class="v32task"><strong>'+esc(t.title)+'</strong><p>'+esc(status53[t.status]||t.status)+(t.at?' · '+esc(new Date(t.at).toLocaleString('fr-CH')):'')+'</p></div>').join('')+'</details><details><summary>Compétences et exercices</summary>'+m.skills.map(t=>'<div class="v32task"><strong>'+esc(t.title)+'</strong><p>'+esc(t.status)+' · '+t.mastered+'/2 cartes consolidées</p></div>').join('')+'</details>';
}
function items53(items){return items.length?items.map(t=>'<div class="v32task"><strong>'+esc(t.title||'Tâche')+'</strong><p>'+[status53[t.status],t.sub||t.due||t.date].filter(Boolean).map(esc).join(' · ')+'</p></div>').join(''):'<p>Aucun élément.</p>'}
function overview53(m){
 const rows=priorities51(m.priorities,a29ISO(new Date()));
 return '<section class="v33list" id="v53-ia">'+aiMarkup53(m,true)+'</section><h3>Organisation</h3><section class="v33list"><details><summary>Aujourd’hui · '+m.current.length+'</summary>'+items53(m.current)+'</details><details><summary>À rattraper · '+m.late.length+'</summary>'+items53(m.late)+'</details><details><summary>Manquants · '+m.missing.length+'</summary>'+items53(m.missing)+'</details></section><h3>Priorités</h3><section class="v33list">'+items53(rows)+'</section><h3>Prochaine échéance</h3><section class="v33list">'+items53(m.next?[m.next]:[])+'</section><section class="v33list"><details><summary>Mes tâches · progression</summary>'+m.groups.map(g=>'<details><summary>'+esc(g.title)+' · '+g.done+'/'+g.total+' terminées</summary>'+items53(g.tasks)+'</details>').join('')+'</details></section>';
}

function renderSnapshot(root,snap,mirror){
 const fmt=at=>new Date(at).toLocaleString('fr-CH');
 const time=ms=>Math.ceil(ms/3600000)+' h';
 root.innerHTML=overview53(mirror)+examList54(mirror.events,mirror.grades,a29ISO(new Date()))+'<h3>Notes officielles</h3><section class="v33list">'+(mirror.grades.map(g=>'<div class="v33row"><span class="v33label"><strong>'+esc(g.title||('APS '+g.module))+'</strong><small>'+esc(g.date||'')+' · '+esc(g.grade||'')+(g.score!=null&&g.score!==''?' · '+esc(String(g.score)+' / '+String(g.max||'?')):'')+'</small></span></div>').join('')||'<p>Aucune note officielle enregistrée.</p>')+'</section><h3>Résultats et retards</h3><section class="v33grid"><div class="v33tile"><small>Tâches en retard</small><strong>'+snap.late.length+'</strong></div><div class="v33tile"><small>Critiques (48 h)</small><strong>'+snap.late.filter(r=>r.critical).length+'</strong></div><div class="v33tile"><small>QCM · 7 derniers jours</small><strong>'+snap.weeklySessions+'</strong></div><div class="v33tile"><small>Sessions enregistrées</small><strong>'+snap.sessions+'</strong></div></section><h3>Retards</h3><section class="v33list">'+(snap.late.map(r=>'<div class="v32task"><strong>'+esc(r.title)+'</strong><p>Depuis le '+esc(fmt(r.started))+' · '+(r.critical?'Critique':esc(time(r.remaining))+' restantes'+(r.planned?' · planifiée':' · à programmer'))+'</p></div>').join('')||'<p>Aucun retard issu des échéances enregistrées.</p>')+'</section><h3>Évolutions des tâches</h3><section class="v33list">'+(snap.history.slice(0,50).map(r=>'<div class="v32task"><strong>'+esc(r.title)+'</strong><p>'+esc(r.status)+' · '+esc(fmt(r.at))+(r.due?' · '+esc(r.due):'')+'</p></div>').join('')||'<p>Aucun historique de tâche.</p>')+'</section><small>Lecture seule. Les informations reflètent les dernières données synchronisées ; l’historique des modifications historiques provient de la progression. Le journal V52 ci-dessous est distinct.</small>';
}
async function supervision(section=''){
 if(!await isHK())return;
 const owner=cloudUser.uid;
 currentView='supervision53';navUpdate('more');
 v33Shell('Supervision HK','<button class="v33link" id="v52back">‹ Retour</button><section class="panel"><div id="v53remembered" hidden><div class="row" style="justify-content:space-between;align-items:center"><strong>Youssef</strong><button type="button" class="primary" id="v53refresh">Actualiser</button></div><small id="v53rememberednote"></small><button type="button" class="v33link" id="v53forget">Modifier l’identifiant</button></div><form id="v52targetform"><label>Identifiant Firebase de Youssef<input id="v52target" required autocomplete="off" spellcheck="false" maxlength="128"></label><button class="primary">Enregistrer et actualiser</button><small>À saisir une seule fois sur cet appareil. L’identité est vérifiée par Firebase avant enregistrement.</small></form></section><div id="v52report" role="status"></div>');
 const root=document.getElementById('v52report'), form=document.getElementById('v52targetform'), input=document.getElementById('v52target');
 document.getElementById('v52back').onclick=()=>go('more');
 const remembered=document.getElementById('v53remembered'),note=document.getElementById('v53rememberednote'),refresh=document.getElementById('v53refresh'),forget=document.getElementById('v53forget');
 function showSaved(persistent){form.hidden=true;remembered.hidden=false;note.textContent=persistent?'Identifiant mémorisé sur cet appareil.':'Identifiant disponible pour cette session.'}
 input.value=readTarget(owner,...storage53());
 let generation=0;
 refresh.onclick=()=>fetchReport();
 forget.onclick=()=>{generation++;forgetTarget(owner,...storage53());input.value='';remembered.hidden=true;form.hidden=false;root.textContent='';input.focus()};
 if(input.value){form.hidden=true;remembered.hidden=false;note.textContent='Vérification de l’identifiant enregistré…'}
 async function fetchReport(){
   const n=++generation, target=input.value.trim();
   if(!target||!await isHK()||cloudUser?.uid!==owner||!root.isConnected||n!==generation)return;
   root.textContent='Chargement…';
   try{
     const remote=await cloud.loadSupervision(target);
     if(n!==generation||!root.isConnected||!await isHK()||cloudUser?.uid!==owner)return;
     const persisted=rememberTarget(owner,target,...storage53());showSaved(persisted);
     if(!remote.progress){root.textContent='Aucune progression enregistrée.';return}
     const snapshot=supervisionSnapshot(remote.progress,Date.now(),titleFor,[{...a42ResourceTask,at:'2026-12-15T00:00:00Z',rev:'baseline'}]);
     renderSnapshot(root,snapshot,mirror53(remote.progress));if(section==='ai')document.getElementById('v53-ia')?.scrollIntoView({block:'start'});
     const audited=await Promise.allSettled([cloud.loadAudit52(target),cloud.loadOverrides52(target)]);
     if(n!==generation||!root.isConnected||!await isHK()||cloudUser?.uid!==owner)return;
     const auditPanel=document.createElement('section');auditPanel.className='panel';root.append(auditPanel);
     const heading=document.createElement('h3');heading.textContent='Journal et bilan hebdomadaire';auditPanel.append(heading);
     if(audited[0].status!=='fulfilled'){
       const note=document.createElement('p');note.textContent='Journal V52 indisponible. Vérifier les règles Firebase supplémentaires.';auditPanel.append(note);
     }else{
       const all=audited[0].value.recent,week=audited[0].value.weekly,count=t=>week.filter(x=>x.type===t).length;
       const stats=document.createElement('p');stats.textContent='7 jours : '+count('open')+' ouvertures · '+count('plan')+' planifications · '+count('complete')+' régularisations · '+count('blocked')+' restrictions d’accès.';auditPanel.append(stats);
       const entries=document.createElement('details'), summary=document.createElement('summary');summary.textContent='Historique V52 ('+all.length+' dernières entrées)';entries.append(summary);
       for(const e of all){const line=document.createElement('p');line.textContent=new Date(e.at).toLocaleString('fr-CH')+' · '+({open:'Ouverture',view:'Activité',popup:'Rappel',restriction:'Niveau de restriction',blocked:'Accès restreint',plan:'Planification',complete:'Régularisation',task_update:'Tâche modifiée'}[e.type]||e.type)+(e.taskKey?' · '+(snapshot.late.find(x=>x.key===e.taskKey)?.title||titleFor(e.taskKey.split(':').at(-1))||'Tâche'):'')+(e.view?' · '+e.view:'')+(e.detail?' · '+e.detail:'');entries.append(line)}
       auditPanel.append(entries);
     }
     const panel=document.createElement('section');panel.className='panel';root.append(panel);
     const h=document.createElement('h3');h.textContent='Dérogations HK';panel.append(h);
     if(audited[1].status!=='fulfilled'){const note=document.createElement('p');note.textContent='Dérogations indisponibles : règles Firebase supplémentaires nécessaires.';panel.append(note);return}
     const overrides=audited[1].value,active=restriction52(snapshot,overrides);
     const p=document.createElement('p');p.textContent=active.critical.length+' tâche(s) critique(s) non couvertes. Une dérogation ne change jamais l’échéance et ne valide pas la tâche.';panel.append(p);
     for(const row of active.pending.filter(x=>!x.planned||x.critical)){
       const f=document.createElement('form');const label=document.createElement('strong');label.textContent=row.title;f.append(label);
       const reason=document.createElement('textarea');reason.placeholder='Justification obligatoire';reason.required=true;reason.maxLength=1000;f.append(reason);
       const hours=document.createElement('select');for(const h of [1,4,12,24]){const opt=document.createElement('option');opt.value=String(h);opt.textContent=h+' h';hours.append(opt)}f.append(hours);
       const submit=document.createElement('button');submit.textContent='Autoriser temporairement';submit.className='primary';f.append(submit);
       f.onsubmit=async e=>{e.preventDefault();if(!reason.value.trim()||!await isHK()||cloudUser?.uid!==owner||!root.isConnected)return;submit.disabled=true;try{await cloud.grantOverride52(target,row.key,reason.value,Number(hours.value));await fetchReport()}catch{submit.disabled=false;alert('Impossible d’enregistrer la dérogation.')}};
       panel.append(f);
     }
     const hist=document.createElement('details'), label=document.createElement('summary');label.textContent='Historique des dérogations';hist.append(label);
     for(const o of overrides){const p=document.createElement('p');p.textContent=new Date(o.at).toLocaleString('fr-CH')+' · '+(snapshot.late.find(x=>x.key===o.taskKey)?.title||'Tâche')+' · '+(o.expiresAt>Date.now()?'Active':'Expirée')+' · '+o.reason;hist.append(p)}panel.append(hist);
   }catch(e){if(n===generation&&root.isConnected&&cloudUser?.uid===owner)root.textContent='Accès refusé ou connexion indisponible. Vérifie l’identifiant et les règles Firebase.'}
 }
 form.onsubmit=e=>{e.preventDefault();fetchReport()};
 if(input.value)fetchReport();
}
const originalMore=more;
more=function(){
 originalMore();
 const initial=cloudUser?.uid, host=document.querySelector('#app .v33wrap');
 if(!host)return;
 isHK().then(allowed=>{
   if(!allowed||cloudUser?.uid!==initial||!host.isConnected||currentView!=='more')return;
   const section=document.createElement('section');
   section.className='v33list';
   const button=document.createElement('button');
   button.className='v33row'; button.textContent='Supervision HK ›';button.onclick=()=>supervision();
   section.append(button);host.prepend(section);
 }).catch(()=>{});
};

const originalHome=home;
let ownHome53=false,homeGeneration53=0;
function switch53(view){
 return '<section class="v53switch" aria-label="Sélection de la vue"><button type="button" id="v53ownhome" aria-pressed="'+(view==='own')+'">Mon espace HK</button><button type="button" id="v53studenthome" aria-pressed="'+(view==='student')+'">Vue Youssef</button></section>';
}
function ownHeader53(host){
 const greeting=host.querySelector('.v33greeting h2');if(greeting)greeting.textContent='Salam Karim !';
 const sw=document.createElement('div');sw.innerHTML=switch53('own');host.prepend(sw);
 host.querySelector('#v53studenthome').onclick=()=>{ownHome53=false;home()};
}
async function enhanceHKHome53(host,run){
 if(!host||!await isHK()||run!==homeGeneration53||!host.isConnected||currentView!=='home')return;
 const owner=cloudUser.uid;
 if(ownHome53){ownHeader53(host);return}
 const target=readTarget(owner,...storage53());
 const greeting=host.querySelector('.v33greeting h2');if(greeting)greeting.textContent='Salam Karim !';
 if(!target){const b=document.createElement('button');b.className='v33row';b.textContent='Configurer la supervision de Youssef ›';b.onclick=()=>supervision();host.prepend(b);return}
 const loading=document.createElement('section');loading.className='v33list';loading.textContent='Chargement de l’accueil de Youssef…';host.prepend(loading);
 try{
  const remote=await cloud.loadSupervision(target);
  if(run!==homeGeneration53||!host.isConnected||currentView!=='home'||cloudUser?.uid!==owner||!await isHK())return;
  rememberTarget(owner,target,...storage53());
  if(!remote.progress){loading.textContent='Aucune progression de Youssef enregistrée.';return}
  const m=mirror53(remote.progress),snap=supervisionSnapshot(remote.progress,Date.now(),titleFor,[{...a42ResourceTask,at:'2026-12-15T00:00:00Z',rev:'baseline'}]),priorities=priorities51(m.priorities,a29ISO(new Date()));
  const quote=host.querySelector('.v33quote')?.outerHTML||'';
  host.classList.add('v53mirror');
  host.innerHTML=switch53('student')+'<div class="v33greeting"><h2>Youssef</h2><small>Vue de supervision HK · lecture seule</small></div>'+quote+'<section class="v33list" id="v53homeia"><button type="button" class="v33link" id="v53homeaidetail">Détail du parcours ›</button>'+aiMarkup53(m)+'</section><div class="v43counts"><button class="v53detail"><strong>'+m.current.length+'</strong><small>Aujourd’hui</small></button><button class="v53detail"><strong>'+m.late.length+'</strong><small>À rattraper</small></button><button class="v53detail"><strong>'+m.missing.length+'</strong><small>Manquants</small></button></div><section class="v33list"><div class="head51"><strong>Ses priorités</strong><button class="v33link" id="v53all">Tout le suivi ›</button></div>'+items53(priorities)+'</section><section class="v33list"><div class="v32task"><strong>Prochaine échéance</strong><p>'+esc(m.next?m.next.title+' · '+m.next.date:'Aucune échéance')+'</p></div></section><div class="v33grid"><button class="v33tile v53detail"><small>QCM · 7 jours</small><strong>'+snap.weeklySessions+'</strong></button><button class="v33tile v53detail"><small>Sessions enregistrées</small><strong>'+snap.sessions+'</strong></button></div><button class="primary" id="v53refreshhome">Actualiser</button>';
  host.querySelector('#v53homeaidetail').onclick=()=>supervision('ai');host.querySelector('#v53all').onclick=()=>supervision();
  for(const b of host.querySelectorAll('.v53detail'))b.onclick=()=>supervision();
  host.querySelector('#v53refreshhome').onclick=()=>home();
  host.querySelector('#v53ownhome').onclick=()=>{ownHome53=true;home()};
 }catch{if(run===homeGeneration53&&host.isConnected&&cloudUser?.uid===owner){loading.textContent='Impossible d’actualiser la progression de Youssef. ';const b=document.createElement('button');b.className='v33link';b.textContent='Ouvrir la supervision ›';b.onclick=()=>supervision();loading.append(b)}}
}
home=function(){const result=originalHome();const run=++homeGeneration53;enhanceHKHome53(document.querySelector('#app .v33dashboard'),run).catch(()=>{});return result};
if(currentView==='home'&&cloudReady){const run=++homeGeneration53;enhanceHKHome53(document.querySelector('#app .v33dashboard'),run).catch(()=>{})}
