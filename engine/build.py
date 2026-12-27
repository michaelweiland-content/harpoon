from pathlib import Path
import json,base64
root=Path(__file__).resolve().parent
src=(root.parent/'North Atlantic Command.html').read_text()
def part(a,b):return src[src.index(a):src.index(b,src.index(a))]
def get(name):return (root/name).read_text()
s=src[:src.index('function sonarReach')]
s=s.replace('</style>',get('style.css')+'</style>').replace('Fleet operations','Northern watch · II').replace('<div id=date class=tag>14 OCT 1986</div>','<div id=date class=tag>14 OCT 1986</div>')
s=s[:s.index('<button class=active data-speed')]+''.join(f'<button data-speed="{x}">{x}×</button>' for x in [1,5,10,60,180,600])+s[s.index('</div>\n<div class=bar><button id=sound'):]
s=s.replace('Mission 01 &nbsp; / &nbsp; GIUK gap','Mission 02 &nbsp; / &nbsp; Iceland Basin').replace('Northern Passage','Echo Passage').replace('<div id=legend', '''<div id=dock><button id=ocean>≋ Ocean</button><button id=ops>✈ Patrols</button><button id=measure>↔ Measure</button><button id=weather>☁ Weather</button></div><div id=legend''').replace('<button id=plus','<button id=wide title="Regional chart">⊙</button><button id=plus')
s=s.replace('<div class=stats id=stats></div>', '''<div id=flightDeck hidden></div><div class=stats id=stats></div><div class=row id=helm><label for=throttle>Speed</label><input id=throttle type=range min=0 max=30 step=1><span id=knots></span><button id=autoSpeed>Auto</button><button id=repair>Damage</button></div>''')
s=s.replace('<button id=fire>', '<label id=mountRow>Weapon<select id=mount aria-label="Escort weapon"></select></label><button id=fire>')
s=s.replace('<div id=aim>', '<button id=patrolAttack>Patrol attack ↗</button><div id=aim>')
s=s.replace('<dialog id=brief>', '<dialog id=extra><div class=row><h2 id=extraTitle></h2><button id=done>Close ✕</button></div><div id=extraBody></div></dialog><dialog id=brief>')
s=s.replace('<script>', '<script>\n/* Three.js license\n'+get('THREE-LICENSE.txt')+'*/\n'+get('three.min.js')+'\n</script><script>')
s=s.replace("dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)","pixelDist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)")
s+=get('ocean.js')+get('fuel.js')+get('simulation.js')
s+=part('const classText','const statusText')+part('const refs=','function vessel(').replace('targets.filter(a=>a.start<=t)','targets.filter(a=>a.seen)').replace("v.alive?'Intact':'Lost'","v.alive?v.hp.toFixed(0)+'%':'Lost'").replace("v.def+' / 1'","v.def+' / 2'").replace("ship name remain unknown.","ship name remain unknown.").replace("if(enemy){\n const line", "if(enemy){details+=trackData(v);\n const line").replace('v.alive&&source','v.alive&&source').replace('if(resumeFile&&!finished&&!document.hidden)run=true','if(resumeFile&&!finished&&!document.hidden)run=true')
s+=part("const clamp=n=>","function sky(")+part("function sky(","function ship(im")+part("$('sound').onclick","let t,ships")
s+=part('function damage(d)','function renderShot(').replace('function damage(d)','function blast(d)')+get('cinema.js')+part('function log(type','const escorts=')+part('const X=x=>','function home()').replace('i+=zoom>1.7?1:2','i+=zoom>4?.5:zoom>1.7?1:2').replace('i++){let y=Y((66-i)','i+=zoom>3?.5:1){let y=Y((66-i)').replace('b.fillStyle=\'#18405a\'','b.fillStyle=\'#18405a\'').replace('b.restore();\n b.fillStyle', 'b.restore();relief();\n b.fillStyle')
s=s.replace("$('use').hidden=!v.alive||finished;", "$('use').hidden=!v.alive||finished||(enemy&&t-v.last>=1200);")
pictures={key:'data:image/jpeg;base64,'+base64.b64encode((root/'photos'/((key if key!='FFG-36' else 'Underwood1982')+'.jpg')).read_bytes()).decode() for key in ['F88','FFG-36','C-01','C-02','C-03','C-04','plane','helo']}
pictures['seahawk']='data:image/svg+xml;base64,'+base64.b64encode((root/'photos/Seahawk.svg').read_bytes()).decode()
pictures['sub']='data:image/svg+xml;base64,'+base64.b64encode((root/'photos/Conqueror.svg').read_bytes()).decode()
s=s.replace('<dialog id=extra>', '<dialog id=lightbox><div class=row><b id=fullTitle></b><button id=exitPhoto>Close ✕</button></div><img id=fullImage></dialog><dialog id=extra>')
s=s.replace('const refs=Object.keys(hulls)',"const refs=Object.keys(hulls)")
s=s.replace("$('guide').onclick=", "refs.push(...Object.entries(patrolBook).map(([id,[name]])=>({id,name,ref:true})));\n$('guide').onclick=")
s=s.replace('const enemy=targets.includes(v),[cls,type,length,weight,max,look,role,noise]=book[v.id];','const enemy=targets.includes(v);')
s=s.replace("$('browse').onchange=()=>inspect(options[+$('browse').value]);", "$('browse').onchange=()=>inspect(options[+$('browse').value]);if(v.helix||v.id==='helix')return helixFile(v);if(v.air||v.id==='A-01')return airFile(v);if(boats[v.id])return submarineFile(v);if(patrolBook[v.id])return patrolFile(v);const [cls,type,length,weight,max,look,role,noise]=book[v.id];")
s=s.replace("if(match)details+=grid", """if(match&&credits[v.id]){
 const sample=enemy&&!v.visual&&cls==='Sovremenny'?'C-04':v.id;
 details=archiveImage(sample,enemy&&!v.visual)+'<details><summary>Schematic silhouette</summary>'+details+'</details>';
 }
 if(match)details+=grid""")
s=s.replace('const classText=',"const photos="+json.dumps(pictures)+";\n"+get('archive.js')+get('october.js')+get('asw.js') +get('defence.js')+get('twin.js')+get('helix.js')+get('capital.js')+get('fleet.js')+get('hunt.js')+"\nconst classText=")
s=s.replace('Paused · 1986 class data · Schematic profiles · Simulated combat','Paused · Period equipment · Simulated stores and combat')
s=s.replace("v.name+' · '+hulls[v.id][2]", "v.name").replace("fit(v.id).project+' · '+cls+' class'","fit(v.id).project+' · '+cls+' class · '+hulls[v.id][2]")
s=s.replace("$('sheet').innerHTML=details;", "if(!enemy)details+=chronology(v.id);$('sheet').innerHTML=details;")
s=s.replace('Ship details ↗','Unit details ↗').replace('Escort weapon','Unit weapon')
s=s.replace('<div class=actions>', '<div id=vertical hidden><label for=level></label><input type=range id=level><output id=levelOrder></output></div><div class=actions>')
s=s.replace('<aside><section>', '<aside><section><div class=row id=picker><select id=unitPicker aria-label="Command unit"></select><button id=locate>Locate</button></div>')
s=s.replace("const classText=a=>","const classText=a=>a.visual?hulls[a.id][1]+' · '+book[a.id][0]:a.air?(a.classified?a.helix?'Probable Ka-27PL · Helix-A':'Probable Tu-95RTs · Bear D':'Unidentified aircraft'):a.submerged?(a.classified?'Probable '+boats[a.id].cls:'Submarine contact'):")
s=s.replace('<div class=actions>', '<label id=contactRow>Track<select id=contactPick aria-label="Target track"></select></label><div class=actions>')
s=s.replace("v.fired?'Missile launch observed.", "v.visual?'Hull identified visually.':v.fired?'Missile launch observed.")
s=s.replace('function inspect(v){\n const file=', 'function showRecord(v){\n const file=')
s=s.replace('<div id=dock>', '<button id=warning hidden></button><div id=dock>').replace('✈ Patrols','✈ Launch / Patrols')
s=s.replace('<div id=vertical hidden>', '<div id=defence><div class=row><button id=evade>Evade</button><button id=autoEvade></button><button id=tow></button></div><small id=defNote></small></div><div id=vertical hidden>')
s=s.replace('<div id=vertical hidden>', '<div id=steer hidden><label for=headingOrder>Heading °T</label><input id=headingOrder type=number step=1 min=0 max=359 required><button id=steerGo>Steer</button><button id=hold>Hold</button></div><div id=vertical hidden>')
s=s.replace('<div id=dock>', '<div id=dock><button id=baseOps>✈ Keflavík</button>')
s=s.replace('<div id=fleet></div>','<div id=fleet></div><button id=baseRoster></button><div id=turns></div>')
s=s.replace('<div id=steer hidden>', '<button id=cap hidden></button><div id=hawkSensors hidden><small id=hawkNote></small><div class=row><button id=esm></button><button id=mad></button></div></div><div id=fuelReadout hidden></div><div id=steer hidden>')
s+=get('base.js')+get('groups.js')+get('interface.js')+'\n</script></html>'
s=s.replace("['F88','FFG-36'].includes(v.id)", "['F88','FFG-36','FFG-40','FFG-39'].includes(v.id)")
s=s.replace("if(match&&credits[v.id]){","if(match&&v.id===flagshipId){details=archiveImage(v.id)}else if(match&&credits[v.id]){")
s=s.replace('function illustration(id){', "function illustration(id){if(/^0[456]$/.test(id))id='0'+(Number(id)-3);")
s=s.replace("const classText=a=>", "const classText=a=>hunt&&!a.visual?(a.classified?book[a.id][0]+(a.air?'':' class'):a.air?'Unidentified aircraft':'Unidentified surface vessel'):")
s=s.replace("const refs=Object.keys(hulls).map", "const refs=Object.keys(hulls).filter(id=>!hunt||['C-01','C-02','C-04','CVN-68','FFG-36','FFG-40','FFG-39','C-05','BB-61'].includes(id)).map")
s=s.replace("if(match&&v.id===flagshipId)", "if(match&&(v.id===flagshipId||['CVN-68','BB-61','SL7','C-05'].includes(v.model||v.id)))")
s=s.replace("if(enemy&&match)$('subtitle').textContent='Soviet Navy · '", "if(enemy&&match)$('subtitle').textContent=(hunt?'US Navy · ':'Soviet Navy · ')")
s=s.replace("v.ammo+' / 4'", "v.ammo+(v.id==='C-05'?' / 20':hunt?' / 8':' / 4')").replace("v.def+' / 2'", "v.def+(v.id==='C-05'?' / 12':hunt||v.id==='BB-61'?' / 6':' / 2')")
s=s.replace("Radar and machinery noise point to the same class.", "Sensor reports indicate a probable class.")
missions=[
 ('echo','Echo Passage','Escort two of three merchants.'),
 ('twin','Twin Passage','Protect two convoy columns.'),
 ('carrier','Northern Shield','Escort Nimitz through the centre gate.'),
 ('battle','Iron Crossing','Keep Iowa afloat and sink two destroyers.'),
 ('hunt','Red Horizon','Soviet command · Find and sink Nimitz.'),
 ('breakout','Polar Breakout','Soviet command · Sink Nimitz and recover a destroyer.'),
 ('sealift','Ocean Relay','Soviet command · Stop three military transports.'),
 ('duel','Divided Sea','Soviet command · Stop two capital groups.'),
 ('station','Northern Anchor','NATO · Cover Iowa and both convoys.')
]
for number,(key,name,summary) in enumerate(missions,2):
 page=s.replace("const scenario='echo';", f"const scenario='{key}';").replace('Echo Passage',name).replace('Mission 02',f'Mission {number:02}')
 orders={'sealift':'','duel':'','station':'','echo':'','hunt':'','breakout':'','twin':'Broadsword and Underwood screen the North column. Halyburton and Doyle screen South.',
  'carrier':'Keep USS Nimitz afloat and sail her through the amber centre gate. Choose a squadron and aircraft on her flight deck. CVW-8 has 86 aircraft at estimated 1986 strength. Launching a Tomcat directly enables automatic interception of confirmed air tracks within range. Carrier aircraft recover aboard Nimitz.',
  'battle':'Keep USS Iowa afloat and destroy at least two hostile destroyers. Switch between her 16-inch main battery and Harpoon missiles. Protect her from submarines with the frigates and aircraft.'}[key]
 if key in ('hunt','breakout','sealift','duel'):
  page=page.replace('Escort at least 2 of 3 merchants to Gate Echo.',summary).replace('Task force 07','Northern Fleet').replace('TF 07','USSR').replace('Northern watch · II','Soviet command')
 elif key!='echo':
  page=page.replace('Escort at least 2 of 3 merchants to Gate Echo.',summary).replace('prepare two P-3Cs','prepare four P-3Cs')
  page=page.replace('Bring at least two merchants to Gate Echo within nine simulated hours.', 'Deliver at least two merchants per column by 15:00 UTC. Losing two in either column ends the mission.')
  page=page.replace('Fictional NATO convoy.', 'Fictional NATO exercise. '+orders+' Both columns face surface and submarine contacts.')
  if key=='carrier':page=page.replace('Click Attack C-01, then Start.', 'Launch an Intruder and assign C-01, then Start.')
 menu='<nav class="scenarioNav">'+''.join(f'<a class="scenarioLink" href="{title}.html" target="_blank" rel="noopener">{title} ↗<small>{goal}</small></a>' for k,title,goal in missions if k!=key)+'</nav>'
 page=page.replace('<div class=row><button id=restart>', menu+'<label class="challengeChoice">Difficulty on restart <select id="levelChoice"><option value="low">Low · slower attacks</option><option value="medium">Medium · standard</option><option value="high">High · aggressive attacks</option></select></label><div class=row><button id=restart>')
 (root.parent/(name+'.html')).write_text(page)
