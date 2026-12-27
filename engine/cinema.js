// Software projection of 3D meshes keeps the cutscene available on browsers without GPU acceleration.
const V=THREE.Vector3,cam=new THREE.PerspectiveCamera(36,2.25,.1,2000);
function fleetModel(id){
 if(/^0[456]$/.test(id))id='0'+(Number(id)-3);
 const parts=[],dark='#344957',grey='#92a6ad',pale='#c0cdd0',us=id?.startsWith('FFG-'),uk=id==='F88',cg=id==='C-03';
 function mesh(geo,x,y,z,col,roll=0){
 geo.rotateZ(roll);geo.translate(x,y,z);const a=geo.attributes.position,ix=geo.index;
 for(let i=0;i<(ix?ix.count:a.count);i+=3)parts.push({v:[0,1,2].map(j=>new V().fromBufferAttribute(a,ix?ix.getX(i+j):i+j)),col:new THREE.Color(col)});
 geo.dispose()
 }
 const box=(x,y,z,l,h,w,col=grey,r=0)=>mesh(new THREE.BoxGeometry(l,h,w),x,y,z,col,r);
 if(boats[id]){
 const delta=id==='S-02',col='#344751';
 const pod=(x,y,l,h,w)=>mesh(new THREE.SphereGeometry(1,28,14).scale(l,h,w),x,y,0,col);
 pod(0,0,65,delta?6:8,delta?6:8);pod(12,3,46,4,5);
 if(delta){box(-12,7,0,58,7,8,col);for(let n=0;n<6;n++)for(let side of [-1,1])box(10-n*8,10.6,side*2,5,.4,3,dark)}
 box(22,10,0,12,10,3,col);pod(22,15,6,.8,1.5);
 box(-52,1,0,10,22,1,col);box(-51,0,0,11,.8,26,col);box(45,2,0,6,.7,20,col);
 return parts
}
 if(id==='helix'){
  mesh(new THREE.SphereGeometry(1,24,14).scale(13,7,6),3,0,0,grey);
  mesh(new THREE.SphereGeometry(1,18,10).scale(6,5,5.5),11,1,0,dark);
  box(-11,1,0,20,3,3,grey);box(-20,2,0,4,1,18,grey);
  for(const side of [-1,1]){box(-20,4,side*8,4,9,.65,grey);box(0,6,side*2,14,3,3,pale)}
  box(2,11,0,1,10,1,dark);
  for(const y of [10,15]){box(2,y,0,43,.55,1,dark);box(2,y,0,1,.55,43,dark)}
  return parts
 }
 if(id==='bear'){
  mesh(new THREE.SphereGeometry(1,24,12).scale(54,4.4,4.4),0,0,0,grey);
  for(const side of [-1,1]){
   mesh(new THREE.BoxGeometry(10,.9,53).rotateY(-side*.51),1,0,side*24,grey);
   mesh(new THREE.BoxGeometry(6,.7,16).rotateY(-side*.5),-43,3,side*8,grey);
   for(const z of [13,32]){
    const x=24-z*.56;
    box(x-6,0,side*z,23,4,4,grey);
    for(const angle of [0,.78,1.57,2.35])mesh(new THREE.BoxGeometry(.5,12,.6).rotateX(angle),x+6,0,side*z,dark)
   }
  }
  box(-41,7,0,8,15,1,grey,-.43);box(39,2,0,5,2,5,dark);
  mesh(new THREE.SphereGeometry(1,14,9).scale(10,4,4),6,-3,0,dark);return parts
 }
 if(['sub','plane','helo','seahawk','seaking','torpedo','tomcat','intruder','viking','tanker','corsair','hawkeye','prowler'].includes(id)){
 const pod=(x,y,z,l,h,w,color)=>mesh(new THREE.SphereGeometry(1,16,9).scale(l,h,w),x,y,z,color);
 if(['tomcat','intruder','viking','tanker','corsair','hawkeye','prowler'].includes(id)){
  const fighter=id==='tomcat',asw=id==='viking'||id==='hawkeye';
  pod(1,0,0,fighter?33:27,asw?5:3.7,4,grey);
  pod(fighter?15:12,3,0,fighter?9:6,2.6,3.4,'#203743');
  for(const side of [-1,1]){
   const sweep=side*(fighter?.66:.25);
   mesh(new THREE.BoxGeometry(10,1,asw?27:21).rotateY(-sweep),-3,asw?3:0,side*11,grey);
   box(-20,1,side*4,8,.75,9,pale);
   if(fighter){pod(-7,-1.5,side*4,18,2.3,2.3,dark);box(-19,5,side*4,6,10,.6,grey,.35)}
   if(asw){box(1,0,side*9,4,5,.7,grey);pod(1,-3,side*9,6,2.5,2.5,dark)}
  }
  if(id==='hawkeye'){box(-6,8,0,5,8,2,grey);pod(-6,12,0,13,1.4,13,pale)}
  if(id==='tanker')pod(-4,-4,0,12,1.7,2,grey);
  if(id==='prowler'){pod(6,3,0,5,2.5,3,dark);pod(-20,12,0,6,1.4,1.4,pale)}
  if(id==='corsair')pod(19,-2,0,6,3,3,dark);
  if(!fighter)box(-19,6,0,7,12,.8,grey,.3)
 }else if(id==='sub'){
 // Churchill class, with forward diving planes on the hull.
 pod(0,0,0,59,6.8,6.8,'#33434d');pod(13,5,0,38,2,3.8,dark);
 box(15,9,0,13,8,3,dark);pod(15,13,0,6.5,.6,1.5,dark);
 box(43,1,0,4,.5,19,dark);box(-46,0,0,9,19,1,dark);box(-46,0,0,9,1,23,dark)
 }else if(id==='torpedo'){
 pod(0,0,0,5,.53,.53,'#abbcc5');box(-4,0,0,1,2,.1,dark);box(-4,0,0,1,.1,2,dark)
 }else if(id==='seahawk'||id==='seaking'){
 pod(4,0,0,16,5,5,grey);pod(15,1,0,6,4,4.6,'#243d50');
 box(-17,1,0,28,2,2,grey,-.14);box(-30,6,0,3,10,1,grey,.33);
 box(-28,3,0,4,.6,14,grey);box(-31,9,1,.6,11,.6,dark,.4);
 box(2,7,0,1,5,1,dark);box(2,10,0,58,.45,1,dark);box(2,10,0,1,.45,58,dark);
 pod(10,-4.7,0,4,1.4,3,dark);
 for(const side of [-1,1]){
  pod(0,5,side*2,8,1.8,1.9,pale);box(9,-5,side*4,.5,4,.5,grey);
  pod(9,-7,side*4,1.2,1.2,.6,dark)
 }
 pod(-11,-5,0,1,1,.6,dark)
 }else if(id==='helo'){
 pod(6,0,0,14,5,5,'#668494');pod(16,1,0,5.5,4,4.55,'#213c50');
 box(-14,1,0,26,2,2,grey,-.12);box(-26,5,0,3,8,1,grey,-.25);
 box(4,6,0,1,6,1,dark);box(4,9,0,48,.45,1,dark);box(4,9,0,1,.45,48,dark);
 for(let i of [-1,1])box(6,-5,i*4,14,.6,1,dark);
 box(-26,5,1,.5,9,.6,dark,.55)
 }else{
 pod(0,0,0,51,5,5,grey);pod(42,2,0,6,2.7,3.65,dark);
 box(-39,7,0,8,17,1,grey,-.35);box(-38,2,0,9,1,34,grey);box(3,-1,0,14,1.7,94,grey);
 for(const z of [-32,-15,15,32]){pod(8,-1,z,10,2.2,2.2,dark);box(18,-1,z,.5,13,.8,dark)}
 for(let j=0;j<7;j++)box(-25+j*6,1,4.8,1.4,1.4,.5,dark)
 }
 return parts
 }
 if(id==='flight'){
 const body=(r1,r2,length,x,color)=>mesh(new THREE.CylinderGeometry(r1,r2,length,14).rotateZ(-Math.PI/2),x,0,0,color);
 body(.52,.52,7,0,'#e0eaed');body(.02,.52,1.4,4.2,'#3c505e');body(.54,.54,.48,2.55,'#cc5434');
 for(let j=0;j<4;j++){
 const fin=new THREE.BoxGeometry(1.5,1.45,.09).rotateZ(-.42).translate(-.7,.94,0).rotateX(j*Math.PI/2);
 mesh(fin,0,0,0,'#556f7b');mesh(fin.clone().scale(.75,.8,.8),-2.55,0,0,'#40535c')
 }
 return parts
 }
 const stack=(x,y,h,w)=>{box(x,y+h/2,0,w,h,8);box(x,y+h,0,w,1.8,8,dark)};
 const mast=(x,h)=>{box(x,12+h/2,0,1.2,h,1.2,dark);for(let j=-1;j<2;j+=2)box(x+j*1.6,12+h*.45,0,.55,h*.95,.55,grey,j*.2);box(x,12+h,0,9,3,1,dark);box(x,7+h,0,11,.55,1);box(x,h+14,0,.3,7,.3)};
 const gun=x=>{box(x,8,0,7,5,7);box(x+Math.sign(x)*6,10,0,11,.8,.8,dark,.15*Math.sign(x))};
 if(id==='SL7'){
  box(0,0,0,125,12,17,'#515e6a');box(62,1,0,9,11,10,grey);
  box(-42,13,0,18,16,15,pale);box(-42,22,0,20,3,16,grey);
  box(-26,14,0,6,17,7,dark);
  for(const x of [-14,19]){box(x,17,0,2,22,3,grey);box(x+12,24,0,26,1,2,pale,-.23)}
  return parts
 }
 if(['01','02','03'].includes(id)){
 const hull=new THREE.Shape();hull.moveTo(-64,-7);hull.lineTo(38,-7);hull.lineTo(57,-5);hull.lineTo(71,0);hull.lineTo(57,5);hull.lineTo(38,7);hull.lineTo(-64,7);hull.closePath();
 mesh(new THREE.ExtrudeGeometry(hull,{depth:11,bevelEnabled:false}).rotateX(-Math.PI/2),0,-5,0,'#536878');
 box(-43,12,0,18,14,11,pale);box(-43,20,0,20,3,13,grey);stack(-53,8,12,4);mast(-38,17);
 for(let j of [-1,1])for(let i=0;i<7;i++)box(-51+i*2.5,20,j*6.6,1.9,1.4,.2,dark);
 if(id==='01')for(let i=0;i<8;i++)for(let j=0;j<3;j++)box(-27+i*11,10,-4+j*4,10.5,8,3.9,['#984935','#be8544','#577178'][(i+j)%3]);
 if(id==='02')for(let j=-2;j<=2;j++)box(10,7,j*2,86,1,1,grey);
 if(id==='03')for(let i=0;i<2;i++){box(-17+i*43,14,0,2,17,2,grey);box(-5+i*43,19,0,27,1,1,'#d3a152',-.2)}
 return parts
 }
 // Loft a flared hull through stern, midships, shoulder and bow sections.
 const sections=[[-65,6,5],[-44,7.25,5.2],[-10,7.6,5.5],[24,7.4,5.9],[43,6.5,6.6],[58,4,7.6],[69,.1,8.5]];
 const faces=[];
 function quad(a,b,c,d){faces.push(...a,...b,...c,...a,...c,...d)}
 for(let i=1;i<sections.length;i++){
 const [x,w,h]=sections[i-1],[u,v,j]=sections[i],r=x>50?x-2:x,l=u>50?u-2:u;
 quad([x,h,w],[u,j,v],[u,j,-v],[x,h,-w]);
 for(const side of [-1,1]){
 const ring=[[r,-3,w*.74*side],[l,-3,v*.74*side],[u,j,v*side],[x,h,w*side]];
 if(side<0)ring.reverse();quad(...ring)
 }
 }
 const skin=new THREE.BufferGeometry();skin.setAttribute('position',new THREE.Float32BufferAttribute(faces,3));mesh(skin,0,0,0,'#708694');
 box(-64.9,2,0,.35,6,11,grey);
 const sphere=(x,y,z,r)=>mesh(new THREE.SphereGeometry(r,9,6),x,y,z,pale);
 const tower=(x,y,z,top,w)=>{
 for(let i of [-1,1])box(x+i*1.15,y+top/2,z,.52,top,.58,grey,i*.12);
 for(let n=1;n<5;n++){
 box(x,y+n*top/5,z,n===3?10:4,.35,.5,pale);
 box(x,y+(n-.5)*top/5,z,.28,top/4,.4,grey,n%2?.66:-.66)
 }
 box(x,y+top,z,w,2.7,1.45,dark);box(x,y+top+1.45,z,w,.25,1.55,pale);
 box(x,y+top-2,z,6,.45,2,grey);box(x,y+top+3,z,.25,6,.25,dark)
 };
 const deck=(x,y,w,beam=12)=>{box(x,5+(y-5)/2,0,w,y-5,beam,grey);box(x,y,0,w+.5,.35,beam+.4,pale)};
 const bridge=(x,y,w)=>{
 deck(x,y,w,10.5);box(x,y-.9,0,w,1.6,12,dark);
 for(const side of [-1,1])for(let n=0;n<9;n++)box(x-w/2+n*w/8,y-.9,side*6.15,.32,1.8,.3,grey);
 box(x,y+.1,0,w+1,.4,12.8,pale)
 };
 const funnel=(x,y,w)=>{
 box(x,(y+7)/2,0,w,y-7,7.8,grey,-.065);box(x-.45,y,0,w,1.7,8,dark);
 for(let i=0;i<4;i++)box(x,y-1.8-i*.65,4,w*.73,.26,.12,dark)
 };
 const mount=(x,y,dir=1)=>{
 mesh(new THREE.CylinderGeometry(2.25,3.55,3.7,9),x,y+1.8,0,grey);
 for(const side of [-1,1])box(x+dir*5,y+3,side*.58,9,.48,.48,dark,.12*dir)
 };
 const launcher=(x,y)=>{box(x,y+1,0,2,2,2,dark);box(x,y+2.4,0,5,2.1,4,grey)};
 for(const side of [-1,1]){
 for(let n=0;n<23;n++)box(n*3.5-44,4,side*7.29,.67,.47,.12,dark);
 box(-46,5.5,side*6.4,34,.14,.14,pale)
 }
 box(-55,5.38,0,16,.14,.35,pale);
 if(id==='CVN-68'){
  deck(0,10,117,21);box(-1,11,0,132,2,29,dark);
  mesh(new THREE.BoxGeometry(95,.3,10).rotateY(-.16),-16,12.1,6,grey);
  for(const side of [-1,1])box(31,12.1,side*5,62,.12,.35,pale);
  box(-17,17,-9,20,10,7,grey);box(-17,21,-9,23,2,8,dark);tower(-13,22,-9,11,5);sphere(-25,24,-9,1.5);
  for(let i=0;i<5;i++){const x=-56+10*i;box(x,13,11,7,.7,2,pale);box(x,13,11,2,.65,6,grey);box(x-3,14,11,2,2,.4,pale)}
 }else if(id==='C-05'){
  deck(-3,9,84);bridge(10,17,15);tower(3,17,0,17,9);tower(-22,14,0,14,10);
  funnel(-11,19,8);sphere(18,18,0,3);sphere(-29,16,0,2.5);
  for(const side of [-1,1])for(let i=0;i<10;i++)box(24+i*2.6,7.6,side*2.6,2,1.4,3,dark);
  launcher(-39,9)
 }else if(id==='BB-61'){
  deck(-3,9,75);bridge(9,16,12);tower(6,16,0,15,7);funnel(-4,20,7);funnel(-19,18,6);
  for(const [x,y,side] of [[44,7,1],[27,10,1],[-42,6,-1]]){
   box(x,y+2,0,11,5,10,grey);box(x,y+4.6,0,10,.5,10,pale);
   for(let z of [-3,0,3])box(x+side*11,y+4,z,15,.85,.85,dark,.12*side)
  }
  for(let z of [-5,5])for(let x of [-24,-10,3,15])box(x,11,z,5,4,3,pale)
 }else if(uk){
 deck(-8,10,74);deck(-33,14,22);box(-44.3,9.8,0,.32,8,9,dark);
 launcher(-39,14);sphere(-28,16.4,0,2.25);tower(-22,14,0,7,4);funnel(-10,21,9);
 bridge(20,15.7,14);tower(10,15,0,15,8);sphere(24,18,0,2.15);launcher(33,6.3);
 for(let j=0;j<4;j++)box(46,8.3,-4.2+2.8*j,9.3,1.8,2.4,'#576b79',.16);
 for(let side of [-1,1]){box(-1,11,side*5.5,3,2,2,grey);box(.8,12,side*5.5,4,.3,.3,dark,.18)}
 }else if(us){
 deck(-7,12.1,75);box(-44.7,9,0,.5,7,10,dark);bridge(22,15,14);
 tower(9,12,0,18,11);tower(-5,12,0,7,4);sphere(24,17.5,0,2.15);
 funnel(-17,19,9);sphere(-29,14.3,0,2.2);box(-39,14,0,2,4,2,grey);
 mesh(new THREE.CylinderGeometry(1.65,2.45,3,10),-10,13.8,0,grey);box(-13,15,0,7,.44,.44,dark,-.2);
 box(47,8,0,3,3,3,grey);box(47,10,0,1,4,1,dark);box(47,12,0,8,.84,1,pale,.08)
 }else if(cg){
 deck(-10,9,88);deck(-41,12,14);deck(-4,14,30);bridge(18,17,13);
 tower(-19,11,0,21,12);tower(11,16,0,13,9);funnel(-5,21,10);
 box(-33,14,0,3,8,3,grey);box(-33,18,0,8,5,3,dark,-.2);sphere(21,19,0,2);
 for(const side of [-1,1])for(let i=0;i<4;i++)mesh(new THREE.CylinderGeometry(1.6,1.6,14,8).rotateZ(-Math.PI/2),6+10*i,9.8,side*6.3,'#556a75',.47);
 mount(51,7)
 }else{
 deck(-3,10.5,66);deck(-22,13,13);bridge(17,17,13);funnel(-11,22,9);tower(3,13,0,18,10);
 sphere(16,19.2,0,2.3);sphere(-24,14.5,0,1.6);sphere(-2,14.5,0,2);
 for(let side of [-1,1])for(let i=0;i<2;i++)box(25,9.5+i*2.3,side*6,14,2,3,'#536772',.31);
 mount(51,7);mount(-52,5.4,-1);launcher(39,6);launcher(-39,5.4)
 }
 return parts
}
const models=new Map();
function project3(v){const p=v.clone().project(cam);return [450*(p.x+1),200*(1-p.y)]}
function ship3(id,pos,rotation,size){
 if(!models.has(id))models.set(id,fleetModel(id));
 const faces=[],light=new V(.4,.85,.25).normalize();
 for(const face of models.get(id)){
 const q=face.v.map(v=>v.clone().multiplyScalar(size).applyEuler(rotation).add(pos));
 const n=q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).normalize();
 if(n.dot(cam.position.clone().sub(q[0]))<=0)continue;
 const col='#'+face.col.clone().multiplyScalar(.52+Math.max(0,n.dot(light))*.78).getHexString();
 faces.push({d:q.reduce((a,v)=>a+v.distanceTo(cam.position),0),p:q.flatMap(project3),col})
 }
 faces.sort((a,b)=>b.d-a.d);for(let f of faces){poly(f.p,f.col);c.lineWidth=.65;c.strokeStyle=f.col;c.stroke()}
}
function missile(pos,angle,k,u){
 const rot=new THREE.Euler(.32+u*.45,0,angle);
 const tail=new V(-3.6*k,0,0).applyEuler(rot).add(pos);
 const [x,y]=project3(tail),[x2,y2]=project3(pos);
 const size=Math.hypot(x2-x,y2-y)/30;
 c.save();c.translate(x,y);c.rotate(Math.atan2(y2-y,x2-x));c.scale(size,size);
 for(let i=0;i<64;i++){
 const q=i/64;oval(-q*210,Math.sin(i*3+u*4)*q*9,6+q*13,2+q*12,'rgba(233,239,242,'+(.25*(1-q))+')')
 }
 glow(0,0,22,['#fffbe7','#ff913599','#ff913500']);poly([1,-3,-45+Math.sin(47*u)*8,0,1,3],'#ffb853');poly([1,-2,-26,0,1,2],'white');c.restore();
 ship3('flight',pos,rot,k)
}
function closeShot(all=false){
 if(all)queue=[];if(shot?.demo)silence();
 shot=null;panel.hidden=true;$('demo').disabled=finished||(selected?.squadron||hunt&&selected?.kind)&&loadout(selected).type==='support';$('play').disabled=finished;
 if(queue.length)film(queue.shift());else if(pendingEnd&&!all){pendingEnd=false;end()}
}
function film(r){
 if(shot){queue.push(r);return}
 shot={r,time:r.incoming&&r.from.helix?0:r.incoming||r.terminal?3:0,demo:r.demo};panel.hidden=false;$('demo').disabled=true;
 $('shotName').textContent=r.incoming?('Incoming · '+(r.from.classified?r.weapon?.name+' · ':'')+r.to.name):(r.demo?'Demo · ':'')+r.from.name+' / '+(r.weapon?.name||weaponName(r.from))+' → '+r.to.id;
 if(r.demo){$('play').disabled=true;if(r.weapon.type==='missile')say('Missile away.')}
 if(!r.incoming&&!r.terminal)rumble(r.torpedo?340:2200,1.7,.38);renderShot(0)
}
$('skip').onclick=()=>closeShot();
$('demo').onclick=()=>{if(shot||finished)return;unlock();if(run)play();silence();const from=selected.escort||selected.kind?selected:ships[0],weapon=loadout(from);film({demo:true,weapon,torpedo:['torpedo','asw'].includes(weapon.type),from,to:{id:weapon.type==='sam'?'A-01':weapon.type==='asw'?'S-01':hunt?'FFG-36':'C-01'},outcome:'Sunk'})};
function renderShot(dt){
 const f=shot,r=f.r;f.time+=dt;let u=f.time;
 if(!r.outcome&&u>2.95&&(r.from.kind||['asw','sam'].includes(r.weapon?.type))){r.detached=true;closeShot();return}
 if(!r.outcome&&u>2.95)u=f.time=2.95;
 if(!r.outcome&&u>2.9&&speed===1)$('shotName').textContent='In flight · '+dist(r,r.to).toFixed(1)+' NM · Skip to chart';
 const d=u-4.15,intercept=r.outcome==='Intercepted',miss=r.outcome==='Miss'||intercept,sink=r.outcome==='Sunk',stage=u<1.95?'Launch':u<3?'Cruise':d<0?'Approach':sink&&d>1?'Sinking':r.outcome;
 if(d> (sink?5.2:2.9)){closeShot();return}
 if(d>=0&&!f.boom){f.boom=true;rumble(miss?750:2700,2,.65);if(intercept)tone(145,.8,0,55,.12);if(!miss)tone(90,1.4,0,28,.17);if(f.demo)say('Target destroyed.')}
 $('phase').textContent=run||f.demo?stage:'Paused · Space';$('progress').style.width=100*u/(sink?9.35:7.05)+'%';
 const cruise=u>=1.95&&u<3,launch=u<1.95,pan=cruise?f.time*520:0;
 sky(u,pan);waves(u,pan,false);
 const fall=sink?clamp((d-1)/3.6):0;
 cam.position.set(launch?-82+u*25:56-u*9,26+5*Math.cos(u),142+Math.sin(u)*9);
 cam.lookAt(0,24,0);cam.updateMatrixWorld();
 const rot=new THREE.Euler(.03*Math.sin(u*2)+fall*.8,launch?-.15:.25,-fall*.57+.013*Math.sin(u*3));
 const pos=new V(0,Math.sin(u*2)-fall*fall*80,0),sz=launch?1:r.to.id==='C-03'?1.24:1.07;
 const water=project3(new V())[1];
 if(r.weapon?.type==='sam'&&!launch){
  const z=clamp((u-3)/1.15),x=38-u*8;
  if(d<0||miss)missile(new V(-92+z*91,5+z*(miss?60:21),10),.24,1.7,u);
  if(d>0&&!miss){
   const [px,py]=project3(new V(0,26,0));
   glow(px,py,75+40*d,['#fff4be','#ff7e2ba0','#e2660000']);
   for(let j=0;j<60;j++)oval(px+d*(rand(j)-.5)*180,py-d*rand(j+5)*80+d*d*30,3,3,'#4d4943')
  }
  if(miss||d<1.2)ship3(r.to.model==='tomcat'?'tomcat':r.to.model==='intruder'?'intruder':r.to.helix?'helix':'bear',new V(x,26-(miss?0:Math.max(0,d)*35),0),new THREE.Euler(.18,-.35,miss?0:-Math.max(0,d)),.93);
  return
 }
 if(r.weapon?.type==='asw'||r.weapon?.type==='subAttack'&&r.to.kind==='sub'){
  if(launch&&r.from.kind!=='sub'){
   const air=!!r.from.kind||r.from.helix,rotor=new THREE.Euler(.05,-.27,.01);
   const o=air?new V(-24+20*u,45,0):pos;
   ship3(r.from.helix?'helix':aircraftType(r.from)||r.from.id,o,air?rotor:rot,air&&r.from.kind==='helo'?1.65:1);
   const z=clamp((u-.16)/1.35),x=air?o.x+5*z:-12+25*z;
   const y=(air?37:9)*(1-z*z);
   ship3('torpedo',new V(x,y,12),new THREE.Euler(0,-.2,-z*1.15),1.25);
   if(z>=1)for(let i=0;i<45;i++)oval(project3(new V(x,0,12))[0]+(rand(i)-.5)*50,water-rand(i+24)*31,2,3,'#d3f0fcb0');
   return
  }
  const sea=c.createLinearGradient(0,0,0,400);sea.addColorStop(0,'#195069');sea.addColorStop(1,'#020f1c');c.fillStyle=sea;c.fillRect(0,0,900,400);
  for(let i=0;i<180;i++)oval((rand(i)*900+900-u*18)%900,rand(i+5)*400,1,.8,'#b8edff45');
  if(launch)ship3('sub',new V(-24,24,0),new THREE.Euler(0,-.24,0),.88);
  if(u>=3)ship3(r.to.kind||r.to.id,new V(11,23-fall*66,0),new THREE.Euler(.1,.24,-fall*.78),1.06);
  if(d<0||miss){
   const x=launch?24+u*u*24:cruise?0:-104+(u-3)*90;
   const y=miss&&u>=3?4:22;
   ship3('torpedo',new V(x,y,9),new THREE.Euler(),cruise?4:1.25);
   for(let i=0;i<68;i++){const [px,py]=project3(new V(x-7-i*.65,y+(rand(i)-.4)*i*.1,9));oval(px,py,1.5,1.5,'#baeaffaa')}
  }else{
   const [px,py]=project3(new V(0,23,9));
   if(d<1.1)glow(px,py,30+130*d,['#fffadd','#73ddeb99','transparent']);
   for(let i=0;i<155;i++)oval(px+Math.cos(i)*rand(i)*125*clamp(d),py+Math.sin(i)*65*clamp(d)-d*rand(i+90)*85,1+rand(i)*4,2+rand(i)*4,'#baeaff85')
  }
  return
 }
 if(r.torpedo&&u<4.15){
 const grad=c.createLinearGradient(0,0,0,400);grad.addColorStop(0,'#1f627d');grad.addColorStop(1,'#03121f');c.fillStyle=grad;c.fillRect(0,0,900,400);
 for(let i=0;i<130;i++)oval((rand(i)*900+900-u*22)%900,rand(i+2)*400,1.3,.7,'#b2d9ef55');
 if(launch)ship3('sub',new V(-18,21,0),new THREE.Euler(0,-.34,0),.88);
 const x=launch?26+u*u*32:20*Math.sin(u*3);
 const o=new V(x,20,launch?18:45);
 for(let i=0;i<65;i++){let [px,py]=project3(new V(x-10-i*.7,20+rand(i)*i*.08,o.z));oval(px,py,1.5,1.5,'#b3f2ff77')}
 ship3('torpedo',o,new THREE.Euler(),launch?1.3:4);return
 }
 const type=r.weapon?.type;
 if(launch&&r.from.kind==='sub'){
 const z=clamp(u/1.8);missile(new V(-15+72*z*z,2+80*z,12),1.48-z,1.6,u);
 for(let i=0;i<65;i++)oval(399+(rand(i)-.5)*130*z,water-110*rand(i+3)*z*(1-z),2,4,'#bbecff9d');return
 }
 if(launch&&r.from.kind){
 const heli=r.from.kind==='helo',scale=heli?2.05:1.22,rotor=new THREE.Euler(.16,-.32+.13*u,.02);
 const origin=new V(-14+u*6,35+Math.sin(u*4),0);
 ship3(aircraftType(r.from),origin,rotor,scale);
 const off=new V(5,-4,heli?4:jet(r.from)?9:24).multiplyScalar(scale).applyEuler(rotor);
 const z=clamp((u-.26)/1.5);
 if(type==='bomb'){
  const [x,y]=project3(origin.add(off).add(new V(12*z,-60*z*z,0)));
  oval(x,y,6,3,'#414635');return
 }
 missile(origin.add(off).add(new V(124*z*z,-14*z,0)),z*.06-.08,1.6,u);return
 }
 if(!cruise){
 c.save();c.beginPath();c.rect(0,0,900,water+4);c.clip();ship3(launch?r.from.id:(r.to.model||r.to.id),pos,rot,sz);
 if(launch){
 const z=clamp((u-.18)/1.65),o=new V(47,11,0).applyEuler(rot).add(pos);
 if(type==='gun'){
 const [x,y]=project3(new V(r.from.id==='BB-61'?61:r.from.id==='F88'?1:-13,r.from.id==='BB-61'?12:r.from.id==='F88'?12:15,6).applyEuler(rot).add(pos));
 const k=(u*3)%1;
 glow(x,y,30*(1-k)+1,['#fffbd7','#ff9b24c0','#ff610000']);
 poly([x+250*k,y-32*k,x+250*k+39,y-32*k-6,x+250*k,y-32*k+3],'#ffca66')
 }else missile(o.add(new V(115*z*z,65*z-18*z*z,6*z)),1.1-z,1.95,u)
 }else if(d<0){
 const z=clamp((u-3)/1.15);
 if(type==='subAttack')ship3('torpedo',new V(-123+z*121,-2,12),new THREE.Euler(),1.5);
 else if(type==='bomb')oval(340+110*z,20+270*z*z,3,6,'#424531');
 else if(type==='gun')oval(40+z*410,150+z*132,6,2,'#ffcb7b');
 else missile(new V(-138+z*(intercept?83:139),21-z*(intercept?-10:miss?22:12),miss?43:9),intercept?.12:-.095,1.8,u)
 }else if(intercept){
 const [x,y]=project3(new V(-55,31,43));glow(x,y,10+Math.min(1,d*4)*73,['rgba(255,255,207,'+clamp(1-d)+')','rgba(255,121,32,'+clamp(1-d)+')','transparent']);
 for(let j=0;j<36;j++)oval(x+Math.cos(j)*d*97,y+Math.sin(j)*d*104+92*d*d,2,2,'#facc74')
 }else if(!miss){c.save();c.translate(-37,water-317);blast(d);c.restore()}
 c.restore();
 for(let i=0;i<130;i++)oval(450+(rand(i)-.5)*570,water+rand(i+11)*6,rand(i+6)*14,.75,'#d4efffa1')
 }else {
 const v=f.cruise=(f.cruise||0)+dt;
 if(type==='bomb')oval(450,155+25*Math.sin(v),8,18,'#424531');
 else if(type==='gun')poly([250,157,545,177,256,168],'#ffe299');
 else missile(new V(17*Math.sin(v*2),32+Math.sin(v*3)*2,28),.015,5.5,v)
 }
 waves(u,pan,true);
 if(!intercept&&d>=0&&d<3)for(let i=0;i<160;i++){let z=(rand(i)+d*.88)%1;oval((miss?490:450)+Math.cos(i)*z*180,water+4-z*(1-z)*rand(i+7)*420/(1+d*2),1.7,3,'#e1f7ffab')}
 if(weatherAt(r.from).rain>.45)for(let i=0;i<180;i++)poly([rand(i)*900,(rand(i+1)*400+u*490)%400,rand(i)*900-4,(rand(i+1)*400+u*490)%400+10,rand(i)*900-3,(rand(i+1)*400+u*490)%400+10],'#c3e1ea69')
}
