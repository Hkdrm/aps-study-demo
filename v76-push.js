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
window.apsPush76=Object.freeze({status,enable,disable,test,loadPrefs,savePrefs,standalone,ios});
})();
