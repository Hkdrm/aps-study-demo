import assert from 'node:assert/strict';
function examStatus54(events,grades,today){
 const normal=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const dates=events.filter(x=>x.data?.kind==='Résultats officiels');
 const rows=events.filter(x=>x.data?.date&&x.data.status!=='Annulé'&&(x.data.kind==='Examen officiel'||x.data.kind==='Rapport / travail à rendre'&&(x.data.resultsDate||/R[ée]sultats\s*:/i.test(x.data.description||''))));
 const notes=grades.map((g,i)=>g.data?{...g.data,recordId:g.id}:{...g,recordId:g.recordId||'legacy-'+i});
 const used=new Set();
 const result=rows.sort((a,b)=>a.data.date.localeCompare(b.data.date)).map(x=>{
  const d=x.data,possible=notes.filter(g=>!used.has(g.recordId)&&String(g.module)===String(d.module)&&g.date===d.date&&(String(g.grade||'').trim()||Number.isFinite(g.score)&&g.max>0));
  const sameDay=rows.filter(y=>y.data.date===d.date&&String(y.data.module)===String(d.module));
  const note=possible.find(g=>g.examId===x.id)||possible.find(g=>normal(g.title)===normal(d.title))||(possible.length===1&&sameDay.length===1?possible[0]:null);
  if(note)used.add(note.recordId);
  const m=String(d.description||'').match(/R[ée]sultats\s*:\s*(\d{2})\.(\d{2})\.(\d{4})/i), linked=dates.find(y=>normal(y.data.description).includes(normal(d.title))&&d.title);
  const expected=d.resultsDate||(m?m[3]+'-'+m[2]+'-'+m[1]:linked?.data.date||'');
  const future=(d.endDate||d.date)>=today&&d.status!=='Terminé';
  return {id:x.id,title:d.title,module:d.module,date:d.date,expected,note,status:note?'Note renseignée':future?'À venir':expected&&expected>today?'Résultats attendus':expected?'Note à renseigner':'Note à renseigner · date de publication inconnue',future};
 });
 for(const g of notes.filter(g=>!used.has(g.recordId)))result.push({id:'grade:'+g.recordId,title:g.title,module:g.module,date:g.date,expected:'',note:g,status:'Note renseignée',future:false});
 return result;
}
function date55(d){return /^\d{4}-\d{2}-\d{2}$/.test(d||'')?d.split('-').reverse().join('.'):String(d||'')}
function examList54(events,grades,today,editable=false){
 const rows=examStatus54(events,grades,today),numeric=rows.filter(r=>Number.isFinite(r.note?.score)&&r.note.max>0&&r.note.coef>0),w=numeric.reduce((a,r)=>a+Number(r.note.coef),0),mean=w?v28Mean([numeric.reduce((a,r)=>a+100*r.note.score/r.note.max*r.note.coef,0)/w]):'—';
 const markup=r=>'<div class="v33row"><span class="v33label"><strong>'+esc(r.title||'Épreuve APS')+'</strong><small>'+esc(date55(r.date))+' · '+esc(r.status)+(r.expected?' · Publication : '+esc(date55(r.expected)):'')+'</small>'+(r.note?'<strong>'+esc(r.note.grade||'')+(r.note.max>0&&Number.isFinite(r.note.score)?' '+esc(String(r.note.score)+'/'+String(r.note.max)):'')+'</strong>':'')+'</span>'+(editable&&(!r.future||r.note)?'<button type="button" class="v33link" data-id="'+esc(r.id)+'" onclick="prefillExam54(this.dataset.id)">'+(r.note?'Modifier':'Renseigner')+' ›</button>':'')+'</div>';
 return '<section class="v33list"><div class="v33row"><span class="v33label"><strong>Moyenne indicative</strong><small>Notes chiffrées avec barème et coefficient renseignés</small></span><strong>'+mean+'</strong></div></section><h3>Épreuves et travaux passés</h3><section class="v33list">'+(rows.filter(r=>!r.future).sort((a,b)=>b.date.localeCompare(a.date)).map(markup).join('')||'<p>Aucune épreuve passée.</p>')+'</section><h3>Prochaines épreuves</h3><section class="v33list">'+(rows.filter(r=>r.future).map(markup).join('')||'<p>Aucune échéance à venir.</p>')+'</section>';
}
let gradeEdit55=null,gradeOwner55='', resultTab55='official';
function prefillExam54(id){
 const r=examStatus54(a29Rows(),v28Rows('grades'),a29ISO(new Date())).find(x=>x.id===id);if(!r)return;
 gradeEdit55=r;gradeOwner55=cloudUser?.uid||'';const app=$('#app');let d=$('#grade55');if(!d){d=document.createElement('dialog');d.id='grade55';app.append(d)}
 const g=r.note||{};
 d.innerHTML='<div class="a29top"><h3>'+esc(r.title)+'</h3><button type="button" onclick="this.closest(\'dialog\').close()">×</button></div><p>'+esc(date55(r.date))+'</p><form class="a29form" onsubmit="saveGrade55(event)"><label>Note (lettre ou texte)<input id="v28gg" maxlength="30" value="'+esc(g.grade||'')+'"></label><label>Points<input id="v28gs" type="number" min="0" step="any" value="'+esc(g.score??'')+'"></label><label>Sur<input id="v28gx" type="number" min="0.01" step="any" value="'+esc(g.max??'')+'"></label><label>Coefficient (si connu)<input id="v28gc" type="number" min="0.01" step="any" value="'+esc(g.coef??'')+'"></label><button class="primary">Enregistrer</button></form>';d.showModal();
}
function saveGrade55(e){
 e.preventDefault();const r=gradeEdit55;if(!r||!cloudReady||!cloudAuthorized||gradeOwner55!==cloudUser?.uid)return;
 const score=v28Field('v28gs'),max=v28Field('v28gx'),grade=v28Field('v28gg'),c=v28Field('v28gc');
 if((score||max)&&(!score||!max||Number(max)<=0||Number(score)<0||Number(score)>Number(max)))return alert('Vérifier les points et le barème.');
 if(!grade&&!score)return alert('Saisir une note ou des points.');
 if(c&&!(Number(c)>0))return;
 const old=r.note||{},id=old.recordId||undefined,data={...old,module:r.module,title:r.title,date:r.date,examId:r.id.startsWith('grade:')?old.examId||'':r.id,grade,score:score?Number(score):null,max:max?Number(max):null,coef:c?Number(c):null};delete data.recordId;
 if(v28Write('grades',data,id)){gradeEdit55=null;$('#grade55')?.close();bilan()}
}
function resultsBody55(events,grades,progress,tab,editable=false){
 const hist=Array.isArray(progress.history)?progress.history:[],tabs=[['official','Officiels'],['practice','Entraînement'],['progress','Progression']];
 let html='<h2>Résultats</h2><div class="v53switch results55">'+tabs.map(([k,l])=>'<button type="button" data-results55="'+k+'" aria-pressed="'+(tab===k)+'">'+l+'</button>').join('')+'</div>';
 if(tab==='official')return html+examList54(events,grades,a29ISO(new Date()),editable);
 if(tab==='practice'){html+='<h3>Examens blancs</h3><section class="v33list">';for(const m of ['1','2','3','4','5','6']){const rows=hist.filter(x=>String(x.officialModule)===m&&Number.isFinite(x.officialScore)&&x.officialTotal>0);html+='<div class="v33row"><span class="v33label"><strong>APS '+m+'</strong><small>'+rows.length+' session(s)</small></span><strong>'+v28Mean(rows.map(x=>100*x.officialScore/x.officialTotal))+'</strong></div>'}return html+'</section><h3>QCM récents</h3><section class="v33list">'+(hist.slice().reverse().slice(0,30).map(x=>'<div class="v33row"><span class="v33label"><strong>'+esc(x.title||'Session QCM')+'</strong><small>'+esc(String(x.date||'').slice(0,10))+'</small></span><strong>'+esc(String(x.score??'—')+'/'+String(x.total??'—'))+'</strong></div>').join('')||'<p>Aucune session.</p>')+'</section>'}
 const n=hist.reduce((a,x)=>a+(Number(x.total)||0),0),c=hist.reduce((a,x)=>a+(Number(x.score)||0),0);
 return html+'<section class="v33grid"><div class="v33tile"><small>Sessions</small><strong>'+hist.length+'</strong></div><div class="v33tile"><small>Réussite QCM</small><strong>'+(n?Math.round(100*c/n)+' %':'—')+'</strong></div></section>'+(editable?timePanel()+'<div class="panel menu-list"><button onclick="go(\'levels\')">Progression des niveaux ›</button><button onclick="go(\'chapters\')">Maîtrise par chapitre ›</button><button onclick="go(\'history\')">Historique ›</button><button onclick="go(\'errors\')">Mes erreurs ›</button></div>':'');
}
function v28Stats(){return resultsBody55(a29Rows(),v28Rows('grades'),S,resultTab55,true)}

const ev=(id,date,title,description='',kind='Examen officiel')=>({id,data:{date,title,module:'1',kind,description}});const es=[ev('a','2026-10-26','APS 1 – Partie 1','Résultats : 12.11.2026.'),ev('b','2026-12-14','APS 1 – Partie 2','Résultats : 21.01.2027.'),ev('c','2027-01-08','Fiche','Résultats : 11.06.2027.','Rapport / travail à rendre')];let a=examStatus54(es,[],'2026-12-17');assert.equal(a.length,3);assert.equal(a[0].status,'Note à renseigner');assert.equal(a[1].status,'Résultats attendus');assert.equal(a[2].status,'À venir');assert.equal(a[0].expected,'2026-11-12');a=examStatus54(es,[{id:'g1',data:{module:'1',date:'2026-10-26',title:'APS 1 Partie 1',score:0,max:20,coef:1}}],'2026-12-17');assert.equal(a[0].note.recordId,'g1');assert.equal(a[0].status,'Note renseignée');assert.equal(a.length,3);a=examStatus54(es,[{id:'g2',data:{module:'5',date:'2026-11-02',title:'Ancienne note',grade:'A'}}],'2026-12-17');assert.equal(a.length,4);assert.equal(a[3].note.recordId,'g2');console.log('10 assertions examens, publication, identifiants et conservation : OK');