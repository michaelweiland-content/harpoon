let reliefMap;
function relief(){
 if(!reliefMap){
 reliefMap=document.createElement('canvas');reliefMap.width=521;reliefMap.height=181;
 const g=reliefMap.getContext('2d'),im=g.createImageData(521,181);
 depths.forEach((z,i)=>{if(z<=0)return;const k=4*((180-Math.floor(i/521))*521+i%521),shade=Math.max(-19,Math.min(21,((depths[i-1]||z)-z)*.095)),d=clamp(z/3300);
 im.data.set([Math.max(1,22-18*d+shade*.5),Math.max(6,87-62*d+shade),Math.max(14,111-65*d+shade),174],k)});
 g.putImageData(im,0,0)
 }
 b.drawImage(reliefMap,X(-88),Y(-94),1144*S,846*S)
}
const toMap=(x,y)=>({x:cx+(x-W/2)/S,y:cy+(y-H/2)/S});
// The chart groups nearby members of the same launch. Combat and fuel always use real positions.
function chartFlights(){
 const marks=[];
 for(const s of assets.filter(deployed)){
  const mark=s.sortie&&marks.find(p=>p.members&&p.sortie===s.sortie&&p.base===s.base&&dist(s,p)<=18);
  if(!mark){marks.push(s.sortie?{kind:s.kind,sortie:s.sortie,base:s.base,members:[s],x:s.x,y:s.y}:s);continue}
  mark.members.push(s);
  mark.x+=(s.x-mark.x)/mark.members.length;
  mark.y+=(s.y-mark.y)/mark.members.length
 }
 return marks.map(p=>p.members?.length===1?p.members[0]:p)
}
function flightMembers(p){
 modal(p.sortie+' · '+p.members.length+' airborne','<p>Choose an aircraft for individual orders.</p>'+p.members.map((s,i)=>
  '<div class="row"><button id="member'+i+'">'+s.name+'</button><small>'+s.mode+(s.target?' → '+s.target.id:'')+' · '+Math.round(s.fuel)+'% fuel · '+Math.round(s.altitude)+' ft · '+weaponName(s)+' × '+stock(s)+'</small></div>').join(''));
 p.members.forEach((s,i)=>$('member'+i).onclick=()=>{choose(s);$('extra').close()})
}
function symbolPoint(s,marks=chartFlights()){
 if(!airUnit(s))return s.fix||s;
 const mark=marks.find(p=>p.members?.includes(s))||s;
 const nearby=marks.filter(v=>airUnit(v)&&pixelDist(v,mark)*S<28);
 const offset=(nearby.indexOf(mark)-(nearby.length-1)/2)*30;
 const atBase=pixelDist(mark,mark.base)*S<32;
 return atBase||offset?{x:mark.x+(atBase?(mark.base===keflavik?-36:36):0)/S,y:mark.y+offset/S}:mark
}
function home(){cx=335;cy=461;zoom=twin?3.65:4.25;chart()}
$('wide').onclick=()=>{cx=490;cy=335;zoom=1;chart()};
function zoomBy(f,x=W/2,y=H/2){let a=zoom;zoom=Math.max(1,Math.min(14,zoom*f));cx+=(x-W/2)/S*(1-a/zoom);cy+=(y-H/2)/S*(1-a/zoom);chart()}
$('home').onclick=home;$('plus').onclick=()=>zoomBy(1.3);$('minus').onclick=()=>zoomBy(1/1.3);
map.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(-e.deltaY*.002),e.offsetX,e.offsetY)};
let drag,cursor;
map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);drag={x:e.offsetX,y:e.offsetY,cx,cy}};
map.onpointermove=e=>{cursor=toMap(e.offsetX,e.offsetY);if(!drag){if(!run)draw();return}
 let dx=e.offsetX-drag.x,dy=e.offsetY-drag.y;
 if(Math.hypot(dx,dy)>4||drag.moved){drag.moved=true;cx=Math.max(0,Math.min(1000,drag.cx-dx/S));cy=Math.max(0,Math.min(660,drag.cy-dy/S));chart()}};
function cancel(){basePlot=measuring=assisting=null;plot=false;ui()}
map.onpointerup=e=>{
 if(!drag||drag.moved){drag=null;return}drag=null;
 const p=cursor=toMap(e.offsetX,e.offsetY);
 if(basePlot){plotStation(p);return}
 if(measuring){if(measuring.length===2)measuring=[];measuring.push(p);ui();return}
 if(assisting||plot){
 const s=assisting||selected;if(!commandable(s)||finished){cancel();return}
 if((s.kind!=='plane'&&s.kind!=='helo'&&!clearPath(s,p,Math.max(10,s.depth||0)))||depth(p)<=0){$('tip').textContent='Choose an open-water route with enough depth.';return}
 if(s.bingo||s.mode==='Diverted'){cancel();return}
 if(airUnit(s)&&flightMargin(s,p)<=0){$('tip').textContent='Insufficient fuel for recovery. Choose a nearer point.';return}
 if(s.kind){releaseOrder(s.target,s);s.mode='Transit';s.plan=s.draft=null}s.goal=p
 log('ORDERS',s.name+' to '+coord(p)+' · '+dist(s,p).toFixed(1)+' NM.');tone();cancel();return
 }
 const dx=e.offsetX-X(keflavik.x),dy=e.offsetY-Y(keflavik.y);
 if(!hunt&&(Math.hypot(dx,dy)<12||dx>6&&dx<126&&dy>-26&&dy<0)){basePanel();return}
 const marks=chartFlights();
 let obj=[...ships.filter(s=>s.alive),...tracks(),...marks].sort((a,b)=>pixelDist(symbolPoint(a,marks),p)-pixelDist(symbolPoint(b,marks),p))[0];
 if(obj&&pixelDist(symbolPoint(obj,marks),p)*S<27){
 if(obj.members)return flightMembers(obj);
 if(ships.includes(obj)||obj.kind)choose(obj);else{track(obj);inspect(obj)}
 }
};
function draw(){
 const g=ctx;g.drawImage(bg,0,0,W,H);
 function line(x,y,u,v,col,d=[]){g.beginPath();g.lineWidth=1.35;g.strokeStyle=col;g.setLineDash(d);g.moveTo(x,y);g.lineTo(u,v);g.stroke();g.setLineDash([])}
 function ring(x,y,r,col,fill,d=[]){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle=col;g.setLineDash(d);g.stroke();g.setLineDash([]);if(fill){g.fillStyle=fill;g.fill()}}
 function label(x,y,s,col){g.font='bold 11px Menlo,monospace';g.lineWidth=3;g.strokeStyle='#081d30';g.strokeText(s,x,y);g.lineWidth=1;g.fillStyle=col;g.fillText(s,x,y)}
 if(overlay)for(let x=0;x<W;x+=14)for(let y=0;y<H;y+=14){let w=weatherAt(toMap(x,y));g.fillStyle='rgba(142,174,207,'+w.rain*.39+')';g.fillRect(x,y,14,14);if(w.rain>.48)line(x+1,y+6,x+4,y,'#b9d4ee66')}
 if(carrier){
  line(X(gate.x),Y(447),X(gate.x),Y(477),amber,[3,3]);label(X(gate.x)+7,Y(462),'NIMITZ',amber)
 }
 if(station)supportChart(g,label);
 if(hunt)huntChart(g,line,label);
 else for(const lane of laneStatus()){
  const y=lane.y;
  line(X(239),Y(y),X(gate.x),Y(y),mint+'99',[7,5]);
  line(X(gate.x),Y(y-17),X(gate.x),Y(y+17),mint,[5,4]);
  label(X(gate.x)-31,Y(y+17)+16,twin?lane.name.toUpperCase()+' · '+lane.through+' THROUGH':'GATE ECHO',mint)
 }
 if(!hunt){ring(X(keflavik.x),Y(keflavik.y),10,mint,'#102e43');label(X(keflavik.x)-5,Y(keflavik.y)+4,'✈',mint);label(X(keflavik.x)+9,Y(keflavik.y)-12,'KEFLAVÍK · VP-8',blue)}
 for(const buoy of buoys){
 const x=X(buoy.x),y=Y(buoy.y);
 ring(x,y,4,'#dfbefc','#503463');ring(x,y,sonarReach(buoy)*S*1.54,'#d4a9fbc0',null,[2,5]);
 label(x+7,y-6,buoy.name+' · '+Math.ceil((buoy.expires-t)/60)+' min','#dfbefc')
 }
 for(const s of [...escorts(),...assets.filter(v=>v===selected&&deployed(v))].filter(operational)){
 const x=X(s.x),y=Y(s.y),r=radarReach(s)*S*1.54;
 if(s.radar&&s.offline!=='radar'){ring(x,y,r,'#55e5cb91','#49dfb10c',[6,5]);let a=t*.032-.6;g.fillStyle='#53e0bc25';g.beginPath();g.moveTo(x,y);g.arc(x,y,r,a-.48,a);g.fill();line(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,'#53e0bc90')}
 if(s===selected&&s.sonar&&(s.airframe!=='seaking'||dipping(s)))ring(x,y,sonarReach(s)*S*1.54,'#d4a9fbc0',null,[2,5]);
 if(s===selected&&s.sonar&&s.airframe!=='seaking'&&overlay){
 for(let h=0;h<360;h+=8){
 const {zones,span}=acoustic(s,h);
 for(let i=1;i<=zones;i++){
 const p=project(s,h,span*i),q=project(s,h+8,span*i);line(X(p.x),Y(p.y),X(q.x),Y(q.y),'#d6aff8ad',[4,4])
 }}
 }
 if(s===selected&&stock(s))ring(x,y,reach(s)*1.54*S,'#ffca6699',null,[7,6]);
 if(s===selected&&s.guard&&guardWeapons(s).length)ring(x,y,Math.max(...guardWeapons(s).map(guardRadius))*1.54*S,'#60bdff88',null,[2,5]);
 const dest=s.mode==='Returning'?(airUnit(s)?recoverySite(s):s.base):s.target?.fix||s.goal;
 if(dest&&s.mode!=='Patrol'){line(x,y,X(dest.x),Y(dest.y),blue,[5,4]);ring(X(dest.x),Y(dest.y),5,blue)}
 }
 for(const a of tracks()){
 const x=X(a.fix.x),y=Y(a.fix.y),col=a.lost?'#acc3d0':a.known?red:amber;
 if(a.air)label(x-10,y+28,a.helix&&a.classified&&t-a.last<45&&a.mode==='Dipping'?'HOVER':'AIR',blue);
 if(a.submerged)label(x-10,y+28,'SUB','#ccb5ff');
 for(const s of a.orders.keys())line(X(s.x),Y(s.y),x,y,amber,[6,4]);
 ring(x,y,Math.max(14,(a.error+(t-a.last)/160)*1.54*S),col+'99',col+'13',[4,4]);if(a===focus)ring(x,y,20,col+'da');
 g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle='#32292a';g.fillRect(-9,-9,18,18);g.strokeStyle=col;g.lineWidth=2;g.strokeRect(-9,-9,18,18);g.restore();label(x-3,y+4,a.known?'!':'?',col);label(x+54>W?x-48:x+18,y-14,a.id,col);
 if(a.classified||a.lost)label(x-30,y+(a.submerged||a.air?43:34),a.lost?'STALE':a.visual?hulls[a.id][1]:book[a.id][0].toUpperCase(),col)
 }
 for(let s of ships)if(s.alive){
 let x=X(s.x),y=Y(s.y),col=s.hp<70?amber:selected===s?mint:blue,r=s.escort?11:7;
 if(!operational(s))label(x+16,y+4,casualty(s),red);
 let h=s.heading*rad;line(x,y,x+Math.sin(h)*26,y-Math.cos(h)*26,col);
 if(s===selected)ring(x,y,20,mint,'#55efba15');
 g.lineWidth=2;g.strokeStyle=col;g.fillStyle='#102e43';g.fillRect(x-r,y-r*.75,r*2,r*1.5);g.strokeRect(x-r,y-r*.75,r*2,r*1.5);
 if(s.towing){const tail=project(s,s.heading+180,1);line(x,y,X(tail.x),Y(tail.y),mint,[2,2]);ring(X(tail.x),Y(tail.y),3,mint)}
 if(s.escort){line(x-6,y,x+6,y,col);line(x,y-5,x,y+5,col);label(x-40,y+(s.capital||s.id==='F88'||s.id==='FFG-40'?-24:34),s.name.toUpperCase(),col)}
 else if(s===selected||s.hp<95)label(x-30,y+23,s.name,col);
 }
 const marks=chartFlights();
 for(const mark of marks){
 const p=mark.members?(mark.members.includes(selected)?selected:mark.members[0]):mark;
 const point=symbolPoint(mark,marks),x=X(point.x),y=Y(point.y);if(point!==mark)line(x,y,X(mark.x),Y(mark.y),'#ccb5ffaa');if(p===selected){ring(x,y,19,mint,'#55efba15');line(x,y,x+24*Math.sin(p.heading*rad),y-24*Math.cos(p.heading*rad),mint)}else if(p.mode==='Transit'||p.mode==='Attack')line(x,y,X(p.goal.x),Y(p.goal.y),'#c3affdaa',[3,6]);
 ring(x,y,9,'#ccb5ff','#17213b');label(x-4,y+4,p.kind==='sub'?'S':p.kind==='helo'?'H':'✈','#decfff');label(x+13,y+4,mark.members?mark.sortie+' ×'+mark.members.length+(p===selected?' · '+p.name:''):p.name+(casualty(p)?' · '+casualty(p):'')+(p.target?' → '+p.target.id:''),'#decfff')
 }
 for(let r of rounds){if(r.weapon?.type==='subAttack'&&!r.detected)continue;let col=r.ours?mint:red;line(X(r.x),Y(r.y),X((r.end||r.to.fix||r.to).x),Y((r.end||r.to.fix||r.to).y),col,[3,5]);ring(X(r.x),Y(r.y),4,col,col)}
 if(measuring?.length){
 const [p,q=cursor]=measuring,x=X(p.x),y=Y(p.y);ring(x,y,4,amber);
 if(q){line(x,y,X(q.x),Y(q.y),amber);ring(X(q.x),Y(q.y),4,amber);label(Math.min(W-220,(x+X(q.x))/2),Math.max(20,(y+Y(q.y))/2-8),dist(p,q).toFixed(1)+' NM · '+course(bearing(p,q))+' · '+(dist(p,q)/Math.max(1,selected.speed)).toFixed(1)+' h',amber)}
 }
 const q=cursor||selected;
 label(W-180,H-15,coord(q)+'  '+(depth(q)>0?depth(q)+' m':'LAND'),blue);
 const n=zoom<2?50:zoom<6?10:5,x=W-31-n*S*1.54;line(x,H-37,W-31,H-37,'#cfe9ff');label(x,H-43,n+' NM','#cee7f1');
}
function weaponOptions(s){
 return mounts(s).map((w,i)=>`<option value="${i}" ${s.mount===i?'selected':''} ${!w.max?'disabled':''}>${w.name} · ${w.max?s[w.store]+'/'+w.max+' · '+w.radius+' NM'+(s.banks&&waitForMount(s,w)?' · '+mountState(s,w):''):'not fitted'}</option>`).join('')
}
const allUnits=()=>[...ships,...assets];
function unitRef(s){
 if(!s.kind)return s;
 const ref=refs.find(v=>v.id===aircraftType(s));
 return hunt||s.kind==='sub'||seahawk(s)||s.squadron?{...ref,flight:s}:ref
}
$('unitPicker').onchange=e=>{choose(allUnits()[+e.target.value]);e.target.blur()};
$('shipInfo').onclick=$('profile').onclick=()=>inspect(unitRef(selected));
$('locate').onclick=()=>{cx=selected.x;cy=selected.y;chart();draw()};
function choose(s){
 if(!s?.alive||s.service||s.mode==='Diverted')return;
 selected=s;matchWeapon(s,focus);plot=false;basePlot=assisting=measuring=null;
 const key=aircraftType(s)||s.id;
 $('unitPicker').innerHTML=allUnits().map((u,i)=>'<option value="'+i+'" '+(u===s?'selected':'')+(u.alive?'':' disabled')+'>'+u.name+'</option>').join('');
 $('nameplate').textContent=s.name;
 $('klass').textContent=s.kind?patrolBook[key][1]:s.type+'  ·  '+s.id;
 $('profile').innerHTML=photos[key]?'<img class="'+(key==='FFG-36'?'usPhoto':key==='sub'?'subPhoto':'')+'" alt="'+s.name+'" src="'+photos[key]+'">':illustration(key);
 $('headingOrder').value=Math.round(s.steer??s.heading)%360;
 $('throttle').min=s.kind?patrolLimits[key][0]:0;
 $('throttle').max=s.kind?patrolLimits[key][1]:book[key][4];
 $('throttle').value=s.kind?s.cruise:s.requested;
 document.querySelector('aside').scrollTop=0;ui()
}
function recall(s){
 if(!commandable(s)||parked(s))return;
 releaseOrder(s.target,s);
 if(s.kind==='sub'){s.mode='Formation';s.loiter=false;s.cruise=s.normal;s.goal={x:formation.x+33,y:formation.y+14}}
 else {s.mode='Returning';s.cruise=s.normal}
 log('PATROL',s.name+' recalled.')
}
$('steerGo').onclick=()=>{
 const s=selected,h=$('headingOrder');
 if(!s.kind||s.mode==='Ready'||finished||!h.reportValidity())return;
 releaseOrder(s.target,s);s.mode='Steering';s.steer=+h.value;s.loiter=false;
 if(!s.cruise)s.cruise=s.normal;
 s.goal=project(s,s.steer,5);cancel();log('HELM',s.name+' steering '+course(s.steer))
};
$('hold').onclick=()=>{
 const s=selected;if(!s.kind||s.mode==='Ready'||finished)return;
 releaseOrder(s.target,s);s.mode='Patrol';s.goal={x:s.x,y:s.y};s.loiter=false;
 if(s.kind!=='plane')s.cruise=0;
 cancel();log('HELM',s.name+(s.kind==='plane'?' orbiting.':' holding position.'))
};
function setCruise(s,value){
 if(s.mode==='Formation'){s.mode='Patrol';s.goal={x:s.x,y:s.y}}
 s.cruise=value;s.loiter=true
}
$('level').oninput=e=>{selected.level=+e.target.value;ui()};
for(const key of ['esm','mad'])$(key).onclick=()=>{
 if(!seahawk(selected)||!commandable(selected)||finished)return;
 selected[key]=!selected[key];ui()
};
$('cap').onclick=()=>{if(selected.airframe==='tomcat'){selected.cap=!selected.cap;ui()}};
function track(a){if(t-a.last<=1200&&a.alive){focus=a;matchWeapon(selected,a)}ui()}
$('contactPick').onchange=e=>{const a=tracks().find(a=>a.id===e.target.value);if(a)track(a);e.target.blur()};
function targetMenu(){
 const list=tracks(),picker=$('contactPick');
 const summary=list.map(a=>a.id+' · '+statusText(a)+' · '+(a.air?a.classified?book[a.id][0]:'Air':a.submerged?a.classified?boats[a.id].cls:'Sub':a.classified?book[a.id][0]:'Surface'));
 const key=summary.join('|');
 if(picker.dataset.key!==key){
  picker.innerHTML=list.map((a,i)=>'<option value="'+a.id+'">'+summary[i]+'</option>').join('')||'<option>No contacts</option>';
  picker.dataset.key=key;picker.disabled=!list.length
 }
 if(focus)picker.value=focus.id
}
function setSpeed(x){speed=x;document.querySelectorAll('[data-speed]').forEach(e=>e.classList.toggle('active',+e.dataset.speed===x))}
function play(){if(finished||shot?.demo)return;unlock();run=!run;if(run&&!started){started=true;tone(440);tone(660,.25,.12);say(hunt?'Search underway.':'Convoy underway. Unidentified contact, northeast.')}ui()}
$('play').onclick=play;document.querySelectorAll('[data-speed]').forEach(e=>e.onclick=()=>{setSpeed(+e.dataset.speed);ui()});
$('course').onclick=()=>{const was=plot;cancel();plot=!was;ui()};
$('follow').onclick=()=>{if(selected.kind){recall(selected);cancel();return}selected.goal=null;selected.manual=false;selected.requested=15;$('throttle').value=15;cancel();log('ORDERS',selected.name+' returning to formation.')};
$('throttle').oninput=e=>{if(selected.kind){setCruise(selected,+e.target.value);ui();return}selected.requested=+e.target.value;selected.manual=true;ui()};
$('autoSpeed').onclick=()=>{if(selected.kind){selected.cruise=selected.normal;selected.loiter=false;ui();return}selected.manual=false;selected.requested=15;$('throttle').value=15;ui()};
$('mount').onchange=e=>{selected.mount=+e.target.value;e.target.blur();ui()};
$('measure').onclick=()=>{let was=measuring;cancel();if(!was)measuring=[];ui()};
$('weather').onclick=()=>{overlay=!overlay;ui()};
for(let [id,k] of [['scan','radar'],['sonar','sonar'],['defend','guard']])$(id).onclick=()=>{unlock();if(id==="sonar"&&buoyCarrier(selected)){dropBuoy(selected);return}selected[k]=!selected[k];tone(600,.18,0,selected[k]?1100:330);log('ORDERS',selected.name+' · '+k+' '+(selected[k]?'on':'off'));ui()};
$('fire').onclick=()=>{
 if(!commandable(selected))return;
 if(selected.kind){
  if($('fire').disabled)return;
  unlock();cancel();
  if(selected.target){log('ORDERS',selected.name+' attack cancelled.');releaseOrder(selected.target,selected)}
  else patrolAttack(selected,focus);
  ui();return
 }
 if(shot?.demo||finished||!focus?.alive||inFlight(selected,focus)||!selected.escort)return;
 unlock();cancel();
 if(focus.orders.has(selected)){log('ORDERS',selected.name+' cancelled on '+focus.id,amber);releaseOrder(focus,selected)}
 else if(canFire())launch(selected,focus);
 else if(stock(selected)&&compatible(selected,focus)){focus.orders.set(selected,selected.mount);tone(660,.2);log('ORDERS',selected.name+' waiting for a fresh hostile track in range.',amber)}
 ui()
};
const statusText=a=>a.departed?'Departed':!a.alive?a.air?'Destroyed':'Sunk':a.lost?'Stale':a.known?'Hostile':'Unknown';
function trackData(a){return '<p>Last fix '+stamp(a.last)+' UTC · '+coord(a.fix)+' · uncertainty ±'+(a.error+(t-a.last)/160).toFixed(1)+' NM'+(a.channel?' · '+a.channel:'')+(a.hp<100?' · Damage observed':'')+'</p>'}
function ui(){
 for(const v of assets)if(v.mode==='Ready'&&v.plan&&['cruise','level','mount','radar'].some(k=>v[k]!==v.plan[k]))v.plan=null;
 if(!run&&W)draw();if(shot&&!shot.demo&&!run)$('phase').textContent='Paused · Space';
 targetMenu();defenceUI(selected);
 const s=selected,a=focus,patrol=!!s.kind,armed=s.escort||patrol;
 renderDeck($('flightDeck'),s);
 $('help').textContent='Briefing · '+challenge.name;
 $('clock').textContent=stamp();$('date').textContent=t>=64800?'15 OCT 1986':'14 OCT 1986';
 $('play').textContent=run?'Ⅱ Pause':started?'▶ Resume':'▶ Start';$('status').textContent=run?'● '+speed+'×':finished?'Complete':'Ⅱ Paused';$('status').className=run?'mint':'amber';$('play').disabled=finished||!!shot?.demo;
 $('state').textContent=casualty(s)|| (s.evading>t?'Evading':patrol?s.mode:s.goal?'Independent':s.manual?'Manual speed':s.escort?'Formation':'Convoy');
 const sub=s.kind==='sub',plane=s.kind==='plane',units=sub?' m':' ft';
 $('steer').hidden=!patrol||s.mode==='Ready';
 $('hold').textContent=plane?'Orbit':'Hold';
 $('headingOrder').disabled=$('steerGo').disabled=$('hold').disabled=finished||!s.alive;
 $('cap').hidden=s.airframe!=='tomcat';
 $('cap').disabled=finished||!commandable(s)||s.bingo||s.mode==='Returning';
 $('cap').textContent=s.cap?'Auto intercept on':'Auto intercept off';
 $('cap').classList.toggle('active',!!s.cap);
 $('hawkSensors').hidden=!seahawk(s);
 if(seahawk(s)){
  for(const k of ['esm','mad']){
   $(k).disabled=finished||!commandable(s);
   $(k).classList.toggle('active',s[k]);
   $(k).textContent=k.toUpperCase()+(s[k]?' on':' off')
  }
  $('hawkNote').textContent='SH-60B · '+s.base.name+' · '+(s.mad&&deployed(s)&&s.altitude>1000?'Above MAD search height':'LAMPS III')
 }
 $('vertical').hidden=!patrol;$('repair').hidden=airUnit(s);
 $('follow').textContent=patrol&&!sub?'↩ Recall':'⊕ Formation';
 $('course').textContent=s.mode==='Ready'?'Launch to point':'↗ Set course';
 $('patrolAttack').hidden=patrol;
 if(patrol){
  $('vertical').querySelector('label').textContent=sub?'Depth':'Altitude';
  const level=$('level');
  level.min=patrolLimits[aircraftType(s)][2];level.max=verticalLimit(s);level.step=patrolLimits[aircraftType(s)][4];level.value=s.level;
  $('levelOrder').textContent=level.value+units;
  $('throttle').value=s.cruise
 }
 const data=patrol?[['Course',course(s.heading)+' · '+s.speed.toFixed(1)+' kt'],[sub?'Depth':'Altitude',Math.round(sub?s.depth:s.altitude)+units],[sub?'Propulsion':'Fuel',sub?'Nuclear':Math.round(s.fuel)+'%'],['Orders',s.target?.id||s.sortie||s.mode]]:[['Course',course(s.heading)+' · '+s.speed.toFixed(1)+' kt'],['Hull / fuel',Math.ceil(s.hp)+'% / '+Math.round(s.fuel)+'%'],...(s.escort?[[weaponName(s),stock(s)+' / '+loadout(s).max],['Guard',guardWeapons(s).map(m=>s[m.store]+(m.type==='ciws'?' rds':' SAM')).join(' · ')||'Empty']]:[])];
 $('stats').innerHTML=data.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('');
 $('fuelReadout').hidden=!airUnit(s);
 if(airUnit(s)){
  $('fuelReadout').textContent=flightFit(s).name+' · '+carriedText(s)+' · '+flightFuelText(s);
  $('fuelReadout').classList.toggle('alertFuel',!!(s.warned||s.bingo))
 }
 $('knots').textContent=(patrol?s.cruise:s.manual||s.goal?s.requested:15)+' kt';
 $('helm').querySelector('label').textContent='Speed';$('autoSpeed').classList.toggle('active',patrol?s.normal===s.cruise:!s.manual);
 $('autoSpeed').disabled=$('throttle').disabled=finished;
 $('level').disabled=finished;$('mountRow').hidden=!armed;$('mount').disabled=finished||lockedFlight(s)||airUnit(s)&&(!flightFit(s).ammo||!flightFit(s).aswAmmo);
 if(armed){const key=[aircraftType(s)||s.id,s.mount,...mounts(s).map(m=>s[m.store]+'-'+waitForMount(s,m))].join('/');if($('mount').dataset.last!==key){$('mount').innerHTML=weaponOptions(s);$('mount').dataset.last=key}}

 for(let id of ['course','follow','scan','sonar','defend','fire'])$(id).disabled=!s.escort||finished;
 $('repair').classList.toggle('amber',s.hp<100);
 for(let [id,k,name] of [['scan','radar','Radar'],['sonar','sonar','Sonar'],['defend','guard','Guard']]){
 let on=operational(s)&&s[k]&&s.offline!==k&&(!s.escort||k!=='guard'||guardWeapons(s).length);$(id).classList.toggle('active',!!on);$(id).textContent=name+(s.offline===k?' out':on?' on':' off')
 }
 $('defend').hidden=patrol;
 if(s.capital){$('sonar').disabled=true;$('sonar').textContent='Screen sonar'}
 if(patrol){
  $('course').disabled=finished;
  $('follow').disabled=finished||['Ready','Returning'].includes(s.mode);
  $('scan').disabled=finished||sub&&s.depth>0;
  if(sub&&s.depth>0)$('scan').textContent='Surface for radar';
  $('sonar').disabled=finished||s.kind==='helo'&&!seahawk(s)||buoyCarrier(s)&&(!s.buoys||!s.altitude||depth(s)<=0);
  if(jet(s)&&!buoyCarrier(s)){$('sonar').disabled=true;$('sonar').textContent='No sonar'}
  if(s.kind==='helo')$('sonar').textContent=hunt?'Radar patrol':'No sonar';
  if(s.airframe==='seaking'){
   $('sonar').disabled=finished||!deployed(s);
   $('sonar').textContent=s.sonar?dipping(s)?'Dipping · on':'Dip armed':'Dip sonar'
  }
  if(buoyCarrier(s))$('sonar').textContent='Drop buoy · '+s.buoys
 }
 $('course').classList.toggle('active',plot);$('measure').classList.toggle('active',!!measuring);$('weather').classList.toggle('active',overlay);
 $('tip').hidden=!(plot||assisting||measuring);$('tip').textContent=(plot?'Choose an open-water waypoint':assisting?'Assign '+assisting.name+' a patrol point':'Click two positions for distance, bearing and ETA')+' · Esc cancels';
 if(basePlot){$('tip').hidden=false;$('tip').textContent='Plot a patrol station for '+basePlot.name+' · Esc cancels'}
 $('baseOps').hidden=$('baseRoster').hidden=hunt;
 $('baseRoster').textContent='✈ Keflavík · '+baseSummary(keflavik);
 $('trackLink').disabled=!a;
 $('trackLink').innerHTML=a?'<span class="tag '+(a.known?'danger':'amber')+'">◇ '+a.id+' · '+statusText(a)+'</span><b>'+classText(a)+'</b><span class="read">'+dist(s,a.fix).toFixed(1)+' NM · report ↗</span>':'<span class=tag>Watch · scanning</span><b>No current tracks</b>';
 $('trackLink').onclick=()=>a&&inspect(a);
 const cancelTarget=s.target||(a?.orders.has(s)?a:null);
 const airborne=inFlight(s,a),busy=s.mode==='Returning'||s.mode==='Diverted',old=a&&(a.lost||t-a.last>720);
 const mismatch=armed&&a&&!compatible(s,a);
 const role=(s.squadron||hunt&&s.kind)&&loadout(s).type==='support'?'Support aircraft':s.airframe==='tomcat'||s.id==='CVN-68'?'Air targets only':['intruder','corsair'].includes(s.airframe)?'Surface targets only':['seaking','viking'].includes(s.airframe)?'ASW only':'';
 const block=!armed?'Select an armed unit':busy?'Returning':!a?'No contacts':airborne?'Weapon in flight':old?'Stale track':airUnit(s)&&!mismatch&&!canReachTrack(s,a)?'Insufficient fuel':mismatch?role|| (seahawk(s)?'ASW only':airUnit(s)&&!a.air&&!stock(s,1-s.mount)?onRamp(s)?'Change loadout':'Recall to rearm':a.air?'Select an air-defence escort':a.submerged?'Select ASW torpedo':'Select surface weapon'):!stock(s)?(airUnit(s)&&(s.kind==='helo'||!s.ammo&&!s.aswAmmo)?'Out of weapons':'Choose another weapon'):'';
 $('fire').disabled=finished||!!shot?.demo||(!cancelTarget&&!!block);
 $('fire').classList.toggle('primary',!$('fire').disabled&&!cancelTarget&&(patrol||!!canFire()));
 $('fire').textContent=cancelTarget?'Cancel '+cancelTarget.id+'   [A]':block||((s.mode==='Ready'?'Launch & attack ':'Attack ')+a.id+'   [A]');
 const message=finished?'Mission complete':!armed?'Select Damage to manage repairs.':busy?'Returning at cruise speed.':!a?'Advance time or send a patrol.':old?'Waiting for a fresh contact.':mismatch?role|| (seahawk(s)?'Select a submarine contact.':airUnit(s)&&!stock(s,1-s.mount)?'Change loadout in Launch / Patrols after landing.':'Choose a compatible weapon.'):!a.known?'Awaiting hostile identification.':s.mode==='Loiter'?'Loitering · awaiting orders.':patrol?'Closes on the reported fix.':canFire()?'In range · fire now':'Queue a shot and set course to close.';
 $('aim').textContent=[assignments(a),armed&&s.banks&&waitForMount(s,loadout(s))?mountState(s,loadout(s)):cancelTarget?'':message].filter(Boolean).join(' · ');
 const roster=allUnits();
 for(const option of $('unitPicker').options){
  const u=roster[+option.value];option.disabled=!u.alive;
  option.hidden=!u.alive||parked(u)&&u!==selected
 }
 if(s.kind==='helo'&&s.mode==='Ready'&&!s.alive)$('aim').textContent='Flight unavailable.';
 if(s.bingo||s.mode==='Diverted')for(const id of ['course','steerGo','hold','autoSpeed','throttle','level','follow'])$(id).disabled=true;
 if(!commandable(s))for(const id of ['course','follow','fire','mount','scan','sonar','throttle','level','defend','autoSpeed','hold','steerGo','headingOrder'])$(id).disabled=true;
 $('count').textContent=twin?laneStatus().map(g=>g.name+' '+g.alive+'/3').join(' · '):merchants().length+' / 3 merchants';
 const w=weatherAt(s);
 $('mission').querySelector('p').textContent=overlay?'Sea '+w.sea.toFixed(1)+' · Wind '+Math.round(w.wind)+' kt · Visibility '+w.vis.toFixed(1)+' NM':twin?'2 each by 15:00 · '+laneStatus().map(g=>g.name+' '+(g.through>=2?'✓':g.through+'/2')).join(' · '):'Escort two merchants through Gate Echo.';
 $('advice').textContent=s.hp<100?'Check Damage for fire and flooding.':'Speed overrides formation pace. Auto restores it. A queued order keeps its original weapon until cancelled.';
 if(patrol)$('advice').textContent=s.mode==='Loiter'?'On station awaiting orders. Recall to recover or assign a new patrol. Bingo fuel triggers automatic recovery.':s.mode==='Steering'?'Steering '+course(s.steer)+' true. Set course to replace this heading with a waypoint.':sub?'Surface to use radar. Sonar can listen while submerged.':plane?'Fly over water to drop a listening buoy. Each lasts one simulated hour.':'The Lynx uses Seaspray radar. Recall returns it to '+s.base.name+'.';
 if(jet(s))$('advice').textContent=s.airframe==='tomcat'?'Auto intercept engages confirmed air contacts within range. Recall to Nimitz.':s.airframe==='intruder'?'Use Harpoon on surface tracks. Recall to Nimitz.':'Drop buoys for sonar contact. Use Mk 46 on submarines. Recall to Nimitz.';
 $('demo').disabled=finished||!!shot||(s.squadron||hunt&&s.kind)&&loadout(s).type==='support';
 if(s.squadron&&!s.bingo){
  const tips={hawkeye:'Climb for wider coverage. Radar tracks air and surface contacts.',prowler:'Passive surveillance reports surface radar bearings in the log.',tanker:'Automatically refuels nearby CVW-8 fixed-wing aircraft below 65% fuel within 2 NM. Keeps a return reserve.',corsair:'Assign a surface track for a close Mk 82 bomb run.',seaking:'Enable Dip sonar. Hover over water at 100 ft or below to listen.'};
  if(tips[s.airframe])$('advice').textContent=tips[s.airframe]
 }
 if(seahawk(s)&&!s.bingo&&s.mode!=='Loiter')$('advice').textContent='Drop buoys over water. MAD gives low-altitude cues. ESM reports radar bearings in the log. Recall to '+s.base.name+'.';
 if(hunt)huntStatus();
 if(!commandable(s)){
  $('fire').textContent=casualty(s)||'Unavailable';
  $('aim').textContent=s.hp<35?'Out of action for this exercise.':'Orders suspended until fire and flooding are contained.';
  $('advice').textContent='Open Damage to assign crew priorities.'
 }
 $('turns').textContent=assets.filter(v=>v.service).map(v=>v.name+' · '+serviceText(v)).join('\n');
 if(flagshipId&&!overlay){
  const f=flagship();
  const status=(station?'Iowa '+Math.floor(supportSeconds/60)+'/10 min · ':'')+(carrier?'Nimitz '+(f.x>=gate.x&&Math.abs(f.y-462)<15?'✓':dist(f,gate).toFixed(1)+' NM to gate'):'Iowa '+Math.ceil(f.hp)+'% · '+destroyedShips()+'/2 sunk');
  $('mission').querySelector('p').textContent+=' · '+status
 }
 allUnits().forEach((v,i)=>{let e=$('v'+i);if(!e){e=document.createElement('button');e.id='v'+i;e.onclick=()=>choose(allUnits()[i]);$('fleet').append(e)}
 e.hidden=!deployed(v);e.className=v===s?'active':'';e.disabled=!v.alive;e.innerHTML='<b class=blue>'+(v.kind==='sub'?'◉':v.kind?'✈':v.escort?'⊞':'□')+'</b>'+v.name+(twin&&v.lane!=null?' · '+lanes[v.lane].name[0]:'')+'<span class="fill '+(v.hp<100?'amber':'dim')+'" style="text-align:right">'+(casualty(v)?casualty(v):v.hp<100?Math.ceil(v.hp)+'%':v.evading>t?'Evading':v.mode||v.id)+'</span>'})
}
let resume=false;
function modal(title,body){
 if(!$('extra').open){resume=run;run=false;ui();$('extra').showModal()}
 $('extraTitle').textContent=title;$('extraBody').innerHTML=body
}
$('done').onclick=()=>$('extra').close();
$('extra').onclose=()=>{if(resume&&!finished&&!document.hidden)run=true;ui()};
function patrolPanel(target=focus,keepMount=false,host=null,group=host?.group??-1){
 const filterWing=host?shipFlights(host).some(s=>s.squadron):carrier;
 const included=v=>(!host||v.base===host)&&(!filterWing||(v.group??-1)===group);
 const reopen=(a=target,keep=false)=>patrolPanel(a,keep,host,group);
 const available=tracks();
 if(!available.includes(target))target=available[0];
 if(!keepMount)for(const s of assets)if(included(s)&&commandable(s)&&deployed(s))matchWeapon(s,target);
 const options=available.map(a=>'<option value="'+a.id+'" '+(target===a?'selected':'')+'>'+a.id+' · '+statusText(a)+' · '+classText(a)+'</option>').join('');
 modal(host?host.name+' · Flight deck':'Launch & patrol operations',`${filterWing?squadronSelect(group,!host,host||flagship()):''}<div class="row patrolTarget"><label for="patrolTarget">Target</label><select id="patrolTarget" ${options?'':'disabled'}>${options||'<option>No contacts</option>'}</select></div>
 <div class="stores">${(host?[host]:[...ships.filter(v=>v.magazine),...(hunt?[]:[keflavik])]).map(magazineText).join('<br>')}</div>
 <small>Open Loadout before launch. Recovery reloads the same fit. Close this panel and run the clock to continue. Spares exclude loads already reserved.</small>
 <p id="patrolHint">${assignments(target)||'Multiple units can attack one track. Each unit fires once on a fresh, confirmed hostile fix.'}</p>`+
 assets.map((s,i)=>{
 if(!included(s))return '';
 if(!commandable(s))return '<div class="asset"><b>'+s.name+'</b> · <span class="amber">'+(casualty(s)||flightFuelText(s))+'</span></div>';
 const [low,high,minZ,,step]=patrolLimits[aircraftType(s)],sub=s.kind==='sub',unit=sub?'m':'ft';
 const action=loadout(s).type==='support'?'Support aircraft':jet(s)&&target&&!compatible(s,target)&&!s.target?'Wrong target type':seahawk(s)&&target&&!target.submerged&&!s.target?'ASW only':s.target?'Cancel '+s.target.id:inFlight(s,target)?'In flight':!stock(s)?airUnit(s)&&onRamp(s)?'Change loadout':'Empty':target&&compatible(s,target)&&!canReachTrack(s,target)?'Fuel limit':target&&!compatible(s,target)?airUnit(s)&&!stock(s,1-s.mount)?onRamp(s)?'Change loadout':'Recall to rearm':'Change weapon':target?(s.mode==='Ready'?'Launch & attack ':'Attack ')+target.id:'Attack';
 return `<div class="asset"><div class=row><button class=patrolPhoto id="photo${i}" title="View recognition file"><img alt="${s.name}" src="${photos[aircraftType(s)]}"></button><b>${s.name} · ${sub?'Submarine':shipBased(s)?s.base.name:'VP-8 · Keflavík'}</b><small class=mint>${s.mode} ${s.target?.id||''} · ${sub?(hunt?'Victor I · Nuclear':'S48 · Nuclear'):Math.round(s.fuel)+'% fuel'}</small></div>
 ${sub?'':fitPanel(s)}
 <div class="motion">
 <label>Speed <output id="speedValue${i}">${s.cruise} kt</output><input aria-label="${s.name} speed" type=range id="speed${i}" min="${low}" max="${high}" value="${s.cruise}"></label>
 <label>${sub?'Depth':'Altitude'} <output id="levelValue${i}">${s.level} ${unit}</output><input aria-label="${s.name} ${sub?'depth':'altitude'}" type=range id="level${i}" min="${minZ}" max="${verticalLimit(s)}" step="${step}" value="${s.level}"></label>
 <label>Weapon<select aria-label="${s.name} weapon" id="weapon${i}">${weaponOptions(s)}</select></label>
 </div>
 <div class="motionStatus">${!sub?flightFuelText(s)+'<br>':''}Now · ${Math.round(s.speed)} kt · ${Math.round(sub?s.depth:s.altitude)} ${unit} ${target?' · '+dist(s,target.fix).toFixed(1)+' NM to track':''} ${s.target?' · Assigned '+loadout(s,orderSlot(s,s.target)).name:''}</div>
 <div class=row><button class="${s.target?'amber':'primary'}" id="strike${i}">${action}</button><button id="command${i}">${s.mode==='Ready'?'Preflight':'Command'}</button><button id="send${i}">${s.mode==='Ready'?'Launch to point':'Set course'} ↗</button><button id="back${i}">${sub?'Formation':'Recall'}</button><button id=defaults${i}>Reset controls</button></div></div>`
 }).join('')+'<small>Orders apply on deployment. Aircraft loiter after firing. Bingo fuel starts automatic recovery at normal cruise. Shot limits are scenario values. Change helicopter loadouts on their own flight decks. Queued attacks retain their chosen weapon.</small>');
 if(filterWing&&group>=0){
  const button=document.createElement('button');
  button.textContent='Group launch';
  button.disabled=finished||!!shot?.demo;
  button.onclick=()=>{const deck=host||flagship();deck.group=group;flightPanel(deck)};
  $('extra').querySelector('[data-wing]').after(button)
 }
 if(filterWing)$('extra').querySelector('[data-wing]').onchange=e=>{
  const next=+e.target.value;
  if(host){host.group=next;host.aircraft=null}
  patrolPanel(target,true,host,next)
 };
 $('patrolTarget').onchange=e=>reopen(available.find(a=>a.id===e.target.value));
 assets.forEach((s,i)=>{
 if(!included(s)||!commandable(s))return;
 if(airUnit(s))bindFits(s,()=>reopen(target,true));
 $('photo'+i).onclick=()=>inspect(unitRef(s));
 const configure=()=>{
 $('speedValue'+i).textContent=s.cruise+' kt';
 $('levelValue'+i).textContent=s.level+(s.kind==='sub'?' m':' ft');
 };
 $('speed'+i).oninput=e=>{setCruise(s,+e.target.value);configure()};
 $('level'+i).oninput=e=>{s.level=+e.target.value;configure()};
 $('weapon'+i).onchange=e=>{s.mount=+e.target.value;reopen(target,true)};
 $('defaults'+i).onclick=()=>{s.cruise=s.normal;s.level=defaultLevel(s);s.loiter=false;s.mount=airUnit(s)&&!seahawk(s)&&!s.ammo&&s.aswAmmo?aswSlot(s):0;reopen(target)};
 for(const key of ['speed','level','weapon','defaults'])$(key+i).disabled=finished;
 if(airUnit(s)&&(!flightFit(s).ammo||!flightFit(s).aswAmmo))$('weapon'+i).disabled=true;
 if(lockedFlight(s))$('weapon'+i).disabled=$('defaults'+i).disabled=true;
 $('strike'+i).disabled=finished||!!shot?.demo||(!s.target&&(!target||!compatible(s,target)||!canReachTrack(s,target)||inFlight(s,target)||target.lost||!stock(s)||s.mode==='Returning'||t-target.last>720));
 $('strike'+i).onclick=()=>{
  unlock();cancel();
  if(s.target){log('ORDERS',s.name+' attack cancelled.');releaseOrder(s.target,s);reopen(target);return}
  patrolAttack(s,target);tone(660,.2);$('extra').close();ui()
 };
 if(s.mode==='Ready'){
  const launchNow=document.createElement('button');
  launchNow.id='launchNow'+i;launchNow.textContent='Launch now';launchNow.disabled=finished;
  $('send'+i).before(launchNow);
  launchNow.onclick=()=>{
   if(finished||!commandable(s)||s.mode!=='Ready')return;
   if(shipBased(s)){launchFromDeck(s);$('extra').close();return}
   const weapon=s.mount;choose(s);s.mount=weapon;
   if(!s.cruise)s.cruise=s.normal;s.goal=screenPoint(s);s.mode='Transit';s.draft=s.plan=null;
   log('PATROL',s.name+' launched · convoy patrol. Set course to redirect.',mint);
   $('extra').close();ui()
  }
 }
 $('command'+i).onclick=()=>{const m=s.mount;choose(s);s.mount=m;ui();$('extra').close()};
 $('command'+i).disabled=!s.alive;
 $('send'+i).disabled=finished;$('back'+i).disabled=s.mode==='Ready'||finished||s.mode==='Returning';
 $('send'+i).onclick=()=>{const m=s.mount;choose(s);s.mount=m;assisting=s;$('extra').close();ui()};
 $('back'+i).onclick=()=>{recall(s);reopen(target)};
 if(s.bingo)for(const key of ['speed','level','defaults','send'])$(key+i).disabled=true;
 if(s.mode==='Ready'&&s.kind==='plane'&&flightMargin(s,screenPoint(s),s.cruise||s.normal)<=0)$('launchNow'+i).disabled=true;

 });

}
$('ops').onclick=$('patrolAttack').onclick=()=>patrolPanel();
function repairPanel(){
 let s=selected;
 modal('Damage control · '+s.name,'<div class=spec>'+[['Hull',s.hp],['Fire',s.fire],['Flooding',s.water]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v.toFixed(1)+'%</b></div>').join('')+'</div><p>'+(!operational(s)?s.hp<35?'Disabled for this exercise. Crew working to keep the vessel afloat.':'Orders suspended until fire and flooding are contained.':(s.hp<65?'Reduced propulsion. ':'Normal propulsion. ')+(s.offline?'Radar damaged.':''))+'</p><p>Fire and flooding erode remaining hull strength. Crew priorities change how quickly each is contained. Hull damage persists through the crossing.</p><div class=row>'+['auto','fire','water'].map((k,i)=>'<button class="'+(s.repair===k?'active':'')+'" id="'+k+'Priority">'+['Balanced','Fight fire','Pump water'][i]+'</button>').join('')+'</div>');
 for(let k of ['auto','fire','water'])$(k+'Priority').onclick=()=>{s.repair=k;repairPanel()}
}
$('repair').onclick=repairPanel;
function oceanPanel(){
 modal('Ocean station · '+selected.name,'<div class=row><small id=station></small><label>Section bearing <input type=range id=az min=0 max=359 value=90> <b id=degrees></b></label></div><canvas id=section width=1400 height=590></canvas><p id=hydro></p><p class=dim>Gold bands indicate possible convergence in deep water. The curves illustrate sound paths. They are not a ray trace. The temperature profile ends at the last available observation or 1,500 m.</p><small>Regional data · <a href="https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.html" target="_blank">NOAA ETOPO1</a> · <a href="https://www.ncei.noaa.gov/access/world-ocean-atlas-2023/" target="_blank">World Ocean Atlas 2023</a> · October climatology</small>');
 const p=selected,col=column(p),w=weatherAt(p);
 $('station').textContent=coord(p)+' · '+depth(p)+' m · '+Math.round(w.wind)+' kt wind';
 const paint=()=>{
 let h=+$('az').value,ac=acoustic(p,h),g=$('section').getContext('2d');
 $('degrees').textContent=course(h);g.setTransform(2,0,0,2,0,0);g.fillStyle='#061726';g.fillRect(0,0,700,295);
 const zmax=Math.max(3000,depth(p)+150),Y=z=>42+z/zmax*214,L=n=>60+n*6.45;
 g.font='11px Menlo,monospace';g.fillStyle=blue;g.fillText('SEABED SECTION  /  NM',60,21);g.fillText('TEMPERATURE °C',557,21);
 let gradient=g.createLinearGradient(0,42,0,256);gradient.addColorStop(0,'#185271');gradient.addColorStop(1,'#0a1c33');g.fillStyle=gradient;g.fillRect(60,42,460,214);
 for(let z=0;z<=zmax;z+=500){g.fillStyle='#9bb9cf';g.fillText(z+' m',5,Y(z)+3);g.fillStyle='#94c4e42b';g.fillRect(60,Y(z),618,1)}
 for(let n=0;n<=70;n+=10){g.fillStyle='#9bb9cf';g.fillText(n,L(n),278);g.fillStyle='#94c4e41f';g.fillRect(L(n),42,1,214)}
 g.fillStyle=mint;g.fillRect(60,Y(col.thermo),460,1);
 for(let i=0;i<ac.zones;i++){
 let x=L(i*ac.span),end=L((i+1)*ac.span);g.fillStyle='#ffc35240';g.fillRect(end-15,42,30,214);
 for(let j=0;j<5;j++){g.beginPath();g.strokeStyle='#ffd37caa';g.moveTo(x,43);g.quadraticCurveTo((x+end)/2,Y(1900+250*j),end+j*4-8,43);g.stroke()}
 }
 g.beginPath();g.moveTo(60,256);for(let n=0;n<=71;n+=.25)g.lineTo(L(n),Y(Math.min(zmax,Math.max(0,depth(project(p,h,n))))));g.lineTo(L(71),256);g.fillStyle='#506e69';g.fill();
 g.strokeStyle='#9bb8a6';g.stroke();
 g.beginPath();g.strokeStyle=amber;g.lineWidth=2;for(let a of col.points)if(a.z<=depth(p))g.lineTo(566+a.v*8,Y(a.z));g.stroke();
 g.fillStyle=amber;g.fillText('0     5     10   15',560,278);
 $('hydro').textContent='Surface '+col.points[0].v.toFixed(1)+' °C · Salinity '+col.points[0].s.toFixed(2)+' · Strongest temperature gradient near '+col.thermo+' m · '+(ac.zones?ac.zones+' possible convergence bands along this section.':'No convergence band along this section.')
 };$('az').oninput=paint;paint()
}
$('ocean').onclick=oceanPanel;
const info=`<p>14 October 1986 · Iceland Basin · Fictional NATO convoy. HMS Conqueror (S48) is attached to the convoy screen. Open Keflavík to prepare two P-3Cs for patrol or strike. Open Loadout in Launch / Patrols or Keflavík to choose weapons before launch. Changes take time after Start. Aircraft stay off the chart until launched. The contact report lets you assign two units together and cancel each queued order separately. Select HMS Broadsword and click Launch Lynx HAS.2 to take command of its helicopter. Each American frigate is assigned one exercise SH-60B with Mk 46 torpedoes and sonobuoys. Deck orders let you choose a loadout or launch to a point. VP-8 flies from Keflavík. Only that squadron deployment is verified here. Other assignments are exercise assumptions. See each unit’s October record in the guide. Bring at least two merchants to Gate Echo within nine simulated hours. Escorts follow automatically. The crossing takes roughly six hours, or two minutes at 180× before alerts.</p><p><b>Start here.</b> Click Attack C-01, then Start. Orders wait for a fresh hostile track in range. A hit may only damage the ship. Guard and manual air attacks draw from the same missile stores. Open Unit details to check launchers, reloads and damage. Click a contact for the nearest eligible units. Launch &amp; attack sends a standby aircraft. A detected torpedo slows time to 1×. Select the warning to take command. Auto evade turns the threatened ship for three simulated minutes. Towed decoys are for acoustic threats only. Select a patrol photograph for its equipment record. Select a damaged merchant and open Damage to prioritise repairs.</p><p><b>Search.</b> Green shows nominal radar cover, violet direct listening, amber attack range and blue defence. Sonar and radar together suggest a class. Open Ocean for distant acoustic bands. In Patrols, choose a contact and press Attack beside HMS Conqueror, Lynx or Orion. The unit moves to investigate, fires once after hostile identification and loiters for new orders if airborne. Empty aircraft remain on station. Recall brings them home. Bingo fuel automatically overrides orders, allowing for flight home, approach and a simulated 15-minute Lynx or 30-minute Orion reserve. Recall cancels a pending attack. Stores are limited for the mission. Weather shows a simulated moving front and possible distant sonar bands in violet.</p><p><b>Submarines.</b> Listen for S tracks. Choose one in Track to select an ASW weapon. Continuous sonar reports can confirm hostility. Escorts must close under your orders. The Lynx must load its torpedoes before launch and relies on shared fixes or exposed masts. Orion can drop buoys or fly low for magnetic cues. Shipboard missile defence cannot stop torpedoes.</p><p><b>Navigation.</b> Drag or scroll the chart. ⊙ shows the region. ⌖ returns home. Speed overrides formation pace for any ship. Auto restores normal pace. Select any unit from the command menu, roster or chart. Use Deploy or Set course and click the sea. Set speed, depth or altitude, sensors and weapon directly. Locate centres the unit. Use Recall to return. A queued attack keeps its weapon until cancelled. Space pauses, A attacks and Esc cancels. New contacts slow fast time to 60×.</p><small>Fictional exercise · Historical reference ships · Abstract sensors, ranges and combat · Natural Earth, NOAA ETOPO1 and WOA23 · Kokoro voices · Three.js</small>`;
$('help').onclick=()=>{$('levelChoice').value=difficulty;if(shot?.demo)closeShot();if(!finished){resume=run;run=false;ui();$('details').innerHTML=fleetExercise?fleetBrief():hunt?huntBrief:info;$('title').textContent='Echo Passage'}$('brief').showModal()};
$('brief').onclose=()=>{if(!finished&&!document.hidden)run=resume;ui()};
$('closeBrief').onclick=()=>$('brief').close();
$('restart').onclick=()=>{
 difficulty=$('levelChoice').value;
 challenge=difficultyProfiles[difficulty];
 try{
  const url=new URL(location.href);
  url.searchParams.set('difficulty',difficulty);
  history.replaceState(null,'',url)
 }catch{} // Local file viewers can restrict history updates.
 resume=false;$('brief').close();reset()
};
function end(){
 closeShot(true);finished=true;$('demo').disabled=true;resume=run=false;
 const result=missionResult(),n=laneStatus().map(g=>g.name+' '+g.through+'/3').join(' · ');
 ui();$('levelChoice').value=difficulty;$('title').textContent=result+' · '+challenge.name;
 $('details').innerHTML=hunt?huntReport():'<p>'+(station?'Iowa '+Math.ceil(iowaShip().hp)+'% · station '+Math.floor(supportSeconds/60)+'/10 min · ':'')+n+' through · '+(flagshipId?flagship().name+' '+Math.ceil(flagship().hp)+'% · '+destroyedShips()+' destroyers sunk · ':'')+merchants().length+' afloat · '+stamp()+' UTC</p><small>Opposing units · Exercise reveal</small><p>'+targets.filter(v=>v.start<=t).map(v=>v.id+' · '+hulls[v.helix?'helix':v.air?'A-01':v.id][1]+' · '+(v.departed?'Departed':!v.alive?v.air?'Destroyed':'Sunk':v.hp<100?'Damaged':'Intact')).join('<br>')+'</p><p>Open the operations log after closing this report, or restart to play again.</p>';say(result);$('brief').showModal()
}
document.onkeydown=e=>{if(document.querySelector('dialog[open]')||e.target.tagName==='SELECT')return;if(shot&&e.key==='Escape'){closeShot();return}if(shot?.demo)return;if(e.code==='KeyA'&&!e.repeat)$('fire').click();if(e.code==='Space'){e.preventDefault();if(!e.repeat)play()}if(e.key==='Escape')cancel()};
document.onvisibilitychange=()=>{if(document.hidden&&run)play()};
let last=0,lastUI=0;
function loop(now){
 const wall=Math.min(.14,(now-last)/1000);last=now;
 if(shot&&(run||shot.demo)&&!document.querySelector('dialog[open]')&&!document.hidden)renderShot(wall);
 if(run){
 let remaining=shot?.r.incoming?0:wall;
 while(remaining>0&&run){
 const rate=shot?.r.incoming||pendingEnd?0:shot?Math.min(speed,60):speed;
 if(!rate)break;
 const seconds=(1-carry)/rate;
 if(remaining<seconds){carry+=remaining*rate;break}
 remaining-=seconds;carry=0;tick(1)
 }
 draw();if(now-lastUI>140){ui();lastUI=now}
 }
 requestAnimationFrame(loop)
}
reset();new ResizeObserver(chart).observe(map);requestAnimationFrame(loop)
