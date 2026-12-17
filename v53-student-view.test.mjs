import assert from 'node:assert/strict';import {projectStudent,latestRows} from './v53-student-view.mjs';
const groups=Array.from({length:10},(_,i)=>['G'+i,'',['Étape 1|Pourquoi','Étape 2|Pourquoi']]);const lessons=[['IA 1'],['IA 2']];
const r=(id,data,at='2026-12-17T18:10:51Z',rev='1')=>({id,data,at,rev});
const progress={v28Records:{coaching:[r('8-0',{status:'todo'},'2026-12-17T18:10:47Z'),r('8-0',{status:'done'}),r('lesson35-0',{practice:'Test'}),r('skill35-0-0',{stage:5}),r('skill35-0-1',{stage:5}),r('8-1',{status:'doing',due:'2026-12-17'})],events:[r('old',{title:'Old',date:'2026-12-16',resourceTask:true,status:'Prévu'})]}};
const before=JSON.stringify(progress),s=projectStudent(progress,groups,lessons,'2026-12-17',[],()=>false);
assert.equal(s.aiDone,1);assert.equal(s.ai[0].status,'done');assert.equal(s.ai[1].status,'doing');assert.equal(s.experiences,1);assert.equal(s.mastered,1);assert.equal(s.skills[0].mastered,2);assert.equal(s.current.length,1);assert.equal(s.late.length,1);assert.equal(s.groups[8].done,1);assert.equal(JSON.stringify(progress),before);assert.equal(projectStudent({},groups,lessons,'2026-12-17').aiDone,0);
assert.equal(latestRows([r('x',{status:'done'}),{...r('x',{},'2026-12-18T00:00:00Z'),deleted:true}]).length,0);
console.log('12 assertions : projection IA, activité, compteurs, dernière version, non-mutation : OK');
