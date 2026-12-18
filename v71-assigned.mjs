// Immutable, account-scoped assignment projection. Existing progress records win.
export const categories71=Object.freeze({agenda:'Ajouter à l’agenda',update:'Mettre à jour',complete:'Compléter des informations',learn:'Apprendre / Réviser',other:'Autre action'});
export function validateAssignment71(data){
 const title=String(data.title||'').trim(),description=String(data.description||'').trim(),deadline=String(data.deadline||''),category=data.category,requestedBy=data.requestedBy;
 if(!title||title.length>150||description.length>3000||!Object.hasOwn(categories71,category)||!['Karim','Parents'].includes(requestedBy))throw Error('Tâche invalide.');
 if(deadline&&(!/^\d{4}-\d{2}-\d{2}$/.test(deadline)||!Number.isFinite(Date.parse(deadline+'T12:00:00Z'))||new Date(deadline+'T12:00:00Z').toISOString().slice(0,10)!==deadline))throw Error('Échéance invalide.');
 return {title,description,deadline,category,requestedBy};
}
export function mergeAssignments71(progress,rows){
 const existing=progress?.v28Records?.events||[],ids=new Set(existing.map(r=>r.id)),add=[];
 for(const row of rows){
  const id='assigned71:'+row.id;
  if(ids.has(id))continue;
  try{const d=validateAssignment71(row.data),at=row.data.at?.toDate?.()?.toISOString?.()||row.data.at;
   if(typeof at!=='string'||!Number.isFinite(Date.parse(at)))continue;
   ids.add(id);add.push({id,rev:'assigned71',at,deleted:false,data:{assigned71:true,taskCategory71:d.category,task47:true,request47:d.requestedBy,title:d.title,description:d.description,kind:'Personnel',status:'Prévu',date:d.deadline,deadline48:d.deadline,pending48:true,allDay:true}});
  }catch{}
 }
 if(!add.length)return progress;
 return {...(progress||{history:[],answers:[]}),v28Records:{...(progress?.v28Records||{}),events:[...existing,...add]}};
}
