// Exercise model. A full tank is expressed in minutes at normal cruise.
// These are game allowances, not aircraft flight manual data.
const aircraftType=s=>s.airframe||s.kind;
const seahawk=s=>s.airframe==='seahawk';
const buoyCarrier=s=>['plane','viking','seahawk'].includes(aircraftType(s));
const shipBased=s=>airUnit(s)&&s.base!==keflavik;
const jet=s=>s.kind==='plane'&&!!s.airframe;
const storesFor=(s,home)=>s.airframe==='tomcat'?home.sparrows:s.airframe==='corsair'?home.bombs:home.magazine;
const aswSlot=s=>mounts(s).findIndex(m=>m.type==='asw');
const airUnit=s=>s.kind==='plane'||s.kind==='helo';
const recoverySite=s=>shipBased(s)&&!deckOpen(s)?(hunt?ships.find(operational)||s.base:keflavik):s.base;
const reserveMin=s=>s.kind==='helo'?15:30;
const approachMin=s=>s.kind==='helo'?3:6;
const remainingMin=s=>s.fuel*.6*s.endurance;
const landingSpeed=s=>s.normal;
const orbitSpeed=s=>s.kind==='helo'?75:190;
function burnRate(s,knots,altitude){
 const ratio=knots/s.normal;
 const cruise=.64+.36*ratio**2;
 const hover=s.kind==='helo'?Math.max(0,1-knots/55)*.65:0;
 const low=s.kind==='plane' ? .09*Math.max(0,1-altitude/5000):0;
 return cruise+hover+low
}
function recoveryBudget(s,from=s,delay=0){
 const home=recoverySite(s),speed=landingSpeed(s);
 let minutes=dist(from,home)*60/speed;
 // Re-estimate the moving deck intercept instead of using the original launch point.
 if(ships.includes(home))for(let i=0;i<4;i++){
  const deck=project(home,home.heading,home.speed*(delay+minutes)/60);
  minutes=dist(from,deck)*60/speed
 }
 const reserve=reserveMin(s),approach=approachMin(s);
 const cost=minutes*burnRate(s,speed,s.level)*1.06+approach+reserve;
 return {home,minutes,reserve,approach,cost,bingo:cost/(.6*s.endurance),margin:remainingMin(s)-cost}
}
function flightMargin(s,p,knots=s.cruise,alt=s.level){
 const duration=dist(s,p)*60/Math.max(knots,1);
 const climb=Math.max(0,alt-s.altitude)/10000;
 const profile={...s,level:alt};
 return recoveryBudget(profile,p,duration).margin-duration*burnRate(s,knots,alt)-climb
}
function canReachTrack(s,a,slot=s.mount){
 if(!airUnit(s))return true;
 const leg=Math.max(0,dist(s,a.fix)-loadout(s,slot).radius);
 if(leg&&!s.cruise)return false;
 return flightMargin(s,project(s,bearing(s,a.fix),leg))>0
}
function flightFuelText(s){
 if(!s.alive)return 'Flight lost';
 if(s.service)return serviceText(s);
 if(s.pending)return s.pending.name+' · awaiting launch';
 if(s.mode==='Diverted')return hunt?'Diverted · unavailable':'Diverted to Keflavík · unavailable';
 if(shipBased(s)&&s.mode==='Ready'&&!deckOpen(s))return 'Flight deck closed';
 const b=recoveryBudget(s),back=s.mode==='Returning';
 const left=Math.max(0,Math.floor(b.margin/burnRate(s,s.speed,s.altitude)));
 const status=back?(s.bingo?'BINGO · ':'')+'Returning to '+b.home.name:s.mode==='Ready'?'On ground':left+' min margin at current burn';
 return status+' · Bingo '+Math.ceil(b.bingo)+'% · '+Math.ceil(b.minutes)+' min home + '+b.approach+' min approach · '+b.reserve+' min reserve'
}
function onStation(s){
 s.mode='Loiter';s.loiter=true;s.cruise=orbitSpeed(s);
 s.goal=project(s,s.heading+90,s.kind==='plane'?5:2);
 s.orbitAngle=(s.heading+270)%360;
 const dry=s.kind==='helo'?!stock(s):!s.ammo&&!s.aswAmmo;
 log('PATROL',s.name+(dry?' out of weapons':!stock(s)?' selected weapon empty':'')+' · loitering, awaiting orders.',dry?amber:mint)
}
// Abstract rendezvous. Transfer cruise minutes from the tanker's own endurance budget.
function transferFuel(s,dt){
 const spare=recoveryBudget(s).margin-15;
 if(spare<=0||s.mode==='Returning'||!s.altitude)return;
 const receiver=assets.find(v=>v.squadron&&jet(v)&&v.airframe!=='tanker'&&deployed(v)&&v.altitude&&
  v.mode!=='Returning'&&v.fuel<65&&dist(v,s)<=2);
 if(!receiver)return;
 const minutes=Math.min(spare,dt*.15,(65-receiver.fuel)*.6*receiver.endurance);
 receiver.fuel+=minutes/(.6*receiver.endurance);
 s.fuel-=minutes/(.6*s.endurance);
 if(s.receiver!==receiver){log('FUEL',s.name+' transferring fuel to '+receiver.name,mint);s.receiver=receiver}
}
function useFlightFuel(s,dt){
 const climb=s.altitude<s.level?Math.min(s.level-s.altitude,dt*(s.kind==='helo'?16:38)):0;
 const burn=dt*burnRate(s,s.speed,s.altitude)/60+climb/10000;
 s.fuel=Math.max(0,s.fuel-burn/(.6*s.endurance));
 if(s.airframe==='tanker')transferFuel(s,dt);
 const b=recoveryBudget(s);
 if(!s.fuel){
  releaseOrder(s.target,s);s.alive=false;s.mode='Lost';s.speed=0;
  log('LOSS',s.name+' exhausted fuel before recovery.',red);alertSpeed();
  replaceSelection();
  return false
 }
 const divert=shipBased(s)&&!deckOpen(s);
 if(!s.bingo&&(divert||b.margin<=0)){
  releaseOrder(s.target,s);
  s.mode='Returning';s.bingo=true;s.cruise=landingSpeed(s);
  log('FUEL',s.name+(divert?' · deck unavailable, diverting to ':' · BINGO, returning to ')+b.home.name+' · '+Math.ceil(s.fuel)+'% remaining.',red);
  alertSpeed();tone(300,.6)
 }else if(!s.warned&&!s.bingo&&s.mode!=='Returning'&&b.margin<=10){
  s.warned=true;alertSpeed();tone(520,.3);
  log('FUEL',s.name+' approaching bingo · less than 10 cruise minutes of margin.',amber)
 }
 return true
}
function recover(s,home){
 const landed=Math.max(0,remainingMin(s)-approachMin(s));
 const diverted=shipBased(s)&&(home!==s.base||hunt&&!deckOpen(s));
 s.sortie=null;s.mode=diverted?'Diverted':'Servicing';s.loiter=s.warned=s.bingo=false;
 s.goal={x:home.x,y:home.y};s.speed=0;s.altitude=0;s.fuel=landed/(.6*s.endurance);
 s.plan=s.draft=null;s.cruise=s.normal;s.steer=null;
 Object.assign(s,{x:home.x,y:home.y});
 if(!diverted)startService(s,home);
 log('PATROL',s.name+' recovered at '+home.name+' · '+Math.floor(landed)+' cruise min left · '+flightFuelText(s),landed<reserveMin(s)?amber:mint);
 if(selected===s)choose(ships.includes(home)&&home.alive?home:ships.find(operational)||ships.find(v=>v.alive))
}

// Scenario allocations are additional to loads issued before the exercise.
function resetStores(){
 keflavik.magazine=twin?{ammo:8,aswAmmo:16,buoys:24}:{ammo:4,aswAmmo:8,buoys:12};
 for(const ship of ships){
  const flights=shipFlights(ship);
  if(!flights.length)continue;
  if(!flights.some(s=>s.squadron)){
   ship.magazine=ship.id==='F88'?{ammo:2,aswAmmo:2}:{ammo:0,aswAmmo:4,buoys:50};
   continue
  }
  // Budget one replacement load per assigned aircraft on this deck.
  for(const key of ['magazine','sparrows','bombs'])ship[key]={ammo:0,aswAmmo:0,buoys:0};
  for(const s of flights){
   const stores=storesFor(s,ship);
   for(const k in stores)stores[k]+=flightFit(s)[k]||0
  }
 }
}
function magazineText(home){
 if(hunt)return home.name+' · Ka-27PL radar scout · no weapons assigned';
 if(home!==keflavik&&!home.alive)return home.name+' · magazine lost';
 const m=home.magazine;
 const missile=home.sparrows?home.sparrows.ammo+' Sparrow · '+home.bombs.ammo+' Mk 82 · '+m.ammo+' Harpoon · ':home===keflavik?m.ammo+' Harpoon · ':home.id==='F88'?m.ammo+' Sea Skua · ':'';
 return home.name+' · unassigned spares · '+missile+m.aswAmmo+' Mk 46'+(m.buoys!=null?' · '+m.buoys+' buoys':'')+(home!==keflavik&&!operational(home)?' · deck closed':'')
}
function startService(s,home){
 const plane=s.kind==='plane',load={},short=[],magazine=storesFor(s,home);
 // Reserve only missing rounds on arrival. Each parking spot has its own crew.
 for(const [key,count] of Object.entries(magazine)){
  const capacity=flightFit(s)[key];
  const need=capacity-s[key];
  load[key]=Math.min(need,count);
  magazine[key]-=load[key];
  if(load[key]<need)short.push(key==='ammo'?(s.airframe==='tomcat'?'Sparrow':s.airframe==='corsair'?'Mk 82':plane?'Harpoon':'Sea Skua'):key==='aswAmmo'?'Mk 46':'buoys')
 }
 const check=plane?25:10,fill=Math.ceil((100-s.fuel)*(plane ? .35 : .15));
 const arm=handlingMinutes(s,load);
 s.service={load,short,initial:s.fuel,elapsed:0,check:check*60,fill:fill*60,total:(check+fill+arm)*60}
}
function serviceText(s){
 const j=s.service;
 const phase=shipBased(s)&&!deckOpen(s)?'Paused · deck closed':j.elapsed<j.check?'Inspection':j.elapsed<j.check+j.fill?'Refuelling':'Rearming';
 return phase+' · '+Math.ceil((j.total-j.elapsed)/60)+' min remaining'+(j.short.length?' · short of '+j.short.join(', '):'')
}
function serviceStep(s,dt){
 const j=s.service;
 if(shipBased(s)&&!deckOpen(s))return;
 j.elapsed+=dt;
 if(!j.refit&&j.elapsed>=j.check)s.fuel=j.initial+(100-j.initial)*Math.min(1,(j.elapsed-j.check)/Math.max(1,j.fill));
 if(j.elapsed<j.total)return;
 for(const [key,n] of Object.entries(j.load))s[key]+=n;
 if(!j.refit)s.fuel=100;
 s.service=null;s.mode='Ready';
 if(!stock(s))s.mount=s.aswAmmo?aswSlot(s):0;
 log('READY',s.name+' · '+flightFit(s).name+' · '+carriedText(s)+(j.short.length?' · insufficient stores for '+j.short.join(', '):''),j.short.length?amber:mint)
}

// Scenario packages, not a station-by-station aircraft certification model.
const flightFits={
 seahawk:[
  {name:'ASW patrol',ammo:0,aswAmmo:2,buoys:12},
  {name:'Extended search',ammo:0,aswAmmo:1,buoys:25},
  {name:'Acoustic search',ammo:0,aswAmmo:0,buoys:25},
  {name:'Torpedo attack',ammo:0,aswAmmo:2,buoys:0},
  {name:'Reconnaissance',ammo:0,aswAmmo:0,buoys:0}
 ],
 helo:[
  {name:'Surface patrol',ammo:2,aswAmmo:0},
  {name:'Surface strike',ammo:4,aswAmmo:0},
  {name:'ASW',ammo:0,aswAmmo:2},
  {name:'Light ASW',ammo:0,aswAmmo:1},
  {name:'Reconnaissance',ammo:0,aswAmmo:0}
 ],
 plane:[
  {name:'Mixed patrol',ammo:2,aswAmmo:4,buoys:6},
  {name:'Surface strike',ammo:2,aswAmmo:0,buoys:0},
  {name:'ASW',ammo:0,aswAmmo:4,buoys:12},
  {name:'Heavy ASW',ammo:0,aswAmmo:8,buoys:6},
  {name:'Acoustic search',ammo:0,aswAmmo:0,buoys:12},
  {name:'Reconnaissance',ammo:0,aswAmmo:0,buoys:0}
 ]
};
const flightFit=s=>flightFits[aircraftType(s)][s.fitIndex??0];
function carriedText(s,v=s){
 return [v.ammo&&v.ammo+(s.airframe==='tomcat'?' Sparrow':s.airframe==='corsair'?' Mk 82':s.kind==='plane'?' Harpoon':' Sea Skua'),v.aswAmmo&&v.aswAmmo+' Mk 46',v.buoys&&v.buoys+' buoys'].filter(Boolean).join(' · ')||'Unarmed'
}
function handlingMinutes(s,v){
 return v.ammo*(s.kind==='plane'?10:6)+v.aswAmmo*(s.kind==='plane'?6:5)+(v.buoys||0)
}
function fitChange(s,index){
 const next=flightFits[aircraftType(s)]?.[index];
 if(!next||finished||s.mode!=='Ready'||!commandable(s))return null;
 const magazine=storesFor(s,recoverySite(s)),load={},remove={},short={};
 for(const key of Object.keys(magazine)){
  const diff=next[key]-s[key];
  remove[key]=Math.max(0,-diff);
  load[key]=Math.max(0,diff);
  short[key]=Math.max(0,diff-magazine[key])
 }
 const minutes=started?handlingMinutes(s,load)+Math.ceil(handlingMinutes(s,remove)/2):0;
 return {next,magazine,load,remove,minutes,missing:Object.values(short).some(Boolean)?carriedText(s,short):''}
}
function changeFit(s,index){
 const job=fitChange(s,index);
 if(!job||job.missing)return false;
 return applyFit(s,index,job)
}
function applyFit(s,index,job){
 const {next,magazine,load,remove,minutes}=job;
 for(const key of Object.keys(magazine)){
  magazine[key]+=remove[key]-load[key];
  s[key]-=remove[key];
  if(!minutes)s[key]+=load[key]
 }
 s.fitIndex=index;s.mount=next.aswAmmo&&!next.ammo?aswSlot(s):0;s.plan=null;
 if(minutes){
  s.service={load,short:[],initial:s.fuel,elapsed:0,check:0,fill:0,total:minutes*60,refit:true};
  s.mode='Servicing';
  if(selected===s||assisting===s)choose(ships.find(operational)||ships.find(v=>v.alive))
 }
 log('LOAD',s.name+' · '+next.name+' · '+carriedText(s,next)+(minutes?' · '+minutes+' min':' · ready'),mint);
 return true
}
