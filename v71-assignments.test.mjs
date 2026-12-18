import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeAssignments71,validateAssignment71} from './v71-assigned.mjs';
import {projectStudent} from './v53-student-view.mjs';
import {supervisionSnapshot} from './v52-policy.mjs';
const row=(id,deadline)=>({id,data:{title:'Tâche '+id,description:'Consignes',category:'agenda',deadline,requestedBy:'Karim',at:'2026-12-18T07:00:00.000Z'}});
const rows=[row('a',''),row('b','2026-12-18'),row('c','2026-12-17')];
test('attribution sans mutation et sans double import',()=>{
 const base={history:[{title:'QCM'}],answers:[{ok:true}],v28Records:{grades:[{id:'note',data:{value:5}}],events:[]}};
 const p=mergeAssignments71(base,rows);
 assert.equal(p.v28Records.events.length,3);
 assert.deepEqual(base.v28Records.events,[]);
 assert.equal(p.history,base.history);
 assert.equal(p.v28Records.grades,base.v28Records.grades);
 assert.equal(mergeAssignments71(p,rows),p);
 const done={...p,v28Records:{...p.v28Records,events:[...p.v28Records.events,{...p.v28Records.events[0],rev:'z',at:'2026-12-18T09:00:00Z',data:{...p.v28Records.events[0].data,status:'Terminé'}}]}};
 assert.equal(mergeAssignments71(done,rows),done);
});
test('échéance facultative, date du jour et retard',()=>{
 const p=mergeAssignments71({history:[],answers:[]},rows),m=projectStudent(p,[],[],'2026-12-18');
 assert.equal(m.current.length,1);assert.equal(m.late.length,1);
 assert.equal(m.priorities.find(r=>r.id==='assigned71:a').group,5);
 const snapshot=supervisionSnapshot(p,Date.parse('2026-12-19T12:00:00Z'));
 assert.ok(!snapshot.late.some(x=>x.id==='assigned71:a'));
});
test('contrôles des champs',()=>{
 for(const d of [{...rows[0].data,category:'bad'},{...rows[0].data,deadline:'2026-02-31'},{...rows[0].data,title:''}])assert.throws(()=>validateAssignment71(d));
});
