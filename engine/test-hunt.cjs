// Build with python3 engine/build.py, then run node engine/test-twin.cjs from the project root.
const vm=require('vm'),fs=require('fs'),assert=require('assert').strict
for(const file of ['Red Horizon.html','Polar Breakout.html']){
const script=fs.readFileSync(file,'utf8').split('<script>').pop().split('</script>')[0]
const nodes={},empty=()=>{},node=id=>nodes[id]??=(new Proxy({id,cloneNode:()=>node("duplicate"),style:{},dataset:{},options:[],classList:{toggle:empty,add:empty,remove:empty},querySelectorAll:()=>[],querySelector:node,getContext:()=>node('canvas'),closest:()=>node('asset'),open:false,children:[],selectedOptions:[{textContent:'Patrol'}]},{get:(o,k)=>k in o?o[k]:empty}))
const ctx={THREE:require(process.cwd()+"/engine/three.min.js"),Option:class{},atob,Path2D:class{},assert,console,document:{getElementById:node,createElement:node,querySelector:node,querySelectorAll:()=>[],addEventListener:empty},window:{addEventListener:empty},requestAnimationFrame:empty,Image:class{},devicePixelRatio:1,performance:{now:()=>0},setTimeout:empty,clearTimeout:empty}
try{
vm.runInNewContext(script.slice(0,script.lastIndexOf('reset();new ResizeObserver'))+`
home=chart=draw=film=rumble=alertSpeed=tone=log=silence=closeShot=()=>{};
Math.random=()=>.65;reset();S=3;unlock=()=>{};
$('responders').value='0';assert(hunt);assert(!focus);assert.equal(tracks().length,0);
assert.equal(ships.length,breakout?3:2);
for(const s of [...ships,...assets]){choose(s);inspect(unitRef(s));assert(depth(s)>0)}
for(const v of refs)inspect(v);
patrolPanel();
for(const s of assets.slice(1)){assert(!deployed(s));assert(launchFromDeck(s));patrol(s,5);assert(s.altitude>0);
 recall(s);patrol(s,1);assert(Number.isFinite(s.service.total));serviceStep(s,s.service.total);assert(onRamp(s))}
reset();const sub=assets[0];
 Object.assign(quarry,project(sub,90,2),{seen:true,known:true,last:0,error:0});
 quarry.fix={x:quarry.x,y:quarry.y};
 patrolAttack(sub,quarry);assert(ready(sub,quarry));launch(sub,quarry);assert.equal(rounds[0].weapon.name,'53-65K');
 reset();quarry.x=huntZone.west;assert.equal(missionResult(),'Carrier escaped');
reset();for(const s of ships)s.x=320;
sink(quarry);
if(breakout){assert(!missionResult());ships[0].x=254;assert.equal(missionResult(),'Strike group recovered')}
else assert.equal(missionResult(),'Carrier sunk');
for(const level of ['low','medium','high']){
 $('levelChoice').value=level;$('restart').onclick();
 started=run=true;
 const scout=assets[1];assert(launchFromDeck(scout));scout.level=2500;scout.mode='Transit';scout.goal={x:370,y:462};
 let ordered=false,seen=false,raid=false;
 for(let i=0;i<32400&&!finished;i++){
  if(i%60===0){
   for(const a of tracks()){
    if(a.air&&!raid){inspect(a);raid=true}
    if(a!==quarry||!a.classified)continue;
    if(!seen){inspect(a);seen=true}
    for(const s of ships)if(commandable(s)&&s.ammo&&!inFlight(s,a))a.orders.set(s,0)
   }
   if(!quarry.alive&&!ordered){
    for(const s of ships){s.goal={x:250,y:462};s.requested=30}
    ordered=true
   }
  }
  tick(1)
 }
 console.log(scenario,level,stamp(),missionResult(),seen,raid,ships.map(s=>[s.ammo,s.hp.toFixed(1)]));
 assert(finished);assert(seen);
 if(level!=='high')assert(!quarry.alive)
}
`,ctx)
}catch(e){console.log(e.stack.split('\n').map(s=>s.slice(0,165)).slice(0,12).join('\n'));process.exitCode=1}
}
