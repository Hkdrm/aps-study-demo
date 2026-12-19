// V76 — Planification des notifications iPhone (Web Push).
// Module pur, sans accès réseau : utilisé par le robot d'envoi (tools/push76-send.mjs)
// et par les tests. Il décide QUOI envoyer à un instant donné ; l'envoi est ailleurs.

export const TZ76='Europe/Zurich';
export const DEFAULT_PREFS76=Object.freeze({
  tasks:true,        // rappel avant chaque tâche ou événement daté et horodaté
  lead:60,           // minutes avant
  morning:true,      // récap « Ma journée »
  morningAt:'07:30',
  exams:true,        // examens J-7, J-1 et le matin même
  assigned:true,     // nouvelle tâche assignée par HK
  pending:false,     // le soir : tâches passées restées « Prévu »
  quiet:false,       // V78 : 24 h sur 24 par défaut ; silence choisi par l'élève
  quietFrom:'22:00',
  quietTo:'07:00',
  versions:true      // V77 : nouvelle version publiée (demande HK)
});
const LEADS=[10,15,30,60,120,1440];
const EXAM_KINDS=['Examen officiel','Examen blanc'];

export function cleanPrefs76(raw){
  const p={...DEFAULT_PREFS76};
  for(const k of ['tasks','morning','exams','assigned','pending','quiet','versions'])if(typeof raw?.[k]==='boolean')p[k]=raw[k];
  if(LEADS.includes(Number(raw?.lead)))p.lead=Number(raw.lead);
  if(/^([01]\d|2[0-3]):[0-5]\d$/.test(String(raw?.morningAt||'')))p.morningAt=raw.morningAt;
  for(const k of ['quietFrom','quietTo'])if(/^([01]\d|2[0-3]):[0-5]\d$/.test(String(raw?.[k]||'')))p[k]=raw[k];
  // Avant la V78, le silence 21 h - 8 h était imposé par défaut : sans plage choisie, on repasse en 24 h sur 24.
  if(raw&&!raw.quietFrom)p.quiet=false;
  if(p.quietFrom===p.quietTo)p.quiet=false;
  return p;
}

// Même règle que v28Rows dans index.html : dernière révision par identifiant, sans les supprimées.
export function latestRows76(records){
  const m=new Map();
  for(const x of Array.isArray(records)?records:[]){if(!x?.id)continue;const old=m.get(x.id);if(!old||(x.at+x.rev)>(old.at+old.rev))m.set(x.id,x)}
  return [...m.values()].filter(x=>!x.deleted);
}

// Heure locale suisse -> instant UTC (gère l'heure d'été).
export function zurichToUtc76(day,time='00:00'){
  const [y,mo,d]=day.split('-').map(Number),[h,mi]=time.split(':').map(Number);
  const guess=Date.UTC(y,mo-1,d,h,mi);
  const offset=t=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:TZ76,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date(t)).map(x=>[x.type,x.value]));return Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute)-t};
  let t=guess-offset(guess);t=guess-offset(t);return t;
}
export function zurichParts76(t){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:TZ76,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date(t)).map(x=>[x.type,x.value]));
  return {day:p.year+'-'+p.month+'-'+p.day,time:p.hour+':'+p.minute,hour:+p.hour};
}
const addDays=(day,n)=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const validDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||''));
const validTime=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(String(s||''));
const short=(s,n=120)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s};
// V77 : temps de travail déclaré à la publication (release-history.json, champ hours), ex. « · environ 4 h de travail de HK ».
export function hoursText76(r){const h=Number(r?.hours);if(!Number.isFinite(h)||h<=0||h>500)return '';const v=Math.round(h*2)/2;return ' · environ '+String(v).replace('.',',')+' h de travail'}
const leadText=m=>m>=1440?'Demain':m>=60?'Dans '+(m/60)+' h':'Dans '+m+' min';

/**
 * @param {object} o
 * @param {object} o.progress  document users/{uid}/progress/production .progress
 * @param {object} o.prefs     réglages (nettoyés par cleanPrefs76)
 * @param {number} o.now       instant courant (ms)
 * @param {number} o.window    largeur de la fenêtre d'envoi (ms), = intervalle du robot + marge
 * @param {Set<string>} o.sent clés déjà envoyées (anti-doublon)
 * @param {Array} o.assigned   tâches assignées [{id,title,at(ms)}]
 * @param {object} o.release   dernière version publiée {release,date,title} (release-history.json)
 * @returns {Array<{key,title,body,url,tag}>}
 */
export function plan76({progress,prefs,now,window=20*60000,sent=new Set(),assigned=[],release=null}){
  const p=cleanPrefs76(prefs),out=[],push=(key,body,url,title='APS Study')=>{if(!sent.has(key)&&!out.some(x=>x.key===key))out.push({key,title,body:short(body,180),url,tag:key})};
  const local=zurichParts76(now);
  const mins=v=>+v.slice(0,2)*60+ +v.slice(3),qa=mins(p.quietFrom),qb=mins(p.quietTo);
  const isQuiet=t=>{if(!p.quiet)return false;const q=zurichParts76(t),m=mins(q.time);return qa<qb?(m>=qa&&m<qb):(m>=qa||m<qb)};
  // Pendant le silence choisi, un rappel est reporté à la fin de la plage au lieu d'être perdu.
  const deliver=t=>{if(!isQuiet(t))return t;const q=zurichParts76(t),m=mins(q.time);return zurichToUtc76(qa>qb&&m>=qa?addDays(q.day,1):q.day,p.quietTo)};
  const inWindow=t=>t<=now&&t>now-window;
  const events=latestRows76(progress?.v28Records?.events).filter(x=>x.data?.title&&validDay(x.data.date)&&!['Annulé','Terminé'].includes(x.data.status));

  if(p.tasks)for(const x of events){
    const d=x.data;if(!validTime(d.time)||EXAM_KINDS.includes(d.kind))continue;
    const start=zurichToUtc76(d.date,d.time),at=deliver(start-p.lead*60000);
    if(at<start&&inWindow(at))push('task:'+x.id+':'+d.date+'T'+d.time+':'+p.lead,leadText(p.lead)+' · '+d.time+' : '+d.title,'./?v=agenda&id='+encodeURIComponent(x.id));
  }
  if(p.exams)for(const x of events){
    const d=x.data;if(!EXAM_KINDS.includes(d.kind))continue;
    for(const [n,label] of [[7,'Dans 7 jours'],[1,'Demain'],[0,'Aujourd’hui']]){
      const at=deliver(zurichToUtc76(addDays(d.date,-n),n===0?'07:00':'18:00'));
      if(inWindow(at))push('exam:'+x.id+':'+d.date+':'+n,label+' : '+d.kind.toLowerCase()+' · '+d.title+(d.time&&n<2?' à '+d.time:''),'./?v=agenda&id='+encodeURIComponent(x.id));
    }
  }
  if(p.morning){
    const at=zurichToUtc76(local.day,p.morningAt);
    if(inWindow(at)){
      const today=events.filter(x=>x.data.date===local.day).sort((a,b)=>String(a.data.time||'99').localeCompare(String(b.data.time||'99')));
      if(today.length)push('morning:'+local.day,'Ma journée · '+today.length+(today.length>1?' éléments':' élément')+' : '+today.slice(0,3).map(x=>(x.data.time?x.data.time+' ':'')+x.data.title).join(', ')+(today.length>3?'…':''),'./?v=home');
    }
  }
  if(p.pending){
    const at=zurichToUtc76(local.day,'20:00');
    if(inWindow(at)){
      const late=events.filter(x=>x.data.status==='Prévu'&&x.data.date<=local.day&&(x.data.date<local.day||(validTime(x.data.time)&&x.data.time<'20:00')));
      if(late.length)push('pending:'+local.day,late.length+(late.length>1?' tâches à renseigner':' tâche à renseigner')+' : '+late.slice(0,2).map(x=>x.data.title).join(', '),'./?v=agenda');
    }
  }
  if(p.assigned&&!isQuiet(now))for(const a of Array.isArray(assigned)?assigned:[]){
    if(a?.id&&a.title&&Number.isFinite(a.at)&&a.at>now-2*86400000)push('assigned:'+a.id,'Nouvelle tâche de HK : '+a.title,'./?v=agenda');
  }
  // Nouvelle version : annoncée une fois, dans les 3 jours suivant sa date, hors silence.
  if(p.versions&&!isQuiet(now)&&Number.isSafeInteger(release?.release)&&validDay(release.date)&&release.date<=local.day&&addDays(release.date,3)>=local.day)
    push('version:'+release.release,'Nouvelle version V'+release.release+(release.title?' : '+release.title:'')+hoursText76(release),'./?v=releaseHistory39');
  // Le récap du matin suit l'heure choisie, même avant 8 h : c'est un réglage explicite.
  return out;
}
