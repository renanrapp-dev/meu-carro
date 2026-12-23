const test=require('node:test');const assert=require('node:assert/strict');
const fs=require('fs');const {JSDOM,VirtualConsole}=require('jsdom');const C=require('./core.js');
const html=fs.readFileSync('index.html','utf8');
function seed(){
  const today=new Date(),iso=today.toISOString().slice(0,10),dm=C.makeDemo(iso);
  // datas locais podem diferir do UTC perto da meia-noite; demo relativo basta para navegação
  return {v:2,active:'c1',lastBackup:null,updatedAt:Date.now(),prefs:{haptics:false,badges:true,theme:'auto',notif:false},
   cars:[{id:'c1',car:{name:'Onix Teste',plate:'ABC1D23',tank:50,budget:1500,goal:11,odoNow:null},
    fuelings:dm.fuelings,expenses:dm.expenses,reminders:dm.reminders,docs:dm.docs,budgets:dm.budgets,budgetsDemo:true,lastType:'Gasolina',demo:true}]};
}
async function load(url='http://localhost/'){
  const errors=[],vc=new VirtualConsole();
  vc.on('jsdomError',e=>{if(!/Could not load|Not implemented: navigation/.test(e.message))errors.push(e.message);});
  const dom=new JSDOM(html,{url,runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
   beforeParse(w){
     w.localStorage.setItem('meucarro.v2',JSON.stringify(seed()));
     w.matchMedia=q=>({matches:false,media:q,addEventListener(){},removeEventListener(){}});
     w.scrollTo=()=>{};w.URL.createObjectURL=()=>'blob:teste';w.URL.revokeObjectURL=()=>{};
     w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(t,p)=>p==='measureText'?()=>({width:10}):(typeof p==='string'?()=>{}:undefined),set:()=>true});
     w.HTMLCanvasElement.prototype.toBlob=cb=>cb(new w.Blob(['x'],{type:'image/png'}));
     w.addEventListener('error',e=>errors.push(e.message));
   }});
  await new Promise(r=>setTimeout(r,80));
  const w=dom.window,d=w.document;
  const click=el=>{assert.ok(el,'elemento para clicar existe');el.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}));};
  const q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)];
  const act=(a,extra='')=>q(`[data-act="${a}"]${extra}`);
  const view=()=>q('#view').textContent;
  const tab=()=>{const b=q('.dock [aria-current="page"]');return b?b.dataset.tab:null;};
  const sheet=()=>q('#scrim').hidden?'':q('#sbody').textContent;
  return {dom,w,d,errors,click,q,qa,act,view,tab,sheet};
}
test('dock leva às quatro seções e ajustes',async()=>{
 const x=await load();assert.equal(x.tab(),'hoje');assert.match(x.view(),/Autonomia estimada/);
 for(const [t,txt] of [['hist','Tudo'],['an','Mês'],['carro','Manutenção'],['hoje','Autonomia']]){
   x.click(x.q(`.dock [data-tab="${t}"]`));assert.equal(x.tab(),t);assert.match(x.view(),new RegExp(txt));}
 x.click(x.act('tab','[data-tab="set"]'));assert.match(x.view(),/Ajustes/);
 x.click(x.act('tab','[data-tab="hoje"]'));assert.equal(x.tab(),'hoje');assert.deepEqual(x.errors,[]);
});
test('hoje: ações rápidas abrem folhas certas e fecham',async()=>{
 const x=await load();
 for(const [a,txt] of [['addfuel','Novo lançamento'],['addexp','Outro gasto'],['remnew','Novo lembrete'],['docnew','Novo documento']]){
   x.click(x.q(`.qacts [data-act="${a}"]`));assert.match(x.sheet(),new RegExp(txt));
   x.click(x.act('closesheet'));assert.equal(x.sheet(),'');}
 assert.deepEqual(x.errors,[]);
});
test('hoje: autonomia, prazos, mês e marcas levam ao destino filtrado',async()=>{
 const x=await load();
 x.click(x.q('.hero [data-act="go"]'));assert.equal(x.tab(),'an');assert.match(x.view(),/Custo médio por mês/);
 x.click(x.q('.dock [data-tab="hoje"]'));
 const dl=x.q('.dlrow');assert.ok(dl);x.click(dl);assert.match(x.sheet(),/Editar (lembrete|documento)/);x.click(x.act('closesheet'));
 x.click(x.q('.legend [data-hist="fuel"]'));assert.equal(x.tab(),'hist');assert.match(x.view(),/Abastecimentos/);assert.doesNotMatch(x.view(),/Parcela do seguro/);
 x.click(x.q('.dock [data-tab="hoje"]'));x.click(x.q('.legend [data-hist="exp"]'));assert.match(x.view(),/Seguro/);
 assert.deepEqual(x.errors,[]);
});
test('hoje: score abre pilares e pilar leva às análises; alerta abre edição',async()=>{
 const x=await load();const sc=x.act('scoreopen');if(sc){x.click(sc);const pl=x.q('.pillars [data-act="go"]');assert.ok(pl);x.click(pl);assert.equal(x.tab(),'an');}
 x.click(x.q('.dock [data-tab="hoje"]'));
 const al=x.q('.albtn');if(al){x.click(al);assert.ok(x.sheet()||x.tab()==='an');if(x.sheet())x.click(x.act('closesheet'));}
 assert.deepEqual(x.errors,[]);
});
test('análises: abas, estatísticas, categorias, calendário e mês do gráfico',async()=>{
 const x=await load();x.click(x.q('.dock [data-tab="an"]'));
 assert.match(x.view(),/Calendário de gastos/);
 const day=x.qa('.cd.has')[0];if(day){x.click(day);const item=x.q('.dayd [data-act="edit"]');if(item){x.click(item);assert.match(x.sheet(),/Editar/);x.click(x.act('closesheet'));}}
 const cat=x.q('[data-act="gocat"]');assert.ok(cat);x.click(cat);assert.equal(x.tab(),'hist');
 x.click(x.q('.dock [data-tab="an"]'));
 x.click(x.q('[data-act="an"][data-v="per"]'));assert.match(x.view(),/Custo de ter o carro/);
 const bar=x.q('[data-act="pickmonth"]');x.click(bar);assert.match(x.view(),/Calendário de gastos/);
 x.click(x.q('[data-act="an"][data-v="cmp"]'));assert.match(x.view(),/contra|Sem dados/);
 x.click(x.q('[data-act="an"][data-v="tools"]'));assert.match(x.view(),/Etanol ou gasolina/);
 assert.deepEqual(x.errors,[]);
});
test('ferramentas calculam etanol e viagem ao digitar',async()=>{
 const x=await load('http://localhost/?tab=an&an=tools');
 const set=(id,v)=>{const i=x.q(id);i.value=v;i.dispatchEvent(new x.w.Event('input',{bubbles:true}));};
 set('#eth-g','6,00');set('#eth-e','4,00');assert.match(x.q('#eth-res').textContent,/Abasteça|Tanto faz/);
 set('#trip-km','600');set('#trip-pr','6,00');set('#trip-kml','12');assert.match(x.q('#trip-res').textContent,/Litros|50/);
 assert.deepEqual(x.errors,[]);
});
test('histórico: filtros, busca, limpar, mês e linha do tempo',async()=>{
 const x=await load();x.click(x.q('.dock [data-tab="hist"]'));
 x.click(x.q('[data-act="filter"][data-v="fuel"]'));assert.doesNotMatch(x.view(),/Parcela do seguro/);
 const inp=x.q('#hist-q');inp.value='posto';inp.dispatchEvent(new x.w.Event('input',{bubbles:true}));
 assert.match(x.view(),/lançamento/);x.click(x.act('clearsearch'));assert.equal(x.q('#hist-q').value,'');
 const mh=x.q('[data-act="gomonth"]');x.click(mh);assert.equal(x.tab(),'an');assert.match(x.view(),/Calendário/);
 x.click(x.q('.dock [data-tab="hist"]'));x.click(x.q('[data-act="filter"][data-v="line"]'));assert.match(x.view(),/Primeiro registro|Passou de/);
 const te=x.q('.tebtn');if(te){x.click(te);assert.match(x.sheet(),/Editar/);x.click(x.act('closesheet'));}
 assert.deepEqual(x.errors,[]);
});
test('carro: feito, renovar, editar e exportar prazos',async()=>{
 const x=await load();x.click(x.q('.dock [data-tab="carro"]'));
 assert.match(x.view(),/previsão:/);
 x.click(x.act('remdone'));assert.match(x.sheet(),/Feito agora/);x.click(x.act('closesheet'));
 x.click(x.act('docdone'));assert.match(x.sheet(),/Renovar documento/);x.click(x.act('closesheet'));
 x.click(x.act('remnew'));const tpl=x.q('[data-act="remtpl"]');x.click(tpl);assert.ok(x.q('#r-name').value.length>0);x.click(x.act('closesheet'));
 x.click(x.act('exportics'));await new Promise(r=>setTimeout(r,30));
 assert.deepEqual(x.errors,[]);
});
test('folha: voltar do navegador fecha sem trocar de tela',async()=>{
 const x=await load();x.click(x.q('.dock [data-tab="carro"]'));
 x.click(x.act('remnew'));assert.match(x.sheet(),/Novo lembrete/);
 x.w.history.back();await new Promise(r=>setTimeout(r,60));
 assert.equal(x.sheet(),'');assert.equal(x.tab(),'carro');assert.deepEqual(x.errors,[]);
});
test('FAB e menu: lançamento, segmento e itens do menu',async()=>{
 const x=await load();x.click(x.q('.fab'));assert.match(x.sheet(),/Abastecimento/);
 x.click(x.q('[data-act="seg"][data-v="exp"]'));assert.match(x.sheet(),/Categoria/);x.click(x.act('closesheet'));
 for(const a of ['addfuel','addexp','remnew','docnew','repeatlast']){
   x.click(x.q(`#fmenu [data-act="${a}"]`));assert.ok(x.sheet().length>0,a);x.click(x.act('closesheet'));}
 assert.deepEqual(x.errors,[]);
});
test('salvar abastecimento pela folha e desfazer exclusão',async()=>{
 const x=await load();x.click(x.q('.fab'));
 const set=(id,v)=>{const i=x.q(id);i.value=v;i.dispatchEvent(new x.w.Event('input',{bubbles:true}));};
 const odo=x.q('#f-odo').placeholder.replace(/\D/g,'');
 set('#f-odo',String(+odo+400));set('#f-liters','35');set('#f-total','210');
 x.q('#f').dispatchEvent(new x.w.Event('submit',{bubbles:true,cancelable:true}));
 assert.equal(x.sheet(),'');assert.match(x.q('#toast').textContent,/Abastecimento salvo/);
 x.click(x.q('.dock [data-tab="hist"]'));const row=x.q('.row');x.click(row);assert.match(x.sheet(),/Editar abastecimento/);
 x.click(x.act('delask'));x.click(x.act('delyes'));assert.match(x.q('#toast').textContent,/Excluído/);
 x.click(x.act('undo'));assert.match(x.view(),/lançamentos/);
 assert.deepEqual(x.errors,[]);
});
test('ajustes: tema, backup, veículos e atalhos por URL',async()=>{
 const x=await load();x.click(x.act('tab','[data-tab="set"]'));
 x.click(x.q('[data-act="theme"][data-v="dark"]'));assert.equal(x.d.documentElement.dataset.theme,'dark');
 x.click(x.act('exportjson'));await new Promise(r=>setTimeout(r,30));
 x.click(x.act('cars'));assert.match(x.sheet(),/Seus veículos/);
 x.click(x.act('newcar'));assert.match(x.sheet(),/Novo veículo/);x.click(x.act('closesheet'));
 const y=await load('http://localhost/?tab=carro&add=doc');assert.equal(y.tab(),'carro');assert.match(y.sheet(),/Novo documento/);
 assert.deepEqual(x.errors,[]);assert.deepEqual(y.errors,[]);
});
test('nenhum botão morto em todas as telas',async()=>{
 const app=fs.readFileSync('app.js','utf8');
 const known=new Set([...app.matchAll(/^\s{2}'?([a-z][a-z0-9-]*)'?:/gmi)].map(m=>m[1]));
 const x=await load(),seen=new Set();
 for(const t of ['hoje','hist','an','carro','set']){
   if(t==='set')x.click(x.act('tab','[data-tab="set"]'));else x.click(x.q(`.dock [data-tab="${t}"]`));
   x.qa('[data-act]').forEach(el=>seen.add(el.dataset.act));
   if(t==='an')for(const v of ['per','cmp','tools']){x.click(x.q(`[data-act="an"][data-v="${v}"]`));x.qa('[data-act]').forEach(el=>seen.add(el.dataset.act));}
 }
 x.qa('#fmenu [data-act]').forEach(el=>seen.add(el.dataset.act));
 const dead=[...seen].filter(a=>!known.has(a));
 assert.deepEqual(dead,[]);assert.deepEqual(x.errors,[]);
});
test('IPVA 2027: sem cadastro mostra SP e MG; cadastrar SP e MG confere data e cota única',async()=>{
 const x=await load();
 assert.match(x.view(),/IPVA 2027/);
 assert.match(x.view(),/São Paulo[\s\S]*11 a 22 de janeiro de 2027/);
 assert.match(x.view(),/Minas Gerais[\s\S]*15 a 19 de fevereiro de 2027/);
 // cadastrar SP: final pré-preenchido da placa ABC1D23
 x.click(x.q('.ipva [data-act="ipvaedit"]'));assert.match(x.sheet(),/Estado de registro/);
 assert.equal(x.q('#ipva-end').value,'3');
 x.click(x.q('[data-act="ipvauf"][data-v="SP"]'));
 const val=x.q('#ipva-value');val.value='1000';val.dispatchEvent(new x.w.Event('input',{bubbles:true}));
 assert.match(x.q('#ipva-prev').textContent,/13\/01\/2027/);
 assert.match(x.q('#ipva-prev').textContent,/970,00/);
 assert.match(x.q('#ipva-prev').textContent,/economiza/);
 x.q('#f').dispatchEvent(new x.w.Event('submit',{bubbles:true,cancelable:true}));
 assert.equal(x.sheet(),'');
 assert.match(x.view(),/São Paulo · final de placa 3/);
 assert.match(x.view(),/Cota única vence em 13\/01\/2027/);
 assert.match(x.view(),/970,00/);assert.match(x.view(),/30,00/);
 assert.match(x.view(),/não substitui a guia oficial/);
 const saved=JSON.parse(x.w.localStorage.getItem('meucarro.v2'));
 assert.deepEqual(saved.cars[0].ipva,{uf:'SP',plateEnd:3,value:1000});
 // editar para MG final 9 com outro valor
 x.click(x.q('.ipva [data-act="ipvaedit"]'));
 x.click(x.q('[data-act="ipvauf"][data-v="MG"]'));
 const end=x.q('#ipva-end');end.value='9';end.dispatchEvent(new x.w.Event('change',{bubbles:true}));
 const val2=x.q('#ipva-value');val2.value='1234,56';val2.dispatchEvent(new x.w.Event('input',{bubbles:true}));
 assert.match(x.q('#ipva-prev').textContent,/19\/02\/2027/);
 assert.match(x.q('#ipva-prev').textContent,/1\.197,52/);
 x.q('#f').dispatchEvent(new x.w.Event('submit',{bubbles:true,cancelable:true}));
 assert.match(x.view(),/Minas Gerais · final de placa 9/);
 assert.match(x.view(),/Cota única vence em 19\/02\/2027/);
 assert.match(x.view(),/37,04/);
 // também aparece na área de documentos do Carro
 x.click(x.q('.dock [data-tab="carro"]'));
 assert.match(x.view(),/Documentos e vencimentos[\s\S]*IPVA 2027/);
 // remover volta às alternativas e desfazer restaura
 x.click(x.q('.ipva [data-act="ipvaedit"]'));x.click(x.act('ipvadel'));
 assert.match(x.view(),/11 a 22 de janeiro de 2027/);
 x.click(x.act('undo'));assert.match(x.view(),/Minas Gerais · final de placa 9/);
 assert.deepEqual(x.errors,[]);
});
