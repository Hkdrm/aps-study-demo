// V52, test branch. Never copies remote progress into S or local progress.
// Identity check only controls navigation; Firestore rules are the authorization boundary.
import {supervisionSnapshot} from './v52-policy.mjs';
const HK_FINGERPRINT='7c477a93b45d63e4bf5496fca3321fa3fcc6b03b49c42d2ba9d6fb09746ee27e';
const hex = bytes => Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
async function isHK(){
  const id=cloudReady&&cloudAuthorized&&cloudUser?.uid;
  if(!id||!crypto.subtle)return false;
  const hash=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id)));
  return cloudReady&&cloudAuthorized&&cloudUser?.uid===id&&hash===HK_FINGERPRINT;
}
const targetKey='aps-supervision-target-v52';
function getTarget(){try{return sessionStorage.getItem(targetKey)||''}catch{return ''}}
function titleFor(id){const [i,j]=id.split('-').map(Number);return V32_GROUPS[i]?.[2]?.[j]?.split('|')[0]||null;}
function renderSnapshot(root,snap){
 const fmt=at=>new Date(at).toLocaleString('fr-CH');
 const time=ms=>Math.ceil(ms/3600000)+' h';
 root.innerHTML='<section class="v33grid"><div class="v33tile"><small>Tâches en retard</small><strong>'+snap.late.length+'</strong></div><div class="v33tile"><small>Critiques (48 h)</small><strong>'+snap.late.filter(r=>r.critical).length+'</strong></div><div class="v33tile"><small>QCM · 7 derniers jours</small><strong>'+snap.weeklySessions+'</strong></div><div class="v33tile"><small>Sessions enregistrées</small><strong>'+snap.sessions+'</strong></div></section><h3>Retards</h3><section class="v33list">'+(snap.late.map(r=>'<div class="v32task"><strong>'+esc(r.title)+'</strong><p>Depuis le '+esc(fmt(r.started))+' · '+(r.critical?'Critique':esc(time(r.remaining))+' restantes')+'</p></div>').join('')||'<p>Aucun retard issu des échéances enregistrées.</p>')+'</section><h3>Évolutions des tâches</h3><section class="v33list">'+(snap.history.slice(0,50).map(r=>'<div class="v32task"><strong>'+esc(r.title)+'</strong><p>'+esc(r.status)+' · '+esc(fmt(r.at))+(r.due?' · '+esc(r.due):'')+'</p></div>').join('')||'<p>Aucun historique de tâche.</p>')+'</section><small>Lecture seule. Les informations reflètent les dernières données synchronisées ; le journal actuel n’est pas inviolable.</small>';
}
async function supervision(){
 if(!await isHK())return;
 const owner=cloudUser.uid;
 v33Shell('Supervision HK','<button class="v33link" id="v52back">‹ Retour</button><section class="panel"><form id="v52targetform"><label>Identifiant Firebase de Youssef<input id="v52target" required autocomplete="off" spellcheck="false" maxlength="128"></label><button class="primary">Actualiser</button></form><small>Accès individuel en lecture seule. L’identifiant est conservé uniquement pour cette session de navigateur.</small></section><div id="v52report" role="status"></div>');
 const root=document.getElementById('v52report'), form=document.getElementById('v52targetform'), input=document.getElementById('v52target');
 document.getElementById('v52back').onclick=()=>go('more'); input.value=getTarget();
 let generation=0;
 async function fetchReport(){
   const n=++generation, target=input.value.trim();
   if(!await isHK()||cloudUser?.uid!==owner||!root.isConnected)return;
   root.textContent='Chargement…';
   try{
     const remote=await cloud.loadSupervision(target);
     if(n!==generation||!root.isConnected||!await isHK()||cloudUser?.uid!==owner)return;
     if(!remote.progress){root.textContent='Aucune progression enregistrée.';return}
     try{sessionStorage.setItem(targetKey,target)}catch{}
     renderSnapshot(root,supervisionSnapshot(remote.progress,Date.now(),titleFor));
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
   button.className='v33row'; button.textContent='Supervision HK ›';button.onclick=supervision;
   section.append(button);host.prepend(section);
 }).catch(()=>{});
};
