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
  ${groups.map((name,i)=>'<section><b>'+name+'</b><div class="row">'+active.map((v,n)=>v.sortie===name?'<button id="wingControl'+n+'">'+v.name+' · '+v.mode+'</button>':'').join('')+'<button id="wingOrders'+i+'">Flight orders</button><button id="wingRecall'+i+'">Recall flight</button></div></section>').join('')}
 </div>`);
 waiting.forEach((q,i)=>$('stopWing'+i).onclick=()=>{dispatchGroup(q,true);flightPanel(host)});
 active.forEach((s,i)=>$('wingControl'+i).onclick=()=>{choose(s);$('extra').close();$('locate').click()});
 groups.forEach((name,i)=>$('wingOrders'+i).onclick=()=>flightMembers({base:host,sortie:name}));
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

// The chart can split a sortie into several marks. Commands use launch membership.
function sortieMembers(s){
 return s.sortie?assets.filter(v=>v.base===s.base&&v.sortie===s.sortie&&deployed(v)):[]
}
function flightBlock(s){
 if(finished||shot?.demo)return 'Orders suspended';
 if(!deployed(s)||!commandable(s))return 'Unavailable';
 if(s.bingo||s.mode==='Returning')return s.bingo?'Bingo · returning':'Returning';
 return ''
}
function assessFlightOrder(s,order){
 const blocked=flightBlock(s);
 if(blocked)return {reason:blocked};
 const {task,heading,point,target}=order;
 const [min,max,low,high]=patrolLimits[aircraftType(s)];
 const cruise=order.speed??s.cruise,level=order.altitude??s.level;
 if(order.speed!=null&&(!Number.isInteger(cruise)||cruise<min||cruise>max))return {reason:min+'–'+max+' kt required'};
 if(order.altitude!=null&&(!Number.isInteger(level)||level<low||level>high))return {reason:low+'–'+high+' ft required'};
 if(task==='heading'&&(!Number.isInteger(heading)||heading<0||heading>359))return {reason:'Enter 0–359°'};
 if((task==='heading'||task==='point')&&!cruise)return {reason:'Set a positive speed'};
 if(task==='point'&&(!point||depth(point)<=0))return {reason:'Plot an open-water waypoint'};
 const profile={...s,cruise,level};
 let slot=s.mount;
 if(task==='attack'){
  if(!target||!tracks().includes(target)||target.lost||t-target.last>720)return {reason:'Choose a current track'};
  if(inFlight(s,target))return {reason:'Weapon in flight'};
  const slots=mounts(s).map((m,i)=>i).filter(i=>compatible(s,target,i)&&(!lockedFlight(s)||i===s.mount));
  if(!slots.length)return {reason:'No compatible weapon'};
  const loaded=slots.filter(i=>stock(s,i)>0);
  if(!loaded.length)return {reason:'Out of ammunition'};
  slot=loaded.includes(slot)?slot:loaded[0];
  if(!canReachTrack(profile,target,slot))return {reason:'Outside fuel reserve'}
 }else if(task==='keep'&&s.target){
  if(!canReachTrack(profile,s.target))return {reason:'Insufficient fuel for attack'}
 }else{
  const goal=task==='point'?point:task==='heading'?project(s,heading,5):s.goal||s;
  if(flightMargin(profile,goal)<=0)return {reason:'Outside fuel reserve'}
 }
 return {s,slot,cruise,level}
}
function applyFlightOrder(plan,order){
 const {s,slot,cruise,level}=plan;
 const {task,heading,point,target}=order;
 if(task!=='keep')releaseOrder(s.target,s);
 if(order.speed!=null)setCruise(s,cruise);
 s.level=level;
 if(task==='heading'||task==='point'){
  s.mode=task==='heading'?'Steering':'Transit';
  s.steer=task==='heading'?heading:null;
  s.goal=task==='heading'?project(s,heading,5):{...point};
  s.buoyStation=null;s.loiter=false
 }else if(task==='attack'){
  s.mount=slot;patrolAttack(s,target)
 }
}
function flightMembers(p,draft={}){
 const members=sortieMembers(p);
 if(!members.length)return;
 const contacts=tracks().filter(a=>!a.lost&&t-a.last<=720);
 const lead=members[0],limits=members.map(v=>patrolLimits[aircraftType(v)]);
 const min=i=>Math.max(...limits.map(l=>l[i])),max=i=>Math.min(...limits.map(l=>l[i]));
 const point=draft.point;
 modal(p.sortie+' · '+members.length+' airborne',`<div class="flightPlanner flightOrders">
  <div class="flightFields">
   <label>Flight order<select id="flightAction">
    <option value="keep">Keep current orders</option><option value="heading">Steer heading</option>
    <option value="point">Set course on chart</option><option value="attack">Attack target</option>
   </select></label>
   <label>Speed · kt<input id="flightKnots" type="number" min="${min(0)}" max="${max(1)}" placeholder="${min(0)}–${max(1)}"></label>
   <label>Altitude · ft<input id="flightFeet" type="number" min="${min(2)}" max="${max(3)}" placeholder="${min(2)}–${max(3)}"></label>
  </div>
  <label id="flightTurn">Heading · °T<input id="flightBearing" type="number" min="0" max="359"></label>
  <div id="flightPoint" class="row"><button id="flightPlot">Plot waypoint</button><span>${point?coord(point):'Choose a point on the chart'}</span></div>
  <label id="flightStrike">Attack track<select id="flightContact">${contacts.map(a=>'<option value="'+a.id+'">'+a.id+' · '+classText(a)+' · '+statusText(a)+'</option>').join('')||'<option value="">No current tracks</option>'}</select></label>
  <small>Blank fields keep current settings. A new course or attack replaces pending orders for checked aircraft. Weapons already launched continue.</small>
  <div class="row"><button class="primary" id="flightSend">Apply orders</button><span id="flightReady" role="status"></span></div>
  <section><b>Flight members</b><p>Uncheck to exclude an aircraft. Select its name for individual control.</p>
  ${members.map((s,i)=>'<div class="flightMember"><input type="checkbox" id="includeWing'+i+'" aria-label="Include '+s.name+'"><button id="member'+i+'">'+s.name+'</button><div><small>'+s.mode+(s.target?' → '+s.target.id:'')+' · '+Math.round(s.fuel)+'% fuel · '+s.cruise+' kt · '+s.level+' ft</small><div id="wingStatus'+i+'"></div></div></div>').join('')}
  </section></div>`);
 const task=$('flightAction'),knots=$('flightKnots'),feet=$('flightFeet'),turn=$('flightBearing'),track=$('flightContact');
 task.value=draft.task||'keep';knots.value=draft.speed??'';feet.value=draft.altitude??'';
 turn.value=draft.heading??Math.round(lead.heading)%360;
 track.value=(contacts.includes(focus)?focus:contacts[0])?.id||'';
 const number=e=>e.validity?.badInput?NaN:e.value===''?null:+e.value;
 function review(){
  const order={task:task.value,heading:number(turn),speed:number(knots),altitude:number(feet),point,target:contacts.find(a=>a.id===track.value)};
  $('flightTurn').hidden=order.task!=='heading';$('flightPoint').hidden=order.task!=='point';$('flightStrike').hidden=order.task!=='attack';
  const plans=[],included=[];
  members.forEach((s,i)=>{
   const checked=$('includeWing'+i).checked;
   const plan=assessFlightOrder(s,order),status=$('wingStatus'+i);
   if(checked)included.push(s);
   if(checked&&!plan.reason)plans.push(plan);
   status.className=plan.reason?'amber':checked?'mint':'dim';
   status.textContent=flightBlock(s)||(!checked?'Excluded':plan.reason||(order.task==='attack'?(order.target.known?'Attack · ':'Await hostile ID · '):'')+loadout(s,plan.slot).name+' × '+stock(s,plan.slot))
  });
  const empty=order.task==='keep'&&order.speed==null&&order.altitude==null;
  $('flightSend').disabled=empty||!plans.length;
  $('flightReady').textContent=empty?'Choose an order or enter speed or altitude.':plans.length+' of '+members.length+' will follow'+(plans.length<included.length?' · check exceptions below':'');
  return {order,plans,included}
 }
 members.forEach((s,i)=>{
  const check=$('includeWing'+i);
  check.disabled=!!flightBlock(s);check.checked=!check.disabled&&(!draft.included||draft.included.includes(s));
  check.onchange=review;
  $('member'+i).onclick=()=>{choose(s);$('extra').close()}
 });
 for(const e of [task,knots,feet,turn,track])e.oninput=e.onchange=review;
 $('flightPlot').onclick=()=>{
  const {order,included}=review();
  cancel();basePlot={name:p.sortie,orders:pos=>flightMembers(p,{...order,included,point:pos})};
  $('extra').close();ui()
 };
 $('flightSend').onclick=()=>{
  const {order,plans}=review();
  if($('flightSend').disabled)return;
  for(const plan of plans)applyFlightOrder(plan,order);
  const action=order.task==='heading'?course(order.heading):order.task==='point'?coord(point):order.task==='attack'?'Attack '+order.target.id:'';
  log('ORDERS',[p.sortie,plans.length+'/'+members.length+' assigned',action,order.speed!=null&&order.speed+' kt',order.altitude!=null&&order.altitude+' ft'].filter(Boolean).join(' · '),mint);
  cancel();$('extra').close()
 };
 review()
}
