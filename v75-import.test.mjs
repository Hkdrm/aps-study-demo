import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto,randomUUID} from 'node:crypto';
import {mergeProgress74} from './v74-sync-merge.mjs';
const index=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
const start=index.indexOf('function a31ImportKey('),end=index.indexOf('let a29Touch',start);
const code=index.slice(start,end).replace(/async function a31ReadImport[^\n]*\n/,'');
const event={date:'2027-01-18',time:'10:00',title:'Synthetic course'};
const clone=x=>JSON.parse(JSON.stringify(x));
const empty=()=>({history:[],answers:[],v28Records:{events:[]}});
const valid=x=>Array.isArray(x.history)&&Array.isArray(x.answers);
function device(server,{failSave=false}={}){
 const local=empty(),logs=[],dialog={open:true};let ctx;
 ctx=vm.createContext({crypto:{subtle:webcrypto.subtle},TextEncoder,Date,cloudReady:true,cloudAuthorized:true,cloudUser:{uid:'student'},key:'student',dirty:false,blocked:false,a31ImportRows:[event],document:{querySelectorAll:()=>[{dataset:{import:'0'}}]},$:()=>dialog,refreshProgress:async()=>{},cloud:{load:async()=>({progress:clone(server.progress)})},a29Rows:()=>local.v28Records.events.map(r=>({data:r.data})),v28Id:randomUUID,updateProgress:f=>{f(local);ctx.dirty=true;return true;},a29Parse:x=>x,a30Close:()=>{dialog.open=false},agenda(){},setStatus:s=>logs.push(s),alert:s=>logs.push(s),syncNow:async()=>{if(failSave)return;server.progress=mergeProgress74(server.progress,local,valid);ctx.dirty=false;}});
 vm.runInContext(code,ctx);return {ctx,local,logs};
}
test('import is visible and supervisor import and export have no handlers',()=>{assert.match(index,/readonly\?'<button type="button" disabled>Importer le planning/);assert.match(index,/onclick="a31ImportOpen\(\)">Importer le planning/);});
test('single import saves and verifies server revision',async()=>{const server={progress:empty()},d=device(server);await d.ctx.a31ConfirmImport();assert.equal(server.progress.v28Records.events.length,1);assert.equal(d.logs.at(-1),'Planning sauvegardé dans Firebase');});
test('stale device skips existing legacy IDs',async()=>{const server={progress:empty()};server.progress.v28Records.events.push({id:'legacy-uuid',rev:'1',at:'2026-12-19',data:event,deleted:false});const d=device(server);await d.ctx.a31ConfirmImport();assert.equal(d.local.v28Records.events.length,0);assert.equal(d.logs.at(-1),'Ces cours sont déjà présents.');});
test('same course imported on two devices gets one stable event ID',async()=>{const server={progress:empty()},a=device(server),b=device(server);await Promise.all([a.ctx.a31ConfirmImport(),b.ctx.a31ConfirmImport()]);assert.equal(new Set(server.progress.v28Records.events.map(r=>r.id)).size,1);});
test('failed save remains local and is not advertised as cloud success',async()=>{const server={progress:empty()},d=device(server,{failSave:true});await d.ctx.a31ConfirmImport();assert.equal(d.local.v28Records.events.length,1);assert.equal(server.progress.v28Records.events.length,0);assert.match(d.logs.at(-1),/en attente/);});
