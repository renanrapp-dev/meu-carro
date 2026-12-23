(function(){
'use strict';
/* ===== Meu Carro V2: estado, ajudantes e telas ===== */
const STANDALONE=true;
const KEY2='meucarro.v2',KEY1='meucarro.v1';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const MOTION=!matchMedia('(prefers-reduced-motion: reduce)').matches;
if(MOTION)document.documentElement.classList.add('anim');
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function numStr(x){return(x==null||x==='')?'':String(x).replace('.',',');}
function fmtField(k,r){return r.toFixed(k==='price'?3:2).replace('.',',');}
function r2(x){return Math.round(x*100)/100;}

/* ---------- icones ---------- */
const IC={
  gauge:'<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1"/>',
  list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  chart:'<path d="M5 20V11M12 20V5M19 20v-6"/>',
  car:'<path d="M5 16l1.4-5a2 2 0 0 1 1.9-1.5h7.4a2 2 0 0 1 1.9 1.5L19 16"/><rect x="3" y="16" width="18" height="4" rx="1.5"/><path d="M7 18h.01M17 18h.01"/>',
  sliders:'<path d="M5 7h14M5 17h14"/><circle cx="9" cy="7" r="2.2"/><circle cx="15" cy="17" r="2.2"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  chevl:'<path d="M15 5l-7 7 7 7"/>',chevr:'<path d="M9 5l7 7-7 7"/>',chevd:'<path d="M6 9l6 6 6-6"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  pump:'<path d="M5 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M4 20h11M14 9h2.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V9l-3-3M7 8h5"/>',
  wrench:'<path d="M14.5 6.5a4 4 0 0 0 5 5L20 12l-8 8a2.1 2.1 0 0 1-3-3l8-8z"/><path d="M14.5 6.5l3-3 2 2-3 3"/>',
  doc:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
  coin:'<circle cx="12" cy="12" r="8"/><path d="M12 7v10M14.5 9.5c-.5-.8-1.4-1.2-2.5-1.2-1.4 0-2.5.7-2.5 1.8 0 2.4 5 1.3 5 3.7 0 1.1-1.1 1.9-2.5 1.9-1.1 0-2-.4-2.6-1.2"/>',
  alert:'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.01"/>',
  flag:'<path d="M5 21V4M5 5h11l-2 4 2 4H5"/>',
  trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M9 20h6M10 17h4"/>',
  share:'<path d="M12 4v11M8 8l4-4 4 4M5 14v5h14v-5"/>',
  repeat:'<path d="M17 3l3 3-3 3M20 6H8a4 4 0 0 0-4 4M7 21l-3-3 3-3M4 18h12a4 4 0 0 0 4-4"/>',
  route:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
  swap:'<path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  img:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="M5 18l5-5 4 4 2-2 3 3"/>'
};
function ic(n,s){s=s||22;return '<svg class="i" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IC[n]||'')+'</svg>';}

/* ---------- estado ---------- */
let DB=loadDB(),S=cur();
function cur(){return DB.cars.find(c=>c.id===DB.active)||DB.cars[0];}
function seedDB(){
  const d=normalizeDB(null),c=d.cars[0],dm=makeDemo(todayISO());
  c.fuelings=dm.fuelings;c.expenses=dm.expenses;c.reminders=dm.reminders;c.docs=dm.docs;c.budgets=dm.budgets;
  c.budgetsDemo=true;c.demo=true;c.car.budget=1500;c.car.goal=11;c.car.tank=50;c.car.name='Meu carro';
  return d;
}
function loadDB(){
  try{const r=localStorage.getItem(KEY2);if(r)return normalizeDB(JSON.parse(r));}catch(e){try{const r=localStorage.getItem(KEY2);if(r)localStorage.setItem(KEY2+'.corrompido',r);}catch(_){}}
  try{const r=localStorage.getItem(KEY1);if(r)return normalizeDB(JSON.parse(r));}catch(e){}
  return seedDB();
}
function applyTheme(){const t=DB.prefs.theme;if(t==='light'||t==='dark')document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme;
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches)?'#0A121A':'#0A5B84';}
function persistLocal(){try{localStorage.setItem(KEY2,JSON.stringify(DB));}catch(e){}}
function refreshDemo(){DB.cars.forEach(c=>{c.demo=c.fuelings.concat(c.expenses,c.reminders,c.docs).some(x=>x.demo);});}
function save(){refreshDemo();DB.updatedAt=Date.now();persistLocal();cloudPush();}
function buzz(ms){if(DB.prefs.haptics&&navigator.vibrate){try{navigator.vibrate(ms||10);}catch(e){}}}

const ui={tab:'hoje',an:'mes',cmp:'prev',per:'3',hist:'all',q:'',cat:'',month:monthKey(todayISO()),day:null,scoreOpen:false,confirm:null,tool:{}};
let sh=null,undo=null,dl=null,sheetHistory=false,sheetReturnFocus=null;

/* ---------- nuvem (opcional) ---------- */
const cloud={ref:null,state:'off',timer:null,busy:false,dirty:false};
function cloudLabel(){return cloud.state==='ok'?'Sincronizado na sua conta':cloud.state==='saving'?'Salvando na nuvem…':cloud.state==='err'?'Não foi possível salvar na nuvem agora':'Salvo só neste aparelho';}
function updateCloudLabel(){const el=$('#cloudlbl');if(el)el.textContent=cloudLabel();}
function cloudPush(){if(!cloud.ref)return;cloud.dirty=true;clearTimeout(cloud.timer);cloud.timer=setTimeout(flush,900);}
function flush(){
  if(!cloud.ref||!cloud.dirty)return;
  if(cloud.busy){cloud.timer=setTimeout(flush,900);return;}
  cloud.busy=true;cloud.dirty=false;cloud.state='saving';updateCloudLabel();
  cloud.ref.set(JSON.parse(JSON.stringify(DB))).then(()=>{cloud.state='ok';}).catch(()=>{cloud.state='err';}).then(()=>{cloud.busy=false;updateCloudLabel();if(cloud.dirty)flush();});
}
function initCloud(){
  const c=window.claude;if(!c||!c.use)return;
  try{c.use('downloads').then(d=>{dl=d;if(ui.tab==='set')render(false);}).catch(()=>{});}catch(e){}
  Promise.all([c.use('db'),c.use('user')]).then(r=>{
    const db=r[0],u=r[1];if(!db||!u)return null;
    return u.id().then(id=>{
      if(!id)return null;const col=db.collection('data/users/'+id);
      cloud.ref=col.doc('meucarro2');
      return cloud.ref.get().then(s=>{
        if(s&&s.exists)return s;
        if(DB.updatedAt>0)return null;
        return col.doc('meucarro').get().then(s1=>(s1&&s1.exists)?{exists:true,data:()=>s1.data(),legacy:true}:null);
      });
    });
  }).then(snap=>{
    if(!cloud.ref)return;
    const remote=snap&&snap.exists?snap.data():null;
    if(remote&&(remote.updatedAt||0)>DB.updatedAt){DB=normalizeDB(remote);S=cur();persistLocal();cloud.state='ok';render(false);if(snap.legacy){cloud.dirty=true;flush();}}
    else if(DB.updatedAt>0){cloud.state='saving';cloud.dirty=true;flush();}
    else cloud.state='ok';
    updateCloudLabel();
  }).catch(()=>{cloud.state='off';});
}

/* ---------- animacoes ---------- */
const cf=[0,1,2].map(d=>new Intl.NumberFormat('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}));
function cnt(v,dec){dec=dec||0;return '<span data-count="'+v+'" data-dec="'+dec+'">'+cf[dec].format(v)+'</span>';}
function runCounts(anim){
  const els=$$('#view [data-count]');if(!anim||!els.length)return;
  const t0=performance.now(),dur=750;
  els.forEach(el=>{el._v=+el.dataset.count;el._d=+el.dataset.dec;});
  (function step(now){
    const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);
    els.forEach(el=>{if(el.isConnected)el.textContent=cf[el._d].format(el._v*e);});
    if(p<1)requestAnimationFrame(step);
  })(t0);
}
function afterRender(animate){
  const v=$('#view');v.classList.remove('go','noanim','enter');
  if(animate&&MOTION){
    v.classList.add('enter');
    requestAnimationFrame(()=>requestAnimationFrame(()=>v.classList.add('go')));
    setTimeout(()=>v.classList.remove('enter'),900);
    runCounts(true);
  }else v.classList.add('go','noanim');
}

/* ---------- componentes ---------- */
const CH={};
function ring(p,cls,center,dark){
  return '<div class="ringbox"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="r-track'+(dark?' dk':'')+'" cx="50" cy="50" r="42"/><circle class="ring-v '+cls+'" cx="50" cy="50" r="42" pathLength="100" style="--v:'+clamp(p,0,100).toFixed(1)+'" transform="rotate(-90 50 50)"/></svg><div class="rc">'+center+'</div></div>';
}
function chipsRow(list,cur,act,scroll){
  return '<div class="'+(scroll?'scroll-chips':'chips')+'" role="group">'+list.map(c=>'<button type="button" class="chip" data-act="'+act+'" data-v="'+esc(c[0])+'" aria-pressed="'+(cur===c[0])+'">'+esc(c[1])+'</button>').join('')+'</div>';
}
function monthNav(key,nowKey){
  return '<div class="mnav"><button class="icon" data-act="prevm" aria-label="Mês anterior"'+(key<=earliestMonth(S,todayISO())?' disabled':'')+'>'+ic('chevl',20)+'</button><h2>'+esc(cap(monthName(key)))+'</h2><button class="icon" data-act="nextm" aria-label="Próximo mês"'+(key>=nowKey?' disabled':'')+'>'+ic('chevr',20)+'</button></div>';
}
function headerHTML(){
  const c=S.car;
  return '<button class="carchip" data-act="cars" aria-label="Trocar de veículo"><span class="cn">'+esc(c.name||'Meu carro')+'</span>'+(c.plate?'<span class="plate">'+esc(c.plate)+'</span>':'')+ic('chevd',16)+'</button><button class="icon" data-act="tab" data-tab="set" aria-label="Ajustes">'+ic('sliders',20)+'</button>';
}
function bannerHTML(today){
  let h='';
  if(S.demo)h+='<div class="banner"><span>Você está vendo <b>dados de exemplo</b>. Limpe para começar com os seus.</span><button class="btn" data-act="cleardemo">Limpar</button></div>';
  if(STANDALONE&&!S.demo&&(S.fuelings.length+S.expenses.length)>=3&&(!DB.lastBackup||dayNum(today)-dayNum(DB.lastBackup)>30))h+='<div class="banner"><span>'+(DB.lastBackup?'Seu último backup foi há '+(dayNum(today)-dayNum(DB.lastBackup))+' dias.':'Você ainda não fez backup.')+' Seus dados ficam neste aparelho.</span><button class="btn" data-act="exportjson">Backup</button></div>';
  return h;
}

/* ---------- HOJE ---------- */
function heroFuel(today){
  const est=estimateFuel(S,today);
  if(!est){
    return '<section class="card hero"><div class="kicker">Autonomia estimada</div><div class="bignum">—</div><p class="hsub">'+(S.fuelings.length?'Faltam dois abastecimentos de tanque cheio e o tamanho do tanque para estimar.':'Lance seu primeiro abastecimento para começar.')+'</p><div class="hbtns"><button class="btn ghost" data-act="odo">Atualizar km</button><button class="btn light" data-act="add">Abastecer</button></div></section>';
  }
  const pct=Math.round(est.pct*100),n=Math.floor(est.days==null?0:est.days);
  const sub=est.usable<=0?'Hora de abastecer':est.days==null?'Sem ritmo de uso para prever a data':n<1?'Abasteça hoje ou amanhã':'Abasteça em ~'+n+(n===1?' dia':' dias')+' · '+fmtDay(est.date);
  return '<section class="card hero"><div class="hrow"><button class="htxt" data-act="go" data-tab="an" data-an="per" aria-label="Ver consumo e autonomia nas análises" style="background:none;border:0;color:inherit;text-align:left;cursor:pointer;padding:0"><span class="kicker" style="display:block">Autonomia estimada</span><span class="bignum" style="display:block">'+cnt(Math.round(est.range))+'<small> km</small></span><span class="hsub" style="display:block">'+esc(sub)+'</span></button>'+
    ring(pct,pct<20?'low':'','<b>'+cnt(pct)+'<small style="font-size:14px">%</small></b><span>tanque</span>',false)+'</div>'+
    '<p class="hfoot">Cerca de '+n1(est.rem)+' L de '+nf0.format(est.tank)+' L · '+n1(est.kml)+' km/l · base no km de '+fmtDate(est.asOf)+'</p>'+
    '<div class="hbtns"><button class="btn ghost" data-act="odo">Atualizar km</button><button class="btn light" data-act="add">Abastecer</button></div></section>';
}
function scoreCard(today){
  const sc=scoreCalc(S,today);if(!sc)return '';
  const tone=sc.score>=70?'good':sc.score>=50?'':'warn';
  let h='<section class="card"><button class="score" data-act="scoreopen" aria-expanded="'+ui.scoreOpen+'">'+ring(sc.score,'sc '+tone,'<b>'+cnt(sc.score)+'</b>',true)+
    '<span class="st"><b>Eficiência: '+esc(sc.label)+'</b><span>'+esc(sc.tip)+'</span></span>'+ic(ui.scoreOpen?'chevd':'chevr',18)+'</button>';
  if(ui.scoreOpen)h+='<div class="pillars">'+sc.pillars.map(p=>'<button class="pl catbtn" data-act="go" data-tab="an" data-an="'+(p.k==='orc'?'mes':'per')+'" aria-label="Ver '+esc(p.label)+' nas análises"><div class="pt">'+esc(p.label)+'<span>'+Math.round(p.v)+'/100</span></div><div class="bar"><i class="'+(p.v>=70?'ok':p.v>=45?'warn':'bad')+'" style="width:'+p.v.toFixed(0)+'%"></i></div><p>'+esc(p.note)+'</p></button>').join('')+'</div>';
  return h+'</section>';
}
function monthCard(key,today,link){
  const T=monthTotals(S,key),b=+S.car.budget||0,over=b>0&&T.total>b,denom=Math.max(b,T.total)||1,nowKey=monthKey(today);
  let h='<section class="card mcard"><div class="kicker">Gasto em '+esc(monthName(key))+'</div><div class="big"><span class="cur">R$</span>'+cnt(T.total)+'</div>'+
    '<div class="bar" role="img" aria-label="Combustível e outros gastos"><i class="seg-fuel" style="width:'+(T.fuel/denom*100)+'%"></i><i class="seg-other" style="width:'+(T.other/denom*100)+'%"></i>'+(over?'<b class="mk" style="left:'+(b/denom*100)+'%"></b>':'')+'</div>'+
     '<div class="legend"><button data-act="go" data-tab="hist" data-hist="fuel" aria-label="Ver abastecimentos"><i class="seg-fuel"></i>Combustível '+brl0(T.fuel)+'</button><button data-act="go" data-tab="hist" data-hist="exp" aria-label="Ver outros gastos"><i class="seg-other"></i>Outros '+brl0(T.other)+'</button></div>';
  if(b>0){
    h+='<p class="line2">'+(over?'<strong class="bad">'+brl0(T.total-b)+' acima</strong> da meta de '+brl0(b):'<strong>'+brl0(b-T.total)+'</strong> restantes da meta de '+brl0(b));
    const dn=+today.slice(8);
    if(key===nowKey&&dn>=5&&T.total>0)h+='<br><span class="muted">No ritmo atual, o mês fecha em '+brl0(T.total/dn*monthDays(key))+'</span>';
    h+='</p>';
  }else h+='<p class="hint" style="margin-top:10px">Defina uma meta mensal em Ajustes para acompanhar o ritmo.</p>';
  if(link)h+='<button class="link" data-act="goan">Ver análises '+ic('chevr',16)+'</button>';
  return h+'</section>';
}
function alertsCard(today){
  const list=buildAlerts(S,today).slice(0,3);if(!list.length)return '';
  return '<section class="card"><div class="ch-h"><h3>Para ficar de olho</h3></div><div class="alerts">'+list.map(a=>{const dest=a.id==='ipva'?'data-act="ipvaedit"':a.id&&a.id[0]==='r'?'data-act="remedit" data-id="'+esc(a.id.slice(1))+'"':a.id&&a.id[0]==='d'?'data-act="docedit" data-id="'+esc(a.id.slice(1))+'"':a.id==='odo'?'data-act="odo"':'data-act="go" data-tab="an" data-an="mes"';return '<div class="al '+a.tone+'"><button class="albtn" style="flex:1" '+dest+' aria-label="Abrir '+esc(a.title)+'"><span class="ai">'+ic(a.icon,20)+'</span><span class="at"><b>'+esc(a.title)+'</b><span>'+esc(a.text)+'</span></span></button>'+(a.act?'<button class="btn" data-act="'+a.act.act+'" data-id="'+esc(a.act.id||'')+'">'+esc(a.act.label)+'</button>':'')+'</div>';}).join('')+'</div></section>';
}
function marksCard(today){
  if(!DB.prefs.badges)return '';
  const m=[],list=cycleList(S);
  if(list.length>=3){const best=list.reduce((a,b)=>b.kml>a.kml?b:a);m.push('Recorde '+n1(best.kml)+' km/l');}
  const st=budgetStreak(S,today);if(st>=1)m.push(st+(st===1?' mês':' meses')+' dentro da meta');
  const odo=currentOdo(S);if(odo>0)m.push(kmf(odo)+' no painel');
  if(!m.length)return '';
  return '<section class="card flat"><div class="ch-h"><h3>Suas marcas</h3></div><div class="marks">'+m.map(t=>'<button class="mark" data-act="go" data-tab="'+(t.indexOf('painel')>=0?'carro':t.indexOf('meta')>=0?'an':'hist')+'" data-an="mes" data-hist="fuel">'+ic('trophy',16)+esc(t)+'</button>').join('')+'</div></section>';
}
function quickActions(){
  return '<nav class="qacts" aria-label="Ações rápidas">'+
  '<button class="qact" data-act="addfuel">'+ic('pump',24)+'Abastecer</button>'+
  '<button class="qact" data-act="addexp">'+ic('coin',24)+'Gasto</button>'+
  '<button class="qact" data-act="remnew">'+ic('wrench',24)+'Manutenção</button>'+
  '<button class="qact" data-act="docnew">'+ic('doc',24)+'Documento</button></nav>';
}
function ipvaCard(today){
  const info=ipvaInfo(S.ipva);
  let h='<section class="card ipva" aria-label="IPVA 2027"><div class="rh"><button class="catbtn" style="width:auto" data-act="ipvaedit" aria-label="Cadastrar ou editar o IPVA 2027"><h3>IPVA 2027</h3></button>';
  if(!info.registered){
    h+='<span class="pill soon">A conferir</span></div>'+
    '<p class="rs">Cota única com <b style="color:var(--ink)">3% de desconto</b>. Confira a janela do estado onde o carro está registrado:</p>'+
    info.windows.map(w=>'<div class="ipva-win"><span>'+esc(w.name)+'</span><b>'+esc(w.window)+'</b></div>').join('')+
    '<div class="rbtn"><button class="btn primary" data-act="ipvaedit">Cadastrar estado e placa</button></div></section>';
    return h;
  }
  const st=docStatus({due:info.due},today);
  h+='<span class="pill '+st.state+'">'+(st.state==='late'?'Vencido':st.state==='soon'?'Em breve':'Em dia')+'</span></div>'+
  '<p class="rs">'+esc(info.name)+' · final de placa <b style="color:var(--ink)">'+info.plateEnd+'</b></p>'+
  '<p class="ipva-due">Cota única vence em <b>'+esc(fmtDate(info.due))+'</b> <span>· '+esc(st.text)+'</span></p>';
  if(info.single!=null)h+='<div class="ipva-vals"><div><span>Valor cheio</span><b>'+brl(info.value)+'</b></div><div><span>Cota única estimada</span><b>'+brl(info.single)+'</b></div><div><span>Você economiza</span><b class="good">'+brl(info.saving)+'</b></div></div>';
  else h+='<p class="rs">Informe o valor cheio do imposto para ver a cota única estimada com 3% de desconto.</p>';
  h+='<p class="hint" style="margin-top:10px">Estimativa a partir do valor informado; não substitui a guia oficial'+(info.uf==='MG'?' (em Minas pode haver desconto extra de bom pagador na guia)':'')+'. Fonte: '+esc(info.source)+'.</p>'+
  '<div class="rbtn"><button class="btn" data-act="ipvaedit">Editar cadastro</button></div></section>';
  return h;
}
function deadlinesCard(today){
  const list=nextDeadlines(S,today,3);if(!list.length)return '';
  return '<section class="card"><div class="ch-h"><h3>Próximos prazos</h3><button class="link" style="margin:0" data-act="go" data-tab="carro">Ver carro '+ic('chevr',16)+'</button></div>'+
  list.map(x=>'<button class="dlrow '+x.state+'" data-act="'+(x.kind==='rem'?'remedit':x.kind==='ipva'?'ipvaedit':'docedit')+'" data-id="'+esc(x.id)+'" aria-label="Abrir '+esc(x.name)+'"><span class="ai">'+ic(x.kind==='rem'?'wrench':'doc',20)+'</span><span class="at"><b>'+esc(x.name)+'</b><span>'+esc(x.text)+(x.due?' · '+esc(fmtDate(x.due)):'')+'</span></span><span class="pill '+x.state+'">'+(x.state==='late'?'Atrasado':x.state==='soon'?'Em breve':'Em dia')+'</span></button>').join('')+'</section>';
}
function viewHoje(){
  const today=todayISO();
  let h=bannerHTML(today);
  if(!S.fuelings.length&&!S.expenses.length)return h+'<section class="card hero"><div class="kicker">Bem-vindo</div><div class="bignum" style="font-size:40px">Vamos começar</div><p class="hsub">Lance o primeiro abastecimento para ver autonomia, consumo e custo por km.</p><div class="hbtns"><button class="btn light" data-act="add">Primeiro abastecimento</button></div></section>'+ipvaCard(today)+alertsCard(today);
  return h+heroFuel(today)+quickActions()+deadlinesCard(today)+ipvaCard(today)+scoreCard(today)+monthCard(monthKey(today),today,true)+alertsCard(today)+marksCard(today);
}

/* ---------- graficos ---------- */
function lineChart(id,list,goal){
  const W=320,H=160,L=32,R=14,T=22,B=24,vals=list.map(c=>c.kml),ex=goal>0?[goal]:[];
  let lo=Math.min.apply(null,vals.concat(ex)),hi=Math.max.apply(null,vals.concat(ex));
  lo=Math.floor(lo-0.8);hi=Math.ceil(hi+0.8);if(hi-lo<2)hi=lo+2;
  const X=i=>list.length===1?(L+W-R)/2:L+(W-L-R)*i/(list.length-1),Y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo));
  CH[id]={x:list.map((c,i)=>X(i)),y:list.map(c=>Y(c.kml)),l:list.map(c=>fmtDate(c.date).slice(0,5)+' · '+n1(c.kml)+' km/l'),W:W,L:L,R:R};
  let s='<svg class="chart" data-ch="'+id+'" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Consumo em km/l por tanque">';
  [lo,(lo+hi)/2,hi].forEach(v=>{s+='<line class="l-grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'"/><text class="t" x="'+(L-6)+'" y="'+(Y(v)+3).toFixed(1)+'" text-anchor="end">'+nf1.format(v)+'</text>';});
  if(goal>0)s+='<line class="l-goal" x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(goal).toFixed(1)+'" y2="'+Y(goal).toFixed(1)+'"/>';
  const path=list.map((c,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(c.kml).toFixed(1)).join(' ');
  s+='<path class="l-area" d="'+path+' L'+X(list.length-1).toFixed(1)+' '+(H-B)+' L'+X(0).toFixed(1)+' '+(H-B)+'Z"/><path class="l-line" pathLength="1" d="'+path+'"/>';
  list.forEach((c,i)=>{s+='<circle class="l-dot" cx="'+X(i).toFixed(1)+'" cy="'+Y(c.kml).toFixed(1)+'" r="3"/>';});
  s+='<line class="sc-l" y1="'+T+'" y2="'+(H-B)+'" x1="0" x2="0"/><circle class="sc-c" r="5" cx="0" cy="0"/><text class="sc-t" x="0" y="12"></text>';
  s+='<text class="t" x="'+L+'" y="'+(H-6)+'">'+esc(fmtDate(list[0].date).slice(0,5))+'</text><text class="t" x="'+(W-R)+'" y="'+(H-6)+'" text-anchor="end">'+esc(fmtDate(list[list.length-1].date).slice(0,5))+'</text></svg>';
  return s;
}
function barChart(nowKey,sel,count){
  const W=320,H=156,T=22,B=24,months=[];
  for(let i=count-1;i>=0;i--)months.push(shiftMonth(nowKey,-i));
  const tots=months.map(m=>monthTotals(S,m)),mx=Math.max.apply(null,tots.map(t=>t.total))||1,slot=(W-8)/count,bw=Math.min(32,slot-(count>6?4:12)),ch=H-T-B;
  let s='<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Gastos por mês"><line class="l-grid" x1="4" x2="'+(W-4)+'" y1="'+(H-B)+'" y2="'+(H-B)+'"/>';
  months.forEach((m,i)=>{
    const t=tots[i],x=4+slot*i+(slot-bw)/2,fh=t.fuel/mx*ch,oh=t.other/mx*ch,dim=(!sel||m===sel)?'':' b-dim';
    if(t.fuel>0)s+='<rect class="b-fuel'+dim+'" x="'+x.toFixed(1)+'" y="'+(H-B-fh).toFixed(1)+'" width="'+bw+'" height="'+fh.toFixed(1)+'" rx="4"/>';
    if(t.other>0)s+='<rect class="b-other'+dim+'" x="'+x.toFixed(1)+'" y="'+(H-B-fh-oh).toFixed(1)+'" width="'+bw+'" height="'+oh.toFixed(1)+'" rx="4"/>';
    s+='<text class="t'+(m===sel?' val':'')+'" x="'+(x+bw/2).toFixed(1)+'" y="'+(H-B-fh-oh-5).toFixed(1)+'" text-anchor="middle">'+(t.total>0&&(count<=6||m===sel)?nf0.format(t.total):'')+'</text>';
    s+='<text class="t'+(m===sel?' sel':'')+'" x="'+(x+bw/2).toFixed(1)+'" y="'+(H-6)+'" text-anchor="middle">'+esc(monthShort(m))+'</text>';
    s+='<rect class="b-hit" data-act="pickmonth" data-m="'+m+'" x="'+(4+slot*i).toFixed(1)+'" y="0" width="'+slot.toFixed(1)+'" height="'+H+'"/>';
  });
  return s+'</svg>';
}
function consumoCard(n){
  const list=cycleList(S).slice(-(n||12)),goal=+S.car.goal>0?+S.car.goal:0;
  return '<section class="card"><div class="ch-h"><button class="catbtn" style="width:auto" data-act="go" data-tab="hist" data-hist="fuel"><h3>Consumo por tanque</h3></button><span class="hint">'+(list.length>=2?'toque e arraste':'km/l')+(goal>0?' · tracejado = meta':'')+'</span></div>'+(list.length>=2?lineChart('c'+list.length,list,goal):'<p class="hint">O gráfico aparece com dois ciclos de tanque cheio.</p>')+'</section>';
}
function catsCard(spend,limits,title){
  const lim=limits||{},names=Object.keys(spend).filter(n=>spend[n]>0);
  Object.keys(lim).forEach(n=>{if(lim[n]>0&&names.indexOf(n)<0)names.push(n);});
  const total=names.reduce((a,n)=>a+(spend[n]||0),0);
  if(!names.length||!(total>0))return '';
  names.sort((a,b)=>(spend[b]||0)-(spend[a]||0));
  return '<section class="card"><div class="ch-h"><h3>'+esc(title)+'</h3></div><div class="cats">'+names.map(n=>{
    const v=spend[n]||0,l=lim[n]||0;
    if(l>0){
      const p=v/l,cls=p>1?'bad':p>0.85?'warn':'ok';
      return '<button class="cat catbtn" data-act="gocat" data-cat="'+esc(n)+'" aria-label="Ver gastos de '+esc(n)+'"><div class="ct"><span>'+esc(n)+'</span><b>'+brl(v)+' <span>de '+brl0(l)+'</span></b></div><div class="bar"><i class="'+cls+'" style="width:'+Math.min(100,p*100).toFixed(1)+'%"></i></div><p class="cs">'+(p>1?'<b class="bad">Passou '+brl0(v-l)+'</b>':'Restam <b>'+brl0(l-v)+'</b>')+'</p></button>';
    }
    const pc=v/total*100;
    return '<button class="cat catbtn" data-act="gocat" data-cat="'+esc(n)+'" aria-label="Ver gastos de '+esc(n)+'"><div class="ct"><span>'+esc(n)+'</span><b>'+brl(v)+' <span>'+Math.round(pc)+'%</span></b></div><div class="bar"><i class="'+(n==='Combustível'?'seg-fuel':'seg-other')+'" style="width:'+pc.toFixed(1)+'%"></i></div></button>';
  }).join('')+'</div></section>';
}
function calCard(key){
  const dt=dayTotals(S,key),days=monthDays(key),first=dateOf(key+'-01').getDay(),today=todayISO();
  const mx=Math.max.apply(null,[1].concat(Object.keys(dt).map(d=>dt[d].fuel+dt[d].other)));
  let cells=['D','S','T','Q','Q','S','S'].map(w=>'<span class="wd">'+w+'</span>').join('');
  for(let i=0;i<first;i++)cells+='<i class="cd empty"></i>';
  for(let d=1;d<=days;d++){
    const iso=key+'-'+pad2(d),x=dt[d],tot=x?x.fuel+x.other:0,it=tot?Math.sqrt(tot/mx):0,fut=iso>today;
    cells+='<button class="cd'+(x?' has':'')+(iso===today?' today':'')+(ui.day===iso?' sel':'')+'"'+(fut?' disabled':'')+' data-act="day" data-d="'+iso+'" style="--h:'+it.toFixed(1)+'" aria-label="'+d+(tot?': '+brl(tot):': sem gastos')+'"><b>'+d+'</b>'+(x&&x.fuel?'<i class="dot"></i>':'')+'</button>';
  }
  let h='<section class="card"><div class="ch-h"><h3>Calendário de gastos</h3><span class="hint">toque em um dia</span></div><div class="cal">'+cells+'</div><div class="legend"><span>Quanto mais forte a cor, mais gasto</span><span><i style="border-radius:50%;background:var(--ink);opacity:.55;width:6px;height:6px"></i>abastecimento</span></div>';
  if(ui.day&&monthKey(ui.day)===key){
    const x=dt[+ui.day.slice(8)];
    h+='<div class="dayd"><div class="dh"><b>'+esc(fmtDay(ui.day))+'</b><button class="btn" style="min-height:36px;padding:0 12px;font-size:13px" data-act="dayadd" data-d="'+ui.day+'">Lançar neste dia</button></div>';
    if(x)h+=x.items.map(it=>it.k==='f'?'<button class="dr catbtn" data-act="edit" data-k="f" data-id="'+esc(it.x.id)+'"><span>'+esc(it.x.type)+' · '+n1(it.x.liters)+' L'+(it.x.station?' · '+esc(it.x.station):'')+'</span><b>'+brl(it.x.total)+'</b></button>' :'<button class="dr catbtn" data-act="edit" data-k="e" data-id="'+esc(it.x.id)+'"><span>'+esc(it.x.cat)+(it.x.note?' · '+esc(it.x.note):'')+'</span><b>'+brl(it.x.value)+'</b></button>').join('');
    else h+='<p class="hint">Nenhum lançamento neste dia.</p>';
    h+='</div>';
  }
  return h+'</section>';
}

/* ---------- ANALISES ---------- */
function viewAn(){
  return chipsRow([['mes','Mês'],['per','Período'],['cmp','Comparar'],['tools','Ferramentas']],ui.an,'an',true)+({mes:anMes,per:anPer,cmp:anCmp,tools:anTools}[ui.an])();
}
function anMes(){
  const today=todayISO(),nowKey=monthKey(today),key=ui.month,T=monthTotals(S,key),kmM=kmInMonth(readingsOf(S),key);
  const cpk=kmM>0?T.total/kmM:null;
  return monthNav(key,nowKey)+monthCard(key,today,false)+calCard(key)+
    '<div class="grid2"><button class="card stat statbtn clickable" data-act="go" data-tab="hist" data-hist="all"><div class="kicker">Custo por km</div><div class="v">'+(cpk!=null?brl(cpk):'—')+'</div><div class="s">'+(kmM>0?'combustível '+brl(T.fuel/kmM):'sem km no mês')+'</div></button>'+
    '<button class="card stat statbtn clickable" data-act="go" data-tab="hist" data-hist="fuel"><div class="kicker">Preço do litro</div><div class="v">'+(T.liters>0?brl(T.fuel/T.liters):'—')+'</div><div class="s">'+(T.liters>0?n1(T.liters)+' L no mês':'sem abastecimentos')+'</div></button>'+
    '<button class="card stat statbtn clickable" data-act="go" data-tab="carro"><div class="kicker">Km rodados</div><div class="v">'+(kmM>0?nf0.format(kmM)+' <small>km</small>':'—')+'</div><div class="s">estimado pelo painel</div></section>'+
    '<section class="card stat"><div class="kicker">Abastecimentos</div><div class="v">'+T.cnt+'</div><div class="s">'+(T.cnt?'média de '+brl0(T.fuel/T.cnt)+' cada':'nenhum no mês')+'</div></button></div>'+
    catsCard(catSpend(S,key),S.budgets,Object.keys(S.budgets||{}).some(k=>S.budgets[k]>0)?'Orçamento por categoria':'Para onde foi o dinheiro')+consumoCard(12);
}
function anPer(){
  if(!S.fuelings.length&&!S.expenses.length)return '<section class="card empty"><h3>Sem dados no período</h3><p>Lance abastecimentos e gastos para ver a média mensal do seu carro.</p></section>';
  const today=todayISO(),nowKey=monthKey(today),first=earliestMonth(S,today),n=ui.per==='all'?999:+ui.per,keys=[];
  let k=nowKey;while(keys.length<n&&k>=first){keys.unshift(k);k=shiftMonth(k,-1);}
  if(!keys.length)keys.push(nowKey);
  const from=keys[0],tot={fuel:0,other:0,total:0,liters:0,cats:{}},pts=readingsOf(S);let fixed=0,kmP=0;
  keys.forEach(m=>{const t=monthTotals(S,m);tot.fuel+=t.fuel;tot.other+=t.other;tot.total+=t.total;tot.liters+=t.liters;Object.keys(t.cats).forEach(c=>{tot.cats[c]=(tot.cats[c]||0)+t.cats[c];if(FIXED[c])fixed+=t.cats[c];});kmP+=kmInMonth(pts,m);});
  const mcount=keys.length>1?keys.length-1+(+today.slice(8))/monthDays(nowKey):1,avg=tot.total/mcount,denom=tot.total||1;
  const inP=cycleList(S).filter(c=>monthKey(c.date)>=from),agg=aggCycles(inP);
  const label=ui.per==='all'?'todo o período':(keys.length<n?'desde '+monthName(from):'últimos '+ui.per+' meses');
  const spend={};if(tot.fuel>0)spend['Combustível']=tot.fuel;Object.keys(tot.cats).forEach(c=>{spend[c]=tot.cats[c];});
  return chipsRow([['3','3 meses'],['12','12 meses'],['all','Tudo']],ui.per,'per',false)+
    '<section class="card hero"><div class="kicker">Custo médio por mês · '+esc(label)+'</div><div class="bignum"><small style="font-size:24px;margin:0 6px 0 0">R$</small>'+cnt(avg)+'</div>'+
    '<div class="bar on-hero" role="img" aria-label="Combustível e outros gastos"><i class="seg-fuel" style="background:var(--hero-ring);width:'+(tot.fuel/denom*100)+'%"></i><i class="seg-other" style="width:'+(tot.other/denom*100)+'%"></i></div>'+
    '<p class="hfoot" style="border:0;padding-top:10px;margin-top:0">Combustível '+brl0(tot.fuel/mcount)+'/mês · Outros '+brl0(tot.other/mcount)+'/mês<br>Seguro, IPVA, manutenção e peças: '+brl0(fixed/mcount)+'/mês<br>Projeção para 12 meses: '+brl0(avg*12)+'</p>'+
    '<dl class="trio"><div><dt>Total gasto</dt><dd>'+brl0(tot.total)+'</dd></div><div><dt>Custo por km</dt><dd>'+(kmP>0?brl(tot.total/kmP):'—')+'</dd></div><div><dt>Consumo</dt><dd>'+(agg?n1(agg.kml)+' <small>km/l</small>':'—')+'</dd></div></dl></section>'+
    '<section class="card"><div class="ch-h"><h3>Gastos por mês</h3><span class="hint">toque para abrir o mês</span></div>'+barChart(nowKey,'',Math.max(3,Math.min(12,keys.length)))+'<div class="legend"><span><i class="seg-fuel"></i>Combustível</span><span><i class="seg-other"></i>Outros</span></div></section>'+
    consumoCard(16)+catsCard(spend,null,'Para onde foi o dinheiro')+ownershipCard(today);
}
function ownershipCard(today){
  const o=ownershipStats(S,today);if(!o)return '';
  return '<section class="card"><div class="ch-h"><h3>Custo de ter o carro</h3><span class="hint">desde '+esc(fmtDate(o.since))+'</span></div>'+
  '<div class="grid2"><button class="card stat statbtn clickable" data-act="go" data-tab="hist" data-hist="all"><div class="kicker">Total registrado</div><div class="v">'+brl0(o.total)+'</div><div class="s">'+brl0(o.perDay)+' por dia · '+brl0(o.perMonth)+'/mês</div></button>'+
  '<button class="card stat statbtn clickable" data-act="go" data-tab="hist" data-hist="fuel"><div class="kicker">Custo total por km</div><div class="v">'+(o.cpk?brl(o.cpk):'—')+'</div><div class="s">'+(o.km>0?nf0.format(o.km)+' km acompanhados':'sem km suficiente')+(o.kml?' · '+n1(o.kml)+' km/l':'')+'</div></button></div></section>';
}
function deltaPill(d,lowerIsGood,fmt){
  if(Math.abs(d)<0.005)return '<span class="delta flat">igual</span>';
  const good=lowerIsGood?d<0:d>0;
  return '<span class="delta '+(good?'good':'bad')+'">'+(d>0?'+':'−')+fmt(Math.abs(d))+'</span>';
}
function anCmp(){
  const today=todayISO(),nowKey=monthKey(today),key=ui.month,other=ui.cmp==='year'?shiftMonth(key,-12):shiftMonth(key,-1),c=compareMonths(S,key,other),A=c.A,B=c.B;
  let h=monthNav(key,nowKey)+chipsRow([['prev','Mês anterior'],['year','Ano passado']],ui.cmp,'cmpmode',false);
  if(!(B.total>0)&&!(A.total>0))return h+'<section class="card empty"><h3>Sem dados para comparar</h3><p>Não há lançamentos em '+esc(monthName(key))+' nem em '+esc(monthName(other))+'.</p></section>';
  if(!(B.total>0))return h+'<section class="card empty"><h3>Sem dados em '+esc(monthName(other))+'</h3><p>Ainda não há lançamentos nesse mês para comparar. '+(ui.cmp==='year'?'Com mais tempo de uso, a comparação com o ano passado aparece aqui.':'')+'</p></section>';
  const d=A.total-B.total,pc=d/B.total;
  h+='<section class="card"><div class="kicker">'+esc(cap(monthName(key)))+' contra '+esc(monthName(other))+'</div><div class="cmpbig">'+(d<=0?'−':'+')+brl0(Math.abs(d))+'</div><p style="font-weight:700" class="'+(d<=0?'good':'bad')+'">'+(Math.abs(pc)<0.005?'Gasto praticamente igual':'Você gastou '+Math.round(Math.abs(pc)*100)+'% '+(d<0?'a menos':'a mais'))+'</p>'+(key===nowKey?'<p class="hint" style="margin-top:8px">O mês está em andamento, então o total ainda cresce até o fim.</p>':'')+'</section>';
  const mrow=(nm,a,b,fmtv,lowerGood,fmtd)=>(a==null&&b==null)?'':'<div class="cr"><span class="nm">'+nm+'</span><span class="vv"><b>'+(a==null?'—':fmtv(a))+'</b>'+(b==null?'—':fmtv(b))+(a!=null&&b!=null?deltaPill(a-b,lowerGood,fmtd):'')+'</span></div>';
  h+='<section class="card"><div class="ch-h"><h3>Em números</h3></div><div class="cmp">'+
    mrow('Km rodados',A.km>0?A.km:null,B.km>0?B.km:null,kmf,false,kmf)+mrow('Consumo',A.kml,B.kml,v=>n1(v)+' km/l',false,v=>n1(v))+mrow('Preço do litro',A.ppl,B.ppl,brl,true,brl)+mrow('Custo por km',A.cpk,B.cpk,brl,true,brl)+'</div></section>';
  h+='<section class="card"><div class="ch-h"><h3>Por categoria</h3></div><div class="cmp">'+c.rows.map(r=>'<button class="cr catbtn" data-act="gocat" data-cat="'+esc(r.name)+'"><span class="nm">'+esc(r.name)+'</span><span class="vv"><b>'+brl0(r.a)+'</b>'+brl0(r.b) +deltaPill(r.a-r.b,true,brl0)+'</span></button>').join('')+'</div></section>';
  return h;
}
function anTools(){
  const fc=fuelCompare(computeCycles(S.fuelings)),tool=ui.tool,pg=tool.pg!=null?tool.pg:(lastPrice(S,'Gasolina')||''),pe=tool.pe!=null?tool.pe:(lastPrice(S,'Etanol')||'');
  const types=TYPES.filter(t=>fc[t]||lastPrice(S,t)),tt=tool.type||types[0]||'Gasolina';
  const all=aggCycles(cycleList(S)),kml0=(fc[tt]?fc[tt].kml:(all?all.kml:0));
  const km=tool.km||300,price=tool.price!=null?tool.price:(lastPrice(S,tt)||''),kml=tool.kml!=null?tool.kml:(kml0?+kml0.toFixed(1):'');
  return '<section class="card tool"><div class="toolrow"><span class="ti">'+ic('swap',22)+'</span><span class="tt"><b>Etanol ou gasolina?</b><span>Usa o consumo medido do seu carro</span></span></div>'+
    '<div class="fgrid" style="margin-top:14px"><div class="field"><label for="eth-g">Gasolina R$/L</label><input id="eth-g" inputmode="decimal" value="'+numStr(pg)+'" placeholder="0,00"></div><div class="field"><label for="eth-e">Etanol R$/L</label><input id="eth-e" inputmode="decimal" value="'+numStr(pe)+'" placeholder="0,00"></div></div><div id="eth-res"></div></section>'+
    '<section class="card tool"><div class="toolrow"><span class="ti">'+ic('route',22)+'</span><span class="tt"><b>Simulador de viagem</b><span>Custo, litros e paradas para abastecer</span></span></div>'+
    '<div class="field" style="margin-top:14px"><label for="trip-km">Distância (km)</label><input id="trip-km" inputmode="numeric" value="'+km+'"></div><input class="range" id="trip-rg" type="range" min="20" max="2000" step="10" value="'+clamp(km,20,2000)+'" aria-label="Distância">'+
    '<label class="sw" style="margin:4px 0 12px"><input type="checkbox" id="trip-rt"'+(tool.rt?' checked':'')+'><span><b>Ida e volta</b></span></label>'+
    '<div class="field" style="margin-bottom:12px"><span class="lb">Combustível</span>'+chipsRow(TYPES.map(t=>[t,t]),tt,'tripfuel',false)+'</div>'+
    '<div class="fgrid3"><div class="field"><label for="trip-pr">R$/L</label><input id="trip-pr" inputmode="decimal" value="'+numStr(price)+'"></div><div class="field"><label for="trip-kml">km/l</label><input id="trip-kml" inputmode="decimal" value="'+numStr(kml)+'"></div><div class="field"><label for="trip-toll">Pedágio R$</label><input id="trip-toll" inputmode="decimal" value="'+numStr(tool.toll||'')+'" placeholder="0"></div></div>'+
    '<div class="field" style="margin-top:12px"><label for="trip-ppl">Dividir entre (pessoas)</label><input id="trip-ppl" inputmode="numeric" value="'+(tool.ppl||1)+'"></div><div id="trip-res"></div></section>'+
    '<section class="card tool"><div class="toolrow"><span class="ti">'+ic('img',22)+'</span><span class="tt"><b>Relatório do mês</b><span>Imagem pronta para compartilhar</span></span><button class="btn" data-act="report">Criar</button></div>'+
    '<div class="toolrow" style="margin-top:16px"><span class="ti">'+ic('share',22)+'</span><span class="tt"><b>Resumo em texto</b><span>Gasto, consumo e próximos prazos</span></span><button class="btn" data-act="reporttext">Compartilhar</button></div>'+
    '<div class="toolrow" style="margin-top:16px"><span class="ti">'+ic('cal',22)+'</span><span class="tt"><b>Prazos no calendário</b><span>Manutenção e documentos com avisos</span></span><button class="btn" data-act="exportics">Exportar</button></div></section>';
}
function updEth(){
  const out=$('#eth-res');if(!out)return;
  const pg=parseNum($('#eth-g').value),pe=parseNum($('#eth-e').value);
  ui.tool.pg=isNaN(pg)?null:pg;ui.tool.pe=isNaN(pe)?null:pe;
  if(!(pg>0&&pe>0)){out.innerHTML='<p class="hint" style="margin-top:12px">Informe os dois preços para ver qual compensa.</p>';return;}
  const a=ethanolAdvice(S,pg,pe),w=a.winner,tie=a.saving<0.01;
  out.innerHTML='<div class="res good"><div class="rt">'+(tie?'Tanto faz hoje':'Abasteça com '+esc(w))+'</div><p>'+(a.rel?'Sem consumo medido dos dois, usei a regra dos 70%. ':'')+(tie?'Os dois custam praticamente o mesmo por km.':'Economia de ~'+Math.round(a.saving*100)+'% por km.')+'</p><p>No seu carro o etanol rende '+Math.round(a.ratio*100)+'% da gasolina'+(a.src==='regra'?' (regra geral)':'')+'. Com gasolina a '+brl(pg)+', o etanol compensa até '+brl(a.breakEven)+'/L.</p>'+(a.rel?'':'<p>Custo por km: gasolina '+brl(a.cg)+' · etanol '+brl(a.ce)+'</p>')+'</div>';
}
function updTrip(){
  const out=$('#trip-res');if(!out)return;
  const t=ui.tool;t.km=parseKm($('#trip-km').value)||0;t.rt=$('#trip-rt').checked;t.price=parseNum($('#trip-pr').value);t.kml=parseNum($('#trip-kml').value);t.toll=parseNum($('#trip-toll').value)||0;t.ppl=Math.max(1,Math.round(parseNum($('#trip-ppl').value))||1);
  if(isNaN(t.price))t.price=null;if(isNaN(t.kml))t.kml=null;
  const dist=t.km*(t.rt?2:1);
  if(!(dist>0&&t.price>0&&t.kml>0)){out.innerHTML='<p class="hint" style="margin-top:12px">Informe distância, preço do litro e consumo.</p>';return;}
  const r=tripCalc(S,dist,t.kml,t.price,t.toll);
  out.innerHTML='<div class="res"><div class="rt">'+brl0(r.total)+(t.ppl>1?' · '+brl0(r.total/t.ppl)+' por pessoa':'')+'</div><p>'+nf0.format(dist)+' km'+(t.rt?' (ida e volta)':'')+' com '+n1(t.kml)+' km/l.</p></div>'+
    '<dl class="kv"><div><dt>Litros</dt><dd>'+n1(r.liters)+' <small>L</small></dd></div><div><dt>Combustível</dt><dd>'+brl0(r.fuel)+'</dd></div><div><dt>Paradas</dt><dd>'+(r.range>0?r.stops:'—')+'</dd></div></dl>'+(r.range>0?'<p class="hint" style="margin-top:10px">Saindo com o tanque cheio, cada trecho rende ~'+nf0.format(r.range)+' km.</p>':'');
}

/* ---------- HISTORICO ---------- */
function viewHist(){
  const cyc=computeCycles(S.fuelings),goal=+S.car.goal>0?+S.car.goal:0;
  let h='<label class="search">'+ic('search',20)+'<input id="hist-q" type="search" placeholder="Buscar posto, categoria, observação…" value="'+esc(ui.q)+'" aria-label="Buscar no histórico">'+(ui.q||ui.cat?'<button data-act="clearsearch">Limpar</button>':'')+'</label>'+
    chipsRow([['all','Tudo'],['fuel','Abastecimentos'],['exp','Gastos'],['line','Linha do tempo']],ui.hist,'filter',true)+
    (ui.cat?'<div class="banner"><span>Mostrando só <b>'+esc(ui.cat)+'</b></span><button class="btn" data-act="clearsearch">Limpar filtro</button></div>':'');
  if(ui.hist==='line'){
    const ev=timeline(S);
    if(!ev.length)return h+'<section class="card empty"><h3>Sua história começa aqui</h3><p>Marcos de km, manutenções e recordes aparecem conforme você lança dados.</p></section>';
    return h+'<section class="card"><div class="tl">'+ev.map(e=>e.id?'<button class="te tebtn" data-act="edit" data-k="'+e.k+'" data-id="'+esc(e.id)+'"><span class="tic">'+ic(e.icon,16)+'</span><span class="tx"><b>'+esc(e.title)+'</b><span>'+esc(fmtDate(e.date))+(e.sub?' · '+esc(e.sub):'')+'</span></span></button>':'<div class="te"><span class="tic">'+ic(e.icon,16)+'</span><span class="tx"><b>'+esc(e.title)+'</b><span>'+esc(fmtDate(e.date))+(e.sub?' · '+esc(e.sub):'')+'</span></span></div>').join('')+'</div></section>';
  }
  const items=historyItems(S,ui.hist,ui.q,ui.cat);
  if(!items.length)return h+'<section class="card empty"><h3>'+(ui.q||ui.cat?'Nada encontrado':'Nada por aqui ainda')+'</h3><p>'+(ui.q||ui.cat?'Tente outro termo ou limpe o filtro.':'Toque no botão + para lançar um abastecimento ou um gasto.')+'</p>'+(ui.q||ui.cat?'<button class="btn" data-act="clearsearch">Limpar filtro</button>':'<button class="btn primary" data-act="add">Novo lançamento</button>')+'</section>';
  const totF=items.reduce((a,it)=>a+(it.k==='f'?it.x.total:it.x.value),0);
  h+='<p class="hint" style="margin:0 4px">'+items.length+(items.length===1?' lançamento':' lançamentos')+' · '+brl(totF)+(ui.q||ui.cat?' neste filtro':' no total')+'</p>';
  const groups={},order=[];
  items.forEach(it=>{const m=monthKey(it.x.date);if(!groups[m]){groups[m]=[];order.push(m);}groups[m].push(it);});
  order.forEach(m=>{
    const sum=groups[m].reduce((a,it)=>a+(it.k==='f'?it.x.total:it.x.value),0);
    h+='<div><button class="mh catbtn" data-act="gomonth" data-m="'+m+'" aria-label="Ver análises de '+esc(monthName(m))+'" style="width:100%"><h3>'+esc(cap(monthName(m)))+'</h3><span>'+brl(sum)+' '+ic('chevr',14)+'</span></button><div class="rows">'+groups[m].map(it=>{
      const x=it.x,d=x.date.split('-'),dm='<span class="rd"><b>'+d[2]+'</b><small>'+esc(monthShort(m))+'</small></span>';
      if(it.k==='f'){
        const c=cyc[x.id],cls=c&&goal>0?(c.kml>=goal?'good':'warnc'):'';
        return '<div class="row-wrap"><button class="row" data-act="edit" data-k="f" data-id="'+esc(x.id)+'">'+dm+'<span class="rm"><span class="rt">'+esc(x.type)+' · '+n1(x.liters)+' L'+(x.full?'':' (parcial)')+'</span><span class="rs">'+brl(x.price)+'/L · '+kmf(x.odo)+(x.station?' · '+esc(x.station):'')+'</span></span><span class="rr"><span class="rv">'+brl(x.total)+'</span>'+(c?'<span class="rk '+cls+'">'+n1(c.kml)+' km/l</span>':'')+'</span></button></div>';
      }
      return '<div class="row-wrap"><button class="row" data-act="edit" data-k="e" data-id="'+esc(x.id)+'">'+dm+'<span class="rm"><span class="rt">'+esc(x.cat)+'</span><span class="rs">'+esc(x.note||'')+(x.odo?(x.note?' · ':'')+kmf(x.odo):'')+(!x.note&&!x.odo?'Gasto':'')+'</span></span><span class="rr"><span class="rv">'+brl(x.value)+'</span></span></button></div>';
    }).join('')+'</div></div>';
  });
  return h+'<p class="hint" style="text-align:center;margin-top:6px">Deslize um lançamento para a esquerda para excluir.</p>';
}

/* ---------- CARRO ---------- */
function viewCarro(){
  const today=todayISO(),odo=currentOdo(S);
  const kpd=kmPerDay(S,today);
  let h='<section class="card"><div class="odohead"><button class="catbtn" style="width:auto" data-act="go" data-tab="hist" data-hist="fuel" aria-label="Ver abastecimentos e km"><span class="kicker" style="display:block">Km atual</span><span class="num" style="display:block">'+(odo?cnt(odo):'—')+'</span>'+(kpd?'<span class="hint">cerca de '+nf0.format(kpd)+' km por dia</span>':'')+'</button><button class="btn" data-act="odo">Atualizar</button></div></section>';
  h+='<div class="ch-h" style="margin:6px 4px -4px"><h3>Manutenção</h3></div>';
  const rems=S.reminders.map(r=>({r:r,st:reminderStatus(r,odo,today)})).sort((a,b)=>{const o={late:0,soon:1,ok:2};return o[a.st.state]-o[b.st.state]||b.st.use-a.st.use;});
  if(!rems.length)h+='<section class="card empty"><h3>Nenhum lembrete</h3><p>Cadastre óleo, pneus, correia e revisão. O app avisa quando a hora estiver chegando.</p></section>';
  rems.forEach(x=>{
    const r=x.r,st=x.st,every=[];
    if(r.everyKm)every.push('a cada '+kmf(r.everyKm));if(r.everyMonths)every.push('a cada '+r.everyMonths+' meses');
    const due=reminderDueDate(r,S,today);
    h+='<article class="card rem"><div class="rh"><button class="catbtn" style="width:auto" data-act="remedit" data-id="'+esc(r.id)+'"><h3>'+esc(r.name)+'</h3></button><span class="pill '+st.state+'">'+(st.state==='late'?'Atrasado':st.state==='soon'?'Em breve':'Em dia')+'</span></div><div class="bar" role="img" aria-label="Uso do intervalo"><i class="'+(st.state==='late'?'bad':st.state==='soon'?'warn':'ok')+'" style="width:'+(st.use*100).toFixed(0)+'%"></i></div>'+
      '<p class="rs"><b style="color:var(--ink)">'+esc(remainText(st)||'Sem prazo definido')+'</b></p><p class="rs">Última vez: '+(r.lastDate?fmtDate(r.lastDate):'—')+(r.lastKm!=null?' · '+kmf(r.lastKm):'')+'</p><p class="rs">'+esc(every.join(' ou '))+(due?' · previsão: '+esc(fmtDate(due)):'')+'</p>'+
      '<div class="rbtn"><button class="btn primary" data-act="remdone" data-id="'+esc(r.id)+'">Feito agora</button><button class="btn" data-act="remedit" data-id="'+esc(r.id)+'">Editar</button></div></article>';
  });
  h+='<button class="btn block" data-act="remnew">Novo lembrete</button>';
  h+='<div class="ch-h" style="margin:14px 4px -4px"><h3>Documentos e vencimentos</h3></div>';
  h+=ipvaCard(today);
  const docs=S.docs.slice().sort((a,b)=>a.due<b.due?-1:1);
  if(!docs.length)h+='<section class="card empty"><h3>Nenhum documento</h3><p>Cadastre IPVA, licenciamento, seguro e CNH para receber avisos antes do vencimento.</p></section>';
  docs.forEach(d=>{
    const st=docStatus(d,today);
    h+='<article class="card rem"><div class="rh"><button class="catbtn" style="width:auto" data-act="docedit" data-id="'+esc(d.id)+'"><h3>'+esc(d.name)+'</h3></button><span class="pill '+st.state+'">'+(st.state==='late'?'Vencido':st.state==='soon'?'Em breve':'Em dia')+'</span></div><p class="rs"><b style="color:var(--ink)">'+esc(st.text)+'</b></p><p class="rs">'+esc(fmtDate(d.due))+' · '+(d.repeat==='year'?'renova todo ano':'sem repetição')+(d.note?' · '+esc(d.note):'')+'</p>'+
      '<div class="rbtn"><button class="btn primary" data-act="docdone" data-id="'+esc(d.id)+'">Renovar</button><button class="btn" data-act="docedit" data-id="'+esc(d.id)+'">Editar</button></div></article>';
  });
  return h+'<button class="btn block" data-act="docnew">Novo documento</button>'+((S.reminders.length||S.docs.length)?'<button class="btn block" data-act="exportics">'+ic('cal',18)+' Exportar prazos para o calendário</button>':'');
}

/* ---------- AJUSTES ---------- */
function bkpLabel(){return DB.lastBackup?'Último backup: '+fmtDate(DB.lastBackup):'Nenhum backup feito ainda';}
function viewSet(){
  const c=S.car,cats=['Combustível'].concat(CATS);
  let h='<div class="mnav"><h2>Ajustes</h2><button class="icon" data-act="tab" data-tab="hoje" aria-label="Fechar ajustes">'+ic('x',20)+'</button></div>';
  h+='<section class="card"><h2 class="sec-t">Seu veículo</h2><div class="setg"><div class="field"><label for="c-name">Nome</label><input id="c-name" data-car="name" value="'+esc(c.name)+'" maxlength="40"></div>'+
    '<div class="fgrid"><div class="field"><label for="c-plate">Placa</label><input id="c-plate" data-car="plate" value="'+esc(c.plate)+'" maxlength="8" autocapitalize="characters"></div><div class="field"><label for="c-tank">Tanque (litros)</label><input id="c-tank" data-car="tank" inputmode="decimal" value="'+numStr(c.tank)+'"></div></div>'+
    '<div class="fgrid"><div class="field"><label for="c-budget">Meta de gasto por mês (R$)</label><input id="c-budget" data-car="budget" inputmode="decimal" value="'+numStr(c.budget||'')+'"></div><div class="field"><label for="c-goal">Meta de consumo (km/l)</label><input id="c-goal" data-car="goal" inputmode="decimal" value="'+numStr(c.goal||'')+'"></div></div></div></section>';
  h+='<section class="card"><h2 class="sec-t">Orçamento por categoria</h2><p class="hint" style="margin-bottom:12px">Opcional. Defina um limite mensal onde quiser controlar de perto.</p><div class="fgrid">'+cats.map((n,i)=>'<div class="field"><label for="b'+i+'">'+esc(n)+'</label><input id="b'+i+'" data-bud="'+esc(n)+'" inputmode="decimal" placeholder="Sem limite" value="'+numStr(S.budgets[n]||'')+'"></div>').join('')+'</div></section>';
  h+='<section class="card"><h2 class="sec-t">Preferências</h2><div class="field" style="margin-bottom:12px"><span class="lb">Tema</span>'+chipsRow([['auto','Automático'],['light','Claro'],['dark','Escuro']],DB.prefs.theme,'theme',false)+'</div><div class="setg"><label class="sw"><input type="checkbox" data-pref="haptics"'+(DB.prefs.haptics?' checked':'')+'><span><b>Vibração leve</b><small>Ao salvar e confirmar ações</small></span></label><label class="sw"><input type="checkbox" id="pref-notif"'+(DB.prefs.notif?' checked':'')+'><span><b>Avisos de prazos</b><small>Ao abrir o app, se algo vencer em até 7 dias. Para aviso com app fechado, exporte para o calendário.</small></span></label><label class="sw"><input type="checkbox" data-pref="badges"'+(DB.prefs.badges?' checked':'')+'><span><b>Mostrar marcas</b><small>Recordes e sequência na meta</small></span></label></div></section>';
  let pre=null;try{pre=localStorage.getItem(KEY2+'.preimport');}catch(e){}
  h+='<section class="card"><h2 class="sec-t">Seus dados</h2><p class="hint" id="cloudlbl">'+esc(cloudLabel())+'</p><p class="hint" style="margin-bottom:12px" id="bkplbl">'+esc(bkpLabel())+(DB.lastBackup?' ('+(dayNum(todayISO())-dayNum(DB.lastBackup))+' dias atrás)':'')+'</p><div class="btns">';
  if(dl||STANDALONE)h+='<button class="btn" data-act="exportcsv">Exportar planilha (CSV)</button><button class="btn primary" data-act="exportjson">Compartilhar backup</button><button class="btn" data-act="exportics">Prazos no calendário</button>';
  h+='<button class="btn" data-act="import">Restaurar backup</button>'+(pre?'<button class="btn" data-act="restorepre">Voltar ao antes da importação</button>':'')+'</div><p class="hint" style="margin-top:10px">Restaurar um backup substitui os dados atuais, mas guardo uma cópia do estado anterior para você voltar se precisar. Backups da versão anterior funcionam.</p></section>';
  h+='<section class="card"><h2 class="sec-t">Limpeza</h2><div class="btns">';
  if(S.demo)h+='<button class="btn" data-act="cleardemo">Limpar dados de exemplo</button>';
  if(ui.confirm==='all')h+='<button class="btn dangerfill" data-act="clearallyes">Confirmar: apagar tudo</button><button class="btn" data-act="clearallno">Cancelar</button>';
  else h+='<button class="btn danger" data-act="clearall">Apagar todos os lançamentos</button>';
  if(DB.cars.length>1){
    if(ui.confirm==='car')h+='<button class="btn dangerfill" data-act="delcaryes">Confirmar: excluir veículo</button><button class="btn" data-act="clearallno">Cancelar</button>';
    else h+='<button class="btn danger" data-act="delcar">Excluir este veículo</button>';
  }
  h+='</div></section><section class="card"><h2 class="sec-t">Como os números são calculados</h2><p class="hint">Consumo: a cada tanque cheio, os km rodados são divididos pelos litros colocados desde o tanque cheio anterior. Autonomia: parte do último tanque cheio e desconta o que você rodou, com o consumo dos últimos tanques. Nota: consumo, constância entre tanques e ritmo do orçamento do mês.</p></section>';
  return h;
}

/* ---------- render ---------- */
function render(animate){
  $('#hdr').innerHTML=headerHTML();
  const v=$('#view');
  v.innerHTML={hoje:viewHoje,hist:viewHist,an:viewAn,carro:viewCarro,set:viewSet}[ui.tab]();
  $$('.dock [data-tab]').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===ui.tab?'page':'false'));
  Array.from(v.children).forEach((el,i)=>el.style.setProperty('--i',i));
  afterRender(!!animate);
  if(ui.tab==='an'&&ui.an==='tools'){updEth();updTrip();}
}

/* ===== Meu Carro V2: folhas de lancamento, acoes, gestos e inicio ===== */
function toast(msg,withUndo){
  const t=$('#toast');t.innerHTML='<span>'+esc(msg)+'</span>'+(withUndo?'<button data-act="undo">Desfazer</button>':'');t.hidden=false;
  clearTimeout(toast.t);toast.t=setTimeout(()=>{t.hidden=true;},withUndo?5200:2600);
}

/* ---------- folha ---------- */
function head(t){return '<div class="sh-h"><h2>'+esc(t)+'</h2><button class="icon" data-act="closesheet" aria-label="Fechar">'+ic('x',20)+'</button></div>';}
function field(id,label,inner,extra){return '<div class="field"><label for="'+id+'">'+label+'</label>'+inner+(extra||'')+'</div>';}
function segHTML(mode){return '<div class="seg" role="group" aria-label="Tipo de lançamento" style="margin-bottom:14px"><button type="button" data-act="seg" data-v="fuel" aria-pressed="'+(mode==='fuel')+'">Abastecimento</button><button type="button" data-act="seg" data-v="exp" aria-pressed="'+(mode==='exp')+'">Outro gasto</button></div>';}
function delBlock(){return sh.id?'<div id="delzone" class="btns"><button type="button" class="btn danger" data-act="delask">Excluir</button></div>':'';}
function openSheet(kind,id,opts){
  sh={kind:kind,id:id||null,opts:opts||{},touched:['liters','total'],type:S.lastType||'Gasolina',cat:'Estacionamento',full:true,repeat:true,ipvaUf:(S.ipva&&S.ipva.uf)||''};
  let it=null;
  if(id){
    if(kind==='fuel')it=S.fuelings.find(x=>x.id===id);
    else if(kind==='exp')it=S.expenses.find(x=>x.id===id);
    else if(kind==='rem'||kind==='done')it=S.reminders.find(x=>x.id===id);
    else if(kind==='doc'||kind==='docdone')it=S.docs.find(x=>x.id===id);
  }
  if(it){if(kind==='fuel'){sh.type=it.type;sh.full=!!it.full;}if(kind==='exp')sh.cat=it.cat;if(kind==='doc')sh.repeat=it.repeat==='year';}
  const pre=sh.opts.prefill;
  if(pre&&!it){sh.type=pre.type;sh.touched=['liters','price'];}
  sh.it=it;
  if(!sheetHistory){sheetReturnFocus=document.activeElement;try{history.pushState({mcSheet:1},'');sheetHistory=true;}catch(e){}}
  $('#sbody').innerHTML=sheetHTML();
  $('#scrim').hidden=false;document.documentElement.classList.add('lock');
  $('#sheet').scrollTop=0;$('#sheet').style.removeProperty('--dy');
  const first=$('#sheet input:not([type=hidden]),#sheet button');(first||$('#sheet')).focus({preventScroll:true});
  if(kind==='fuel')fuelPreview();
  if(kind==='ipva')ipvaPreview();
  if(kind==='report')drawReport($('#rep-cv'),ui.month);
}
function closeSheet(fromPop){
  const had=!!sh;sh=null;$('#scrim').hidden=true;$('#sbody').innerHTML='';document.documentElement.classList.remove('lock');
  if(fromPop)sheetHistory=false;
  else if(had&&sheetHistory){sheetHistory=false;try{history.back();}catch(e){}}
  if(had&&sheetReturnFocus&&document.contains(sheetReturnFocus))try{sheetReturnFocus.focus({preventScroll:true});}catch(e){}
  sheetReturnFocus=null;
}
window.addEventListener('popstate',()=>{if(sh)closeSheet(true);});
function sheetHTML(){
  const it=sh.it,today=todayISO(),odo=currentOdo(S),o=sh.opts;let h='',v;
  if(sh.kind==='fuel'){
    const pre=o.prefill,stations=Array.from(new Set(S.fuelings.map(f=>f.station).filter(Boolean)));
    v=it||{date:o.date||today,odo:'',liters:pre?pre.liters:'',price:pre?pre.price:'',total:pre?r2(pre.liters*pre.price):'',station:pre?pre.station:''};
    h=head(it?'Editar abastecimento':'Novo lançamento')+(it?'':segHTML('fuel'))+'<form id="f" novalidate>'+
      '<div class="fgrid">'+field('f-date','Data','<input id="f-date" type="date" value="'+v.date+'" max="'+today+'">')+field('f-odo','Km do painel','<input id="f-odo" inputmode="numeric" value="'+(v.odo||'')+'" placeholder="'+(odo?nf0.format(odo):'0')+'">')+'</div>'+
      '<div class="fgrid3">'+field('f-liters','Litros','<input id="f-liters" inputmode="decimal" value="'+numStr(v.liters)+'" placeholder="0,00">')+field('f-price','Preço/L','<input id="f-price" inputmode="decimal" value="'+numStr(v.price)+'" placeholder="0,000">')+field('f-total','Total R$','<input id="f-total" inputmode="decimal" value="'+numStr(v.total)+'" placeholder="0,00"'+(pre&&!it?' class="auto"':'')+'>')+'</div>'+
      '<p class="hint" style="margin-top:-6px">Preencha dois campos; o terceiro é calculado.</p>'+
      '<div class="field"><span class="lb">Combustível</span>'+chipsRow(TYPES.map(t=>[t,t]),sh.type,'chipfuel',false)+'</div>'+
      '<label class="sw"><input type="checkbox" id="f-full"'+(sh.full?' checked':'')+'><span><b>Tanque cheio</b><small>Marque quando encher até o fim. É o que permite calcular o km/l.</small></span></label>'+
      field('f-station','Posto (opcional)','<input id="f-station" list="stations" value="'+esc(v.station||'')+'" maxlength="40" autocomplete="off"><datalist id="stations">'+stations.map(s=>'<option value="'+esc(s)+'">').join('')+'</datalist>')+
      '<div class="prev" id="f-prev" aria-live="polite"></div><p class="err" id="f-err" role="alert"></p><div class="stickyfoot"><button class="btn primary block" type="submit">Salvar abastecimento</button></div>'+delBlock()+'</form>';
  }else if(sh.kind==='exp'){
    v=it||{date:o.date||today,value:'',odo:'',note:''};
    h=head(it?'Editar gasto':'Novo lançamento')+(it?'':segHTML('exp'))+'<form id="f" novalidate><div class="field"><span class="lb">Categoria</span>'+chipsRow(CATS.map(c=>[c,c]),sh.cat,'chipcat',false)+'</div>'+
      '<div class="fgrid">'+field('e-date','Data','<input id="e-date" type="date" value="'+v.date+'" max="'+today+'">')+field('e-value','Valor R$','<input id="e-value" inputmode="decimal" value="'+numStr(it?v.value:'')+'" placeholder="0,00">')+'</div>'+
      field('e-note','Observação (opcional)','<input id="e-note" value="'+esc(v.note||'')+'" maxlength="60">')+field('e-odo','Km do painel (opcional)','<input id="e-odo" inputmode="numeric" value="'+(v.odo||'')+'">')+
      '<p class="err" id="f-err" role="alert"></p><div class="stickyfoot"><button class="btn primary block" type="submit">Salvar gasto</button></div>'+delBlock()+'</form>';
  }else if(sh.kind==='rem'){
    v=it||{name:'',everyKm:'',everyMonths:'',lastKm:odo||'',lastDate:today};
    h=head(it?'Editar lembrete':'Novo lembrete')+'<form id="f" novalidate>'+(it?'':'<div class="field"><span class="lb">Atalhos</span><div class="chips">'+REM_TEMPLATES.map((t,i)=>'<button type="button" class="chip" data-act="remtpl" data-i="'+i+'">'+esc(t[0])+'</button>').join('')+'</div></div>')+field('r-name','O que fazer','<input id="r-name" value="'+esc(v.name)+'" maxlength="40" placeholder="Ex.: Correia dentada">')+
      '<div class="fgrid">'+field('r-km','A cada (km)','<input id="r-km" inputmode="numeric" value="'+(v.everyKm||'')+'" placeholder="10000">')+field('r-months','A cada (meses)','<input id="r-months" inputmode="numeric" value="'+(v.everyMonths||'')+'" placeholder="12">')+'</div>'+
      '<div class="fgrid">'+field('r-lastkm','Feito no km','<input id="r-lastkm" inputmode="numeric" value="'+(v.lastKm==null?'':v.lastKm)+'">')+field('r-lastdate','Feito em','<input id="r-lastdate" type="date" value="'+(v.lastDate||today)+'" max="'+today+'">')+'</div>'+
      '<p class="err" id="f-err" role="alert"></p><div class="stickyfoot"><button class="btn primary block" type="submit">Salvar lembrete</button></div>'+delBlock()+'</form>';
  }else if(sh.kind==='done'){
    h=head('Feito agora')+'<p class="muted" style="margin:-6px 0 14px">'+esc(it.name)+'</p><form id="f" novalidate><div class="fgrid">'+field('d-date','Data','<input id="d-date" type="date" value="'+today+'" max="'+today+'">')+field('d-km','Km do painel','<input id="d-km" inputmode="numeric" value="'+(odo||'')+'">')+'</div>'+
      field('d-cost','Quanto custou (opcional)','<input id="d-cost" inputmode="decimal" placeholder="0,00">','<small>Se informar, entra nos gastos como Manutenção.</small>')+'<p class="err" id="f-err" role="alert"></p><div class="stickyfoot"><button class="btn primary block" type="submit">Registrar</button></div></form>';
  }else if(sh.kind==='odo'){
    h=head('Km atual do painel')+'<form id="f" novalidate>'+field('o-km','Quilometragem','<input id="o-km" inputmode="numeric" value="'+(odo||'')+'">','<small>Use para atualizar sem lançar abastecimento. Deixa a autonomia mais precisa.</small>')+'<p class="err" id="f-err" role="alert"></p><div class="stickyfoot"><button class="btn primary block" type="submit">Salvar</button></div></form>';
  }else if(sh.kind==='doc'){
    v=it||{name:'',due:addDays(today,30),note:''};
    h=head(it?'Editar documento':'Novo documento')+'<form id="f" novalidate><div class="field"><span class="lb">Atalhos</span>'+chipsRow(['IPVA','Licenciamento','Seguro','CNH'].map(n=>[n,n]),'','docname',false)+'</div>'+
      field('doc-name','Nome','<input id="doc-name" value="'+esc(v.name)+'" maxlength="40" placeholder="Ex.: Seguro do carro">')+field('doc-due','Vence em','<input id="doc-due" type="date" value="'+v.due+'">')+
      '<label class="sw"><input type="checkbox" id="doc-rep"'+(sh.repeat?' checked':'')+'><span><b>Renova todo ano</b><small>Ao renovar, o próximo vencimento já fica marcado.</small></span></label>'+
      field('doc-note','Observação (opcional)','<input id="doc-note" value="'+esc(v.note||'')+'" maxlength="60">')+'<p class="err" id="f-err" role="alert"></p><div class="stickyfoot"><button class="btn primary block" type="submit">Salvar documento</button></div>'+delBlock()+'</form>';
  }else if(sh.kind==='docdone'){
    h=head('Renovar documento')+'<p class="muted" style="margin:-6px 0 14px">'+esc(it.name)+' · vencia em '+esc(fmtDate(it.due))+'</p><form id="f" novalidate>'+
      field('dd-due','Novo vencimento','<input id="dd-due" type="date" value="'+addMonths(it.due,it.repeat==='year'?12:60)+'">')+
      field('dd-cost','Quanto custou (opcional)','<input id="dd-cost" inputmode="decimal" placeholder="0,00">','<small>Se informar, entra nos gastos como '+esc(docCat(it.name))+'.</small>')+'<p class="err" id="f-err" role="alert"></p><div class="stickyfoot"><button class="btn primary block" type="submit">Renovar</button></div></form>';
  }else if(sh.kind==='ipva'){
    const cur=cleanIpva(S.ipva),end=cur.plateEnd!=null?cur.plateEnd:plateEndOf(S.car.plate);
    h=head('IPVA 2027')+'<p class="muted" style="margin:-6px 0 14px">Cota única com 3% de desconto. Cadastre o estado de registro e o final da placa para ver a data exata de vencimento.</p><form id="f" novalidate>'+
      '<div class="field"><span class="lb">Estado de registro</span>'+chipsRow([['SP','São Paulo'],['MG','Minas Gerais']],sh.ipvaUf,'ipvauf',false)+'</div>'+
      '<div class="fgrid">'+field('ipva-end','Final da placa','<select id="ipva-end"><option value="">Escolha</option>'+[0,1,2,3,4,5,6,7,8,9].map(n=>'<option value="'+n+'"'+(end===n?' selected':'')+'>'+n+'</option>').join('')+'</select>')+
      field('ipva-value','Valor cheio do imposto (opcional)','<input id="ipva-value" inputmode="decimal" value="'+numStr(cur.value||'')+'" placeholder="0,00">')+'</div>'+
      '<div class="prev" id="ipva-prev" aria-live="polite"></div>'+
      '<p class="hint" style="margin-top:10px">A cota única é uma estimativa a partir do valor informado e não substitui a guia oficial. Nada é pago pelo app. Fontes: Decreto 70.960/2026 (SP) e Resolução SEF 6.097/2026 (MG).</p>'+
      '<p class="err" id="f-err" role="alert"></p><div class="stickyfoot"><button class="btn primary block" type="submit">Salvar IPVA 2027</button></div>'+
      (ipvaInfo(S.ipva).registered?'<div class="btns"><button type="button" class="btn danger" data-act="ipvadel">Remover cadastro</button></div>':'')+'</form>';
  }else if(sh.kind==='cars'){
    h=head('Seus veículos')+'<div class="list-sel">'+DB.cars.map(c=>'<button class="carrow" data-act="pickcar" data-id="'+esc(c.id)+'" aria-pressed="'+(c.id===DB.active)+'"><span class="cn"><b>'+esc(c.car.name||'Veículo')+'</b><span>'+(c.car.plate?esc(c.car.plate)+' · ':'')+(currentOdo(c)?kmf(currentOdo(c)):'sem km ainda')+'</span></span>'+(c.id===DB.active?'<span class="pill ok">Ativo</span>':'')+'</button>').join('')+'</div><button class="btn block" style="margin-top:14px" data-act="newcar">Adicionar veículo</button>';
  }else if(sh.kind==='newcar'){
    h=head('Novo veículo')+'<form id="f" novalidate>'+field('nc-name','Nome','<input id="nc-name" maxlength="40" placeholder="Ex.: Moto, Onix, Strada">')+'<div class="fgrid">'+field('nc-plate','Placa (opcional)','<input id="nc-plate" maxlength="8" autocapitalize="characters">')+field('nc-tank','Tanque (litros)','<input id="nc-tank" inputmode="decimal" value="45">')+'</div><p class="err" id="f-err" role="alert"></p><div class="stickyfoot"><button class="btn primary block" type="submit">Criar veículo</button></div></form>';
  }else if(sh.kind==='report'){
    h=head('Relatório de '+monthName(ui.month))+'<canvas id="rep-cv" class="cv" width="1080" height="1350" aria-label="Prévia do relatório"></canvas><div class="btns" style="margin-top:14px"><button class="btn primary" style="flex:1" data-act="shareimg">Compartilhar imagem</button></div>';
  }
  return h;
}
function fail(msg){const e=$('#f-err');if(e)e.textContent=msg;return false;}
function readFuel(){return {date:$('#f-date').value,odo:parseKm($('#f-odo').value),liters:parseNum($('#f-liters').value),price:parseNum($('#f-price').value),total:parseNum($('#f-total').value),type:sh.type,full:$('#f-full').checked,station:$('#f-station').value.trim()};}
function odoMsg(c){return c.kind==='before'?'Km menor que um registro anterior a essa data ('+kmf(c.odo)+').':'Km maior que um registro posterior a essa data ('+kmf(c.odo)+').';}
function fuelPreview(){
  if(!sh||sh.kind!=='fuel'||!$('#f-prev'))return;
  const c=readFuel(),p=$('#f-prev'),e=$('#f-err');e.textContent='';
  if(c.date&&c.odo>0){const cf2=odoConflict(S,c.date,c.odo,sh.id);if(cf2)e.textContent=odoMsg(cf2);}
  if(!(c.date&&c.odo>0&&c.liters>0&&c.total>0)){p.textContent='Preencha km, litros e valor para ver o consumo deste tanque.';return;}
  if(!c.full){p.textContent='Abastecimento parcial: o consumo sai no próximo tanque cheio.';return;}
  const cy=previewCycle(S,{date:c.date,odo:Math.round(c.odo),liters:c.liters,total:c.total,type:c.type,full:true},sh.id);
  if(cy)p.innerHTML='<b>'+n1(cy.kml)+' km/l</b> · '+kmf(cy.dist)+' desde o último tanque cheio · '+brl(cy.cpk)+'/km';
  else p.textContent=S.fuelings.some(f=>f.id!==sh.id&&f.full)?'Não há tanque cheio anterior a essa data para comparar.':'Este será seu primeiro tanque cheio, a base para calcular o consumo.';
}
function ipvaPreview(){
  if(!sh||sh.kind!=='ipva'||!$('#ipva-prev'))return;
  const end=$('#ipva-end').value,val=parseNum($('#ipva-value').value);
  const info=ipvaInfo({uf:sh.ipvaUf,plateEnd:end===''?null:+end,value:val>0?val:0}),p=$('#ipva-prev');
  if(!info.registered){p.textContent='Escolha o estado e o final da placa para ver a data de vencimento.';return;}
  p.innerHTML='<b>'+esc(info.name)+' · final '+info.plateEnd+'</b> · cota única vence em <b>'+esc(fmtDate(info.due))+'</b>'+
    (info.single!=null?'<br>Cota única estimada: <b>'+brl(info.single)+'</b> · você economiza <b>'+brl(info.saving)+'</b>':'<br>Informe o valor cheio para estimar a cota única com 3% de desconto.');
}
function afterSave(msg,key){
  closeSheet();buzz(12);
  if(key){ui.month=key>monthKey(todayISO())?monthKey(todayISO()):key;}
  render(false);toast(msg);
}
function submitSheet(){
  const today=todayISO(),it=sh.it;let id,cf2;
  if(sh.kind==='fuel'){
    const c=readFuel();
    if(!c.date)return fail('Informe a data.');
    if(!(c.odo>0))return fail('Informe o km do painel.');
    if(!(c.liters>0))return fail('Informe os litros.');
    if(!(c.total>0))return fail('Informe o valor total.');
    if(c.liters>400||c.total>5000)return fail('Confira os valores: parecem altos demais para um abastecimento.');
    cf2=odoConflict(S,c.date,c.odo,sh.id);if(cf2)return fail(odoMsg(cf2));
    id=it?it.id:uid();
    const obj={id:id,date:c.date,odo:Math.round(c.odo),liters:r2(c.liters),total:r2(c.total),price:Math.round(c.total/c.liters*1000)/1000,type:c.type,full:c.full,station:c.station};
    S.fuelings=S.fuelings.filter(x=>x.id!==id).concat([obj]);S.lastType=c.type;save();
    const cy=computeCycles(S.fuelings)[id];afterSave(cy?'Abastecimento salvo · '+n1(cy.kml)+' km/l':'Abastecimento salvo',monthKey(obj.date));return;
  }
  if(sh.kind==='exp'){
    const d=$('#e-date').value,val=parseNum($('#e-value').value),o=$('#e-odo').value.trim()?parseKm($('#e-odo').value):0;
    if(!d)return fail('Informe a data.');
    if(!(val>0))return fail('Informe o valor.');
    if($('#e-odo').value.trim()&&!(o>0))return fail('Km inválido.');
    if(o>0){cf2=odoConflict(S,d,o,sh.id);if(cf2)return fail(odoMsg(cf2));}
    id=it?it.id:uid();
    const ex={id:id,date:d,cat:sh.cat,value:r2(val),note:$('#e-note').value.trim()};if(o>0)ex.odo=Math.round(o);
    S.expenses=S.expenses.filter(x=>x.id!==id).concat([ex]);save();afterSave('Gasto salvo',monthKey(d));return;
  }
  if(sh.kind==='rem'){
    const nm=$('#r-name').value.trim(),ek=$('#r-km').value.trim()?parseKm($('#r-km').value):0,em=$('#r-months').value.trim()?parseNum($('#r-months').value):0;
    const lk=$('#r-lastkm').value.trim()?parseKm($('#r-lastkm').value):null,ld=$('#r-lastdate').value||today;
    if(!nm)return fail('Dê um nome ao lembrete.');
    if(!(ek>0)&&!(em>0))return fail('Informe o intervalo em km, em meses ou os dois.');
    if(ek>0&&lk==null)return fail('Informe o km em que foi feito.');
    id=it?it.id:uid();
    S.reminders=S.reminders.filter(x=>x.id!==id).concat([{id:id,name:nm,everyKm:ek>0?Math.round(ek):0,everyMonths:em>0?Math.round(em):0,lastKm:lk==null?null:Math.round(lk),lastDate:ld}]);
    save();afterSave('Lembrete salvo');return;
  }
  if(sh.kind==='done'){
    const dd=$('#d-date').value,dk=parseKm($('#d-km').value),cost=$('#d-cost').value.trim()?parseNum($('#d-cost').value):0;
    if(!dd)return fail('Informe a data.');
    if(!(dk>0))return fail('Informe o km do painel.');
    if($('#d-cost').value.trim()&&!(cost>0))return fail('Valor inválido.');
    cf2=odoConflict(S,dd,dk,null);if(cf2&&cost>0)return fail(odoMsg(cf2));
    it.lastKm=Math.round(dk);it.lastDate=dd;delete it.demo;
    if(cost>0)S.expenses.push({id:uid(),date:dd,cat:'Manutenção',value:r2(cost),note:it.name,odo:Math.round(dk)});
    else if(dk>currentOdo(S))S.car.odoNow={date:dd,odo:Math.round(dk)};
    save();afterSave('Registrado');return;
  }
  if(sh.kind==='odo'){
    const ok=parseKm($('#o-km').value);
    if(!(ok>0))return fail('Informe a quilometragem.');
    if(ok<currentOdo(S))return fail('Menor que o último registro ('+kmf(currentOdo(S))+').');
    S.car.odoNow={date:today,odo:Math.round(ok)};save();afterSave('Km atualizado');return;
  }
  if(sh.kind==='doc'){
    const nm=$('#doc-name').value.trim(),due=$('#doc-due').value;
    if(!nm)return fail('Dê um nome ao documento.');
    if(!due)return fail('Informe a data de vencimento.');
    id=it?it.id:uid();
    S.docs=S.docs.filter(x=>x.id!==id).concat([{id:id,name:nm,due:due,repeat:$('#doc-rep').checked?'year':'none',note:$('#doc-note').value.trim()}]);
    save();afterSave('Documento salvo');return;
  }
  if(sh.kind==='docdone'){
    const due=$('#dd-due').value,cost=$('#dd-cost').value.trim()?parseNum($('#dd-cost').value):0;
    if(!due)return fail('Informe o novo vencimento.');
    if(due<=it.due)return fail('O novo vencimento precisa ser depois do atual.');
    if($('#dd-cost').value.trim()&&!(cost>0))return fail('Valor inválido.');
    it.due=due;delete it.demo;
    if(cost>0)S.expenses.push({id:uid(),date:today,cat:docCat(it.name),value:r2(cost),note:it.name+' (renovação)'});
    save();afterSave('Documento renovado');return;
  }
  if(sh.kind==='ipva'){
    const end=$('#ipva-end').value,raw=$('#ipva-value').value.trim(),val=raw?parseNum(raw):0;
    if(!sh.ipvaUf)return fail('Escolha o estado de registro.');
    if(end==='')return fail('Escolha o final da placa.');
    if(raw&&!(val>0))return fail('Valor inválido.');
    snapshotUndo();
    S.ipva={uf:sh.ipvaUf,plateEnd:+end,value:val>0?r2(val):0};
    save();closeSheet();buzz(12);render(false);toast('IPVA 2027 cadastrado',true);return;
  }
  if(sh.kind==='newcar'){
    const nm=$('#nc-name').value.trim(),tk=parseNum($('#nc-tank').value);
    if(!nm)return fail('Dê um nome ao veículo.');
    const c=blankCar(nm);c.car.plate=$('#nc-plate').value.trim().toUpperCase();c.car.tank=tk>0?tk:45;
    DB.cars.push(c);DB.active=c.id;S=cur();ui.month=monthKey(today);ui.day=null;save();closeSheet();buzz(12);render(true);toast('Veículo criado');return;
  }
}

/* ---------- relatorio em imagem ---------- */
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
async function drawReport(cv,key){
  try{await Promise.all([document.fonts.load("600 100px 'Barlow Semi Condensed'"),document.fonts.load("800 30px 'Manrope'")]);}catch(e){}
  if(!cv||!cv.isConnected)return;
  const W=1080,H=1350,c=cv.getContext('2d'),FD="'Barlow Semi Condensed','Arial Narrow',sans-serif",FB="'Manrope',system-ui,sans-serif";
  cv.width=W;cv.height=H;
  const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0C2434');g.addColorStop(1,'#0A5B84');c.fillStyle=g;c.fillRect(0,0,W,H);
  const rg=c.createRadialGradient(W,0,0,W,0,760);rg.addColorStop(0,'rgba(111,216,255,.38)');rg.addColorStop(1,'rgba(111,216,255,0)');c.fillStyle=rg;c.fillRect(0,0,W,H);
  const T=monthTotals(S,key),st=monthStats(S,key),sc=scoreCalc(S,todayISO()),P=80;
  const tx=(s,x,y,font,col,al)=>{c.font=font;c.fillStyle=col;c.textAlign=al||'left';c.fillText(s,x,y);};
  tx('MEU CARRO',P,120,'800 28px '+FB,'rgba(242,248,252,.6)');
  tx(S.car.name||'Meu carro',P,206,'800 68px '+FB,'#F2F8FC');
  tx(cap(monthName(key)),P,262,'600 38px '+FB,'rgba(242,248,252,.7)');
  tx('GASTO NO MÊS',P,372,'800 28px '+FB,'rgba(242,248,252,.6)');
  tx('R$ '+nf0.format(T.total),P,590,'600 230px '+FD,'#FFFFFF');
  const bw=W-2*P,den=T.total||1;
  rrect(c,P,640,bw,30,15);c.fillStyle='rgba(255,255,255,.16)';c.fill();
  c.save();rrect(c,P,640,bw,30,15);c.clip();c.fillStyle='#6FD8FF';c.fillRect(P,640,bw*T.fuel/den,30);c.fillStyle='#FFB454';c.fillRect(P+bw*T.fuel/den,640,bw*T.other/den,30);c.restore();
  tx('Combustível '+brl0(T.fuel),P,722,'700 30px '+FB,'#6FD8FF');
  tx('Outros '+brl0(T.other),W-P,722,'700 30px '+FB,'#FFB454','right');
  const cards=[['CONSUMO',st.kml?n1(st.kml)+' km/l':'—'],['CUSTO POR KM',st.cpk?brl(st.cpk):'—'],['KM RODADOS',st.km>0?nf0.format(st.km)+' km':'—']],cw=(bw-2*28)/3;
  cards.forEach((cd,i)=>{const x=P+i*(cw+28);rrect(c,x,800,cw,190,28);c.fillStyle='rgba(255,255,255,.1)';c.fill();tx(cd[0],x+26,858,'800 22px '+FB,'rgba(242,248,252,.6)');tx(cd[1],x+26,940,'600 50px '+FD,'#FFFFFF');});
  if(sc){
    const cx=P+90,cy=1130,r=70;c.lineWidth=18;c.lineCap='round';
    c.strokeStyle='rgba(255,255,255,.18)';c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.stroke();
    c.strokeStyle='#6FD8FF';c.beginPath();c.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*sc.score/100);c.stroke();
    tx(String(sc.score),cx,cy+18,'600 56px '+FD,'#FFFFFF','center');
    tx('Eficiência: '+sc.label,P+210,1118,'800 40px '+FB,'#F2F8FC');
    tx('Consumo, constância e orçamento',P+210,1170,'600 28px '+FB,'rgba(242,248,252,.65)');
  }
  tx('Feito no Meu Carro',W/2,1290,'700 26px '+FB,'rgba(242,248,252,.45)','center');
}
function shareCanvas(){
  const cv=$('#rep-cv');if(!cv)return;
  cv.toBlob(async b=>{
    if(!b){toast('Não foi possível gerar a imagem');return;}
    const name='meu-carro-'+ui.month+'.png';
    try{const f=new File([b],name,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:S.car.name});return;}}catch(e){if(e&&e.name==='AbortError')return;}
    if(dl){dl.save({filename:name,data:b}).then(()=>toast('Imagem pronta')).catch(e=>{if(!e||e.code!=='declined')toast('Não foi possível salvar a imagem');});return;}
    if(STANDALONE){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);toast('Imagem pronta');return;}
    toast('Compartilhamento indisponível aqui');
  },'image/png');
}

/* ---------- arquivos ---------- */
async function saveFile(name,data,backup){
  const done=()=>{if(backup){DB.lastBackup=todayISO();save();const el=$('#bkplbl');if(el)el.textContent=bkpLabel();}toast('Arquivo pronto');};
  if(STANDALONE&&navigator.share&&navigator.canShare){
    try{const type=/\.ics$/.test(name)?'text/calendar':/\.csv$/.test(name)?'text/csv':'application/json';
      const f=new File([data],name,{type:type});
      if(navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});done();return;}
    }catch(e){if(e&&e.name==='AbortError')return;}
  }
  if(dl){dl.save({filename:name,data:data}).then(done).catch(e=>{if(e&&e.code==='declined')return;toast('Não foi possível salvar o arquivo');});return;}
  if(!STANDALONE){toast('Exportação indisponível aqui');return;}
  try{
    const b=new Blob([data],{type:/\.ics$/.test(name)?'text/calendar;charset=utf-8':/\.csv$/.test(name)?'text/csv;charset=utf-8':'application/json'}),a=document.createElement('a');
    a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);done();
  }catch(e){toast('Não foi possível salvar o arquivo');}
}

/* ---------- excluir com desfazer ---------- */
function snapshotUndo(){undo={db:JSON.stringify(DB)};}
function delEntry(k,id){
  const arr=k==='f'?'fuelings':'expenses',item=S[arr].find(x=>x.id===id);if(!item)return;
  S[arr]=S[arr].filter(x=>x.id!==id);undo={arr:arr,item:item};save();buzz(15);render(false);toast('Lançamento excluído',true);
}

/* ---------- acoes ---------- */
const A={
  tab:t=>{ui.tab=t.dataset.tab;ui.confirm=null;ui.day=null;hideFmenu();render(true);window.scrollTo(0,0);},
  go:t=>{if(t.dataset.tab)ui.tab=t.dataset.tab;if(t.dataset.an)ui.an=t.dataset.an;if(t.dataset.hist)ui.hist=t.dataset.hist;
    if(t.dataset.cat!==undefined)ui.cat=t.dataset.cat;if(t.dataset.month)ui.month=t.dataset.month;
    ui.confirm=null;hideFmenu();render(true);window.scrollTo(0,0);},
  gocat:t=>{ui.tab='hist';ui.cat=t.dataset.cat==='Combustível'?'':t.dataset.cat;ui.hist=t.dataset.cat==='Combustível'?'fuel':'exp';ui.q='';render(true);window.scrollTo(0,0);},
  gomonth:t=>{ui.tab='an';ui.an='mes';ui.month=t.dataset.m;ui.day=null;render(true);window.scrollTo(0,0);},
  clearsearch:()=>{ui.q='';ui.cat='';render(false);const i=$('#hist-q');if(i)i.focus();},
  theme:t=>{DB.prefs.theme=t.dataset.v;save();applyTheme();render(false);},
  remtpl:t=>{const tpl=REM_TEMPLATES[+t.dataset.i];if(!tpl)return;$('#r-name').value=tpl[0];$('#r-km').value=tpl[1]||'';$('#r-months').value=tpl[2]||'';$$('[data-act="remtpl"]').forEach(b=>b.setAttribute('aria-pressed',b===t));},
  reporttext:async()=>{const txt=reportText(S,ui.month,todayISO());
    try{if(navigator.share){await navigator.share({title:'Meu Carro',text:txt});return;}}catch(e){if(e&&e.name==='AbortError')return;}
    try{await navigator.clipboard.writeText(txt);toast('Resumo copiado');}catch(e){toast('Não foi possível compartilhar');}},
  exportics:()=>saveFile('meu-carro-prazos.ics',deadlinesICS(S,todayISO())),
  restorepre:()=>{try{const r=localStorage.getItem(KEY2+'.preimport');if(!r)return;snapshotUndo();DB=normalizeDB(JSON.parse(r));S=cur();save();applyTheme();render(true);toast('Dados anteriores restaurados',true);}catch(e){toast('Não foi possível restaurar');}},
  add:()=>openSheet('fuel'),
  addfuel:()=>{hideFmenu();openSheet('fuel');},
  addexp:()=>{hideFmenu();openSheet('exp');},
  repeatlast:()=>{
    hideFmenu();const last=S.fuelings.slice().sort(cmpF).pop();
    if(!last){openSheet('fuel');return;}
    openSheet('fuel',null,{prefill:last});
  },
  seg:t=>openSheet(t.dataset.v,null,sh?sh.opts:{}),
  closesheet:closeSheet,
  edit:t=>openSheet(t.dataset.k==='f'?'fuel':'exp',t.dataset.id),
  pickmonth:t=>{ui.month=t.dataset.m;ui.an='mes';render(true);},
  prevm:()=>{ui.month=shiftMonth(ui.month,-1);ui.day=null;render(true);},
  nextm:()=>{const n=shiftMonth(ui.month,1);if(n<=monthKey(todayISO())){ui.month=n;ui.day=null;render(true);}},
  an:t=>{ui.an=t.dataset.v;ui.day=null;render(true);},
  per:t=>{ui.per=t.dataset.v;render(true);},
  cmpmode:t=>{ui.cmp=t.dataset.v;render(true);},
  filter:t=>{ui.hist=t.dataset.v;if(ui.hist!=='exp')ui.cat='';render(true);},
  day:t=>{ui.day=ui.day===t.dataset.d?null:t.dataset.d;render(false);},
  dayadd:t=>openSheet('fuel',null,{date:t.dataset.d}),
  scoreopen:()=>{ui.scoreOpen=!ui.scoreOpen;render(false);},
  goan:()=>{ui.tab='an';ui.an='mes';ui.month=monthKey(todayISO());render(true);window.scrollTo(0,0);},
  odo:()=>openSheet('odo'),
  remnew:()=>openSheet('rem'),
  remedit:t=>openSheet('rem',t.dataset.id),
  remdone:t=>openSheet('done',t.dataset.id),
  docnew:()=>openSheet('doc'),
  ipvaedit:()=>{hideFmenu();openSheet('ipva');},
  ipvauf:t=>{sh.ipvaUf=t.dataset.v;$$('[data-act="ipvauf"]').forEach(b=>b.setAttribute('aria-pressed',b===t));ipvaPreview();},
  ipvadel:()=>{snapshotUndo();S.ipva={uf:'',plateEnd:null,value:0};save();closeSheet();buzz(15);render(false);toast('Cadastro do IPVA removido',true);},
  docedit:t=>openSheet('doc',t.dataset.id),
  docdone:t=>openSheet('docdone',t.dataset.id),
  docname:t=>{$('#doc-name').value=t.dataset.v;$$('[data-act="docname"]').forEach(b=>b.setAttribute('aria-pressed',b===t));},
  chipfuel:t=>{sh.type=t.dataset.v;$$('[data-act="chipfuel"]').forEach(b=>b.setAttribute('aria-pressed',b===t));fuelPreview();},
  chipcat:t=>{sh.cat=t.dataset.v;$$('[data-act="chipcat"]').forEach(b=>b.setAttribute('aria-pressed',b===t));},
  tripfuel:t=>{ui.tool.type=t.dataset.v;ui.tool.price=null;ui.tool.kml=null;render(false);},
  delask:()=>{$('#delzone').innerHTML='<button type="button" class="btn dangerfill" data-act="delyes">Confirmar exclusão</button><button type="button" class="btn" data-act="delno">Cancelar</button>';},
  delno:()=>{$('#delzone').innerHTML='<button type="button" class="btn danger" data-act="delask">Excluir</button>';},
  delyes:()=>{
    snapshotUndo();const id=sh.id,k=sh.kind;
    if(k==='fuel'){S.fuelings=S.fuelings.filter(x=>x.id!==id);}
    else if(k==='exp'){S.expenses=S.expenses.filter(x=>x.id!==id);}
    else if(k==='rem'){S.reminders=S.reminders.filter(x=>x.id!==id);}
    else if(k==='doc'){S.docs=S.docs.filter(x=>x.id!==id);}
    save();closeSheet();buzz(15);render(false);toast('Excluído',true);
  },
  undo:()=>{if(!undo)return;if(undo.db){DB=normalizeDB(JSON.parse(undo.db));S=cur();}else S[undo.arr].push(undo.item);undo=null;save();applyTheme();$('#toast').hidden=true;render(false);},
  cleardemo:()=>{
    snapshotUndo();S.fuelings=S.fuelings.filter(x=>!x.demo);S.expenses=S.expenses.filter(x=>!x.demo);S.reminders=S.reminders.filter(x=>!x.demo);S.docs=S.docs.filter(x=>!x.demo);
    if(S.budgetsDemo){S.budgets={};S.budgetsDemo=false;}
    save();render(false);toast('Exemplos removidos',true);
  },
  clearall:()=>{ui.confirm='all';render(false);},
  clearallno:()=>{ui.confirm=null;render(false);},
  clearallyes:()=>{snapshotUndo();S.fuelings=[];S.expenses=[];S.reminders=[];S.docs=[];S.budgets={};S.budgetsDemo=false;S.car.odoNow=null;ui.confirm=null;save();render(false);toast('Tudo limpo',true);},
  delcar:()=>{ui.confirm='car';render(false);},
  delcaryes:()=>{snapshotUndo();DB.cars=DB.cars.filter(c=>c.id!==DB.active);DB.active=DB.cars[0].id;S=cur();ui.confirm=null;ui.month=monthKey(todayISO());save();render(true);toast('Veículo excluído',true);},
  cars:()=>openSheet('cars'),
  pickcar:t=>{DB.active=t.dataset.id;S=cur();ui.month=monthKey(todayISO());ui.day=null;save();closeSheet();buzz(10);render(true);},
  newcar:()=>openSheet('newcar'),
  report:()=>openSheet('report'),
  shareimg:shareCanvas,
  exportcsv:()=>saveFile('meu-carro-'+todayISO()+'.csv',toCSV(S)),
  exportjson:()=>saveFile('meu-carro-backup-'+todayISO()+'.json',JSON.stringify(DB),true),
  import:()=>$('#imp').click()
};
function hideFmenu(){$('#fmenu').hidden=true;}

/* ---------- eventos ---------- */
let swallow=false,fabLong=false;
document.addEventListener('click',e=>{
  if(swallow){swallow=false;e.preventDefault();return;}
  if(fabLong){fabLong=false;return;}
  if(e.target.id==='scrim'){closeSheet();return;}
  const fm=$('#fmenu');if(!fm.hidden&&!e.target.closest('#fmenu'))hideFmenu();
  const t=e.target.closest?e.target.closest('[data-act]'):null;if(!t)return;
  const fn=A[t.dataset.act];if(fn)fn(t,e);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(sh)closeSheet();hideFmenu();}});
document.addEventListener('submit',e=>{e.preventDefault();if(sh)submitSheet();});
document.addEventListener('input',e=>{
  const id=e.target.id;
  if(id==='hist-q'){ui.q=e.target.value;const pos=e.target.selectionStart;render(false);const i=$('#hist-q');if(i){i.focus();try{i.setSelectionRange(pos,pos);}catch(_){}}return;}
  if(id==='eth-g'||id==='eth-e'){updEth();return;}
  if(id==='trip-rg'){$('#trip-km').value=e.target.value;updTrip();return;}
  if(id==='trip-km'){const v=parseKm(e.target.value);if(v>0)$('#trip-rg').value=clamp(v,20,2000);updTrip();return;}
  if(id==='trip-pr'||id==='trip-kml'||id==='trip-toll'||id==='trip-ppl'){updTrip();return;}
  if(id==='ipva-value'){ipvaPreview();return;}
  if(!sh||sh.kind!=='fuel')return;
  if(id==='f-liters'||id==='f-price'||id==='f-total'){
    const k=id.slice(2);sh.touched=sh.touched.filter(x=>x!==k).concat(k).slice(-2);
    const third=['liters','price','total'].filter(x=>sh.touched.indexOf(x)<0)[0],v={liters:parseNum($('#f-liters').value),price:parseNum($('#f-price').value),total:parseNum($('#f-total').value)};
    ['liters','price','total'].forEach(x=>$('#f-'+x).classList.remove('auto'));
    if(sh.touched.length===2&&sh.touched.every(x=>v[x]>0)){const r=calc3(third,v);if(isFinite(r)&&r>0){$('#f-'+third).value=fmtField(third,r);$('#f-'+third).classList.add('auto');}}
  }
  fuelPreview();
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='trip-rt'){updTrip();return;}
  if(el.id==='pref-notif'){
    if(el.checked&&'Notification' in window&&Notification.permission==='default'){
      Notification.requestPermission().then(p=>{DB.prefs.notif=p==='granted';el.checked=DB.prefs.notif;save();toast(DB.prefs.notif?'Avisos ativados':'Permissão não concedida');checkLocalNotifs(true);});
    }else{DB.prefs.notif=el.checked&&'Notification' in window&&Notification.permission==='granted';el.checked=DB.prefs.notif;save();
      if(el.checked&&!DB.prefs.notif)toast('Notificações não disponíveis neste aparelho');}
    return;
  }
  if(el.id==='f-full'&&sh){sh.full=el.checked;fuelPreview();return;}
  if(el.id==='ipva-end'){ipvaPreview();return;}
  if(el.id==='f-date'||el.id==='f-odo'){fuelPreview();return;}
  if(el.dataset&&el.dataset.pref){DB.prefs[el.dataset.pref]=el.checked;save();return;}
  if(el.dataset&&el.dataset.bud){
    const n=parseNum(el.value);if(n>0)S.budgets[el.dataset.bud]=n;else delete S.budgets[el.dataset.bud];
    S.budgetsDemo=false;el.value=numStr(S.budgets[el.dataset.bud]||'');save();return;
  }
  if(el.dataset&&el.dataset.car){
    const k=el.dataset.car,val=el.value.trim();
    if(k==='name')S.car.name=val||'Meu carro';
    else if(k==='plate'){S.car.plate=val.toUpperCase();el.value=S.car.plate;}
    else{const n=parseNum(val);S.car[k]=n>0?n:0;el.value=numStr(S.car[k]||'');}
    save();$('#hdr').innerHTML=headerHTML();return;
  }
  if(el.id==='imp'&&el.files&&el.files[0]){
    const rd=new FileReader();
    rd.onload=()=>{
      try{
        const j=JSON.parse(rd.result);
        if(!j||!(Array.isArray(j.cars)||(Array.isArray(j.fuelings)&&Array.isArray(j.expenses))))throw new Error('formato');
        const nd=normalizeDB(j);
        if(!nd.cars.some(c=>c.fuelings.length||c.expenses.length||c.reminders.length||c.docs.length)&&DB.cars.some(c=>c.fuelings.length||c.expenses.length))throw new Error('vazio');
        try{localStorage.setItem(KEY2+'.preimport',JSON.stringify(DB));}catch(_){}
        DB=nd;S=cur();save();applyTheme();render(true);toast('Backup restaurado');
      }catch(err){toast('Arquivo de backup inválido');}
      el.value='';
    };
    rd.readAsText(el.files[0]);
  }
});

/* ---------- gestos ---------- */
let sw=null;
document.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  const r=e.target.closest('.row');
  if(r)sw={el:r,x:e.clientX,y:e.clientY,dx:0,on:false,id:e.pointerId};
  const fab=e.target.closest('.fab');
  if(fab){clearTimeout(fab._lp);fab._lp=setTimeout(()=>{fabLong=true;buzz(15);$('#fmenu').hidden=false;},420);}
});
document.addEventListener('pointermove',e=>{
  if(!sw)return;
  const dx=e.clientX-sw.x,dy=e.clientY-sw.y;
  if(!sw.on){
    if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.5){sw.on=true;sw.el.style.transition='none';try{sw.el.setPointerCapture(sw.id);}catch(_){}}
    else if(Math.abs(dy)>10){sw=null;return;}
  }
  if(sw&&sw.on){sw.dx=Math.min(0,dx);sw.el.style.transform='translateX('+sw.dx+'px)';}
});
function endSwipe(){
  if(!sw)return;const s=sw;sw=null;
  if(!s.on)return;
  swallow=true;setTimeout(()=>{swallow=false;},350);
  s.el.style.transition='transform .2s ease';
  if(s.dx<-110){s.el.style.transform='translateX(-110%)';setTimeout(()=>delEntry(s.el.dataset.k,s.el.dataset.id),170);}
  else s.el.style.transform='';
}
document.addEventListener('pointerup',e=>{
  endSwipe();
  const fab=$('.fab');if(fab)clearTimeout(fab._lp);
});
document.addEventListener('pointercancel',()=>{endSwipe();const fab=$('.fab');if(fab)clearTimeout(fab._lp);});

/* arrastar a folha para baixo */
let gr=null;
document.addEventListener('pointerdown',e=>{
  const g=e.target.closest('#grab');if(!g)return;
  gr={y:e.clientY,dy:0,id:e.pointerId};try{g.setPointerCapture(e.pointerId);}catch(_){}
});
document.addEventListener('pointermove',e=>{
  if(!gr)return;gr.dy=Math.max(0,e.clientY-gr.y);$('#sheet').style.setProperty('--dy',gr.dy+'px');
});
function endDrag(){
  if(!gr)return;const d=gr.dy;gr=null;
  if(d>120)closeSheet();else $('#sheet').style.setProperty('--dy','0px');
}
document.addEventListener('pointerup',endDrag);
document.addEventListener('pointercancel',endDrag);

/* explorar o grafico de consumo com o dedo */
function scrub(e){
  const svg=e.target.closest?e.target.closest('svg.chart[data-ch]'):null;if(!svg)return;
  const d=CH[svg.dataset.ch];if(!d)return;
  const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*d.W;
  let bi=0,bd=1e9;d.x.forEach((px,i)=>{const dd=Math.abs(px-x);if(dd<bd){bd=dd;bi=i;}});
  const px=d.x[bi],py=d.y[bi],l=svg.querySelector('.sc-l'),c=svg.querySelector('.sc-c'),t=svg.querySelector('.sc-t');
  l.setAttribute('x1',px);l.setAttribute('x2',px);c.setAttribute('cx',px);c.setAttribute('cy',py);
  t.textContent=d.l[bi];t.setAttribute('x',px<d.W/2?Math.min(px+8,d.W-110):Math.max(px-8,110));t.setAttribute('text-anchor',px<d.W/2?'start':'end');
  svg.classList.add('scrub-on');
}
document.addEventListener('pointerdown',scrub);
document.addEventListener('pointermove',e=>{if(e.target.closest&&e.target.closest('svg.chart[data-ch].scrub-on'))scrub(e);});
document.addEventListener('pointerup',()=>{setTimeout(()=>$$('svg.chart.scrub-on').forEach(s=>s.classList.remove('scrub-on')),1800);});

/* ---------- inicio ---------- */
function dockHTML(){
  const tab=(id,label,icn)=>'<button class="tab" data-act="tab" data-tab="'+id+'" aria-current="false">'+ic(icn,24)+label+'</button>';
  return '<div class="tabs">'+tab('hoje','Hoje','gauge')+tab('hist','Histórico','list')+'<div><button class="fab" data-act="add" aria-label="Novo lançamento">'+ic('plus',28)+'</button></div>'+tab('an','Análises','chart')+tab('carro','Carro','car')+'</div>';
}
$('#dock').innerHTML=dockHTML();
$('#fmenu').innerHTML='<button data-act="addfuel">'+ic('pump',22)+'Abastecimento</button><button data-act="addexp">'+ic('coin',22)+'Outro gasto</button><button data-act="remnew">'+ic('wrench',22)+'Manutenção</button><button data-act="docnew">'+ic('doc',22)+'Documento</button><button data-act="repeatlast">'+ic('repeat',22)+'Repetir último abastecimento</button>';
function checkLocalNotifs(force){
  if(!DB.prefs.notif||!('Notification' in window)||Notification.permission!=='granted')return;
  const today=todayISO();if(!force&&DB.prefs.notifDay===today)return;
  const soon=nextDeadlines(S,today).filter(x=>x.state!=='ok');
  if(!soon.length)return;
  DB.prefs.notifDay=today;save();
  try{new Notification('Meu Carro: prazo chegando',{body:soon.slice(0,3).map(x=>x.name+' — '+x.text).join('\n'),icon:'icon-192.png'});}catch(e){}
}
applyTheme();
try{const q=new URLSearchParams(location.search),tab=q.get('tab'),add=q.get('add');
  if(['hoje','hist','an','carro','set'].includes(tab))ui.tab=tab;
  if(q.get('an'))ui.an=q.get('an');
  render(true);
  if(add==='fuel')openSheet('fuel');else if(add==='exp')openSheet('exp');else if(add==='rem')openSheet('rem');else if(add==='doc')openSheet('doc');
}catch(e){render(true);}
setTimeout(()=>checkLocalNotifs(false),1200);
initCloud();
if(STANDALONE&&/^https?:$/.test(location.protocol)&&'serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{});});}

})();
