// V76 — Robot d'envoi des notifications iPhone, lancé par GitHub Actions (.github/workflows/push76.yml).
// Gratuit : Firebase reste en formule Spark (aucune Cloud Function), l'envoi passe par le standard Web Push.
// Secrets attendus (Settings > Secrets and variables > Actions du dépôt) :
//   FIREBASE_SERVICE_ACCOUNT  JSON complet de la clé de service Firebase (jamais dans le code)
//   VAPID_PRIVATE_KEY         clé privée Web Push (la clé publique est dans v76-push-config.mjs)
// Option : DRY_RUN=1 pour tout calculer sans rien envoyer ni écrire.
import {initializeApp,cert} from 'firebase-admin/app';
import {getFirestore,FieldValue} from 'firebase-admin/firestore';
import * as webpush from 'web-push';
import {VAPID_PUBLIC76} from '../v76-push-config.mjs';
import {run76} from './push76-core.mjs';

const need=k=>{const v=process.env[k];if(!v){console.error('Secret manquant : '+k);process.exit(1)}return v};
webpush.setVapidDetails('https://ratpi007.github.io/aps-study-demo/',VAPID_PUBLIC76,need('VAPID_PRIVATE_KEY'));
initializeApp({credential:cert(JSON.parse(need('FIREBASE_SERVICE_ACCOUNT')))});
const result=await run76({
  db:getFirestore(),
  now:Date.now(),
  window:Number(process.env.WINDOW_MIN||20)*60000,
  dry:process.env.DRY_RUN==='1',
  stamp:()=>FieldValue.serverTimestamp(),
  send:(sub,m)=>webpush.sendNotification(sub,JSON.stringify(m),{TTL:3600,urgency:'high',topic:m.key.replace(/[^A-Za-z0-9_-]/g,'').slice(-32)})
});
if(result.failed&&!result.total)process.exitCode=1;
