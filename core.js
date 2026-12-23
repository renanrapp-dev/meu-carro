/* Meu Carro V2 - nucleo de calculo (sem DOM) */
var DAY=86400000;
var TYPES=['Gasolina','Etanol','Diesel','GNV'];
var CATS=['Manutenção','Peças','Seguro','IPVA e licenciamento','Financiamento','Estacionamento','Pedágio','Lavagem','Multa','Acessórios','Outros'];
var REM_TEMPLATES=[['Troca de óleo e filtro',10000,12],['Rodízio de pneus',10000,0],['Alinhamento e balanceamento',10000,12],['Correia dentada',60000,60],['Freios (pastilhas e discos)',30000,36],['Revisão geral',10000,12],['Bateria',0,36],['Filtro de ar',20000,24],['Ar-condicionado',0,12]];
var FIXED={'Seguro':1,'IPVA e licenciamento':1,'Manutenção':1,'Peças':1};
function pad2(n){return String(n).padStart(2,'0');}
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
function isoOf(d){return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());}
function dateOf(iso){var p=iso.split('-');return new Date(+p[0],+p[1]-1,+p[2]);}
function dayNum(iso){var p=iso.split('-');return Math.floor(Date.UTC(+p[0],+p[1]-1,+p[2])/DAY);}
function isoFromDay(t){var d=new Date(t*DAY);return d.getUTCFullYear()+'-'+pad2(d.getUTCMonth()+1)+'-'+pad2(d.getUTCDate());}
function todayISO(){return isoOf(new Date());}
function addDays(iso,n){var d=dateOf(iso);d.setDate(d.getDate()+n);return isoOf(d);}
function addMonths(iso,n){var d=dateOf(iso),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);var last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,last));return isoOf(d);}
function monthKey(iso){return iso.slice(0,7);}
function shiftMonth(key,n){return addMonths(key+'-01',n).slice(0,7);}
function monthDays(key){var p=key.split('-');return new Date(+p[0],+p[1],0).getDate();}
function cmpF(a,b){return a.date<b.date?-1:a.date>b.date?1:((a.odo-b.odo)||(a.id<b.id?-1:1));}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}

/* numeros digitados */
function parseNum(s){if(s==null)return NaN;s=String(s).trim().replace(/\s/g,'');if(s==='')return NaN;if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');return Number(s);}
function parseKm(s){if(s==null)return NaN;s=String(s).trim();if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return parseNum(s);}
function calc3(third,v){if(third==='total')return v.liters*v.price;if(third==='liters')return v.price>0?v.total/v.price:NaN;return v.liters>0?v.total/v.liters:NaN;}

/* formatacao */
var nf0=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0});
var nf1=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
var nf2=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
function n1(x){return nf1.format(x);}
function n2(x){return nf2.format(x);}
function brl(x){return 'R$ '+nf2.format(x);}
function brl0(x){return 'R$ '+nf0.format(x);}
function kmf(x){return nf0.format(x)+' km';}
function fmtDate(iso){var p=iso.split('-');return p[2]+'/'+p[1]+'/'+p[0];}
var WD=['dom','seg','ter','qua','qui','sex','sáb'];
function fmtDay(iso){var d=dateOf(iso);return WD[d.getDay()]+', '+pad2(d.getDate())+'/'+pad2(d.getMonth()+1);}
var fMonthLong=new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'});
var fMonthShort=new Intl.DateTimeFormat('pt-BR',{month:'short'});
function monthName(key){return fMonthLong.format(dateOf(key+'-01'));}
function monthShort(key){return fMonthShort.format(dateOf(key+'-01')).replace('.','');}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1);}
function pctTxt(d){return Math.round(Math.abs(d)*100)+'% '+(d>0?'acima':'abaixo');}

/* consumo pelo metodo do tanque cheio */
function computeCycles(fuelings){
  var s=fuelings.slice().sort(cmpF),res={},base=null,L=0,C=0,types={};
  for(var i=0;i<s.length;i++){
    var f=s[i];
    if(base!==null){L+=f.liters;C+=f.total;types[f.type]=1;}
    if(f.full){
      if(base!==null&&f.odo>base&&L>0){
        var dist=f.odo-base,ks=Object.keys(types);
        res[f.id]={kml:dist/L,dist:dist,liters:L,cost:C,cpk:C/dist,type:ks.length===1?ks[0]:null,date:f.date,id:f.id};
      }
      base=f.odo;L=0;C=0;types={};
    }
  }
  return res;
}
function cycleList(S){var c=computeCycles(S.fuelings);return Object.keys(c).map(function(k){return c[k];}).sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0;});}
function aggCycles(list){var d=0,l=0,c=0;list.forEach(function(x){d+=x.dist;l+=x.liters;c+=x.cost;});return list.length?{kml:d/l,dist:d,liters:l,cost:c,cpk:c/d,n:list.length}:null;}
function fuelCompare(cycles){
  var g={},out={};
  Object.keys(cycles).forEach(function(k){var c=cycles[k];if(!c.type)return;(g[c.type]=g[c.type]||[]).push(c);});
  Object.keys(g).forEach(function(t){var a=aggCycles(g[t]);out[t]={kml:a.kml,cpk:a.cpk,price:a.cost/a.liters,n:a.n};});
  return out;
}

/* quilometragem */
function readingsOf(S){
  var p=[];
  S.fuelings.forEach(function(f){p.push({t:dayNum(f.date),o:f.odo});});
  S.expenses.forEach(function(e){if(e.odo)p.push({t:dayNum(e.date),o:e.odo});});
  if(S.car&&S.car.odoNow&&S.car.odoNow.odo)p.push({t:dayNum(S.car.odoNow.date),o:S.car.odoNow.odo});
  p.sort(function(a,b){return a.t-b.t||a.o-b.o;});
  var out=[],mx=-1;p.forEach(function(x){if(x.o>=mx){out.push(x);mx=x.o;}});
  return out;
}
function currentOdo(S){var p=readingsOf(S);return p.length?p[p.length-1].o:0;}
function odoAt(pts,t){
  if(!pts.length)return null;
  if(t<=pts[0].t)return pts[0].o;
  var l=pts[pts.length-1];if(t>=l.t)return l.o;
  for(var i=0;i<pts.length-1;i++){var a=pts[i],b=pts[i+1];if(t>=a.t&&t<b.t){if(b.t===a.t)return b.o;return a.o+(b.o-a.o)*(t-a.t)/(b.t-a.t);}}
  return l.o;
}
function kmInMonth(pts,key){if(pts.length<2)return 0;var s=dayNum(key+'-01'),e=dayNum(shiftMonth(key,1)+'-01');return Math.max(0,odoAt(pts,e)-odoAt(pts,s));}
function crossDate(pts,target){for(var i=0;i<pts.length-1;i++){var a=pts[i],b=pts[i+1];if(a.o<target&&b.o>=target&&b.o>a.o){var f=(target-a.o)/(b.o-a.o);return isoFromDay(Math.round(a.t+(b.t-a.t)*f));}}return null;}
function odoConflict(S,date,odo,ignoreId){
  var t=dayNum(date),before=-1,after=Infinity;
  S.fuelings.concat(S.expenses).forEach(function(x){
    if(x.id===ignoreId||!x.odo)return;
    if(dayNum(x.date)<=t){if(x.odo>before)before=x.odo;}else{if(x.odo<after)after=x.odo;}
  });
  if(odo<before)return {kind:'before',odo:before};
  if(odo>after)return {kind:'after',odo:after};
  return null;
}
function previewCycle(S,cand,ignoreId){
  var list=S.fuelings.filter(function(f){return f.id!==ignoreId;}).concat([Object.assign({},cand,{id:'__new'})]);
  return computeCycles(list)['__new']||null;
}

/* gastos */
function monthTotals(S,key){
  var fuel=0,liters=0,cnt=0,other=0,cats={};
  S.fuelings.forEach(function(f){if(monthKey(f.date)===key){fuel+=f.total;liters+=f.liters;cnt++;}});
  S.expenses.forEach(function(e){if(monthKey(e.date)===key){other+=e.value;cats[e.cat]=(cats[e.cat]||0)+e.value;}});
  return {fuel:fuel,other:other,total:fuel+other,liters:liters,cnt:cnt,cats:cats};
}
function catSpend(S,key){var t=monthTotals(S,key),o={};if(t.fuel>0)o['Combustível']=t.fuel;Object.keys(t.cats).forEach(function(c){o[c]=t.cats[c];});return o;}
function dayTotals(S,key){
  var m={};
  S.fuelings.forEach(function(f){if(monthKey(f.date)!==key)return;var d=+f.date.slice(8),o=m[d]||(m[d]={fuel:0,other:0,items:[]});o.fuel+=f.total;o.items.push({k:'f',x:f});});
  S.expenses.forEach(function(e){if(monthKey(e.date)!==key)return;var d=+e.date.slice(8),o=m[d]||(m[d]={fuel:0,other:0,items:[]});o.other+=e.value;o.items.push({k:'e',x:e});});
  return m;
}
function earliestMonth(S,today){
  var d=S.fuelings.concat(S.expenses).map(function(x){return x.date;}).sort()[0];
  var k=d?monthKey(d):monthKey(today);return k>monthKey(today)?monthKey(today):k;
}
function monthStats(S,key){
  var T=monthTotals(S,key),list=cycleList(S).filter(function(c){return monthKey(c.date)===key;}),agg=aggCycles(list),km=kmInMonth(readingsOf(S),key);
  return {total:T.total,fuel:T.fuel,other:T.other,cats:catSpend(S,key),liters:T.liters,ppl:T.liters>0?T.fuel/T.liters:null,kml:agg?agg.kml:null,km:km,cpk:km>0?T.total/km:null,cnt:T.cnt};
}
function compareMonths(S,a,b){
  var A=monthStats(S,a),B=monthStats(S,b),names={};
  Object.keys(A.cats).concat(Object.keys(B.cats)).forEach(function(n){names[n]=1;});
  var rows=Object.keys(names).map(function(n){return {name:n,a:A.cats[n]||0,b:B.cats[n]||0};}).sort(function(x,y){return Math.abs(y.a-y.b)-Math.abs(x.a-x.b);});
  return {A:A,B:B,rows:rows};
}

/* manutencao e documentos */
function reminderStatus(r,odo,today){
  var lk=r.lastKm==null?odo:r.lastKm,ld=r.lastDate||today,kmLeft=null,daysLeft=null,use=0;
  if(r.everyKm){kmLeft=lk+r.everyKm-odo;use=Math.max(use,(odo-lk)/r.everyKm);}
  if(r.everyMonths){var due=addMonths(ld,r.everyMonths);daysLeft=dayNum(due)-dayNum(today);var tot=dayNum(due)-dayNum(ld);use=Math.max(use,tot>0?(dayNum(today)-dayNum(ld))/tot:1);}
  var late=(kmLeft!==null&&kmLeft<=0)||(daysLeft!==null&&daysLeft<=0);
  var soon=!late&&((kmLeft!==null&&kmLeft<=Math.max(500,r.everyKm*0.1))||(daysLeft!==null&&daysLeft<=30));
  return {kmLeft:kmLeft,daysLeft:daysLeft,use:Math.min(Math.max(use,0),1),state:late?'late':soon?'soon':'ok'};
}
function remainText(st){
  var a=[];
  if(st.kmLeft!==null)a.push(st.kmLeft>0?kmf(st.kmLeft)+' restantes':kmf(-st.kmLeft)+' acima do prazo');
  if(st.daysLeft!==null)a.push(st.daysLeft>0?st.daysLeft+' dias':(-st.daysLeft)+' dias de atraso');
  return a.join(' · ');
}
function docStatus(d,today){
  var left=dayNum(d.due)-dayNum(today);
  return {left:left,state:left<0?'late':left<=30?'soon':'ok',text:left<0?'Venceu há '+(-left)+(left===-1?' dia':' dias'):left===0?'Vence hoje':'Vence em '+left+(left===1?' dia':' dias')};
}
function docCat(name){var n=String(name).toLowerCase();if(n.indexOf('ipva')>=0||n.indexOf('licenc')>=0)return 'IPVA e licenciamento';if(n.indexOf('seguro')>=0)return 'Seguro';return 'Outros';}

/* IPVA 2027: cota unica com 3% de desconto, tabelas oficiais conferidas
   SP: Decreto 70.960/2026. MG: Resolucao SEF 6.097/2026 (cota unica ate a 1a parcela). */
var IPVA2027={
  SP:{uf:'SP',name:'São Paulo',window:'11 a 22 de janeiro de 2027',start:'2027-01-11',end:'2027-01-22',source:'Decreto 70.960/2026',
      dates:{'1':'2027-01-11','2':'2027-01-12','3':'2027-01-13','4':'2027-01-14','5':'2027-01-15','6':'2027-01-18','7':'2027-01-19','8':'2027-01-20','9':'2027-01-21','0':'2027-01-22'}},
  MG:{uf:'MG',name:'Minas Gerais',window:'15 a 19 de fevereiro de 2027',start:'2027-02-15',end:'2027-02-19',source:'Resolução SEF 6.097/2026',
      dates:{'1':'2027-02-15','2':'2027-02-15','3':'2027-02-16','4':'2027-02-16','5':'2027-02-17','6':'2027-02-17','7':'2027-02-18','8':'2027-02-18','9':'2027-02-19','0':'2027-02-19'}}
};
function ipvaWindows(){return [IPVA2027.SP,IPVA2027.MG].map(function(t){return {uf:t.uf,name:t.name,window:t.window,start:t.start,end:t.end,source:t.source};});}
function plateEndOf(plate){var m=String(plate==null?'':plate).match(/(\d)(?!.*\d)/);return m?+m[1]:null;}
function cleanIpva(v){
  v=(v&&typeof v==='object')?v:{};
  var uf=(v.uf==='SP'||v.uf==='MG')?v.uf:'';
  var end=(v.plateEnd===null||v.plateEnd===undefined||v.plateEnd==='')?null:Math.round(Number(v.plateEnd));
  if(!(end>=0&&end<=9))end=null;
  var value=cleanNum(v.value,1e9);
  return {uf:uf,plateEnd:end,value:Math.round(value*100)/100};
}
function ipvaInfo(ipva){
  var c=cleanIpva(ipva),t=c.uf?IPVA2027[c.uf]:null;
  if(!t||c.plateEnd===null)return {registered:false,uf:c.uf,plateEnd:c.plateEnd,value:c.value,windows:ipvaWindows()};
  var due=t.dates[String(c.plateEnd)],single=null,saving=null;
  if(c.value>0){single=Math.round(c.value*100*0.97)/100;saving=Math.round((c.value-single)*100)/100;}
  return {registered:true,uf:t.uf,name:t.name,plateEnd:c.plateEnd,due:due,window:t.window,source:t.source,value:c.value,single:single,saving:saving};
}

/* autonomia e hora de abastecer */
function estimateFuel(S,today){
  var tank=+S.car.tank||0;if(!(tank>0))return null;
  var fs=S.fuelings.slice().sort(cmpF),bi=-1,i;
  for(i=fs.length-1;i>=0;i--)if(fs[i].full){bi=i;break;}
  if(bi<0)return null;
  var list=cycleList(S);if(!list.length)return null;
  var kml=aggCycles(list.slice(-4)).kml,base=fs[bi],added=0;
  for(i=bi+1;i<fs.length;i++)added+=fs[i].liters;
  var pts=readingsOf(S);if(pts.length<2)return null;
  var last=pts[pts.length-1],nowT=dayNum(today),kmDay=null,startT=Math.max(pts[0].t,last.t-60),span=last.t-startT;
  if(span>=7)kmDay=(last.o-odoAt(pts,startT))/span;
  else if(last.t>pts[0].t)kmDay=(last.o-pts[0].o)/(last.t-pts[0].t);
  var gap=Math.max(0,nowT-last.t),extra=(kmDay>0&&gap>0)?kmDay*Math.min(gap,30):0,odoEst=last.o+extra;
  var driven=Math.max(0,odoEst-base.odo),rem=clamp(tank+added-driven/kml,0,tank),reserve=tank*0.1,usable=Math.max(0,(rem-reserve)*kml);
  var days=(kmDay>0.5)?usable/kmDay:null;
  return {rem:rem,tank:tank,pct:rem/tank,range:rem*kml,usable:usable,kml:kml,kmDay:kmDay,days:days,date:days==null?null:addDays(today,Math.floor(days)),asOf:isoFromDay(last.t),stale:gap>7,odoEst:odoEst};
}

/* nota de eficiencia */
function scoreCalc(S,today){
  var list=cycleList(S),goal=+S.car.goal>0?+S.car.goal:0,P=[];
  if(list.length>=3){
    var recent=aggCycles(list.slice(-3)).kml,ref=goal>0?goal:aggCycles(list).kml;
    P.push({k:'cons',label:'Consumo',w:0.4,v:clamp((recent/ref-0.6)/0.45,0,1)*100,note:'Últimos 3 tanques: '+n1(recent)+' km/l contra '+n1(ref)+' de referência',tip:'Seu consumo recente está abaixo do habitual. Confira a calibragem dos pneus e evite acelerações fortes.'});
  }
  var cnt={};list.forEach(function(c){if(c.type)cnt[c.type]=(cnt[c.type]||0)+1;});
  var top=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a];})[0];
  if(top){
    var same=list.filter(function(c){return c.type===top;}).slice(-8);
    if(same.length>=4){
      var m=0,v=0;same.forEach(function(c){m+=c.kml;});m/=same.length;same.forEach(function(c){v+=Math.pow(c.kml-m,2);});var cv=Math.sqrt(v/same.length)/m;
      P.push({k:'reg',label:'Constância',w:0.3,v:clamp((0.25-cv)/0.20,0,1)*100,note:'Variação de '+Math.round(cv*100)+'% entre tanques',tip:'Seu km/l varia bastante entre tanques. Abastecer sempre até completar e no mesmo posto ajuda a medir melhor.'});
    }
  }
  var b=+S.car.budget||0,nowKey=monthKey(today),dn=+today.slice(8),T=monthTotals(S,nowKey);
  if(b>0&&(dn>=5||T.total>0)){
    var proj=dn>=5?T.total/dn*monthDays(nowKey):T.total,ratio=proj/b;
    P.push({k:'orc',label:'Orçamento',w:0.3,v:clamp((1.4-ratio)/0.4,0,1)*100,note:'Mês projetado em '+brl0(proj)+' para meta de '+brl0(b),tip:'O ritmo de gasto passa da meta do mês. Veja em Análises qual categoria mais pesa.'});
  }
  if(!P.length)return null;
  var ws=0,sc=0,worst=P[0];P.forEach(function(p){ws+=p.w;sc+=p.w*p.v;if(p.v<worst.v)worst=p;});
  var score=Math.round(sc/ws),label=score>=85?'Excelente':score>=70?'Muito bom':score>=50?'Bom':'Pode melhorar';
  return {score:score,label:label,pillars:P,tip:score>=90?'Tudo em ordem. Continue assim.':worst.tip,worst:worst};
}
function budgetStreak(S,today){
  var b=+S.car.budget||0;if(!(b>0))return 0;
  var k=shiftMonth(monthKey(today),-1),n=0;
  for(var i=0;i<24;i++){var t=monthTotals(S,k).total;if(t<=0||t>b)break;n++;k=shiftMonth(k,-1);}
  return n;
}

/* etanol x gasolina e viagem */
function lastPrice(S,type){var fs=S.fuelings.filter(function(f){return f.type===type;}).sort(cmpF);return fs.length?fs[fs.length-1].price:null;}
function ethanolAdvice(S,pg,pe){
  var fc=fuelCompare(computeCycles(S.fuelings)),kg=fc.Gasolina?fc.Gasolina.kml:null,ke=fc.Etanol?fc.Etanol.kml:null,src='hist',ratio;
  if(kg&&ke)ratio=ke/kg;
  else{ratio=0.7;src='regra';if(kg)ke=kg*0.7;else if(ke)kg=ke/0.7;}
  var cg,ce,rel=false;
  if(kg){cg=pg/kg;ce=pe/ke;}else{cg=pg;ce=pe/ratio;rel=true;}
  return {ratio:ratio,src:src,breakEven:pg*ratio,cg:cg,ce:ce,rel:rel,winner:ce<cg?'Etanol':'Gasolina',saving:Math.abs(1-(ce<cg?ce/cg:cg/ce))};
}
function tripCalc(S,km,kml,price,tolls){
  var tank=+S.car.tank||0,liters=kml>0?km/kml:0,fuel=liters*price,range=tank>0?tank*kml*0.9:0;
  return {liters:liters,fuel:fuel,tolls:tolls||0,total:fuel+(tolls||0),stops:range>0?Math.max(0,Math.ceil(km/range)-1):0,range:range};
}

/* linha do tempo */
function timeline(S){
  var ev=[],pts=readingsOf(S),all=S.fuelings.map(function(f){return f.date;}).concat(S.expenses.map(function(e){return e.date;})).sort();
  if(all.length)ev.push({date:all[0],icon:'flag',title:'Primeiro registro no app',sub:''});
  if(pts.length>=2){var step=10000,m=Math.ceil((pts[0].o+1)/step)*step;while(m<=pts[pts.length-1].o){var d=crossDate(pts,m);if(d)ev.push({date:d,icon:'gauge',title:'Passou de '+nf0.format(m)+' km',sub:''});m+=step;}}
  S.expenses.forEach(function(e){if(e.cat==='Manutenção'||e.cat==='Peças')ev.push({date:e.date,icon:'wrench',title:e.note||e.cat,sub:brl(e.value)+(e.odo?' · '+kmf(e.odo):''),k:'e',id:e.id});});
  var list=cycleList(S);
  if(list.length>=3){var best=list.reduce(function(a,b){return b.kml>a.kml?b:a;});ev.push({date:best.date,icon:'trophy',title:'Recorde de consumo',sub:n1(best.kml)+' km/l em um tanque',k:'f',id:best.id});}
  var big=null;S.expenses.forEach(function(e){if(!big||e.value>big.value)big=e;});
  if(big&&big.value>=100)ev.push({date:big.date,icon:'coin',title:'Maior gasto fora combustível',sub:big.cat+' · '+brl(big.value),k:'e',id:big.id});
  return ev.sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:0;});
}

/* alertas e dicas */
function buildAlerts(S,today){
  var A=[],odo=currentOdo(S),nowKey=monthKey(today),i;
  S.reminders.forEach(function(r){var st=reminderStatus(r,odo,today);if(st.state==='ok')return;A.push({id:'r'+r.id,pr:st.state==='late'?1:3,tone:st.state==='late'?'bad':'warn',icon:'wrench',title:r.name,text:remainText(st),act:{label:'Feito',act:'remdone',id:r.id}});});
  S.docs.forEach(function(d){var st=docStatus(d,today);if(st.state==='ok')return;A.push({id:'d'+d.id,pr:st.state==='late'?1:3,tone:st.state==='late'?'bad':'warn',icon:'doc',title:d.name,text:st.text+' ('+fmtDate(d.due)+')',act:{label:'Renovar',act:'docdone',id:d.id}});});
  var ipv=ipvaInfo(S.ipva);
  if(ipv.registered){var ist=docStatus({due:ipv.due},today);
    if(ist.state!=='ok')A.push({id:'ipva',pr:ist.state==='late'?1:3,tone:ist.state==='late'?'bad':'warn',icon:'doc',title:'IPVA 2027',text:'Cota única com 3% de desconto: '+ist.text.toLowerCase()+' ('+fmtDate(ipv.due)+')',act:{label:'Ver',act:'ipvaedit'}});}
  var list=cycleList(S);
  if(list.length>=4){
    var last=list[list.length-1];
    if(last.type){
      var same=list.slice(0,-1).filter(function(c){return c.type===last.type;}).slice(-8);
      if(same.length>=3){var base=aggCycles(same).kml,d=last.kml/base-1;
        if(d<=-0.10)A.push({id:'cdrop',pr:2,tone:'warn',icon:'gauge',title:'Consumo caiu no último tanque',text:n1(last.kml)+' km/l, '+pctTxt(d)+' da sua média ('+n1(base)+'). Vale calibrar os pneus e checar o filtro de ar.',act:null});
        else if(d>=0.10)A.push({id:'cup',pr:7,tone:'good',icon:'gauge',title:'Último tanque rendeu mais',text:n1(last.kml)+' km/l, '+pctTxt(d)+' da sua média ('+n1(base)+').',act:null});}
    }
  }
  var fs=S.fuelings.slice().sort(cmpF);
  if(fs.length>=4){
    var lf=fs[fs.length-1],prev=fs.slice(0,-1).filter(function(f){return f.type===lf.type;}).slice(-6);
    if(prev.length>=3){var avg=0;prev.forEach(function(f){avg+=f.price;});avg/=prev.length;var dp=lf.price/avg-1;
      if(Math.abs(dp)>=0.04)A.push({id:'price',pr:5,tone:dp>0?'warn':'good',icon:'coin',title:'Litro '+(dp>0?'mais caro':'mais barato')+' que o normal',text:lf.type+' a '+brl(lf.price)+', '+pctTxt(dp)+' da média recente ('+brl(avg)+').',act:null});}
  }
  var b=+S.car.budget||0,T=monthTotals(S,nowKey),dn=+today.slice(8);
  if(b>0&&T.total>0){
    if(T.total>b)A.push({id:'over',pr:2,tone:'bad',icon:'alert',title:'Meta do mês ultrapassada',text:'Você gastou '+brl0(T.total)+', '+brl0(T.total-b)+' acima de '+brl0(b)+'.',act:{label:'Ver gastos',act:'goan',tab:'an',an:'mes'}});
    else if(dn>=5){var proj=T.total/dn*monthDays(nowKey);if(proj>b*1.05)A.push({id:'pace',pr:4,tone:'warn',icon:'alert',title:'Ritmo de gasto acima da meta',text:'No ritmo atual o mês fecha em '+brl0(proj)+', '+brl0(proj-b)+' acima da meta.',act:{label:'Ver gastos',act:'goan',tab:'an',an:'mes'}});}
  }
  var cs=catSpend(S,nowKey);
  Object.keys(S.budgets||{}).forEach(function(c){var lim=S.budgets[c];if(lim>0&&(cs[c]||0)>lim)A.push({id:'b'+c,pr:3,tone:'warn',icon:'alert',title:'Orçamento de '+c+' estourou',text:brl0(cs[c])+' de '+brl0(lim)+' neste mês.',act:{label:'Ver gastos',act:'goan',tab:'an',an:'mes'}});});
  var est=estimateFuel(S,today);
  if(est&&est.stale)A.push({id:'odo',pr:6,tone:'neutral',icon:'gauge',title:'Atualize o km do painel',text:'Seu último km é de '+fmtDate(est.asOf)+'. A autonomia fica mais precisa com o km de hoje.',act:{label:'Atualizar',act:'odo'}});
  var cnt={};fs.forEach(function(f){cnt[f.type]=(cnt[f.type]||0)+1;});
  var topT=Object.keys(cnt).sort(function(a,b2){return cnt[b2]-cnt[a];})[0];
  if(topT){
    var st2={};fs.filter(function(f){return f.type===topT&&f.station;}).slice(-30).forEach(function(f){var o=st2[f.station]||(st2[f.station]={n:0,sum:0});o.n++;o.sum+=f.price;});
    var names=Object.keys(st2).filter(function(n){return st2[n].n>=2;}).sort(function(a,b2){return st2[a].sum/st2[a].n-st2[b2].sum/st2[b2].n;});
    if(names.length>=2){var lo=names[0],hi=names[names.length-1],df=st2[hi].sum/st2[hi].n-st2[lo].sum/st2[lo].n;
      if(df>=0.05)A.push({id:'station',pr:8,tone:'neutral',icon:'pump',title:'Posto mais barato: '+lo,text:'O litro de '+topT.toLowerCase()+' sai em média '+brl(df)+' mais barato que no '+hi+'.',act:null});}
  }
  return A.sort(function(a,b2){return a.pr-b2.pr;});
}

/* dados: veiculo, banco, migracao */
function blankCar(name){return {id:uid(),car:{name:name||'Meu carro',plate:'',tank:50,budget:0,goal:0,odoNow:null},fuelings:[],expenses:[],reminders:[],docs:[],budgets:{},budgetsDemo:false,lastType:'Gasolina',demo:false,ipva:{uf:'',plateEnd:null,value:0}};}
function isISODate(v){return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&isoOf(dateOf(v))===v;}
function cleanNum(v,max){var n=Number(v);return isFinite(n)&&n>=0?Math.min(n,max||1e12):0;}
function cleanStr(v,max){return String(v==null?'':v).slice(0,max||80);}
function normalizeCar(s){
  var b=blankCar();s=(s&&typeof s==='object')?s:{};
  Object.keys(s).forEach(function(k){if(!(k in b))b[k]=s[k];});
  b.id=cleanStr(s.id,40)||b.id;b.car=Object.assign(b.car,(s.car&&typeof s.car==='object')?s.car:{});
  b.car.name=cleanStr(b.car.name,40)||'Meu carro';b.car.plate=cleanStr(b.car.plate,8).toUpperCase();
  b.car.tank=cleanNum(b.car.tank,500);b.car.budget=cleanNum(b.car.budget,1e9);b.car.goal=cleanNum(b.car.goal,100);
  if(!(b.car.odoNow&&isISODate(b.car.odoNow.date)&&cleanNum(b.car.odoNow.odo)>0))b.car.odoNow=null;
  else b.car.odoNow={date:b.car.odoNow.date,odo:Math.round(cleanNum(b.car.odoNow.odo))};
  b.fuelings=(Array.isArray(s.fuelings)?s.fuelings:[]).filter(function(f){return f&&isISODate(f.date)&&cleanNum(f.odo)>0&&cleanNum(f.liters)>0&&cleanNum(f.total)>0;}).map(function(f){
    return Object.assign({},f,{id:cleanStr(f.id,40)||uid(),date:f.date,odo:Math.round(cleanNum(f.odo)),liters:cleanNum(f.liters,1000),total:cleanNum(f.total,1e9),
      price:cleanNum(f.price,1000)||cleanNum(f.total)/cleanNum(f.liters),type:TYPES.indexOf(f.type)>=0?f.type:'Gasolina',full:!!f.full,station:cleanStr(f.station,40)});
  });
  b.expenses=(Array.isArray(s.expenses)?s.expenses:[]).filter(function(e){return e&&isISODate(e.date)&&cleanNum(e.value)>0;}).map(function(e){
    var o=Object.assign({},e,{id:cleanStr(e.id,40)||uid(),date:e.date,cat:CATS.indexOf(e.cat)>=0?e.cat:'Outros',value:cleanNum(e.value,1e9),note:cleanStr(e.note,80)});
    if(cleanNum(e.odo)>0)o.odo=Math.round(cleanNum(e.odo));else delete o.odo;return o;
  });
  b.reminders=(Array.isArray(s.reminders)?s.reminders:[]).filter(function(r){return r&&cleanStr(r.name,40)&&(cleanNum(r.everyKm)>0||cleanNum(r.everyMonths)>0);}).map(function(r){
    return Object.assign({},r,{id:cleanStr(r.id,40)||uid(),name:cleanStr(r.name,40),everyKm:Math.round(cleanNum(r.everyKm)),everyMonths:Math.round(cleanNum(r.everyMonths)),
      lastKm:r.lastKm==null?null:Math.round(cleanNum(r.lastKm)),lastDate:isISODate(r.lastDate)?r.lastDate:null});
  });
  b.docs=(Array.isArray(s.docs)?s.docs:[]).filter(function(d){return d&&cleanStr(d.name,40)&&isISODate(d.due);}).map(function(d){
    return Object.assign({},d,{id:cleanStr(d.id,40)||uid(),name:cleanStr(d.name,40),due:d.due,repeat:d.repeat==='year'?'year':'none',note:cleanStr(d.note,80)});
  });
  b.budgets={};if(s.budgets&&typeof s.budgets==='object')Object.keys(s.budgets).forEach(function(k){var v=cleanNum(s.budgets[k],1e9);if(v>0)b.budgets[cleanStr(k,40)]=v;});
  b.ipva=cleanIpva(s.ipva);
  b.budgetsDemo=!!s.budgetsDemo;b.lastType=TYPES.indexOf(s.lastType)>=0?s.lastType:'Gasolina';
  b.demo=b.fuelings.concat(b.expenses,b.reminders,b.docs).some(function(x){return x.demo;});
  return b;
}
function normalizeDB(raw){
  var d={v:2,active:null,cars:[],prefs:{haptics:true,badges:true,theme:'auto',notif:false,notifDay:''},lastBackup:null,updatedAt:0};
  if(raw&&typeof raw==='object')Object.keys(raw).forEach(function(k){if(!(k in d))d[k]=raw[k];});
  if(raw&&Array.isArray(raw.cars)&&raw.cars.length){
    d.cars=raw.cars.map(normalizeCar);d.active=raw.active;
    d.prefs=Object.assign(d.prefs,(raw.prefs&&typeof raw.prefs==='object')?raw.prefs:{});
    d.lastBackup=isISODate(raw.lastBackup)?raw.lastBackup:null;d.updatedAt=cleanNum(raw.updatedAt);
  }else if(raw&&Array.isArray(raw.fuelings)){
    d.cars=[normalizeCar(raw)];d.lastBackup=isISODate(raw.lastBackup)?raw.lastBackup:null;d.updatedAt=cleanNum(raw.updatedAt);
  }else d.cars=[blankCar()];
  if(['auto','light','dark'].indexOf(d.prefs.theme)<0)d.prefs.theme='auto';
  d.prefs.haptics=d.prefs.haptics!==false;d.prefs.badges=d.prefs.badges!==false;d.prefs.notif=!!d.prefs.notif;
  d.prefs.notifDay=isISODate(d.prefs.notifDay)?d.prefs.notifDay:'';
  if(!d.cars.some(function(c){return c.id===d.active;}))d.active=d.cars[0].id;
  return d;
}

/* exportacao */
function csvCell(v){v=v==null?'':String(v);return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function dec(n,d){return(n==null||isNaN(n))?'':Number(n).toFixed(d).replace('.',',');}
function toCSV(S){
  var cyc=computeCycles(S.fuelings),all=[];
  var head=['tipo','data','km','litros','preco_litro','total','combustivel','tanque_cheio','posto','categoria','observacao','km_por_litro'];
  S.fuelings.forEach(function(f){all.push({d:f.date,o:f.odo,r:['abastecimento',f.date,f.odo,dec(f.liters,2),dec(f.price,3),dec(f.total,2),f.type,f.full?'sim':'nao',f.station||'','','',cyc[f.id]?dec(cyc[f.id].kml,2):'']});});
  S.expenses.forEach(function(e){all.push({d:e.date,o:e.odo||0,r:['gasto',e.date,e.odo||'','','',dec(e.value,2),'','','',e.cat,e.note||'','']});});
  all.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:a.o-b.o;});
  return '﻿'+[head].concat(all.map(function(x){return x.r;})).map(function(r){return r.map(csvCell).join(';');}).join('\r\n');
}

/* exemplo */
function makeDemo(today){
  var seed=11,n=0;
  function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}
  function id(){n++;return 'd'+n;}
  var F=[],E=[],R=[],odo=41230,start=addDays(today,-156),day=start,i=0,stations=['Posto Centro','Posto Rodovia','Posto Bairro'];
  while(day<=today){
    var dist=330+rnd()*170;odo+=Math.round(dist);
    var eth=rnd()<0.2,kml=eth?7.5+rnd()*1.1:10.4+rnd()*2.1,L=Math.round(dist/kml*100)/100;
    var price=eth?(4.19+rnd()*0.25):(6.09+rnd()*0.3+i*0.004),total=Math.round(L*price*100)/100;
    F.push({id:id(),date:day,odo:odo,liters:L,price:Math.round(total/L*1000)/1000,total:total,type:eth?'Etanol':'Gasolina',full:true,station:stations[Math.floor(rnd()*3)],demo:1});
    i++;day=addDays(day,5+Math.floor(rnd()*4));
  }
  var key=monthKey(start),endKey=monthKey(today);
  while(key<=endKey){
    [[10,'Seguro',218.9,'Parcela do seguro'],[8,'Estacionamento',Math.round(30+rnd()*40),''],[15,'Lavagem',45,''],[19,'Pedágio',Math.round((18+rnd()*30)*10)/10,'']].forEach(function(x){
      var dt=key+'-'+pad2(x[0]);if(dt>=start&&dt<=today)E.push({id:id(),date:dt,cat:x[1],value:x[2],note:x[3],demo:1});
    });
    key=shiftMonth(key,1);
  }
  var oilDate=addDays(today,-62),oilOdo=41230;
  F.forEach(function(f){if(f.date<=oilDate)oilOdo=f.odo;});
  E.push({id:id(),date:oilDate,cat:'Manutenção',value:289.9,note:'Troca de óleo e filtro',odo:oilOdo,demo:1});
  R.push({id:'r1',name:'Troca de óleo e filtro',everyKm:10000,everyMonths:12,lastKm:oilOdo,lastDate:oilDate,demo:1});
  R.push({id:'r2',name:'Rodízio de pneus',everyKm:10000,everyMonths:0,lastKm:41230,lastDate:start,demo:1});
  R.push({id:'r3',name:'Revisão geral',everyKm:10000,everyMonths:12,lastKm:44800,lastDate:addDays(today,-135),demo:1});
  var D=[{id:'dc1',name:'IPVA',due:addDays(today,21),repeat:'year',note:'',demo:1},{id:'dc2',name:'Licenciamento',due:addDays(today,92),repeat:'year',note:'',demo:1},{id:'dc3',name:'Seguro',due:addDays(today,205),repeat:'year',note:'',demo:1},{id:'dc4',name:'CNH',due:addDays(today,640),repeat:'none',note:'',demo:1}];
  return {fuelings:F,expenses:E,reminders:R,docs:D,budgets:{'Combustível':750,'Estacionamento':90,'Pedágio':80,'Lavagem':60}};
}

/* prazos, ritmo de uso e calendario */
function kmPerDay(S,today){
  var pts=readingsOf(S);if(pts.length<2)return null;
  var last=pts[pts.length-1],start=Math.max(pts[0].t,last.t-90),span=last.t-start;
  if(span<7){start=pts[0].t;span=last.t-start;}
  if(span<=0)return null;
  var v=(last.o-odoAt(pts,start))/span;return v>0?v:null;
}
function reminderDueDate(r,S,today){
  var odo=currentOdo(S),dates=[];
  if(r.everyMonths&&r.lastDate)dates.push(addMonths(r.lastDate,r.everyMonths));
  if(r.everyKm&&r.lastKm!=null){
    var left=r.lastKm+r.everyKm-odo,kpd=kmPerDay(S,today);
    if(left<=0)dates.push(today);
    else if(kpd>0)dates.push(addDays(today,Math.ceil(left/kpd)));
  }
  return dates.length?dates.sort()[0]:null;
}
function nextDeadlines(S,today,limit){
  var odo=currentOdo(S),out=[];
  S.reminders.forEach(function(r){var st=reminderStatus(r,odo,today),due=reminderDueDate(r,S,today);
    out.push({kind:'rem',id:r.id,name:r.name,due:due,state:st.state,text:remainText(st),sort:due?dayNum(due):1e12});});
  S.docs.forEach(function(d){var st=docStatus(d,today);
    out.push({kind:'doc',id:d.id,name:d.name,due:d.due,state:st.state,text:st.text,sort:dayNum(d.due)});});
  var ipv2=ipvaInfo(S.ipva);
  if(ipv2.registered){var ist2=docStatus({due:ipv2.due},today);
    out.push({kind:'ipva',id:'ipva2027',name:'IPVA 2027',due:ipv2.due,state:ist2.state,text:'Cota única · '+ist2.text,sort:dayNum(ipv2.due)});}
  out.sort(function(a,b){return a.sort-b.sort;});
  return limit?out.slice(0,limit):out;
}
function icsEscape(v){return String(v==null?'':v).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');}
function deadlinesICS(S,today){
  var lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Meu Carro//Prazos//PT-BR','CALSCALE:GREGORIAN'];
  nextDeadlines(S,today).filter(function(x){return x.due;}).forEach(function(x){
    var d=x.due.replace(/-/g,'');
    lines.push('BEGIN:VEVENT','UID:meucarro-'+x.kind+'-'+x.id+'@local','DTSTAMP:'+today.replace(/-/g,'')+'T120000Z',
      'DTSTART;VALUE=DATE:'+d,'DTEND;VALUE=DATE:'+addDays(x.due,1).replace(/-/g,''),
      'SUMMARY:'+icsEscape((x.kind==='doc'?'Documento: ':x.kind==='ipva'?'':'Manutenção: ')+x.name+' ('+(S.car.name||'Meu carro')+')'),
      'DESCRIPTION:'+icsEscape(x.text||''),'BEGIN:VALARM','TRIGGER:-P7D','ACTION:DISPLAY','DESCRIPTION:'+icsEscape(x.name+' em 7 dias'),'END:VALARM',
      'BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY','DESCRIPTION:'+icsEscape(x.name+' amanhã'),'END:VALARM','END:VEVENT');
  });
  lines.push('END:VCALENDAR');return lines.join('\r\n');
}
function normTxt(v){return String(v==null?'':v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
function historyItems(S,filter,q,cat){
  var items=[],qq=normTxt(q||'').trim();
  if(filter!=='exp')S.fuelings.forEach(function(f){items.push({k:'f',x:f});});
  if(filter!=='fuel')S.expenses.forEach(function(e){if(!cat||e.cat===cat)items.push({k:'e',x:e});});
  if(qq)items=items.filter(function(it){var x=it.x;
    return normTxt(it.k==='f'?[x.type,x.station,x.date,x.odo].join(' '):[x.cat,x.note,x.date,x.odo].join(' ')).indexOf(qq)>=0;});
  return items.sort(function(a,b){return a.x.date<b.x.date?1:a.x.date>b.x.date?-1:((b.x.odo||0)-(a.x.odo||0));});
}
function ownershipStats(S,today){
  var all=S.fuelings.map(function(f){return f.date;}).concat(S.expenses.map(function(e){return e.date;})).sort();
  if(!all.length)return null;
  var fuel=S.fuelings.reduce(function(a,f){return a+f.total;},0),other=S.expenses.reduce(function(a,e){return a+e.value;},0),total=fuel+other;
  var days=Math.max(1,dayNum(today)-dayNum(all[0])+1),pts=readingsOf(S),km=pts.length>=2?pts[pts.length-1].o-pts[0].o:0;
  var agg=aggCycles(cycleList(S));
  return {since:all[0],days:days,total:total,fuel:fuel,other:other,perDay:total/days,perMonth:total/days*30.44,km:km,cpk:km>0?total/km:null,kml:agg?agg.kml:null};
}
function reportText(S,key,today){
  var st=monthStats(S,key),lines=['🚗 '+(S.car.name||'Meu carro')+' — '+cap(monthName(key)),
    'Gasto no mês: '+brl(st.total)+' (combustível '+brl(st.fuel)+' · outros '+brl(st.other)+')'];
  if(st.kml)lines.push('Consumo: '+n1(st.kml)+' km/l');
  if(st.cpk)lines.push('Custo por km: '+brl(st.cpk));
  if(st.km>0)lines.push('Km rodados: '+nf0.format(st.km)+' km');
  var nx=nextDeadlines(S,today||todayISO(),3).filter(function(x){return x.state!=='ok'||(x.due&&dayNum(x.due)-dayNum(today||todayISO())<=45);});
  if(nx.length){lines.push('Próximos prazos:');nx.forEach(function(x){lines.push('• '+x.name+' — '+x.text);});}
  return lines.join('\n');
}
if(typeof module!=='undefined'&&module.exports){module.exports={TYPES:TYPES,CATS:CATS,REM_TEMPLATES:REM_TEMPLATES,parseNum:parseNum,parseKm:parseKm,calc3:calc3,computeCycles:computeCycles,cycleList:cycleList,aggCycles:aggCycles,fuelCompare:fuelCompare,readingsOf:readingsOf,currentOdo:currentOdo,kmInMonth:kmInMonth,odoConflict:odoConflict,previewCycle:previewCycle,monthTotals:monthTotals,catSpend:catSpend,monthStats:monthStats,compareMonths:compareMonths,reminderStatus:reminderStatus,docStatus:docStatus,estimateFuel:estimateFuel,scoreCalc:scoreCalc,ethanolAdvice:ethanolAdvice,tripCalc:tripCalc,timeline:timeline,buildAlerts:buildAlerts,blankCar:blankCar,normalizeCar:normalizeCar,normalizeDB:normalizeDB,toCSV:toCSV,makeDemo:makeDemo,kmPerDay:kmPerDay,reminderDueDate:reminderDueDate,nextDeadlines:nextDeadlines,deadlinesICS:deadlinesICS,IPVA2027:IPVA2027,ipvaWindows:ipvaWindows,plateEndOf:plateEndOf,cleanIpva:cleanIpva,ipvaInfo:ipvaInfo,historyItems:historyItems,ownershipStats:ownershipStats,reportText:reportText,addDays:addDays,addMonths:addMonths,monthKey:monthKey,shiftMonth:shiftMonth,dayNum:dayNum};}
