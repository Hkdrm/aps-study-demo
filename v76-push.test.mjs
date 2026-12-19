import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {plan76,cleanPrefs76,zurichToUtc76,latestRows76,DEFAULT_PREFS76} from './v76-push-plan.mjs';
import {VAPID_PUBLIC76} from './v76-push-config.mjs';
const ev=(id,data,rev='r1',at='2026-12-01T10:00:00Z',deleted=false)=>({id,rev,at,deleted,data:{status:'Prévu',kind:'Révision',...data}});
const prog=events=>({history:[],answers:[],v28Records:{events}});
const at=(day,time)=>zurichToUtc76(day,time);
const keys=r=>r.map(x=>x.key.split(':')[0]);

test('heure suisse : hiver UTC+1, été UTC+2',()=>{
 assert.equal(new Date(at('2026-12-19','08:00')).toISOString(),'2026-12-19T07:00:00.000Z');
 assert.equal(new Date(at('2026-07-01','08:00')).toISOString(),'2026-07-01T06:00:00.000Z');
});
test('rappel 1 h avant une tâche, une seule fois',()=>{
 const p=prog([ev('a',{title:'Révision module 3',date:'2026-12-21',time:'14:00'})]);
 const r=plan76({progress:p,prefs:{},now:at('2026-12-21','13:05')});
 assert.equal(r.length,1);assert.match(r[0].body,/Dans 1 h · 14:00 : Révision module 3/);
 assert.equal(plan76({progress:p,prefs:{},now:at('2026-12-21','13:05'),sent:new Set([r[0].key])}).length,0);
 assert.equal(plan76({progress:p,prefs:{},now:at('2026-12-21','13:30')}).length,0,'hors fenêtre');
});
test('tâche terminée, annulée ou supprimée : rien',()=>{
 for(const e of [ev('a',{title:'x',date:'2026-12-21',time:'14:00',status:'Terminé'}),ev('a',{title:'x',date:'2026-12-21',time:'14:00',status:'Annulé'}),ev('a',{title:'x',date:'2026-12-21',time:'14:00'},'r2','2026-12-02',true)])
  assert.equal(plan76({progress:prog([e]),prefs:{},now:at('2026-12-21','13:05')}).length,0);
});
test('la dernière révision compte',()=>{
 const rows=latestRows76([ev('a',{title:'v1',date:'2026-12-21',time:'14:00'},'r1','2026-12-01T10:00:00Z'),ev('a',{title:'v2',date:'2026-12-21',time:'16:00'},'r2','2026-12-02T10:00:00Z')]);
 assert.equal(rows.length,1);assert.equal(rows[0].data.title,'v2');
});
test('V78 : 24 h sur 24 par défaut, silence choisi reporté à la fin de la plage',()=>{
 const p=prog([ev('a',{title:'Cours',date:'2026-12-21',time:'08:30'})]);
 assert.deepEqual(keys(plan76({progress:p,prefs:{morning:false},now:at('2026-12-21','07:35')})),['task'],'pas de silence par défaut');
 const q={morning:false,quiet:true,quietFrom:'22:00',quietTo:'07:45'};
 assert.equal(plan76({progress:p,prefs:q,now:at('2026-12-21','07:35')}).length,0);
 assert.deepEqual(keys(plan76({progress:p,prefs:q,now:at('2026-12-21','07:50')})),['task']);
 const day={morning:false,quiet:true,quietFrom:'12:00',quietTo:'14:00'},p2=prog([ev('b',{title:'TP',date:'2026-12-21',time:'14:30'})]);
 assert.equal(plan76({progress:p2,prefs:{...day,lead:120},now:at('2026-12-21','12:35')}).length,0,'plage de jour');
 assert.deepEqual(keys(plan76({progress:p2,prefs:{...day,lead:120},now:at('2026-12-21','14:05')})),['task']);
});
test('V78 : ancien silence imposé (sans plage choisie) désactivé',()=>{
 assert.equal(cleanPrefs76({quiet:true}).quiet,false);
 assert.equal(cleanPrefs76({quiet:true,quietFrom:'23:00',quietTo:'06:30'}).quiet,true);
 assert.equal(cleanPrefs76({quiet:true,quietFrom:'23:00',quietTo:'23:00'}).quiet,false);
});
test('examens J-7, J-1 et le jour même',()=>{
 const p=prog([ev('x',{title:'Module 4',date:'2027-01-20',time:'09:00',kind:'Examen officiel'})]);
 assert.deepEqual(keys(plan76({progress:p,prefs:{},now:at('2027-01-13','18:05')})),['exam']);
 assert.match(plan76({progress:p,prefs:{},now:at('2027-01-19','18:05')})[0].body,/^Demain : examen officiel · Module 4 à 09:00/);
 assert.match(plan76({progress:p,prefs:{},now:at('2027-01-20','07:05')})[0].body,/^Aujourd’hui/);
 assert.equal(plan76({progress:p,prefs:{exams:false},now:at('2027-01-19','18:05')}).length,0);
});
test('récap du matin à l’heure choisie',()=>{
 const p=prog([ev('a',{title:'Cours',date:'2026-12-21',time:'10:00'}),ev('b',{title:'Lecture',date:'2026-12-21'})]);
 const r=plan76({progress:p,prefs:{tasks:false},now:at('2026-12-21','07:40')});
 assert.equal(r.length,1);assert.match(r[0].body,/Ma journée · 2 éléments : 10:00 Cours, Lecture/);
 assert.equal(plan76({progress:prog([]),prefs:{},now:at('2026-12-21','07:40')}).length,0,'journée vide : pas de message');
});
test('tâches à renseigner le soir (désactivé par défaut)',()=>{
 const p=prog([ev('a',{title:'Exercice',date:'2026-12-20',time:'10:00'})]);
 assert.equal(plan76({progress:p,prefs:{},now:at('2026-12-21','20:05')}).length,0);
 assert.match(plan76({progress:p,prefs:{pending:true},now:at('2026-12-21','20:05')})[0].body,/1 tâche à renseigner/);
});
test('nouvelle tâche de HK, pas pendant le silence',()=>{
 const a=[{id:'t1',title:'Fiche hygiène',at:at('2026-12-21','12:00')}];
 assert.equal(plan76({progress:prog([]),prefs:{},now:at('2026-12-21','12:10'),assigned:a}).length,1);
 assert.equal(plan76({progress:prog([]),prefs:{quiet:true,quietFrom:'21:00',quietTo:'08:00'},now:at('2026-12-21','22:10'),assigned:a}).length,0);
});
test('réglages nettoyés',()=>{
 assert.deepEqual(cleanPrefs76(null),{...DEFAULT_PREFS76});
 assert.equal(cleanPrefs76({lead:7}).lead,60);assert.equal(cleanPrefs76({lead:30}).lead,30);
 assert.equal(cleanPrefs76({morningAt:'25:00'}).morningAt,'07:30');assert.equal(cleanPrefs76({tasks:'oui'}).tasks,true);
});
test('sécurité : clé publique identique partout, aucune clé privée dans le dépôt, service worker sans cache',()=>{
 const client=fs.readFileSync(new URL('./v76-push.js',import.meta.url),'utf8'),sw=fs.readFileSync(new URL('./sw76.js',import.meta.url),'utf8');
 assert.ok(client.includes(VAPID_PUBLIC76));
 assert.doesNotMatch(sw,/addEventListener\(['"]fetch/);
 for(const f of fs.readdirSync(new URL('.',import.meta.url)))if(/\.(js|mjs|json|html|yml)$/.test(f)&&!f.endsWith(".test.mjs"))assert.doesNotMatch(fs.readFileSync(new URL('./'+f,import.meta.url),'utf8'),/"private_key"|BEGIN PRIVATE KEY/);
});
test('V77 : nouvelle version annoncée une fois, dans les 3 jours, hors silence',()=>{
 const release={release:77,date:'2026-12-20',title:'Résultats officiels'};
 const r=plan76({progress:prog([]),prefs:{morning:false},now:at('2026-12-20','10:00'),release});
 assert.equal(r.length,1);assert.equal(r[0].key,'version:77');assert.match(r[0].body,/Nouvelle version V77 : Résultats officiels/);
 assert.equal(plan76({progress:prog([]),prefs:{},now:at('2026-12-20','10:00'),release,sent:new Set(['version:77'])}).length,0);
 assert.equal(plan76({progress:prog([]),prefs:{quiet:true,quietFrom:'21:00',quietTo:'08:00'},now:at('2026-12-20','22:00'),release}).length,0,'silence');
 assert.equal(plan76({progress:prog([]),prefs:{},now:at('2026-12-24','10:00'),release}).length,0,'trop ancienne');
 assert.equal(plan76({progress:prog([]),prefs:{versions:false},now:at('2026-12-20','10:00'),release}).length,0,'désactivée');
 assert.equal(cleanPrefs76({}).versions,true);
});
import {hoursText76} from './v76-push-plan.mjs';
test('V77 : heures de travail dans la notification de version',()=>{
 assert.equal(hoursText76({hours:4,origin:'HK'}),' · environ 4 h de travail');
 assert.equal(hoursText76({hours:2.3,origin:'HK'}),' · environ 2,5 h de travail');
 assert.equal(hoursText76({}),'');assert.equal(hoursText76({hours:-1}),'');
 const r=plan76({progress:prog([]),prefs:{morning:false},now:at('2026-12-20','10:00'),release:{release:77,date:'2026-12-20',title:'Résultats',hours:4,origin:'HK'}});
 assert.match(r[0].body,/Nouvelle version V77 : Résultats · environ 4 h de travail$/);
});
