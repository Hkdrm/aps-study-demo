import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const realDate=Date, frozen=realDate.parse('2026-12-18T14:00:00Z');
class TestDate extends Date{constructor(...a){super(...(a.length?a:[frozen]))}static now(){return frozen}}
const store=new Map(),dialogs=[];
const oldAt=realDate.parse('2026-12-17T12:00:00Z'),after=realDate.parse('2026-12-18T13:05:00Z');
const item=(id,t,k=1,read=false)=>({id,t,k,read,title:id,body:'',view:'agenda'});
const historic=Array.from({length:50},(_,i)=>item('old-'+i,oldAt+i));
const versions=[item('v71',oldAt,0),{...item('v72',after,0),view:'releaseHistory39'},item('v73',after,0)];
const active=[item('rem72:active',after,3)];
const database=new Map([['HK',[...historic,...versions,...active]],['parent',[...historic,...versions,...active]],['student',[...historic,...versions,...active]]]);
function makeDialog(){return {open:false,innerHTML:'',close(){this.open=false},showModal(){this.open=true}}}
const mock={window:{},Date:TestDate,cloudReady:true,cloudAuthorized:true,cloudUser:{uid:'HK'},V32_GROUPS:[],
 document:{createElement(tag){const d=tag==='dialog'?makeDialog():{};if(tag==='dialog')dialogs.push(d);return d},head:{append(){}},body:{append(){}}},
 localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},
 esc:s=>String(s),a29ISO:d=>d.toISOString().slice(0,10),a29Add:(d,n)=>new TestDate(+d+n*86400000)};
vm.createContext(mock);
vm.runInContext(fs.readFileSync('v73-notice-policy.js','utf8'),mock);
const p=mock.apsNoticePolicy73;
assert.equal(p.merge(historic,versions,active).length,51);
assert.equal(p.merge(historic,versions,active).filter(x=>!x.read).length,0);
assert.equal(p.merge([item('new',after),item('qcm',after,4)]).filter(x=>!x.read).length,2);
assert.equal(p.merge([item('new',after,1,true)],[item('new',after)]).filter(x=>!x.read).length,0);
assert.equal(p.merge([item('expired',frozen-366*86400000)]).length,0);
assert.equal(p.merge(historic,historic).length,50);
assert.equal(p.merge([...versions]).length,0);
mock.cloud={async mergeNotices72(rows){const id=mock.cloudUser.uid;const merged=p.merge(database.get(id),rows);database.set(id,merged);return merged}};
vm.runInContext(fs.readFileSync('v72-notices.js','utf8'),mock);
const ui=mock.window.apsNotices72;
const flush=()=>new Promise(r=>setImmediate(r));
const badge={textContent:''};
const bell={id:'bell57',querySelector(){return badge},setAttribute(k,v){this[k]=v}};
const progress={v28Records:{events:[{id:'newTask',rev:'1',at:new realDate(after).toISOString(),data:{title:'Nouvelle tâche réelle',task47:true}}]},history:[]};
const blank={history:[]};
for(const id of ['HK','parent','student']){
 mock.cloudUser={uid:id};
 store.set('aps-notices72-'+id,JSON.stringify([...historic,...versions,...active]));
 ui.refresh(blank,active,bell,()=>{},active);await flush();
 assert.equal(badge.textContent,'',id+' archive counter');
 assert.equal(database.get(id).length,51,id+' retained historical records');
 ui.open();await flush();
 assert.match(dialogs[0].innerHTML,/Non lues \(0\)/);
 assert.match(dialogs[0].innerHTML,/Rappels \(1\)/);
 assert.doesNotMatch(dialogs[0].innerHTML,/v71|v72|v73/);
 dialogs[0].close();
}
mock.cloudUser={uid:'HK'};ui.refresh(progress,active,bell,()=>{},active);await flush();
assert.equal(badge.textContent,1);
ui.open();await flush();
dialogs[0].onclick({target:{closest:()=>({dataset:{a:'read'}})}});await flush();
assert.equal(badge.textContent,'');assert.equal(database.get('HK').filter(x=>!x.read).length,0);
dialogs[0].close();
mock.cloudUser={uid:'parent'};ui.refresh(progress,active,bell,()=>{},active);await flush();
assert.equal(badge.textContent,1,'read state remains separate');
assert.equal(database.get('parent').filter(x=>!x.read).length,1);
console.log('V73: 50 anciennes notifications classées lues, aucune annonce de version, rappels séparés, nouvelles actions non lues, synchronisation et lecture indépendante des trois profils : OK');
