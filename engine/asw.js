// Historical references and fictional exercise events are deliberately separate.
const boats={
 'S-01':{
  name:'K-481',cls:'Victor I',project:'671',role:'Nuclear attack submarine',
  record:'Deepstorm records an August–October 1986 mission observing Northern Wedding with K-462’s crew. The interception here is fictional.',
  history:'https://deepstorm.ru/DeepStorm.files/45-92/nts/671/K-481/K-481.htm',
  fit:'Six 533 mm bow tubes · 53-65K anti-ship and SET-65 anti-submarine torpedoes among class options. MGK-300 Rubin sonar as built. Later installations varied.',
  source:'https://russianships.info/eng/submarines/project_671.htm',
  shape:'Compact teardrop hull with a short sail and a single shaft.'
 },
 'S-02':{
  name:'K-457',cls:'Delta I',project:'667B',role:'Nuclear ballistic-missile submarine',
  record:'Deepstorm records an October–December patrol with K-279’s second crew. The crew history places it in the Atlantic later in October. This exercise models an evasive transit.',
  history:'https://www.deepstorm.ru/DeepStorm.files/45-92/nbrs/667B/K-457/K-457.htm',
  fit:'Four 533 mm bow tubes · MGK-100 Kerch sonar · Twelve missile tubes aft of the sail. Strategic weapons are outside the exercise.',
  source:'https://russianships.info/eng/submarines/project_667b.htm',
  shape:'Long raised missile casing behind the sail, with twin shafts aft.'
 }
};
for(const [id,b] of Object.entries(boats)){
 hulls[id]=['ss',b.name];
 book[id]=[b.cls,b.role]
}
function submarineFile(v){
 const b=boats[v.id],known=v.ref||v.classified,delta=v.id==='S-02';
 $('fileTag').textContent=v.ref?'Recognition guide':'Underwater contact';
 $('fileName').textContent=v.ref?b.name:v.id+' · '+statusText(v);
 $('subtitle').textContent=known?(v.ref?'Soviet Navy · ':'Probable ')+b.cls+' · Project '+b.project:'Submarine · Class unresolved';
 let html=v.ref?'':trackData(v)+evidenceRow('Acoustic fix',v.sonarSource?v.sonarSource+' · '+v.sonarTime+' UTC':'No sonar report')+
 evidenceRow('Other cues',v.cue||'None')+evidenceRow('Assessment',v.fired?'Torpedo launch reported.':v.known?'Hostile exercise track.':'Continue listening to confirm this contact.');
 if(known){
 html+='<svg viewBox="0 0 500 132" role="img" aria-label="'+b.cls+' class diagram"><rect width="500" height="132" fill="#102e43"/><g stroke="#23455a">'+Array.from({length:24},(_,i)=>'<path d="M'+(i*22)+' 0v132"/>').join('')+'</g><g fill="#94adb9"><path d="M60 78 L36 43 H58 L90 77 58 106 H44Z"/><path d="M32 79 Q120 '+(delta?45:30)+' 410 54 C495 55 495 105 410 105 Q148 118 32 79"/><path d="M292 59 V25 Q293 19 330 22 L342 59Z"/><path d="M310 24 V8 M318 24 V13" stroke="#94adb9" stroke-width="3"/>'+(delta?'<path d="M84 69 L120 34 H288 L300 63Z"/><path d="M120 38H287" stroke="#354f61" stroke-width="4" stroke-dasharray="11 3"/>':'')+'</g><path d="M34 79 H458" stroke="#365668" stroke-width="2"/></svg>'+
 evidenceRow('Class schematic',b.shape)+evidenceRow('Class equipment',b.fit+' '+archiveLink('Project record',b.source))
 }
 if(v.ref)html+=evidenceRow('October 1986',b.record+' Position on 14 October unverified. '+archiveLink('Patrol history',b.history)+(delta?' · '+archiveLink('Crew history','https://www.deepstorm.ru/DeepStorm.files/45-92/nbrs/667B/K-279/k279.html'):''));
 $('sheet').innerHTML=html+'<p>Select this track and a Mk 46 or Tigerfish. Escorts fire from their present course. Patrol units close on the reported position.</p>';
 $('use').hidden=!!v.ref||!v.alive||finished||t-v.last>=1200;
 $('use').textContent='Select track';$('use').onclick=()=>{track(v);$('file').close()}
}
function seedBoats(){
 for(const [id,x,y,start,z] of twin?[['S-01',307,506,180,95],['S-02',370,448,6100,135],['S-03',405,425,10800,110]]:[['S-01',302,481,300,95],['S-02',379,442,6500,135]]){
  targets.push({...unit(id,x,y,270,8),id,start:Math.round(start*challenge.arrival),submerged:true,depth:z,listen:0,last:-9999,known:false})
 }
}
const compatible=(s,a,i=s.mount)=>!!a&&loadout(s,i).type!=='support'&&(a.air?loadout(s,i).type==='sam':loadout(s,i).type!=='sam'&&!!a.submerged===(loadout(s,i).type==='asw'));
const lockedFlight=s=>s.kind==='helo'&&s.mode!=='Ready';
function matchWeapon(s,a){
 if(!a||!(s.kind||s.escort)||lockedFlight(s)||s.target||compatible(s,a)&&stock(s))return;
 const index=mounts(s).findIndex((m,i)=>compatible(s,a,i)&&s[m.store]>0);
 if(index>=0)s.mount=index
}
function underwaterSearch(a){
 const listeners=reports(a,'sonar');
 const magnetic=assets.find(v=>buoyCarrier(v)&&deployed(v)&&(!seahawk(v)||v.mad)&&v.altitude>0&&v.altitude<=1000&&dist(v,a)<1.5);
 const radars=a.mast?reports(a,'radar').filter(s=>dist(s,a)<6):[];
 if(!listeners.length&&!magnetic&&!radars.length){
  if(a.seen&&t-a.last>90&&!a.lost){a.lost=true;a.listen=0;log('SONAR',a.id+' contact lost · last fix retained.',amber)}
  return
 }
 const cue=magnetic?magnetic.name+' · magnetic contact':radars.length?radars[0].name+' · exposed mast':'';
 const channel=listeners.length?listen(listeners[0],a):cue;
 if(!a.seen||a.lost){
  if(!focus||focus.lost)focus=a;
  log('CONTACT',a.id+' · underwater contact · '+(listeners[0]?.name||cue),amber);
  alertSpeed();tone(245,.6)
 }
 a.seen=true;a.last=t;a.lost=false;a.channel=channel;
 a.error=magnetic?.12:channel.startsWith('convergence')?3:Math.max(.22,1.1/(listeners.length||1));
 a.fix=project(a,random()*360,a.error*random());
 if(cue)a.cue=cue+' · '+stamp()+' UTC';
 if(listeners.length){
  a.sonarSource=listeners.map(s=>s.name).join(', ');a.sonarTime=stamp();
  a.listen+=listeners.length;
  if(a.listen>=3&&!a.classified){a.classified=true;log('SONAR',a.id+' · probable '+boats[a.id].cls+' submarine.',blue)}
  if(a.listen>=5&&!a.known){a.known=true;alertSpeed();log('ASW',a.id+' confirmed hostile · select track for ASW.',red)}
 }
}
function boatPatrol(a,dt){
 counterfire(a);
 const prey=merchants().sort((l,r)=>dist(a,l)-dist(a,r))[0];if(!prey)return;
 const fleeing=a.inbound||a.hp<80||t<(a.escapeUntil||0);
 const delta=a.id==='S-02';
 a.mast=!fleeing&&(t-a.start)%1200<90;
 const z=a.mast?12:fleeing?210:delta?135:95;
 a.depth+=Math.sign(z-a.depth)*Math.min(dt,Math.abs(z-a.depth));
 a.mast=a.mast&&a.depth<=12;
 const goal=fleeing?project(a,bearing(prey,a),6):delta?{x:317,y:471}:prey;
 advance(a,goal,fleeing?17:delta?9:challenge.subSpeed,dt);
 if(!delta&&!fleeing&&dist(a,prey)<challenge.subRange&&clearPath(a,prey)&&expend(a,readyBattery(a,"torpedo",dist(a,prey)))){
  a.escapeUntil=t+challenge.interval;a.fired=a.known=true;
  launchThreat(a,prey,'53-65K',true)
 }
}

// Exercise surface combatants radiate while searching. ESM gives a sector
// report only and never creates a targeting fix or reveals a hull identity.
function passiveCue(a){
 if(a.hp<52||a.mode==='Withdraw')return;
 for(const s of assets){
  if(!s.esm||!deployed(s)||!s.altitude||dist(s,a)>(s.airframe==='prowler'?75:45)||!clearPath(s,a))continue;
  const sector=['N','NE','E','SE','S','SW','W','NW'][Math.round(bearing(s,a)/45)%8];
  s.emitters??={};
  const prior=s.emitters[a.id];
  if(!prior||t-prior.time>=300||prior.sector!==sector&&t-prior.time>=60){
   s.emitters[a.id]={time:t,sector};
   log('ESM',s.name+' · surface radar bearing '+sector+' · range unknown.',amber)
  }
 }
}
