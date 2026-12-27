// All timings, probabilities and allowances below are fictional exercise rules.
const defences={
 F88:['Type 182','Hull sonar · towed acoustic decoy · evasive turn','https://www.navypedia.org/ships/uk/brit_fr_broadsword.htm'],
 'FFG-36':['SLQ-25 Nixie','Hull sonar · towed acoustic decoy · evasive turn','https://www.navypedia.org/ships/usa/us_es_perry.htm'],
 sub:['','Passive warning · turn and change depth. Decoy fit unverified.','https://rnsubs.co.uk/index.php?PageID=boats%2Fsubs%2Fchurchill-class.html'],
 'S-01':['','Sonar warning · dive and evade. Decoy fit unverified.','https://russianships.info/eng/submarines/project_671.htm'],
 'S-02':['MG-44','Sonar warning · expendable decoy · dive and evade','https://navypedia.org/ships/russia/ru_ss_k279.htm'],
 dd:['RBU-1000','Sonar warning · evasive turn · defensive rocket salvo','https://www.navypedia.org/ships/russia/ru_dd_sovremennyy.htm']
};
function defenceInfo(id){
 const d=defences[id]||(hulls[id]?.[0]==='dd'?defences.dd:null);
 if(d)return evidenceRow('Torpedo defence',d[1]+' '+archiveLink(d[0]||'Class record',d[2])+' · Exercise fit');
 return /^0[1-6]$/.test(id)?evidenceRow('Torpedo defence','Shared warning from the screen · evasive turn only'):''
}
const torpedoThreat=s=>rounds.find(r=>!r.ours&&r.detected&&r.to===s&&!r.outcome);
function warning(r){
 if(r.detected)return;
 const s=r.to;
 const listener=[...escorts(),...assets.filter(v=>v.kind==='sub'),...buoys].find(v=>operational(v)&&v.sonar&&v.mode!=='Ready'&&dist(v,r)<sonarReach(v)&&clearPath(v,r));
 if(!listener)return;
 r.detected=true;
 log('TORPEDO',listener.name+' warns '+s.name+' · '+(r.wake?'wake homing':'acoustic threat'),red);
 tone(235,.7);setSpeed(1);
 if(s.autoEvade)evade(s);
 if(!hunt&&s.autoEvade&&s.escort&&!r.wake)toggleTow(s,true)
}
function toggleTow(s,value){
 if(s.capital||!operational(s)||!s.escort||s.towing===value)return;
 s.towing=value;log('DEFENCE',s.name+' · '+defences[s.id][0]+(value?' streamed.':' recovered.'),blue)
}
function evade(s){
 if(!operational(s)||finished)return;
 s.evading=t+180;s.escape=project(s,s.heading+(s.id?.startsWith('FFG-')?85:-85),4);
 log('HELM',s.name+' evading for 3 min · standing orders retained.',amber)
}
function evasiveMove(s,dt){
 if(!(s.evading>t))return false;
 if(s.kind==='sub'){
  s.radar=false;
  s.depth=Math.min(verticalLimit(s),s.depth+dt*.65)
 }
 advance(s,s.escape,s.kind?patrolLimits.sub[1]:book[s.id][4],dt);
 for(const r of rounds)if(!r.ours&&r.to===s&&s.speed>0)r.evaded=true;
 return true
}
function launchThreat(a,s,name,wake=false){
 rounds.push({x:a.x,y:a.y,age:0,from:a,to:s,wake,weapon:{type:'subAttack',name}})
}
function counterfire(a){
 if(t<(a.respondAfter||0)||!a.inbound||!operational(a))return;
 const sub=assets[0];
 if((a.id==='S-01'||a.id==='S-03')&&sub.alive&&expend(a,readyBattery(a,"asw",dist(a,sub)))){
  a.respondAfter=t+challenge.interval;launchThreat(a,sub,'SET-65')
 }
 if(a.id==='S-02'){
  const ship=escorts().filter(s=>s.alive).sort((x,y)=>dist(x,a)-dist(y,a))[0];
  if(ship&&expend(a,readyBattery(a,"torpedo",dist(a,ship)))){a.respondAfter=t+challenge.interval;launchThreat(a,ship,'SAET-60')}
 }
}
function torpedoDefence(r){
 if(!r.ours){
  warning(r);
  if(!r.rocketed&&r.to.guard&&operational(r.to)&&dist(r,r.to)<1.4&&expend(r.to,readyBattery(r.to,'rocket'))){
   r.rocketed=true;log('DEFENCE',r.to.name+' · defensive rocket salvo.',amber);
   if(random()<.18){resolve(r,'Miss');return true}
  }
  if(!r.wake&&r.to.towing&&!r.tested&&dist(r,r.to)<1.6){
   r.tested=true;
   if(random()<.55){log('DEFENCE',r.to.name+' · acoustic decoy drew the torpedo away.',mint);resolve(r,'Miss');return true}
   log('DEFENCE',r.to.name+' · torpedo still tracking.',red)
  }
 }else if(!r.tested&&dist(r,r.to)<1.4){
  r.tested=true;
  const a=r.to;
  if(expend(a,readyBattery(a,'decoy'))){
   if(a.seen)log('SONAR',a.id+' · possible decoy.',amber);
   if(random()<.36){resolve(r,'Miss');return true}
  }
  if(!a.submerged&&(hunt?!r.wake&&a.model!=='SL7':expend(a,readyBattery(a,'rocket')))){
   log('CONTACT',a.id+(hunt?' · torpedo countermeasures.':' · defensive rocket salvo.'),amber);
   if(random()<.18){resolve(r,'Miss');return true}
  }
 }
 return false
}
function defenceUI(s){
 const box=$('defence'),r=torpedoThreat(s);
 box.hidden=!!s.kind&&s.kind!=='sub';
 if(!box.hidden){
  $('evade').textContent=s.evading>t?'Resume orders':'Evade';
  $('autoEvade').textContent=s.autoEvade?'Auto evade on':'Auto evade off';
  $('autoEvade').classList.toggle('active',s.autoEvade);
  $('tow').hidden=hunt||!s.escort||s.capital;
  if(s.escort&&!s.capital)$('tow').textContent=(s.towing?'Recover ':'Stream ')+defences[s.id][0];
  $('tow').classList.toggle('active',!!s.towing);
  for(const b of box.querySelectorAll('button'))b.disabled=finished||!operational(s);
  $('defNote').textContent=r?(r.wake?'Wake homing · tow ineffective':'Acoustic torpedo inbound'):s.evading>t?'Evading · '+Math.ceil(s.evading-t)+' s':''
 }
 const alerts=rounds.filter(x=>!x.ours&&x.detected&&!x.outcome);
 $('warning').hidden=!alerts.length;
 if(alerts.length){
  $('warning').textContent='⚠ Torpedo → '+alerts[0].to.name+' · Take command';
  $('warning').onclick=()=>{choose(alerts[0].to);$('locate').click()}
 }
}
$('evade').onclick=()=>{if(selected.evading>t)selected.evading=0;else evade(selected);ui()};
$('autoEvade').onclick=()=>{selected.autoEvade=!selected.autoEvade;ui()};
$('tow').onclick=()=>{toggleTow(selected,!selected.towing);ui()};

// A fictional reconnaissance pass. The track exists only while the aircraft is in the area.
const bearSource='https://programs.fas.org/ssp/nukes/nuclearweapons/russia_nukescurrent/tu95.html';
hulls['A-01']=['air','Tu-95RTs Bear D'];
book['A-01']=['Bear D','Maritime reconnaissance aircraft'];
function airPass(a,dt){
 Object.assign(a,project(a,a.heading,a.speed*dt/3600));
 if(a.y>565){releaseOrder(a);a.departed=true;a.seen=false}
}
function airReport(a){
 const sensors=[...escorts(),...assets.filter(s=>['tomcat','hawkeye'].includes(s.airframe)&&deployed(s)&&s.altitude)].filter(v=>operational(v)&&v.radar&&v.offline!=='radar'&&dist(v,a)<(v.airframe==='hawkeye'?Math.min(120,15+2.23*Math.sqrt(v.altitude*.3048)):a.helix?26:55));
 if(!sensors.length){if(a.seen&&t-a.last>45)a.lost=true;return}
 if(!a.seen||a.lost){alertSpeed();log('RADAR',a.id+' · air contact.',amber)}
 a.seen=true;a.last=t;a.error=.3;a.fix=project(a,random()*360,.3);a.lost=false;
 a.radarTime=stamp();a.radarSource=sensors.map(v=>v.name).join(', ');
 if(a.helix&&a.classified&&a.mode==='Dipping'&&a.lastDip!==a.station){
  a.lastDip=a.station;log('RADAR',a.id+' hovering · possible sonar dip.',amber)
 }
 if(++a.sweeps>=3&&!a.classified){
  a.classified=a.known=true;log('MATCH',a.id+' · probable '+book[a.id][0]+' · exercise hostile.',red)
 }
}
function airFile(v){
 if(hunt)return huntAirFile(v);
 $('fileTag').textContent=v.ref?'Recognition guide':'Air contact';
 $('fileName').textContent=v.ref?v.name:v.id+' · '+classText(v);
 $('subtitle').textContent=v.ref||v.classified?'Soviet Naval Aviation · Maritime reconnaissance':'Aircraft · type unresolved';
 $('sheet').innerHTML=(v.ref?'':trackData(v)+evidenceRow('Air search',v.radarSource+' · '+v.radarTime+' UTC'))+
 (v.ref||v.classified?evidenceRow('Recognition','Swept wings, four turboprop engines and a large ventral radar fairing. '+archiveLink('Tu-95RTs history',bearSource))+evidenceRow('October 1986','Fictional reconnaissance flight. No tail number or individual deployment confirmed.'):'');
 $('use').hidden=v.ref||v.departed||!v.alive||finished;$('use').textContent='Select track';
 $('use').onclick=()=>{track(v);$('file').close()}
}
function availableAttackers(a){
 if(!a.alive||a.lost||t-a.last>720||finished||a.departed)return [];
 return [...escorts(),...assets].flatMap(s=>{
  if(!commandable(s)||s.target||['Returning','Diverted'].includes(s.mode)||a.orders.has(s)||inFlight(s,a))return [];
  const distance=dist(s,a.fix),reserve=s.mode==='Ready';
  const opts=mounts(s).map((m,i)=>({...m,i})).filter(m=>compatible(s,a,m.i)&&stock(s,m.i)>0&&canReachTrack(s,a,m.i)&&(!lockedFlight(s)||m.i===s.mount)).sort((x,y)=>y.radius-x.radius);
  const m=opts[0];if(!m||s.kind&&distance>m.radius&&!s.cruise||s.kind==='sub'&&!clearPath(s,a.fix,s.depth))return [];
  return [{s,m,distance,reserve}]
 }).sort((l,r)=>l.distance-r.distance)
}
function visualReport(a){
 if(a.air||a.submerged||a.visual)return;
 const scout=[...escorts(),...assets.slice(1)].find(s=>deployed(s)&&operational(s)&&dist(s,a)<Math.min(3,weatherAt(s).vis)&&clearPath(s,a));
 if(!scout)return;
 a.visual=scout.name+' · '+stamp()+' UTC';a.classified=a.known=a.seen=true;
 a.lost=false;a.last=t;a.error=.12;a.fix=project(a,random()*360,.08);
 log('VISUAL',scout.name+' identifies '+a.id+' · '+hulls[a.id][1]+'.',mint)
}
function inspect(v){
 showRecord(v);
 const sheet=$('sheet');
 sheet.insertAdjacentHTML('beforeend',magazineRecord(v));
 if(!targets.includes(v)){sheet.insertAdjacentHTML('beforeend',defenceInfo(v.id));if(v.magazine){
  sheet.insertAdjacentHTML('afterbegin','<div id="recordDeck"></div>');
  renderDeck($('recordDeck'),v,true)
 }return}
 if(v.visual){
  $('fileName').textContent=v.id+' · '+hulls[v.id][1];
  $('subtitle').textContent=book[v.id][0]+' class · Visual identification';
  sheet.insertAdjacentHTML('afterbegin',evidenceRow('Identified by',v.visual))
 }
 const candidates=availableAttackers(v),panel=document.createElement('div');
 panel.className='intercept';
 const state=v.lost||t-v.last>720?'Waiting for a fresh fix':'No available unit with a compatible weapon';
 panel.innerHTML=candidates.length?'<small>Responding unit · nearest first</small><select id="responders" aria-label="Responding unit">'+candidates.map(({s,m,distance,reserve},i)=>'<option value="'+i+'">'+s.name+' · '+distance.toFixed(1)+' NM · '+m.name+(reserve?' · On standby':'')+'</option>').join('')+'</select><div class=row><button id=takeUnit>Select unit</button><button id=engage class=primary></button></div><div id=responseNote></div>':state;
 if(v.orders.size||v.inbound){
  const actions=document.createElement('div');actions.className='committed';
  actions.innerHTML='<small>Engaged · '+v.id+'</small>';
  for(const [s,m] of v.orders){
   const line=document.createElement('div');line.className='row';
   line.textContent=s.name+' · '+loadout(s,m).name+' queued';
   const stop=document.createElement('button');stop.textContent='Cancel '+s.name;
   stop.onclick=()=>{releaseOrder(v,s);log('ORDERS',s.name+' cancelled on '+v.id);ui();inspect(v)};
   line.append(stop);actions.append(line)
  }
  for(const r of rounds.filter(r=>r.ours&&!r.outcome&&r.to===v)){
   const line=document.createElement('div');line.textContent=r.from.name+' · '+r.weapon.name+' in flight';actions.append(line)
  }
  panel.prepend(actions)
 }
 sheet.prepend(panel);
 if(!candidates.length)return;
 const primary=$('responders');
 const second=primary.cloneNode(true);
 second.id='secondUnit';second.setAttribute('aria-label','Second responding unit');
 second.prepend(new Option('Add a second unit (optional)','',true,true));
 second.value='';second.hidden=candidates.length<2;primary.after(second);
 const group=()=>[candidates[+primary.value],...(second.value?[candidates[+second.value]]:[])];
 function update(){
  if(second.value===primary.value)second.value='';
  for(const opt of second.options)opt.disabled=opt.value===primary.value;
  const responders=group(),launching=responders.some(v=>v.reserve);
  $('engage').textContent=responders.length>1?(launching?'Launch & attack with both':'Assign both'):launching?'Launch & attack':v.known&&responders[0].distance<=responders[0].m.radius?'Attack':'Queue attack';
  $('takeUnit').textContent=responders.length>1?'Select first unit':'Select unit';
  $('responseNote').textContent=(!v.known?'Waiting for identification. ':'')+responders.map(({s,m,distance})=>s.name+' · '+m.name+' · '+m.radius+' NM · '+(waitForMount(s,m)?mountState(s,m):distance<=m.radius?'In range':s.kind?'Closes on the fix':'Set course to close or wait')).join(' / ')
 }
 primary.onchange=second.onchange=update;update();
 function select(attack){
  const chosen=group();
  const launching=chosen.filter(v=>v.reserve&&airUnit(v.s)).map(v=>v.s);
  $('file').close();focus=v;
  for(const {s,m} of (attack?chosen.slice().reverse():chosen.slice(0,1))){
   choose(s);s.mount=m.i;ui();
   if(attack)$('fire').click()
  }
  if(attack&&launching.length===2&&launching.every(s=>deployed(s)&&s.base===launching[0].base)){
   const host=launching[0].base;
   const name='Strike flight '+(host.sortieNo=(host.sortieNo||0)+1);
   for(const s of launching)s.sortie=name;
   ui()
  }
 }
 $('takeUnit').onclick=()=>select(false);$('engage').onclick=()=>select(true)
}
