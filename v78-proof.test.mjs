import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const ctx={window:{},Date};vm.createContext(ctx);vm.runInContext(fs.readFileSync('v78-proof.js','utf8'),ctx);
const P=ctx.window.apsProof78,now=Date.parse('2026-12-19T20:00:00Z');
const t=(m,action,key='e:a')=>({id:m+action,rev:'r',at:new Date(now-m*60000).toISOString(),data:{key,action}});
const task={task47:true,request47:'Karim',title:'Fiche',status:'Prévu',date:'2026-12-20',allDay:true};
const long='Relu les fiches 1 et 2, fait le QCM et noté les erreurs.';
// opening a task without work cannot close it
assert.match(P.check({kind:'events',prev:task,data:{...task,status:'Terminé',comment47:long},timing:[],key:'e:a',now}),/chronomètre/);
// one minute is not enough, three minutes is
assert.match(P.check({kind:'events',prev:task,data:{...task,status:'Terminé'},timing:[t(1,'start')],key:'e:a',now}),/chronomètre/);
assert.equal(P.check({kind:'events',prev:task,data:{...task,status:'Terminé',comment47:long},timing:[t(5,'start'),t(2,'pause')],key:'e:a',now}),'');
assert.equal(P.workMs([t(5,'start'),t(2,'pause'),t(1,'start')],'e:a',now),4*60000);
// short report refused
assert.match(P.check({kind:'events',prev:task,data:{...task,status:'Terminé',comment47:'ok fait'},timing:[t(5,'start'),t(2,'pause')],key:'e:a',now}),/30 caractères/);
// a programmed slot that has ended counts as work (Ma journée)
const slot={...task,allDay:false,date:'2026-12-18',time:'14:00',endTime:'17:00'};
assert.equal(P.check({kind:'events',prev:slot,data:{...slot,status:'Terminé',comment47:long},timing:[],key:'e:a',now}),'');
const future={...slot,date:'2026-12-25'};
assert.match(P.check({kind:'events',prev:future,data:{...future,status:'Terminé',comment47:long},timing:[],key:'e:a',now}),/chronomètre/);
// other changes stay free: planning, reopening, non-task events, already done
assert.equal(P.check({kind:'events',prev:task,data:{...task,date:'2026-12-21'},timing:[],key:'e:a',now}),'');
assert.equal(P.check({kind:'events',prev:{title:'Cours',status:'Prévu'},data:{title:'Cours',status:'Terminé'},timing:[],key:'e:b',now}),'');
assert.equal(P.check({kind:'events',prev:{...task,status:'Terminé'},data:{...task,status:'Terminé',comment47:long},timing:[],key:'e:a',now}),'');
// coaching tasks follow the same rule
assert.match(P.check({kind:'coaching',prev:{status:'todo'},data:{status:'done',comment:long},timing:[],key:'c:1-2',now}),/chronomètre/);
assert.equal(P.check({kind:'coaching',prev:{status:'todo'},data:{status:'done',comment:long},timing:[t(4,'start','c:1-2'),t(1,'pause','c:1-2')],key:'c:1-2',now}),'');
assert.equal(P.check({kind:'coaching',prev:{status:'todo'},data:{status:'blocked',comment:'x'},timing:[],key:'c:1-2',now}),'');
const html=fs.readFileSync('index.html','utf8');
assert.match(html,/v78-proof\.js\?v=78/);assert.match(html,/apsProof78\.check\(/);
console.log('v78 ok');
