// Original Soviet-command exercises. Routes, stores and engagement rules are game assumptions.
const huntOrders=largeHunt?fleetOrders:breakout?'Sink Nimitz, then bring one operational destroyer into the western recovery box by 15:00.':'Find and sink USS Nimitz before she crosses the western escape line or the clock reaches 15:00.';
const huntBrief='<p>14 October 1986 · Soviet Northern Fleet · Fictional exercise</p><p><b>'+huntOrders+'</b></p>'+
 '<p>The US group is heading west through the shaded search sector. Its route and track numbers change each game. Your destroyers steam east in formation. Use Set course and Speed to manoeuvre independently.</p>'+
 '<p>Launch a Ka-27PL from a destroyer and plot a search point. Raise altitude for a broader radar horizon. The helicopter carries no attack weapons in this exercise. Recall it before the deck is lost. K-481 listens underwater and can attack surface ships with torpedoes.</p>'+
 '<p>Look for T tracks. Sustained radar or combined radar and sonar identify the carrier. Click a track to choose a responder or assign two units. Select Moskit for ships and Uragan for aircraft. A queued ship order does not change course.</p>'+
 '<p>American escorts can intercept missiles and attack with Harpoons. Intruders represent the carrier air wing. Guard and manual air defence share ammunition. Higher levels strengthen the screen and bring strikes forward.</p>'+
 (breakout?'<p>After the carrier sinks, click Set course on a destroyer and plot inside the green box. Surviving escorts keep fighting.</p>':'');
const huntZone={west:222,home:272,top:410,bottom:514};
let quarry,searchBand;
if(hunt){
 navies.dd.guard='Uragan';
 navies['CVN-68'].air='CVW-8 · A-6E strike sorties represented in this exercise';
 navies.us.air='Flight deck · embarked helicopters outside this exercise';
 book['CVN-68'][6]='US carrier group flagship.';
 book['CVN-68'][7]='Heavy machinery · multiple shafts';
 for(const id of ['C-01','C-02','C-04']){
  weaponSystems[id]=[['3M80 Moskit',8,38,'missile'],['AK-130 salvo',6,10,'gun'],['Uragan',6,16,'sam']];
  defences[id]=defences.dd
 }
 weaponSystems.sub=[['53-65K',4,6,'torpedo']];
 weaponSystems.helo=[['Search only',0,0,'support']];
 flightFits.helo=[{name:'Radar search',ammo:0,aswAmmo:0,buoys:0}];
 const boat=boats['S-01'];
 patrolBook.sub=['K-481','Soviet Navy · Project 671 · Victor I',boat.record,'Boat history',boat.history];
 patrolFit.sub=[boat.fit,'Surface search when surfaced','Passive sonar','Class reference',boat.source];
 october.sub=['Exercise assignment',boat.record,'Boat history',boat.history];
 patrolBook.helo=['Kamov Ka-27PL','Soviet Naval Aviation · Helix-A','Scout the assigned sector and maintain radar contact for the surface group.','Helix family',helixRef];
 patrolFit.helo=['Unarmed exercise patrol','Surface search radar','Dipping sonar outside this surface exercise','Helix family',helixRef];
 october.helo=['Exercise assignment','One scout assigned per destroyer. Individual airframes unverified.','Helix family',helixRef];
 for(const [key,path,url] of [
  ['sub','M32 80L79 76L63 45H83L104 73L157 64H251L257 38H306L321 64H439Q532 67 530 88Q528 108 442 111H204L105 94L81 119H67L77 91Z M270 38V21H274V38Z',boat.source],
  ['helo','M62 91L50 51H68L86 76L200 75L233 48H357L417 70L447 102L412 116H223L195 92Z M287 49V12H294V49Z M70 13H509V16H70Z M70 30H509V33H70Z M237 116H251V129H237Z M392 116H406V129H392Z',helixRef]
 ]){
  aswSources[key]=['Type reference',url];
  credits[key]=[patrolBook[key][0]+' · schematic profile','Type reference',url];
  photos[key]=profilePlate(path,patrolBook[key][0])
 }
 delete patrolBook.plane;delete patrolBook.seahawk;
}
function startHunt(){
 basePlot=null;buoys=[];focus=null;
 const rank=['low','medium','high'].indexOf(difficulty);
 const ids=largeHunt?['C-01','C-05','C-02','C-04']:['C-01','C-02','C-04'].slice(0,breakout?3:2);
 ships=ids.map((id,i)=>{
  const dy=(i-(ids.length-1)/2)*28;
  return {...unit(hulls[id][1],260,462+dy,90,15),id,dx:0,dy,escort:true,type:book[id][1],
   radar:true,sonar:true,guard:true,requested:15,manual:false,magazine:{ammo:0,aswAmmo:0,buoys:0}}
 });
 const sub={...unit('K-481',300,462,90,16),kind:'sub',cruise:16,base:{x:300,y:462},mode:'Formation',
  goal:{x:300,y:462},depth:90,radar:false,sonar:true};
 assets=[sub,...ships.map((host,i)=>({...unit('Helix 0'+(i+1),host.x,host.y,90,0),kind:'helo',
  base:host,mode:'Ready',cruise:115,endurance:3,goal:{x:host.x,y:host.y},depth:0,radar:true,sonar:false,buoys:0,aswAmmo:0}))];
 if(largeHunt){
  const cruiser=ships.find(s=>s.id==='C-05');
  const scout=assets.find(s=>s.base===cruiser);
  for(const n of [5,6])assets.push({...scout,name:'Helix 0'+n,goal:{...scout.goal}});
  assets.push({...sub,name:'Victor I · 02',y:437,screenY:-25,goal:{x:300,y:437}})
 }
 for(const s of [...ships,...assets]){
  s.mount=0;s.reserve=0;
  for(const m of mounts(s))s[m.store]=m.max;
  if(s.kind){s.level=defaultLevel(s);s.altitude=0;s.normal=s.cruise}
 }
 const offset=largeHunt?34:breakout?32:21;
 const lane=462+(Math.random()<.5?-offset:offset);
 const y=lane+Math.random()*16-8;
 searchBand={x:breakout?348:334,y:rank===0?lane:462,half:rank===0?19:offset+15};
 const start=largeHunt?405:breakout?414:392;
 const order=['CVN-68','FFG-36','FFG-40','FFG-39'].slice(0,ids.length+1);
 for(let i=order.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]
 }
 let escortIndex=0;
 targets=order.map((model,i)=>{
  const id='T-0'+(i+1),cv=model==='CVN-68';
  const [dx,dy]=cv?[0,0]:[[-16,-14],[-19,14],[8,22]][escortIndex++];
  hulls[id]=hulls[model];book[id]=book[model];
  if(cv){photos[id]=photos[model];credits[id]=credits[model]}
  else{delete photos[id];delete credits[id]}
  const a={...unit(id,start+dx,y+dy,270,18),id,model,dx,dy,start:0,sweeps:0,listen:0,last:-9999,
   orders:new Map(),known:false,intercepts:cv?1:rank+1,ammo:cv?0:1+rank,reload:0,asw:1,
   sorties:cv?rank+(breakout?2:1):0,nextRaid:[2700,1500,720][rank],pace:15+rank*2+(breakout?2:0)};
  Object.defineProperty(a,'inbound',{get:()=>rounds.some(r=>r.ours&&r.to===a&&!r.outcome)});
  if(cv)quarry=a;
  return a
 });
 if(largeHunt)addSecondGroup(rank,y);
 $('reports').innerHTML='';
 log('ORDERS',huntOrders,mint);
 log('SEARCH','Westbound carrier group · launch a Helix or advance into the amber search sector.',amber);
 setSpeed(180);choose(largeHunt?ships[1]:ships[0]);home()
}
function recoveredDestroyer(s){
 return operational(s)&&s.x<=huntZone.home&&s.x>=huntZone.west&&s.y>=huntZone.top&&s.y<=huntZone.bottom
}
function huntResult(){
 if(!quarry.alive&&(!breakout||ships.some(recoveredDestroyer)))return breakout?'Strike group recovered':'Carrier sunk';
 if(quarry.alive&&quarry.x<=huntZone.west)return 'Carrier escaped';
 const viable=s=>s.alive&&s.hp>=35;
 if(breakout&&!ships.some(viable))return 'Destroyers lost';
 if(![...ships,assets[0]].some(viable))return 'Strike force lost';
 if(t>=32400)return quarry.alive?'Time expired':'Recovery failed';
 return ''
}
function huntChart(g,line,label){
 const {west,home,top,bottom}=huntZone;
 g.save();g.setLineDash([6,5]);
 if(quarry.alive||largeHunt){
  const {x,y,half}=searchBand;
  if(largeHunt){
   const other=searchBand.other;
   g.fillStyle='#ffc56f0b';g.strokeStyle=amber;
   g.fillRect(X(x),Y(other-half),S*92,S*half*2);g.strokeRect(X(x),Y(other-half),S*92,S*half*2);
   label(X(x)+6,Y(other-half)-7,'LAST REPORT · 06:00',amber)
  }
  g.fillStyle='#ffc56f0b';g.strokeStyle=amber;
  g.fillRect(X(x),Y(y-half),S*92,S*half*2);g.strokeRect(X(x),Y(y-half),S*92,S*half*2);
  label(X(x)+6,Y(y-half)-7,'LAST REPORT · 06:00',amber);
  line(X(west),Y(387),X(west),Y(537),red,[6,5]);label(X(west)+4,Y(390),'US EXIT',red)
 }
 if(breakout){
  g.strokeStyle=mint;g.fillStyle='#6bf3cb12';
  g.fillRect(X(west),Y(top),S*(home-west),S*(bottom-top));g.strokeRect(X(west),Y(top),S*(home-west),S*(bottom-top));
  label(X(west)+4,Y(bottom)+16,'RECOVERY',mint)
 }
 g.restore()
}
function huntStatus(){
 const count=ships.filter(operational).length;
 $('count').textContent=count+'/'+ships.length+(largeHunt?' ships ready':' destroyers ready');
 const located=quarry.classified&&!quarry.lost&&t-quarry.last<120;
 const text=!quarry.alive?breakout?'Carrier sunk · recover a destroyer in the green box':'Carrier sunk':
  located?'Sink '+quarry.id+' · Nimitz class':quarry.classified?'Reacquire carrier contact':'Find the carrier · search east';
 if(!overlay)$('mission').querySelector('p').textContent=largeHunt?fleetProgress()+' · keep Kirov afloat':text+(breakout&&quarry.alive?' · recover 1 destroyer':'')+' · 15:00 UTC';
 if(selected.kind==='helo')$('advice').textContent='Unarmed Ka-27PL · set course over the search sector. Raise altitude for wider radar coverage.';
 if(selected.kind==='sub')$('advice').textContent=selected.name+' · listen submerged. Assign a surface contact for a torpedo attack.';
 if(!selected.kind&&!quarry.alive&&breakout)$('advice').textContent='Set course inside the green recovery box and increase speed.';
}
function huntReport(){
 return '<p>'+(largeHunt?fleetProgress()+' · ':'')+(!quarry.alive?'USS Nimitz sunk':'USS Nimitz survived')+' · '+ships.filter(s=>s.alive).length+'/'+ships.length+' ships afloat · '+stamp()+' UTC</p>'+
  targets.filter(a=>!a.air).map(a=>'<p>'+a.id+' · '+hulls[a.id][1]+' · '+(a.departed?'Escaped':a.alive?Math.ceil(a.hp)+'% hull':'Sunk')+'</p>').join('')
}
function raidFromDeck(cv,fighter=false){
 const id='A-0'+(1+targets.filter(a=>a.air).length);
 const a={...unit(id,cv.x,cv.y,270,350),air:true,id,model:fighter?'tomcat':'intruder',start:t,orders:new Map(),
  ammo:1,last:-9999,sweeps:0,known:false};
 const type=fighter?'F-14A Tomcat':'A-6E Intruder';
 hulls[id]=['air',type];book[id]=[type,fighter?'Fighter':'Carrier strike aircraft'];
 Object.defineProperty(a,'inbound',{get:()=>rounds.some(r=>r.ours&&r.to===a&&!r.outcome)});
 targets.push(a);if(!fighter){cv.sorties--;cv.nextRaid=t+challenge.interval*3}return a
}
function huntOpponent(a,dt){
 if(a.intercept)return fighterPass(a,dt);
 const distance=(l,r)=>dist(l,a)-dist(r,a);
 const victim=ships.filter(s=>s.alive).sort(distance)[0];
 if(a.air){
  if(!victim||!a.ammo){
   if(!quarry.alive||dist(a,quarry)<1){releaseOrder(a);a.departed=true;a.seen=false;return}
   Object.assign(a,project(a,bearing(a,quarry),350*dt/3600));return
  }
  Object.assign(a,project(a,bearing(a,victim),350*dt/3600))
 }else{
  const cv=a===quarry;
  if(a.model==='SL7'||a.model==='BB-61'){
   if(a.model==='BB-61'&&a.hp<35)return;
   advance(a,{x:185,y:a.y},a.pace,dt);
   if(a.x<=huntZone.west){a.departed=true;a.seen=false;releaseOrder(a);log('EXIT',a.id+' crossed the western line.',amber);return}
   if(a.model==='SL7'||!operational(a))return
  }else{
  const lead=a.leader||quarry;
  const goal=cv?{x:190,y:a.y+(breakout?24*Math.sin(t/1800):0)}:lead.alive&&!lead.departed?{x:lead.x+a.dx,y:lead.y+a.dy}:victim;
  if(goal)advance(a,goal,cv?a.pace:Math.min(29,lead.pace+dist(a,goal)),dt);
  if(!operational(a))return;
  if(cv){
   if(largeHunt)fleetCAP(a);
   if(victim&&a.sorties&&t>=a.nextRaid&&dist(victim,a)<95){
    raidFromDeck(a);
    if(largeHunt&&difficulty!=='low'&&a.sorties)raidFromDeck(a)
   }
   return
  }
  }
  const sub=assets.filter(v=>v.kind==='sub'&&v.alive).sort(distance)[0];
  if(a.asw&&sub&&dist(a,sub)<5&&clearPath(a,sub)){
   a.asw--;launchThreat(a,sub,'Mk 46')
  }
 }
 if(!victim||(!a.ammo&&!a.salvos)||t<a.reload||dist(a,victim)>(a.air?20:challenge.engage)||!clearPath(a,victim))return;
 if(a.salvos&&dist(a,victim)<14){
  Object.assign(a,{seen:true,known:true,fired:true,last:t,fix:{x:a.x,y:a.y},error:.6});
  a.salvos--;a.reload=t+challenge.interval;
  rounds.push({x:a.x,y:a.y,from:a,to:victim,age:0,weapon:{name:'16-inch Mk 7 salvo',type:'gun'}});
  log('WARNING','Heavy gunfire against '+victim.name,red);alertSpeed();return
 }
 if(!a.ammo)return;
 a.ammo--;a.reload=t+challenge.interval;
 Object.assign(a,{known:true,seen:true,fired:true,fix:{x:a.x,y:a.y},last:t,error:.6});
 rounds.push({x:a.x,y:a.y,from:a,to:victim,age:0,weapon:{name:a.air?'AGM-84 Harpoon':'RGM-84 Harpoon',type:'missile'}});
 alertSpeed();log('WARNING',a.id+' fired at '+victim.name+'!',red);say('Incoming missile.')
}
function huntGuard(r){
 if(!r.ours||r.checked||r.weapon.type!=='missile'||dist(r,r.to)>7)return false;
 r.checked=true;
 const defender=targets.find(a=>!a.air&&!a.departed&&operational(a)&&a.intercepts&&dist(a,r.to)<18&&t>=(a.guardReady||0));
 if(!defender)return false;
 defender.intercepts--;defender.guardReady=t+60;
 if(random()<(difficulty==='low'?.35:difficulty==='medium'?.6:.8)){
  resolve(r,'Intercepted');return true
 }
 return false
}
function huntAirFile(v){
 $('fileTag').textContent='Air contact';$('fileName').textContent=v.id+' · '+classText(v);
 $('subtitle').textContent=v.classified?'US Navy · '+book[v.id][1]:'Aircraft · type unresolved';
 $('sheet').innerHTML=trackData(v)+(v.classified?evidenceRow('Recognition',v.intercept?'F-14A Tomcat · fighter patrol':'A-6E Intruder · AGM-84 Harpoon · simulated CVW-8 strike sortie'):'');
 $('use').hidden=v.departed||!v.alive||finished;$('use').textContent='Select track';
 $('use').onclick=()=>{track(v);$('file').close()}
}
