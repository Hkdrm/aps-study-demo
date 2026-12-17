// V53, supervision. Never copies remote progress into S or local progress.
// Identity check only controls navigation; Firestore rules are the authorization boundary.
import {supervisionSnapshot,restriction52} from './v52-policy.mjs?v=61';
import {readTarget,rememberTarget,forgetTarget} from './v53-supervision-storage.mjs?v=61';
import * as studentView58 from './v53-student-view.mjs?v=61';
const {projectStudent}=studentView58;
const pedagogicalNotices57=studentView58.pedagogicalNotices57||(()=>[]);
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
function timeLabel61(t){if(!t||!Number.isFinite(t.ms))return 'Non chronométré';return duration49(t.ms)}
function aiMarkup53(m,detail=false){
 const pct=Math.round(100*m.aiDone/Math.max(1,m.ai.length)),tracked=m.ai.filter(t=>t.timing?.ms!==null&&t.timing?.ms!==undefined),total=tracked.reduce((a,t)=>a+t.timing.ms,0),brief='<div class="v33row">'+v33Icon('sparkles','purple')+'<span class="v33label"><strong>Intelligence artificielle</strong><small>'+m.aiDone+'/'+m.ai.length+' apprentissages terminés</small><small>'+esc(aiLabel53(m))+'</small><span class="v43bar"><i style="width:'+pct+'%"></i></span></span></div><div class="v33grid"><div class="v33tile"><small>Expériences réalisées</small><strong>'+m.experiences+'/'+m.skills.length+'</strong></div><div class="v33tile"><small>Compétences consolidées</small><strong>'+m.mastered+'/'+m.skills.length+'</strong></div><div class="v33tile"><small>Temps chronométré</small><strong>'+(tracked.length?esc(duration49(total)):'Non mesuré')+'</strong><small>'+tracked.length+'/'+m.ai.length+' apprentissages chronométrés</small></div></div>';
 if(!detail)return brief;
 const fmt=t=>t==null?'—':new Date(t).toLocaleString('fr-CH');
 return brief+'<h3>Apprentissages et exercices</h3><small>Durée : sessions chronométrées terminées uniquement. Les activités non chronométrées ne peuvent pas être reconstituées.</small>'+m.ai.map(t=>{const k=m.skills[t.j]||{},tm=t.timing||{},label=status53[t.status]||t.status;
 return '<details class="v32task ia61"><summary><strong>'+esc(t.title)+'</strong><small> · '+esc(label)+' · '+esc(timeLabel61(tm))+'</small></summary><div class="v33grid"><div class="v33tile"><small>Temps chronométré</small><strong>'+esc(timeLabel61(tm))+'</strong><small>'+(tm.sessions||0)+' session(s) terminée(s)</small></div><div class="v33tile"><small>Terminée le</small><strong>'+esc(fmt(tm.completed))+'</strong></div></div>'+(tm.activeSince!=null?'<p>Chronomètre ouvert depuis '+esc(fmt(tm.activeSince))+' · durée en cours non confirmée.</p>':'')+'<p><small>Première ouverture : '+esc(fmt(tm.firstOpened))+' · Premier démarrage : '+esc(fmt(tm.firstStarted))+'</small></p>'+lessonMarkup61(t.j,k.practiceText||'',true)+(k.practiceAt?'<small>Expérience enregistrée le '+esc(new Date(k.practiceAt).toLocaleString('fr-CH'))+'</small>':'')+'<p><small>Cartes consolidées : '+(k.mastered||0)+'/2</small></p><details><summary>Historique des mesures</summary>'+((tm.timeline||[]).map(e=>'<p>'+esc(e.label)+' · '+esc(fmt(e.at))+'</p>').join('')||'<p>Aucune mesure enregistrée.</p>')+'</details></details>';
 }).join('');
}
function items53(items){return items.length?items.map(t=>'<div class="v32task"><strong>'+esc(t.title||'Tâche')+'</strong><p>'+[status53[t.status],t.sub||t.due||t.date].filter(Boolean).map(esc).join(' · ')+'</p></div>').join(''):'<p>Aucun élément.</p>'}
function taskDetail61(t){
 const tm=t.timing||{},fmt=x=>x==null?'—':new Date(x).toLocaleString('fr-CH');
 return '<details class="v32task"><summary><strong>'+esc(t.title||'Tâche')+'</strong><small> · '+esc(status53[t.status]||t.status||'')+' · '+esc(timeLabel61(tm))+'</small></summary><p>Échéance : '+esc(t.due?date55(t.due):'Non fixée')+' · Terminée : '+esc(fmt(tm.completed))+'</p><p>Temps chronométré : '+esc(timeLabel61(tm))+' · '+(tm.sessions||0)+' session(s)</p>'+(tm.activeSince!=null?'<p>Chronomètre ouvert depuis '+esc(fmt(tm.activeSince))+'</p>':'')+(t.description?'<p>'+esc(t.description)+'</p>':'')+(t.comment?'<h4>Commentaire de réalisation</h4><p>'+esc(t.comment)+'</p>':'<small>Aucun commentaire enregistré.</small>')+'<details><summary>Historique</summary>'+((tm.timeline||[]).map(e=>'<p>'+esc(e.label)+' · '+esc(fmt(e.at))+'</p>').join('')||'<p>Pas de mesure disponible.</p>')+'</details></details>';
}
function overview53(m,snap){
 return '<div class="v33grid"><button class="v33tile" data-tab61="ai"><small>Apprentissages IA terminés</small><strong>'+m.aiDone+'/'+m.ai.length+'</strong></button><button class="v33tile" data-tab61="tasks"><small>Tâches en retard</small><strong>'+snap.late.length+'</strong></button><button class="v33tile" data-tab61="results"><small>QCM · 7 jours</small><strong>'+snap.weeklySessions+'</strong></button><button class="v33tile" data-tab61="results"><small>Notes officielles enregistrées</small><strong>'+m.grades.length+'</strong></button></div><h3>Priorités et échéances</h3><section class="v33list">'+items53(priorities51(m.priorities,a29ISO(new Date())))+'<button class="v33link" data-tab61="tasks">Toutes les tâches ›</button></section><section class="v33list"><strong>Prochaine échéance</strong>'+items53(m.next?[m.next]:[])+'</section>';
}
function renderSnapshot(root,snap,mirror,initial='overview'){
 const fmt=at=>new Date(at).toLocaleString('fr-CH'),time=ms=>Math.ceil(ms/3600000)+' h';
 const tabs=[['overview','Synthèse'],['ai','IA'],['tasks','Tâches'],['results','Résultats'],['journal','Journal']];
 const pane=(id,html)=>'<div data-pane61="'+id+'" '+(id===initial?'':'hidden')+'>'+html+'</div>';
 const taskBody='<h3>Points à régulariser</h3><section class="v33list">'+(snap.late.map(r=>'<div class="v32task"><strong>'+esc(r.title)+'</strong><p>Depuis le '+esc(fmt(r.started))+' · '+(r.critical?'Critique':esc(time(r.remaining))+' restantes')+(r.planned?' · planifiée':' · à programmer')+'</p></div>').join('')||'<p>Aucun retard.</p>')+'</section><h3>Tâches par catégorie</h3>'+mirror.groups.map(g=>'<details class="v33list"><summary>'+esc(g.title)+' · '+g.done+'/'+g.total+' terminées</summary>'+g.tasks.map(taskDetail61).join('')+'</details>').join('')+'<details class="v33list"><summary>Tâches de l’agenda</summary>'+mirror.priorities.filter(x=>x.i===undefined).map(taskDetail61).join('')+'</details>';
 const resultBody=examList54(mirror.events,mirror.grades,a29ISO(new Date()))+'<section class="v33grid"><div class="v33tile"><small>QCM · 7 jours</small><strong>'+snap.weeklySessions+'</strong></div><div class="v33tile"><small>Sessions enregistrées</small><strong>'+snap.sessions+'</strong></div></section><details class="v33list"><summary>Historique des QCM ('+mirror.history.length+')</summary>'+mirror.history.slice().reverse().map(q=>'<div class="v33row"><span class="v33label"><strong>'+esc(q.title||'Session QCM')+'</strong><small>'+esc(date55(String(q.date||'').slice(0,10)))+'</small></span><strong>'+esc(String(q.score??'—')+'/'+String(q.total??'—'))+'</strong></div>').join('')+'</details>';
 const journalBody='<h3>Évolutions des tâches</h3><section class="v33list">'+(snap.history.slice(0,50).map(r=>'<div class="v32task"><strong>'+esc(r.title)+'</strong><p>'+esc(r.status)+' · '+esc(fmt(r.at))+(r.due?' · '+esc(r.due):'')+'</p></div>').join('')||'<p>Aucun historique de tâche.</p>')+'</section><div id="audit61"></div>';
 root.innerHTML='<div class="v53switch tabs61" aria-label="Rubriques de supervision">'+tabs.map(([id,l])=>'<button type="button" data-tab61="'+id+'" aria-pressed="'+(id===initial)+'">'+l+'</button>').join('')+'</div>'+pane('overview',overview53(mirror,snap))+pane('ai','<section class="v33list" id="v53-ia">'+aiMarkup53(mirror,true)+'</section>')+pane('tasks',taskBody)+pane('results',resultBody)+pane('journal',journalBody);
 const switchTab=id=>{for(const p of root.querySelectorAll('[data-pane61]'))p.hidden=p.dataset.pane61!==id;for(const b of root.querySelectorAll('.tabs61 [data-tab61]'))b.setAttribute('aria-pressed',String(b.dataset.tab61===id))};
 for(const b of root.querySelectorAll('[data-tab61]'))b.onclick=()=>switchTab(b.dataset.tab61);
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
     renderSnapshot(root,snapshot,mirror53(remote.progress),section==='ai'?'ai':'overview');
     const audited=await Promise.allSettled([cloud.loadAudit52(target),cloud.loadOverrides52(target)]);
     if(n!==generation||!root.isConnected||!await isHK()||cloudUser?.uid!==owner)return;
     const auditPanel=document.createElement('section');auditPanel.className='panel';(root.querySelector('#audit61')||root).append(auditPanel);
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
     const panel=document.createElement('section');panel.className='panel';(root.querySelector('#audit61')||root).append(panel);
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

const originalHome=home, originalGo55=go;
let ownHome53=false,homeGeneration53=0,mirrorOwner55='',remote55=null,mirrorMode55=false,mirrorTab55='official';
function switch53(view){
 return '<section class="v53switch" aria-label="Sélection de la vue"><button type="button" id="v53ownhome" aria-pressed="'+(view==='own')+'">Mon espace HK</button><button type="button" id="v53studenthome" aria-pressed="'+(view==='student')+'">Vue Youssef</button></section>';
}
function bindSwitch55(host){const a=host.querySelector('#v53ownhome'),b=host.querySelector('#v53studenthome');
 if(a)a.onclick=()=>{ownHome53=true;mirrorMode55=false;remote55=null;document.getElementById('box57')?.remove?.();const view=String(currentView).startsWith('mirror55:')?String(currentView).slice(9):'home';go(['agenda','bilan','study','more'].includes(view)?view:'home')};
 if(b)b.onclick=()=>{ownHome53=false;originalGo55('home')};
}
function action55(k,label,icon,color,sub,extra=''){
 return '<button class="v33row" data-h55="'+k+'">'+v33Icon(icon,color)+'<span class="v33label"><strong>'+esc(label)+'</strong><small>'+esc(sub)+'</small></span>'+extra+'<span class="v33chevron" aria-hidden="true">›</span></button>';
}
function homeMarkup55(m,quote,who,mirror){
 const today=a29ISO(new Date()),[label,color]=ai51(today,m.coaching,m.aiDone,m.ai.length),next=m.next,delta=next?gap51(next.date,today):0,counts=[['current','calendar','green','Aujourd’hui'],['late','target','orange','À rattraper'],['missing','book','blue','Manquants']];
 const d=m.formation,fields=['name','school','dates','schedule','program','objectives','documents','evaluation'],count=fields.filter(k=>k==='school'?d.school&&d.location:k==='dates'?d.start&&d.end:!!String(d[k]||'').trim()).length;
 const total=m.groups.reduce((a,g)=>a+g.total,0),done=m.groups.reduce((a,g)=>a+g.done,0),cards=[['tasks','blue','Mes tâches',done+'/'+total+' terminées','tasks33'],['target','green','Mes objectifs','Ma journée','goals33'],['sun','orange','Vacances',m.vacation.start?'Dates renseignées':'À organiser','vacances'],['review','purple','Mon bilan','Cette semaine','review33']];
 const rows=priorities51(m.priorities,today);
 return '<div class="v33greeting"><h2>Salam '+esc(who)+' !</h2><small>'+esc(new Date().toLocaleDateString('fr-CH',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+(mirror?' · Lecture seule':'')+'</small></div>'+quote+'<section class="v33list v43ia"><button class="v33row" data-h55="ai">'+v33Icon('sparkles','purple')+'<span class="v33label"><strong>Intelligence artificielle</strong><small>'+m.aiDone+'/'+m.ai.length+' apprentissages terminés</small><small class="tag51 '+esc(color)+'">'+esc(label)+'</small><span class="v43bar"><i style="width:'+Math.round(100*m.aiDone/Math.max(1,m.ai.length))+'%"></i></span></span><span class="v33chevron">›</span></button><div class="v33grid"><div class="v33tile"><small>Expériences réalisées</small><strong>'+m.experiences+'/'+m.skills.length+'</strong></div><div class="v33tile"><small>Compétences consolidées</small><strong>'+m.mastered+'/'+m.skills.length+'</strong></div></div></section><div class="v43counts">'+counts.map(([k,i,c,l])=>'<button data-h55="'+k+'">'+v33Icon(i,c)+'<strong>'+m[k].length+'</strong><small>'+l+'</small></button>').join('')+'</div><section class="v33list focus51"><div class="head51"><strong>Mes priorités</strong><button class="v33link" data-h55="tasks33">Toutes les tâches ›</button></div>'+rows.map((r,i)=>{const n=r.delta,l=n===null?'En cours':n===0?'Aujourd’hui':n<0?'J+'+(-n):'J-'+n;return '<button class="row51" data-h55="priority" data-i="'+i+'"><span>'+esc(r.title)+(r.family?' · '+esc(r.family):'')+'</span><b class="tag51 '+(n<0?'late':n===1?'soon':'')+'">'+l+'</b></button>'}).join('')+'</section><section class="v33list">'+action55('formation','Ancienne rubrique : formation','formation','purple','Stage à organiser dans Étudier · '+(count===8?'dossier renseigné':(8-count)+' informations à renseigner'))+action55('next','Prochaine échéance','calendar','blue',next?next.title+' · '+next.date.split('-').reverse().slice(0,2).join('/'):'Aucune échéance',next?'<small>J-'+delta+'</small>':'')+'</section><div class="v33grid">'+cards.map(([i,c,t,b,v])=>'<button class="v33tile" data-h55="'+v+'">'+v33Icon(i,c)+'<strong>'+esc(t)+'</strong><small>'+esc(b)+'</small></button>').join('')+'</div><dialog id="v43dialog" aria-label="Résumé"></dialog>';
}
function bindHome55(host,m,mirror){
 const priorities=priorities51(m.priorities,a29ISO(new Date()));
 for(const b of host.querySelectorAll('[data-h55]'))b.onclick=()=>{
  const k=b.dataset.h55;
  if(mirror){if(k==='priority'||k==='ai'||['current','late','missing'].includes(k))return mirrorPage55(k==='ai'?'digital33':k==='priority'?'tasks33':k);
   return mirrorPage55(k==='next'?'agenda':k)}
  if(k==='ai')return v43OpenCategory(8);
  if(['current','late','missing'].includes(k))return v43Popup(k);
  if(k==='next')return v43Next();
  if(k==='priority'){const r=priorities[Number(b.dataset.i)];if(r?.i!==undefined)return v43OpenCategory(r.i,r.j);const x=m.events.find(x=>x.data.title===r?.title);if(x)return open47(x.id);return go('tasks33')}
  return go(k);
 };
}
function ownHeader53(host){
 const quote=host.querySelector('.v33quote')?.outerHTML||'';
 host.innerHTML=switch53('own')+'<div class="v33greeting"><h2>Salam Karim !</h2><small>'+esc(new Date().toLocaleDateString('fr-CH',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+'</small></div>'+quote+'<section class="v33list"><button class="v33row" data-hk60="supervision">'+v33Icon('target','green')+'<span class="v33label"><strong>Supervision HK</strong><small>Suivi pédagogique et gestion</small></span><span class="v33chevron">›</span></button></section><h3>Gestion</h3><section class="v33list">'+[['agenda','calendar','blue','Agenda','Consulter et gérer mon agenda'],['tasks33','tasks','blue','Mes tâches','Accéder à mes tâches'],['bilan','formation','purple','Résultats','Consulter mes résultats'],['study','book','blue','Étudier et ressources','Accéder aux contenus pédagogiques'],['more','review','green','Plus','Notifications, compte et paramètres']].map(([v,i,c,t,d])=>'<button type="button" class="v33row" data-hk60="'+v+'">'+v33Icon(i,c)+'<span class="v33label"><strong>'+t+'</strong><small>'+d+'</small></span><span class="v33chevron">›</span></button>').join('')+'</section>';
 bindSwitch55(host);
 for(const b of host.querySelectorAll('[data-hk60]'))b.onclick=()=>{const v=b.dataset.hk60;if(v==='supervision')return supervision();go(v)};
}
function renderOwnOrStudent55(host){
 const quote=host.querySelector('.v33quote')?.outerHTML||'';
 const m=mirror53(S);
 host.classList.add('v43home');host.innerHTML=homeMarkup55(m,quote,'Youssef',false);bindHome55(host,m,false);
}
async function enhanceHKHome53(host,run){
 if(!host)return;
 const quote=host.querySelector('.v33quote')?.outerHTML||'';
 if(!await isHK()){mirrorMode55=false;remote55=null;return}
 if(run!==homeGeneration53||!host.isConnected||currentView!=='home')return;
 const owner=cloudUser.uid;
 if(mirrorOwner55!==owner){mirrorOwner55=owner;ownHome53=false;remote55=null}
 if(ownHome53){mirrorMode55=false;ownHeader53(host);return}
 const target=readTarget(owner,...storage53());
 if(!target){mirrorMode55=false;ownHeader53(host);return}
 mirrorMode55=true;remote55=null;host.classList.add('v53mirror');host.innerHTML=switch53('student')+'<p>Chargement de la progression synchronisée…</p>';bindSwitch55(host);
 try{
 const r=await cloud.loadSupervision(target);
 if(run!==homeGeneration53||!host.isConnected||currentView!=='home'||cloudUser?.uid!==owner||!await isHK())return;
 if(!r.progress){host.innerHTML=switch53('student')+'<p>Aucune progression synchronisée.</p>';bindSwitch55(host);return}
 rememberTarget(owner,target,...storage53());remote55=r.progress;
 const m=mirror53(remote55);host.innerHTML=switch53('student')+homeMarkup55(m,quote,'Youssef',true)+'<section class="v33list"><button type="button" id="supervisor58" class="v33row">Supervision HK ›</button><button type="button" id="refresh58" class="v33row">Actualiser les données de Youssef</button><small>Dernière lecture synchronisée : '+esc(new Date().toLocaleString('fr-CH'))+'</small></section>';bindSwitch55(host);bindHome55(host,m,true);host.querySelector('#supervisor58').onclick=()=>{mirrorMode55=false;supervision()};host.querySelector('#refresh58').onclick=()=>home();try{badge57()}catch{}
 }catch{if(run===homeGeneration53&&host.isConnected&&cloudUser?.uid===owner){host.innerHTML=switch53('student')+'<p>Impossible de charger la progression de Youssef.</p><button id="refresh55">Réessayer</button>';bindSwitch55(host);host.querySelector('#refresh55').onclick=()=>home()}}
}
let mirrorDate57=new Date(),mirrorAgendaMode57='week',mirrorFilter57='all';
function mirrorAgenda57(container,m){
 container.innerHTML=agendaMarkup57(m.events,mirrorDate57,mirrorAgendaMode57,mirrorFilter57,true);
 for(const b of container.querySelectorAll('[data-agenda-action57]'))b.onclick=()=>{
  const a=b.dataset.agendaAction57;
  if(a==='a29Shift(-1)'||a==='a29Shift(1)'){const n=a==='a29Shift(-1)'?-1:1;mirrorDate57=mirrorAgendaMode57==='month'?new Date(mirrorDate57.getFullYear(),mirrorDate57.getMonth()+n,1,12):a29Add(mirrorDate57,n*7);return mirrorAgenda57(container,m)}
  const mode=a.match(/^a29SetMode\('(week|month)'\)$/);if(mode){mirrorAgendaMode57=mode[1];return mirrorAgenda57(container,m)}
  const choose=a.match(/^a29Choose\('(\d{4}-\d{2}-\d{2})'(,false)?\)$/);if(choose){mirrorDate57=a29Parse(choose[1]);mirrorAgendaMode57='week';if(choose[2])mirrorFilter57='all';return mirrorAgenda57(container,m)}
  const filter=a.match(/^a41SetFilter\('(all|exams|revision|work)'\)$/);if(filter){mirrorFilter57=filter[1];return mirrorAgenda57(container,m)}
  if(a==='a30Show(this.dataset.id,this.dataset.day)'||a==='open47(this.dataset.id)'){const x=m.events.find(r=>r.id===b.dataset.id);if(x)mirrorEvent57(container,x,b.dataset.day||x.data.date);return}
  if(a==='a40OpenPlan()'){const d=container.querySelector('#a30dialog'),body=container.querySelector('#a30body');body.innerHTML='<div class="a29top"><h3>Mon planning de réussite</h3><button type="button" data-close57>×</button></div>'+a41PlanList(m.events.filter(x=>x.data.planSource&&x.data.status!=='Annulé'));body.querySelector('[data-close57]').onclick=()=>d.close();d.showModal()}
 };
}
function mirrorEvent57(container,x,day){
 const d=x.data,dialog=container.querySelector('#a30dialog'),body=container.querySelector('#a30body');
 const item=(l,v)=>v?'<div class="a30item"><small>'+esc(l)+'</small><div>'+esc(v)+'</div></div>':'';
 body.innerHTML='<div class="a29top"><small>Détails de l’événement · Lecture seule</small><button type="button" data-close57 aria-label="Fermer">×</button></div><div class="a30heading" style="border-left:5px solid '+a29Color(d.kind)+'"><h2>'+esc(d.title)+'</h2><small>'+esc(d.kind)+'</small></div>'+item('Demandé par',d.request47)+item('Date limite',date55(d.deadline48))+item('Commentaire',d.comment47)+item('Date',date55(day))+item('Horaire',d.allDay?'Journée entière':(d.time||'Heure non précisée')+(d.endTime?' – '+d.endTime:''))+item('Date de fin',date55(d.endDate))+item('Lieu',d.location)+item('Statut',d.status||'Prévu')+item('Rappel',d.reminder?d.reminder+' min avant':'')+item('Supports',a41Support(d))+item('Description',d.description)+'<div class="a30actions"><button type="button" data-close57>Fermer</button></div>';
 for(const b of body.querySelectorAll('[data-close57]'))b.onclick=()=>dialog.close();dialog.showModal();dialog.scrollTop=0;
}
function notices57(){
 if(!mirrorMode55||!remote55||cloudUser?.uid!==mirrorOwner55||!cloudReady||!cloudAuthorized)return [];
 const m=mirror53(remote55),today=a29ISO(new Date());return pedagogicalNotices57(m,remote55,today,examStatus54(m.events,m.grades,today));
}
function badge57(){const b=document.getElementById('bell57');if(!b)return;const list=notices57();b.querySelector('b').textContent=String(list.filter(x=>x.priority).length||'');b.onclick=showNotices57}
function showNotices57(){
 if(!mirrorMode55||cloudUser?.uid!==mirrorOwner55||!cloudReady||!cloudAuthorized)return;
 const list=notices57();let box=document.getElementById('box57');if(!box){box=document.createElement('dialog');box.id='box57';document.body.append(box)}
 box.innerHTML='<div class="a29top"><strong>Notifications · Youssef</strong><button type="button" id="close57">×</button></div><p><small>Rappels et activités pédagogiques synchronisés. La lecture et les alertes de son appareil restent personnelles.</small></p>'+(list.length?list.map((x,i)=>'<button class="item" data-notice57="'+i+'"><strong>'+esc(x.title)+'</strong><small>'+esc(x.body)+(x.date?' · '+esc(date55(x.date)):'')+'</small></button>').join(''):'<p>Aucun rappel ou événement récent.</p>');
 box.querySelector('#close57').onclick=()=>box.close();
 for(const b of box.querySelectorAll('[data-notice57]'))b.onclick=()=>{const n=list[Number(b.dataset.notice57)];box.close();if(n){if(n.view==='agenda'&&n.date){mirrorDate57=a29Parse(n.date);mirrorAgendaMode57='week'}mirrorPage55(n.view)}};
 if(!box.open)box.showModal();
}
let flashFilter59='all',flashIndex59=0,flashFlip59=false;
function mirrorQuestions59(body,progress){
 const all=studentView58.latestRows(progress.v28Records?.aiQuestions).filter(x=>typeof x.data.question==='string').sort((a,b)=>String(b.data.lastAt||b.at).localeCompare(String(a.data.lastAt||a.at))),themes=[...new Set(all.map(x=>String(x.data.theme||'Autre')))].sort();
 body.innerHTML='<h2>Historique des questions IA</h2><section class="v34summary"><div><strong>'+all.length+'</strong><small>Questions uniques</small></div><div><strong>'+themes.length+'</strong><small>Thèmes explorés</small></div></section><section class="v33list v34filters"><label>Rechercher<input id="question59search" placeholder="Rechercher une question…"></label><label>Thème<select id="question59theme"><option value="">Tous les thèmes</option>'+themes.map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('')+'</select></label></section><section class="v33list" id="questions59list"></section><small>Questions enregistrées depuis APS Study uniquement. Les conversations ChatGPT et les paramètres personnels ne sont pas accessibles.</small>';
 const search=body.querySelector('#question59search'),theme=body.querySelector('#question59theme'),list=body.querySelector('#questions59list');
 const render=()=>{const q=search.value.trim().toLocaleLowerCase('fr'),t=theme.value;list.innerHTML=all.filter(x=>(!t||String(x.data.theme||'Autre')===t)&&(!q||x.data.question.toLocaleLowerCase('fr').includes(q))).map(x=>'<article class="v34record"><small>'+esc(x.data.theme||'Autre')+' · '+esc(new Date(x.data.lastAt||x.at).toLocaleString('fr-CH'))+'</small><p>'+esc(x.data.question)+'</p></article>').join('')||'<p>Aucune question enregistrée.</p>'};
 search.oninput=render;theme.onchange=render;render();
}
function mirrorFlash59(body){body.innerHTML=flashMarkup59(flashFilter59,flashIndex59,flashFlip59);bindFlash59(body,flashFilter59,v=>{flashFilter59=v;flashIndex59=0;flashFlip59=false;mirrorFlash59(body)},()=>{flashFlip59=!flashFlip59;mirrorFlash59(body)},()=>{flashIndex59++;flashFlip59=false;mirrorFlash59(body)})}
function mirrorRelease59(body){body.innerHTML='<h2>Nouveautés et historique</h2><section class="v33list" id="release59"><p>Chargement…</p></section>';const list=body.querySelector('#release59');fetch(new URL('release-history.json',location.href),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(rows=>{if(!list.isConnected)return;list.innerHTML=rows.slice().sort((a,b)=>b.release-a.release).map(r=>'<details><summary>V'+esc(String(r.release))+' · '+esc(r.origin||'')+' · '+esc(r.title)+'</summary><p>'+esc(date55(r.date))+'</p><ul>'+r.items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>').join('')}).catch(()=>{if(list.isConnected)list.textContent='Historique indisponible.'})}
function mirrorRevisionMenu59(body,title,rows){
 body.innerHTML='<h2>'+esc(title)+'</h2><div class="panel menu-list">'+rows.map(([v,t,d])=>revisionBlock(v,t,d).replaceAll('onclick=','data-route59=')).join('')+'</div>';
 for(const b of body.querySelectorAll('[data-route59]'))b.onclick=()=>{const m=b.dataset.route59.match(/^go\('([A-Za-z0-9]+)'\)$/);if(m&&rows.some(r=>r[0]===m[1]))mirrorPage55(m[1])};
}
function mirrorHistory59(body,progress,errors=false){
 const rows=Array.isArray(progress.history)?progress.history:[],answers=Array.isArray(progress.answers)?progress.answers:[];
 if(errors){const bad=answers.filter(x=>x.ok===false).slice().reverse();body.innerHTML='<h2>Mes erreurs</h2><section class="v33list">'+(bad.map(x=>{const q=findQuestion(x);return '<details class="v32task"><summary>'+esc(q?.q||q?.question||'Question enregistrée')+'</summary><p>'+esc(D.topics[x.t]||'')+'</p><small>Réponse incorrecte enregistrée</small></details>'}).join('')||'<p>Aucune erreur enregistrée.</p>')+'</section>';return}
 body.innerHTML='<h2>Historique des QCM</h2><section class="v33list">'+(rows.slice().reverse().map(x=>'<div class="v33row"><span class="v33label"><strong>'+esc(x.title||'Session QCM')+'</strong><small>'+esc(date55(String(x.date||'').slice(0,10)))+'</small></span><strong>'+esc(String(x.score??'—')+'/'+String(x.total??'—'))+'</strong></div>').join('')||'<p>Aucune session enregistrée.</p>')+'</section>'
}
function mirrorPage55(view,refresh=true){
 if(!mirrorMode55||cloudUser?.uid!==mirrorOwner55||!cloudReady||!cloudAuthorized){mirrorMode55=false;remote55=null;return originalGo55('home')}
 if(view==='home')return originalGo55('home');
 const app=document.getElementById('app');if(!app)return;
 const title={agenda:'Agenda',bilan:'Résultats',tasks33:'Mes tâches',digital33:'Intelligence artificielle',formation:'Ma formation',goals33:'Mes objectifs',vacances:'Vacances',review33:'Mon bilan',current:'Aujourd’hui',late:'À rattraper',missing:'Manquants',study:'Étudier',more:'Plus',stats49:'Mon organisation',backup:'Compte et sauvegarde',aiHistory34:'Historique des questions',courses:'Cours et ressources',flash:'Flashcards',releaseHistory39:'À propos · Versions'}[view]||'Suivi';
 currentView='mirror55:'+view;navUpdate(['agenda','bilan','study','more'].includes(view)?view:['stats49','backup','aiHistory34','courses','flash','releaseHistory39'].includes(view)?'more':['revise','reviseFull','reviseExpress','reviseTools','setup','tests','errors','history'].includes(view)?'study':'home');
 app.innerHTML='<div class="v33wrap v33dashboard v53mirror">'+switch53('student')+'<small>Youssef · Lecture seule</small><div id="mirror55page"></div></div>';bindSwitch55(app);
 const body=app.querySelector('#mirror55page');
 if(refresh){const owner=mirrorOwner55,target=readTarget(owner,...storage53());if(target)cloud.loadSupervision(target).then(async r=>{if(r.progress&&mirrorMode55&&cloudUser?.uid===owner&&currentView==='mirror55:'+view&&body.isConnected&&!body.querySelector('dialog[open]')&&!body.contains?.(document.activeElement)&&await isHK()){remote55=r.progress;mirrorPage55(view,false)}}).catch(()=>{})}
 if(!remote55){body.textContent='Progression indisponible. Retour à l’accueil pour actualiser.';return}
 const m=mirror53(remote55);try{badge57()}catch{}
 if(view==='agenda'){mirrorAgenda57(body,m);return}
 if(view==='courses'){body.innerHTML=coursesMarkup59();return}
 if(view==='flash'){mirrorFlash59(body);return}
 if(view==='aiHistory34'){mirrorQuestions59(body,remote55);return}
 if(view==='releaseHistory39'){mirrorRelease59(body);return}
 if(view==='history'||view==='errors'){mirrorHistory59(body,remote55,view==='errors');return}
 if(view==='revise'){mirrorRevisionMenu59(body,'Réviser',[['reviseFull','Révision complète','Modules et chapitres'],['reviseExpress','Révision express','Préparation ciblée'],['reviseTools','Outils complémentaires','Progression et ressources']]);return}
 if(view==='reviseFull'||view==='reviseExpress'){mirrorRevisionMenu59(body,view==='reviseFull'?'Révision complète':'Révision express',[['courses','Cours et ressources','Supports APS 1 et APS 3'],['flash','Flashcards','Consulter les cartes'],['history','Historique QCM','Résultats synchronisés']]);return}
 if(view==='reviseTools'||view==='setup'||view==='tests'){body.innerHTML=resultsBody55(m.events,m.grades,remote55,'practice',false);return}
 if(view==='bilan'){body.innerHTML=resultsBody55(m.events,m.grades,remote55,mirrorTab55,false);for(const b of body.querySelectorAll('[data-results55]'))b.onclick=()=>{mirrorTab55=b.dataset.results55;mirrorPage55('bilan',false)};return}
 let content='';
 if(view==='tasks33')content=m.groups.map(g=>'<details class="v33list"><summary>'+esc(g.title)+' · '+g.done+'/'+g.total+'</summary>'+g.tasks.map(taskDetail61).join('')+'</details>').join('')+'<h3>Tâches de l’agenda</h3><section class="v33list">'+items53(m.priorities.filter(x=>x.i===undefined))+'</section>';
 else if(view==='digital33')content='<section class="v33list">'+aiMarkup53(m,true)+'</section>';
 else if(['current','late','missing'].includes(view))content='<section class="v33list">'+items53(m[view])+'</section>';
 else if(view==='formation'){const f=m.formation;content='<section class="v33list">'+[['name','Formation'],['school','Établissement'],['location','Lieu'],['start','Début'],['end','Fin'],['schedule','Horaires'],['program','Programme'],['objectives','Objectifs'],['documents','Documents'],['evaluation','Évaluation']].map(([k,l])=>'<div class="v33row"><span class="v33label"><strong>'+l+'</strong><small>'+esc(f[k]||'À renseigner')+'</small></span></div>').join('')+'</section>'}
 else if(view==='goals33')content='<section class="v33list"><p>Objectif quotidien : '+esc(m.goal.goal||45)+' min de QCM</p>'+Object.entries(m.weeklyGoals).filter(([k,v])=>Number.isFinite(v)).map(([k,v])=>'<p>'+esc(k)+' · '+v+' min</p>').join('')+'</section>';
 else if(view==='vacances')content='<section class="v33list"><p>'+esc(m.vacation.start||'Dates à renseigner')+' — '+esc(m.vacation.end||'')+'</p></section>';
 else if(view==='study'){body.innerHTML=studyMarkup57([{id:'1',name:'APS 1'},{id:'3',name:'APS 3'},...m.modules]).replaceAll('onclick=','data-study57=');for(const b of body.querySelectorAll('[data-study57]'))b.onclick=()=>{const r=b.dataset.study57.match(/^go\('([A-Za-z0-9]+)'\)$/);if(r&&['revise','setup','tests','errors','reviseTools'].includes(r[1]))mirrorPage55(r[1])};return}
 else if(view==='review33')content=resultsBody55(m.events,m.grades,remote55,'practice',false);
 else if(view==='backup')content='<section class="v33list"><div class="v33row"><span class="v33label"><strong>Progression synchronisée</strong><small>Lecture Firebase du profil Youssef</small></span></div><div class="v33row"><span class="v33label"><strong>Sessions QCM</strong><small>'+esc(String(remote55.history?.length||0))+' enregistrées</small></span></div><div class="v33row"><span class="v33label"><strong>Épreuves et notes</strong><small>'+esc(String(m.grades.length))+' note(s) enregistrée(s)</small></span></div></section><p><small>Le compte Google, les sauvegardes locales et les réglages de Youssef ne peuvent pas être modifiés depuis cet espace.</small></p>';
 else if(view==='stats49'){const total=m.groups.reduce((a,g)=>a+g.total,0),done=m.groups.reduce((a,g)=>a+g.done,0);content='<section class="v33grid"><div class="v33tile"><small>Tâches terminées</small><strong>'+done+'/'+total+'</strong></div><div class="v33tile"><small>À rattraper</small><strong>'+m.late.length+'</strong></div><div class="v33tile"><small>QCM enregistrés</small><strong>'+esc(String(remote55.history?.length||0))+'</strong></div></section><h3>Priorités</h3><section class="v33list">'+items53(priorities51(m.priorities,a29ISO(new Date())))+'</section>'}
 else if(view==='more')content='<section class="v33list"><button id="supervision55" class="v33row">Supervision HK ›</button></section>'+moreMarkup57().replaceAll('onclick=','data-more57=').split('<details class="panel"><summary>Détail des corrections')[0];
 body.innerHTML='<h2>'+esc(title)+'</h2>'+content;
 for(const b of body.querySelectorAll('[data-more57]')){const page=b.dataset.page;b.onclick=()=>{if(page==='notify')showNotices57();else mirrorPage55(page)}}
 const sup=body.querySelector('#supervision55');if(sup)sup.onclick=()=>{mirrorMode55=false;supervision()};
}
home=function(){const result=originalHome(),host=document.querySelector('#app .v33dashboard'),run=++homeGeneration53;if(host){try{renderOwnOrStudent55(host)}catch{}enhanceHKHome53(host,run).catch(()=>{})}return result};
go=function(view,...args){
 if(mirrorMode55&&cloudUser?.uid===mirrorOwner55&&view!=='home')return mirrorPage55(view);
 const result=originalGo55(view,...args);
 if(['agenda','bilan','study','more'].includes(view)){const app=document.getElementById('app'),owner=cloudUser?.uid;isHK().then(ok=>{if(!ok||mirrorMode55||currentView!==view||cloudUser?.uid!==owner||!app?.isConnected||app.querySelector('#v53ownhome'))return;const sw=document.createElement('div');sw.innerHTML=switch53('own');app.prepend(sw);bindSwitch55(app)}).catch(()=>{})}
 return result;
};
if(currentView==='home'&&cloudReady){const host=document.querySelector('#app .v33dashboard'),run=++homeGeneration53;if(host){renderOwnOrStudent55(host);enhanceHKHome53(host,run).catch(()=>{})}}
