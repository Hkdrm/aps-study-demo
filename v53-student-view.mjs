// Read-only projection of the student dashboard. Never reads or writes global S.
export function latestRows(records){
 const map=new Map();
 for(const r of Array.isArray(records)?records:[]){
   if(!r||typeof r.id!=='string'||!r.data)continue;
   const prev=map.get(r.id);
   if(!prev||String(r.at)+String(r.rev)>String(prev.at)+String(prev.rev))map.set(r.id,r);
 }
 return [...map.values()].filter(r=>!r.deleted);
}
export function projectStudent(progress,groups,lessons,today,baseline=[],occurs=()=>false){
 const records=progress?.v28Records||{},coaching=latestRows(records.coaching),byId=new Map(coaching.map(r=>[r.id,r]));
 const data=id=>byId.get(id)?.data||{},formation=latestRows(records.formation).find(r=>r.id==='main')?.data||{},grades=latestRows(records.grades),modules=latestRows(records.modules);
 function state(i,j){
  const d=data(i+'-'+j),v=data('vacation');
  if(i===3&&[[0,v.start&&v.end],[1,v.plans],[6,v.goals],[7,v.return]].some(([n,ok])=>j===n&&ok))return 'done';
  if(i===5&&j===0&&formation.name&&formation.school&&formation.start&&formation.end)return 'done';
  if(i===1&&j===0&&modules.length)return 'done';
  if(i===2&&j<2)return grades.some(x=>String(x.data.module)===(j===0?'1':'3'))?'done':'waiting';
  return d.status||'todo';
 }
 const tasks=groups.flatMap((g,i)=>g[2].map((line,j)=>{
  const d=data(i+'-'+j),status=state(i,j);
  return {i,j,title:line.split('|')[0],status,due:d.due||'',ai:i===8,at:byId.get(i+'-'+j)?.at||''};
 }));
 const ai=tasks.filter(x=>x.ai),aiDone=ai.filter(x=>x.status==='done').length;
 const skills=lessons.map((lesson,i)=>{
   const practice=typeof data('lesson35-'+i).practice==='string'&&!!data('lesson35-'+i).practice.trim();
   const mastered=[0,1].filter(j=>(Number(data('skill35-'+i+'-'+j).stage)||0)>=5).length;
   return {title:lesson[0],practice,mastered,status:mastered===2?'Consolidée':practice?'En consolidation':'À découvrir'};
 });
 const raw=Array.isArray(records.events)?records.events:[],events=latestRows(raw);
 for(const x of baseline){
  const d=x.data;
  if(!raw.some(y=>y.id===x.id)&&!events.some(y=>y.data.date===d.date&&y.data.kind===d.kind&&y.data.module===d.module&&(y.data.title===d.title||x.id.startsWith('official-2026-12-'))))events.push({id:x.id,data:{...d}});
 }
 const current=[],late=[],missing=[];
 for(const x of events){
  const d=x.data;if(!d.date||['Terminé','Annulé'].includes(d.status))continue;
  const item={title:d.title,sub:d.time||'Horaire libre',date:d.date};
  if(occurs(x,today))current.push(item);
  else if(d.date<today&&(!d.endDate||d.endDate<today)&&!d.repeat&&(d.planSource||d.resourceTask))late.push(item);
 }
 for(const t of tasks){
  if(!t.due||['done','na','waiting','unknown'].includes(t.status))continue;
  if(t.due===today)current.push(t);else if(t.due<today)late.push(t);
 }
 if(events.some(x=>x.data.resourceTask&&!['Terminé','Annulé'].includes(x.data.status)))missing.push({title:'Calendrier officiel et planning des cours'});
 for(const m of [2,4,5,6])missing.push({title:'Supports APS '+m});
 const next=events.filter(x=>['Examen officiel','Rapport / travail à rendre','Examen blanc'].includes(x.data.kind)&&x.data.date>=today&&!['Annulé','Terminé'].includes(x.data.status)).sort((a,b)=>a.data.date.localeCompare(b.data.date))[0]?.data||null;
 const priorities=tasks.filter(t=>!['na','unknown'].includes(t.status)).map(t=>({...t,group:t.status==='done'?6:t.due&&t.due<today?0:t.due===today?1:t.status==='blocked'?2:t.status==='confirm'?3:t.due?4:5,rank:t.status==='doing'?0:t.ai?1:2,family:''}));
 for(const x of events){const d=x.data;if(!d.title||!(d.planSource||d.resourceTask||d.task47||d.kind==='Rapport / travail à rendre')||d.status==='Annulé')continue;
  const due=d.request47?d.deadline48||d.date:d.endDate||d.date||'',status=d.status==='Terminé'?'done':'todo';
  priorities.push({title:d.title,due,status,group:status==='done'?6:due<today&&due?0:due===today?1:due?4:5,rank:2,ai:false,family:['Karim','Parents'].includes(d.request47)?d.request47:''});
 }
 return {ai,aiDone,skills,experiences:skills.filter(x=>x.practice).length,mastered:skills.filter(x=>x.mastered===2).length,current,late,missing,next,priorities,groups:groups.map((g,i)=>({title:g[0],total:g[2].length,tasks:tasks.filter(x=>x.i===i),done:tasks.filter(x=>x.i===i&&x.status==='done').length})),events,grades:grades.map(x=>({...x.data,recordId:x.id})),formation,modules:modules.map(x=>({id:x.id,name:x.data.name})), vacation:data('vacation'), goal:data('goal'),weeklyGoals:data('weekly-goals'),coaching:records.coaching||[]};
}

// Calculated from synchronized school records only, not device notification state.
export function pedagogicalNotices57(model,progress,today,examRows=[]){
 const rows=[],seen=new Set(),add=(key,title,body,view,priority=false,date='')=>{if(!seen.has(key)){seen.add(key);rows.push({key,title,body,view,priority,date})}};
 const end=new Date(today+'T12:00:00Z');end.setUTCDate(end.getUTCDate()+7);const horizon=end.toISOString().slice(0,10);
 for(const t of model.late)add('late:'+t.title,'À rattraper',t.title,'tasks33',true,t.due||t.date||'');
 for(const t of model.current)add('day:'+t.title,'Aujourd’hui',t.title,'agenda',true,t.date||today);
 for(const x of model.events){const d=x.data;if(!d.date||['Annulé','Terminé'].includes(d.status))continue;
 if(d.date>=today&&d.date<=horizon&&['Examen officiel','Examen blanc','Rapport / travail à rendre','Révision','QCM'].includes(d.kind))add('up:'+x.id,'Échéance à venir',d.title,'agenda',true,d.date);
 if(d.pending48)add('pending:'+x.id,'Tâche à programmer',d.title,'agenda',true,d.deadline48||d.date);}
 for(const r of examRows)if(!r.note&&!r.future&&r.expected&&r.expected<=today)add('grade:'+r.id,'Note à renseigner',r.title,'bilan',true,r.expected);
 const cutoff=new Date(today+'T12:00:00Z');cutoff.setUTCDate(cutoff.getUTCDate()-30);const since=cutoff.toISOString().slice(0,10);
 for(const r of model.coaching||[]){if(!r.deleted&&r.data?.status==='done'&&r.at?.slice(0,10)>=since&&/^\d+-\d+$/.test(r.id)){const [i,j]=r.id.split('-').map(Number),task=model.groups[i]?.tasks.find(t=>t.j===j);if(task?.status==='done')add('task:'+r.id,'Tâche terminée',task.title,'tasks33',false,r.at.slice(0,10))}}
 for(const x of model.events){const d=x.data;if(x.at?.slice(0,10)>=since&&d.status==='Terminé'&&(d.task47||d.planSource||d.resourceTask||d.kind==='Rapport / travail à rendre'))add('event:'+x.id,'Tâche terminée',d.title,'agenda',false,x.at.slice(0,10))}
 for(const q of (progress.history||[]).slice(-30))if(q.total>0&&String(q.date||'').slice(0,10)>=since)add('qcm:'+q.date,'Résultat du QCM',String(q.title||'Session')+' · '+q.score+'/'+q.total,'bilan',false,String(q.date).slice(0,10));
 return rows.sort((a,b)=>Number(b.priority)-Number(a.priority)||String(b.date).localeCompare(String(a.date)));
}
