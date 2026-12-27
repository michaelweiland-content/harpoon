// Playable detachments and budgets for the two capital-ship exercises.
const navyLinks={
 'CVN-68':'https://www.airpac.navy.mil/Organization/USS-Nimitz-CVN-68/About-Us/History/',
 'BB-61':'https://www.history.navy.mil/our-collections/photography/us-navy-ships/alphabetical-listing/i/uss-iowa--bb-61-0.html'
};
function profilePlate(path,caption){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 164"><rect width="560" height="164" fill="#102638"/><path stroke="#264658" d="M0 40H560M0 80H560M0 120H560M140 0V164M280 0V164M420 0V164"/><path fill="#a3bfce" d="'+path+'"/><text font-family="monospace" x="24" y="149" font-size="11" fill="#7ae2d1">'+caption+'</text></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}
for(const id of station||duel?['CVN-68','BB-61']:hunt?['CVN-68']:flagshipId?[flagshipId]:[]){
 const cv=id==='CVN-68',name=cv?'USS Nimitz':'USS Iowa',ref=navyLinks[id];
 hulls[id]=[id,name,cv?1975:1943];
 book[id]=cv?['Nimitz','Nuclear aircraft carrier',333,97000,30,'Angled flight deck and a starboard island.','Protect the flight deck. Select a squadron to manage individual flights.']:
 ['Iowa','Battleship',270.4,57500,33,'Three triple turrets, long bow and two funnels.','Recommissioned in 1984. Each main battery order fires a simulated salvo.'];
 navies[id]={fleet:'US Navy',project:id,attack:cv?'Carrier air wing':'Harpoon',guard:cv?'Sea Sparrow':'Phalanx',
 radar:cv?'SPS-48 and SPS-49 air search · surface search':'SPS-49 air search · SPS-67 surface search',
 sonar:'Screen and aircraft provide acoustic coverage.',
 arms:cv?'Sea Sparrow · Phalanx · flight operations':'Nine 16-inch/50 Mk 7 guns · Harpoon · Phalanx. Secondary guns and Tomahawk are outside the exercise.',
 air:cv?'CVW-8 · 86 aircraft across nine squadrons · estimated strength':'Landing area · no assigned aircraft',
 sources:[['US Navy history',ref]]};
 october[id]=['Exercise assignment','In service in October 1986. Location, stores, aircraft and individual equipment fits are scenario assumptions.','US Navy history',ref];
 weaponSystems[id]=cv?[['RIM-7 Sea Sparrow',8,8,'sam']]:[['16-inch Mk 7 salvo',14,19,'gun'],['RGM-84 Harpoon',8,34,'missile']];
 const silhouette=cv?'M22 88H540L523 100H490L471 123H77L58 105H32Z M164 88V65H179V51H205V60H221V88Z M187 52V22H191V52Z M169 37H206V41H169Z M82 88L69 77H81L92 82H117L125 88Z M339 88L326 76H338L348 82H377L388 88Z':
 'M23 96H443L536 84L517 112L489 123H49Z M151 96V82H205V71H286V49H318V80H353V96Z M210 76V51H231V76Z M251 75V49H267V75Z M297 53V19H301V53Z M278 36H319V40H278Z M76 93L84 80H119L126 96Z M87 85L28 76V73L87 81Z M345 93V73H383L389 86H399V78H433L444 95Z M376 79L431 66V69L376 83Z M428 83L488 70V73L428 87Z';
 photos[id]=profilePlate(silhouette,name+' / '+id);credits[id]=[name+' · schematic profile','US Navy reference',ref]
}
// CVW-8 deployment roster, with nominal strengths from FY 1986 Table III.C.2.
const wingRef='https://wings-aviation.ch/24-Naval-Wings/1963/CVW-08.htm';
const strengthRef='https://history.defense.gov/Portals/70/Documents/annual_reports/1986_DOD_AR.pdf?ver=2016-02-25-102404-647#page=168';
const wingGroups=[
 ['VF-41','tomcat',12,410,3],['VF-84','tomcat',12,410,3],
 ['VA-82','corsair',12,390,3.5],['VA-86','corsair',12,390,3.5],
 ['VA-35','intruder',10,370,4],['VA-35','tanker',4,340,4],
 ['VAW-124','hawkeye',4,270,5],['VAQ-138','prowler',4,370,4],
 ['VS-24','viking',10,260,5],['HS-9','seaking',6,110,4]
];
if(carrier){
 navies[flagshipId].sources.push(['CVW-8 deployment',wingRef],['Typical wing strength · Table III.C.2',strengthRef]);
 for(const [key,name,role,weapon,type,range,radar,shape] of [
  ['tomcat','F-14A Tomcat','Air interception','AIM-7 Sparrow','sam',23,'AWG-9 air search','M40 89L150 80L111 40L148 40L216 77L278 71L333 51L371 51L411 70L532 84L474 99L160 108L176 95Z M241 89L104 112L146 120L345 99Z'],
  ['intruder','A-6E Intruder','Surface strike','AGM-84 Harpoon','missile',30,'APQ-148 attack radar','M67 73L87 71L80 27L118 31L159 68L316 59Q367 24 401 56Q487 60 498 89L471 105L190 101Z M276 83L144 118H191L347 91Z'],
  ['viking','S-3A Viking','Submarine search','Mk 46','asw',2,'APS-116 surface search','M65 62L89 60L85 16H115L165 64L350 57Q390 40 424 58Q483 67 480 89L448 104H190Z M329 67L182 79H126L285 57Z M221 83H306V115H225Z'],
  ['corsair','A-7E Corsair II','Close surface strike','Mk 82','bomb',1,'Attack radar','M60 70L84 66L76 23H110L165 68L325 60Q375 24 406 63L494 78L474 87L463 111H361L335 99H168L72 91Z M298 67L155 104H212L351 72Z'],
  ['tanker','KA-6D Intruder','Aerial refuelling','Unarmed','support',0,'Navigation radar','M67 73L87 71L80 27L118 31L159 68L316 59Q367 24 401 56Q487 60 498 89L471 105L190 101Z M276 83L144 118H191L347 91Z M190 107Q260 101 370 113Q269 130 190 107Z M59 82L22 97V94L59 79Z'],
  ['hawkeye','E-2C Hawkeye','Airborne early warning','Unarmed','support',0,'Air and surface surveillance','M53 66H88V33H113L130 69H315Q399 43 438 72L485 88L474 102L184 103Z M208 70L225 39H259L281 70Z M126 32Q235 5 358 32Q318 48 126 32Z M227 74H370V90H236Z M367 33H372V129H367Z'],
  ['prowler','EA-6B Prowler','Electronic reconnaissance','Unarmed','support',0,'Surface search and passive emitter bearings','M59 70H89L80 36H143L164 65H261Q292 34 333 48Q381 36 401 59Q487 61 498 89L471 105L190 101Z M68 21H145L157 34H68Z M276 83L144 118H191L347 91Z M232 108H351V120H232Z'],
  ['seaking','SH-3H Sea King','Dipping sonar patrol','Mk 46','asw',2,'Surface search radar','M56 55L34 18H55L98 57L257 77L277 49H381L427 68L450 97L419 113H288L249 94L80 72Z M315 50V24H322V50Z M107 21H526V25H107Z M23 24H80V28H23Z M39 5H43V53H39Z M286 117H369V124H286Z']
 ]){
  const asw=type==='asw',buoys=key==='viking',fighter=key==='tomcat',helo=key==='seaking';
  const count=type==='support'?0:fighter||key==='corsair'?4:2;
  weaponSystems[key]=[[weapon,count,range,type]];
  patrolLimits[key]=helo?[0,140,50,6000,50]:fighter?[180,780,500,40000,100]:[140,buoys||key==='hawkeye'?370:500,200,30000,100];
  flightFits[key]=(count?[count,count/2,0]:[0]).map((n,i)=>({
   name:i===2?(asw?'Acoustic search':'Reconnaissance'):i?'Light load':role,
   ammo:asw?0:n,aswAmmo:asw?n:0,buoys:buoys?(i===2?16:8):0
  }));
  patrolBook[key]=[name,'US Navy · '+role,'Select Nimitz for flight operations. Recall returns this aircraft to the moving carrier.','CVW-8 deployment',wingRef];
  patrolFit[key]=[weapon,radar,helo?'Dipping sonar while hovering at 100 ft or below':buoys?'Sonobuoys and magnetic anomaly detection':'No acoustic search equipment.','CVW-8 deployment',wingRef];
  const groups=wingGroups.filter(g=>g[1]===key).map(g=>g[0]+' × '+g[2]);
  october[key]=['CVW-8 · AJ',groups.join(' · ')+'. Estimated strength. Sortie loads and performance are game estimates.','Typical wing · Table III.C.2',strengthRef];
  aswSources[key]=['CVW-8 deployment',wingRef];
  credits[key]=[name+' · schematic profile','CVW-8 deployment',wingRef];photos[key]=profilePlate(shape,name+' / '+role)
 }
}
function embarkWing(host){
 host.group=0;host.wingName='CVW-8';
 wingGroups.forEach(([squadron,airframe,count,cruise,endurance],group)=>{
  const {x,y,heading}=host;
  for(let n=1;n<=count;n++){
   const name=squadron+' '+patrolBook[airframe][0].split(' ')[0]+' '+String(n).padStart(2,'0');
   assets.push({...unit(name,x,y,heading,0),kind:airframe==='seaking'?'helo':'plane',airframe,squadron,group,number:n,
    base:host,mode:'Ready',goal:{x,y},cruise,endurance,depth:0,radar:true,esm:airframe==='prowler',sonar:false,ammo:0,aswAmmo:0,buoys:0})
  }
 })
}
