// V78 : une tâche se clôture seulement après un vrai travail. Pure rule, no global state.
(function(root){
 const MIN_MS=2*60*1000,MIN_TEXT=30;
 function isTask(kind,d){return kind==='coaching'||!!(d&&(d.task47||d.request47||d.assigned71))}
 function closing(kind,prev,data){
  if(kind==='events')return data?.status==='Terminé'&&prev?.status!=='Terminé'&&isTask(kind,data);
  if(kind==='coaching')return data?.status==='done'&&prev?.status!=='done';
  return false;
 }
 // Worked time from start/pause records of one key, running session included.
 function workMs(rows,key,now=Date.now()){
  let t=0,run=0;
  for(const r of (rows||[]).filter(r=>r&&!r.deleted&&r.data?.key===key&&Number.isFinite(Date.parse(r.at))).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at))){
   if(r.data.action==='start'&&!run)run=Date.parse(r.at);
   if(r.data.action==='pause'&&run){t+=Math.max(0,Date.parse(r.at)-run);run=0}
  }
  return t+(run?Math.max(0,now-run):0);
 }
 // A programmed slot of the task itself that has already ended counts as work time.
 function slotPassed(d,now=Date.now()){
  if(!d||d.pending48||d.allDay||!d.date||!/^\d{2}:\d{2}$/.test(d.endTime||d.time||''))return false;
  return Date.parse((d.endDate||d.date)+'T'+(d.endTime||d.time)+':00')<=now;
 }
 function text(kind,d){return String(kind==='coaching'?d?.comment||'':d?.comment47||d?.report76||'').trim()}
 // Returns '' when allowed, otherwise the message to show.
 function check({kind,prev,data,timing,key,now=Date.now()}){
  if(!closing(kind,prev,data))return '';
  if(workMs(timing,key,now)<MIN_MS&&!(kind==='events'&&slotPassed(prev||data,now)))return 'Pour clôturer cette tâche, lance le chronomètre et travaille au moins 2 minutes dessus. Le temps est visible par HK.';
  const t=text(kind,data);
  if(t&&t.length<MIN_TEXT)return 'Décris en au moins '+MIN_TEXT+' caractères ce que tu as réellement fait.';
  return '';
 }
 root.apsProof78={MIN_MS,MIN_TEXT,isTask,closing,workMs,slotPassed,check};
})(typeof window!=='undefined'?window:globalThis);
