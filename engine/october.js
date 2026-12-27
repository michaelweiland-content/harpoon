// Deployment evidence is separate from a class fit or the date of a photograph.
const october={
 seahawk:['Exercise assignment','One SH-60B per US frigate. Exact airframes and embarked complements on 14 October are unverified.','Doyle history','https://www.history.navy.mil/research/histories/ship-histories/danfs/d/doyle--ffg-39--ii-1983-2011.html'],
 F88:['Exercise assignment','Listed with the 2nd Frigate Squadron and on Armilla Patrol during 1986. Position and embarked flight on 14 October unconfirmed.','Royal Navy deployments','https://www.naval-history.net/xGW-RNOrganisation1947-2013.htm'],
 'FFG-36':['Exercise assignment','NAVSEA lists Caribbean operations in 1986 and the North Atlantic in 1987. The Iceland Basin assignment is fictional.','NAVSEA deployment summary','https://www.navsea.navy.mil/Portals/103/Documents/TeamShips/SEA21/InactiveShips/Historic/2013/UNDERWOOD.pdf#page=2'],
 'C-01':['Exercise assignment','Otlichnyy was damaged off Sicily in May, repaired in June and completed that deployment on 18 July. October position unconfirmed.','Ship chronology','https://wiki.lesta.ru/ru/Отличный_(1981)'],
 'C-02':['October activity','Otchayannyy took part in group weapons exercises on 9 and 21 October. Its position on the 14th remains unverified.','Service chronology','https://37kp.ru/эскадренный-миноносец-отчаянный/'],
 'C-03':['Mediterranean · Guide only','Slava served in the Mediterranean from 5 June 1986 to 25 January 1987. Excluded from the Iceland Basin exercise.','Black Sea Fleet history','https://flot.com/nowadays/structure/black/gettogether.htm'],
 'C-04':['October activity','Sovremennyy participated in a 56th Destroyer Brigade gunnery exercise on 9 October. Its Iceland Basin position is fictional.','Service chronology','https://ru.wikipedia.org/wiki/Современный_(эсминец)'],
 sub:['Exercise assignment','In service from 1971 to 1990. The patrol area, refit state and magazine on 14 October could not be established.','Boat record','https://rnsubs.co.uk/index.php?PageID=925'],
 helo:['Exercise assignment','A shipborne Royal Navy HAS.2 is assigned to Broadsword here. The actual flight, variant and stores that day remain unconfirmed.','Broadsword Association','https://hmsbroadsword.co.uk/type%2022.html'],
 plane:['Deployment documented','VP-8 deployed P-3C Update II.5 aircraft to Keflavík from 24 May to 10 November 1986. The mission, airframe and weapon load are fictional.','VP-8 deployment table','https://en.wikipedia.org/wiki/VP-8#Major_overseas_deployments']
};
const patrolFit={
 seahawk:['Up to two Mk 46 torpedoes · no anti-ship missile assigned','AN/APS-124 surface search · AN/ALQ-142 passive electronic support','Sonobuoys (25 tubes) · AN/ASQ-81 towed magnetic anomaly detector · no dipping sonar. Acoustic reports are shared across the exercise network.','Seahawk equipment','https://www.airandspaceforces.com/app/uploads/1993/07/0793_July1993.pdf#page=84'],
 sub:['Six 21-inch tubes · Mk 8, Mk 24 Tigerfish and Sub-Harpoon. Use Mk 8 against ships and Tigerfish against submarines.','Type 1006 surface search · available at the surface in this simulation','Type 2020 and Type 2026 towed array reported for the upgraded class. Passive listening modelled.','Churchill class','https://rnsubs.co.uk/index.php?PageID=boats%2Fsubs%2Fchurchill-class.html'],
 helo:['Sea Skua for surface attack · Mk 46 torpedoes on anti-submarine sorties','Ferranti Seaspray Mk 1','No dipping sonar in the British strike configuration.','Naval Lynx variants','https://gvgoebel.nekoweb.org/av/avlynx_2.html'],
 plane:['AGM-84 Harpoon · Mk 46 torpedoes · Selectable patrol, strike and ASW loads','AN/APS-115 family · surface search','AN/AQA-7 family acoustic processing via expendable sonobuoys. Magnetic anomaly detection supplies an additional low-flight cue. Period equipment reference, individual modification state unknown.','US Navy P-3C characteristics, 1984','https://static1.squarespace.com/static/5e25b3811195f14156e54b35/t/5f943e1b736e6b0808fe7c5b/1603550752755/P-3C%2BSAC.pdf#page=12']
};
function evidenceRow(label,content){
 return '<div class="evidence"><small>'+label+'</small><div>'+content+'</div></div>'
}
function archiveLink(label,url){
 return '<a target="_blank" rel="noopener" href="'+url+'">'+label+' ↗</a>'
}
function chronology(id){
 const entry=october[id];
 if(!entry)return evidenceRow('October 1986','Fictional merchant · Unarmed · Navigation radar assumed. No military search sensors or sonar.');
 const [status,notes,label,url]=entry;
 return evidenceRow('October 1986','<b class="mint">'+status+'</b><br>'+notes+' '+archiveLink(label,url))
}
function patrolHardware(id){
 const [weapons,radar,sonar,label,url]=patrolFit[id];
 return chronology(id)+evidenceRow('Weapons',weapons+' '+archiveLink(...aswSources[id]))+evidenceRow('Radar',radar)+evidenceRow('Acoustics',sonar+' '+archiveLink(label,url))
}
navies.uk.sources[1]=['Broadsword Association','https://hmsbroadsword.co.uk/type%2022.html'];
navies.uk.radar='Type 967 air and 968 surface search · Type 910 Sea Wolf tracking · Type 1006 navigation';
navies.us.sonar='AN/SQS-56 hull sonar. AN/SQR-19 is listed in later inventories. October installation unverified and excluded here.';
navies.uk.air='Hangar capacity · two Lynx helicopters. One Lynx HAS.2 assigned in this exercise.';
navies.us.air='Long-hull aviation facilities · One SH-60B Seahawk assigned per frigate in this exercise';
navies.cg.sources[0]=['Project 1164 equipment','https://naval-encyclopedia.com/cold-war/ussr/slava-class-cruisers.php'];

navies.uk.arms+=' · Mk 46 ASW torpedoes';
navies.us.arms+=' · Mk 46 ASW torpedoes';
navies.uk.sources.push(['Type 22 torpedo options','https://revistamarina.cl/revistas/1997/3/gjordana.pdf#page=7']);
const aswSources={
 seahawk:['LAMPS III programme','https://tile.loc.gov/storage-services/service/sgp/sgpmbb/00416158770/00416158770.pdf#page=7'],
 sub:['Tigerfish history','https://www.shipsproject.org/A7Project/downloads/1984%20Friedman%20Submarine%20Design%20%26%20Development.pdf#page=86'],
 helo:['Lynx Mk 46 action report','https://assets.publishing.service.gov.uk/media/5a796b85e5274a2acd18cafb/hms_antrim_enc1.pdf#page=10'],
 plane:['Orion sensors and Mk 46','https://www.govinfo.gov/content/pkg/CPRT-95HPRT35725/pdf/CPRT-95HPRT35725.pdf#page=120']
};
