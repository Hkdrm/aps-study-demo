/* V73. Shared notification migration and merge policy, browser + Firebase adapter. */
(()=>{
'use strict';
const migrationAt=Date.parse('2026-12-18T12:53:40Z'); // V72 production commit
const horizon=365*86400000;
function versionNotice(x){return x?.k===0||/^v\d+$/.test(String(x?.id||''))||x?.view==='releaseHistory39'}
function clean(x){return {id:String(x.id||'').slice(0,220),t:Number(x.t),title:String(x.title||'').slice(0,180),body:String(x.body||'').slice(0,350),view:String(x.view||'').slice(0,60),target:String(x.target||'').slice(0,220),day:String(x.day||'').slice(0,10),k:Number(x.k)||0,read:!!x.read}}
function merge(...sources){
 const map=new Map(),now=Date.now();
 for(const source of sources)for(const raw of Array.isArray(source)?source:[]){
  if(!raw||versionNotice(raw))continue;
  const x=clean(raw);
  if(!x.id||!Number.isFinite(x.t)||x.t<now-horizon||x.t>now+60000||versionNotice(x))continue;
  // Historical activity is retained, not treated as new. Active reminders have
  // their own tab and count; their archive never inflates the unread badge.
  x.read=x.read||x.t<=migrationAt||x.k===3;
  const old=map.get(x.id);
  map.set(x.id,old?{...old,read:old.read||x.read}:x)
 }
 return [...map.values()].sort((a,b)=>b.t-a.t||a.id.localeCompare(b.id));
}
globalThis.apsNoticePolicy73=Object.freeze({merge,migrationAt,versionNotice});
})();
