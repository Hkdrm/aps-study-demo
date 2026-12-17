import assert from 'node:assert/strict';
class E{constructor(){this.isConnected=true;this.children=[];this.innerHTML='';this.textContent='';this.classList={add(){}};this.nodes=new Map()}querySelector(s){if(!this.nodes.has(s))this.nodes.set(s,new E());return this.nodes.get(s)}querySelectorAll(){return []}prepend(x){this.children.unshift(x)}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}}
const host=new E(),app=new E(),store=new Map(),realCrypto=globalThis.crypto;
Object.defineProperty(globalThis,'crypto',{configurable:true,value:{randomUUID:()=>realCrypto.randomUUID(),subtle:{digest:async()=>Uint8Array.from('7c477a93b45d63e4bf5496fca3321fa3fcc6b03b49c42d2ba9d6fb09746ee27e'.match(/../g).map(x=>parseInt(x,16))).buffer}}});
const mem={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
mem.setItem('aps-supervision-target-v53:mockhk','mockstudent');
const group=Array.from({length:10},(_,i)=>['G'+i,'',['Étape '+i+'|Pourquoi']]);
const rec={id:'8-0',rev:'1',at:'2026-12-17T12:01:00Z',data:{status:'done'}};
const remote={history:[],answers:[],v28Records:{coaching:[rec]}};
const original={history:[],answers:[]},fakeDate='2026-12-17';
const session={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
Object.assign(globalThis,{localStorage:mem,sessionStorage:session,cloudReady:true,cloudAuthorized:true,cloudUser:{uid:'mockhk'},currentView:'home',S:original,V32_GROUPS:group,V35_LESSONS:[['IA']],a37Official:[],a42ResourceTask:{id:'r',data:{date:'2026-12-16',resourceTask:true,status:'Prévu',title:'Calendrier'}},a29ISO:()=>fakeDate,a29Occurs:()=>false,ai51:()=>['Actif aujourd’hui','ok'],priorities51:()=>[],v33Icon:()=>'<span></span>',esc:x=>String(x??''),document:{querySelector:()=>host,createElement:()=>new E(),getElementById:()=>app},cloud:{loadSupervision:async()=>({progress:remote})},more:()=>{},home:()=>{host.innerHTML='local'},navUpdate:()=>{},go:v=>{currentView=v;home()},gap51:()=>1,examStatus54:()=>[],resultsBody55:(_e,_g,p)=>'<p>Résultats '+p.history.length+'</p>',moreMarkup57:()=>'<button data-page="courses" onclick="go(this.dataset.page)">Cours</button>',coursesMarkup59:()=>'<p>Supports pédagogiques</p>'});
await import('./v52-supervision.mjs');
await new Promise(r=>setTimeout(r,30));
assert.match(host.innerHTML,/1\/1 apprentissages terminés/);assert.match(host.innerHTML,/Actif aujourd’hui/);assert.match(host.innerHTML,/Lecture seule/);assert.match(host.innerHTML,/Mon espace HK/);assert.match(host.innerHTML,/Vue Youssef/);assert.equal(S,original);assert.deepEqual(S,{history:[],answers:[]});assert.equal(mem.getItem('aps-supervision-target-v53:mockhk'),'mockstudent');
go('bilan');assert.match(app.innerHTML,/Lecture seule/);assert.equal(S,original);go('more');let body=app.querySelector('#mirror55page');assert.match(body.innerHTML,/Supervision HK/);assert.match(body.innerHTML,/data-more57/);assert.doesNotMatch(body.innerHTML,/onclick=|disabled/);go('courses');assert.match(body.innerHTML,/Supports pédagogiques/);go('backup');assert.match(body.innerHTML,/Progression synchronisée/);assert.equal(S,original);app.querySelector('#v53ownhome').onclick();await new Promise(r=>setTimeout(r,20));assert.match(host.innerHTML,/0\/1 apprentissages terminés/);
console.log('17 assertions : accueil HK distant, données séparées, retour espace individuel.');
