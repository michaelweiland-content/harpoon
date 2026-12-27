// Build with python3 engine/build.py, then run node engine/test-fleet.cjs from the project root.
const vm=require('vm'),fs=require('fs'),assert=require('assert').strict
for(const file of ['Ocean Relay.html','Divided Sea.html','Northern Anchor.html']){
const script=fs.readFileSync(file,'utf8').split('<script>').pop().split('</script>')[0]
const nodes={},empty=()=>{},node=id=>nodes[id]??=(new Proxy({id,cloneNode:()=>node("duplicate"),style:{},dataset:{},options:[],classList:{toggle:empty,add:empty,remove:empty},querySelectorAll:()=>[],querySelector:node,getContext:()=>node('canvas'),closest:()=>node('asset'),open:false,children:[],selectedOptions:[{textContent:'Patrol'}]},{get:(o,k)=>k in o?o[k]:empty}))
const ctx={THREE:require(process.cwd()+"/engine/three.min.js"),Option:class{},atob,Path2D:class{},assert,console,document:{getElementById:node,createElement:node,querySelector:node,querySelectorAll:()=>[],addEventListener:empty},window:{addEventListener:empty},requestAnimationFrame:empty,Image:class{},devicePixelRatio:1,performance:{now:()=>0},setTimeout:empty,clearTimeout:empty}
try{
vm.runInNewContext(script.slice(0,script.lastIndexOf('reset();new ResizeObserver'))+`
home=chart=draw=film=rumble=alertSpeed=tone=log=silence=closeShot=()=>{};
Math.random=()=>.65;reset();S=3;unlock=()=>{};
$('responders').value='0';
assert(fleetExercise);assert(fleetBrief().includes(fleetOrders));
for(const v of ships){choose(v);inspect(v);assert(depth(v)>0)}
if(largeHunt){
 assert.equal(ships.length,4);assert.equal(assets.length,8);
 assert.equal(ships[1].ammo,20);assert.equal(shipFlights(ships[1]).length,3);
 assert.equal(new Set(targets.map(v=>v.id)).size,targets.length);
 assert.equal(tracks().length,0);
 for(const s of assets){choose(s);inspect(unitRef(s))}
 for(const a of targets){Object.assign(a,{known:true,classified:true,seen:true,last:0,fix:{x:a.x,y:a.y},error:0});inspect(a)}
 reset();sink(ships[1]);assert.equal(missionResult(),'Kirov lost');
 reset();
 if(sealift){
  assert.equal(transports().length,4);sink(quarry);assert(!missionResult());
  transports()[0].departed=transports()[1].departed=true;assert.equal(missionResult(),'Transports escaped');
  reset();transports().slice(0,3).forEach(sink);assert.equal(missionResult(),'Sealift interrupted')
 }else{
  sink(quarry);assert(!missionResult());enemyIowa().hp=34;assert.equal(missionResult(),'Both groups stopped')
 }
}else{
 assert.equal(shipFlights(flagship()).length,86);
 assert.equal(loadout(iowaShip()).type,'gun');
 Object.assign(iowaShip(),supportBox);supportTick(599);iowaShip().x+=15;supportTick(1);assert.equal(supportSeconds,0);
 reset();assert.equal(supportSeconds,0);
 for(const v of merchants())v.x=gate.x;
 flagship().x=gate.x;assert(!missionResult());Object.assign(iowaShip(),supportBox);supportTick(600);assert.equal(missionResult(),'Passage secured')
}
for(const level of ['low','medium','high']){
 $('levelChoice').value=level;$('restart').onclick();
 started=run=true;
 if(largeHunt){
  for(const [i,s] of shipFlights(ships[1]).entries()){
   assert(launchFromDeck(s));s.goal={x:374,y:425+i*36};s.level=3000;s.mode='Transit'
  }
 }else{iowaShip().goal={...supportBox};iowaShip().requested=26}
 for(let i=0;i<32400&&!finished;i++){
  if(i%60===0)for(const a of tracks().filter(v=>largeHunt?v.classified&&(sealift?v.model==='SL7':v===quarry||v.model==='BB-61'&&v.hp>=35):v.deck&&!v.inbound)){
   for(const s of escorts().filter(v=>commandable(v)&&stock(v)&&compatible(v,a)&&!inFlight(v,a)).sort((x,y)=>dist(x,a.fix)-dist(y,a.fix)).slice(0,2))a.orders.set(s,0)
  }
  tick(1)
 }
 console.log(scenario,level,stamp(),missionResult(),largeHunt?fleetProgress():supportSeconds);
 assert(finished);if(level!=='high')assert.equal(missionResult(),station?'Passage secured':duel?'Both groups stopped':'Sealift interrupted')
}
`,ctx)
}catch(e){console.log(e.stack.split('\n').map(s=>s.slice(0,165)).slice(0,12).join('\n'));process.exitCode=1}
}
