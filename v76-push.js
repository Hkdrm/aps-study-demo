/* V76 — Notifications iPhone : installation, activation par appareil, réglages par compte.
   Aucune clé secrète ici. L'envoi est fait par le robot GitHub (tools/push76-send.mjs). */
(()=>{
'use strict';
const VAPID='BHKROG3Wqqlp27ATnZVQdP_sYIl_PkTJkjggyQGPOghQWov4JRoD-mMyezAn0E8Hud-jbrZoXQZS5vriIsG9PPw';
// cloud / cloudUser / cloudAuthorized sont des variables globales d'index.html (portée lexicale partagée).
const C=()=>{try{return cloudReady&&cloudAuthorized&&cloudUser?.uid?cloud:null}catch{return null}};
const KEY_DEVICE='aps-push76-device';
const ua=navigator.userAgent||'';
const ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const supported=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
function deviceId(){let id='';try{id=localStorage.getItem(KEY_DEVICE)||''}catch{}if(!/^[a-z0-9-]{8,40}$/.test(id)){id=(crypto.randomUUID?.()||String(Date.now())+Math.random().toString(16).slice(2)).toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,36);try{localStorage.setItem(KEY_DEVICE,id)}catch{}}return id}
function label(){return ios?(/iPad/.test(ua)?'iPad':'iPhone'):/Android/.test(ua)?'Android':'Ordinateur'}
const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
async function registration(){return navigator.serviceWorker.register('./sw76.js',{scope:'./'})}
/** État lisible pour l'écran Notifications. */
async function status(){
  if(ios&&!standalone())return {state:'install',text:'Ajoute d’abord APS Study à l’écran d’accueil'};
  if(!supported())return {state:'unsupported',text:'Ce navigateur ne reçoit pas les notifications'};
  if(Notification.permission==='denied')return {state:'denied',text:'Refusées dans les réglages de l’appareil'};
  const reg=await navigator.serviceWorker.getRegistration('./');const sub=await reg?.pushManager.getSubscription();
  return sub&&Notification.permission==='granted'?{state:'on',text:'Activées sur cet '+label()}:{state:'off',text:'Désactivées sur cet '+label()};
}
/** À appeler uniquement depuis un geste (toucher un bouton), sinon iOS refuse. */
async function enable(){
  if(!C()?.savePushDevice76)throw Error('Connexion requise');
  if(ios&&!standalone())throw Error('Ajoute d’abord APS Study à l’écran d’accueil');
  if(!supported())throw Error('Notifications non disponibles sur ce navigateur');
  const perm=await Notification.requestPermission();
  if(perm!=='granted')throw Error('Autorisation refusée');
  const reg=await registration();await navigator.serviceWorker.ready;
  const sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(VAPID)});
  await C().savePushDevice76(deviceId(),sub.toJSON(),label());
  return status();
}
async function disable(){
  const reg=await navigator.serviceWorker?.getRegistration('./');const sub=await reg?.pushManager.getSubscription();
  try{await sub?.unsubscribe()}catch{}
  if(C()?.deletePushDevice76)await C().deletePushDevice76(deviceId());
  return status();
}
/** Notification locale immédiate : vérifie l'autorisation et l'affichage, sans serveur. */
async function test(){const reg=await registration();await reg.showNotification('APS Study',{body:'Les notifications fonctionnent sur cet '+label()+'.',tag:'test76',icon:'./icon76-192.png'})}
async function loadPrefs(){return C()?.loadNotifyPrefs76?C().loadNotifyPrefs76():null}
async function savePrefs(p){if(!C()?.saveNotifyPrefs76)throw Error('Connexion requise');return C().saveNotifyPrefs76(p)}
// Ouverture depuis une notification : ?v=agenda&id=… ou message du service worker.
function openFrom(href){try{const u=new URL(href,location.href),v=u.searchParams.get('v'),id=u.searchParams.get('id');if(!v||!/^[a-z0-9]{2,20}$/i.test(v)||typeof window.go!=='function')return false;window.go(v);if(v==='agenda'&&id&&typeof window.open47==='function')window.open47(id);return true}catch{return false}}
navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.aps76==='open')openFrom(e.data.url)});
if(new URLSearchParams(location.search).has('v')){let tries=0;const t=setInterval(()=>{if(openFrom(location.href)||++tries>40){clearInterval(t);history.replaceState(null,'',location.pathname)}},250)}
// Garde l'abonnement à jour si l'appareil l'a déjà autorisé (sans redemander).
addEventListener('load',()=>{if(supported()&&Notification.permission==='granted')registration().catch(()=>{})});
// ——— Écran Plus › Notifications ———
let lastStatus=null;try{lastStatus=JSON.parse(localStorage.getItem('aps-push76-status')||'null')}catch{}
const remember=st=>{lastStatus=st;try{localStorage.setItem('aps-push76-status',JSON.stringify(st))}catch{}return st};
function cachedText(){return lastStatus?.state==='on'?'Activées':lastStatus?'Désactivées':''}
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LEADS=[[10,'10 min avant'],[15,'15 min avant'],[30,'30 min avant'],[60,'1 h avant'],[120,'2 h avant'],[1440,'La veille']];
const SW=[['tasks','Tâches à venir','Rappel avant chaque tâche de l’agenda'],['morning','Récap du matin','Ma journée, à l’heure choisie'],['exams','Examens et évaluations','7 jours avant, la veille et le matin même'],['assigned','Nouvelle tâche de HK','Quand une tâche t’est assignée'],['pending','Tâches à renseigner','À 20 h, si une tâche passée reste « Prévu »'],['versions','Nouvelle version','Quand une mise à jour d’APS Study est publiée']];
let prefs=null,busy=false,msg='';
function render(st){
  const app=document.getElementById('app');if(!app||currentView!=='notify76')return;
  const p=prefs,dis=!p?' disabled':'';
  let top='<section class="panel v76status"><span class="v76dot '+E(st.state)+'"></span><span class="v33label"><strong>'+E(st.text)+'</strong>';
  if(st.state==='install')top+='<small>Dans Safari : bouton Partager, puis « Sur l’écran d’accueil ». Ouvre ensuite APS Study depuis la nouvelle icône.</small>';
  if(st.state==='denied')top+='<small>Réglages de l’iPhone › Notifications › APS Study › Autoriser.</small>';
  top+='</span></section><section class="v33list">';
  if(st.state==='off')top+='<button class="v33row v76cta" data-a="enable"'+(busy?' disabled':'')+'>Activer sur cet appareil</button>';
  if(st.state==='on')top+='<button class="v33row v76cta" data-a="test">Envoyer une notification de test</button><button class="v33row v76cta v76muted" data-a="disable">Désactiver sur cet appareil</button>';
  top+='</section>'+(msg?'<p class="v76msg">'+E(msg)+'</p>':'');
  let rows='<h3>Recevoir</h3><section class="v33list">';
  for(const [k,t,sub] of SW){rows+='<label class="v33row"><span class="v33label"><strong>'+t+'</strong><small>'+sub+'</small></span><input type="checkbox" role="switch" class="v76sw" data-k="'+k+'"'+(p?.[k]?' checked':'')+dis+'></label>';
    if(k==='tasks')rows+='<label class="v33row"><span class="v33label"><strong>Moment du rappel</strong></span><select data-k="lead"'+dis+'>'+LEADS.map(([v,l])=>'<option value="'+v+'"'+(p?.lead===v?' selected':'')+'>'+l+'</option>').join('')+'</select></label>';
    if(k==='morning')rows+='<label class="v33row"><span class="v33label"><strong>Heure du récap</strong></span><input type="time" data-k="morningAt" value="'+E(p?.morningAt||'07:30')+'"'+dis+'></label>'}
  rows+='</section><h3>Calme</h3><section class="v33list"><label class="v33row"><span class="v33label"><strong>Heures de silence</strong><small>'+(p?.quiet?'Les rappels sont reportés à la fin de la plage':'Désactivé : notifications 24 h sur 24')+'</small></span><input type="checkbox" role="switch" class="v76sw" data-k="quiet"'+(p?.quiet?' checked':'')+dis+'></label>'+(p?.quiet?'<label class="v33row"><span class="v33label"><strong>De</strong></span><input type="time" data-k="quietFrom" value="'+E(p.quietFrom)+'"'+dis+'></label><label class="v33row"><span class="v33label"><strong>À</strong></span><input type="time" data-k="quietTo" value="'+E(p.quietTo)+'"'+dis+'></label>':'')+'</section>';
  rows+='<p class="v76foot">Les réglages suivent ton compte sur tous tes appareils. Toutes les notifications restent aussi dans la cloche. Envoi gratuit, avec un retard possible de quelques minutes.</p>';
  v33Shell('Notifications',top+rows,'more');
  const wrap=app.querySelector('.v33wrap');
  wrap.onclick=async e=>{const b=e.target.closest('button[data-a]');if(!b||busy)return;busy=true;msg='';
    try{const a=b.dataset.a;if(a==='enable'){remember(await enable());msg='Notifications activées.'}else if(a==='disable'){remember(await disable());msg='Désactivées sur cet appareil.'}else if(a==='test'){await test();msg='Notification de test envoyée.'}}
    catch(err){msg=err?.message||'Action impossible.'}busy=false;render(lastStatus||st)};
  wrap.onchange=async e=>{const k=e.target.dataset.k;if(!k||!prefs)return;const next={...prefs,[k]:e.target.type==='checkbox'?e.target.checked:k==='lead'?Number(e.target.value):e.target.value};
    try{prefs=await savePrefs(next);msg=''}catch(err){msg='Réglage non enregistré : '+(err?.message||'erreur')}render(lastStatus||st)};
}
async function view(){
  try{currentView='notify76'}catch{}
  msg='';render(lastStatus||{state:'off',text:'Vérification…'});
  const st=remember(await status().catch(()=>({state:'unsupported',text:'Notifications non disponibles'})));
  try{prefs=await loadPrefs()}catch{prefs=null;msg='Réglages indisponibles hors connexion.'}
  render(st);
}
window.v76NotifyView=view;
const css=document.createElement('style');css.textContent='.v76val{color:var(--v33sub);font-size:14px;white-space:nowrap}.v76me{display:flex;align-items:center;gap:12px}.v76av{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#5ac8fa,#0a84ff);color:#fff;font-size:20px;font-weight:600}.v33icon.gray{background:#8e8e93}.v76status{display:flex;gap:12px;align-items:center}.v76dot{flex:none;width:10px;height:10px;border-radius:50%;background:#8e8e93}.v76dot.on{background:#30d158}.v76dot.denied,.v76dot.unsupported{background:#ff453a}.v76dot.install{background:#ff9f0a}.v76cta{justify-content:center;color:#0a84ff;font-weight:600}.v76muted{color:var(--v33sub);font-weight:400}.v76msg,.v76foot{margin:0 4px;font-size:12px;color:var(--v33sub)}.v76sw{appearance:none;-webkit-appearance:none;flex:none;width:51px;height:31px;border-radius:999px;background:rgba(120,120,128,.32)!important;position:relative;transition:background .2s;margin:0;cursor:pointer}.v76sw::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.2);transition:transform .2s}.v76sw:checked,.v33row input.v76sw:checked{background:#30d158!important;border:0}.v33row input.v76sw{border:0;padding:0;min-height:0}.v76sw:checked::after{transform:translateX(20px)}.v76sw:disabled{opacity:.5}@media (prefers-reduced-motion:reduce){.v76sw,.v76sw::after{transition:none}}';document.head.append(css);
window.apsPush76=Object.freeze({status,enable,disable,test,loadPrefs,savePrefs,standalone,ios,cachedText});
})();
