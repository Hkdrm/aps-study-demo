// Remember only an identifier after a successful Firestore read, scoped to the HK account.
const legacyKey='aps-supervision-target-v52';
const key=owner=>'aps-supervision-target-v53:'+owner;
function tryGet(storage,k){try{return storage?.getItem(k)||''}catch{return ''}}
function trySet(storage,k,value){try{if(!storage)return false;storage.setItem(k,value);return storage.getItem(k)===value}catch{return false}}
function tryRemove(storage,k){try{storage?.removeItem(k)}catch{}}
function valid(value){return typeof value==='string'&&value.trim().length>0&&value.length<=128&&!value.includes('/');}
export function readTarget(owner,persistent,session){
 if(!owner)return '';
 for(const value of [tryGet(persistent,key(owner)),tryGet(session,key(owner)),tryGet(session,legacyKey)])if(valid(value))return value.trim();
 return '';
}
export function rememberTarget(owner,target,persistent,session){
 if(!owner||!valid(target))return false;
 target=target.trim();
 if(trySet(persistent,key(owner),target)){
   tryRemove(session,key(owner));tryRemove(session,legacyKey);return true;
 }
 trySet(session,key(owner),target);tryRemove(session,legacyKey);return false;
}
export function forgetTarget(owner,persistent,session){
 if(!owner)return;tryRemove(persistent,key(owner));tryRemove(session,key(owner));tryRemove(session,legacyKey);
}
