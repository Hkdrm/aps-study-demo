// V52 – read-only supervision and deadline computation (pure, no Firebase writes).
const DAY = 24 * 60 * 60 * 1000;
const validDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const deadline = s => validDate(s) ? Date.parse(s + 'T23:59:59.999') : NaN;
const resolved = (k,d) => k === 'events' ? ['Terminé','Annulé'].includes(d.status) : ['done','na'].includes(d.status);
const task = (k,d,id) => k === 'coaching' ? /^\d+-\d+$/.test(id) : !!(d.task47 || d.planSource || d.resourceTask || d.kind === 'Rapport / travail à rendre' || d.request47);
const due = (k,d) => k === 'coaching' ? d.due : d.deadline48 || d.endDate || d.date;
const sorted = records => (Array.isArray(records) ? records : []).filter(r=>r && typeof r.id==='string' && Number.isFinite(Date.parse(r.at))).slice().sort((a,b)=>String(a.at).localeCompare(String(b.at)) || String(a.rev).localeCompare(String(b.rev)));

export function supervisionSnapshot(progress, now=Date.now(), titleFor=()=>null){
  const result={late:[],history:[],sessions:0,answered:0,weeklySessions:0};
  if(!progress || typeof progress!=='object') return result;
  result.sessions=Array.isArray(progress.history)?progress.history.length:0;
  result.answered=Array.isArray(progress.answers)?progress.answers.length:0;
  result.weeklySessions=(Array.isArray(progress.history)?progress.history:[]).filter(h=>Date.parse(h?.date)>now-7*DAY&&Date.parse(h?.date)<=now).length;
  for(const kind of ['events','coaching']){
    const groups=new Map();
    for(const r of sorted(progress.v28Records?.[kind])){
      const a=groups.get(r.id)||[];a.push(r);groups.set(r.id,a);
    }
    for(const [id, records] of groups){
      const last=records.at(-1), data=last.data||{};
      if(!task(kind,data,id) || last.deleted || resolved(kind,data)) continue;
      let started=null;
      for(let i=0;i<records.length;i++){
        const rec=records[i], d=rec.data||{}, start=Date.parse(rec.at);
        if(start>now) break;
        if(rec.deleted || resolved(kind,d)){started=null;continue;}
        if(!task(kind,d,id))continue;
        const end=Math.min(now, i+1<records.length ? Date.parse(records[i+1].at) : now);
        const expires=deadline(due(kind,d));
        if(Number.isFinite(expires) && Math.max(expires,start)<end){
          const began=Math.max(expires,start);
          started=started===null?began:Math.min(began,started);
        }
      }
      if(started===null)continue;
      const remaining=Math.max(0,started+2*DAY-now);
      result.late.push({kind,id,title:typeof data.title==='string'?data.title:titleFor(id)||'Tâche',due:due(kind,data),status:data.status||'todo',started,remaining,critical:remaining===0});
    }
    for(const r of sorted(progress.v28Records?.[kind])){
      if(Date.parse(r.at)>now||!task(kind,r.data||{},r.id))continue;
      const d=r.data||{};
      result.history.push({kind,id:r.id,at:r.at,title:typeof d.title==='string'?d.title:titleFor(r.id)||'Tâche',status:r.deleted?'Supprimée':d.status||'todo',due:due(kind,d)||null});
    }
  }
  result.late.sort((a,b)=>a.started-b.started);
  result.history.sort((a,b)=>b.at.localeCompare(a.at));
  return result;
}
