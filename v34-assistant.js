
/* V34: contextual prompt composer, account-scoped history, no API credentials. */
const V34_CONTEXT={
home:['Organisation','Aide-moi à organiser mes priorités et mes études. Je souhaite…'],
study:['Études APS','Aide-moi à mieux comprendre mes cours et à réviser efficacement. Ma question : '],
revise:['Études APS','Explique-moi progressivement cette notion de mon cours : '],
reviseFull:['Études APS','Aide-moi à construire une révision complète de ce chapitre : '],
reviseExpress:['Études APS','Aide-moi à revoir les notions essentielles de : '],
reviseTools:['Méthode de travail','Propose-moi une méthode pour mieux apprendre : '],
setup:['QCM','Aide-moi à préparer des exercices sur : '],
tests:['Examens blancs','Aide-moi à préparer mon prochain examen sans faire le travail à ma place. Je voudrais…'],
errors:['Corrections','Aide-moi à comprendre mes erreurs et à éviter de les répéter. Voici la notion : '],
history:['Résultats','Aide-moi à analyser ma méthode de révision. Je voudrais…'],
bilan:['Résultats','Aide-moi à améliorer mes résultats scolaires. Voici ce que je veux travailler : '],
chapters:['Études APS','Aide-moi à maîtriser ce chapitre : '],
levels:['Études APS','Aide-moi à progresser étape par étape sur : '],
flash:['Mémorisation','Aide-moi à mémoriser cette notion avec des exemples et des flashcards : '],
courses:['Cours','Explique-moi cette notion de cours avec des exemples simples : '],
agenda:['Organisation','Aide-moi à organiser ma semaine et mes révisions. Voici mes contraintes : '],
formation:['Formation','Je vais suivre une formation. Aide-moi à préparer les informations et les questions à poser à mon établissement. Je voudrais…'],
formationLegacy33:['Formation','Aide-moi à préparer et suivre ma formation. Ma question : '],
formationEdit33:['Formation','Aide-moi à comprendre quelles informations rechercher pour mon dossier de formation. Je voudrais…'],
report:['Formation','Aide-moi à structurer mon rapport de formation sans inventer mes expériences. Je voudrais…'],
vacances:['Vacances','Aide-moi à organiser mes vacances en équilibrant repos, loisirs et études. Je voudrais…'],
goals33:['Objectifs','Aide-moi à définir des objectifs réalistes et mesurables. Je souhaite…'],
review33:['Méthode de travail','Agis comme un coach pédagogique et aide-moi à améliorer ma méthode de travail. Je voudrais…'],
tasks33:['Organisation','Explique-moi comment réaliser cette tâche, étape par étape : '],
digital33:['Intelligence artificielle et code','Aide-moi à apprendre à utiliser l’IA et à programmer. Je voudrais…'],
aps1Menu:['APS 1','Aide-moi à comprendre une notion du module APS 1 : '],
aps1Detail:['APS 1','Explique-moi cette notion du module APS 1 : '],
aps3Menu:['APS 3','Aide-moi à comprendre une notion du module APS 3 : '],
aps3Detail:['APS 3','Explique-moi cette notion du module APS 3 : '],
coverageAudit:['Études APS','Aide-moi à identifier les notions à approfondir : '],
more:['Autonomie','Aide-moi à développer mon autonomie dans mes études. Je voudrais…'],
aiHistory34:['Intelligence artificielle','Aide-moi à approfondir une question précédente : ']
};
let v34Draft=null,v34HistoryFilter='',v34HistoryTheme='',v34LastFocus=null;
function v34Allowed(){return !!(cloudReady&&cloudAuthorized&&cloudUser?.uid)&&!(session?.active&&(session.official||session.mode==='exam'||session.deadline>0));}
function v34Context(){
 if(session?.active&&session.qs?.[session.i]){const q=session.qs[session.i];return {theme:session.locked?'Corrections':'QCM',view:'quiz',prompt:(session.locked?'Aide-moi à comprendre le raisonnement derrière cette question, avec des exemples : ':'Aide-moi à comprendre la notion derrière cette question sans me donner directement la réponse : ')+String(q.q||'').slice(0,1800)+'\nMa question : '};}
 const view=String(currentView).replace(/^mirror55:/,'');
 if(view==='category33'){const g=V32_GROUPS[v33CategoryIndex];if(g){const open=document.querySelector('.v32task[open]');const task=open?.querySelector('summary')?.firstChild?.textContent?.trim();return {theme:g[0],view,prompt:task?'Aide-moi à réaliser cette tâche : '+task+'. Explique-moi les étapes et propose un exercice pratique. Ma question : ':'Aide-moi à progresser dans ce domaine : '+g[0]+'. Je voudrais…'};}}
 if(view==='formationEdit33'){const last=typeof v33Trail!=='undefined'?v33Trail[v33Cursor]:null;const field=typeof V33_FIELDS!=='undefined'?V33_FIELDS.find(f=>f[0]===last?.param):null;if(field)return {theme:'Formation',view,prompt:'Aide-moi à renseigner cette partie de mon dossier de formation : '+field[1]+'. Je voudrais…'};}
 const [theme,prompt]=V34_CONTEXT[view]||['Études APS','Aide-moi à comprendre ce sujet et à progresser étape par étape. Ma question : '];return {theme,view,prompt};
}
function v34Mount(){if(document.getElementById('v34fab'))return;const b=document.createElement('button');b.id='v34fab';b.type='button';b.hidden=true;b.setAttribute('aria-label','Demander à ChatGPT');b.title='Demander à ChatGPT';b.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z M20 2v4 M18 4h4"/></svg>';b.addEventListener('click',()=>v34Open());document.body.append(b);const d=document.createElement('dialog');d.id='v34dialog';d.setAttribute('aria-labelledby','v34title');d.addEventListener('close',()=>{v34Draft=null;if(v34LastFocus?.isConnected)v34LastFocus.focus();});document.body.append(d);}
function v34Refresh(){v34Mount();const b=document.getElementById('v34fab');b.hidden=!v34Allowed();const d=document.getElementById('v34dialog');if(!v34Allowed()&&d.open)d.close();}
function v34Open(record){if(!v34Allowed())return;v34Mount();const d=document.getElementById('v34dialog');if(d.open)return;v34LastFocus=document.activeElement;v34Draft=record?{theme:record.theme,view:record.view,prompt:record.question}:v34Context();v34Draft.preview=!!session?.preview;d.innerHTML='<div class="v34head"><div><h2 id="v34title">Demander à ChatGPT</h2><small>'+esc(v34Draft.theme)+'</small></div><button type="button" aria-label="Fermer" onclick="v34Close()">✕</button></div><label for="v34prompt">Complète ta question</label><textarea id="v34prompt" rows="6" maxlength="6000">'+esc(v34Draft.prompt)+'</textarea><p class="v34note">'+(session?.preview?'Mode essai : aucune question n’est enregistrée dans APS Study. Si tu ouvres ChatGPT, ses propres paramètres d’historique s’appliquent.':'Copier ou ouvrir enregistre la question dans l’historique de ce compte. Aucun résultat ni réponse ChatGPT n’est envoyé automatiquement.')+'</p><div class="v34actions"><button type="button" class="primary" onclick="v34Use(\'open\')">Ouvrir ChatGPT ↗</button><button type="button" onclick="v34Use(\'copy\')">Copier la question</button><button type="button" onclick="document.getElementById(\'v34prompt\').value=v34Draft.prompt">Réinitialiser</button></div><p role="status" id="v34status"></p>';d.showModal();}
function v34Close(){const d=document.getElementById('v34dialog');if(d?.open)d.close();}
function v34Normalize(s){return String(s||'').trim().replace(/\s+/g,' ');}
function v34Rows(){return v28Rows('aiQuestions').filter(x=>typeof x.data?.question==='string').sort((a,b)=>String(b.data.lastAt||b.at).localeCompare(String(a.data.lastAt||a.at)));}
function v34SaveQuestion(d,q,action){if(!v34Allowed())return false;if(d?.preview||session?.preview)return true;const existing=v34Rows().find(x=>x.data.theme===d.theme&&v34Normalize(x.data.question)===v34Normalize(q));const now=new Date().toISOString();return v28Write('aiQuestions',{theme:d.theme,view:d.view,question:q,firstAt:existing?.data.firstAt||now,lastAt:now,lastAction:action,count:(existing?.data.count||0)+1},existing?.id);}
async function v34Copy(q){try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(q);return true;}}catch{}const e=document.getElementById('v34prompt');if(!e)return false;e.focus();e.select();try{return document.execCommand('copy');}catch{return false;}}
async function v34Use(action){if(!v34Draft||!v34Allowed())return;const draft=v34Draft,e=document.getElementById('v34prompt'),q=e.value.trim(),status=document.getElementById('v34status');if(!q){status.textContent='Écris une question.';return;}if(q.length>6000)return;
 if(action==='open'){if(!v34SaveQuestion(draft,q,action)){status.textContent='Historique non enregistré : réessaie.';return;}const url='https://chatgpt.com/?q='+encodeURIComponent(q);window.open(url,'_blank','noopener,noreferrer');status.textContent=draft.preview?'Question non enregistrée dans APS Study. Si nécessaire, utilise Copier.':'Question enregistrée. Si ChatGPT ne reprend pas le texte, utilise Copier.';return;}
 const ok=await v34Copy(q);if(!ok){status.textContent='Copie automatique indisponible : sélectionne et copie le texte.';return;}const saved=v34SaveQuestion(draft,q,action);status.textContent=draft.preview?'Question copiée, sans enregistrement dans APS Study.':saved?'Question copiée et enregistrée. Colle-la dans ChatGPT.':'Question copiée, mais historique non enregistré.';}
function v34History(){const all=v34Rows(),themes=[...new Set(all.map(x=>x.data.theme))].sort();v33Shell('Historique IA','<section class="v34summary"><div><strong>'+all.length+'</strong><small>Questions uniques</small></div><div><strong>'+themes.length+'</strong><small>Thèmes explorés</small></div></section><section class="v33list v34filters"><label>Rechercher<input id="v34search" placeholder="Rechercher une question…" value="'+esc(v34HistoryFilter)+'" oninput="v34HistoryFilter=this.value;v34RenderRows()"></label><label>Thème<select id="v34theme" onchange="v34HistoryTheme=this.value;v34RenderRows()"><option value="">Tous les thèmes</option>'+themes.map(t=>'<option value="'+esc(t)+'" '+(t===v34HistoryTheme?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label><button type="button" onclick="v34Export()">Exporter JSON</button></section><section id="v34rows" class="v33list"></section><p><small>Historique des questions copiées ou ouvertes depuis APS Study, pas des conversations ChatGPT. Sauvegarde individuelle existante. Export à conserver dans un dépôt GitHub privé uniquement.</small></p>','more');v34RenderRows();}
function v34RenderRows(){const el=document.getElementById('v34rows');if(!el)return;const search=v34HistoryFilter.trim().toLocaleLowerCase('fr'),rows=v34Rows().filter(x=>(!v34HistoryTheme||x.data.theme===v34HistoryTheme)&&(!search||x.data.question.toLocaleLowerCase('fr').includes(search)));el.innerHTML=rows.length?rows.map(x=>'<article class="v34record"><small>'+esc(x.data.theme)+' · '+esc(new Date(x.data.lastAt||x.at).toLocaleString('fr-CH'))+'</small><p>'+esc(x.data.question)+'</p><div class="row"><button type="button" data-id="'+esc(x.id)+'" onclick="v34Reopen(this.dataset.id)">Reprendre</button><button type="button" data-id="'+esc(x.id)+'" onclick="v34Remove(this.dataset.id)">Supprimer</button></div></article>').join(''):'<p class="v34empty">Aucune question à afficher.</p>';}
function v34Reopen(id){const r=v34Rows().find(x=>x.id===id);if(r)v34Open(r.data);}
function v34Remove(id){if(v34Allowed()&&v34Rows().some(x=>x.id===id)&&confirm('Supprimer cette question de ton historique APS Study ?')&&v28Write('aiQuestions',{},id,true))v34History();}
function v34Export(){if(!v34Allowed())return;const rows=v34Rows().map(x=>({id:x.id,...x.data}));const blob=new Blob([JSON.stringify({schema:1,exportedAt:new Date().toISOString(),questions:rows},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='aps-historique-ia-'+a29ISO(new Date())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
