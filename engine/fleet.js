// October 1986 counterfactuals. Sources describe platforms and exercises, not these engagements.
const fleetSources={
 cruiser:'https://www.cia.gov/readingroom/docs/CIA-RDP88B00745R000100140025-7.pdf#page=101',
 transport:'https://www.history.navy.mil/about-us/leadership/director/directors-corner/h-grams/h-gram-061/h-061-3.html',
 lift:'https://history.defense.gov/Portals/70/Documents/annual_reports/1986_DOD_AR.pdf?ver=2016-02-25-102404-647#page=189',
 iowa:'https://www.history.navy.mil/content/history/museums/nmusn/explore/photography/ships-us/ships-usn-i/uss-iowa-bb-61/330-cfd-dn-st-87-00929.html'
};
const fleetOrders=sealift?'Sink three of four military transports before two escape west. Keep Kirov afloat.':
 duel?'Sink Nimitz and reduce Iowa below 35% hull before either combat-ready objective escapes. Keep Kirov afloat.':
 'Keep both capital ships afloat. Hold Iowa in the blue station for 10 continuous minutes, take Nimitz through the centre gate and deliver two merchants per lane.';
function fleetBrief(){
 const notes=sealift?'Four US military SL-7 transports are redeploying west. Their column is separate from the carrier. Only confirmed Algol-class transport losses count. The second transport across the red line ends your mission.':
 duel?'Nimitz and Iowa are in separate groups. Iowa can fire Harpoons and use her guns at close range. The escort screen stays with its own group. The carrier can launch returning Intruder sorties.':
 'USS Iowa starts south of Nimitz. Use Set course to plot inside the blue box, then let Iowa stop there. The station timer resets if she leaves or loses operational status before ten minutes. After the timer completes she is free to manoeuvre. Nimitz and the merchants start on course for their gates.';
 return '<p>14 October 1986 · '+(hunt?'Soviet Northern Fleet':'NATO Atlantic command')+' · Fictional exercise</p><p><b>'+fleetOrders+' Deadline 15:00 UTC.</b></p><p>'+notes+'</p><p>'+
 (hunt?'The amber sectors mark initial reports. Search both with Ka-27PL scouts. Kirov carries three, and each destroyer carries one. Intruders attack ships. A close Tomcat interception forces a scout to return to its deck. K-481 and a second exercise Victor I patrol independently. Keep sensors on T contacts for identification. Choose a track to assign responders. Ship orders do not change heading. Guard shares rounds with manual air defence.':
 'Use Group launch aboard Nimitz for CAP and patrols. Four Orions are available at Keflavík. Kirov, three destroyers and submarine contacts threaten the convoy. Select Iowa to switch between main guns and Harpoons.')+
 '</p><p>Historical background · '+archiveLink('Soviet Military Power 1985',fleetSources.cruiser)+' · '+(sealift?archiveLink('US sealift programme',fleetSources.lift):archiveLink('Iowa at Northern Wedding',fleetSources.iowa))+
 '</p><small>Forces, routes, sensor limits and shot allowances are exercise assumptions. The reports document the equipment and exercise background.</small>'
}
if(fleetExercise){
 const id='C-05';
 hulls[id]=['kirov','Kirov',1980];
 book[id]=['Kirov','Nuclear missile cruiser',252,28000,30,'Tall stepped superstructure, paired masts and a long forward missile deck.','Three helicopter spots in the exercise complement.','Heavy twin-shaft machinery'];
 navies.kirov={fleet:'Soviet Navy',project:'Project 1144',attack:'SS-N-19',guard:'SA-N-6',radar:'Air and surface search',sonar:'Hull search in this exercise',
 arms:'20 SS-N-19 anti-ship missiles · SA-N-6 air defence · limited exercise firing allowances',air:'Ka-27PL · three scouts under Soviet command',sources:[['US assessment · 1985',fleetSources.cruiser]]};
 weaponSystems[id]=[['SS-N-19 Granit',20,72,'missile'],['SA-N-6 Fort',12,32,'sam']];
 defences[id]=['','Sonar warning and evasive turn',fleetSources.cruiser];
 october[id]=['Exercise assignment','The Northern Fleet operation and air detachment are fictional.','US assessment',fleetSources.cruiser];
 photos[id]=profilePlate('M20 94H364L532 82L504 120H45Z M113 94V75H147V62H194V48H216V74H249V59H284V39H318V71H338V94Z M174 63L183 18H189L195 63Z M160 23H209V30H160Z M301 45V10H306V45Z M281 19H323V27H281Z M69 95V83H90V95Z M350 94V86H442V90Z','Kirov / Project 1144');
 credits[id]=['Kirov · schematic profile','US assessment',fleetSources.cruiser];
 if(sealift){
  navies.sl7={fleet:'US Military Sealift Command',project:'SL-7',arms:'Unarmed military transport',radar:'Navigation radar',sonar:'None',air:'None assigned',sources:[['US Naval History and Heritage Command',fleetSources.transport]]};
  photos.sl7=profilePlate('M25 91H451L527 81L502 120H43Z M48 93V51H105V91Z M43 49H109V58H43Z M57 52V26H61V52Z M112 92V36H131V92Z M153 93V43H163V93Z M158 40L258 64V69L158 49Z M306 93V43H316V93Z M311 40L415 64V69L311 49Z M140 85H447V93H140Z','Algol class / SL-7 military transport');
  credits.sl7=['SL-7 · schematic profile','US Navy history',fleetSources.transport]
 }
}
const supportBox={x:354,y:482};
let supportSeconds=0;
const iowaShip=()=>ships.find(s=>s.id==='BB-61');
function supportTick(dt){
 if(supportSeconds>=600)return;
 const s=iowaShip();
 if(operational(s)&&Math.abs(s.x-supportBox.x)<=11&&Math.abs(s.y-supportBox.y)<=11){
  if(!supportSeconds)log('STATION','Iowa on station · hold for ten minutes.',mint);
  supportSeconds=Math.min(600,supportSeconds+dt);
  if(supportSeconds===600)log('STATION','Support complete · Iowa released to manoeuvre.',mint)
 }else if(supportSeconds){
  supportSeconds=0;log('STATION','Station interrupted · timer reset.',amber)
 }
}
function supportChart(g,label){
 const x=X(supportBox.x-11),y=Y(supportBox.y-11);
 g.save();g.strokeStyle=blue;g.fillStyle='#60bdff26';g.fillRect(x,y,22*S,22*S);g.strokeRect(x,y,22*S,22*S);
 label(x,y-6,supportSeconds===600?'IOWA ✓':'IOWA · '+Math.floor(supportSeconds/60)+'/10 MIN',blue);g.restore()
}
function addSecondGroup(rank,y){
 quarry.fighterSorties=rank+1;quarry.nextCAP=[3600,1200,600][rank];
 quarry.sorties=2+rank*2;
 const south=y<462?1:-1,other=462+south*35;
 searchBand={x:351,y,half:rank===0?19:29};
 searchBand.other=other;
 const extra=sealift?['SL7','SL7','SL7','SL7']:['BB-61'];
 // One escort screens the second group.
 const escort=targets.find(v=>!v.air&&v!==quarry);
 escort.x=380;escort.y=other-12;escort.dx=-16;escort.dy=-12;
 extra.forEach((model,i)=>{
  const id='T-0'+(targets.length+1),x=sealift?396+i*12:406;
  const a={...unit(id,x,other+(sealift?(i%2?7:-7):0),270,20),model,id,start:0,orders:new Map(),known:false,
   sweeps:0,listen:0,last:-9999,ammo:duel?8:0,salvos:duel?14:0,reload:0,intercepts:duel?rank+1:0,asw:0,pace:sealift?21+2*rank:18+rank*2};
  hulls[id]=sealift?['sl7','Military transport '+(i+1),1986]:hulls[model];
  book[id]=sealift?['Algol','Fast sealift ship',288.4,55000,33,'Long cargo decks with heavy cargo cranes.','Military cargo · exercise transport.','Twin steam turbines']:book[model];
  photos[id]=photos[sealift?'sl7':model];credits[id]=credits[sealift?'sl7':model];
  Object.defineProperty(a,'inbound',{get:()=>rounds.some(r=>r.ours&&r.to===a&&!r.outcome)});
  targets.push(a);
  if(!i)escort.leader=a
 });
 // Randomize track numbers independently of hull class, including the detached force.
 const shuffled=targets.slice();
 for(let i=shuffled.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]
 }
 const records=shuffled.map(a=>[a,hulls[a.id],book[a.id],photos[a.id],credits[a.id]]);
 records.forEach(([a,h,b,p,c],i)=>{
  a.id=a.name='T-0'+(i+1);hulls[a.id]=h;book[a.id]=b;photos[a.id]=p;credits[a.id]=c
 })
}
const transports=()=>targets.filter(a=>a.model==='SL7');
const sunkTransports=()=>transports().filter(a=>!a.alive).length;
const enemyIowa=()=>targets.find(a=>a.model==='BB-61');
function fleetHuntResult(){
 if(!ships.find(s=>s.id==='C-05').alive)return 'Kirov lost';
 if(sealift){
  if(sunkTransports()>=3)return 'Sealift interrupted';
  if(transports().filter(s=>s.departed).length>=2)return 'Transports escaped'
 }else{
  const bb=enemyIowa();
  if(!quarry.alive&&bb.hp<35)return 'Both groups stopped';
  if(quarry.alive&&quarry.x<=huntZone.west||bb.hp>=35&&bb.x<=huntZone.west)return 'Capital ship escaped'
 }
 return t>=32400?'Time expired':''
}
function fleetProgress(){
 if(sealift)return 'SL-7 losses '+sunkTransports()+'/3 · escaped '+transports().filter(v=>v.departed).length+'/2';
 const bb=enemyIowa();
 return 'Nimitz '+(!quarry.alive?'sunk':quarry.classified?quarry.id:'?')+' · Iowa '+(bb.hp<35?'disabled':bb.classified?bb.id:'?')
}
// CAP uses individual air tracks. A close interception forces a scout to break off.
function fleetCAP(cv){
 if(!operational(cv)||t<cv.nextCAP||!cv.fighterSorties)return;
 const scout=assets.find(s=>s.kind==='helo'&&deployed(s)&&s.mode!=='Returning'&&dist(s,cv)<(difficulty==='high'?45:34));
 if(!scout)return;
 const a=raidFromDeck(cv,true);
 a.intercept=scout;
 cv.nextCAP=t+challenge.interval*2;cv.fighterSorties--;
 log('AIR',scout.name+' reports fighter activity.',amber);alertSpeed()
}
function fighterPass(a,dt){
 const v=a.intercept;
 if(!quarry.alive||!deployed(v)||v.mode==='Returning'||dist(v,quarry)>55||t-a.start>900){
  if(!quarry.alive||dist(a,quarry)<1){releaseOrder(a);a.departed=true;a.seen=false;return}
  Object.assign(a,project(a,bearing(a,quarry),420*dt/3600));return
 }
 Object.assign(a,project(a,bearing(a,v),420*dt/3600));
 if(dist(a,v)<4){
  v.mode='Returning';v.cruise=v.normal;v.bingo=true;
  log('AIR',v.name+' intercepted · breaking contact and returning to deck.',red);alertSpeed()
 }
}
