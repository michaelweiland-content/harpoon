// Each carrier owns its queue. Aircraft stay separate simulation units.
function groupDraft(host){
 const pool=shipFlights(host).filter(s=>s.group===host.group&&s.squadron&&onRamp(s));
 const first=pool.find(s=>s.number===host.aircraft);
 if(first)pool.unshift(pool.splice(pool.indexOf(first),1)[0]);
 const lead=pool[0];
 return {host,pool,members:pool.slice(0,2),fit:lead?.fitIndex??0,
  mission:lead?.airframe==='tomcat'?'cap':'patrol',point:null}
}
function groupCheck(g){
 const {host,members,fit,mission,target}=g,lead=members[0];
 if(finished||shot?.demo||!ships.includes(host)||!operational(host))return 'Flight deck unavailable.';
 if(members.length<2||new Set(members).size!==members.length)return 'Select at least two ready aircraft.';
 const load=flightFits[lead.airframe][fit];
 if(!load||members.some(s=>s.base!==host||s.group!==lead.group||s.airframe!==lead.airframe||!onRamp(s)))return 'Choose ready aircraft from one squadron.';
 if(mission==='strike'){
  if(!target||!tracks().includes(target)||target.lost||t-target.last>720)return 'Choose a current contact.';
  if(!compatible(lead,target,0)||!(load.ammo||load.aswAmmo))return 'Choose an armed loadout for this contact.';
  if(members.some(s=>s.target||target.orders.has(s)||inFlight(s,target)))return 'Aircraft already committed.';
 }
 if(mission==='cap'&&!load.ammo)return 'Air patrol requires missiles.';
 const goal=mission==='strike'?target.fix:g.point||screenPoint(lead);
 if(mission!=='strike'&&depth(goal)<=0)return 'Plot a station over open water.';
 if(members.some(s=>flightMargin(s,goal,s.normal,defaultLevel(s))<=0))return 'Outside round-trip endurance.';
 return ''
}
function groupPlan(g){
 const problem=groupCheck(g);
 if(problem)return {problem};
 const jobs=g.members.map(s=>fitChange(s,g.fit)),spares={...jobs[0].magazine};
 for(const job of jobs)for(const k in spares)spares[k]+=job.remove[k]-job.load[k];
 const short=Object.fromEntries(Object.entries(spares).map(([k,n])=>[k,Math.max(0,-n)]));
 if(Object.values(short).some(Boolean))return {problem:'Short of '+carriedText(g.members[0],short)+' for this flight.'};
 return {jobs,minutes:Math.max(...jobs.map(j=>j.minutes))}
}
function orderGroup(g){
 const {problem,jobs}=groupPlan(g);
 if(problem)return problem;
 const {host,members}=g;
 g.name=members[0].squadron+' flight '+(host.sortieNo=(host.sortieNo||0)+1);
 // The entire shared magazine was checked before committing any changes.
 members.forEach((s,i)=>applyFit(s,g.fit,jobs[i]));
 if(members.some(s=>s.service)){
  (host.launchQueue??=[]).push(g);
  for(const s of members)s.pending=g;
  log('DECK',g.name+' · preparing '+members.length+' aircraft for automatic launch.',mint)
 }else dispatchGroup(g);
 return ''
}
function dispatchGroup(g,cancelled=false){
 const {host,members,mission,target}=g;
 host.launchQueue=host.launchQueue?.filter(q=>q!==g);
 for(const s of members)s.pending=null;
 const problem=cancelled?'Orders withdrawn.':groupCheck(g);
 if(problem){log('DECK',g.name+' launch cancelled · '+problem,amber);return}
 const point=g.point||screenPoint(members[0]);
 members.forEach((s,i)=>{
  Object.assign(s,{x:host.x,y:host.y,heading:host.heading,cruise:s.normal,level:defaultLevel(s),
   steer:null,loiter:false,cap:mission==='cap',radar:true,sonar:s.airframe==='seaking'&&mission==='patrol',
   orbitAngle:360*i/members.length,sortie:g.name,plan:null,draft:null});
  if(mission==='strike')patrolAttack(s,target);
  else{
   s.mode='Transit';
   s.goal=s.kind==='helo'&&i?project(point,360*i/members.length,1):{...point};
   if(s.airframe==='viking'){
    s.goal=project(point,360*i/members.length,Math.max(3,members.length));
    s.buoyStation=s.goal
   }
   if(depth(s.goal)<=0){s.goal={...point};s.buoyStation=null}
  }
 });
 log('DECK',g.name+' · '+members.length+' airborne · '+(mission==='strike'?'attack '+target.id:(mission==='cap'?'air patrol ':'patrol ')+coord(point)),mint)
}
function deckQueue(host){
 for(const g of host.launchQueue){
  if(!operational(host)||g.members.some(s=>!s.alive)||g.members.every(s=>!s.service))dispatchGroup(g)
 }
}
function flightPanel(host,g=groupDraft(host)){
 const {pool,members}=g,lead=pool[0];
 const waiting=host.launchQueue||[],active=shipFlights(host).filter(s=>s.sortie&&deployed(s));
 const role={viking:'Submarine search · drop buoy on arrival',seaking:'Submarine search · dip on arrival',tanker:'Aerial refuelling',hawkeye:'Airborne early warning',prowler:'Electronic surveillance'};
 const contacts=lead?tracks().filter(a=>!a.lost&&t-a.last<=720&&compatible(lead,a,0)):[];
 const groups=[...new Set(active.map(s=>s.sortie))];
 modal(host.name+' · Group launch',`<div class="flightPlanner">
  <small class="mint">${lead?lead.squadron+' · '+patrolBook[lead.airframe][0]+' · ':''}${pool.length} ready</small>
  ${pool.length<2?'<p>Choose a squadron with at least two ready aircraft on the flight deck.</p>':`
  <div class="row"><label>Flight size <select id="flightSize">${pool.slice(1).map((_,i)=>'<option '+(members.length===i+2?'selected':'')+'>'+(i+2)+'</option>').join('')}</select></label>
  <small>Choose a size or pick individual aircraft below.</small></div>
  <div class="wingMembers">${pool.map((s,i)=>'<label><input type="checkbox" id="wingMember'+i+'" '+(members.includes(s)?'checked':'')+'> '+s.name+'</label>').join('')}</div>
  <label>Loadout per aircraft<select id="commonFit">${flightFits[lead.airframe].map((v,i)=>'<option value="'+i+'" '+(i===g.fit?'selected':'')+'>'+v.name+' · '+carriedText(lead,v)+'</option>').join('')}</select></label>
  <label>Mission<select id="commonTask">
   <option value="patrol">${role[lead.airframe]||'Patrol · hold for orders'}</option>
   ${lead.airframe==='tomcat'?'<option value="cap">Combat air patrol · auto intercept</option>':''}
   ${contacts.map(a=>'<option value="'+a.id+'">Attack '+a.id+' · '+classText(a)+'</option>').join('')}
  </select></label>
  <div id="stationRow" class="row"><button id="plotWing">Plot station ↗</button><span id="wingPoint"></span></div>
  <div class="stores">${magazineText(host)}</div>
  <p id="wingNote"></p><button class="primary" id="launchWing"></button>
  ` }
  ${waiting.map((q,i)=>'<div class="row">'+q.name+' · '+q.members.length+' preparing · '+Math.ceil(Math.max(...q.members.map(v=>v.service?(v.service.total-v.service.elapsed)/60:0)))+' min<button id="stopWing'+i+'">Cancel launch</button></div>').join('')}
  ${groups.map((name,i)=>'<section><b>'+name+'</b><div class="row">'+active.map((v,n)=>v.sortie===name?'<button id="wingControl'+n+'">'+v.name+' · '+v.mode+'</button>':'').join('')+'<button id="wingRecall'+i+'">Recall flight</button></div></section>').join('')}
 </div>`);
 waiting.forEach((q,i)=>$('stopWing'+i).onclick=()=>{dispatchGroup(q,true);flightPanel(host)});
 active.forEach((s,i)=>$('wingControl'+i).onclick=()=>{choose(s);$('extra').close();$('locate').click()});
 groups.forEach((name,i)=>$('wingRecall'+i).onclick=()=>{
  active.filter(v=>v.sortie===name&&v.mode!=='Returning').forEach(recall);flightPanel(host)
 });
 if(pool.length<2)return;
 const size=$('flightSize'),task=$('commonTask'),button=$('launchWing');
 task.value=g.target?.id||g.mission;
 if(!task.value){task.value=g.mission='patrol';g.target=null}
 const refresh=()=>{
  const {problem,minutes}=groupPlan(g);
  size.value=String(g.members.length);
  $('stationRow').hidden=g.mission==='strike';
  $('wingPoint').textContent=g.point?coord(g.point):'Default convoy station';
  $('wingNote').textContent=problem||(minutes?'Automatic launch after '+minutes+' min of preparation. Resume the clock to continue.':'Ready for immediate launch. Each aircraft remains individually selectable.');
  button.disabled=!!problem;
  button.textContent=(minutes?'Prepare & launch ':'Launch ')+g.members.length+' aircraft'
 };
 size.onchange=()=>{
  g.members=pool.slice(0,+size.value);
  pool.forEach((v,i)=>$('wingMember'+i).checked=g.members.includes(v));refresh()
 };
 pool.forEach((s,i)=>$('wingMember'+i).onchange=()=>{
  g.members=pool.filter((_,n)=>$('wingMember'+n).checked);refresh()
 });
 $('commonFit').onchange=e=>{g.fit=+e.target.value;refresh()};
 task.onchange=()=>{g.target=contacts.find(a=>a.id===task.value);g.mission=g.target?'strike':task.value;refresh()};
 $('plotWing').onclick=()=>{basePlot={name:lead.squadron,flight:g};$('extra').close();ui()};
 button.onclick=()=>{
  const problem=orderGroup(g);
  if(problem){$('wingNote').textContent=problem;return}
  unlock();host.aircraft=null;
  choose(g.members[0].pending?host:g.members[0]);
  $('extra').close();$('locate').click()
 };
 refresh()
}
