import test from 'node:test';
import assert from 'node:assert/strict';
import {run76} from './push76-core.mjs';
import {zurichToUtc76} from '../v76-push-plan.mjs';
// Double minimal de Firestore Admin.
function fakeDb(store){
  const snap=(path)=>({exists:path in store,data:()=>store[path],ref:{delete:async()=>{delete store[path]}}});
  const docRef=path=>({get:async()=>snap(path),set:async v=>{store[path]=v},collection:n=>col(path+'/'+n)});
  const col=path=>({doc:id=>docRef(path+'/'+id),where:()=>({get:async()=>({docs:Object.keys(store).filter(k=>k.startsWith(path+'/')&&k.split('/').length===path.split('/').length+1).map(k=>({id:k.split('/').pop(),data:()=>store[k]}))})})});
  return {collection:col,collectionGroup:name=>({get:async()=>({docs:Object.keys(store).filter(k=>k.split('/').at(-2)===name).map(k=>{const parts=k.split('/');return {...snap(k),data:()=>store[k],ref:{delete:async()=>{delete store[k]},parent:{parent:{id:parts[parts.length-3]}}}}})})})};
}
const sub={endpoint:'https://web.push.apple.com/x',keys:{p256dh:'p',auth:'a'}};
const base=()=>({
  'users/u1/push76/d1':{subscription:sub},
  'users/u1/progress/production':{progress:{v28Records:{events:[{id:'e1',rev:'r1',at:'2026-12-01',data:{title:'Révision',date:'2026-12-21',time:'14:00',status:'Prévu',kind:'Révision'}}]}}}
});
const now=zurichToUtc76('2026-12-21','13:05');
test('envoie une fois puis se souvient',async()=>{
  const store=base(),sent=[];
  const r=await run76({db:fakeDb(store),send:async(s,m)=>sent.push(m),now,window:20*60000,log:()=>{}});
  assert.equal(r.total,1);assert.equal(sent.length,1);assert.ok(store['users/u1/settings76/sent'].keys[sent[0].key]);
  await run76({db:fakeDb(store),send:async(s,m)=>sent.push(m),now:now+60000,window:20*60000,log:()=>{}});
  assert.equal(sent.length,1,'pas de doublon');
});
test('appareil expiré retiré, panne passagère réessayée',async()=>{
  let store=base();
  await run76({db:fakeDb(store),send:async()=>{throw {statusCode:410}},now,window:20*60000,log:()=>{}});
  assert.ok(!('users/u1/push76/d1' in store));
  store=base();
  const r=await run76({db:fakeDb(store),send:async()=>{throw {statusCode:500}},now,window:20*60000,log:()=>{}});
  assert.equal(r.failed,1);assert.deepEqual(store['users/u1/settings76/sent'].keys,{});
});
test('mode essai : rien envoyé, rien écrit',async()=>{
  const store=base();let n=0;
  const r=await run76({db:fakeDb(store),send:async()=>n++,now,window:20*60000,dry:true,log:()=>{}});
  assert.equal(n,0);assert.equal(r.total,1);assert.ok(!('users/u1/settings76/sent' in store));
});
test('réglages respectés (rappels de tâches coupés)',async()=>{
  const store={...base(),'users/u1/settings76/notifications':{tasks:false}};let n=0;
  await run76({db:fakeDb(store),send:async()=>n++,now,window:20*60000,log:()=>{}});
  assert.equal(n,0);
});
