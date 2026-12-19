import assert from 'node:assert/strict';
class E{constructor(){this.isConnected=true;this.children=[];this.innerHTML='';this.textContent='';this.classList={add(){}};this.nodes=new Map()}querySelector(s){if(!this.nodes.has(s))this.nodes.set(s,new E());return this.nodes.get(s)}querySelectorAll(){return []}prepend(x){this.children.unshift(x)}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}}
const host=new E(),app=new E(),store=new Map(),realCrypto=globalThis.crypto;
Object.defineProperty(globalThis,'crypto',{configurable:true,value:{randomUUID:()=>realCrypto.randomUUID(),subtle:{importKey:async()=>({}),decrypt:async()=>new TextEncoder().encode('mockstudent').buffer,digest:async()=>Uint8Array.from('7c477a93b45d63e4bf5496fca3321fa3fcc6b03b49c42d2ba9d6fb09746ee27e'.match(/../g).map(x=>parseInt(x,16))).buffer}}});
const mem={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
// Fresh device: no saved supervision identifier.
const group=Array.from({length:10},(_,i)=>['G'+i,'',['Étape '+i+'|Pourquoi']]);
const rec={id:'8-0',rev:'1',at:'2026-12-17T12:01:00Z',data:{status:'done'}};
const remote={history:[],answers:[],v28Records:{coaching:[rec]}};
const original={history:[],answers:[]},fakeDate='2026-12-17';
const session={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
Object.assign(globalThis,{localStorage:mem,sessionStorage:session,cloudReady:true,cloudAuthorized:true,cloudUser:{uid:'mockhk'},currentView:'home',S:original,V32_GROUPS:group,V35_LESSONS:[['IA']],a37Official:[],a42ResourceTask:{id:'r',data:{date:'2026-12-16',resourceTask:true,status:'Prévu',title:'Calendrier'}},a29ISO:()=>fakeDate,a29Occurs:()=>false,ai51:()=>['Actif aujourd’hui','ok'],priorities51:()=>[],v33Icon:()=>'<span></span>',esc:x=>String(x??''),document:{querySelector:()=>host,createElement:()=>new E(),getElementById:()=>app},cloud:{loadSupervision:async target=>{assert.equal(target,'mockstudent');return {progress:remote}}},more:()=>{},home:()=>{host.innerHTML='local'},navUpdate:()=>{},go:v=>{currentView=v;home()},gap51:()=>1,examStatus54:()=>[],duration49:ms=>String(ms)+' ms',lessonMarkup61:()=>'<p>Exercice à réaliser</p>',resultsBody55:(_e,_g,p)=>'<p>Résultats '+p.history.length+'</p>',moreMarkup57:()=>'<button data-page="courses" onclick="go(this.dataset.page)">Cours</button>',coursesMarkup59:()=>'<p>Supports pédagogiques</p>'});
await import('./v52-supervision.mjs');
await new Promise(r=>setTimeout(r,30));
let body=app.querySelector('#mirror55page');
assert.match(body.innerHTML,/Salam Karim/);assert.match(body.innerHTML,/1\/1 apprentissages terminés/);assert.match(body.innerHTML,/Actif aujourd’hui/);
assert.match(app.innerHTML,/Supervision HK/);assert.match(app.innerHTML,/Statistiques/);assert.match(app.innerHTML,/Historique/);assert.match(app.innerHTML,/Lecture seule/);assert.doesNotMatch(app.innerHTML,/v53ownhome|v53studenthome/);assert.doesNotMatch(body.innerHTML,/Parcours disponible/);
const sections=['Intelligence artificielle','Aujourd’hui','À rattraper','Manquants','Mes priorités','Prochaine échéance','Mes tâches','Mes objectifs','Vacances','Mon bilan'];for(const label of sections)assert.ok(body.innerHTML.includes(label));
assert.equal(S,original);assert.deepEqual(S,{history:[],answers:[]});assert.equal(mem.getItem('aps-supervision-target-v53:mockhk'),null);
go('bilan');assert.match(app.innerHTML,/Lecture seule/);assert.equal(S,original);go('more');assert.match(body.innerHTML,/data-m79="notify76"/);assert.match(body.innerHTML,/Youssef/);assert.doesNotMatch(body.innerHTML,/onclick=|disabled/);go('courses');assert.match(body.innerHTML,/Supports pédagogiques/);go('digital33');assert.match(body.innerHTML,/Exercice à réaliser/);assert.match(body.innerHTML,/Non chronométré/);go('backup');assert.match(body.innerHTML,/Progression synchronisée/);assert.equal(S,original);go('home');assert.match(body.innerHTML,/1\/1 apprentissages terminés/);
cloud.loadSupervision=async()=>{throw Error('permission-denied')};app.querySelector('#mirrorRefresh63').onclick();await new Promise(r=>setTimeout(r,20));assert.match(app.querySelector('#mirror63status').textContent,/Impossible de charger/);assert.equal(S,original);
console.log('HK sans sélecteur, même progression, nouvel appareil, lecture seule, navigation et erreur explicite : OK.');
