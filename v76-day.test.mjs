import assert from 'node:assert/strict';
import fs from 'node:fs';
import {toFill76,dayRows76,daySummary76,answer76,isSlot76,hours76,shiftDay76} from './v76-day.mjs';
const ev=(id,d)=>({id,data:{status:'Prévu',kind:'Révision',title:id,...d}});
const today='2026-12-19';
const rows=[
 ev('a',{date:'2026-12-18',time:'14:00',endTime:'17:00'}),
 ev('b',{date:'2026-12-18',time:'08:30',endTime:'12:00',status:'Terminé'}),
 ev('c',{date:'2026-12-18',allDay:true}),
 ev('d',{date:'2026-12-18',time:'09:00',kind:'Examen officiel'}),
 ev('e',{date:'2026-12-10',time:'09:00'}),
 ev('f',{date:'2026-12-18',time:'09:00',repeat:'weekly'}),
 ev('g',{date:'2026-12-18',time:'09:00',pending48:true}),
 ev('h',{date:'2026-12-19',time:'09:00'}),
 ev('i',{date:'2026-12-18',time:'13:00',endTime:'13:45',status:'En partie'}),
 {id:'official-2026-12-x',data:{date:'2026-12-18',time:'10:00',kind:'Cours',status:'Prévu'}}
];
assert.deepEqual(toFill76(rows,today).map(x=>x.id),['a'],'only one-off timed past slots of the last 7 days');
const day=dayRows76(rows,'2026-12-18');assert.equal(day.at(-1).id,'c','all-day last');assert.ok(!day.some(x=>x.id==='g'),'pending tasks not in the day');
const sum=daySummary76(day);assert.equal(sum.slots,3);assert.equal(sum.filled,2);assert.equal(sum.doneMinutes,210);assert.equal(sum.partMinutes,45);
assert.equal(hours76(210),'3 h 30');assert.equal(hours76(45),'45 min');assert.equal(shiftDay76('2026-12-01',-1),'2026-11-30');
// answers keep every field and never touch other records
const base={title:'T',date:'2026-12-18',time:'14:00',kind:'Révision',status:'Prévu',description:'x',link:'https://a'};
const frozen=JSON.stringify(base);
const done=answer76(base,'ok','Fiches 1 et 2','2026-12-19T10:00:00Z');
assert.equal(done.status,'Terminé');assert.equal(done.report76,'Fiches 1 et 2');assert.equal(done.description,'x');assert.equal(done.link,'https://a');assert.equal(JSON.stringify(base),frozen);
assert.equal(answer76(base,'part','').status,'En partie');assert.equal(answer76(base,'no','').status,'Pas fait');
assert.throws(()=>answer76(base,'maybe',''));
const task={...base,task47:true,request47:'Karim'};
assert.equal(answer76(task,'ok','','2026-12-19T10:00:00Z').doneAt78,'2026-12-19','a task done from Ma journée records its date');
assert.equal(answer76(task,'ok','Rendu').comment47,'Rendu');
assert.equal(answer76(task,'no','').status,'Pas fait','a task not done stays open');
assert.equal(isSlot76({id:'x',data:{date:'2026-12-18',time:'00:00'}}),true);
// integration guards in the shipped files
const sup=fs.readFileSync('v52-supervision.mjs','utf8'),html=fs.readFileSync('index.html','utf8');
assert.match(sup,/if\(bar&&role71==='HK'&&/,'assign button for HK only');
assert.match(sup,/isSupervisor71\(\)\|\|role71!=='HK'\)return;/,'openAssign71 refuses parents');
assert.match(sup,/legacy\.length&&role71==='HK'/,'legacy recovery for HK only');
assert.ok(!sup.includes('carouselMarkup69'),'carousel replaced by Ma journée');
assert.match(html,/\['Prévu','Terminé','En partie','Pas fait','Annulé'\]/);
assert.match(html,/if\(\['tasks33','category33'\]\.includes\(v\)\)v='agenda'/);
console.log('v76 ok');
