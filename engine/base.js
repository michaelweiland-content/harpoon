// The base is a fixed command post. Only launched aircraft enter the tactical roster.
let basePlot=null;
function screenPoint(s){
 if(jet(s))return {x:formation.x+24+6*s.group,y:462+(s.number%2?-1:1)*(16+6*Math.floor((s.number-1)/2))};
 const lane=twin&&s.kind==='plane'?basedFlights(keflavik).indexOf(s)%2:0;
 return {x:formation.x+25,y:lanes[lane].y}
}
const basedFlights=base=>assets.filter(v=>v.base===base);
const onRamp=v=>commandable(v)&&v.mode==='Ready';
const baseSummary=base=>basedFlights(base).filter(onRamp).length+' / '+basedFlights(base).filter(v=>v.alive).length+' ready';
function plotStation(p){
 const s=basePlot;
 if(s.orders){
  if(depth(p)<=0){$('tip').textContent='Choose a waypoint over open water · Esc cancels';return}
  basePlot=null;s.orders(p);return
 }
 if(s.flight){
  if(depth(p)<=0){$('tip').textContent='Choose a station over open water · Esc cancels';return}
  basePlot=null;s.flight.point=p;flightPanel(s.flight.host,s.flight);return
 }
 if(!onRamp(s)||finished){cancel();return}
 if(depth(p)<=0){$('tip').textContent='Choose a station over open water · Esc cancels';return}
 if(flightMargin(s,p)<=0){$('tip').textContent='Outside round-trip endurance · Esc cancels';return}
 s.draft={type:'point',point:p};s.plan=null;basePlot=null;basePanel(s.base)
}
function missionProblem(s,plan){
 if(!onRamp(s)||finished||shot?.demo)return 'Unavailable';
 if(!plan)return 'Prepare the flight first.';
 if(plan.type==='strike'){
  const a=plan.target;
  if(!a||!tracks().includes(a)||a.lost||t-a.last>720)return 'Choose a current track.';
  if(!compatible(s,a,plan.mount))return a.submerged?'Select Mk 46 for a submarine.':'Select Harpoon for a surface ship.';
  if(!stock(s,plan.mount))return 'No rounds aboard for this target. Change Loadout.';
  if(inFlight(s,a))return 'This flight already has a weapon in transit.';
 }
 const goal=plan.target?.fix||plan.point||screenPoint(s);
 if(flightMargin(s,goal,plan.cruise,plan.level)<=0)return 'Outside round-trip endurance.';
 return ''
}
function flyPlan(s){
 const plan=s.plan;
 if(missionProblem(s,plan))return;
 Object.assign(s,{mount:plan.mount,level:plan.level,cruise:plan.cruise,radar:plan.radar});
 if(plan.type==='strike')patrolAttack(s,plan.target);
 else{
  s.goal=plan.point||screenPoint(s);
  s.mode='Transit';
  log('PATROL',s.name+' departed '+s.base.name+' · '+coord(s.goal),mint)
 }
 s.plan=s.draft=null
}
function basePanel(base=keflavik){
 basePlot=assisting=measuring=null;plot=false;
 const flights=basedFlights(base),contacts=tracks().filter(a=>!a.air&&!a.lost&&t-a.last<=720);
 const prepared=flights.filter(s=>!missionProblem(s,s.plan));
 const cards=flights.map((s,i)=>{
  const mission=s.plan||s.draft||{type:'screen'};
  const target=mission.target;
  const options=contacts.map(a=>'<option value="'+a.id+'" '+(a===target?'selected':'')+'>Strike · '+a.id+' · '+classText(a)+'</option>').join('');
  const status=onRamp(s)?s.plan?'Prepared':'On ground':s.mode;
  const header='<div class="row"><strong>'+s.name+'</strong><small class="mint">'+status+'</small></div><div class="stores">'+s.ammo+' Harpoon · '+s.aswAmmo+' Mk 46 · '+s.buoys+' buoys · '+Math.round(s.fuel)+'% fuel</div>';
  if(!commandable(s))return '<section>'+header+'<p class="amber">'+flightFuelText(s)+'</p></section>';
  if(!onRamp(s))return '<section>'+header+'<p>'+Math.round(s.altitude)+' ft · '+Math.round(s.speed)+' kt · '+dist(s,base).toFixed(1)+' NM from base · '+flightFuelText(s)+(s.target?' · '+s.target.id:'')+'</p><div class="row"><button id="control'+i+'">Command</button><button id="rtb'+i+'">Recall</button></div></section>';
  return `<section>${header}${fitPanel(s)}
  <label>Mission<select id="task${i}">
   <option value="screen">Patrol · ${twin?lanes[i%2].name:"convoy"} approach</option>
   ${mission.point?'<option value="point" selected>Patrol · '+coord(mission.point)+'</option>':''}
   ${target&&!contacts.includes(target)?'<option value="lost" selected>Track unavailable · '+target.id+'</option>':''}
   ${options}</select></label>
  <button id="plotBase${i}">Plot patrol station ↗</button>
  <label>Weapon to use<select id="arm${i}">${weaponOptions(s)}</select></label>
  <label>Speed · <output id="speedOut${i}">${s.cruise}</output> kt<input type="range" min="130" max="420" id="flightSpeed${i}" value="${s.cruise}"></label>
  <label>Altitude · <output id="heightOut${i}">${s.level}</output> ft<input type="range" min="200" max="30000" step="100" id="flightHeight${i}" value="${s.level}"></label>
  <label><input id="flightRadar${i}" type="checkbox" ${s.radar?'checked':''}> Search radar on</label>
  <div class="row"><button id="prep${i}">Prepare</button><button class="primary" id="sortie${i}">Launch</button></div>
  <div class="planNote" id="note${i}"></div></section>`
 }).join('');
 modal(base.name+' · Air operations',`<div id="airOps"><div class="row"><small>VP-8 · P-3C Update II.5 · ${baseSummary(base)}</small><button id="findBase">Locate base</button></div>
 <p class="mint">${magazineText(base)}</p>
 <p>Open Loadout to fit stores, then choose a mission and prepare each flight. Prepared aircraft stay on the ground until launch. Flights may share a target.</p>
 <div class="hangar">${cards}</div><div class="row"><button id="launchPair" class="primary">Launch prepared flights (${prepared.length})</button><small>Exercise allocation · ${flights.length} aircraft</small></div></div>`);
 $('findBase').onclick=()=>{cx=base.x;cy=base.y;chart();draw();$('extra').close()};
 const launch=group=>{
  if(group.some(s=>missionProblem(s,s.plan)))return;
  unlock();group.forEach(flyPlan);
  if(group.length>1){
   const name='Orion flight '+(base.sortieNo=(base.sortieNo||0)+1);
   group.forEach(s=>s.sortie=name)
  }
  const lead=group[0],mount=lead.mount;choose(lead);lead.mount=mount;ui();$('extra').close()
 };
 $('launchPair').disabled=prepared.length<2;
 $('launchPair').onclick=()=>launch(prepared);
 flights.forEach((s,i)=>{
  if(!commandable(s))return;
  if(!onRamp(s)){
   $('control'+i).onclick=()=>{choose(s);$('extra').close()};
   $('rtb'+i).disabled=finished||s.mode==='Returning';
   $('rtb'+i).onclick=()=>{recall(s);basePanel(base)};return
  }
  bindFits(s,()=>basePanel(base));
  const task=$('task'+i),arm=$('arm'+i);
  arm.disabled=!s.ammo||!s.aswAmmo;
  const target=contacts.find(a=>a.id===task.value);
  if(target)arm.value=mounts(s).findIndex((_,n)=>compatible(s,target,n));
  const plan=()=>({
   type:task.value==='point'?'point':task.value==='screen'?'screen':'strike',
   target:contacts.find(a=>a.id===task.value),point:task.value==='point'?(s.draft||s.plan)?.point:null,
   mount:+arm.value,cruise:+$('flightSpeed'+i).value,level:+$('flightHeight'+i).value,radar:$('flightRadar'+i).checked
  });
  function show(){
   const p=s.plan||plan(),error=missionProblem(s,p);
   $('prep'+i).disabled=!!error||!!s.plan;
   $('sortie'+i).disabled=!!error||!s.plan;
   $('sortie'+i).textContent=p.target?'Launch strike':'Launch patrol';
   const margin=flightMargin(s,p.target?.fix||p.point||screenPoint(s),p.cruise,p.level);
   $('note'+i).textContent=error||[Math.floor(margin)+' cruise min margin at station · '+reserveMin(s)+' min reserve',s.plan?'Prepared':'Awaiting preparation',p.target?assignments(p.target):''].filter(Boolean).join(' · ');
  }
  function edit(){
   const p=plan();s.draft=p;s.plan=null;
   Object.assign(s,{mount:p.mount,cruise:p.cruise,level:p.level,radar:p.radar});
   $('speedOut'+i).textContent=s.cruise;$('heightOut'+i).textContent=s.level;
   $('launchPair').disabled=true;show()
  }
  task.onchange=()=>{const a=contacts.find(v=>v.id===task.value);if(a)arm.value=mounts(s).findIndex((_,n)=>compatible(s,a,n));edit()};
  arm.onchange=edit;
  for(const id of ['flightSpeed','flightHeight','flightRadar'])$(id+i).oninput=edit;
  $('plotBase'+i).disabled=finished;
  $('plotBase'+i).onclick=()=>{edit();basePlot=s;home();$('extra').close();ui()};
  $('prep'+i).onclick=()=>{edit();s.plan=s.draft;log('BASE',s.name+' prepared · '+task.selectedOptions[0].textContent,blue);basePanel(base)};
  $('sortie'+i).onclick=()=>launch([s]);show()
 })
}
$('baseOps').onclick=$('baseRoster').onclick=()=>basePanel();

function fitPanel(s){
 const title=flightFit(s).name+' · '+carriedText(s);
 if(!onRamp(s))return '<div class="stores">'+title+'</div>';
 const rows=flightFits[aircraftType(s)].map((v,i)=>{
  const job=fitChange(s,i);
  const full=job&&v===flightFit(s)&&!Object.values(job.load).some(Boolean);
  const state=!job?'Unavailable':full?'Fitted':job.missing?'Short '+job.missing:job.minutes?'Fit · '+job.minutes+' min':'Fit now';
  return '<button type="button" id="fit'+assets.indexOf(s)+'_'+i+'" '+(!job||full||job.missing?'disabled':'')+'><span><b>'+v.name+'</b><br>'+carriedText(s,v)+'</span><strong>'+state+'</strong></button>'
 }).join('');
 return '<details class="fitPicker"><summary>Loadout · '+title+'</summary><small>'+(started?'Select a fit to begin handling. Close and resume to advance time.':'Select a fit before Start for immediate loading.')+'</small>'+rows+'</details>'
}
function bindFits(s,refresh){
 if(!onRamp(s))return;
 flightFits[aircraftType(s)].forEach((v,i)=>{
  $('fit'+assets.indexOf(s)+'_'+i).onclick=()=>{
   if(changeFit(s,i)){ui();refresh()}
  }
 })
}

// A direct launch takes off at the ship's current position. The ship keeps
// its orders and the helicopter holds there until given its own assignment.
function launchFromDeck(s){
 if(finished||shot?.demo||!shipBased(s)||!onRamp(s)||!ships.includes(s.base))return false;
 const {x,y,heading}=s.base;
 if(flightMargin(s,{x,y},s.cruise||s.normal)<=0)return false;
 Object.assign(s,{x,y,heading,goal:{x,y},mode:'Patrol',steer:null,loiter:false,cruise:s.cruise||s.normal});
 if(jet(s)){s.mode='Transit';s.goal=screenPoint(s);s.cap=s.airframe==='tomcat'}
 choose(s);
 log('PATROL',s.name+' launched from '+s.base.name+(jet(s)?s.cap?' · auto intercept enabled.':' · outbound to patrol.':' · holding at launch position. Awaiting orders.'),mint);
 return true
}
function squadronSelect(group,other=false,host=flagship()){
 const wing=shipFlights(host).filter(s=>s.squadron);
 return '<select aria-label="Carrier squadron" data-wing style="width:100%">'+
 (other?'<option value="-1">Escorts, submarine and Keflavík</option>':'')+
 [...new Set(wing.map(s=>s.group))].map(i=>{
  const group=wing.filter(s=>s.group===i),count=group.length,ready=group.filter(onRamp).length;
  const {squadron:sq,airframe:key}=group[0];
  return '<option value="'+i+'" '+(i===group?'selected':'')+'>'+sq+' · '+patrolBook[key][0]+' · '+ready+'/'+count+' ready</option>'
 }).join('')+'</select>'
}
function renderDeck(box,host,record=false){
 const flights=host.magazine?shipFlights(host):[];
 box.hidden=!flights.length;
 if(box.hidden){box.innerHTML='';box.onclick=null;return}
 const cv=flights.some(s=>s.squadron);
 let picker='',current;
 if(cv){
  const group=flights.filter(v=>v.group===host.group);
  current=group.find(v=>v.number===host.aircraft)||group.find(onRamp)||group[0];
  picker='<div class="stores">'+(host.wingName||'Air wing')+' · '+flights.length+' assigned · '+flights.filter(onRamp).length+' ready · '+flights.filter(deployed).length+' flying</div>'+
   squadronSelect(host.group,false,host)+'<select aria-label="Aircraft" data-aircraft style="width:100%">'+group.map(s=>
   '<option value="'+s.number+'" '+(s===current?'selected':'')+'>'+s.name+' · '+(s.alive?s.mode:'Lost')+'</option>').join('')+'</select>';
 }
 box.onchange=cv?e=>{
  if('wing' in e.target.dataset){host.group=+e.target.value;host.aircraft=null}
  else if('aircraft' in e.target.dataset)host.aircraft=+e.target.value;
  else return;
  renderDeck(box,host,record)
 }:null;
 const rows=flights.map((s,i)=>{
  if(cv&&current!==s)return '';
  const ready=onRamp(s),active=deployed(s);
  const status=!s.alive?'Lost':s.service?serviceText(s):s.pending?'Awaiting group launch':s.mode==='Diverted'?'Diverted':ready?'Ready':active?s.mode:'Deck closed';
  const action=ready?'Launch':active?'Command':'';
  const blocked=finished||shot?.demo;
  return '<div class="deckUnit"><small>'+(seahawk(s)?'SH-60B · ':'')+s.name+' · '+status+'</small>'+
   (s.alive?'<div>'+carriedText(s)+' · '+Math.round(s.fuel)+'% fuel</div>':'')+
   '<div class="row">'+(action?'<button class="primary" data-flight="'+i+'" '+(blocked?'disabled':'')+'>'+action+' '+s.name+'</button>':'')+
   (s.alive&&host.alive?'<button data-orders="'+i+'" '+(blocked?'disabled':'')+'>Deck orders</button>':'')+'</div></div>'
 }).join('');
 const html='<small class="mint">FLIGHT DECK</small>'+picker+
 (cv?'<button data-group-launch style="width:100%;margin-top:6px" '+(finished||shot?.demo?'disabled':'')+'>Group launch'+(host.launchQueue?.length?' · '+host.launchQueue.length+' queued':'')+'</button>':'')+rows+(record?'<div class="stores">'+magazineText(host)+'</div>':'');
 if(box.deckMarkup!==html||!box.innerHTML){box.innerHTML=html;box.deckMarkup=html}
 box.onclick=e=>{
  if(cv&&'groupLaunch' in e.target.dataset&&!finished&&!shot?.demo){
   const live=record&&resumeFile;
   if(record){resumeFile=false;$('file').close()}
   flightPanel(host);
   if(live)resume=true;
   return
  }
  const {flight,orders}=e.target.dataset;
  if(finished||shot?.demo||flight===undefined&&orders===undefined)return;
  const s=flights[Number(flight??orders)];
  if(!s?.alive)return;
  if(orders!==undefined){
   const live=record&&resumeFile;
   if(record){resumeFile=false;$('file').close()}
   patrolPanel(focus,true,host);
   if(live)resume=true;
   return
  }
  if(deployed(s))choose(s);
  else if(!launchFromDeck(s))return;
  if(cv)host.aircraft=null;
  if(record){$('file').close();if($('extra').open)$('extra').close()}
  $('locate').click()
 }
}
