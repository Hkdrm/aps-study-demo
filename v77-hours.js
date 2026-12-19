/* V77 — Ligne « temps de travail » sur l'Accueil (demande HK).
   Total = estimation de départ (temps-travail.json) + heures déclarées à chaque publication (release-history.json).
   Indépendant de la mise en page : la ligne est ajoutée à la fin de l'Accueil, quel que soit son style. */
(()=>{
'use strict';
let total=null,loading=null;
const num=h=>{h=Number(h);return Number.isFinite(h)&&h>0&&h<=2000?h:0};
async function load(){
  if(total!==null)return total;
  loading??=(async()=>{try{
    const [a,b]=await Promise.all(['temps-travail.json','release-history.json'].map(f=>fetch(new URL(f,location.href),{cache:'no-store'}).then(r=>r.ok?r.json():null)));
    const sum=num(a?.avant)+(Array.isArray(b)?b.reduce((s,r)=>s+num(r?.hours),0):0);
    total=sum>0?Math.round(sum*2)/2:0;
  }catch{total=0}return total})();
  return loading;
}
function place(){
  const app=document.getElementById('app');if(!app||typeof currentView==='undefined')return;
  const mirror=currentView==='mirror55:home';if(currentView!=='home'&&!mirror)return;
  const host=mirror?app.querySelector('#mirror55page'):(app.querySelector('.home66')||app.querySelector('.v33wrap')||app);
  if(!host||host.querySelector('.hours77'))return;
  const want=currentView;load().then(h=>{if(!h||currentView!==want||host.querySelector('.hours77')||!host.isConnected)return;
    const b=document.createElement('button');b.type='button';b.className='hours77';
    b.innerHTML='<span aria-hidden="true">⏱</span><span>Environ <strong>'+String(h).replace('.',',')+' h</strong> de travail sur '+(mirror?'l’app':'ton app')+'</span><span class="v33chevron" aria-hidden="true">›</span>';
    b.setAttribute('aria-label','Environ '+String(h).replace('.',',')+' heures de travail sur '+(mirror?'l’app':'ton app')+'. Voir les nouveautés');
    b.onclick=()=>mirror&&typeof window.apsSeg76==='function'?window.apsSeg76('releaseHistory39'):go('releaseHistory39');host.append(b)});
}
new MutationObserver(place).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
const css=document.createElement('style');css.textContent='.hours77{display:flex;align-items:center;gap:8px;width:100%;margin:2px 0 0;padding:8px 12px;border:0;border-radius:12px;background:transparent;color:var(--v33sub,#8e8e93);font-size:12px;text-align:left;min-height:36px}.hours77 strong{color:var(--v33text,inherit);font-weight:600}.hours77>span:nth-child(2){flex:1}';document.head.append(css);
window.apsHours77={load,place};
})();
