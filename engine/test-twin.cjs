// Build with python3 engine/build.py, then run node engine/test-twin.cjs from the project root.
const vm=require('vm'),fs=require('fs'),assert=require('assert').strict
for(const file of ['Northern Shield.html','Iron Crossing.html','Echo Passage.html','Twin Passage.html']){
const script=fs.readFileSync(file,'utf8').split('<script>').pop().split('</script>')[0]
const nodes={},empty=()=>{},node=id=>nodes[id]??=(new Proxy({id,cloneNode:()=>node("duplicate"),style:{},dataset:{},options:[],classList:{toggle:empty,add:empty,remove:empty},querySelectorAll:()=>[],querySelector:node,getContext:()=>node('canvas'),closest:()=>node('asset'),open:false,children:[],selectedOptions:[{textContent:'Patrol'}]},{get:(o,k)=>k in o?o[k]:empty}))
const ctx={THREE:require(process.cwd()+"/engine/three.min.js"),Option:class{},atob,Path2D:class{},assert,console,document:{getElementById:node,createElement:node,querySelector:node,querySelectorAll:()=>[],addEventListener:empty},window:{addEventListener:empty},requestAnimationFrame:empty,Image:class{},devicePixelRatio:1,performance:{now:()=>0},setTimeout:empty,clearTimeout:empty}
try{
vm.runInNewContext(script.slice(0,script.lastIndexOf('reset();new ResizeObserver'))+`
home=chart=draw=film=rumble=alertSpeed=tone=log=silence=closeShot=()=>{};
reset();S=3;unlock=()=>{};
assert.equal(difficulty,'medium');
const standard=targets[1].start;
for(const level of ['low','high','medium']){
 $('levelChoice').value=level;$('restart').onclick();
 assert.equal(difficulty,level);
 assert.equal(targets[1].start,Math.round(standard*difficultyProfiles[level].arrival));
 assert.equal(targets[0].deck.next,difficultyProfiles[level].helo);
 assert.equal($('help').textContent,'Briefing · '+difficultyProfiles[level].name);
 const ship=targets[0],victim=merchants()[0];
 Object.assign(ship,project(victim,90,8));
 opponent(ship,1);
 assert.equal(ship.def,48);assert.equal(8-ship.ammo+(2000-ship.reserve)/8,1);
 assert.equal(ship.reload,difficultyProfiles[level].interval);
 assert.equal(rounds.length,1);
}
reset();
assert.equal(assets.filter(seahawk).length,twin?3:1);
assert(fleetModel('seahawk').length>0);
for(const id of escorts().filter(v=>v.id.startsWith('FFG-')).map(v=>v.id)){
 reset();
 const host=ships.find(s=>s.id===id),[hawk]=shipFlights(host),sub=targets.find(a=>a.submerged);
 assert.equal(hawk.base,host);assert.equal(hawk.aswAmmo,2);assert.equal(hawk.buoys,12);
 assert(!compatible(hawk,focus));assert(compatible(hawk,sub));
 assert(changeFit(hawk,1));assert.equal(hawk.buoys,25);assert.equal(hawk.mount,0);
 assert(changeFit(hawk,0));assert.equal(host.magazine.buoys,50);
 choose(host);const deck=$('flightDeck');
 assert(deck.innerHTML.includes('Launch Seahawk'));
 deck.onclick({target:{dataset:{orders:'0'}}});
 assert($('extraBody').innerHTML.includes(hawk.name));assert(!$('extraBody').innerHTML.includes('Sea Skua'));
 deck.onclick({target:{dataset:{flight:'0'}}});assert.equal(selected,hawk);
 patrol(hawk,20);ui();assert(!$( 'hawkSensors').hidden);assert(!$( 'sonar').disabled);
 inspect(unitRef(hawk));assert($('sheet').innerHTML.includes('APS-124'));assert($('subtitle').textContent.includes(host.name));
 const emitter={...project(hawk,90,4),hp:100,id:'test'};
 $('esm').onclick();passiveCue(emitter);assert(!hawk.emitters);
 $('esm').onclick();passiveCue(emitter);assert(hawk.emitters.test);assert(!emitter.fix);
 assert(reports(emitter,'radar').includes(hawk));
 Object.assign(sub,project(hawk,90,.6));underwaterSearch(sub);assert(sub.cue.includes(hawk.name));
 $('mad').onclick();assert(!hawk.mad);$('sonar').onclick();assert.equal(hawk.buoys,11);
 assert(reports(sub,'sonar').includes(buoys[0]));
 for(let i=0;i<6;i++)underwaterSearch(sub);
 assert(sub.known);patrolAttack(hawk,sub);launch(hawk,sub);assert.equal(hawk.aswAmmo,1);
 assert.equal(rounds.at(-1).weapon.type,'asw');
 recall(hawk);patrol(hawk,1);assert(hawk.service);assert.equal(host.magazine.aswAmmo,3);
 assert.equal(host.magazine.buoys,49);assert.equal(host.aswAmmo,6);
 for(const other of assets.filter(v=>seahawk(v)&&v!==hawk))assert.equal(other.base.magazine.aswAmmo,4);
 patrol(hawk,hawk.service.total);assert.equal(hawk.aswAmmo,2);assert.equal(hawk.buoys,12);
 assert.equal(hawk.mount,0);sink(host);assert(!hawk.alive);assert(assets[1].alive)
}
console.log('Seahawk tests passed',scenario);
reset();
{
 const host=ships[0],flight=shipFlights(host)[0],deck=$('flightDeck');
 choose(host);assert(deck.innerHTML.includes('Launch Lynx HAS.2'));assert(!deployed(flight));
 choose(merchants()[0]);assert(deck.hidden);choose(host);
 deck.onclick({target:{dataset:{orders:'0'}}});
 assert($('extraBody').innerHTML.includes('Lynx HAS.2'));assert(!$('extraBody').innerHTML.includes('Orion 01'));
 $('fit1_2').onclick();assert.equal(flight.aswAmmo,2);
 host.goal=project(host,85,10);const waypoint=host.goal;
 deck.onclick({target:{dataset:{flight:'0'}}});
 assert.equal(selected,flight);assert(deployed(flight));assert(!launchFromDeck(flight));
 assert.equal(host.goal,waypoint);assert.equal(dist(flight,host),0);
 assert(pixelDist(symbolPoint(flight),host)*S>30);
 for(let i=0;i<60;i++)tick(1);
 assert(flight.altitude>0);assert(flight.fuel<100);assert(dist(flight,host)>.1);
 choose(host);assert(deck.innerHTML.includes('Command Lynx'));deck.onclick({target:{dataset:{flight:'0'}}});
 assert.equal(selected,flight);assert.equal(flight.mount,1);
 recall(flight);tick(1);assert.equal(selected,host);assert(flight.service);assert(!launchFromDeck(flight));
 patrol(flight,flight.service.total);assert.equal(flight.mode,'Ready');
 host.fire=5;assert(!launchFromDeck(flight));host.fire=0;
 inspect(host);$('recordDeck').onclick({target:{dataset:{flight:'0'}}});
 assert.equal(selected,flight);sink(host);patrol(flight,1);assert(flight.alive);assert.equal(recoverySite(flight),keflavik)
}
console.log('Ship launch, command, recovery and diversion passed',scenario);
reset();
{
 const host=targets[0];assert(host.deck);t=host.deck.next;deckCycle(host);
 const h=host.deck.flight;assert(h.helix&&!h.seen);assert(!tracks().includes(h));
 Object.assign(h,{x:ships[0].x,y:ships[0].y});
 for(let i=0;i<3;i++)airReport(h);
 assert(h.known);assert(classText(h).includes('Helix'));$('responders').value='0';inspect(h);
 assert(availableAttackers(h).length);
 h.mode='Dipping';h.until=t;Object.assign(h,{x:assets[0].x,y:assets[0].y});
 helixPatrol(h,1);helixPatrol(h,1);assert(rounds.some(r=>r.from===h&&r.to===assets[0]));
 Object.assign(h,{x:host.x,y:host.y});helixPatrol(h,1);assert(h.departed);
 t=host.deck.next;deckCycle(host);assert(host.deck.flight!==h);sink(host.deck.flight);
 assert.equal(host.deck.remaining,0);assert(fleetModel('helix').length>0)
}
reset();
if(carrier){
 const deck=$('flightDeck'),host=flagship();
 assert(deck.innerHTML.includes('Group launch'));
 deck.onclick({target:{dataset:{groupLaunch:''}}});
 $('flightSize').value='4';$('flightSize').onchange();
 $('commonFit').onchange({target:{value:'1'}});
 assert(!$('launchWing').disabled,$('wingNote').textContent);
 $('launchWing').onclick();
 const cap=shipFlights(host).filter(deployed);
 assert.equal(cap.length,4);
 assert(cap.every(v=>v.cap&&v.ammo===2&&v.sortie===cap[0].sortie&&dist(v.goal,cap[0].goal)<.01));
 assert.equal(host.sparrows.ammo,104);
 const grouped=chartFlights().find(m=>m.sortie===cap[0].sortie);
 assert.equal(grouped.members.length,4);
 flightMembers(grouped);$('member2').onclick();assert.equal(selected,cap[2]);
 $('sortieOrders').onclick();
 $('flightAction').value='heading';$('flightBearing').value='125';
 $('flightKnots').value='450';$('flightFeet').value='12000';
 $('includeWing3').checked=false;$('flightSend').onclick();
 assert(cap.slice(0,3).every(v=>v.mode==='Steering'&&v.steer===125&&v.cruise===450&&v.level===12000));
 assert.equal(cap[3].mode,'Transit');
 const old=cap[2].x;cap[2].x+=60;assert(chartFlights().includes(cap[2]));cap[2].x=old;
 flightMembers(cap[0]);$('flightAction').value='point';$('flightPlot').onclick();
 plotStation(project(host,90,5));$('flightSend').onclick();
 assert(cap.every(v=>v.mode==='Transit'&&dist(v.goal,host)<5.1));
 recall(cap[1]);assert.equal(cap[1].mode,'Returning');assert.equal(cap[0].mode,'Transit');
 flightMembers(cap[0]);assert($('includeWing1').disabled);
 $('flightKnots').value='470';$('flightSend').onclick();
 assert.equal(cap[0].cruise,470);assert.equal(cap[1].mode,'Returning');assert.equal(cap[1].cruise,cap[1].normal);
 flightPanel(host);$('wingControl2').onclick();assert.equal(selected,cap[2]);
 host.group=4;
 const strike=groupDraft(host);
 strike.mission='strike';strike.target=focus;
 assert.equal(orderGroup(strike),'');
 assert(strike.members.every(s=>s.target===focus&&focus.orders.has(s)));
 recall(strike.members[1]);assert(focus.orders.has(strike.members[0]));
 host.group=8;
 const patrolGroup=groupDraft(host);
 patrolGroup.fit=2;host.magazine.buoys=12;
 assert(orderGroup(patrolGroup).includes('Short'));assert.equal(host.magazine.buoys,12);
 assert(patrolGroup.members.every(s=>s.buoys===8&&onRamp(s)));
 host.magazine.buoys=16;started=true;
 assert.equal(orderGroup(patrolGroup),'');assert.equal(host.magazine.buoys,0);
 assert(patrolGroup.members.every(s=>s.pending&&!deployed(s)));
 const [one,two]=patrolGroup.members;
 serviceStep(one,one.service.total);deckQueue(host);assert(!launchFromDeck(one));
 serviceStep(two,two.service.total);deckQueue(host);
 assert(patrolGroup.members.every(s=>deployed(s)&&!s.pending&&s.buoys===16));
 assert(dist(one.goal,two.goal)>4);
 Object.assign(one,one.goal,{altitude:500});patrol(one,1);patrol(one,1);
 assert.equal(one.buoys,15);
 host.group=9;
 const sonar=groupDraft(host);sonar.fit=1;
 assert.equal(orderGroup(sonar),'');dispatchGroup(sonar,true);
 assert(!host.launchQueue.length&&sonar.members.every(s=>!s.pending&&s.service));
 reset();
 const cv=flagship();
 cv.group=6;flightPanel(cv);$('plotWing').onclick();plotStation({x:cv.x,y:cv.y});
 $('launchWing').onclick();
 assert.equal(shipFlights(cv).filter(s=>deployed(s)&&dist(s.goal,cv)<.01).length,2);
 console.log('Group launch, shared stores, refit queue, individual control and patrol station passed');
 reset()
}
if(flagshipId){
 const f=flagship();assert.equal(selected,f);inspect(f);assert(fleetModel(f.id).length);
 if(carrier){
  const flights=shipFlights(f);assert.equal(flights.length,86);
  assert.equal(new Set(flights.map(v=>v.name)).size,86);
  assert.equal(new Set(flights.map(v=>v.squadron)).size,9);
  for(const [key,count] of Object.entries({tomcat:24,corsair:24,intruder:10,viking:10,tanker:4,hawkeye:4,prowler:4,seaking:6}))
   assert.equal(flights.filter(v=>v.airframe===key).length,count);
  const deck=$('flightDeck');
  deck.onchange({target:{dataset:{wing:''},value:'9'}});
  deck.onchange({target:{dataset:{aircraft:''},value:'6'}});
  assert(deck.innerHTML.includes('Launch HS-9 SH-3H 06'));
  patrolPanel(focus,true,f);
  for(const s of flights){
   choose(s);inspect(unitRef(s));assert(fleetModel(aircraftType(s)).length>0);
   const support=loadout(s).type==='support';
   if(!support){assert(changeFit(s,1));assert(changeFit(s,0))}
   assert(launchFromDeck(s));patrol(s,5);
   assert(s.altitude>0);assert.equal(recoverySite(s),f);
   if(support)assert(!targets.some(a=>compatible(s,a)));
   else{
    assert(compatible(s,targets.find(v=>s.airframe==='tomcat'?v.air:loadout(s).type==='asw'?v.submerged:v.deck)));
    s[loadout(s).store]--
   }
   recover(s,f);assert(s.service);patrol(s,s.service.total);
   assert.equal(stock(s),loadout(s).max);
  }
  assert.equal(f.magazine.ammo,10);assert.equal(f.sparrows.ammo,72);
  assert.equal(f.magazine.aswAmmo,16);assert.equal(f.bombs.ammo,72);
  for(let i=0;i<wingGroups.length;i++){
   patrolPanel(focus,true,f,i);
   assert.equal(($('extraBody').innerHTML.match(/class="asset"/g)||[]).length,wingGroups[i][2]);
  }
  const wingPlane=key=>flights.find(v=>v.airframe===key);
  const king=wingPlane('seaking'),eye=wingPlane('hawkeye'),jam=wingPlane('prowler'),buddy=wingPlane('tanker'),a7=wingPlane('corsair');
  for(const s of [king,eye,jam,buddy,a7]){assert(launchFromDeck(s));patrol(s,10)}
  king.sonar=true;
  const contact={...king,submerged:true,depth:50};
  assert(reports(contact,'sonar').includes(king));
  king.speed=30;assert(!reports(contact,'sonar').includes(king));
  eye.altitude=20000;
  const high={...project(eye,270,95),sweeps:0};
  airReport(high);assert.equal(high.radarSource,eye.name);
  passiveCue({...project(jam,90,2),hp:100,id:'test'});assert(jam.emitters.test);
  a7.fuel=45;
  const before=remainingMin(a7)+remainingMin(buddy);
  transferFuel(buddy,10);assert(a7.fuel>45);
  assert(Math.abs(before-remainingMin(a7)-remainingMin(buddy))<1e-6);
  for(const s of [king,eye,jam,buddy,a7]){recover(s,f);patrol(s,s.service.total)}
  console.log('CVW-8 roster, squadron filters, 86 flight cycles and support checks passed');
  const fighter=flights[0],host=targets[0];t=host.deck.next;deckCycle(host);
  const h=host.deck.flight;Object.assign(h,project(f,30,8));
  assert(launchFromDeck(fighter));patrol(fighter,3);
  for(let j=0;j<3;j++)airReport(h);
  assert(h.known);patrol(fighter,1);assert.equal(fighter.target,h);launch(fighter,h);
  assert.equal(rounds.at(-1).weapon.name,'AIM-7 Sparrow');assert.equal(fighter.ammo,3);
  assert.equal(f.def,24);assert.equal(fighter.mode,'Loiter');
  const strike=flights.find(v=>v.airframe==='intruder');assert(launchFromDeck(strike));assert.equal(strike.mode,'Transit');
  for(let j=0;j<150;j++){Object.assign(f,project(f,90,15/3600));patrol(strike,1)}
  recall(strike);
  for(let j=0;j<650&&!strike.service;j++){Object.assign(f,project(f,90,15/3600));patrol(strike,1)}
  assert(strike.service);assert.equal(dist(f,strike),0);
 }else{assert.equal(loadout(f).type,'gun');assert.equal(loadout(f,1).type,'missile')}
 sink(f);assert(missionResult().includes('lost'));
 reset();for(const v of merchants())v.x=gate.x;assert(!missionResult());
 if(carrier)flagship().x=gate.x;else{sink(targets[0]);sink(targets[1])}
 assert.equal(missionResult(),'Passage secured');
 reset();started=run=true;
 for(let i=0;i<=32400&&!finished;i++){
  if(i%60===0)for(const a of tracks().filter(v=>v.deck&&!v.inbound)){
   for(const s of escorts().filter(v=>commandable(v)&&stock(v)&&compatible(v,a)).sort((x,y)=>dist(x,a.fix)-dist(y,a.fix)).slice(0,2))a.orders.set(s,0)
  }
  tick(1)
 }
 console.log(scenario,stamp(),missionResult(),destroyedShips(),laneStatus());
 assert(finished);assert.equal(missionResult(),'Passage secured')
}
if(scenario==='twin'){
reset();assert(twin);assert.equal(ships[3].name,'USS Doyle');assert.equal(shipFlights(ships[3])[0].name,'Seahawk 39');assert.equal(escorts().length,4);assert.equal(merchants().length,6);assert.equal(targets.length,8);
assert.equal(basedFlights(keflavik).length,4);
for(const v of ships){choose(v);inspect(v);assert(depth(v)>0)}
for(const v of targets){$('responders').value="0";v.seen=true;v.fix={x:v.x,y:v.y};v.last=0;v.error=0;v.classified=true;v.sonarTime='';v.radarTime='';inspect(v)}
reset();patrolPanel();basePanel();
for(const v of basedFlights(keflavik))v.plan={type:'screen',mount:0,level:2000,cruise:275,radar:true};
basePanel();unlock=()=>{};$('launchPair').onclick();
assert.equal(assets.filter(deployed).length,5);
assert.equal(new Set(basedFlights(keflavik).map(v=>v.goal.y)).size,2);
S=3;assert.equal(chartFlights().find(v=>v.base===keflavik).members.length,4);
{
 const wing=basedFlights(keflavik),a=focus;
 wing[2].ammo=0;wing[3].fuel=1;
 flightMembers(wing[0]);$('flightAction').value='attack';$('flightContact').value=a.id;
 $('flightSend').onclick();
 assert.equal(a.orders.size,2);
 assert(wing.slice(0,2).every(v=>a.orders.has(v)&&v.target===a));
 assert(!wing[2].target&&!wing[3].target);
 flightMembers(wing[0]);$('flightFeet').value='9000';$('flightSend').onclick();
 assert.equal(wing[0].level,9000);assert.equal(a.orders.size,2);
 choose(wing[0]);$('headingOrder').reportValidity=()=>true;$('headingOrder').value='90';$('steerGo').onclick();
 assert(!wing[0].target&&wing[1].target===a);
 flightMembers(wing[1]);$('flightAction').value='heading';$('flightBearing').value='250';
 $('flightSend').onclick();assert.equal(a.orders.size,0);
 wing[3].fuel=100
}
for(let n=0;n<300&&!finished;n++)tick(1);
reset();for(const v of merchants().slice(0,4))v.x=gate.x;assert.equal(missionResult(),'');
merchants()[4].x=gate.x;assert.equal(missionResult(),'Passage secured');
reset();sink(merchants()[0]);sink(merchants()[0]);assert.equal(missionResult(),'Convoy lost');
for(const mode of ["Unopposed","Automatic defence","Escorts engaged"]){
 const quiet=mode==="Unopposed";
 reset();if(quiet)targets=[];started=run=true;
 for(let i=0;i<32401&&!finished;i++){
  if(mode==='Escorts engaged'&&i%60===0){
   for(const a of tracks().filter(v=>!v.air&&!v.inbound)){
    const options=escorts().filter(commandable).map(s=>({s,i:mounts(s).findIndex((m,i)=>compatible(s,a,i)&&stock(s,i)&&dist(s,a.fix)<m.radius)})).filter(o=>o.i>=0);
    for(const {s,i} of options.slice(0,2))a.orders.set(s,i);
    if(a.submerged&&commandable(assets[0])){matchWeapon(assets[0],a);patrolAttack(assets[0],a)}
   }
  }
  tick(1)
 }
 console.log(mode,stamp(),missionResult(),laneStatus());
 assert(finished);if(mode!=='Automatic defence')assert.equal(missionResult(),'Passage secured')
}
console.log('Twin Passage checks passed')
}
`,ctx)
}catch(e){console.log(e.stack.split('\n').map(s=>s.slice(0,140)).slice(0,10).join('\n'));process.exitCode=1}

}
