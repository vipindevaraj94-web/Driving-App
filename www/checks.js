/* Vorfahrt: vehicle checks (Sicherheitskontrolle / Abfahrtkontrolle).
   Before the practical test the examiner may ask a few questions about the car: tyres, lights,
   fluids, warning lamps, safety kit. Step 1: show where you would check it. Step 2: answer.
   All drawings and wording are original. */
(()=>{'use strict';
const V=window.VFT;if(!V)return;
const esc=V.esc,ls=V.ls,$=s=>document.querySelector(s);
const ST=Object.assign({lv:{},rounds:0,best:null},ls.get('vcheck',{}));
const save=()=>ls.set('vcheck',ST);

/* ---------- the checks ---------- */
/* p = part to show, s = scene holding it; q = question, a = answers (first is right) */
const CK=[
 {id:'tread',ar:'Tyres',s:'car',p:'tyre',de:'Prüfen Sie die Profiltiefe der Reifen.',en:'Check the tyre tread depth.',
  q:'What is the legal minimum tread depth for cars?',a:['1.6 mm','1.0 mm','3 mm','4 mm'],
  w:'1.6 mm across the main grooves is the legal minimum. Small bars in the grooves (wear indicators, marked TWI on the sidewall) show when you reach it. Experts recommend about 3 mm for summer and 4 mm for winter tyres. Also look for cuts, bulges and nails.'},
 {id:'press',ar:'Tyres',s:'car',p:'door',de:'Wo finden Sie den vorgeschriebenen Reifendruck?',en:'Where do you find the correct tyre pressure?',
  q:'When should you check the tyre pressure?',a:['With cold tyres, before a longer drive','Right after a fast Autobahn drive','Only when a tyre looks flat'],
  w:'The values are on a sticker in the driver\'s door frame or inside the fuel flap, and in the owner\'s manual. Check with cold tyres, and raise the pressure for a full load.'},
 {id:'winter',ar:'Tyres',s:'car',p:'tyre',de:'Woran erkennen Sie einen Winterreifen?',en:'How do you recognise a winter tyre?',
  q:'Which marking counts for winter conditions (black ice, snow, slush)?',a:['The Alpine symbol: a mountain with a snowflake','M+S on its own','Any tyre with more than 4 mm tread'],
  w:'In wintry conditions you may only drive with tyres that carry the Alpine symbol (mountain with snowflake). Tyres marked only M+S no longer count. Without them you risk a fine and points.'},
 {id:'oil',ar:'Engine',s:'engine',p:'dip',de:'Prüfen Sie den Motorölstand.',en:'Check the engine oil level.',
  q:'How do you check the oil correctly?',a:['Car level, engine off and a few minutes cooled; pull the dipstick, wipe it, push it back in, pull it again and read between MIN and MAX','With the engine running, so the oil is spread out','Open the oil filler cap and look inside'],
  w:'The dipstick usually has a yellow or orange handle. The level must be between the MIN and MAX marks. Top up through the filler cap with the oil type from the manual, a little at a time.'},
 {id:'oilfill',ar:'Engine',s:'engine',p:'oilcap',de:'Wo füllen Sie Motoröl nach?',en:'Where do you top up engine oil?',
  q:'The level is just at MIN. What do you do?',a:['Top up a little of the right oil and check again; do not go over MAX','Fill it until the oil overflows','Mix in any oil you have, the type does not matter'],
  w:'The filler cap on top of the engine shows an oil can. Too much oil can damage the engine just like too little.'},
 {id:'cool',ar:'Engine',s:'engine',p:'cool',de:'Zeigen Sie den Ausgleichsbehälter für das Kühlmittel.',en:'Show the coolant expansion tank.',
  q:'When may you open the coolant tank?',a:['Only when the engine is cold','Any time','Only when the engine is hot, so you see the real level'],
  w:'The coolant system is under pressure when hot; hot coolant can spray out and scald you. Check the level between MIN and MAX with a cold engine.'},
 {id:'brakef',ar:'Engine',s:'engine',p:'brake',de:'Prüfen Sie den Stand der Bremsflüssigkeit.',en:'Check the brake fluid level.',
  q:'The brake fluid is below MIN. What does that mean?',a:['The pads may be worn or there may be a leak: have the brakes checked at a workshop','Nothing, it evaporates normally','Top up with water'],
  w:'The small reservoir near the bulkhead is usually see-through with MIN and MAX marks. Brake fluid falls slowly as the pads wear; a sudden drop points to a leak.'},
 {id:'washer',ar:'Engine',s:'engine',p:'washer',de:'Wo füllen Sie Scheibenwaschwasser nach?',en:'Where do you top up the washer fluid?',
  q:'What do you add in winter?',a:['Washer fluid with antifreeze (Frostschutz)','Coolant','Plain water is enough'],
  w:'The cap shows a windscreen with a spray of water. A clear windscreen is part of safe driving; you must be able to see properly.'},
 {id:'lights',ar:'Lights',s:'cockpit',p:'lsw',de:'Schalten Sie das Abblendlicht ein und prüfen Sie die Beleuchtung.',en:'Switch on the dipped headlights and check the lights.',
  q:'How can you check your own brake lights?',a:['Ask someone to look, or use the reflection in a window or garage door','You cannot, so skip it','Switch on the hazard lights instead'],
  w:'Walk round the car: dipped and main beam, sidelights, indicators, rear and number plate lights. Before you open the driver\'s door to get out, do a shoulder check for traffic.'},
 {id:'hazard',ar:'Lights',s:'cockpit',p:'haz',de:'Schalten Sie die Warnblinkanlage ein.',en:'Switch on the hazard warning lights.',
  q:'When do you use the hazard lights?',a:['When your car is a danger to others, for example after a breakdown or at the end of a jam','To park for a moment in the second row','To thank another driver'],
  w:'The button with the red triangle works even with the ignition off. It warns others; it does not allow you to park where you otherwise may not.'},
 {id:'fog',ar:'Lights',s:'cockpit',p:'lsw',de:'Wo schalten Sie die Nebelschlussleuchte ein?',en:'Where do you switch on the rear fog light?',
  q:'When may you use the rear fog light?',a:['Only when fog limits visibility to less than 50 m; then drive at most 50 km/h','Whenever it rains','At night on the Autobahn'],
  w:'It is usually on the light switch, marked with a lamp, wavy line and straight rays. It is very bright, so switch it off as soon as visibility improves.'},
 {id:'horn',ar:'Cockpit',s:'cockpit',p:'horn',de:'Prüfen Sie die Hupe.',en:'Check the horn.',
  q:'When may you use the horn?',a:['To warn of danger, and outside towns to announce that you are overtaking','To greet friends','When the car in front is slow to pull away at green'],
  w:'Short signals only. In town the horn is for danger only. Flashing the headlights is allowed for the same reasons outside towns.'},
 {id:'lamp',ar:'Cockpit',s:'cockpit',p:'dash',de:'Was bedeutet die rote Öldruck-Kontrollleuchte?',en:'What does the red oil pressure warning lamp mean?',
  q:'It lights up while you are driving. What do you do?',a:['Stop safely as soon as possible and switch the engine off','Drive on and top up at the next fuel station','It only means a service is due soon'],
  w:'Red warning lamps mean stop: oil pressure, brakes, coolant temperature, charging. Yellow or amber lamps mean a fault to have checked soon. Green and blue lamps only show that something is on.'},
 {id:'pbrake',ar:'Cockpit',s:'cockpit',p:'pb',de:'Prüfen Sie die Feststellbremse.',en:'Check the parking brake.',
  q:'How do you know the parking brake works?',a:['Apply it: the warning lamp lights and the car does not roll even with a little gas','Pull it and drive off; the engine will show if it is on','It only needs checking at the TÜV inspection'],
  w:'It may be a lever between the seats or a button marked P in a circle. On a slope, apply it firmly; with a manual gearbox also leave it in gear.'},
 {id:'steer',ar:'Cockpit',s:'cockpit',p:'wheel',de:'Das Lenkradschloss ist eingerastet. Was tun Sie?',en:'The steering lock is engaged. What do you do?',
  q:'The key will not turn (or the engine will not start).',a:['Turn the steering wheel slightly to and fro while you turn the key or press start','Force the key harder','Call the breakdown service'],
  w:'The lock engages when you turn the wheel with the engine off. Moving the wheel a little takes the load off the lock pin.'},
 {id:'tri',ar:'Safety kit',s:'boot',p:'tri',de:'Wo ist das Warndreieck?',en:'Where is the warning triangle?',
  q:'On a country road, how far behind your car do you put it?',a:['About 100 m','About 10 m','About 500 m'],
  w:'Rough guide: about 50 m in town, about 100 m on country roads, at least 200 m on the Autobahn. Further before bends and hilltops. Put on your warning vest first and walk behind the crash barrier.'},
 {id:'kit',ar:'Safety kit',s:'boot',p:'kit',de:'Zeigen Sie den Verbandkasten.',en:'Show the first-aid kit.',
  q:'What must every car carry?',a:['A first-aid kit, a warning triangle and at least one warning vest','A fire extinguisher','A spare set of bulbs'],
  w:'The first-aid kit must be complete and must not be past its use-by dates. Many drivers keep one warning vest per seat, within reach.'},
 {id:'vest',ar:'Safety kit',s:'boot',p:'vest',de:'Wo ist die Warnweste?',en:'Where is the warning vest?',
  q:'Where is the best place to keep it?',a:['Within reach in the cabin, so you can put it on before you step out','Under the spare wheel','At home, so it stays clean'],
  w:'One vest is required. Kept in the door pocket you can put it on before you get out onto the road.'}
];
const BY=Object.fromEntries(CK.map(c=>[c.id,c]));
const PART={tyre:'Tyre',door:'Driver\'s door frame',lf:'Headlight',lr:'Rear light',bonnet:'Bonnet',cabin:'Cockpit',boot:'Boot',
  dip:'Oil dipstick',oilcap:'Oil filler cap',cool:'Coolant expansion tank',brake:'Brake fluid reservoir',washer:'Washer fluid tank',batt:'Battery',air:'Air filter box',
  lsw:'Light switch',haz:'Hazard light button',horn:'Horn (centre of the steering wheel)',dash:'Warning lamps',pb:'Parking brake',wheel:'Steering wheel',vent:'Air vent',
  tri:'Warning triangle',kit:'First-aid kit',vest:'Warning vest',spare:'Spare wheel / repair kit',bag:'Shopping bag'};
const SCN={car:'The car from above',engine:'Under the bonnet',cockpit:'In the driver\'s seat',boot:'The open boot'};

/* ---------- drawings (SVG) ---------- */
const hs=(p,inner,lab)=>`<g class="vc-hs" data-p="${p}" tabindex="0" role="button" aria-label="${esc(lab||PART[p]||p)}">${inner}</g>`;
function svgCar(){return`<svg viewBox="0 0 420 250" class="vc-svg" aria-label="${SCN.car}">
 <rect x="0" y="0" width="420" height="250" rx="18" class="vc-bgr"/>
 <text x="392" y="129" class="vc-cap" transform="rotate(90 392 129)">front</text>
 ${['70,40','268,40','70,196','268,196'].map(xy=>{const[x,y]=xy.split(',');return hs('tyre',`<rect x="${x}" y="${y}" width="58" height="22" rx="7" fill="#1d1f22"/><g stroke="#4a4d52" stroke-width="2">${[0,1,2,3,4,5].map(i=>`<line x1="${+x+6+i*9}" y1="${+y+3}" x2="${+x+6+i*9}" y2="${+y+19}"/>`).join('')}</g>`)}).join('')}
 <path d="M48 70 Q48 52 70 52 L320 52 Q372 56 378 92 L378 158 Q372 194 320 198 L70 198 Q48 198 48 180 Z" fill="#2f6fd6" stroke="#1d4f9f" stroke-width="2"/>
 ${hs('bonnet',`<path d="M282 60 L318 60 Q366 64 370 96 L370 154 Q366 186 318 190 L282 190 Q292 125 282 60Z" fill="#3a7ce3"/><line x1="300" y1="80" x2="300" y2="170" stroke="#2a62bf" stroke-width="2"/>`)}
 ${hs('cabin',`<path d="M248 66 Q258 125 248 184 L150 184 Q144 125 150 66 Z" fill="#1c2a3a"/><path d="M262 64 Q274 125 262 186 L250 184 Q260 125 250 66Z" fill="#7fb0e6" opacity=".9"/><rect x="164" y="80" width="70" height="90" rx="10" fill="#26374b"/><circle cx="214" cy="92" r="11" fill="none" stroke="#9fb3c8" stroke-width="3"/>`)}
 ${hs('door',`<rect x="176" y="52" width="66" height="12" rx="3" fill="#2a62bf" stroke="#ffffff" stroke-opacity=".5"/><rect x="232" y="54" width="7" height="8" fill="#f4f4f4"/>`)}
 ${hs('boot',`<path d="M56 70 Q56 60 72 60 L128 60 Q120 125 128 190 L72 190 Q56 190 56 180Z" fill="#3a7ce3"/><path d="M130 64 Q122 125 130 186 L146 184 Q140 125 146 66Z" fill="#7fb0e6" opacity=".85"/>`)}
 ${hs('lf',`<path d="M360 62 Q374 70 377 88 L366 86 Q362 72 352 64Z" fill="#fff6c8"/><path d="M360 188 Q374 180 377 162 L366 164 Q362 178 352 186Z" fill="#fff6c8"/>`)}
 ${hs('lr',`<rect x="48" y="64" width="8" height="22" rx="3" fill="#d8262a"/><rect x="48" y="164" width="8" height="22" rx="3" fill="#d8262a"/>`)}
 <rect x="232" y="44" width="10" height="7" rx="2" fill="#244f96"/><rect x="232" y="199" width="10" height="7" rx="2" fill="#244f96"/>
 <text x="300" y="129" class="vc-lbl">Bonnet</text><text x="199" y="130" class="vc-lbl">Cockpit</text><text x="92" y="129" class="vc-lbl">Boot</text>
</svg>`}
function svgEngine(){return`<svg viewBox="0 0 420 250" class="vc-svg" aria-label="${SCN.engine}">
 <rect x="0" y="0" width="420" height="250" rx="18" fill="#2a2e33"/><rect x="14" y="14" width="392" height="222" rx="14" fill="#353a40"/>
 <text x="210" y="244" class="vc-cap" fill="#9aa3ad">windscreen at the top · front bumper at the bottom</text>
 <rect x="130" y="70" width="170" height="110" rx="14" fill="#4b5158"/><g stroke="#3a3f45" stroke-width="4">${[0,1,2,3,4,5,6].map(i=>`<line x1="${150+i*22}" y1="84" x2="${150+i*22}" y2="166"/>`).join('')}</g>
 ${hs('air',`<rect x="312" y="110" width="80" height="60" rx="10" fill="#1f2226"/><rect x="322" y="120" width="60" height="40" rx="6" fill="#26292e"/>`)}
 ${hs('oilcap',`<circle cx="215" cy="98" r="17" fill="#111"/><circle cx="215" cy="98" r="12" fill="#f0b400"/><path d="M206 101 h12 l4 -5 h3 M208 101 v-5 h8" stroke="#111" stroke-width="2" fill="none"/>`)}
 ${hs('dip',`<line x1="122" y1="150" x2="140" y2="128" stroke="#9ba1a8" stroke-width="3"/><circle cx="116" cy="158" r="10" fill="none" stroke="#ff8f1a" stroke-width="6"/>`)}
 ${hs('cool',`<rect x="320" y="30" width="62" height="60" rx="12" fill="#e9edf1" opacity=".92"/><rect x="324" y="56" width="54" height="30" rx="8" fill="#f06ba8" opacity=".85"/><circle cx="351" cy="34" r="12" fill="#1a1a1a"/><path d="M345 38 l6 -10 l6 10z" fill="#f5c400"/><line x1="326" y1="50" x2="336" y2="50" stroke="#555" stroke-width="2"/><line x1="326" y1="74" x2="336" y2="74" stroke="#555" stroke-width="2"/>`)}
 ${hs('brake',`<rect x="60" y="26" width="44" height="36" rx="8" fill="#e8e2c4" opacity=".92"/><rect x="64" y="40" width="36" height="18" rx="5" fill="#c9b062"/><circle cx="82" cy="28" r="10" fill="#f2c000"/><circle cx="82" cy="28" r="5" fill="none" stroke="#111" stroke-width="2"/>`)}
 ${hs('washer',`<rect x="40" y="168" width="60" height="50" rx="12" fill="#d7e6f3" opacity=".9"/><circle cx="70" cy="172" r="12" fill="#1f6fd1"/><path d="M62 176 q8 -10 16 0" stroke="#fff" stroke-width="2" fill="none"/><path d="M66 170 l-2 -4 M70 169 v-5 M74 170 l2 -4" stroke="#fff" stroke-width="1.5"/>`)}
 ${hs('batt',`<rect x="180" y="184" width="90" height="40" rx="6" fill="#141618"/><rect x="190" y="178" width="12" height="8" fill="#c0392b"/><rect x="248" y="178" width="12" height="8" fill="#333"/><text x="196" y="209" fill="#fff" font-size="14" font-weight="700">+</text><text x="252" y="209" fill="#fff" font-size="14" font-weight="700">−</text>`)}
</svg>`}
function svgCockpit(){const lamp=(x,c,d)=>`<g transform="translate(${x} 60)"><circle r="9" fill="#0d1218"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/></g>`;
 return`<svg viewBox="0 0 420 250" class="vc-svg" aria-label="${SCN.cockpit}">
 <rect x="0" y="0" width="420" height="250" rx="18" fill="#9fb7cc"/><path d="M0 120 Q210 70 420 120 L420 250 L0 250Z" fill="#23282e"/><rect x="0" y="0" width="420" height="40" fill="#b9cfe2"/>
 ${hs('lsw',`<circle cx="40" cy="150" r="22" fill="#14181c" stroke="#3a4249" stroke-width="3"/><line x1="40" y1="150" x2="40" y2="132" stroke="#e8e8e8" stroke-width="3"/><g stroke="#c5ccd3" stroke-width="2">${[-60,-20,20,60].map(a=>`<line x1="${40+Math.sin(a*Math.PI/180)*26}" y1="${150-Math.cos(a*Math.PI/180)*26}" x2="${40+Math.sin(a*Math.PI/180)*31}" y2="${150-Math.cos(a*Math.PI/180)*31}"/>`).join('')}</g>`)}
 ${hs('dash',`<rect x="120" y="44" width="180" height="40" rx="12" fill="#0a0e12"/>${lamp(140,'#ff3b30','M-5 2 h7 l3 -3 h2 M-3 2 v-4 h5')}${lamp(165,'#ff3b30','M0 -5 v6 M-4 3 h8 M-3 -5 h6')}${lamp(190,'#ffb300','M-5 -3 h10 v6 h-10z M-2 -3 v-2 M2 -3 v-2')}${lamp(215,'#2ecc71','M-5 0 h3 M2 0 h3 M-1 -3 l-3 3 l3 3 M1 -3 l3 3 l-3 3')}${lamp(240,'#3a7bff','M-5 -4 h4 M-5 -1 h4 M-5 2 h4 M2 -5 q5 5 0 10')}${lamp(265,'#ff3b30','M-5 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0 M0 -2 v2')}`)}
 ${hs('wheel',`<circle cx="210" cy="170" r="70" fill="none" stroke="#111418" stroke-width="16"/><path d="M146 160 L274 160" stroke="#111418" stroke-width="14"/><path d="M210 168 L210 238" stroke="#111418" stroke-width="14"/>`)}
 ${hs('horn',`<circle cx="210" cy="166" r="26" fill="#1a1e23" stroke="#2c3238" stroke-width="3"/><path d="M200 166 h6 l8 -7 v14 l-8 -7" fill="#59626b"/>`)}
 ${hs('haz',`<rect x="336" y="120" width="34" height="26" rx="6" fill="#16191d" stroke="#3a4249" stroke-width="2"/><path d="M353 125 l9 16 h-18z" fill="none" stroke="#ff3b30" stroke-width="2.5"/>`)}
 ${hs('vent',`<rect x="320" y="94" width="66" height="18" rx="6" fill="#16191d"/><g stroke="#3a4249" stroke-width="2">${[0,1,2,3,4].map(i=>`<line x1="${328+i*12}" y1="98" x2="${328+i*12}" y2="108"/>`).join('')}</g>`)}
 ${hs('pb',`<rect x="330" y="182" width="62" height="40" rx="10" fill="#16191d" stroke="#3a4249" stroke-width="2"/><circle cx="361" cy="202" r="12" fill="none" stroke="#e8e8e8" stroke-width="2"/><text x="356" y="207" fill="#e8e8e8" font-size="13" font-weight="700">P</text>`)}
</svg>`}
function svgBoot(){return`<svg viewBox="0 0 420 250" class="vc-svg" aria-label="${SCN.boot}">
 <rect x="0" y="0" width="420" height="250" rx="18" fill="#2f6fd6"/><path d="M40 40 L380 40 L360 220 L60 220Z" fill="#2b2f34"/><path d="M56 60 L364 60 L350 206 L70 206Z" fill="#3a3f45"/>
 ${hs('spare',`<rect x="150" y="178" width="120" height="24" rx="6" fill="#30353b"/><circle cx="210" cy="190" r="7" fill="#22262a"/>`)}
 ${hs('tri',`<rect x="80" y="82" width="110" height="34" rx="6" fill="#d23a2c"/><path d="M122 112 l13 -24 l13 24z" fill="none" stroke="#fff" stroke-width="3"/>`)}
 ${hs('kit',`<rect x="228" y="76" width="96" height="58" rx="8" fill="#f4f4f4"/><rect x="268" y="88" width="16" height="34" fill="#18a050"/><rect x="259" y="97" width="34" height="16" fill="#18a050"/>`)}
 ${hs('vest',`<path d="M92 134 l30 -8 l30 8 v34 h-60z" fill="#ffd200"/><rect x="92" y="148" width="60" height="6" fill="#c9cfd4"/><rect x="92" y="160" width="60" height="5" fill="#c9cfd4"/>`)}
 ${hs('bag',`<path d="M250 150 h70 l-6 34 h-58z" fill="#8a6d4a"/><path d="M268 150 q17 -16 34 0" stroke="#5e4a33" stroke-width="4" fill="none"/>`)}
</svg>`}
const SVG={car:svgCar,engine:svgEngine,cockpit:svgCockpit,boot:svgBoot};
const GO={bonnet:'engine',cabin:'cockpit',boot:'boot'};

/* ---------- state of the current round ---------- */
let R=null,mode='hub';
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
function newRound(kind,ids){const list=ids||(kind==='exam'?pickExam():shuffle(CK.map(c=>c.id)));R={kind,list,i:0,score:0,max:list.length*2,log:[]};startItem();mode='run';render()}
function pickExam(){const areas=shuffle(['Tyres','Engine','Lights','Cockpit','Safety kit']).slice(0,3);return areas.map(a=>{const pool=CK.filter(c=>c.ar===a);pool.sort((x,y)=>(ST.lv[x.id]||0)-(ST.lv[y.id]||0)+Math.random()-.5);return pool[0].id})}
function startItem(){const c=BY[R.list[R.i]];R.c=c;R.step=1;R.scene='car';R.miss=0;R.msg='';R.ans=null;R.opts=shuffle(c.a.map((t,k)=>({t,ok:k===0})));R.pOk=true}
function tapPart(p){if(!R||R.step!==1)return;if(GO[p]&&R.c.s!=='car'){R.scene=GO[p];R.msg='';render();return}
  if(p===R.c.p&&R.scene===R.c.s){R.step=2;R.msg=`<b>Right:</b> ${esc(PART[p])}.`;R.pOk=R.miss===0;render();return}
  R.miss++;R.msg=GO[p]?`<b>Not quite.</b> You do not need to look in the ${esc(PART[p].toLowerCase())} for this.`:`<b>Not quite.</b> That is the ${esc(PART[p].toLowerCase())}.`;
  if(R.miss>=2){R.msg+=` It is the <b>${esc(PART[R.c.p].toLowerCase())}</b>${R.c.s!=='car'?` (${esc(SCN[R.c.s].toLowerCase())})`:''}.`;R.hint=1}render()}
function answer(k){if(!R||R.step!==2||R.ans!=null)return;R.ans=k;const ok=R.opts[k].ok,c=R.c;
  R.score+=(R.pOk?1:0)+(ok?1:0);R.log.push({id:c.id,pOk:R.pOk,aOk:ok});
  const lv=ST.lv[c.id]||0;ST.lv[c.id]=R.pOk&&ok?Math.min(3,lv+1):0;save();window.VFE?.emit('vcheck',{id:c.id,ok:R.pOk&&ok});render()}
function next(){R.i++;if(R.i>=R.list.length){mode='done';if(R.kind==='exam'){ST.rounds++;ST.best=Math.max(ST.best??0,R.score);save()}render();return}startItem();render()}
const learned=()=>CK.filter(c=>(ST.lv[c.id]||0)>=2).length;

/* ---------- views ---------- */
function render(){const el=$('#vc');if(!el)return;
  if(mode==='run')return renderRun(el);
  if(mode==='done')return renderDone(el);
  if(mode==='ref')return renderRef(el);
  const n=learned();
  el.innerHTML=`<div class="phd"><div class="eyebrow">Sicherheitskontrolle · Abfahrtkontrolle</div><h2>Vehicle checks</h2><p class="lead">At the start of the practical test the examiner may ask you to check parts of the car: tyres, lights, fluids, warning lamps and the safety kit. Show where you would look, then answer the question.</p></div>
  <div class="vc-hub">
   <div class="vc-card"><h3>Examiner round</h3><p class="vc-mut">Three checks from different areas, like at the start of the test.</p><div class="btns"><button class="go" data-a="exam">Start round</button></div>${ST.rounds?`<p class="vc-mut">Rounds done: ${ST.rounds} · best ${ST.best} of 6 points</p>`:''}</div>
   <div class="vc-card"><h3>Practise all ${CK.length} checks</h3><p class="vc-mut">Every check once, in random order. Checks you know well (twice right in a row) count as learned.</p>
    <div class="vc-bar"><i style="width:${Math.round(n/CK.length*100)}%"></i></div><p class="vc-mut">${n} of ${CK.length} learned</p><div class="btns"><button class="go" data-a="all">Practise</button>${n<CK.length&&n>0?'<button data-a="weak">Only the ones not learned</button>':''}</div></div>
   <div class="vc-card"><h3>Cheat sheet</h3><p class="vc-mut">All checks with the answers, grouped by area. Good to read the night before the test.</p><div class="btns"><button data-a="ref">Open cheat sheet</button></div></div>
  </div>
  <div class="vc-note"><b>Good to know.</b> A wrong answer in the vehicle check alone usually does not fail the test, but the examiner notices whether you know your car. If you need to get out to check the lights, do a shoulder check before you open the door.</div>`}
function renderRun(el){const c=R.c,done=R.ans!=null;
  el.innerHTML=`<div class="vc-run">
   <div class="vc-top"><button class="vc-x" data-a="hub" aria-label="Back to the overview">✕</button><div class="vc-prog"><i style="width:${(R.i+(done?1:0))/R.list.length*100}%"></i></div><span class="vc-mut">${R.i+1} / ${R.list.length}</span></div>
   <div class="vc-ex"><span class="vc-tag">${esc(c.ar)}</span><div class="vc-de">„${esc(c.de)}“</div><div class="vc-en">${esc(c.en)}</div></div>
   <div class="vc-step ${R.step===1?'on':''}"><b>1</b> Show where you check it${R.step>1?' <span class="vc-ok">✓</span>':''}</div>
   <div class="vc-stage">${R.scene!=='car'?`<button class="vc-back" data-a="car">◀ Back to the car</button>`:''}<div class="vc-scn">${esc(SCN[R.scene])}</div>${SVG[R.scene]()}</div>
   ${R.msg?`<div class="vc-msg ${R.step>1?'ok':''}">${R.msg}</div>`:''}
   ${R.step>=2?`<div class="vc-step on"><b>2</b> ${esc(c.q)}</div><div class="opts vc-opts">${R.opts.map((o,k)=>`<button data-k="${k}" class="${done?(o.ok?'right':k===R.ans?'wrong':''):''}" ${done?'disabled':''}><b>${k+1}</b> ${esc(o.t)}</button>`).join('')}</div>`:''}
   ${done?`<div class="expl">${esc(c.w)}</div><div class="btns"><button class="go" data-a="next">${R.i+1<R.list.length?'Next check':'See result'} (Enter)</button></div>`:''}
  </div>`;
  el.querySelectorAll('.vc-hs').forEach(g=>{const p=g.dataset.p;if(R.hint&&R.step===1&&(p===R.c.p&&R.scene===R.c.s||GO[p]===R.c.s&&R.scene==='car'))g.classList.add('hint')})}
function renderDone(el){const ok=R.log.filter(l=>l.pOk&&l.aOk).length;
  el.innerHTML=`<div class="vc-run"><p class="res ${R.score>=R.max*.7?'pass':'fail'}">${R.score} of ${R.max} points</p><p class="vc-mut">${ok} of ${R.list.length} checks fully right (place and answer).</p>
   <ul class="vc-sum">${R.log.map(l=>{const c=BY[l.id];return`<li class="${l.pOk&&l.aOk?'y':'n'}"><b>${esc(c.en)}</b><span>${l.pOk?'Place ✓':'Place ✗'} · ${l.aOk?'Answer ✓':'Answer ✗'}</span><small>${esc(c.a[0])}</small></li>`}).join('')}</ul>
   <div class="btns"><button class="go" data-a="${R.kind}">Again</button><button data-a="hub">Overview</button></div></div>`}
function renderRef(el){const areas=[...new Set(CK.map(c=>c.ar))];
  el.innerHTML=`<div class="vc-run"><div class="vc-top"><button class="vc-x" data-a="hub" aria-label="Back to the overview">✕</button><h2 style="margin:0">Cheat sheet</h2></div>
   ${areas.map(a=>`<h3 class="vc-h">${esc(a)}</h3><div class="vc-ref">${CK.filter(c=>c.ar===a).map(c=>`<div class="vc-rc"><div class="vc-de">${esc(c.de)}</div><div class="vc-en">${esc(c.en)} · <i>${esc(PART[c.p])}</i></div><p><b>${esc(c.q)}</b> ${esc(c.a[0])}.</p><p class="vc-mut">${esc(c.w)}</p></div>`).join('')}</div>`).join('')}</div>`}

const css=`
.vc-hub{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;margin-top:8px}
.vc-card,.vc-run{background:var(--card);border:1px solid var(--line);box-shadow:var(--sh);border-radius:var(--r);padding:20px;display:grid;gap:10px;align-content:start}
.vc-card h3{margin:0}.vc-mut{color:var(--mut);font-size:13.5px;margin:0}
.vc-bar,.vc-prog{height:8px;border-radius:var(--r-sm);background:var(--line);overflow:hidden}.vc-bar i,.vc-prog i{display:block;height:100%;background:var(--grn);border-radius:var(--r-sm);transition:width .3s}
.vc-prog{flex:1}.vc-prog i{background:var(--blue)}
.vc-note{margin-top:14px;padding:14px 16px;border-radius:var(--r);background:var(--blue-soft);font-size:14px}
.vc-run{max-width:760px;margin:0 auto}
.vc-top{display:flex;align-items:center;gap:12px}.vc-x{min-height:40px;width:40px;padding:0;border-radius:var(--r)}
.vc-ex{background:var(--card2);border:1px solid var(--line);border-radius:var(--r);padding:14px 16px}
.vc-tag{display:inline-block;font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--blue);margin-bottom:4px}
.vc-de{font-weight:700;font-size:18px;line-height:1.3}.vc-en{color:var(--mut);font-size:14px}
.vc-step{display:flex;gap:10px;align-items:center;font-weight:650;color:var(--mut)}.vc-step.on{color:var(--ink)}.vc-step b{display:grid;place-items:center;width:26px;height:26px;border-radius:var(--r-sm);background:var(--line);font-size:13px;flex:none}.vc-step.on b{background:var(--btn);color:#fff}.vc-ok{color:var(--grn)}
.vc-stage{position:relative}.vc-scn{position:absolute;left:12px;top:10px;font-size:12px;font-weight:700;color:#fff;background:rgba(0,0,0,.35);padding:2px 8px;border-radius:var(--r-sm);pointer-events:none}
.vc-back{position:absolute;right:10px;top:8px;min-height:34px;padding:4px 12px;font-size:13px;background:rgba(255,255,255,.92);color:#111;border-color:transparent}
.vc-svg{display:block;width:100%;height:auto;border-radius:var(--r);user-select:none;-webkit-user-select:none}
.vc-bgr{fill:light-dark(#dfe5ec,#1c242e)}.vc-cap{font:600 11px var(--font);fill:var(--mut);text-anchor:middle}
.vc-lbl{font:700 12px var(--font);fill:#fff;text-anchor:middle;pointer-events:none;opacity:.9}
.vc-hs{cursor:pointer;outline:none}.vc-hs:hover>*,.vc-hs:focus-visible>*{filter:brightness(1.25) drop-shadow(0 0 4px #ffd84d)}
.vc-hs.hint>*{animation:vcp 1s ease-in-out infinite}@keyframes vcp{50%{filter:brightness(1.4) drop-shadow(0 0 8px #ffd84d)}}
.vc-msg{padding:10px 14px;border-radius:var(--r);background:var(--amb-soft);font-size:14px}.vc-msg.ok{background:var(--grn-soft)}
.vc-opts button{text-align:left}
.vc-sum{list-style:none;padding:0;margin:0;display:grid;gap:8px}.vc-sum li{border:1px solid var(--line);border-left:4px solid var(--grn);border-radius:var(--r);padding:10px 12px;display:grid;gap:2px}.vc-sum li.n{border-left-color:var(--red)}.vc-sum span{font-size:13px;color:var(--mut)}.vc-sum small{font-size:13px}
.vc-h{margin:12px 0 0}.vc-ref{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}.vc-rc{border:1px solid var(--line);border-radius:var(--r);padding:12px 14px;background:var(--card2)}.vc-rc .vc-de{font-size:15px}.vc-rc p{margin:6px 0 0;font-size:14px}
`;
const st0=document.createElement('style');st0.textContent=css;document.head.append(st0);

/* ---------- events ---------- */
document.addEventListener('click',e=>{const el=$('#vc');if(!el||!el.contains(e.target))return;
  const h=e.target.closest('.vc-hs');if(h){tapPart(h.dataset.p);return}
  const k=e.target.closest('button[data-k]');if(k){answer(+k.dataset.k);return}
  const a=e.target.closest('[data-a]');if(!a)return;const A=a.dataset.a;
  if(A==='exam'||A==='all')newRound(A);else if(A==='weak')newRound('all',shuffle(CK.filter(c=>(ST.lv[c.id]||0)<2).map(c=>c.id)));
  else if(A==='ref'){mode='ref';render();scrollTo(0,0)}else if(A==='hub'){mode='hub';R=null;render()}else if(A==='next')next();else if(A==='car'&&R){R.scene='car';R.msg='';render()}});
document.addEventListener('keydown',e=>{if(location.hash!=='#checks'||!R||mode!=='run')return;
  if(e.target.closest&&e.target.closest('.vc-hs')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tapPart(e.target.closest('.vc-hs').dataset.p);return}
  if(R.step===2&&R.ans==null&&/^[1-4]$/.test(e.key)&&+e.key<=R.opts.length){answer(+e.key-1);return}
  if(R.ans!=null&&e.key==='Enter'){e.preventDefault();next()}});

if(location.hash==='#checks')setTimeout(render);
window.VFCheck={show:render,stats:()=>({n:CK.length,learned:learned(),rounds:ST.rounds}),CK,_:{tapPart,answer,next,newRound,get R(){return R}}};
})();
