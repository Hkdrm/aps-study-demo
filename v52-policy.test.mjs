import assert from 'node:assert/strict';import {supervisionSnapshot} from './v52-policy.mjs';
const now=Date.parse('2026-12-18T12:00:00'), day=(x)=>'2026-12-'+x;
const e=(id,at,date,status='Prévu')=>({id,rev:at,at,data:{task47:true,title:id,date,status}});
const p={history:[{date:'2026-12-17T08:00:00'}],answers:[{}],v28Records:{events:[e('critical','2026-12-10T12:00:00',day('14')),e('critical','2026-12-17T12:00:00',day('20')),e('early','2026-12-14T12:00:00',day('16')),e('early','2026-12-15T12:00:00',day('20')),e('done','2026-12-10T12:00:00',day('14')),e('done','2026-12-17T12:00:00',day('14'),'Terminé'),e('late','2026-12-15T12:00:00',day('17'))]}};
const frozen=JSON.stringify(p);const r=supervisionSnapshot(p,now);
assert.deepEqual(r.late.map(x=>x.id),['critical','late']);assert.equal(r.late[0].critical,true);assert.equal(r.late[1].critical,false);assert.equal(r.weeklySessions,1);assert.equal(JSON.stringify(p),frozen);assert.deepEqual(supervisionSnapshot(null,now).late,[]);
console.log('6 assertions: OK');