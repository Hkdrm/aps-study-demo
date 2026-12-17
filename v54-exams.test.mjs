import assert from 'node:assert/strict';
function examStatus54(events,grades,today){
 const examRows=events.filter(x=>x.data?.kind==='Examen officiel'&&x.data.date&&x.data.date<today&&x.data.status!=='Annulé');
 const norm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 return examRows.sort((a,b)=>b.data.date.localeCompare(a.data.date)).map(x=>{
  const d=x.data,possible=grades.filter(g=>String(g.module)===String(d.module)&&g.date===d.date&&(String(g.grade||'').trim()||Number.isFinite(g.score)&&g.max>0));
  const sameDay=examRows.filter(y=>y.data.date===d.date&&String(y.data.module)===String(d.module));
  const note=possible.find(g=>g.examId===x.id)||possible.find(g=>norm(g.title)===norm(d.title))||(possible.length===1&&sameDay.length===1?possible[0]:null);
  const m=String(d.description||'').match(/R[ée]sultats\s*:\s*(\d{2})\.(\d{2})\.(\d{4})/i);
  const expected=d.resultsDate|| (m?m[3]+'-'+m[2]+'-'+m[1]:'');
  return {id:x.id,title:d.title,module:d.module,date:d.date,expected,note,status:note?'Note renseignée':expected&&expected>today?'Résultats attendus':'Note à renseigner'};
 });
}
function examList54(events,grades,today,editable=false){
 const rows=examStatus54(events,grades,today);
 return '<section class="panel"><h3>Examens passés · résultats officiels</h3>'+(rows.length?rows.map(r=>'<div class="v32task"><strong>'+esc(r.title)+'</strong><p>'+esc(r.date)+' · '+esc(r.status)+(r.expected?' · Publication prévue : '+esc(r.expected):'')+'</p>'+(r.note?'<p><strong>'+esc(r.note.grade||'')+(r.note.max>0&&Number.isFinite(r.note.score)?' '+esc(String(r.note.score)+'/'+String(r.note.max)):'')+'</strong></p>':editable&&r.status==='Note à renseigner'?'<button type="button" class="v33link" data-id="'+esc(r.id)+'" onclick="prefillExam54(this.dataset.id)">Renseigner la note ›</button>':'')+'</div>').join(''):'<p>Aucun examen passé dans l’agenda.</p>')+'</section>';
}
function prefillExam54(id){
 const x=a29Rows().find(r=>r.id===id);if(!x)return;
 $('#v28gm').value=x.data.module;$('#v28gt').value=x.data.title;$('#v28gd').value=x.data.date;$('#v28gg').focus();
}

const ev=(id,date,title,description='',status='')=>({id,data:{date,title,module:'1',kind:'Examen officiel',description,status}});
const events=[ev('a','2026-10-26','APS 1 – Partie 1','Résultats : 12.11.2026.'),ev('b','2026-12-14','APS 1 – Partie 2','Résultats : 21.01.2027.'),ev('c','2026-12-19','Futur'),ev('d','2026-11-03','Annulé','','Annulé')];
const today='2026-12-17';let a=examStatus54(events,[],today);assert.equal(a.length,2);assert.equal(a[0].status,'Résultats attendus');assert.equal(a[1].status,'Note à renseigner');assert.equal(a[1].expected,'2026-11-12');a=examStatus54(events,[{module:'1',title:'APS 1 Partie 1',date:'2026-10-26',grade:'B'}],today);assert.equal(a[1].status,'Note renseignée');assert.equal(a[1].note.grade,'B');a=examStatus54(events,[{module:'1',title:'APS 1 Partie 1',date:'2026-10-26',score:0,max:20}],today);assert.equal(a[1].status,'Note renseignée');console.log('7 assertions examens : OK');