import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const html=fs.readFileSync('index.html','utf8'),pick=n=>html.match(new RegExp('function '+n+'\\([^]*?\\n'))[0];
const ctx={Date};vm.createContext(ctx);vm.runInContext('function a29ISO(d){return d.toISOString().slice(0,10)}\n'+pick('date55')+pick('treat78'),ctx);
const t=ctx.treat78;
assert.equal(t({status:'Prévu',pending48:true,date:'2026-12-22'}),'Pas encore traitée');
assert.equal(t({status:'Prévu',date:'2026-12-21'}),'Prévue le 21.12.2026');
assert.equal(t({status:'Prévu',pending48:true,note78:'Il me manque la fiche 3'}),'Commentaire : « Il me manque la fiche 3 »');
assert.equal(t({status:'Terminé',doneAt78:'2026-12-19',date:'2026-12-22'}),'Faite le 19.12.2026');
// opening a task never writes: the detail only writes from its three explicit actions
const detail=html.slice(html.indexOf('function assignedDetail71'),html.indexOf('function treat78'));
assert.equal((detail.match(/v28Write\(/g)||[]).length,3,'plan, comment, done/reopen only');
assert.match(detail,/Je la ferai le/);assert.match(detail,/Commentaire/);assert.match(detail,/C’est fait/);
assert.match(html,/!\(data\.doneAt78&&data\.doneAt78!==prev\?\.doneAt78\)/,'C’est fait does not force a comment');
console.log('v78 treat ok');
