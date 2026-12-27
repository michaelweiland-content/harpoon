// October 1986 class references and scenario allocations. See October 1986 - Roster.md.
// Timing, engagement envelopes and rounds per order are game parameters.
function navalFit(id){
 const list=[];
 function add(store,name,max,radius,type,bank,cycle,burst=1,basis='Class fit',channels=1){
  list.push({store,name,max,radius,type,bank,cycle,burst,basis,channels})
 }
 const gun=(store,name,max,radius,burst,cycle=12)=>add(store,name,max,radius,'gun',name,cycle,burst,'Estimate');
 const ciws=(name,n,capacity)=>add('closeAmmo',name,n*capacity,1.4,'ciws',n+' × '+name,14,75,'Estimate',n);
 const phalanx=n=>ciws('Phalanx',n,989);
 const rocket=(name,n)=>add('rockets',name,n,1.4,'rocket',name,60,6,'Estimate');
 switch(id){
 case 'FFG-36':case 'FFG-39':case 'FFG-40':
  add('ammo','RGM-84 Harpoon',4,34,'missile','Mk 13',12,1,'Typical');
  gun('reserve','Mk 75 · 76 mm',600,7,6);
  Object.assign(list.at(-1),{pack:80,rearm:90});
  add('aswAmmo','Mk 46 · Mk 32',6,5,'asw','2 × triple Mk 32',60,1,'Ready tubes',2);
  add('def','SM-1MR',36,24,'sam','Mk 13',12,1,'Typical');
  phalanx(1);break;
 case 'F88':
  add('ammo','MM38 Exocet',4,21,'missile','MM38 canisters',8);
  gun('reserve','40 mm Bofors',1600,4,16);
  add('aswAmmo','Mk 46 · STWS',6,5,'asw','2 × triple STWS',60,1,'Ready tubes',2);
  add('def','Sea Wolf',60,5,'sam','2 × six GWS25',12,1,'Class fit',2);
  Object.assign(list.at(-1),{pack:6,rearm:90});
  gun('light','20 mm GAM-B01',1200,1,20);break;
 case 'CVN-68':
  add('def','RIM-7 Sea Sparrow',24,8,'sam','3 × eight Mk 29',16,1,'Class fit',3);
  phalanx(3);break;
 case 'BB-61':
  gun('shells','16-inch Mk 7 salvo',1220,19,9,35);
  add('ammo','RGM-84 Harpoon',16,34,'missile','4 × quad Mk 141',10);
  gun('reserve','5-inch Mk 12',6000,8,12);
  add('tasm','BGM-109B TASM',8,45,'missile','8 × quad ABL',30,1,'Estimate');
  add('otherTL','Other Tomahawk variants',24,0,'excluded','8 × quad ABL',0,1,'Estimate');
  phalanx(4);break;
 case 'C-01':case 'C-02':case 'C-04':
  add('ammo','3M80 Moskit',8,38,'missile','2 × quad KT-190',10);
  gun('reserve','AK-130 salvo',2000,10,8);
  add('def','Uragan',48,16,'sam','2 × M-22',16,1,'Class fit',2);
  add('aswAmmo','SET-65',4,6,'asw','2 × twin 533 mm',60,1,'Estimate',2);
  ciws('AK-630',4,2000);rocket('RBU-1000',48);break;
 case 'C-03': // Slava remains in the recognition guide only.
  add('ammo','P-500 Bazalt',16,45,'missile','8 × twin Bazalt',10);
  add('def','SA-N-6 Fort',64,32,'sam','Fort',10);
  add('point','Osa-M',40,6,'sam','2 × twin Osa',18,1,'Class fit',2);
  gun('reserve','AK-130 salvo',1000,10,4);
  add('aswAmmo','SET-65',10,6,'asw','2 × quintuple 533 mm',60,1,'Estimate',2);
  ciws('AK-630',6,2000);rocket('RBU-6000',144);break;
 case 'C-05':
  add('ammo','SS-N-19 Granit',20,72,'missile','Granit silos',10);
  add('def','SA-N-6 Fort',96,32,'sam','Fort',10);
  add('point','Osa-M',40,6,'sam','2 × twin Osa',18,1,'Class fit',2);
  gun('reserve','AK-100',800,9,6);
  add('aswAmmo','SET-65',10,6,'asw','2 × quintuple 533 mm',60,1,'Estimate',2);
  add('metel','Metel · 85R',10,12,'asw','Twin Metel',45);
  ciws('AK-630',8,2000);rocket('RBU-1000',48);
  add('forward','RBU-6000',72,1.4,'rocket','RBU-6000',60,12,'Estimate');break;
 case 'sub':
  add('ammo','Mk 8 Mod 4',8,2.46,'torpedo','6 × 533 mm',150,1,'Estimate',6);
  add('aswAmmo','Mk 24 Tigerfish',14,10,'asw','6 × 533 mm',150,1,'Estimate',6);
  add('reserve','UGM-84B Sub-Harpoon',4,34,'missile','6 × 533 mm',150,1,'Typical',6);break;
 case 'S-01':case 'S-03':
  add('ammo','53-65K',10,6,'torpedo','6 × 533 mm',150,1,'Estimate',6);
  add('aswAmmo','SET-65',8,10,'asw','6 × 533 mm',150,1,'Estimate',6);break;
 case 'S-02':
  add('ammo','SAET-60',8,8,'torpedo','4 × 533 mm',150,1,'Estimate',4);
  add('aswAmmo','SET-65',4,10,'asw','4 × 533 mm',150,1,'Estimate',4);
  add('decoy','MG-44 decoys',4,1,'decoy','2 × 400 mm',120,1,'Estimate');
  add('strategic','R-29',12,0,'excluded','Strategic tubes',0);break;
 }
 return list
}
function fitMagazines(){
 for(const s of [...ships,...assets,...targets]){
  if(s.air||s.kind&&s.kind!=='sub')continue;
  const id=s.kind==='sub'?(hunt?'S-01':'sub'):s.model||s.id;
  s.battery=navalFit(id);
  s.banks={};s.ammo=s.def=s.reserve=s.aswAmmo=0;
  for(const m of s.battery){
   s[m.store]=m.max;
   s.banks[m.bank]??={next:Array(m.channels).fill(0),pack:Array(m.channels).fill(m.pack),damage:0,magazine:0};
   m.observed=0
  }
  s.manualWeapons=s.battery.filter(m=>!['ciws','rocket','excluded','decoy'].includes(m.type))
 }
}
function waitForMount(s,m){
 const b=s.banks?.[m.bank];
 return b?Math.ceil(Math.max(0,b.damage-t,b.magazine-t,Math.min(...b.next)-t)):0
}
function mountState(s,m){
 const b=s.banks?.[m.bank],n=waitForMount(s,m);
 return !s[m.store]?'Empty':!n?'Ready':(b.magazine>t?'Magazine isolated ':b.damage>t?'Repair ':'Reload ')+n+'s'
}
function expend(s,m){
 if(!m||m.type==='excluded'||!s[m.store]||waitForMount(s,m))return false;
 const b=s.banks?.[m.bank];
 const lane=b?.next.indexOf(Math.min(...b.next));
 const cost=Math.min(s[m.store],m.burst||1,b?.pack[lane]??Infinity);
 s[m.store]-=cost;
 if(b){
  b.next[lane]=t+m.cycle;
  if(m.pack){
   b.pack[lane]-=cost;
   if(!b.pack[lane]){b.next[lane]=t+m.rearm;b.pack[lane]=m.pack}
  }
  if(targets.includes(s)&&s.seen&&!s.lost&&t-s.last<120)m.observed+=cost
 }
 return true
}
function weaponDamage(s){
 const options=s.battery?.filter(m=>m.type!=='excluded'&&s[m.store]);
 if(!options?.length)return;
 const m=options[Math.floor(random()*options.length)],b=s.banks[m.bank];
 const magazine=random()<.35;
 if(magazine){
  b.magazine=t+1200;
  for(const w of options)if(w.bank===m.bank)s[w.store]=Math.floor(s[w.store]*.75)
 }else b.damage=t+900;
 if(!targets.includes(s))log('DAMAGE',s.name+' · '+m.bank+(magazine?' magazine isolated · rounds lost':' launcher or mount damaged'),amber)
}
function readyBattery(s,type,d=0){
 return s.battery?.find(m=>m.type===type&&m.radius>=d&&s[m.store]&&!waitForMount(s,m))
}
function surfaceShot(s,v){
 const d=dist(s,v);
 return readyBattery(s,'gun',d)||readyBattery(s,'missile',d)
}
const guardWeapons=s=>s.battery.filter(m=>['sam','ciws'].includes(m.type)&&s[m.store]);
const guardRadius=m=>m.type==='ciws'?m.radius:Math.min(m.radius,12);
function missileDefence(r){
 if(r.weapon.type!=='missile')return false;
 const screen=r.ours?active():escorts();
 for(const layer of ['outer','inner','close']){
  if(r[layer])continue;
  let defender,weapon,nearest=Infinity;
  for(const s of screen){
   if(!s.battery||!operational(s)||(!r.ours&&!s.guard))continue;
   const d=dist(s,r);
   if(d>=nearest)continue;
   for(const m of guardWeapons(s)){
    if(layer!==(m.type==='ciws'?'close':m.radius<=8?'inner':'outer'))continue;
    if(d>guardRadius(m)||waitForMount(s,m)||m.type==='ciws'&&s!==r.to)continue;
    defender=s;weapon=m;nearest=d;break
   }
  }
  if(!weapon)continue;
  r[layer]=true;expend(defender,weapon);
  const success=random()<({outer:.42,inner:.38,close:.25})[layer];
  if(!r.ours)log('GUARD',defender.name+' · '+weapon.name+(success?' intercepted the missile.':' missed.'),success?mint:amber);
  if(success){resolve(r,'Intercepted');if(!r.ours)say('Missile intercepted.');return true}
 }
 return false
}
function magazineRecord(v){
 const s=v.flight||v,enemy=targets.includes(s);
 if(enemy&&!s.classified&&!s.visual)return '';
 const fit=s.battery||(v.ref?navalFit(v.id==='sub'&&hunt?'S-01':v.id):null);
 if(!fit)return '';
 if(!fit.length)return s.battery?'<p>Unarmed transport · no combat magazine.</p>':'';
 const guide=!s.battery;
 return '<h3>'+(enemy?'Estimated stores':guide?'Reference load':'Weapons and magazines')+'</h3><p>'+
 (enemy?'Class load less observed expenditure. Other launches and damage may be unknown.':guide?'Scenario allocation for this class.':'Remaining / embarked · times in simulation seconds.')+
 ' Class fits describe equipment capacity. Typical loads and estimates are scenario assumptions.</p>'+
 fit.map(m=>{
  const auto=['ciws','rocket','decoy'].includes(m.type);
  const count=enemy?'≤ '+(m.max-m.observed)+' estimated · '+m.observed+' observed':guide?m.max:s[m.store]+' / '+m.max;
  const state=m.type==='excluded'?'Outside exercise':enemy||guide?'':mountState(s,m);
  return evidenceRow(m.name,count+' · '+m.bank+' · '+m.basis+(auto?' · Auto':'')+(m.burst>1?' · up to '+m.burst+' rounds per burst':'')+(m.pack?' · '+m.pack+' ready per mount':'')+(state?' · '+state:''))
 }).join('')
}
