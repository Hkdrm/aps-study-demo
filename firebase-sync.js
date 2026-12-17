// Draft V4 adapter. Pass the exact Web configuration from Firebase console.
// No invitation secret or privileged credential is embedded in this module.
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,onAuthStateChanged,browserLocalPersistence,setPersistence} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,doc,getDocFromServer,setDoc,runTransaction,serverTimestamp,collection,getDocs,query,orderBy,limit,Timestamp,addDoc,where} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
export async function createSync(config) {
  const app=initializeApp(config), auth=getAuth(app), db=getFirestore(app);
  await setPersistence(auth,browserLocalPersistence);
  function uid(){if(!auth.currentUser) throw Error('Connexion requise');return auth.currentUser.uid;}
  function member(){return doc(db,'authorizedUsers',uid());}
  function progress(){return doc(db,'users',uid(),'progress','production');}
  return {
    observe: callback=>onAuthStateChanged(auth,callback),
    login:()=>signInWithPopup(auth,new GoogleAuthProvider()),
    logout:()=>signOut(auth),
    async authorized(){const snap=await getDocFromServer(member());return snap.exists()&&snap.data().active===true;},
    async redeem(code){
      code=code.trim();
      if(!code || code.length>128) throw Error('Code invalide');
      await setDoc(doc(db,'inviteAttempts',uid()),{code,at:serverTimestamp()});
      await setDoc(member(),{active:true});
    },
    async audit52(event){
      const actor=uid();
      const payload={eventId:event.id,type:event.type,taskKey:String(event.taskKey||'').slice(0,200),view:String(event.view||'').slice(0,80),detail:String(event.detail||'').slice(0,200),at:serverTimestamp()};
      await addDoc(collection(db,'users',actor,'audit52'),payload);
    },
    async loadAudit52(target){
      const owner=uid();
      const ref=collection(db,'users',target,'audit52'), cutoff=Timestamp.fromMillis(Date.now()-7*86400000);
      const [recent,weekly]=await Promise.all([getDocs(query(ref,orderBy('at','desc'),limit(300))),getDocs(query(ref,where('at','>=',cutoff),orderBy('at','desc')))]);
      if(uid()!==owner)throw Error('Compte modifié');
      const decode=snap=>[...new Map(snap.docs.map(x=>{const d=x.data();return [d.eventId,{...d,at:d.at?.toMillis?.()||0}]})).values()];
      return {recent:decode(recent),weekly:decode(weekly)};
    },
    async loadOverrides52(target=uid()){
      const owner=uid();
      const snap=await getDocs(query(collection(db,'users',target,'overrides52'),orderBy('at','desc'),limit(200)));
      if(uid()!==owner)throw Error('Compte modifié');
      return snap.docs.map(x=>({...x.data(),at:x.data().at?.toMillis?.()||0,expiresAt:x.data().expiresAt?.toMillis?.()||0}));
    },
    async grantOverride52(target,taskKey,reason,hours){
      if(![1,4,12,24].includes(hours)||!reason.trim()||reason.length>1000)throw Error('Dérogation invalide');
      await addDoc(collection(db,'users',target,'overrides52'),{taskKey,reason:reason.trim(),at:serverTimestamp(),expiresAt:Timestamp.fromMillis(Date.now()+hours*3600000-60000)});
    },
    async loadSupervision(target){
      const owner=uid();
      if(typeof target!=='string'||!target||target.length>128||target.includes('/'))throw Error('Compte invalide');
      const snap=await getDocFromServer(doc(db,'users',target,'progress','production'));
      if(uid()!==owner)throw Error('Compte modifié');
      return snap.exists()?{progress:snap.data().progress??null}:{progress:null};
    },
    async load(){
      const snap=await getDocFromServer(progress());
      return snap.exists()?snap.data():{version:0,progress:null};
    },
    async save(data,expectedVersion){
      const ref=progress();
      if(!Array.isArray(data?.history)||!Array.isArray(data?.answers)) throw Error('Données invalides');
      return runTransaction(db,async tx=>{
        const snap=await tx.get(ref), version=snap.exists()?snap.data().version:0;
        if(version!==expectedVersion) throw Error('Conflit : une autre sauvegarde existe. Exporter les données locales avant de restaurer.');
        tx.set(ref,{version:version+1,progress:data,updatedAt:serverTimestamp()});
        return version+1;
      });
    }
  };
}
