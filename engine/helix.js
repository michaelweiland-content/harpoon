// Abstract enemy flight operations. A parked airframe is part of the
// destroyer. Every launch gets its own track, with no inherited NATO fix.
const helixRef='https://www.airandspaceforces.com/app/uploads/1994/03/0394_March1994.pdf#page=68';
navies.dd.air='Temporary flight deck and retractable shelter · one Ka-27PL assigned in this exercise';
hulls.helix=['air','Kamov Ka-27PL · Helix-A'];
book.helix=['Helix-A','Shipboard ASW helicopter'];
function initHelix(host){
 host.deck={remaining:2,next:host.start+challenge.helo,flight:null}
}
function deckCycle(host){
 const d=host.deck;
 if(!d||d.flight||!d.remaining||t<d.next||!operational(host)||host.mode==='Withdraw')return;
 const id='H-'+host.id.slice(2)+(d.remaining===2?'A':'B');
 const h={...unit(id,host.x,host.y,270,0),id,host,air:true,helix:true,mode:'Search',start:t,
  sweeps:0,known:false,last:-9999,orders:new Map(),ammo:1,endurance:7200,station:0};
 Object.defineProperty(h,'inbound',{get:()=>rounds.some(r=>r.ours&&r.to===h&&!r.outcome)});
 d.flight=h;d.remaining--;targets.push(h);book[id]=book.helix
}
function retireHelix(h,landed){
 releaseOrder(h);h.departed=true;h.seen=false;
 h.host.deck.next=t+2700;h.host.deck.flight=null;
 if(!landed)h.host.deck.remaining=0;
 if(h.classified&&t-h.last<45)log('RADAR',h.id+(landed?' descending to deck.':' leaving the area.'),blue)
}
function helixMove(h,goal,dt){
 const d=dist(h,goal);h.heading=bearing(h,goal);h.speed=105;
 Object.assign(h,project(h,h.heading,Math.min(d,h.speed*dt/3600)));
 return d<.35
}
function helixPatrol(h,dt){
 const host=h.host,sub=assets[0];
 h.endurance-=dt;
 if(!host.alive||h.endurance<=0){retireHelix(h,false);return}
 if(!h.ammo||!sub.alive||h.endurance<900+dist(h,host)*40||h.station>=6)h.mode='Returning';
 if(h.mode==='Returning'){
  if(helixMove(h,host,dt)&&operational(host))retireHelix(h,true);
  return
 }
 // Search the convoy screen. The helicopter only gets a submarine
 // position through a local acoustic check, never from convoy navigation.
 if(h.mode==='Search'){
  if(!h.goal){
   const returns=merchants().filter(v=>dist(h,v)<36&&clearPath(h,v));
   if(returns.length){
    const centre=returns.reduce((p,v)=>({x:p.x+v.x/returns.length,y:p.y+v.y/returns.length}),{x:0,y:0});
    h.goal={x:centre.x+35+(h.station%3)*5,y:centre.y+[14,-12,0][h.station%3]}
   }else h.goal=project(host,host.heading+30*(h.station%3-1),16)
  }
  if(helixMove(h,h.goal,dt)){
   h.mode='Dipping';h.speed=0;h.until=t+115;h.goal=null
  }
 }else if(h.mode==='Dipping'&&t>=h.until){
  h.station++;
  const contact=dist(h,sub)<(sub.speed>12?7:4)&&clearPath(h,sub)&&depth(h)>0;
  if(contact){h.goal={x:sub.x,y:sub.y};h.mode='Investigating'}
  else h.mode='Search'
 }else if(h.mode==='Investigating'&&helixMove(h,h.goal,dt)){
  h.goal=null;
  if(dist(h,sub)<2.5&&clearPath(h,sub)){
   h.ammo--;launchThreat(h,sub,'AT-1MV');h.mode='Returning';
   if(h.classified&&t-h.last<45)log('WARNING',h.id+' · torpedo splash near '+sub.name+'.',red)
  }else h.mode='Search'
 }
}
function helixFile(v){
 const known=v.ref||v.classified;
 $('fileTag').textContent=v.ref?'Recognition guide':'Air contact';
 $('fileName').textContent=v.ref?v.name:v.id+' · '+classText(v);
 $('subtitle').textContent=known?'Soviet Naval Aviation · Anti-submarine helicopter':'Aircraft · type unresolved';
 $('sheet').innerHTML=(v.ref?'':trackData(v))+(known?
 evidenceRow('Recognition','Two coaxial rotors, twin fins and a short fuselage. '+archiveLink('Helix family',helixRef))+
 evidenceRow('Search equipment','Surface radar and VGS-3 dipping sonar. In the exercise the aircraft pauses to listen for submarines.')+
 evidenceRow('Armament','One exercise AT-1MV acoustic torpedo. '+archiveLink('Torpedo reference','https://weaponsystems.net/system/1621-AT-1'))+
 evidenceRow('October 1986','Temporary embarkation on Project 956 destroyers is assumed. Individual detachments unconfirmed.'):'');
 $('use').hidden=v.ref||v.departed||!v.alive||finished;
 $('use').textContent='Select track';$('use').onclick=()=>{track(v);$('file').close()}
}
