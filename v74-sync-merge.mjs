// Append-only progress reconciliation; no destructive replacement on concurrent writes.
export function fingerprint74(x){
 if(Array.isArray(x))return '['+x.map(fingerprint74).join(',')+']';
 if(x&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+fingerprint74(x[k])).join(',')+'}';
 return JSON.stringify(x);
}
export const equal74=(a,b)=>fingerprint74(a)===fingerprint74(b);
function union74(a=[],b=[]){
 if(!Array.isArray(a)||!Array.isArray(b))throw Error('Conflit non fusionnable : liste invalide');
 const out=a.slice(),counts=new Map(),seen=new Map();
 for(const x of a){const k=fingerprint74(x);counts.set(k,(counts.get(k)||0)+1);}
 for(const x of b){const k=fingerprint74(x),n=(seen.get(k)||0)+1;seen.set(k,n);if(n>(counts.get(k)||0))out.push(x);}
 return out;
}
function records74(a={},b={}){
 if(!a||!b||Array.isArray(a)||Array.isArray(b)||typeof a!=='object'||typeof b!=='object')throw Error('Conflit non fusionnable : révisions invalides');
 const out=Object.create(null);
 for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
  const records=union74(a[k],b[k]),seen=new Map();
  for(const row of records){
   if(!row||typeof row.id!=='string'||typeof row.rev!=='string')throw Error('Conflit non fusionnable : révision invalide');
   const id=JSON.stringify([row.id,row.rev]),prior=seen.get(id);
   if(prior&&!equal74(prior,row))throw Error('Conflit non fusionnable : révision divergente');
   seen.set(id,row);
  }
  out[k]=[...seen.values()];
 }
 return out;
}
function time74(a={},b={}){
 if(!a||!b||Array.isArray(a)||Array.isArray(b)||typeof a!=='object'||typeof b!=='object')throw Error('Conflit non fusionnable : temps QCM invalide');
 const out={...a};
 for(const [k,v] of Object.entries(b))out[k]=Math.max(out[k]||0,v);
 return out;
}
export function mergeProgress74(remote,local,valid){
 if(!local||!valid(local)||remote!==null&&!valid(remote))throw Error('Conflit non fusionnable : sauvegarde invalide');
 if(remote===null)return local;
 const keys=new Set([...Object.keys(remote),...Object.keys(local)]),out={...remote};
 for(const k of keys){
  if(k==='v28Records'){out[k]=records74(remote[k],local[k]);continue;}
  if(k==='qcmTimeByDay'){out[k]=time74(remote[k],local[k]);continue;}
  if(k==='history'||k==='answers'){out[k]=union74(remote[k],local[k]);continue;}
  if(!Object.hasOwn(remote,k)){Object.defineProperty(out,k,{value:local[k],enumerable:true,writable:true,configurable:true});continue;}
  if(Object.hasOwn(local,k)&&!equal74(remote[k],local[k]))throw Error('Conflit non fusionnable : champ inconnu');
 }
 if(!valid(out))throw Error('Conflit non fusionnable : résultat invalide');
 return out;
}
