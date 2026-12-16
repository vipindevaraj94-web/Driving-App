/* Vorfahrt: Fahrlehrer voice coach. Spoken German directions while you drive,
   with fault calls in German and English, and subtitles on the screen. */
(()=>{'use strict';
const V=window.VFT,VFE=window.VFE;if(!V||!VFE)return;
const ls=V.ls,esc=V.esc,$=s=>document.querySelector(s);
const CF=Object.assign({lang:'de+en',hints:true},ls.get('coach',{}));
const save=()=>ls.set('coach',CF);

/* ---------- phrases (German first, English second) ---------- */
const TURN={right:['An der nächsten Kreuzung bitte rechts abbiegen.','At the next junction, please turn right.'],
  left:['An der nächsten Kreuzung bitte links abbiegen.','At the next junction, please turn left.'],
  straight:['Bitte fahren Sie an der Kreuzung geradeaus weiter.','Please go straight on at the junction.'],
  round:['Im Kreisverkehr bitte die zweite Ausfahrt nehmen.','At the roundabout, please take the second exit.']};
const SCN={zebra:['Bitte folgen Sie dem Straßenverlauf.','Please follow the road.'],
  play:['Bitte fahren Sie durch den verkehrsberuhigten Bereich.','Please drive through the traffic-calmed area.'],
  ebrake:['Fahren Sie bitte mit etwa dreißig. Gleich kommt eine Gefahrbremsung.','Please drive at about 30. An emergency stop is coming up.']};
const HINT={stop:['Achtung, Stoppschild. An der Haltlinie vollständig anhalten.','Stop sign ahead. Come to a full stop at the line.'],
  rvl:['Hier gilt rechts vor links.','Right before left applies here.'],lrvl:['Hier gilt rechts vor links.','Right before left applies here.'],
  stopx:['Achtung, Stoppschild. Vollständig anhalten.','Stop sign ahead. Stop completely.'],
  light:['Achten Sie auf die Ampel.','Watch the traffic light.'],gleft:['Gegenverkehr und Fußgänger beachten.','Watch oncoming traffic and pedestrians.'],
  zebra:['Zebrastreifen voraus. Auf Fußgänger achten.','Zebra crossing ahead. Watch for pedestrians.'],
  bike:['Vor dem Abbiegen: Spiegel und Schulterblick, Radfahrer beachten.','Before you turn: mirror and shoulder check for cyclists.'],
  rped:['Fußgänger beim Abbiegen beachten.','Watch the pedestrians when you turn.'],
  arrow:['Beim Grünpfeil erst an der Haltlinie anhalten.','With the green arrow, stop at the line first.'],
  round:['Bei der Einfahrt nicht blinken, vor der Ausfahrt rechts blinken.','No indicator when you enter, indicate right before you exit.'],
  play:['Schrittgeschwindigkeit! Kinder können überall spielen.','Walking speed! Children may play anywhere.'],
  turn:['Blinker, Spiegel, Schulterblick.','Indicator, mirror, shoulder check.']};
const ROAD=[['Bitte fahren Sie aus der Parklücke los und folgen Sie dem Straßenverlauf.','Pull out of the parking space and follow the road.'],
  ['Wir verlassen den Ort. Außerorts gilt Tempo hundert.','We are leaving town. Outside town the limit is 100.'],
  ['Achtung, scharfe Kurve. Hier gilt Tempo siebzig.','Sharp bend ahead. The limit here is 70.'],
  ['Folgen Sie bitte der Beschilderung zur Autobahn.','Please follow the signs to the Autobahn.'],
  ['Auf dem Beschleunigungsstreifen Gas geben und in eine Lücke einfädeln.','Speed up on the acceleration lane and merge into a gap.'],
  ['Bitte rechts fahren. Überholt wird nur links.','Keep right. Overtake only on the left.'],
  ['Nehmen Sie bitte die nächste Ausfahrt, dreiundzwanzig.','Please take the next exit, number 23.'],
  ['Auf dem Verzögerungsstreifen abbremsen.','Slow down on the deceleration lane.']];
const PARK={'pk-par':['Bitte parken Sie rückwärts in die Parklücke am Fahrbahnrand ein.','Please reverse into the parking space at the kerb.'],
  'pk-bayr':['Bitte parken Sie rückwärts quer in die Parklücke ein.','Please reverse into the parking bay.'],
  'pk-bayf':['Bitte parken Sie vorwärts in die Parklücke ein.','Please drive forwards into the parking bay.'],
  'pk-turn':['Bitte wenden Sie das Fahrzeug durch Vor- und Zurückfahren.','Please turn the car around using forward and reverse.'],
  'pk-corner':['Bitte fahren Sie rückwärts um die Ecke.','Please reverse around the corner.']};
const FAULT={overtakeOnc:['Gegenverkehr! Abbrechen!','Oncoming traffic! Pull back in!'],solidLine:['Durchgezogene Linie! Nicht überfahren!','Solid line! Do not cross it!'],rightSide:['Rechts fahren!','Keep right!'],bikeGap:['Mehr Abstand zum Radfahrer!','More space for the cyclist!'],wild:['Wild! Bremsen!','Deer! Brake!'],rescue:['Rettungsgasse bilden!','Form the emergency corridor!'],jamFast:['Stauende! Früher bremsen!','End of the jam! Brake earlier!'],noLights:['Licht einschalten!','Switch on your lights!'],dazzle:['Abblenden!','Dip your lights!'],mainTown:['Im Ort Abblendlicht!','Dipped beam in town!'],yield:['Vorfahrt beachten!','Give way!'],rvl:['Rechts vor links!','Right before left!'],oncoming:['Gegenverkehr hat Vorrang!','Oncoming traffic goes first!'],
  bike:['Achtung, Radfahrer!','Watch the cyclist!'],pedTurn:['Fußgänger haben Vorrang!','Pedestrians go first!'],zebra:['Zebrastreifen! Fußgänger durchlassen!','Zebra crossing! Let the pedestrian cross!'],
  stop:['Am Stoppschild ganz anhalten!','Stop completely at the stop sign!'],red:['Rot! Anhalten!','Red! Stop!'],arrow:['Beim Grünpfeil erst anhalten!','Stop first at the green arrow!'],
  amber:['Bei Gelb anhalten!','Stop on amber!'],speed:['Zu schnell! Tempo beachten.','Too fast! Watch the limit.'],speedBig:['Viel zu schnell!','Far too fast!'],
  turnFast:['Langsamer abbiegen!','Slow down for the turn!'],blink:['Blinker!','Indicator!'],blinkWrong:['Blinker aus, wir fahren geradeaus.','Indicator off, we are going straight on.'],
  look:['Schulterblick!','Shoulder check!'],hesitate:['Sie haben Vorfahrt, fahren Sie!','You have priority, go!'],roundIn:['Bei der Einfahrt nicht blinken.','Do not indicate when entering.'],
  roundOut:['Vor der Ausfahrt rechts blinken!','Indicate right before the exit!'],pullOut:['Erst Schulterblick, dann anfahren!','Shoulder check first, then pull out!'],
  laneChange:['Spurwechsel zu knapp!','That lane change was too tight!'],mergeEnd:['Einfädeln! Der Streifen endet!','Merge now! The lane is ending!'],mergeSlow:['Mehr Gas beim Einfädeln!','More speed when you merge!'],
  keepRight:['Rechtsfahrgebot! Wieder rechts fahren.','Keep right! Move back to the right lane.'],rightPass:['Nicht rechts überholen!','Do not overtake on the right!'],
  tailgate:['Viel zu dicht! Abstand halten!','Far too close! Keep your distance!'],distance:['Mehr Abstand, bitte.','More distance, please.'],tooSlow:['Etwas zügiger, bitte.','A bit faster, please.'],
  brakeEarly:['Erst auf dem Verzögerungsstreifen bremsen.','Brake on the deceleration lane, not before.'],missedExit:['Ausfahrt verpasst.','You missed the exit.'],
  crash:['Stopp!','Stop!'],timeout:['Bitte weiterfahren.','Please drive on.'],
  pkCrash:['Stopp! Nicht das andere Auto berühren!','Stop! Do not touch the other car!'],kerbBig:['Bordstein!','Kerb!'],kerb:['Vorsicht, Bordstein.','Careful, the kerb.'],
  pkLook:['Rundumblick nicht vergessen!','Do not forget to look all around!'],pkBlink:['Blinker setzen!','Use your indicator!'],pkMoves:['Zu viele Korrekturen.','Too many corrections.'],
  pkPos:['Zu weit vom Bordstein entfernt.','Too far from the kerb.'],pkFast:['Langsamer! Schrittgeschwindigkeit.','Slower! Walking speed.'],pkTime:['Die Zeit ist um.','Time is up.'],
  play:['Fußgänger haben hier Vorrang!','Pedestrians have priority here!'],ebrake:['Voll auf die Bremse!','Brake hard!'],ebReact:['Schneller reagieren!','React faster!'],ebSlow:['Etwas schneller, etwa dreißig.','A bit faster, about 30.']};

/* ---------- speech ---------- */
const TTS=window.Capacitor?.Plugins?.TextToSpeech;
const SS=window.speechSynthesis;
let voices=[];const loadV=()=>{try{voices=SS?.getVoices()||[]}catch(_){}};loadV();SS&&SS.addEventListener?.('voiceschanged',loadV);
function voice(lang){const L=lang.toLowerCase(),pre=L.slice(0,2);const vs=voices.filter(v=>v.lang&&v.lang.toLowerCase().replace('_','-').startsWith(pre));
  return vs.find(v=>v.lang.toLowerCase().replace('_','-')===L&&/premium|enhanced|natural|neural|google/i.test(v.name))||vs.find(v=>v.lang.toLowerCase().replace('_','-')===L)||vs[0]||null}
const canSpeak=()=>!!(TTS||SS);
function say1(text,lang){return new Promise(res=>{if(TTS){TTS.speak({text,lang,rate:1,pitch:1,volume:1,category:'playback'}).then(res,res);return}
  if(!SS){res();return}if(!voices.length)loadV();const u=new SpeechSynthesisUtterance(text);u.lang=lang;const v=voice(lang);if(v)u.voice=v;u.rate=lang.startsWith('de')?.98:1;u.volume=1;let done=false;const fin=()=>{if(!done){done=true;res()}};
  u.onstart=()=>{heard=Date.now()};u.onend=fin;u.onerror=e=>{lastErr=e&&e.error||'error';fin()};setTimeout(fin,9000);try{SS.resume?.()}catch(_){}SS.speak(u)})}
let heard=0,lastErr='',unlocked=false;
/* iOS and some browsers only allow speech that starts from a tap: speak a silent sound on the first touch */
function unlock(){if(unlocked||!SS||TTS)return;unlocked=true;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;SS.speak(u)}catch(_){}}
addEventListener('pointerdown',unlock,{capture:true});addEventListener('keydown',unlock,{capture:true});
function testVoice(){unlock();stopAll();const t0=Date.now();heard=0;lastErr='';
  if(!canSpeak()){cap({de:'Keine Sprachausgabe verfügbar.',en:'This browser has no speech output. Subtitles still work.',prio:2});return}
  CF.lang==='off'&&(CF.lang='de+en',save(),markUI&&markUI());say(['Hallo! Ich bin Ihr Fahrlehrer. Können Sie mich hören?',"Hi! I'm your driving instructor. Can you hear me?"]);
  setTimeout(()=>{if(heard>=t0||TTS)return;cap({de:'Keine Stimme gestartet'+(lastErr?' ('+lastErr+')':'')+'.',en:'No voice started. On iPhone, turn off the silent switch and raise the volume, then tap Test voice again.',prio:2})},3500)}
let markUI=null;
function hush(){try{TTS?TTS.stop():SS?.cancel()}catch(_){}}
let Q=[],busy=false,gen=0;
async function pump(){if(busy)return;busy=true;const my=gen;while(Q.length&&my===gen){const it=Q.shift();cap(it);
  if(CF.lang!=='en')await say1(it.de,'de-DE');if(my!==gen)break;if(CF.lang!=='de'&&it.en)await say1(it.en,'en-GB');if(my!==gen)break;await new Promise(r=>setTimeout(r,250))}
  if(my===gen)busy=false}
function say(p,prio=1){if(CF.lang==='off'||!p)return;const it={de:p[0],en:p[1],prio};
  if(prio>=2){Q=Q.filter(x=>x.prio>=2).slice(-1);if(busy&&cur&&cur.prio<2){gen++;hush();busy=false}}
  Q.push(it);pump()}
let cur=null;
function stopAll(){Q=[];gen++;hush();busy=false;cap(null)}

/* ---------- subtitles ---------- */
let capT=0;
function cap(it){cur=it;const el=$('#vcap');if(!el)return;clearTimeout(capT);if(!it){el.hidden=true;return}
  el.innerHTML=`<b>${esc(it.de)}</b>${CF.lang==='en'?'':`<span>${esc(it.en)}</span>`}`;el.className='vcap'+(it.prio>=2?' f':'');el.hidden=false;capT=setTimeout(()=>{el.hidden=true},Math.max(3500,(it.de.length+it.en.length)*55))}

/* ---------- events from the game ---------- */
let ctx=null;
VFE.on('brief',e=>{stopAll();ctx=e});
VFE.on('leave',()=>stopAll());
VFE.on('start',e=>{ctx=e;const sc=e.sc,coach=CF.hints&&!e.exam;
  if(e.kind==='road'){const t=sc&&sc.id!=='long'&&sc.tasks?sc.tasks[0]:null;say(t&&t[2]?[t[2],t[1]]:ROAD[0]);if(coach&&!t)say(HINT.turn);return}
  if(e.kind==='park'){say(PARK[e.id]||['Bitte beginnen Sie mit der Grundfahraufgabe.','Please start the manoeuvre.']);if(coach)say(['Vor dem Rückwärtsfahren: Rundumblick!','Before reversing, look all around!']);return}
  say(SCN[e.id]||TURN[sc.turn]||TURN.straight);
  if(coach){if(HINT[e.id])say(HINT[e.id]);if((sc.turn==='left'||sc.turn==='right')&&!['bike','rped'].includes(e.id))say(HINT.turn)}});
VFE.on('task',e=>{if(e.de)say([e.de,e.text]);else if(ROAD[e.k])say(ROAD[e.k])});
VFE.on('cue',e=>{if(e.k==='ebrake')say(['Stopp! Gefahrbremsung!','Stop! Emergency stop!'],3);if(e.k==='amb')say(['Achtung, Rettungswagen! Gasse freihalten.','Ambulance! Keep the corridor clear.'],3)});
VFE.on('fault',e=>{if(e.exam)return;say(FAULT[e.code]||['Achtung!','Careful!'],2)});
VFE.on('end',e=>{if(!e.pass)say(['Das üben wir noch einmal.',"Let's practise that again."]);else if(e.stars===3)say(['Sehr gut, fehlerfrei!','Very good, no faults!']);else say(['Gut gemacht.','Well done.'])});
VFE.on('exam',e=>say(e.pass?['Herzlichen Glückwunsch, Sie haben bestanden.','Congratulations, you passed.']:['Leider nicht bestanden.','Unfortunately, you did not pass.']));

/* ---------- UI: setting in the driving panel, subtitles on the stage ---------- */
const css=`
.vcap{position:absolute;left:50%;bottom:76px;transform:translateX(-50%);z-index:3;max-width:min(88%,620px);text-align:center;background:rgba(10,16,24,.74);color:#fff;border-radius:var(--r);padding:8px 16px;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,.25)}
.vcap b{display:block;font-size:17px;line-height:1.3}.vcap span{display:block;font-size:13.5px;opacity:.78;font-weight:500;margin-top:2px}
.vcap.f{background:rgba(160,24,18,.86)}
.vcap[hidden]{display:none}
.stage:not(.fp) .vcap{bottom:16px}
body.touch .vcap{bottom:auto;top:calc(max(12px,env(safe-area-inset-top)) + 64px);max-width:min(70vw,560px)}
#vcw{margin-top:6px;grid-template-columns:auto repeat(4,1fr);align-items:center}
#vcw span{font-size:13px;color:var(--mut);padding:0 6px;display:flex;align-items:center;gap:6px;font-weight:600}
#vcw span .ico{width:16px;height:16px}
#vcw button{padding:6px 8px;font-size:13.5px}
#vch button{min-height:36px;padding:4px 12px;font-size:13px}
#vch{display:flex;gap:8px;align-items:center;font-size:13px;color:var(--mut);margin-top:6px;font-weight:500}#vch input{width:16px;height:16px;accent-color:var(--blue)}
`;
const st0=document.createElement('style');st0.textContent=css;document.head.append(st0);
const stage=$('#stage');if(stage&&!$('#vcap')){const c=document.createElement('div');c.id='vcap';c.className='vcap';c.hidden=true;c.setAttribute('aria-live','polite');stage.append(c)}
const anchor=$('#gqw')||$('#seg');
if(anchor){const w=document.createElement('div');w.className='seg';w.id='vcw';w.innerHTML='<span title="Fahrlehrer voice coach"><svg class="ico" aria-hidden="true"><use href="#i-mic"/></svg>Voice</span>'+[['off','Off'],['de','DE'],['de+en','DE+EN'],['en','EN']].map(([v,l])=>`<button data-vl="${v}">${l}</button>`).join('');
  const h=document.createElement('div');h.id='vch';h.innerHTML='<label style="display:flex;gap:8px;align-items:center;flex:1"><input type="checkbox" id="vchk"> Instructor tips</label><button id="vtest" type="button">▶ Test voice</button>';
  anchor.after(w);w.after(h);
  const mark=()=>{w.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vl===CF.lang));$('#vchk').checked=CF.hints};mark();markUI=mark;$('#vtest').onclick=testVoice;
  w.onclick=e=>{const b=e.target.closest('button[data-vl]');if(!b)return;CF.lang=b.dataset.vl;save();mark();stopAll();if(CF.lang!=='off'){if(!canSpeak())cap({de:'Sprachausgabe ist auf diesem Gerät nicht verfügbar.',en:'Speech is not available on this device; subtitles only.',prio:1});else say(CF.lang==='en'?['Hallo! Ich bin Ihr Fahrlehrer.',"Hi! I'm your driving instructor."]:['Hallo! Ich bin Ihr Fahrlehrer. Los geht\'s.',"Hi! I'm your driving instructor. Let's go."])}};
  $('#vchk').onchange=e=>{CF.hints=e.target.checked;save()}}
window.VFCoach={say,stopAll,testVoice,CF,FAULT,_:{voice,get Q(){return Q}}};
})();
