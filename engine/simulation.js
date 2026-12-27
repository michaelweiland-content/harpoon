// Positions use the inherited chart projection only at the boundary of the geodesic routines.
let pendingEnd=false,carry=0;
let t,ships,targets,rounds,selected,focus,run,finished,started,speed,plot,zoom=1,cx,cy,W,H,S,dpr,assets,wx,seed,nextScan,lastEvent,formation,measuring,overlay=false,assisting;
const rad=Math.PI/180,R=3440.065,lat=p=>66-p.y/94,lon=p=>p.x/44-26;
function dist(a,b){
 const y=(lat(b)-lat(a))*rad,x=(lon(b)-lon(a))*rad;
 return 2*R*Math.asin(Math.sqrt(Math.sin(y/2)**2+Math.cos(lat(a)*rad)*Math.cos(lat(b)*rad)*Math.sin(x/2)**2))
}
function bearing(a,b){
 const y=lat(a)*rad,z=lat(b)*rad,x=(lon(b)-lon(a))*rad;
 return (360+Math.atan2(Math.sin(x)*Math.cos(z),Math.cos(y)*Math.sin(z)-Math.sin(y)*Math.cos(z)*Math.cos(x))/rad)%360
}
function project(p,h,n){
 const y=lat(p)*rad,a=h*rad,d=n/R,z=Math.asin(Math.sin(y)*Math.cos(d)+Math.cos(y)*Math.sin(d)*Math.cos(a));
 return {x:p.x+44*Math.atan2(Math.sin(a)*Math.sin(d)*Math.cos(y),Math.cos(d)-Math.sin(y)*Math.sin(z))/rad,y:(66-z/rad)*94}
}
const course=h=>String(Math.round(h)%360).padStart(3,'0')+'°',coord=p=>lat(p).toFixed(2)+'°N '+Math.abs(lon(p)).toFixed(2)+'°W';
const stamp=(sec=t)=>new Date((21600+sec)*1000).toISOString().slice(11,19);
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const scenario='echo';
// Exercise pacing and enemy decisions. Equipment, shot budgets and objectives stay fixed.
const difficultyProfiles={
 low:{name:'Low',arrival:1.25,decision:180,engage:12,interval:1200,withdraw:65,helo:600,subSpeed:8,subRange:2.5,guardWeight:0},
 medium:{name:'Medium',arrival:1,decision:90,engage:17,interval:720,withdraw:52,helo:150,subSpeed:12,subRange:4,guardWeight:4},
 high:{name:'High',arrival:.65,decision:30,engage:24,interval:360,withdraw:35,helo:60,subSpeed:16,subRange:6,guardWeight:8,intercepts:2,engageScreen:true}
};
const requestedLevel=typeof location==='undefined'?null:new URLSearchParams(location.search).get('difficulty');
let difficulty=Object.hasOwn(difficultyProfiles,requestedLevel)?requestedLevel:'medium';
let challenge=difficultyProfiles[difficulty];
const sealift=scenario==='sealift',duel=scenario==='duel',station=scenario==='station';
const largeHunt=sealift||duel,fleetExercise=largeHunt||station;
const breakout=scenario==='breakout',hunt=largeHunt||breakout||scenario==='hunt';
const carrier=station||scenario==='carrier',battle=scenario==='battle',twin=scenario!=='echo';
const flagshipId=carrier?'CVN-68':battle?'BB-61':null;
const flagship=()=>ships.find(v=>v.id===flagshipId);
const destroyedShips=()=>targets.filter(v=>v.deck&&!v.alive).length;
const capitalObjective=()=>station?'Iowa on station 10 min · Nimitz through centre · 2 per lane':carrier?'Nimitz to centre gate · 2 merchants per lane':battle?'Keep Iowa afloat · 2 kills · 2 per lane':'';

const lanes=twin?[{name:'North',y:434},{name:'South',y:490}]:[{name:'Echo',y:462}];
function laneStatus(){
 return lanes.map((lane,i)=>{
  const live=merchants().filter(v=>v.lane===i);
  return {...lane,alive:live.length,through:live.filter(v=>v.x>=gate.x&&(!twin||Math.abs(v.y-lane.y)<=17)).length}
 })
}
function missionResult(){
 if(largeHunt)return fleetHuntResult();
 if(hunt)return huntResult();
 if(station&&!iowaShip().alive)return 'Iowa lost';
 const groups=laneStatus();
 if(flagshipId&&!flagship().alive)return carrier?'Carrier lost':'Battleship lost';
 const task=carrier?flagship().x>=gate.x&&Math.abs(flagship().y-462)<15:battle?destroyedShips()>=2:true;
 if(task&&(!station||supportSeconds===600)&&groups.every(g=>g.through>=2))return 'Passage secured';
 if(groups.some(g=>g.alive<2))return 'Convoy lost';
 return t>=32400?'Time expired':''
}
const gate={x:418,y:462},escorts=()=>ships.filter(s=>s.escort),merchants=()=>ships.filter(s=>!s.escort&&s.alive),active=()=>targets.filter(a=>a.alive&&!a.departed&&t>=a.start),tracks=()=>active().filter(a=>a.seen&&t-a.last<1200);
function depth(p){
 const x=Math.round((lon(p)+28)*20),y=Math.round((lat(p)-58)*20);
 return x>=0&&y>=0&&x<=520&&y<=180?depths[y*521+x]:0
}
const profilesByCell=new Map();
function column(p){
 const x=Math.floor(lon(p))+.5,y=Math.floor(lat(p))+.5,key=x+' '+y;
 if(!profilesByCell.has(key)){
 let [, ,temp,sal]=profiles.reduce((a,b)=>Math.hypot(a[0]-x,a[1]-y)<Math.hypot(b[0]-x,b[1]-y)?a:b);
 let min=Infinity,axis=0,thermo=0,steep=0,points=[];
 levels.forEach((z,i)=>{
 if(temp[i]==null||sal[i]==null)return;
 let v=temp[i],c=1449.2+4.6*v-.055*v*v+.00029*v*v*v+(1.34-.01*v)*(sal[i]-35)+.016*z;
 if(c<min){min=c;axis=z}
 if(i&&temp[i-1]!=null){const g=(temp[i-1]-v)/(z-levels[i-1]);if(g>steep){thermo=z;steep=g}}
 points.push({z,v,c,s:sal[i]})
 });
 profilesByCell.set(key,{points,thermo,axis,contrast:points[0].c-min})
 }
 return profilesByCell.get(key)
}
function weatherAt(p){
 const front=Math.exp(-Math.pow((p.x-438+t*.009+Math.sin(p.y/33)*14)/42,2));
 return {sea:2+front*3.8,wind:8+front*24,vis:17-front*14,rain:front}
}
// Illustrative acoustic bands, not a prediction of actual equipment performance.
function acoustic(p,h){
 const col=column(p),span=25+Math.min(9,col.contrast*.7),deep=depth(p)>1700&&col.contrast>1;
 let zones=0;
 if(deep)for(let i=1;i<=16;i++){
 if(depth(project(p,h,i*span/8))<1600)break;
 if(i%8===0)zones++
 }
 return {span,zones}
}
function clearPath(a,b,minimum=0){
 const count=Math.ceil(dist(a,b)/.7);
 for(let i=1;i<=count;i++)if(depth({x:a.x+(b.x-a.x)*i/count,y:a.y+(b.y-a.y)*i/count})<=minimum)return false;
 return true
}
const keflavik={name:'Keflavík',x:44*(26-22.60556),y:94*(66-63.985)};
let buoys=[];
function dropBuoy(s){
 if(!buoyCarrier(s)||!deployed(s)||!s.buoys||depth(s)<=0||!s.altitude||s.mode==='Ready'||finished)return;
 s.buoys--;s.buoySerial=(s.buoySerial||0)+1;
 const name=s.name+' · Buoy '+s.buoySerial;
 buoys.push({name,x:s.x,y:s.y,sonar:true,alive:true,kind:'buoy',speed:0,mode:'Patrol',expires:t+3600});
 log('SONAR',name+' deployed · '+coord(s)+' · 60 min simulation life.');ui()
}
const dipping=s=>deployed(s)&&s.altitude>0&&s.altitude<=100&&s.speed<2&&depth(s)>0;
const sonarReach=s=>s.airframe==='seaking'?6:s.kind==='sub'?19:s.kind==='buoy'?6:s.id?.startsWith('FFG-')?16:13;
// Nominal refracted horizon using fictional effective heights, capped by search mode.
function radarReach(s,a){
 const height=s.kind==='sub'?5:s.kind&&s.kind!=='sub'?s.altitude*.3048:s.id==='F88'?26:30;
 const target=a?.id==='C-03'?35:a&&ships.includes(a)&&!a.escort?15:24;
 const horizon=2.23*(Math.sqrt(height)+Math.sqrt(target));
 return Math.min(horizon,s.airframe==='hawkeye'?78:s.kind==='plane'?52:seahawk(s)?32:s.kind==='helo'?(hunt?40:24):27)*(1-.22*weatherAt(s).rain)
}
// Historical weapon families with independent, deliberately abstract mission budgets.
const weaponSystems={
 seahawk:[['Mk 46 · ASW',2,2,'asw']],
 F88:[['MM38 Exocet',4,21,'missile'],['40 mm Bofors',8,4,'gun']],
 'FFG-36':[['RGM-84 Harpoon',4,34,'missile'],['Mk 75 · 76 mm',8,7,'gun']],
 sub:[['Mk 8 Mod 4',3,2.46,'torpedo']],
 helo:[['Sea Skua',4,12,'missile']],
 plane:[['AGM-84 Harpoon',2,30,'missile']]
};
const antiSub={
 F88:['Mk 46 · STWS',4,5,'asw'],
 'FFG-36':['Mk 46 · Mk 32',4,5,'asw'],
 sub:['Mk 24 Tigerfish',3,10,'asw'],
 helo:['Mk 46 · ASW',2,2,'asw'],
 plane:['Mk 46 · ASW',8,2,'asw']
};
for(const key in antiSub)weaponSystems[key].push(antiSub[key]);
weaponSystems.F88.push(['Sea Wolf',2,5,'sam']);
weaponSystems['FFG-36'].push(['SM-1MR',2,24,'sam']);
function mounts(s){
 return weaponSystems[aircraftType(s)||s.id].map(([name,max,radius,type],i)=>{
  const store=type==='sam'&&!airUnit(s)?'def':type==='asw'?'aswAmmo':i?'reserve':'ammo';
  return {name,max:airUnit(s)?flightFit(s)[store]:max,radius,type,store}
 })
}
const loadout=(s,index=s.mount)=>mounts(s)[index];
const weaponName=s=>loadout(s).name;
const reach=s=>loadout(s).radius;
const stock=(s,index=s.mount)=>s[loadout(s,index)?.store]??0;
// Weapon selection belongs to an individual order. Flights live until their own resolution.
const orderSlot=(s,a)=>a?.orders?.get(s)??s.mount;
const inFlight=(s,a)=>rounds.some(r=>r.ours&&r.from===s&&r.to===a&&!r.outcome);
function assignments(a){
 if(!a)return '';
 const queued=[...a.orders].map(([s,m])=>s.name+' · '+loadout(s,m).name+' queued');
 const flying=rounds.filter(r=>r.ours&&r.to===a&&!r.outcome).map(r=>r.from.name+' · '+r.weapon.name+' in flight');
 return [...queued,...flying].join(' / ')
}
const defaultLevel=v=>v.airframe==='seaking'?100:v.airframe==='hawkeye'?20000:v.kind==='sub'?90:v.kind==='helo'?300:2000;
const patrolLimits={seahawk:[0,150,50,6000,50],sub:[0,26,0,400,5],helo:[0,145,50,6000,50],plane:[130,420,200,30000,100]};
const verticalLimit=s=>s.kind==='sub'?Math.max(0,Math.floor(Math.min(400,depth(s)-15)/5)*5):patrolLimits[aircraftType(s)][3];
function changeLevel(s,dt){
 const sub=s.kind==='sub',key=sub?'depth':'altitude',rate=sub?1:s.kind==='helo'?16:38;
 const goal=Math.min(verticalLimit(s),s.level);
 s[key]+=Math.sign(goal-s[key])*Math.min(Math.abs(goal-s[key]),rate*dt)
}
function listen(s,a){
 if(s.airframe==='seaking'&&!dipping(s))return '';
 const d=dist(s,a),col=column(s),w=weatherAt(s);
 let radius=sonarReach(s)*(1-.29*w.rain)*(s.speed>20&& !s.kind? .76:1);
 if(a.submerged){
  if((a.depth>col.thermo)!==((s.depth||0)>col.thermo))radius*=.75;
  if(a.speed>14)radius*=1.2;
 }
 if(s.kind==='sub'&&s.depth>col.thermo)radius*=.78;
 if(d<radius)return 'direct';
 if(s.kind==='buoy'||s.airframe==='seaking')return '';
 const {span,zones}=acoustic(s,bearing(s,a));
 for(let i=1;i<=zones;i++)if(Math.abs(d-span*i)<2.8-i*.4)return 'convergence '+i;
 return ''
}
function reports(a,k){
 if(a.submerged&&k==='radar'&&!a.mast)return [];
 return [...escorts(),...assets,...buoys].filter(s=>deployed(s)&&operational(s)&&!(s.kind==='sub'&&k==='radar'&&s.depth>0)&&s[k]&&(!s.offline||s.offline!==k)&&dist(s,a)<80&&
 (k==='radar'?dist(s,a)<radarReach(s,a):!!listen(s,a))&&clearPath(s,a))
}
function source(a,k){return reports(a,k).map(s=>s.name).join(' + ')}
function observe(a){
 if(hunt&&a.departed)return;
 if(a.air)return airReport(a);
 if(!a.submerged)passiveCue(a);
 visualReport(a);
 if(a.submerged)return underwaterSearch(a);
 const r=reports(a,'radar'),p=reports(a,'sonar'),wasLost=t-a.last>180;
 if(!r.length&&!p.length){if(a.seen&&wasLost&&!a.lost){a.lost=true;log('TRACK',a.id+' fading. Last fix retained.',amber)}return}
 const s=r[0]||p[0],zone=p.length?listen(p[0],a):'';
 const err=r.length?.22:zone==='direct'?1.2:3.4;
 if(!a.seen||a.lost){log('CONTACT',a.id+' · '+(r.length?'surface return':'acoustic contact')+' from '+s.name,amber);if(!focus?.orders.size&&!focus?.inbound)focus=a;alertSpeed();tone(800,.35)}
 a.last=t;a.seen=true;a.lost=false;a.error=err;
 a.fix=project(a,random()*360,err*random());
 if(r.length){
 a.radarTime=stamp();a.radarSource=r.map(v=>v.name).join(', ');a.sweeps++;
 if(!a.known&&a.sweeps>=2){a.known=true;log('RADAR',a.id+' matches hostile exercise track.',red);say('Hostile contact confirmed.')}
 }
 if(p.length){
 a.channel=zone;a.listen++;
 if(a.listen>=2){if(!a.sonarSource)log('SONAR',a.id+' · '+zone+' · '+book[a.id][6],blue);
 a.sonarSource=p.map(v=>v.name).join(', ');a.sonarTime=stamp()}
 }
 if(hunt&&!a.classified&&(a.sweeps>=4||a.listen>=6)){
  a.classified=a.known=true;log('MATCH',a.id+' · '+book[a.id][0]+' class identified.',amber);alertSpeed()
 }
 if(!a.classified&&a.sonarSource&&a.radarSource){a.classified=true;log('MATCH',a.id+' · probable '+book[a.id][0]+' class.',mint)}
}
function alertSpeed(){if(speed>60)setSpeed(60)}
function unit(name,x,y,heading,v){
 return {name,x,y,heading,speed:v,alive:true,autoEvade:true,hp:100,fire:0,water:0,fuel:100,offline:'',repair:'auto',damageTime:0}
}
const parked=s=>['Ready','Servicing','Diverted'].includes(s.mode);
const deployed=s=>s.alive&&!parked(s);
const casualty=s=>!s.alive?'Lost':s.hp<35?'Disabled':s.fire>0||s.water>0?'Damage control':'';
const operational=s=>!casualty(s);
const shipFlights=host=>assets.filter(v=>airUnit(v)&&v.base===host);
const deckOpen=flight=>operational(flight.base);
const commandable=s=>!s.pending&&operational(s)&&!s.service&&s.mode!=='Diverted'&&!(shipBased(s)&&s.mode==='Ready'&&!deckOpen(s));
function replaceSelection(){
 if(selected?.alive)return;
 const roster=[...ships,...assets].filter(deployed);
 const next=roster.find(operational)||roster[0];
 if(next)choose(next)
}
function standDown(s){
 for(const a of targets)releaseOrder(a,s);
 s.speed=s.evading=0;s.towing=false;s.manual=false;
 if(s.kind==='sub'){s.mode='Formation';s.goal={x:s.x,y:s.y}}
 else s.goal=null;
 if(selected===s||assisting===s){assisting=null;plot=false}
 for(const flight of shipFlights(s))if(flight.mode==='Ready'){
  if(assisting===flight)assisting=null;
  if(selected===flight)choose(s)
 }
 log('DAMAGE',s.name+' · '+casualty(s)+' · orders cancelled.',red)
}
function reset(){
 silence();pendingEnd=false;carry=0;t=0;nextScan=10;seed=8624;lastEvent=0;started=run=plot=finished=false;rounds=[];measuring=assisting=null;closeShot(true);
 formation={x:260,y:462};
 if(hunt)return startHunt();
 const screen=twin?[
  ['HMS Broadsword','F88',18,-40],['USS Underwood','FFG-36',3,-15],
  ['USS Halyburton','FFG-40',18,16],['USS Doyle','FFG-39',3,41]
 ]:[['HMS Broadsword','F88',14,-9],['USS Underwood','FFG-36',9,11]];
 if(station){supportSeconds=0;screen.push(['USS Iowa','BB-61',17,20])}
 if(flagshipId)screen.push([carrier?'USS Nimitz':'USS Iowa',flagshipId,carrier?-6:22,0]);
 const convoy=lanes.flatMap((lane,j)=>[[0,0],[-9,-7],[-9,7]].map(([dx,dy],k)=>{
  const id='0'+(1+j*3+k);
  return ['MV '+book[id][0],id,twin?dx:k?-8:0,lane.y-462+(twin?dy:Math.sign(dy)*6),j]
 }));
 ships=[...screen,...convoy].map(([name,id,dx,dy,lane],i)=>{
  const escort=i<screen.length;
  return {...unit(name,260+dx,462+dy,90,15),id,dx,dy,lane,escort,type:book[id][1],capital:id===flagshipId||id==='BB-61',radar:i===0||twin&&i===2||id===flagshipId,sonar:escort&&id!==flagshipId,guard:escort,ammo:4,def:2,requested:15,manual:false}
 });
 // C-03 (Slava) was in the Mediterranean. Keep the archive ID reserved.
 buoys=[];
 targets=(carrier?[[0,313,456,0,0],[4100,377,411,1,1],[9600,409,533,2,3]]:battle?[[0,315,469,0,0],[850,349,430,1,1],[7500,378,516,2,3]]:twin?[[0,313,421,0,0],[1800,331,522,1,1],[13300,416,458,2,3]]:[[0,309,442,0,0],[4700,348,505,2,1],[10900,388,415,1,3]]).map(([start,x,y,index,i])=>({...unit('C-0'+(i+1),x,y,270,17),id:'C-0'+(i+1),start,index,sweeps:0,listen:0,last:-9999,known:false,nextDecision:0,ammo:twin?4:2,reload:0}));
 if(station)targets.push({...unit('C-05',410,464,270,17),id:'C-05',start:6800,index:3,sweeps:0,listen:0,last:-9999,known:false,nextDecision:0,ammo:20,reload:0});
 for(const host of targets){host.intercepts=challenge.intercepts||0;host.start=Math.round(host.start*challenge.arrival);initHelix(host)}
 seedBoats();
 targets.push({...unit('A-01',310,388,180,305),id:'A-01',air:true,start:1900,last:-9999,sweeps:0,known:false});
 if(twin)targets.push({...unit('A-02',384,377,180,305),id:'A-02',air:true,start:14600,last:-9999,sweeps:0,known:false});
 for(const a of targets){
  a.orders=new Map();
  Object.defineProperty(a,'inbound',{get:()=>rounds.some(r=>r.ours&&r.to===a&&!r.outcome)})
 }
 basePlot=null;
 const embarked=[['F88','Lynx HAS.2']].map(([id,name])=>{
  const host=ships.find(v=>v.id===id);
  return ['helo',name,host.x,host.y,115,2,host]
 });
 assets=[['sub','HMS Conqueror',293,476,16,24],...embarked,...(twin?['01','02','03','04']:['01','02']).map(n=>['plane','Orion '+n,keflavik.x,keflavik.y,275,7])].map(([kind,name,x,y,cruise,endurance,host],i)=>({...unit(name,x,y,90,0),kind,cruise,endurance,base:host||{x,y},mode:i?'Ready':'Patrol',goal:{x,y},depth:i?0:90,radar:!!i,sonar:i===0}));
 // One independent LAMPS III detachment per US frigate in this exercise.
 for(const host of escorts().filter(v=>v.id.startsWith('FFG-'))){
  const {x,y,heading}=host;
  assets.push({...unit('Seahawk '+host.id.slice(4),x,y,heading,0),kind:'helo',airframe:'seahawk',base:host,mode:'Ready',goal:{x,y},cruise:125,endurance:3,depth:0,radar:true,sonar:false,ammo:0,esm:true,mad:true})
 }
 if(carrier)embarkWing(flagship());
 for(const v of [...escorts(),...assets]){v.mount=0;const systems=mounts(v);v.reserve=0;for(const m of systems)v[m.store]=m.max}
 for(const v of assets.filter(buoyCarrier)){v.buoys=flightFit(v).buoys;if(aircraftType(v)==='plane')v.base=keflavik}
 if(station)iowaShip().def=6;
 if(battle)flagship().def=6;
 resetStores();assets[0].mode='Formation';
 assets.forEach((v,i)=>{v.level=defaultLevel(v);v.altitude=0;v.normal=v.cruise});
 focus=targets[0];Object.assign(focus,{seen:true,last:0,fix:{x:focus.x-1,y:focus.y+2},error:4});
 $('reports').innerHTML='';log('ORDERS',flagshipId?capitalObjective()+' by 15:00 UTC.':twin?'Twin Passage · Escort two merchants through EACH gate by 15:00 UTC. Four Orions ready at Keflavík.':'Keep two merchants afloat to Gate Echo. Patrols and sensors share tracks.',mint);log('CONTACT','Convoy watch reports C-01. Position uncertain.',amber);log('COMMAND',carrier?'CVW-8 · 86 aircraft. Choose a squadron and aircraft on the flight deck.':'Queue Attack C-01, then Start. Watch Track for S contacts.',mint);
 setSpeed(180);choose(flagship()||ships[0]);home()
}
function advance(s,p,v,dt){
 const d=dist(s,p),rate=s.kind==='plane'?3:s.kind==='helo'?5:.35;
 const change=((bearing(s,p)-s.heading+540)%360)-180;
 s.heading=(s.heading+Math.sign(change)*Math.min(Math.abs(change),rate*dt)+360)%360;
 if(d<.25)v=0;
 if(!s.kind)v*=1-.06*weatherAt(s).rain;
 if(s.fuel<=0)v=0;
 if(s.hp<65)v*=.76;
 const accel=s.kind&&s.kind!=='sub'?3:.06;
 s.speed+=Math.sign(v-s.speed)*Math.min(Math.abs(v-s.speed),accel*dt);
 const q=project(s,s.heading,Math.min(d,s.speed*dt/3600));
 if(s.kind==='plane'||s.kind==='helo'||depth(q)>Math.max(10,s.kind==='sub'?s.depth+14:0)){Object.assign(s,q)}
 else{s.speed=0;if(!s.grounded)log('HELM',s.name+' holding at shallow water.',amber);s.grounded=true;return}
 s.grounded=false;
 if(!s.kind)s.fuel=Math.max(0,s.fuel-dt/3600*(.16+.9*(s.speed/20)**2))
}
function releaseOrder(a,s,launched=false){
 if(!a?.orders)return;
 if(!s){for(const unit of a.orders.keys())releaseOrder(a,unit);return}
 if(!a.orders.delete(s))return;
 if(s.kind){
  s.target=null;
  const atBase=s.prior==='Ready'&&!s.altitude&&dist(s,s.station)<.25;
  const wait=airUnit(s)&&!atBase&&(launched||s.prior==='Ready'||s.prior==='Loiter');
  if(wait)onStation(s);
  else s.mode=atBase?'Ready':s.prior==='Steering'?'Steering':s.prior==='Formation'?'Formation':s.prior==='Patrol'&&dist(s,s.station)<1.3?'Patrol':'Transit';
  s.prior=null;
  if(!wait)s.goal=s.station||{x:s.x,y:s.y};
  s.station=null;
 }
}
function patrolAttack(s,a){
 if(!commandable(s)||!compatible(s,a)||!stock(s)||s.target||!a?.alive||!canReachTrack(s,a)||a.lost||a.departed||inFlight(s,a)||a.orders.has(s)||finished||['Returning','Diverted'].includes(s.mode)||t-a.last>720)return;
 s.prior=s.mode;if(s.kind==='plane')s.plan=s.draft=null;
 s.station=s.mode==='Ready'?{x:s.x,y:s.y}:s.goal;
 s.target=a;a.orders.set(s,s.mount);s.goal={...a.fix};s.mode='Attack';focus=a;
 log('ORDERS',s.name+' assigned to '+a.id+' · '+weaponName(s)+'.',amber);
}
function patrol(s,dt){
 if(!s.alive||s.mode==='Diverted')return;
 if(parked(s)){
  if(shipBased(s))Object.assign(s,{x:s.base.x,y:s.base.y,heading:s.base.heading});
  if(s.service)serviceStep(s,dt);
  return
 }
 if(airUnit(s)&&!useFlightFuel(s,dt))return;
 if(s.kind==='sub'){
  damage(s,dt);if(!operational(s)||evasiveMove(s,dt))return;
  if(s.mode==='Formation'){
   changeLevel(s,dt);if(s.depth>0)s.radar=false;
   s.goal={x:formation.x+33,y:formation.y+(s.screenY??14)};advance(s,s.goal,s.cruise,dt);return
  }
 }
 changeLevel(s,dt);
 if(s.kind==='sub'&&s.depth>0)s.radar=false;
 const home=airUnit(s)?recoverySite(s):s.base;
 const travel=s.mode==='Returning'?landingSpeed(s):s.cruise;
 if(s.target){
  const a=s.target;
  if(!a.alive||!a.orders.has(s)||t-a.last>720){
   releaseOrder(a,s);log('PATROL',s.name+' breaking off · contact lost.',amber)
  }else{
   s.goal={...a.fix};
   if(s.kind==='sub'&&!clearPath(s,s.goal,s.depth)){
    releaseOrder(a,s);log('PATROL',s.name+' breaking off · shallow water.',amber);return
   }
   advance(s,s.goal,s.cruise,dt);return
  }
 }
 if(s.airframe==='tomcat'&&s.cap&&!s.bingo&&s.mode!=='Returning'&&stock(s)){
  const hostile=tracks().find(a=>a.air&&a.known&&!a.lost&&!a.inbound&&!a.orders.size&&dist(s,a.fix)<loadout(s).radius&&t-a.last<60);
  if(hostile)patrolAttack(s,hostile)
 }
 if(s.mode==='Steering'){
  s.goal=project(s,s.steer,5);advance(s,s.goal,s.cruise,dt);return
 }
 const g=s.mode==='Returning'?home:s.goal;
 if(dist(s,g)<1.3){
 if(s.mode==='Returning'){recover(s,home);return}
 if(s.mode==='Transit'&&s.buoyStation===g){s.buoyStation=null;dropBuoy(s)}
 if(s.mode!=='Loiter') s.mode='Patrol'
 }
 const orbit=(s.mode==='Patrol'||s.mode==='Loiter')&&(s.kind==='plane'||s.loiter&&s.cruise>0);
 if(orbit)s.orbitAngle=((s.orbitAngle||0)+s.cruise*dt/3600/(s.kind==='plane'?5:2)/rad)%360;
 advance(s,orbit?project(g,s.orbitAngle,s.kind==='plane'?5:2):g,s.mode==='Patrol'&&!orbit?0:travel,dt);
 if(s.kind==='sub')s.depth=Math.min(s.depth,Math.max(10,depth(s)-15))
}
function damage(s,dt){
 if(!s.alive||s.hp===100)return;
 s.damageTime+=dt;
 const previous=casualty(s),f=s.fire,w=s.water;
 s.fire=Math.max(0,f-dt*(s.repair==='fire'?.15:s.repair==='water'?.018:.055));
 s.water=Math.max(0,w-dt*(s.repair==='water'?.14:s.repair==='fire'?.018:.05));
 s.hp=Math.max(0,s.hp-dt*(f+w)/3200);
 if(s.damageTime>720&&s.offline&&s.hp>=35){s.offline='';log('REPAIR',s.name+' sensors restored.',mint)}
 if(s.hp<=0)sink(s);
 else if(previous!==casualty(s)&&!targets.includes(s))log('DAMAGE',s.name+(operational(s)?' stabilised · orders available.':' disabled for the rest of the exercise.'),operational(s)?mint:red)
}
function sink(s){
 if(s.helix){s.host.deck.remaining=0;s.host.deck.flight=null}
 releaseOrder(s);for(const a of targets)releaseOrder(a,s);s.alive=false;s.hp=0;log(s.air?'DOWN':'SUNK',s.name+' lost.',red);
 for(const flight of shipFlights(s))if(flight.alive&&['Ready','Servicing'].includes(flight.mode)){
  flight.alive=false;flight.mode='Lost';flight.service=null;
  log('LOSS',flight.name+' lost aboard '+s.name+'.',red)
 }
 if(hunt&&s===quarry&&breakout){log('ORDERS','Carrier sunk. Plot a destroyer into the green recovery box.',mint);alertSpeed()}
 if(ships.includes(s)&&!s.escort)say('Merchant vessel lost.');
 if(assisting&&!assisting.alive)assisting=null;
 replaceSelection()
}
const ready=(s,a)=>(s?.escort||s?.kind&&s.target===a&&(s.kind==='sub'||s.altitude>0))&&commandable(s)&&compatible(s,a,orderSlot(s,a))&&!a.lost&&stock(s,orderSlot(s,a))>0&&a?.known&&a.alive&&!inFlight(s,a)&&t-a.last<120&&dist(s,a.fix)<=loadout(s,orderSlot(s,a)).radius;
const canFire=()=>ready(selected,focus);
function launch(s,a){
 if(!ready(s,a))return;
 const weapon=loadout(s,orderSlot(s,a));s[weapon.store]--;releaseOrder(a,s,true);alertSpeed();
 const r={x:s.x,y:s.y,from:s,to:a,ours:true,age:0};
 r.weapon=weapon;r.torpedo=['torpedo','asw'].includes(weapon.type);
 if(weapon.type==='bomb'){
  r.course=bearing(s,a.fix);r.duration=Math.max(3,Math.sqrt(s.altitude/16));r.rate=dist(s,a.fix)/r.duration
 }
 if(weapon.type==='torpedo'){
  // Freeze the game track at launch. Later observations cannot steer a Mk 8.
  const aim=project(a.fix,a.heading,dist(s,a.fix)*a.speed/45.5);
  r.course=bearing(s,aim);r.end=project(s,r.course,weapon.radius)
 }
 rounds.push(r);log('LAUNCH',s.name+' · '+weapon.name+' fired at '+a.id,mint);
 if(['missile','sam'].includes(weapon.type))say('Missile away.');else if(r.torpedo)tone(330,.7,0,90);else rumble(850,.7,.35);
 film(r)
}
function opponent(a,dt){
 if(hunt)return huntOpponent(a,dt);
 if(a.helix)return helixPatrol(a,dt);
 if(a.air)return airPass(a,dt);
 if(a.submerged)return boatPatrol(a,dt);
 const m=merchants();if(flagshipId&&flagship().alive)m.push(flagship());if(station&&iowaShip().alive)m.push(iowaShip());if(!m.length)return;
 if(t>=a.nextDecision||!a.prey?.alive){
 a.nextDecision=t+challenge.decision;
 const score=v=>dist(a,v)+escorts().filter(s=>operational(s)&&s.guard&&s.def&&dist(s,v)<10).length*challenge.guardWeight+v.hp*.06-(v.capital?9:0);
 a.prey=m.sort((x,y)=>score(x)-score(y))[0];
 const threat=escorts().some(s=>dist(a,s)<15);
 a.mode=a.hp<challenge.withdraw||!a.ammo?'Withdraw':a.inbound?'Evade':threat&&dist(a,a.prey)>18?'Flank':'Approach'
 }
 deckCycle(a);
 const prey=a.prey,side=a.index%2?-1:1;
 const goal=a.mode==='Withdraw'?project(a,bearing(prey,a),8):a.mode==='Evade'?project(a,bearing(a,prey)+90*side,4):a.mode==='Flank'?project(prey,side*110,10):prey;
 advance(a,goal,a.mode==='Approach'?18:25,dt);
 if(!a.ammo||a.hp<challenge.withdraw||t<a.reload)return;
 const canEngage=v=>dist(a,v)<Math.min(challenge.engage,radarReach(a,v))&&clearPath(a,v);
 const v=canEngage(prey)?prey:challenge.engageScreen&&escorts().filter(operational).sort((l,r)=>dist(a,l)-dist(a,r)).find(canEngage);
 if(v){
 a.known=a.fired=true;a.ammo--;a.reload=t+challenge.interval;a.nextDecision=t;
 Object.assign(a,{seen:true,fix:{x:a.x,y:a.y},last:t,error:.5});
 rounds.push({x:a.x,y:a.y,to:v,from:a,age:0,weapon:{name:fit(a.id).attack,type:'missile'}});alertSpeed();
 log('WARNING',a.id+' fired '+(a.classified?fit(a.id).attack:'a missile')+' at '+v.name+'!',red);say('Incoming missile.');tone(520,.4,0,940)
 }
}
function resolve(r,result){
 r.outcome=result;
 if(result==='Hit'){
 const s=r.to,loss=({gun:19,asw:90}[r.weapon?.type]??(r.ours?54:48))+random()*24;
 s.hp=Math.max(0,s.hp-loss*(s.id==='BB-61'||s.model==='BB-61'?.42:s.id==='C-05'?.55:s.model==='CVN-68'?.45:s.id==='CVN-68'?.6:r.from?.id==='BB-61'&&r.weapon.type==='gun'?2:1));s.fire=s.submerged||s.kind==='sub'&&s.depth>0?0:14+random()*22;s.water=18+random()*20;s.damageTime=0;s.offline=s.escort?'radar':'';s.nextDecision=t;
 if(!s.hp||s.air){sink(s);r.outcome=s.air?'Destroyed':'Sunk';if(r.ours)say('Target destroyed.')}
 else{if(!r.ours)standDown(s);log('DAMAGE',s.name+(s.submerged||s.kind==='sub'&&s.depth>0?' hit · underwater damage.':' hit · fire and flooding reported.'),amber);if(!r.ours)alertSpeed()}
 }else log('COMBAT',r.to.name+' · '+result,blue);
 if(r.detached)film({...r,terminal:true});
 if(!r.ours){film({...r,incoming:true});rumble(900,1,.28)}
}
function tick(dt){
 t+=dt;
 buoys=buoys.filter(b=>b.expires>t);
 const scan=t>=nextScan;if(scan)nextScan=t+10;
 formation.x+=15*dt/3600/(60*Math.cos(lat(formation)*rad))*44;
 for(const s of ships)if(s.alive){
 damage(s,dt);if(!operational(s)||evasiveMove(s,dt))continue;
 const g=s.goal||{x:s.manual?gate.x+42+s.dx:formation.x+s.dx+2.7,y:formation.y+s.dy};
 if(!s.goal&&!s.manual&&s.x>g.x){s.speed=Math.max(0,s.speed-.06*dt);Object.assign(s,project(s,s.heading,s.speed*dt/3600));continue}
 advance(s,g,s.goal||s.manual?s.requested:Math.min(book[s.id][4],15+Math.max(0,dist(s,g)-1.8)*1.5),dt);
 }
 if(station)supportTick(dt);
 for(const s of assets)if(s.alive)patrol(s,dt);
 for(const host of ships)if(host.launchQueue?.length)deckQueue(host);
 for(const a of active()){
 damage(a,dt);if(!a.alive)continue;
 opponent(a,dt);if(scan)observe(a);
 if(a.departed)continue;
 for(const [s,m] of a.orders){
  if(!stock(s,m)||!commandable(s)||t-a.last>720){
   releaseOrder(a,s);log('ORDERS',s.name+' cancelled on '+a.id,amber)
  }else if(ready(s,a))launch(s,a)
 }
 }
 for(const r of rounds){
 r.age+=dt;
 if(!r.to.alive||r.to.departed){resolve(r,'Miss');continue}
 if((r.torpedo||r.weapon.type==='subAttack')&&torpedoDefence(r))continue;
 if(['asw','subAttack'].includes(r.weapon.type)){
  // Abstract underwater combat. Shipboard missile guards cannot stop a torpedo.
  const step=dt*40/3600;
  if(r.age>1200)resolve(r,'Miss');
  else if(dist(r,r.to)<=step)resolve(r,random()<(r.ours?(r.to.inbound ? .26 : .17):(r.evaded ? .65 : .38))?'Miss':'Hit');
  else Object.assign(r,project(r,bearing(r,r.to),step));
  continue
 }
 if(r.weapon.type==='bomb'){
  Object.assign(r,project(r,r.course,r.rate*Math.min(dt,r.duration+dt-r.age)));
  if(r.age>=r.duration)resolve(r,dist(r,r.to)<.18&&random()<.65?'Hit':'Miss');
  continue
 }
 // On High, a destroyer can engage one incoming missile at a time.
 if(hunt&&huntGuard(r))continue;
 if(!hunt&&r.ours&&r.weapon.type==='missile'&&r.to.intercepts&&!r.checked&&dist(r,r.to)<5){
  r.checked=true;
  const defender=r.to;
  if(operational(defender)&&t>=(defender.guardReady||0)){
   defender.intercepts--;defender.guardReady=t+45;
   if(random()<.8){resolve(r,'Intercepted');continue}
  }
 }
 if(!r.ours&&r.weapon.type!=='gun'){
 const s=escorts().find(s=>operational(s)&&s.guard&&s.def&&dist(s,r)<(s.id==='BB-61'?1.5:9));
 if(s&&!r.checked){r.checked=true;s.def--;if(random()<.82){resolve(r,'Intercepted');log('GUARD',s.name+' · '+fit(s.id).guard+' intercepted the threat.',mint);say('Missile intercepted.');continue}}
 }
 if(r.torpedo){
  const step=dt*45.5/3600;
  Object.assign(r,project(r,r.course,step));
  if(dist(r,r.to)<.075)resolve(r,'Hit');
  else if(r.age*45.5/3600>=r.weapon.radius)resolve(r,'Miss');
  continue
 }
 const step=dt*(r.weapon?.name==='SS-N-19 Granit'?950:r.weapon?.type==='sam'?1080:r.weapon?.type==='gun'?960:r.ours?510:460)/3600*Math.min(1,r.age/7);
 const expired=r.age>380;
 if(dist(r,r.to)<=step||expired)resolve(r,expired||random()<(r.ours?.12:.09)?'Miss':'Hit');
 else Object.assign(r,project(r,bearing(r,r.to),step))
 }
 rounds=rounds.filter(r=>!r.outcome);
 if(!tracks().includes(focus)||focus?.lost&&tracks().some(a=>!a.lost))focus=tracks().find(a=>!a.lost)||tracks()[0];
 if(missionResult()){
 if(run&&shot&&(shot.r.incoming||hunt&&!sealift&&shot.r.to===quarry&&shot.r.outcome)){
  if(hunt)queue=queue.filter(r=>r.outcome);
  pendingEnd=true
 }else end()
 }
}
