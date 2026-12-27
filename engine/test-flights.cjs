// Offline regression tests for the game clock, orders, aircraft fuel and recovery.
// Run with node engine/test-flights.cjs from the project root.
const fs=require('fs'),vm=require('vm'),assert=require('assert').strict;
const sim=fs.readFileSync(__dirname+'/simulation.js','utf8');
const fuel=fs.readFileSync(__dirname+'/fuel.js','utf8');
const asw=fs.readFileSync(__dirname+'/asw.js','utf8');
const noop=()=>{},events=[];
const ctx={blue:'',mint:'',amber:'',red:'',assert,console,events,hulls:{},book:{F88:[],'FFG-36':[],'01':[],'02':[],'03':[]},basePlot:null,alert:noop,
 closeShot:noop,film:noop,tone:noop,rumble:noop,setSpeed:noop,home:noop,silence:noop,
 say:noop,$:()=>({}),log:(type,msg)=>events.push([type,msg])};
vm.runInNewContext([fuel,sim,asw,fs.readFileSync(__dirname+'/magazines.js','utf8'),`
function initHelix(){}
function evidenceRow(label,value){return label+value}
function choose(v){selected=v}
function setup(){
 reset();events.length=0;
 const a=targets[0];a.known=true;
 return {a,lynx:assets[1],orion:assets[2],other:assets[3]}
}
function fly(s,seconds,move=false){
 for(let i=0;i<seconds&&s.alive&&s.mode!=='Ready';i++){
  t++;
  if(move)Object.assign(ships[0],project(ships[0],ships[0].heading,ships[0].speed/3600));
  patrol(s,1);
 }
}
{
 const {a,orion,other}=setup();
 for(const s of [orion,other])patrolAttack(s,a);
 assert.equal(a.orders.size,2);releaseOrder(a,orion);
 assert.equal(a.orders.size,1);assert.equal(orion.mode,'Ready');assert.equal(other.target,a);
 patrolAttack(orion,a);
 a.fix=project(orion,80,10);
 for(const s of [orion,other]){patrol(s,1);launch(s,a);assert.equal(s.mode,'Loiter')}
 assert.equal(rounds.length,2);assert.equal(a.orders.size,0);
 resolve(rounds[0],'Miss');assert(a.inbound);resolve(rounds[1],'Miss');assert(!a.inbound);
}
{
 const {a,orion,other}=setup();
 for(const s of [orion,other])patrolAttack(s,a);
 a.hp=1;resolve({from:ships[0],to:a,weapon:{type:'missile'},ours:true},'Hit');
 assert.equal(a.orders.size,0);
 for(const s of [orion,other]){assert.equal(s.ammo,2);assert.equal(s.mode,'Ready')}
}
for(const kind of ['lynx','orion']){
 const fixture=setup(),s=fixture[kind],a=fixture.a;
 const site=recoverySite(s),start=kind==='lynx'?25:125;
 const before=recoveryBudget(s).bingo;
 Object.assign(s,project(site,60,start),{mode:'Patrol',speed:s.normal,altitude:s.level});
 assert(recoveryBudget(s).bingo>before);
 assert(burnRate(s,s.normal*1.2,s.level)>burnRate(s,s.normal,s.level));
 a.fix=project(s,80,1);
 s.ammo=1;s.aswAmmo=0;
 patrolAttack(s,a);assert.equal(s.target,a);launch(s,a);
 assert.equal(s.mode,'Loiter');assert.equal(stock(s),0);
 fly(s,600,true);assert.equal(s.mode,'Loiter');assert(s.fuel<100);
 const remaining=s.fuel;
 while(!s.bingo&&s.alive&&t<36000)fly(s,1,true);
 assert(s.bingo);assert(s.warned);assert(s.fuel<remaining);
 assert.equal(s.mode,'Returning');assert.equal(s.target,null);
 fly(s,13000,true);
 assert.equal(s.mode,'Ready');assert.equal(s.ammo,2);assert.equal(s.fuel,100);
 assert.equal(events.filter(e=>e[1].includes('BINGO')).length,1);
 console.log(kind,events.map(e=>e[1]));
}
{
 const {orion:s,a}=setup();s.mode='Patrol';s.altitude=s.level;
 a.fix=project(s,130,5);
 patrolAttack(s,a);s.fuel=recoveryBudget(s).bingo-.1;
 patrol(s,1);assert.equal(a.orders.size,0);assert.equal(s.ammo,2);
 assert(!canReachTrack(s,{fix:project(s,60,1800)}));
}
{
 const {orion,other,a}=setup();
 keflavik.magazine={ammo:1,aswAmmo:3,buoys:5};
 for(const s of [orion,other]){
  Object.assign(s,{ammo:0,aswAmmo:0,buoys:0,fuel:50});
  recover(s,keflavik);assert.equal(s.mode,'Servicing');assert(!deployed(s));
  assert(!commandable(s));patrolAttack(s,a);assert(!s.target);
  assert(serviceText(s).includes('short of'));
 }
 assert(Object.values(keflavik.magazine).every(n=>n===0));
 assert(orion.service.total>other.service.total);
 patrol(orion,orion.service.check+60);assert(orion.fuel>50&&orion.fuel<100);
 patrol(orion,orion.service.total-orion.service.elapsed-1);
 assert.equal(orion.ammo,0);assert(!commandable(orion));
 patrol(orion,1);patrol(other,other.service.total);
 assert.equal(orion.ammo,1);assert.equal(orion.aswAmmo,3);assert.equal(orion.buoys,5);
 assert.equal(other.ammo+other.aswAmmo+other.buoys,0);assert.equal(other.fuel,100);
 assert(commandable(orion));a.last=t;patrolAttack(orion,a);assert.equal(orion.target,a);
}
{
 const {lynx,a}=setup(),deck=ships[0],escort=ships[1];
 assert.equal(keflavik.magazine.ammo,4);
 assert(changeFit(lynx,2));lynx.aswAmmo=0;recover(lynx,deck);
 assert.equal(deck.magazine.aswAmmo,0);assert.equal(deck.aswAmmo,6);
 a.orders.set(deck,0);a.orders.set(escort,0);
 selected=deck;
 resolve({to:deck,ours:false,weapon:{type:'gun'}},'Hit');
 assert(!commandable(deck));assert(!a.orders.has(deck));assert(a.orders.has(escort));
 assert(!deckOpen(lynx));patrol(lynx,60);assert.equal(lynx.service.elapsed,0);
 for(let i=0;i<800;i++)damage(deck,1);
 assert(deckOpen(lynx));patrol(lynx,60);assert.equal(lynx.service.elapsed,60);
 deck.hp=30;assert(!commandable(deck));assert.equal(casualty(deck),'Disabled');
 sink(deck);assert(!lynx.alive);assert(!lynx.service);assert(!deployed(deck));
 assert.equal(selected,escort);
}
{
 const {lynx,a}=setup();
 sink(ships[0]);assert(!commandable(lynx));patrolAttack(lynx,a);assert(!a.orders.size);
}
{
 const {lynx,orion,other,a}=setup();
 assert.equal(lynx.aswAmmo,0);
 assert(changeFit(lynx,1));assert.equal(lynx.ammo,4);assert.equal(ships[0].magazine.ammo,0);
 assert(changeFit(lynx,2));assert.equal(lynx.ammo,0);assert.equal(lynx.aswAmmo,2);
 assert.equal(ships[0].magazine.ammo,4);assert.equal(lynx.mount,1);
 patrolAttack(lynx,a);assert(!lynx.target);
 lynx.mode='Patrol';assert(!changeFit(lynx,1));
 lynx.aswAmmo=1;recover(lynx,ships[0]);patrol(lynx,lynx.service.total);
 assert.equal(lynx.aswAmmo,1);assert.equal(lynx.ammo,0);
 assert(!changeFit(lynx,2));assert(changeFit(lynx,3));
 assert(changeFit(orion,3));assert(changeFit(other,3));
 assert.equal(keflavik.magazine.aswAmmo,0);assert.equal(orion.aswAmmo,8);
 assert.equal(orion.ammo,0);assert.equal(keflavik.magazine.ammo,8);
 assert(changeFit(other,5));assert.equal(other.buoys,0);
 assert.equal(other.aswAmmo+other.ammo,0);
 assert(!changeFit(other,999));assert.equal(keflavik.magazine.aswAmmo,8);
 started=true;
 assert(changeFit(other,0));assert.equal(other.mode,'Servicing');
 assert.equal(keflavik.magazine.aswAmmo,4);assert.equal(other.ammo,0);
 assert(!changeFit(other,1));assert(!commandable(other));
 patrol(other,other.service.total);assert.equal(other.ammo,2);assert.equal(other.aswAmmo,4);
 assert.equal(other.buoys,6);assert.equal(other.mode,'Ready');
}
{
 const {a}=setup(),ship=ships[1],sub=assets[0];
 const [harpoon,gun,torpedo,standard]=mounts(ship);
 assert.equal(ship.ammo+ship.def,40);assert.equal(ship.def,36);
 assert(expend(ship,harpoon));assert(!expend(ship,standard));assert.equal(ship.def,36);
 assert(expend(ship,gun));assert.equal(ship.reserve,594);
 assert(expend(ship,torpedo));assert.equal(ship.aswAmmo,5);
 t+=12;assert(expend(ship,standard));assert.equal(ship.def,35);
 assert(!expend(ship,harpoon));
 assert.equal(sub.ammo+sub.aswAmmo+sub.reserve,26);
 for(let i=0;i<6;i++)assert(expend(sub,mounts(sub)[0]));
 assert(!expend(sub,mounts(sub)[2]));
 t+=150;assert(expend(sub,mounts(sub)[2]));
 const wolf=mounts(ships[0])[3];
 for(let i=0;i<6;i++){
  assert(expend(ships[0],wolf));assert(expend(ships[0],wolf));t+=12
 }
 assert.equal(waitForMount(ships[0],wolf),78);assert.equal(ships[0].def,48);
 assert.equal(magazineRecord(a),'');
 a.seen=a.classified=true;a.last=t;
 assert(expend(a,mounts(a)[0]));t+=180;assert(expend(a,mounts(a)[0]));
 assert.equal(a.ammo,6);assert(magazineRecord(a).includes('≤ 7 estimated · 1 observed'));
 assert(!magazineRecord(a).includes('Reload'));
 const iowa=navalFit('BB-61');
 assert.equal(iowa.filter(m=>m.bank.includes('ABL')).reduce((sum,m)=>sum+m.max,0),32);
 assert.equal(navalFit('C-05').find(m=>m.store==='def').max,96);
 assert.equal(navalFit('S-01').reduce((sum,m)=>sum+m.max,0),18);
}
{
 setup();
 const perry=ships[1],missile={...perry,to:perry,weapon:{type:'missile'}};
 ships[0].guard=false;
 missileDefence(missile);
 assert.equal(perry.def,35);assert(!expend(perry,mounts(perry)[0]));
 t+=14;perry.def=0;
 const before=perry.closeAmmo;
 missileDefence({...perry,to:perry,weapon:{type:'missile'}});
 assert.equal(perry.closeAmmo,before-75);
 perry.guard=false;t+=60;
 assert(!missileDefence({...perry,to:perry,weapon:{type:'missile'}}));
 assert.equal(perry.closeAmmo,before-75);
 weaponDamage(perry);
 assert(perry.battery.some(m=>waitForMount(perry,m)>=900));
 t+=1200;assert(perry.battery.every(m=>!waitForMount(perry,m)));
}
console.log('Loadout checks passed');
console.log('Turnaround, inventory, damage and loss checks passed');
`].join('\n'),ctx);
