const test=require('node:test');const assert=require('node:assert/strict');const C=require('./core.js');
const F=(id,date,odo,liters,total,full=true,type='Gasolina',station='')=>({id,date,odo,liters,total,price:total/liters,full,type,station});
function car(extra={}){return C.normalizeCar(Object.assign({id:'c1',car:{name:'Teste',tank:50,budget:1500,goal:11},
 fuelings:[F('f1','2026-11-01',10000,40,240),F('f2','2026-11-10',10400,10,62,false),F('f3','2026-11-20',10800,30,186),F('f4','2026-12-01',11250,36,216)],
 expenses:[{id:'e1',date:'2026-12-05',cat:'Seguro',value:200,note:'Parcela'}],
 reminders:[{id:'r1',name:'Óleo',everyKm:10000,everyMonths:12,lastKm:5000,lastDate:'2026-06-01'}],
 docs:[{id:'d1',name:'IPVA',due:'2027-01-10',repeat:'year'}]},extra));}
test('consumo tanque cheio com parcial no ciclo',()=>{
 const cy=C.computeCycles(car().fuelings);
 assert.equal(cy.f3.dist,800);assert.equal(cy.f3.liters,40);assert.equal(cy.f3.kml,20);
 assert.equal(cy.f4.kml,12.5);assert.ok(Math.abs(cy.f4.cpk-216/450)<1e-9);
 assert.equal(C.previewCycle(car(),F('x','2026-12-10',11700,36,216),null).kml,12.5);
});
test('parse e calc3 brasileiros',()=>{
 assert.equal(C.parseNum('1.234,56'),1234.56);assert.equal(C.parseKm('45.230'),45230);
 assert.equal(C.calc3('total',{liters:10,price:6}),60);assert.equal(C.calc3('liters',{total:60,price:6}),10);
});
test('autonomia, ritmo e prazos',()=>{
 const S=car(),est=C.estimateFuel(S,'2026-12-03');
 assert.ok(est&&est.range>0&&est.pct<=1);assert.ok(C.kmPerDay(S,'2026-12-03')>0);
 const st=C.reminderStatus(S.reminders[0],11250,'2026-12-03');assert.equal(st.kmLeft,3750);
 const nx=C.nextDeadlines(S,'2026-12-23',3);assert.equal(nx[0].name,'IPVA');assert.equal(nx[0].state,'soon');
 assert.match(C.deadlinesICS(S,'2026-12-23'),/BEGIN:VEVENT[\s\S]*TRIGGER:-P7D/);
});
test('gastos, custo de ter o carro e relatório',()=>{
 const S=car(),t=C.monthTotals(S,'2026-12');assert.equal(t.total,416);assert.equal(t.fuel,216);
 const o=C.ownershipStats(S,'2026-12-23');assert.ok(o.total>0&&o.cpk>0&&o.perMonth>0);
 assert.match(C.reportText(S,'2026-12','2026-12-23'),/Gasto no mês/);
 assert.match(C.toCSV(S),/abastecimento;2026-11-01/);
});
test('histórico busca sem acento e filtro categoria',()=>{
 const S=car();S.expenses.push({id:'e2',date:'2026-12-06',cat:'Manutenção',value:300,note:'Troca de óleo'});
 assert.equal(C.historyItems(S,'exp','oleo','').length,1);
 assert.equal(C.historyItems(S,'exp','','Seguro').length,1);
 assert.equal(C.historyItems(S,'fuel','','').length,4);
});
test('normalização compatível e defensiva',()=>{
 const db=C.normalizeDB({fuelings:[F('f1','2026-11-01',10000,40,240),{bad:1}],expenses:[],prefs:{theme:'x'},lastBackup:'2026-12-01',extra:7});
 assert.equal(db.cars[0].fuelings.length,1);assert.equal(db.prefs.theme,'auto');assert.equal(db.extra,7);
 const old=C.normalizeDB(null);assert.equal(old.cars.length,1);
});
test('etanol, viagem e demo realista',()=>{
 const S=car();const a=C.ethanolAdvice(S,6,4);assert.ok(a.breakEven>0);
 const tr=C.tripCalc(S,600,12,6,40);assert.equal(tr.liters,50);assert.equal(tr.total,340);
 const d=C.makeDemo('2026-12-23');assert.ok(d.fuelings.length>10&&d.docs.length>=3&&d.reminders.length>=3);
});
test('IPVA 2027: tabelas oficiais SP e MG para todos os finais',()=>{
 const sp={1:'2027-01-11',2:'2027-01-12',3:'2027-01-13',4:'2027-01-14',5:'2027-01-15',6:'2027-01-18',7:'2027-01-19',8:'2027-01-20',9:'2027-01-21',0:'2027-01-22'};
 const mg={1:'2027-02-15',2:'2027-02-15',3:'2027-02-16',4:'2027-02-16',5:'2027-02-17',6:'2027-02-17',7:'2027-02-18',8:'2027-02-18',9:'2027-02-19',0:'2027-02-19'};
 for(const [end,due] of Object.entries(sp))assert.equal(C.ipvaInfo({uf:'SP',plateEnd:+end}).due,due,'SP final '+end);
 for(const [end,due] of Object.entries(mg))assert.equal(C.ipvaInfo({uf:'MG',plateEnd:+end}).due,due,'MG final '+end);
});
test('IPVA 2027: cota única exatamente 3% menor e economia confere',()=>{
 const a=C.ipvaInfo({uf:'SP',plateEnd:1,value:1000});
 assert.equal(a.single,970);assert.equal(a.saving,30);
 const b=C.ipvaInfo({uf:'MG',plateEnd:9,value:1234.56});
 assert.equal(b.single,1197.52);assert.equal(b.saving,37.04);
 assert.equal(Math.round((b.value-b.single)*100)/100,b.saving);
 const c=C.ipvaInfo({uf:'SP',plateEnd:5});
 assert.equal(c.single,null);assert.equal(c.saving,null);
});
test('IPVA 2027: sem cadastro mostra as duas janelas; normalização segura',()=>{
 const info=C.ipvaInfo(null);
 assert.equal(info.registered,false);
 assert.deepEqual(info.windows.map(w=>[w.name,w.window]),
  [['São Paulo','11 a 22 de janeiro de 2027'],['Minas Gerais','15 a 19 de fevereiro de 2027']]);
 assert.equal(C.ipvaInfo({uf:'RJ',plateEnd:3}).registered,false);
 assert.equal(C.ipvaInfo({uf:'SP'}).registered,false);
 assert.equal(C.plateEndOf('ABC1D23'),3);assert.equal(C.plateEndOf('XYZ-9080'),0);assert.equal(C.plateEndOf(''),null);
 const car=C.normalizeCar({car:{plate:'ABC1D23'},ipva:{uf:'MG',plateEnd:'7',value:800}});
 assert.deepEqual(car.ipva,{uf:'MG',plateEnd:7,value:800});
 assert.deepEqual(C.normalizeCar({}).ipva,{uf:'',plateEnd:null,value:0});
 assert.deepEqual(C.normalizeCar({ipva:{uf:'XX',plateEnd:42,value:-5}}).ipva,{uf:'',plateEnd:null,value:0});
});
test('IPVA 2027 cadastrado entra nos prazos, alerta e calendário',()=>{
 const S=car({ipva:{uf:'SP',plateEnd:1,value:1000}});
 const nx=C.nextDeadlines(S,'2026-12-23');
 const ip=nx.find(x=>x.kind==='ipva');assert.ok(ip);assert.equal(ip.due,'2027-01-11');
 assert.match(C.deadlinesICS(S,'2026-12-23'),/SUMMARY:IPVA 2027/);
 const al=C.buildAlerts(S,'2027-01-05').find(a=>a.id==='ipva');
 assert.ok(al);assert.match(al.text,/11\/01\/2027/);
 assert.equal(C.buildAlerts(car(),'2026-12-23').some(a=>a.id==='ipva'),false);
});
