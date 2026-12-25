// Additional class records for the fictional two-column exercise.
if(twin){
 for(const [id,name,year] of [['FFG-40','Halyburton',1984],['FFG-39','Doyle',1983]]){
  hulls[id]=['us','USS '+name,year];
  book[id]=book['FFG-36'];
  weaponSystems[id]=weaponSystems['FFG-36'];
  defences[id]=defences['FFG-36'];
 }
 october['FFG-40']=['Exercise assignment','Commissioned in 1984. Iceland Basin position and helicopter assignment are unverified.','US Navy record','https://www.history.navy.mil/research/archives/Collections/command-operations-reports/ships/h/halyburton-ffg-40-i.html'];
 october['FFG-39']=['Exercise assignment','Commissioned 21 May 1983. The Navy lists two SH-60Bs as capacity. This exercise assigns one. Location on 14 October unconfirmed.','US Navy ship history','https://www.history.navy.mil/research/histories/ship-histories/danfs/d/doyle--ffg-39--ii-1983-2011.html'];
 book['FFG-39']=[...book['FFG-36']];
 book['FFG-39'][3]=4050;
 book['FFG-39'][4]=29;
 for(const [i,name] of ['Cairn','Drift','Rowan'].entries()){
  const id='0'+(4+i);
  book[id]=[...book['0'+(1+i)]];book[id][0]=name
 }
 boats['S-03']={...boats['S-01'],name:'Victor I · exercise boat',record:'Additional fictional Victor I contact. The linked history concerns the class example K-481.'};
 book['S-03']=book['S-01'];hulls['S-03']=['ss',boats['S-03'].name];defences['S-03']=defences['S-01'];
 book['A-02']=book['A-01']
}
