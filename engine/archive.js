// Captions identify the photograph, not a claimed deployment in the scenario.
const credits={
 seahawk:['SH-60B Seahawk · original schematic','Type reference · National Naval Aviation Museum','https://www.history.navy.mil/content/history/museums/nnam/explore/collections/aircraft/s/sh-60b-seahawk.html'],
 F88:['HMS Broadsword · 1982','U.S. National Archives · 330-CFD-DN-SC-87-01110','https://catalog.archives.gov/id/6416348'],
 'FFG-36':['USS Underwood · Sea trials, 5 May 1982','Bath Iron Works / U.S. Navy · DN-SC-83-07304','https://www.navsource.net/archives/07/0736.htm'],
 'C-01':['Otlichnyy · 24 March 1986','Defense Imagery · DN-SC-87-00435','https://commons.wikimedia.org/wiki/File:Otlichnyy1986.jpg'],
 'C-02':['Otchayannyy · August 1986','U.S. Navy · DN-ST-86-11163','https://commons.wikimedia.org/wiki/File:Otchayannyy.jpg'],
 'C-03':['Slava · 28 January 1986','PH1 Paul D. Goodrich / U.S. Navy · DN-SC-86-03642','https://commons.wikimedia.org/wiki/File:Cruiser_Slava_port_beam_view_1986.jpg'],
 'C-04':['Sovremennyy · August 1982','U.S. Navy · DN-SN-82-11060','https://commons.wikimedia.org/wiki/File:Sovremennyy.jpg'],
 sub:['HMS Conqueror · 1982 profile','Mike1979 Russia · Wikimedia Commons','https://commons.wikimedia.org/wiki/File:Churchill-class_SSN.svg'],
 helo:['Lynx HAS.2 aboard HMS Amazon · 1 June 1986','U.S. Navy · DN-SC-87-04003','https://commons.wikimedia.org/wiki/File:Lynx_HAS2_on_HMS_Amazon_(F169)_at_Pearl_Harbor_1986.JPEG'],
 plane:['VP-5 P-3C Orion · circa 1988 · Type reference','U.S. Navy · DN-ST-89-01965','https://commons.wikimedia.org/wiki/File:P-3C_Orion_of_VP-5_in_flight_c1988.JPEG']
};
const patrolBook={
 seahawk:['Sikorsky SH-60B Seahawk','US Navy · LAMPS III','Each US frigate operates its own detachment. Radar searches for surface contacts. ESM reports bearings without providing a firing fix. Drop sonobuoys for acoustic classification. Low-altitude magnetic cues are automatic with MAD enabled.','SH-60B history','https://www.history.navy.mil/content/history/museums/nnam/explore/collections/aircraft/s/sh-60b-seahawk.html'],
 sub:['HMS Conqueror','Royal Navy · Churchill class · S48','Nuclear-powered attack submarine, completed in 1971 and paid off in 1990. In 1982 Conqueror fired Mk 8 Mod 4 torpedoes at General Belgrano. The October 1986 patrol here is fictional. The straight-running torpedo holds its course after launch. A turn by the target can spoil the shot.','Submarine history','https://rnsubs.co.uk/index.php?PageID=925'],
 helo:['Westland Lynx HAS.2','Royal Navy · Shipborne helicopter','Sea Skua was carried by Royal Navy Lynxes during the Falklands War. This exercise assigns a Lynx to Broadsword. The photograph shows the type aboard another ship.','Lynx service history','https://www.navylookout.com/in-focus-the-wildcat-multi-role-helicopter-in-service-with-the-royal-navy/'],
 plane:['Lockheed P-3C Orion','US Navy · VP-8 · Update II.5 · Keflavík','The Orion flies from Keflavík. Drop sonobuoys over open water to listen at fixed positions. The photograph shows a different squadron and year.','Orion variant history','https://man.fas.org/dod-101/sys/ac/p-3.htm']
};
navies.uk.arms='Four MM38 Exocet launchers · Two Sea Wolf systems · Two 40/60 Bofors guns · Two triple STWS Mk II torpedo mounts';
navies.uk.sources.unshift(['1986 Navy Days programme','https://britishempire.co.uk/article/plymouth/1986navydays.pdf#page=15']);
navies.us.arms='Mk 13 launcher shared by RGM-84 Harpoon and SM-1MR Standard · Mk 75 76 mm gun · Phalanx · Two triple Mk 32 torpedo mounts';
navies.dd.attack='3M80 Moskit';navies.cg.attack='P-500 Bazalt';
function archiveImage(id,reference=false){
 const [title,credit,href]=credits[id];
 return `<figure class="archive"><button data-expand="${id}" title="Enlarge reference"><img src="${photos[id]}" alt="${title}"><span>⤢ Full ${id==='sub'||id==='seahawk'||photos[id].startsWith('data:image/svg')?'profile':'photo'}</span></button><figcaption>${reference?'Class example · ':''}${title}<br><a href="${href}" target="_blank" rel="noopener">${credit} ↗</a>${id==='sub'?' · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0 · Original SVG</a>':''}</figcaption></figure>`
}
function patrolFile(v){
 const [name,subtitle,text,label,link]=patrolBook[v.id];
 $('fileTag').textContent='Recognition guide';
 $('fileName').textContent=name;$('subtitle').textContent=subtitle;
 const unit=v.flight||(aircraftType(selected)===v.id?selected:assets.find(s=>aircraftType(s)===v.id));
 if(largeHunt&&unit.kind==='sub'&&unit.name!=='K-481'){
  $('fileName').textContent=unit.name;
  $('subtitle').textContent='Soviet Navy · Project 671 · fictional second boat. K-481 is the class reference.'
 }
 if(seahawk(unit)||unit.squadron||hunt&&unit.kind==='helo')$('subtitle').textContent+=' · '+unit.name+' / '+unit.base.name;
 $('sheet').innerHTML=archiveImage(v.id)+patrolHardware(v.id)+'<p>'+text+'</p><div class="evidence"><small>Game weapons</small><div>'+mounts(unit).map(m=>m.name).join(' · ')+'</div></div><div class="evidence"><small>Reference</small><a href="'+link+'" target="_blank" rel="noopener">'+label+' ↗</a>'+(v.id==='sub'&&!hunt?'<a href="https://www.navweaps.com/Weapons/WTBR_PostWWII.php" target="_blank" rel="noopener">Mk 8 service record ↗</a>':'')+'</div><p class="dim">The scenario uses period-compatible systems. Available shots are game limits, not a documented inventory.</p>';
 $('use').hidden=finished||v.id!=='plane'&&!commandable(unit);
 $('use').textContent=v.id==='plane'?'Keflavík air operations':'Select unit';
 $('use').onclick=()=>{if(v.id==='plane'){const live=resumeFile;resumeFile=false;$('file').close();basePanel();if(live)resume=true;return}choose(unit);$('file').close();if($('extra').open)$('extra').close()};
}
document.addEventListener('click',e=>{
 const k=e.target.closest('[data-expand]')?.dataset.expand;
 if(!k)return;
 $('fullImage').src=photos[k];$('fullImage').alt=credits[k][0];$('fullTitle').textContent=credits[k][0];$('lightbox').showModal()
});
$('exitPhoto').onclick=()=>$('lightbox').close();
