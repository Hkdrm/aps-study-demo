// Écran sans défilement : chaque page tient sur un écran d'iPhone.
// 1) Mise en page plus compacte (CSS). 2) Les rubriques qui dépassent sont repliées
// en lignes « titre › » (une seule ouverte à la fois). 3) Les longues listes sont
// découpées en pages ‹ 1/4 ›. Aucune fonction n'est supprimée : tout reste à un toucher.
(function init(){
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',init,{once:true});return;}
  if(window.fitEcran)return;
  const css=`
  header .pill{display:none}
  header h1{font-size:22px!important;margin:0!important}
  header{padding-top:max(8px,env(safe-area-inset-top))!important;padding-bottom:6px!important}
  footer{display:none!important}
  #app{padding-top:6px!important}
  #app h2{margin:4px 0 8px!important}
  #app .panel{padding:12px 14px!important;margin:8px 0!important}
  #app .menu-list>button{padding:11px 14px!important}
  #app .v64stack{gap:10px!important}
  details.fit80{background:var(--v33card,var(--panel));border-radius:12px;margin:6px 0;border:0}
  details.fit80>summary{list-style:none;display:flex;align-items:center;gap:8px;padding:10px 14px;font-weight:600;font-size:15px;cursor:pointer;min-height:22px}
  details.fit80>summary::-webkit-details-marker{display:none}
  details.fit80>summary span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  details.fit80>summary small{color:var(--v33sub,var(--muted));font-weight:500;font-size:13px}
  details.fit80>summary::after{content:'›';font-size:22px;line-height:1;color:var(--v33sub,var(--muted));transition:transform .15s}
  details.fit80[open]>summary::after{transform:rotate(90deg)}
  details.fit80>.fit80body{padding:0 10px 10px}
  details.fit80>.fit80body>h3:first-child,details.fit80>.fit80body>h4:first-child{display:none}
  .fit80pager{display:flex;align-items:center;justify-content:center;gap:14px;margin:6px 0;font-size:14px;color:var(--v33sub,var(--muted))}
  .fit80pager button{width:auto!important;min-width:44px;min-height:36px;margin:0!important;padding:4px 12px!important;border-radius:10px}
  .fit80hide{display:none!important}
  #org49 .tiles49{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;margin:8px 0!important}
  #org49 .tiles49 .panel{padding:8px!important;font-size:12px}#org49 .tiles49 strong{font-size:17px!important}
  #org49 small.fit80clamp{-webkit-line-clamp:1}#org49 details.panel{margin:6px 0!important;padding:10px 14px!important}
  #app .v64stack>.r77hero{padding:8px 12px}
  #app [data-fit80row] .answer-box{padding:6px 10px!important;margin:4px 0!important}
  #app [data-fit80row] .answer-box p{margin:2px 0!important}
  #app [data-fit80row] details.correction{margin:4px 0!important}
  #app [data-fit80row] details.correction>summary{padding:6px 0!important}
  #app.fit80dense p,#app.fit80dense small,#app.fit80dense li{font-size:13px!important;line-height:1.3!important;margin-top:3px!important;margin-bottom:3px!important}
  #app.fit80dense .panel,#app.fit80dense .answer-box{padding:8px 10px!important;margin:6px 0!important}
  #app.fit80dense h3{margin:4px 0!important;font-size:16px!important}
  #app.fit80dense button{min-height:36px}
  #app.fit80dense details.fit80>summary{padding:8px 14px}#app.fit80dense details,#app.fit80dense details.fit80{margin:4px 0!important}#app.fit80dense h2{margin:2px 0 6px!important}
  #app .ia70tile{padding:10px!important;min-height:0!important;height:auto!important;aspect-ratio:auto!important}#app .ia70tile small{font-size:12px}
  #app .ia70card{padding:10px 14px!important}#app .ia70card:has(>button){display:flex;flex-wrap:wrap;gap:6px}#app .ia70card>button{min-height:36px!important;margin:0!important;padding:6px 10px!important;width:auto!important;flex:1 1 auto;font-size:13px}
  #org49 .tiles49 .panel{line-height:1.2;padding:6px 8px!important}#org49>.a29top button,#org49 select{min-height:34px!important;padding:6px!important}#org49 select{margin:4px 0!important}#org49 .tiles49 .panel small{font-size:11px!important}#org49 .tiles49 strong{margin-top:2px!important}
  #app .hk66bar{margin:0!important;padding:0!important;min-height:0!important;display:flex;align-items:center;justify-content:space-between}
  #app .hk66bar button{padding:2px 10px!important;min-height:30px!important;margin:0!important}
  header #bell57,header #bell46{padding:6px!important}
  /* Accueil */
  #app .home66{gap:6px!important}#app .home66quote{margin:0!important}#app .day76 .head51{padding:2px 0!important}#app .day76 h3{margin:4px 0!important}#app .v43home .v33greeting h2{font-size:25px!important;line-height:1.15}
  #app .v43home{gap:8px!important}
  #app .v43home .v33greeting small{font-size:12px}
  #app .v43home .v43ia .v33row{padding:8px 12px!important;min-height:0}
  #app .v43home .v43ia small{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
  #app .v43counts button{display:grid!important;grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:8px;align-items:center;padding:8px 10px!important;min-height:0!important}
  #app .v43counts button .v33icon{grid-row:1/3;width:28px;height:28px}
  #app .v43counts button strong{font-size:20px!important;line-height:1;text-align:left}
  #app .v43counts button small{font-size:11px;text-align:left;margin:0}
  #app .day76 .row51,#app .day76 .row76{min-height:0!important;padding:5px 0!important}
  #app .v43counts button{height:auto!important;max-height:60px}
  #app .home66shortcuts{gap:8px!important}
  #app .home66shortcuts .v33tile{display:flex!important;flex-direction:row!important;align-items:center;gap:6px;padding:8px!important;min-height:0!important;font-size:13px}
  #app .home66shortcuts .v33tile .v33icon{width:26px;height:26px;margin:0!important}
  #app .home66shortcuts .v33tile strong{font-size:13px!important;margin:0!important;white-space:nowrap;align-self:center}
  #app .hours77{padding:4px 8px!important;font-size:12px}
  #app textarea{min-height:40px!important;height:40px}#app label{margin-top:4px!important}#app textarea:focus{height:140px}
  #app p.fit80clamp{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;cursor:pointer}
  #app .home66quote p{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;margin:0}
  #app .v33greeting h2{font-size:28px!important;margin:0!important}`;
  const style=document.createElement('style');style.id='fit80css';style.textContent=css;document.head.appendChild(style);

  const app=()=>document.getElementById('app');
  const navH=()=>0;
  const overflow=()=>document.documentElement.scrollHeight-(innerHeight-navH())-0;
  const isHeading=el=>/^H[2-4]$/.test(el.tagName);
  const label=h=>{const c=h.cloneNode(true);c.querySelectorAll('small,svg,button').forEach(x=>x.remove());return c.textContent.trim().replace(/\s+/g,' ').slice(0,60);};
  const count=h=>{const s=h.querySelector('small');return s?s.textContent.trim():'';};

  // Groupes « titre + contenu » : un titre h3/h4 et ses frères qui suivent jusqu'au prochain titre.
  function groups(root){
    const out=[];
    root.querySelectorAll('h2,h3,h4').forEach(h=>{
      if(h.tagName==='H2'&&h.getBoundingClientRect().top+scrollY<innerHeight*.28)return;
      if(h.closest('summary,button,dialog,details.fit80,.fit80keep,[data-fit80row]'))return;
      if(!label(h))return;
      const parent=h.parentElement;if(!parent||parent===document.body)return;
      const card=h.parentElement.closest('.compact-home,.panel,section.v33list,section');
      if(card&&root.contains(card)&&card!==root&&card.querySelector('h2,h3,h4')===h&&!card.matches('.r77status,.r77module,.v33wrap,.v64stack,.home66,.r77views,.day76')&&!card.closest('details.fit80')){out.push({h,nodes:[card],card:true});return;}
      const nodes=[h];let n=h.nextElementSibling;
      while(n&&!isHeading(n)){nodes.push(n);n=n.nextElementSibling;}
      // Titre seul en tête d'une carte : on replie toute la carte.
      const top=parent.parentElement===root||(parent.parentElement?.parentElement===root&&root.children.length<=2);
      if(parent!==root&&parent.firstElementChild===h&&(top||(!n&&parent.children.length===nodes.length))&&parent.parentElement&&!parent.matches('.r77status,.r77module,.v33wrap,.v64stack,.home66,.r77views'))
        out.push({h,nodes:[parent],card:true});
      else if(nodes.length>1)out.push({h,nodes});
    });
    return out;
  }
  function fold(g){
    const first=g.nodes[0],d=document.createElement('details');d.className='fit80';
    const s=document.createElement('summary');s.innerHTML='<span></span><small></small>';
    s.firstChild.textContent=label(g.h);s.lastChild.textContent=count(g.h);
    const body=document.createElement('div');body.className='fit80body';
    first.before(d);d.append(s,body);g.nodes.forEach(x=>body.appendChild(x));
    d.addEventListener('toggle',()=>{if(d.open){app().querySelectorAll('details.fit80[open]').forEach(o=>{if(o!==d)o.open=false});pagers.length=0;paginate(body);for(const pg of pagers)while(overflow()>4&&pg.shrink());requestAnimationFrame(()=>d.scrollIntoView({block:'nearest'}));}});
  }
  // Listes longues : pages dont la taille s'adapte à la hauteur de l'écran.
  const pagers=[];
  function paginate(root){
    [root,...root.querySelectorAll('ul,ol,section,div,tbody')].forEach(list=>{
      const kids=[...list.children].filter(k=>!k.classList.contains('fit80pager'));
      if(kids.some(k=>k.dataset.fit80row)||list.parentElement?.closest('[data-fit80pg]'))return;
      if(kids.length<8)return;
      const sig=k=>k.tagName+'.'+k.className+'>'+(k.firstElementChild?.tagName||'');const counts={};kids.forEach(k=>counts[sig(k)]=(counts[sig(k)]||0)+1);
      const main=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];
      const rows=kids.filter(k=>sig(k)===main);if(rows.length<8||rows.length<kids.length*.7)return;
      let per=6,page=0;if(list!==root)list.dataset.fit80pg='1';rows.forEach(r=>r.dataset.fit80row='1');
      const pager=document.createElement('div');pager.className='fit80pager';
      pager.innerHTML='<button type="button" aria-label="Page précédente">‹</button><span></span><button type="button" aria-label="Page suivante">›</button>';
      const show=()=>{const pages=Math.ceil(rows.length/per);page=Math.min(page,pages-1);rows.forEach((r,i)=>r.classList.toggle('fit80hide',Math.floor(i/per)!==page));pager.children[1].textContent=(page+1)+' / '+pages+' · '+rows.length+' éléments';pager.children[0].disabled=!page;pager.children[2].disabled=page===pages-1;};
      pager.children[0].onclick=()=>{page--;show();scrollTo(0,0)};pager.children[2].onclick=()=>{page++;show();scrollTo(0,0)};
      (list===root?rows.at(-1):list.tagName==='TBODY'?list.closest('table'):list).after(pager);show();
      const cols=Math.max(1,Math.round(list.getBoundingClientRect().width/Math.max(1,rows[0].getBoundingClientRect().width))||1);
      pagers.push({shrink(){const step=cols>1?cols:1;if(per-step<1)return false;const before=overflow();per-=step;show();if(overflow()>=before){per+=step;show();return false;}return true;},el:list});
      if(cols>1){per=cols*3;show();}
    });
  }
  let busy=false,timer=0;
  function run(){
    const root=app();if(!root||busy||['agenda'].includes(typeof currentView!=='undefined'?currentView:'')||document.body.classList.contains('quiz-mode'))return;
    busy=true;
    try{
      root.classList.remove('fit80dense');
      // Marge du bas = place exacte occupée par la barre d'onglets (ni plus, ni moins).
      const nav=document.getElementById('nav'),nr=nav?.getBoundingClientRect();
      if(nr&&nr.height&&nr.bottom>=innerHeight-40&&nr.top>innerHeight/2)document.body.style.setProperty('padding-bottom',Math.ceil(innerHeight-nr.top+6)+'px','important');
      if(overflow()>4){
        root.querySelectorAll('p,small').forEach(p=>{if(p.closest('details,button,summary,.answer-box')||p.parentElement.closest('.fit80clamp')||p.querySelector('p,small')||p.textContent.length<(p.tagName==='SMALL'?90:140))return;p.classList.add('fit80clamp');p.title='Toucher pour lire la suite';p.addEventListener('click',()=>p.classList.toggle('fit80clamp'),{once:false});});
        // Les détails natifs ouverts d'office sont refermés (un toucher pour les rouvrir).
        root.querySelectorAll('details[open]:not(.fit80)').forEach(d=>{if(overflow()>4)d.open=false;});
        pagers.length=0;paginate(root);
        for(const pg of pagers)while(overflow()>4&&pg.shrink());
        for(const pass of [0,1,2]){
          const gs=groups(root).reverse();
          for(const g of gs){
            if(overflow()<=4)break;
            if(!g.nodes[0].isConnected||g.nodes[0].closest('details.fit80'))continue;
            // 1er passage : ne pas replier le haut de l'écran. 2e passage : tout sauf la première rubrique.
            if(pass===0&&g.h.getBoundingClientRect().top+scrollY<innerHeight*.28)continue;
            if(pass===1&&g===gs.at(-1))continue;
            if(g.nodes.some(x=>x.closest('details.fit80')))continue;
            fold(g);
          }
        }
        if(overflow()>4){root.classList.add('fit80dense');for(const pg of pagers)while(overflow()>4&&pg.shrink());}
      }
    }finally{busy=false;}
  }
  const schedule=()=>{if(busy)return;clearTimeout(timer);timer=setTimeout(run,60);};
  new MutationObserver(m=>{if(m.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&!n.matches?.('details.fit80,.fit80pager'))))schedule();}).observe(document.body,{childList:true,subtree:true});
  addEventListener('resize',schedule);
  window.fitEcran={run,overflow};
  schedule();
})();
