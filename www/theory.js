/* Vorfahrt theory trainer: practice by topic, flashcards, mock exam, activities.
   Needs window.VFT (sign renderer and helpers from index.html) and window.VFTD (theory-data.js). */
(function(){
const V=window.VFT,D=window.VFTD;if(!V||!D)return;
const esc=V.esc,ls=V.ls,$=s=>document.querySelector(s),RND=Math.random;
const pick=a=>a[Math.floor(RND()*a.length)],shuf=a=>a.map(v=>[RND(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const DAY=864e5,today=()=>new Date().toISOString().slice(0,10);

/* ---------------- styles ---------------- */
const css=`
#v-theory{--ok:var(--grn);--bad:var(--red)}
.th-nav{display:flex;gap:4px;margin:-8px 0 24px;background:none;border:0;border-bottom:1px solid var(--line);border-radius:0;padding:0;overflow-x:auto;scrollbar-width:none;width:100%;max-width:100%}
.th-nav::-webkit-scrollbar{display:none}
.th-nav button{font-weight:500;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--mut);min-height:46px;padding:4px 12px 2px;border-radius:0;white-space:nowrap;flex:none;display:inline-flex;align-items:center}
.th-nav button:hover{color:var(--ink);background:transparent}
.th-nav button[aria-current=true]{color:var(--ink);border-bottom-color:var(--blue);font-weight:600}
.th-nav .cnt{display:inline-block;min-width:20px;padding:0 6px;margin-left:6px;border-radius:var(--r);background:var(--red);color:#fff;font-size:11.5px;line-height:19px;text-align:center}
.th-h{font-size:32px;margin:0 0 6px;line-height:1.1}
.th-sec{display:flex;align-items:center;gap:14px;margin:36px 0 12px;font:600 14px/1 var(--font-d);text-transform:uppercase;letter-spacing:.08em;color:var(--mut)}.th-sec::after{content:"";flex:1;height:1px;background:var(--line)}
.th-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
.th-card{background:var(--card);border:1px solid var(--line);box-shadow:var(--sh);border-radius:var(--r);padding:18px;display:flex;flex-direction:column;gap:10px}
.th-card h3{margin:0;font-size:19px}.th-card p{margin:0}
.th-card>button:last-child,.th-card>.th-row:last-child{margin-top:auto}
.th-card .go,.th-q .go,.th-big .go{background:var(--btn);color:#fff;border-color:var(--btn);font-weight:650}
.th-card .de{color:var(--mut);font-size:13px;margin-top:-8px;font-weight:500}
.th-card.hl{border-top:3px solid var(--yel)}
.th-stat{font:600 46px/1 var(--font-d);font-variant-numeric:tabular-nums}
.th-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.th-tlist{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:4px 28px;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:10px 18px;box-shadow:var(--sh)}
.th-tbar{display:grid;grid-template-columns:minmax(0,1fr) 56px;gap:10px;align-items:center;font-size:14.5px;padding:8px 0}
.th-tbar .bar{height:6px;margin-top:6px}
.th-tbar button{all:unset;cursor:pointer;font-weight:600}.th-tbar button:hover{color:var(--blue)}
.th-tbar .th-hint{text-align:right;font-variant-numeric:tabular-nums}
.bar.ok i{background:var(--ok)}
.th-q{background:var(--card);border:1px solid var(--line);box-shadow:var(--sh);border-radius:var(--r);padding:22px;display:grid;gap:14px;max-width:860px}
.th-meta{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:13px;color:var(--mut)}
.th-pill{border-radius:var(--r-sm);padding:2px 10px;background:var(--card2);border:1px solid var(--line);font-weight:650;color:var(--ink);font-size:12.5px}
.th-pill.p5{background:var(--red-soft);border-color:transparent;color:var(--red)}
.th-q h2{margin:0;font-size:20px;line-height:1.35;}
.th-q canvas.pic{width:min(100%,340px);aspect-ratio:1;justify-self:center;border-radius:var(--r);border:1px solid var(--line)}
.th-q canvas.pic.sm{width:min(100%,180px);border:0}
.th-opts{display:grid;gap:8px}
.th-opt{display:grid;grid-template-columns:30px minmax(0,1fr) 24px;gap:12px;align-items:center;text-align:left;background:var(--card);padding:12px 14px;font-weight:500;min-height:56px;border-color:var(--line2)}
.th-opt:hover{border-color:var(--blue);background:var(--card2)}
.th-opt .bx{width:24px;height:24px;border-radius:var(--r-sm);border:2px solid var(--line2);display:grid;place-items:center;font-weight:700;font-size:13px;color:var(--mut)}
.th-opt[aria-pressed=true]{border-color:var(--blue);box-shadow:inset 0 0 0 1px var(--blue);background:var(--blue-soft)}
.th-opt[aria-pressed=true] .bx{background:var(--btn);border-color:var(--btn);color:#fff}
.th-opt.ok{border-color:var(--ok);box-shadow:inset 0 0 0 1px var(--ok);background:var(--grn-soft)}
.th-opt.bad{border-color:var(--bad);box-shadow:inset 0 0 0 1px var(--bad);background:var(--red-soft)}
.th-opt .mk{font-weight:700;text-align:center}.th-opt.ok .mk{color:var(--ok)}.th-opt.bad .mk{color:var(--bad)}
.th-num{display:flex;gap:8px;align-items:center}.th-num input{font:inherit;font-size:20px;font-weight:600;width:140px;padding:9px 12px;border-radius:var(--r);border:1px solid var(--line2);background:var(--card);color:var(--ink)}
.th-num input:focus{outline:3px solid color-mix(in srgb,var(--blue) 35%,transparent);border-color:var(--blue)}
.th-ex{border:1px solid var(--line);border-left:4px solid var(--blue);padding:12px 14px;background:var(--card2);border-radius:var(--r);font-size:14.5px}
.th-ex.ok{border-left-color:var(--ok);background:var(--grn-soft)}.th-ex.bad{border-left-color:var(--bad);background:var(--red-soft)}
.th-ex b.r{color:var(--ok)}.th-ex b.w{color:var(--bad)}
.th-ex .ref{font-size:12.5px;color:var(--mut);margin-top:4px}
.th-hint{font-size:13px;color:var(--mut)}
.th-star{min-height:32px;padding:2px 10px;font-size:13px;border-radius:var(--r-sm)}
.th-star[aria-pressed=true]{background:var(--amb-soft);color:var(--ink);border-color:var(--amb)}
.th-prog{display:flex;gap:12px;align-items:center;max-width:860px;margin-bottom:12px;font-size:14px}.th-prog .bar{flex:1}
.th-ex-grid{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:18px;align-items:start}
.th-ex-grid>div:last-child{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:14px;box-shadow:var(--sh)}
.th-qnav{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}
.th-qnav button{min-height:34px;padding:0;font-size:13px;border-radius:var(--r-sm)}
.th-qnav button.ans{background:var(--blue-soft);color:var(--blue);border-color:transparent}
.th-qnav button.fl{box-shadow:inset 0 -3px 0 var(--amb)}
.th-qnav button[aria-current=true]{outline:2px solid var(--blue);outline-offset:1px}
.th-qnav button.ok{background:var(--ok);border-color:var(--ok);color:#fff}.th-qnav button.bad{background:var(--bad);border-color:var(--bad);color:#fff}
.th-big{background:var(--card);border:1px solid var(--line);box-shadow:var(--sh);border-radius:var(--r);padding:24px;max-width:860px;display:grid;gap:12px}
.th-res{font:700 36px/1.1 var(--font-d);}.th-res.ok{color:var(--ok)}.th-res.bad{color:var(--bad)}
.th-fc{perspective:1200px;max-width:560px;width:100%;margin:0 auto}
.th-fc .in{position:relative;min-height:300px;transition:transform .45s;transform-style:preserve-3d}
.th-fc.flip .in{transform:rotateY(180deg)}
.th-fc .fa{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:var(--card);border-radius:var(--r);border:1px solid var(--line);box-shadow:0 8px 28px rgba(15,23,42,.08);display:grid;place-items:center;align-content:center;gap:10px;padding:24px;text-align:center;cursor:pointer}
.th-fc .fb{transform:rotateY(180deg)}
.th-fc .fa h2{margin:0;font-size:24px;line-height:1.25}.th-fc .fa p{margin:0;font-size:17px}
.th-fc canvas{width:160px;height:160px}
.th-fcb{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:560px;margin:14px auto 0}
.th-fcb .a{background:var(--red-soft);color:var(--red);border-color:transparent}.th-fcb .h{background:var(--amb-soft);color:#a16b00;border-color:transparent}.th-fcb .g{background:var(--grn-soft);color:var(--grn);border-color:transparent}
.th-tf{display:grid;grid-template-columns:1fr 1fr;gap:10px}.th-tf button{font-size:18px;font-weight:700;min-height:64px}
.th-match{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:760px}
.th-match button{text-align:left;min-height:56px;font-weight:500}
.th-match button[aria-pressed=true]{border-color:var(--blue);box-shadow:inset 0 0 0 1px var(--blue);background:var(--blue-soft)}
.th-match button.done{opacity:.35;pointer-events:none}.th-match button.bad{border-color:var(--bad);box-shadow:inset 0 0 0 1px var(--bad)}
.th-dist{height:34px;display:flex;border-radius:var(--r);overflow:hidden;background:var(--line);font-size:12.5px;font-weight:600}
.th-dist i{display:grid;place-items:center;color:#fff;font-style:normal;white-space:nowrap;overflow:hidden}
.th-wgo{display:grid;grid-template-columns:minmax(0,420px) minmax(0,1fr);gap:18px;align-items:start}
.th-wgo canvas{width:100%;aspect-ratio:1;border-radius:var(--r);cursor:pointer;touch-action:manipulation;border:1px solid var(--line)}
.th-vlist{display:grid;gap:6px;margin:0;padding:0;list-style:none}
.th-vlist li{display:flex;gap:8px;align-items:center}
.th-vlist .tag{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:700;color:#111;border:2px solid #111;flex:none}
.th-timer{font:700 26px/1 var(--font-d);font-variant-numeric:tabular-nums}
.th-list{display:grid;gap:8px;max-width:860px}
.th-li{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:12px 14px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center}
.th-li small{color:var(--mut)}
.th-sheet{columns:2 320px;column-gap:14px}.th-sheet div{break-inside:avoid;margin:0 0 10px;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:10px 14px;font-size:14.5px}
@media(max-width:760px){.th-ex-grid,.th-wgo{grid-template-columns:minmax(0,1fr)}.th-h{font-size:24px}.th-q{padding:18px 16px}.th-q h2{font-size:18px}.th-nav{width:auto;margin-left:-14px;margin-right:-14px;border-radius:0;border-left:0;border-right:0;padding:4px 10px;position:sticky;top:calc(56px + env(safe-area-inset-top));z-index:5}}
@media(prefers-reduced-motion:reduce){.th-fc .in{transition:none}}
`;
const st0=document.createElement('style');st0.textContent=css;document.head.append(st0);

/* ---------------- extra signs, markings, lights ---------------- */
const RED='#c8102e',BLUE='#1f57b5',K='#111';
const XS=[
 ['105','wa','Doppelkurve','Double bend','Two bends follow, the first one to the left. Slow down before the first bend.'],
 ['112','wa','Unebene Fahrbahn','Uneven road','Bumps or potholes ahead. Slow down.'],
 ['114','wa','Schleudergefahr','Slippery road','Risk of skidding when wet or dirty.'],
 ['120','wa','Verengte Fahrbahn','Road narrows','The road gets narrower on both sides.'],
 ['123','wa','Arbeitsstelle','Roadworks','Roadworks ahead: narrow lanes, workers, often lower limits.'],
 ['136','wa','Kinder','Children','Expect children, for example near schools or playgrounds.'],
 ['142','wa','Wildwechsel','Deer crossing','Wild animals may cross, especially at dusk and dawn.'],
 ['201','vf','Andreaskreuz','Level crossing (St Andrew’s cross)','Trains have priority. Wait in front of the cross when a train comes, lights flash or barriers lower.'],
 ['bake3','wa','Bake (dreistreifig)','Level crossing in about 240 m','Count-down markers at 240, 160 and 80 m before a level crossing.'],
 ['224','ri','Haltestelle','Bus or tram stop','No parking 15 m before and after. Pass carefully.'],
 ['242.1','ge','Fußgängerzone','Pedestrian zone','Only pedestrians, unless a panel allows vehicles (then walking speed).'],
 ['244.1','ge','Fahrradstraße','Cycle street','Bikes only; other vehicles only if a panel allows, then max 30 km/h.'],
 ['251','ve','Verbot für Kraftwagen','No cars','No cars or other multi-track motor vehicles.'],
 ['254','ve','Verbot für Radverkehr','No bicycles','Cycling is not allowed.'],
 ['262-5,5','ve','Tatsächliche Masse','Weight limit 5.5 t','No vehicles weighing more than 5.5 t.'],
 ['265-3,8','ve','Tatsächliche Höhe','Height limit 3.8 m','No vehicles taller than 3.8 m including load.'],
 ['277','ve','Überholverbot für Lkw','No overtaking for trucks','Trucks over 3.5 t must not overtake motor vehicles.'],
 ['282','ve','Ende sämtlicher Streckenverbote','End of all restrictions','Previous speed limits and overtaking bans end.'],
 ['290.1','ve','Eingeschränktes Haltverbot Zone','Limited no stopping zone','In the whole zone stopping up to 3 minutes only, unless marked otherwise.'],
 ['274.2','tp','Ende Tempo 30-Zone','End of 30 zone','The 30 zone ends; general limits apply again.'],
 ['274-80','tp','Zulässige Höchstgeschwindigkeit 80','Speed limit 80','No faster than 80 km/h.'],
 ['278-70','tp','Ende der Höchstgeschwindigkeit 70','End of speed limit 70','The 70 limit ends; general limits apply again.'],
 ['325.2','tp','Ende verkehrsberuhigter Bereich','End of traffic-calmed area','Leaving it, you must give way to everyone as you pull out.'],
 ['330.2','ri','Ende der Autobahn','End of motorway','Motorway rules end.'],
 ['331.1','ri','Kraftfahrstraße','Kraftfahrstraße (expressway)','Motor vehicles over 60 km/h only; no stopping, turning or reversing.'],
 ['357','ri','Sackgasse','Dead end','No through road.'],
].map(([id,c,de,en,m])=>({id,c,de,en,m}));
const ALLS=[...V.SIGNS.filter(s=>!XS.some(x=>x.id===s.id)),...XS];
function xsign(g,id,x,y,s){
  const base=id.split('-')[0],num=id.split('-')[1];
  const own=['105','112','114','120','123','136','142','201','bake3','224','242.1','244.1','251','254','262','265','277','282','290.1','274.2','325.2','330.2','331.1','357'];
  if(!own.includes(base)){V.sign(g,id,x,y,s);return}
  g.save();g.translate(x,y);const r=s/2;g.lineJoin='round';g.lineCap='round';
  const disc=(rad,f)=>{g.beginPath();g.arc(0,0,rad,0,7);g.fillStyle=f;g.fill()};
  const tri=()=>{const h=s*.86,o=s*.05;g.beginPath();g.moveTo(0,-h/2+o);g.lineTo(r-o,h/2-o);g.lineTo(-r+o,h/2-o);g.closePath();g.fillStyle='#fff';g.fill();g.lineWidth=s*.09;g.strokeStyle=RED;g.stroke()};
  const ring=()=>{disc(r,'#fff');g.lineWidth=s*.11;g.strokeStyle=RED;g.beginPath();g.arc(0,0,r-s*.06,0,7);g.stroke()};
  const txt=(t,fs,col,dy=0)=>{g.fillStyle=col;g.font=`700 ${fs}px "Barlow Semi Condensed",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,dy)};
  const rect=(w,h,f,rad=s*.06)=>{g.beginPath();g.roundRect(-w/2,-h/2,w,h,rad);g.fillStyle=f;g.fill()};
  const fig=(px,py,z,col)=>{g.save();g.strokeStyle=g.fillStyle=col;g.lineWidth=z*.12;g.beginPath();g.arc(px,py-z*.38,z*.11,0,7);g.fill();g.beginPath();g.moveTo(px,py-z*.24);g.lineTo(px,py+z*.08);g.lineTo(px-z*.16,py+z*.42);g.moveTo(px,py+z*.08);g.lineTo(px+z*.16,py+z*.42);g.moveTo(px-z*.18,py-z*.06);g.lineTo(px,py-z*.18);g.lineTo(px+z*.18,py-z*.06);g.stroke();g.restore()};
  const bikeI=(px,py,z,col)=>{g.save();g.strokeStyle=g.fillStyle=col;g.lineWidth=z*.08;const rr=z*.17;g.beginPath();g.arc(px-z*.27,py+z*.18,rr,0,7);g.moveTo(px+z*.27+rr,py+z*.18);g.arc(px+z*.27,py+z*.18,rr,0,7);g.moveTo(px-z*.27,py+z*.18);g.lineTo(px-z*.05,py-z*.08);g.lineTo(px+z*.2,py-z*.08);g.lineTo(px+z*.27,py+z*.18);g.moveTo(px-z*.05,py-z*.08);g.lineTo(px+z*.02,py+z*.18);g.stroke();g.beginPath();g.arc(px,py-z*.36,z*.08,0,7);g.fill();g.beginPath();g.moveTo(px-z*.02,py-z*.27);g.lineTo(px-z*.06,py-z*.1);g.lineTo(px+z*.18,py-z*.12);g.stroke();g.restore()};
  const car=(px,py,z,col)=>{g.save();g.fillStyle=col;g.beginPath();g.roundRect(px-z*.32,py-z*.04,z*.64,z*.2,z*.05);g.fill();g.beginPath();g.moveTo(px-z*.2,py-z*.04);g.lineTo(px-z*.12,py-z*.2);g.lineTo(px+z*.12,py-z*.2);g.lineTo(px+z*.22,py-z*.04);g.fill();g.beginPath();g.arc(px-z*.18,py+z*.17,z*.07,0,7);g.arc(px+z*.18,py+z*.17,z*.07,0,7);g.fill();g.restore()};
  const truck=(px,py,z,col)=>{g.save();g.fillStyle=col;g.fillRect(px-z*.36,py-z*.22,z*.48,z*.34);g.beginPath();g.moveTo(px+z*.14,py-z*.12);g.lineTo(px+z*.28,py-z*.12);g.lineTo(px+z*.36,py);g.lineTo(px+z*.36,py+z*.12);g.lineTo(px+z*.14,py+z*.12);g.fill();g.beginPath();g.arc(px-z*.24,py+z*.16,z*.07,0,7);g.arc(px+z*.24,py+z*.16,z*.07,0,7);g.fill();g.restore()};
  const strike=(col,w)=>{g.save();g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(-r*.8,r*.55);g.lineTo(r*.8,-r*.55);g.stroke();g.restore()};
  switch(base){
    case '105':tri();g.strokeStyle=K;g.lineWidth=s*.07;g.beginPath();g.moveTo(s*.06,s*.3);g.bezierCurveTo(s*.06,s*.15,-s*.14,s*.14,-s*.1,s*.02);g.bezierCurveTo(-s*.06,-s*.08,s*.1,-s*.06,s*.06,-s*.18);g.stroke();break;
    case '112':tri();g.strokeStyle=K;g.lineWidth=s*.06;g.beginPath();g.moveTo(-s*.28,s*.27);g.lineTo(-s*.2,s*.27);g.quadraticCurveTo(-s*.12,s*.06,-s*.04,s*.27);g.quadraticCurveTo(s*.04,s*.06,s*.12,s*.27);g.lineTo(s*.28,s*.27);g.stroke();break;
    case '114':tri();car(0,s*.02,s*.42,K);g.strokeStyle=K;g.lineWidth=s*.025;for(const o of[-.08,.08]){g.beginPath();g.moveTo(o*s,s*.15);g.bezierCurveTo(o*s-s*.08,s*.2,o*s+s*.08,s*.24,o*s,s*.32);g.stroke()}break;
    case '120':tri();g.strokeStyle=K;g.lineWidth=s*.05;for(const d of[-1,1]){g.beginPath();g.moveTo(d*s*.15,s*.31);g.lineTo(d*s*.15,s*.14);g.lineTo(d*s*.06,s*.0);g.lineTo(d*s*.06,-s*.14);g.stroke()}break;
    case '123':tri();g.fillStyle=K;g.beginPath();g.moveTo(-s*.06,s*.3);g.lineTo(s*.26,s*.3);g.lineTo(s*.14,s*.18);g.closePath();g.fill();fig(-s*.06,s*.06,s*.42,K);g.strokeStyle=K;g.lineWidth=s*.035;g.beginPath();g.moveTo(s*.02,-s*.04);g.lineTo(s*.14,s*.2);g.stroke();break;
    case '136':tri();fig(-s*.07,s*.13,s*.46,K);fig(s*.11,s*.17,s*.36,K);break;
    case '142':{tri();g.fillStyle=K;g.beginPath();const P=[[-.2,.02],[-.12,-.04],[.06,-.04],[.12,-.1],[.14,-.2],[.17,-.18],[.17,-.1],[.21,-.08],[.16,-.02],[.12,.04],[.2,.14],[.17,.17],[.08,.07],[-.08,.08],[-.18,.22],[-.21,.2],[-.13,.06],[-.22,.06]];P.forEach(([px,py],i)=>i?g.lineTo(px*s,py*s+s*.06):g.moveTo(px*s,py*s+s*.06));g.closePath();g.fill();g.strokeStyle=K;g.lineWidth=s*.02;g.beginPath();g.moveTo(s*.14,-s*.14);g.lineTo(s*.1,-s*.24);g.moveTo(s*.15,-s*.14);g.lineTo(s*.2,-s*.25);g.stroke();break}
    case '201':{for(const a of[Math.PI/4,-Math.PI/4]){g.save();g.rotate(a);rect(s*.98,s*.17,RED,s*.02);rect(s*.9,s*.11,'#fff',s*.015);g.fillStyle=RED;g.fillRect(-s*.45,-s*.055,s*.14,s*.11);g.fillRect(s*.31,-s*.055,s*.14,s*.11);g.restore()}break}
    case 'bake3':{rect(s*.36,s*.98,'#fff',s*.02);g.lineWidth=s*.012;g.strokeStyle='#999';g.strokeRect(-s*.18,-s*.49,s*.36,s*.98);g.save();g.beginPath();g.rect(-s*.18,-s*.49,s*.36,s*.98);g.clip();g.strokeStyle=RED;g.lineWidth=s*.1;for(const o of[-.26,0,.26]){g.beginPath();g.moveTo(-s*.3,o*s+s*.16);g.lineTo(s*.3,o*s-s*.16);g.stroke()}g.restore();break}
    case '224':disc(r,'#2e8b57');disc(r*.86,'#f9d71c');txt('H',s*.56,'#2e8b57',s*.03);break;
    case '242.1':rect(s*.86,s,'#fff',s*.05);g.lineWidth=s*.02;g.strokeStyle=K;g.beginPath();g.roundRect(-s*.4,-s*.47,s*.8,s*.94,s*.04);g.stroke();g.save();g.translate(0,-s*.12);disc(s*.26,BLUE);fig(-s*.06,0,s*.34,'#fff');fig(s*.1,s*.05,s*.24,'#fff');g.restore();txt('ZONE',s*.17,K,s*.33);break;
    case '244.1':rect(s*.86,s,'#fff',s*.05);g.lineWidth=s*.02;g.strokeStyle=K;g.beginPath();g.roundRect(-s*.4,-s*.47,s*.8,s*.94,s*.04);g.stroke();g.save();g.translate(0,-s*.12);disc(s*.26,BLUE);bikeI(0,0,s*.38,'#fff');g.restore();txt('Fahrradstraße',s*.1,K,s*.31);break;
    case '251':ring();car(0,s*.03,s*.6,K);break;
    case '254':ring();bikeI(0,s*.04,s*.56,K);break;
    case '262':ring();txt((num||'5,5')+' t',s*.24,K,s*.02);break;
    case '265':ring();txt((num||'3,8')+' m',s*.22,K,s*.02);g.fillStyle=K;g.beginPath();g.moveTo(-s*.06,-s*.3);g.lineTo(s*.06,-s*.3);g.lineTo(0,-s*.2);g.fill();g.beginPath();g.moveTo(-s*.06,s*.3);g.lineTo(s*.06,s*.3);g.lineTo(0,s*.2);g.fill();break;
    case '277':ring();truck(-s*.15,s*.03,s*.42,RED);car(s*.17,s*.04,s*.38,K);break;
    case '282':disc(r,'#fff');g.lineWidth=s*.03;g.strokeStyle='#888';g.beginPath();g.arc(0,0,r*.92,0,7);g.stroke();g.save();g.beginPath();g.arc(0,0,r*.9,0,7);g.clip();g.strokeStyle=K;g.lineWidth=s*.025;for(const o of[-.16,-.08,0,.08,.16]){g.beginPath();g.moveTo(r+o*s,-r);g.lineTo(-r+o*s,r);g.stroke()}g.restore();break;
    case '290.1':rect(s*.86,s,'#fff',s*.05);g.lineWidth=s*.02;g.strokeStyle=K;g.beginPath();g.roundRect(-s*.4,-s*.47,s*.8,s*.94,s*.04);g.stroke();V.sign(g,'286',0,-s*.12,s*.56);txt('ZONE',s*.17,K,s*.33);break;
    case '274.2':V.sign(g,'274.1',0,0,s);g.fillStyle='rgba(255,255,255,.45)';g.fillRect(-s*.4,-s*.5,s*.8,s);strike('#444',s*.05);break;
    case '325.2':V.sign(g,'325.1',0,0,s);strike(RED,s*.05);break;
    case '330.2':V.sign(g,'330.1',0,0,s);strike(RED,s*.06);break;
    case '331.1':rect(s*.92,s*.92,'#fff');rect(s*.84,s*.84,BLUE);car(0,s*.02,s*.7,'#fff');break;
    case '357':rect(s*.92,s*.92,'#fff');rect(s*.84,s*.84,BLUE);g.fillStyle='#fff';g.fillRect(-s*.07,-s*.18,s*.14,s*.52);g.fillStyle=RED;g.fillRect(-s*.26,-s*.3,s*.52,s*.13);break;
  }
  g.restore();
}
function marking(g,kind){
  g.fillStyle='#9cc28a';g.fillRect(0,0,400,400);g.fillStyle='#5d6166';g.fillRect(90,0,220,400);
  g.fillStyle='#fff';g.fillRect(96,0,4,400);g.fillRect(300,0,4,400);
  const dash=(x,w=5)=>{for(let y=-10;y<400;y+=60)g.fillRect(x-w/2,y,w,32)};
  const solid=(x,w=5,c='#fff')=>{g.fillStyle=c;g.fillRect(x-w/2,0,w,400)};
  if(kind==='solid')solid(200);
  if(kind==='broken')dash(200);
  if(kind==='oneside'){g.fillStyle='#fff';dash(206);solid(194)}
  if(kind==='yellow'){g.fillStyle='#fff';dash(200);g.strokeStyle='#f2c200';g.lineWidth=6;g.beginPath();g.moveTo(150,400);g.lineTo(150,250);g.lineTo(230,110);g.lineTo(230,0);g.stroke();g.beginPath();g.moveTo(96,250);g.lineTo(96,400);g.stroke()}
  if(kind==='zigzag'){g.fillStyle='#fff';dash(200);g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.moveTo(296,60);for(let i=0;i<8;i++)g.lineTo(i%2?296:262,60+i*36);g.lineTo(296,60+8*36);g.stroke()}
  if(kind==='wait'){g.fillStyle='#9cc28a';g.fillRect(0,0,400,400);g.fillStyle='#5d6166';g.fillRect(0,40,400,130);g.fillRect(140,170,120,230);g.fillStyle='#fff';for(let x=0;x<400;x+=50)g.fillRect(x,103,28,4);for(let y=230;y<400;y+=50)g.fillRect(198,y,4,26);for(let x=204;x<258;x+=14)g.fillRect(x,176,8,14);xsign(g,'205',300,220,60)}
  const yc=kind==='wait'?0:1;if(yc){carTop(g,250,300,0,'#1f57b5',26,46);}
  else carTop(g,230,300,0,'#1f57b5',24,44);
}
function light(g,kind){
  g.fillStyle='#e9ecef';g.fillRect(0,0,400,400);g.fillStyle='#555';g.fillRect(190,250,20,150);
  g.fillStyle='#1b1b1b';g.beginPath();g.roundRect(140,30,120,260,24);g.fill();
  const on={red:[1,0,0],amber:[0,1,0],redamber:[1,1,0],green:[0,0,1],flash:[0,1,0],arrowL:[1,0,0]}[kind]||[0,0,0];
  const cols=['#ff3b30','#ffb000','#22c55e'];
  for(let i=0;i<3;i++){g.beginPath();g.arc(200,75+i*85,32,0,7);g.fillStyle=on[i]?cols[i]:'#333';g.fill();if(on[i]){g.save();g.globalAlpha=.25;g.beginPath();g.arc(200,75+i*85,44,0,7);g.fill();g.restore()}}
  if(kind==='flash'){g.fillStyle='#555';g.fillRect(150,320,100,40);g.fillStyle='#fff';g.font='600 18px Barlow,Arial';g.textAlign='center';g.fillText('flashing',200,346);g.beginPath();g.arc(200,75,32,0,7);g.fillStyle='#333';g.fill();g.beginPath();g.arc(200,245,32,0,7);g.fill()}
  if(kind==='arrowL'){g.fillStyle='#1b1b1b';g.beginPath();g.roundRect(268,200,84,84,16);g.fill();g.fillStyle='#22c55e';g.beginPath();g.moveTo(282,242);g.lineTo(306,220);g.lineTo(306,234);g.lineTo(338,234);g.lineTo(338,250);g.lineTo(306,250);g.lineTo(306,264);g.closePath();g.fill()}
}
function carTop(g,x,y,rot,col,w=24,l=44,kind='car'){
  g.save();g.translate(x,y);g.rotate(rot);
  if(kind==='bike'){g.fillStyle='#222';g.fillRect(-2,-13,4,26);g.fillStyle=col;g.beginPath();g.ellipse(0,0,7,5,0,0,7);g.fill();g.fillStyle='#f1c27d';g.beginPath();g.arc(0,-2,4,0,7);g.fill();g.restore();return}
  g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.roundRect(-w/2+2,-l/2+3,w,l,6);g.fill();
  g.fillStyle=col;g.beginPath();g.roundRect(-w/2,-l/2,w,l,6);g.fill();
  if(kind==='truck'){g.fillStyle='#ddd';g.fillRect(-w/2+2,-l/2+16,w-4,l-18);g.fillStyle='#2a3a4a';g.fillRect(-w/2+3,-l/2+3,w-6,8)}
  else{g.fillStyle='#2a3a4a';g.beginPath();g.roundRect(-w/2+3,-l/2+9,w-6,9,2);g.fill();g.beginPath();g.roundRect(-w/2+3,l/2-12,w-6,7,2);g.fill()}
  g.fillStyle='#fff8c0';g.fillRect(-w/2+2,-l/2,5,3);g.fillRect(w/2-7,-l/2,5,3);
  g.restore();
}

/* ---------------- junction scenes ---------------- */
const ARMS='SENW',VCOL={A:'#1f57b5',B:'#c0392b',C:'#e0a800',D:'#2e8b57',E:'#8e44ad'};
const C0=200,H=44;
function rotP(x,y,k){const a=-k*Math.PI/2,c=Math.cos(a),s=Math.sin(a),dx=x-C0,dy=y-C0;return[C0+dx*c-dy*s,C0+dx*s+dy*c]}
function scene(g,sp,hl){
  const arms=sp.j==='t'?[0,1,3]:[0,1,2,3];const has=k=>arms.includes(k);
  g.fillStyle='#9cc28a';g.fillRect(0,0,400,400);
  g.fillStyle='#d6d3cb';for(const k of arms){g.save();g.translate(C0,C0);g.rotate(-k*Math.PI/2);g.fillRect(-H-16,0,2*H+32,C0+2);g.restore()}g.fillRect(C0-H-16,C0-H-16,2*H+32,2*H+32);
  if(!has(2)){g.fillStyle='#d6d3cb';g.fillRect(C0-H-16,C0-H-16,2*H+32,16)}
  g.fillStyle='#5d6166';for(const k of arms){g.save();g.translate(C0,C0);g.rotate(-k*Math.PI/2);g.fillRect(-H,0,2*H,C0+2);g.restore()}g.fillRect(C0-H,C0-H,2*H,2*H);
  const sg=sp.sg||{},lt=sp.lt||{},pd=sp.pd||[],bk=sp.bk||[];
  for(const k of arms){const a=ARMS[k];g.save();g.translate(C0,C0);g.rotate(-k*Math.PI/2);g.translate(-C0,-C0);
    g.fillStyle='#fff';for(let y=C0+H+20;y<400;y+=40)g.fillRect(C0-2,y,4,22);
    const s=(sg[a]||'').split('-')[0];
    if(s==='206'){g.fillRect(C0+2,C0+H+2,H-2,7)}
    else if(s==='205'){for(let x=C0+4;x<C0+H;x+=12)g.fillRect(x,C0+H+3,7,6)}
    else if(lt[a]){g.fillRect(C0+2,C0+H+2,H-2,5)}
    if(pd.includes(a)){g.fillStyle='#fff';for(let x=C0-H;x<C0+H;x+=12){g.fillRect(x,C0+H+8,7,3);g.fillRect(x,C0+H+28,7,3)}}
    if(bk.includes(a)){g.fillStyle='#c9564c';g.fillRect(C0+H-14,C0+H,14,C0);g.fillStyle='#fff';g.fillRect(C0+H-16,C0+H,3,C0)}
    g.restore()}
  // upright items: signs, lights, pedestrians
  for(const k of arms){const a=ARMS[k];
    if(sg[a]){const[x,y]=rotP(C0+H+34,C0+H+34,k);g.fillStyle='#777';xsign(g,sg[a],x,y,40)}
    if(lt[a]){const[x,y]=rotP(C0+H+12,C0+H+14,k);trafficMini(g,x,y,lt[a])}
    if(pd.includes(a)){const[x,y]=rotP(C0-8,C0+H+19,k);pedTop(g,x,y)}
  }
  const vs=sp.v||[];
  for(const[lab,a,turn,kind]of vs){const k=ARMS.indexOf(a),bkA=bk.includes(a);const off=bkA?18:22,col=kind==='you'?VCOL.A:(VCOL[lab]||'#777');
    g.save();g.translate(C0,C0);g.rotate(-k*Math.PI/2);g.translate(-C0,-C0);
    const kd=kind==='truck'?'truck':kind==='bike'?'bike':'car',L=kd==='truck'?64:kd==='bike'?26:44,cy=C0+H+14+L/2+(kd==='bike'?4:0);
    // path arrow
    const sx=C0+off,sy=C0+H+10;g.strokeStyle=col;g.fillStyle=col;g.globalAlpha=hl&&hl!==lab?.25:.8;g.lineWidth=7;g.beginPath();g.moveTo(sx,sy);let ex,ey,ang;
    if(turn==='s'){ex=sx;ey=C0-H-26;g.lineTo(ex,ey);ang=-Math.PI/2}
    else if(turn==='r'){ex=C0+H+26;ey=C0+22;g.quadraticCurveTo(sx,C0+22,ex,ey);ang=0}
    else{ex=C0-H-26;ey=C0-22;g.bezierCurveTo(sx,C0-4,C0+4,C0-22,ex,ey);ang=Math.PI}
    g.stroke();g.beginPath();g.moveTo(ex+Math.cos(ang)*14,ey+Math.sin(ang)*14);g.lineTo(ex+Math.cos(ang+2.2)*12,ey+Math.sin(ang+2.2)*12);g.lineTo(ex+Math.cos(ang-2.2)*12,ey+Math.sin(ang-2.2)*12);g.fill();g.globalAlpha=1;
    carTop(g,sx,cy,0,col,kd==='truck'?28:24,L,kd);
    g.restore();
    if(bkA&&kind!=='bike'){g.save();g.translate(C0,C0);g.rotate(-k*Math.PI/2);g.translate(-C0,-C0);carTop(g,C0+H-7,C0+H+36,0,'#e0a800',8,26,'bike');g.strokeStyle='#e0a800';g.lineWidth=4;g.globalAlpha=.8;g.beginPath();g.moveTo(C0+H-7,C0+H+20);g.lineTo(C0+H-7,C0-H-20);g.stroke();g.restore()}
    const[lx,ly]=rotP(sx+(turn==='l'?-0:0),cy+L/2+14,k);
    g.beginPath();g.arc(lx,ly,13,0,7);g.fillStyle=kind==='you'?'#ffcc00':'#fff';g.fill();g.lineWidth=2;g.strokeStyle='#111';g.stroke();g.fillStyle='#111';g.font='700 16px "Barlow Semi Condensed",Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(lab,lx,ly+1);
  }
}
function trafficMini(g,x,y,s){g.fillStyle='#1b1b1b';g.beginPath();g.roundRect(x-8,y-20,16,40,4);g.fill();const on={red:0,amber:1,green:2}[s];['#ff3b30','#ffb000','#22c55e'].forEach((c,i)=>{g.beginPath();g.arc(x,y-12+i*12,4.5,0,7);g.fillStyle=i===on?c:'#444';g.fill()})}
function pedTop(g,x,y){g.fillStyle='#7a4fb0';g.beginPath();g.ellipse(x,y,9,6,0,0,7);g.fill();g.fillStyle='#f1c27d';g.beginPath();g.arc(x,y,4.5,0,7);g.fill()}

function paint(cv,img){
  const d=Math.min(2,devicePixelRatio||1),r=cv.getBoundingClientRect(),w=Math.round((r.width||cv.width)*d)||400;cv.width=w;cv.height=w;
  const g=cv.getContext('2d');g.setTransform(w/400,0,0,w/400,0,0);g.clearRect(0,0,400,400);
  if(typeof img==='object'){scene(g,img.sp,img.hl);return}
  const i=img.indexOf(':'),k=img.slice(0,i),v=img.slice(i+1);
  if(k==='sign')xsign(g,v,200,200,360);
  else if(k==='mark')marking(g,v);
  else if(k==='light')light(g,v);
  else if(k==='scene')scene(g,JSON.parse(v));
}

/* ---------------- priority solver ---------------- */
const PATH={s:[[1,-3],[1,3]],r:[[1,-3],[1,-2],[2,-1],[3,-1]],l:[[1,-3],[1,-.5],[.3,.7],[-1,1],[-3,1]]};
const rotK=(p,k)=>{let[x,y]=p;for(let i=0;i<k;i++)[x,y]=[-y,x];return[x,y]};
const pathOf=(arm,turn)=>PATH[turn].map(p=>rotK(p,arm));
function segX(a,b,c,d){const o=(p,q,r)=>{const v=(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return Math.abs(v)<1e-9?0:v>0?1:-1};const on=(p,q,r)=>Math.min(p[0],r[0])-1e-9<=q[0]&&q[0]<=Math.max(p[0],r[0])+1e-9&&Math.min(p[1],r[1])-1e-9<=q[1]&&q[1]<=Math.max(p[1],r[1])+1e-9;
  const o1=o(a,b,c),o2=o(a,b,d),o3=o(c,d,a),o4=o(c,d,b);if(o1!==o2&&o3!==o4)return true;if(!o1&&on(a,c,b))return true;if(!o2&&on(a,d,b))return true;if(!o3&&on(c,a,d))return true;if(!o4&&on(c,b,d))return true;return false}
function conflict(m1,m2){const p=pathOf(m1.arm,m1.turn),q=pathOf(m2.arm,m2.turn);for(let i=0;i<p.length-1;i++)for(let j=0;j<q.length-1;j++)if(segX(p[i],p[i+1],q[j],q[j+1]))return true;return false}
/* returns reason text if a must wait for b, else null. rank: 2 priority road, 1 give way, 0 unregulated */
function waitsFor(a,b){if(!conflict(a,b))return null;
  if(a.rank!==b.rank)return a.rank<b.rank?`${b.lab} is on the priority road and ${a.lab} has a give-way sign`:null;
  const rel=(b.arm-a.arm+4)%4;
  if(rel===2){if(a.turn==='l'&&b.turn!=='l')return `${a.lab} turns left and must let oncoming ${b.lab} go first`;return null}
  if(a.rank===2)return null;
  if(rel===1)return `${b.lab} comes from ${a.lab}’s right${a.rank===0?' (right before left)':' and both have the same sign, so right before left applies between them'}`;
  return null}
function solve(vs){const W=vs.map(a=>vs.filter(b=>b!==a).map(b=>({b,why:waitsFor(a,b)})).filter(x=>x.why));
  // detect cycles
  const done=new Set(),order=[];let guard=0;while(order.length<vs.length&&guard++<10){const free=vs.filter((a,i)=>!done.has(a)&&W[i].every(w=>done.has(w.b)));if(!free.length)return null;order.push(free);free.forEach(f=>done.add(f))}
  return{W,order}}
const TURNW={s:'goes straight on',l:'turns left',r:'turns right'},KINDW={car:'car',truck:'truck',bike:'cyclist',you:'car (you)'};
function genJunction(){
  for(let tries=0;tries<200;tries++){
    const t=RND()<.3,mode=pick(['rvl','rvl','prio','prio']);const arms=t?[0,1,3]:[0,1,2,3];
    const prioArms=mode==='prio'?(t?[1,3]:pick([[0,2],[1,3]])):[];
    const ySign=pick(['205','205','206']),pSign=pick(['306','306','301']);
    const n=Math.min(arms.length,2+Math.floor(RND()*(t?2:3)));
    const used=shuf(arms).slice(0,n);const labs='ABCD';
    const vs=used.map((arm,i)=>{const opts=['s','l','r'].filter(tn=>{if(!t)return true;const dest=(arm+{s:2,l:3,r:1}[tn])%4;return dest!==2});
      return{lab:labs[i],arm,turn:pick(opts),kind:i===0?'you':pick(['car','car','car','truck','bike']),rank:mode==='prio'?(prioArms.includes(arm)?2:1):0}});
    vs.sort((a,b)=>a.lab<b.lab?-1:1);
    const sol=solve(vs);if(!sol)continue;
    if(!sol.W.some(w=>w.length))continue; // boring: nobody waits
    const sg={};if(mode==='prio')arms.forEach(a=>sg[ARMS[a]]=prioArms.includes(a)?pSign:ySign);
    const sp={j:t?'t':'x',sg,v:vs.map(v=>[v.lab,ARMS[v.arm],v.turn,v.kind])};
    return{vs,sol,sp,mode,pSign,ySign}}
}
function junctionText(J){return J.vs.map(v=>`${v.lab}: ${KINDW[v.kind]} ${TURNW[v.turn]}`).join(' · ')}
function genPrioQ(){const J=genJunction(),{vs,sol}=J;const uniq=sol.order.every(g=>g.length===1);
  const ctx=J.mode==='rvl'?'There are no signs, lights or police.':`Signs: ${J.pSign==='306'?'priority road':'priority at the next junction'} on one road, ${J.ySign==='206'?'stop signs':'give-way signs'} on the other.`;
  const x=sol.W.map((w,i)=>w.length?w.map(z=>z.why).join('; '):`${vs[i].lab} has to wait for nobody`).join('. ')+'.';
  if(uniq&&vs.length>=3){const right=sol.order.map(g=>g[0].lab).join(', ');const perms=new Set([right]);let guard=0;while(perms.size<3&&guard++<50)perms.add(shuf(vs).map(v=>v.lab).join(', '));
    return{id:'gen-prio',t:'prio',p:5,c:'G',gen:1,q:`In which order may the vehicles drive? ${ctx}`,sub:junctionText(J),a:shuf([...perms].map(o=>({t:o,ok:o===right}))),x,r:'§8, §9 StVO',img:{sp:J.sp}}}
  const first=new Set(sol.order[0].map(v=>v.lab));
  return{id:'gen-prio',t:'prio',p:5,c:'G',gen:1,q:`Which vehicles may drive first? ${ctx}`,sub:junctionText(J),a:vs.map(v=>({t:`Vehicle ${v.lab}`,ok:first.has(v.lab)})),x,r:'§8, §9 StVO',img:{sp:J.sp}}}
function genSignQ(s){s=s||pick(ALLS);const same=shuf(ALLS.filter(o=>o.id!==s.id&&o.c===s.c&&o.en!==s.en)),other=shuf(ALLS.filter(o=>o.id!==s.id&&o.c!==s.c));
  const opts=[s,...same.slice(0,2),...other].slice(0,3);
  return{id:'sg-'+s.id,t:'signs',p:pick([2,3,3,4]),c:'G',gen:1,q:'What does this sign mean?',a:shuf(opts).map(o=>({t:o.en,ok:o===s})),x:`${s.de}: ${s.m}`,r:/^\d/.test(s.id)?`Zeichen ${s.id.split('-')[0]}`:'',img:'sign:'+s.id}}
const SDV=[30,40,50,60,70,80,100,120];
function sdCalc(v,k){const t=v/10;return k==='r'?t*3:k==='b'?t*t:k==='e'?t*t/2:k==='s'?t*3+t*t:t*3+t*t/2}
const SDN={r:'reaction distance',b:'normal braking distance',e:'braking distance in an emergency stop',s:'stopping distance with normal braking',se:'stopping distance with an emergency stop'};
function genSDQ(){const v=pick(SDV),k=pick(['r','b','s','e','se']);const n=sdCalc(v,k),t=v/10;
  const x={r:`(${v} ÷ 10) × 3 = ${n} m`,b:`(${v} ÷ 10)² = ${t} × ${t} = ${n} m`,e:`(${v} ÷ 10)² ÷ 2 = ${n} m`,s:`Reaction ${t*3} m + braking ${t*t} m = ${n} m`,se:`Reaction ${t*3} m + emergency braking ${t*t/2} m = ${n} m`}[k];
  return{id:'gen-sd',t:'behave',p:4,c:'G',gen:1,q:`You drive at ${v} km/h. What is the ${SDN[k]} by the rule of thumb (in m)?`,n,a:null,x,r:'Fahrschule rules of thumb'}}

/* ---------------- state ---------------- */
const S=Object.assign({q:{},fc:{},bm:[],mk:[],day:null,streak:0,best:{},daily:{}},ls.get('theory',{}));
const save=()=>ls.set('theory',S);
const answered=a=>Array.isArray(a)?a.length>0:(a!=null&&String(a).trim()!=='');
function touchDay(){const d=today();if(S.day===d)return;const y=new Date(Date.now()-DAY).toISOString().slice(0,10);S.streak=S.day===y?S.streak+1:1;S.day=d}
function record(q,ok){touchDay();S.daily[today()]=(S.daily[today()]||0)+1;const k=Object.keys(S.daily);if(k.length>60)delete S.daily[k.sort()[0]];
  if(q.gen&&!q.id.startsWith('sg-')){save();return}
  const r=S.q[q.id]||{s:0,c:0,w:0};r.s++;if(ok){r.c++}else{r.c=0;r.w++}r.l=ok?1:0;r.t=Date.now();S.q[q.id]=r;save()}
const mastered=id=>(S.q[id]?.c||0)>=2;
const POOL=[...D.Q,...ALLS.map(s=>({id:'sg-'+s.id,t:'signs',sign:s,gen:1}))];
const realize=q=>q.sign?genSignQ(q.sign):q.a&&!q.gen?{...q,a:shuf(q.a)}:q;
function topicStats(t){const ps=POOL.filter(q=>!t||q.t===t);return{n:ps.length,m:ps.filter(q=>mastered(q.id)).length,seen:ps.filter(q=>S.q[q.id]).length}}
const wrongList=()=>POOL.filter(q=>S.q[q.id]&&S.q[q.id].l===0);
function readiness(){const all=topicStats();const m=all.m/all.n;const last=S.mk.slice(-3);const pr=last.length?last.filter(x=>x.pass).length/3:0;return Math.round((m*.6+pr*.4)*100)}

/* ---------------- question card ---------------- */
let cur=null; // {list, i, mode, ans:[], checked, onDone}
function qHTML(q,{exam=false,picked=null,checked=false}={}){
  const multi=q.a&&q.a.filter(a=>a.ok).length;
  const pic=q.img?`<canvas class="pic${typeof q.img==='string'&&q.img.startsWith('sign:')?' sm':''}" width="400" height="400" role="img" aria-label="Picture for the question"></canvas>`:'';
  const tl=D.T[q.t];
  let body;
  if(q.a)body=`<div class="th-opts">${q.a.map((a,i)=>{const p=picked&&picked.includes(i);const cls=checked?(a.ok?' ok':p?' bad':''):'';const mk=checked?(a.ok?'✓':p?'✗':''):'';return`<button class="th-opt${cls}" data-o="${i}" aria-pressed="${!!p}" ${checked?'disabled':''}><span class="bx">${p?'✓':i+1}</span><span>${esc(a.t)}</span><span class="mk">${mk}</span></button>`}).join('')}</div>${checked||exam?'':'<p class="th-hint">One or more answers can be correct. Tick all that apply.</p>'}`;
  else body=`<div class="th-num"><input id="thn" inputmode="decimal" autocomplete="off" aria-label="Your answer" value="${picked!=null&&picked!==''?esc(picked):''}" ${checked?'disabled':''}><span class="th-hint">Enter a number</span></div>`;
  return`<div class="th-meta"><span class="th-pill${q.p===5?' p5':''}">${q.p} points</span><span>${esc(tl[0])} · ${esc(tl[1])}</span>${q.c==='B'?'<span class="th-pill">Class B</span>':''}${q.gen?'':`<button class="th-star" data-star="${q.id}" aria-pressed="${S.bm.includes(q.id)}" title="Bookmark">★ ${S.bm.includes(q.id)?'Saved':'Save'}</button>`}</div>
  <h2>${esc(q.q)}</h2>${q.sub?`<p class="th-hint" style="margin:-6px 0 0;font-size:15px">${esc(q.sub)}</p>`:''}${pic}${body}`}
function isRight(q,picked){if(q.a){const p=new Set(picked||[]);return q.a.every((a,i)=>a.ok===p.has(i))}const v=parseFloat(String(picked||'').replace(',','.'));return Math.abs(v-q.n)<1e-6}
function explain(q,ok){const right=q.a?q.a.filter(a=>a.ok).map(a=>a.t).join(' · '):String(q.n).replace('.',',');return`<div class="th-ex ${ok?'ok':'bad'}"><p style="margin:0 0 4px"><b class="${ok?'r':'w'}">${ok?'Correct':'Not quite'}</b>${ok?'':` · Right answer: <b>${esc(right)}</b>`}</p><p style="margin:0 0 4px">${esc(q.x)}</p>${q.r?`<div class="ref">${esc(q.r)}</div>`:''}</div>`}
function mountPics(root,q){root.querySelectorAll('canvas.pic').forEach(c=>paint(c,q.img))}

/* practice session */
function startPractice(list,title){cur={list:list.map(realize),i:0,ok:0,title,picked:[],checked:false};render('practice')}
function sessionFor(t,n=10){let pool=POOL.filter(q=>q.t===t);
  const score=q=>{const r=S.q[q.id];if(!r)return 1+RND();if(r.l===0)return 2+RND();return mastered(q.id)?RND()*.5:1.2+RND()};
  let list=pool.map(q=>[score(q),q]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]);
  if(t==='prio'){list=list.slice(0,n-4);for(let i=0;i<4;i++)list.splice(Math.floor(RND()*list.length),0,{gen:'prio'})}
  if(t==='behave'){list=list.slice(0,n-2);list.push({gen:'sd'},{gen:'sd'})}
  return shuf(list).map(x=>x.gen==='prio'?genPrioQ():x.gen==='sd'?genSDQ():x)}
function dailyMix(){const due=wrongList().slice(0,4);const rest=shuf(POOL.filter(q=>!mastered(q.id)&&!due.includes(q))).slice(0,10-due.length-2);return shuf([...due,...rest,{gen:'prio'},{gen:'sd'}]).map(x=>x.gen==='prio'?genPrioQ():x.gen==='sd'?genSDQ():x)}

/* ---------------- mock exam ---------------- */
let EX=null;
function buildExam(){const take=(t,n,c)=>shuf(POOL.filter(q=>q.t===t&&(!c||(q.c||'G')===c))).slice(0,n).map(realize);
  const G=[...take('prio',2),genPrioQ(),genPrioQ(),...take('danger',4),...take('behave',5),genSDQ(),...take('signs',4),...take('env',1),...take('rules',1)];
  const B=[...take('tech',5),...take('load',5)];
  return[...shuf(G),...shuf(B)]}
function startExam(){EX={qs:buildExam(),ans:[],fl:[],i:0,t0:Date.now(),done:false};render('exam')}
function gradeExam(){let ep=0,f5=0,pts=0;EX.res=EX.qs.map((q,i)=>{const ok=isRight(q,EX.ans[i]);pts+=q.p;if(!ok){ep+=q.p;if(q.p===5)f5++}record(q,ok);return ok});
  EX.ep=ep;EX.f5=f5;EX.pts=pts;EX.pass=ep<=10&&f5<2;EX.done=true;EX.i=0;
  S.mk.push({d:Date.now(),ep,pass:EX.pass,n:EX.res.filter(Boolean).length,m:Math.round((Date.now()-EX.t0)/60000)});if(S.mk.length>30)S.mk.shift();save()}

/* ---------------- flashcards ---------------- */
const IV=[0,1,2,4,8,16,32];
const CARDS=[...D.F.map(([id,d,f,b])=>({id,d,f,b})),...ALLS.map(s=>({id:'s-'+s.id,d:'sign',sign:s.id,f:s.en,b:s.de,m:s.m}))];
let FC=null;
function fcDue(deck){const now=Date.now();return CARDS.filter(c=>(deck==='all'||c.d===deck)&&S.fc[c.id]&&S.fc[c.id].due<=now)}
function fcNew(deck){return CARDS.filter(c=>(deck==='all'||c.d===deck)&&!S.fc[c.id])}
function startFC(deck,rev){const due=shuf(fcDue(deck)),nw=fcNew(deck).slice(0,Math.max(0,20-due.length));FC={deck,rev:!!rev,list:[...due,...shuf(nw)].slice(0,20),i:0,flip:false,known:0};render('fcard')}
function fcRate(r){const c=FC.list[FC.i];const o=S.fc[c.id]||{b:0,due:0};
  if(r==='a'){o.b=0;o.due=Date.now();FC.list.push(c)}else if(r==='h'){o.due=Date.now()+DAY}else{o.b=Math.min(IV.length-1,o.b+1);o.due=Date.now()+IV[o.b]*DAY;FC.known++}
  S.fc[c.id]=o;touchDay();save();FC.i++;FC.flip=false;render('fcard')}

/* ---------------- activities state ---------------- */
let WG=null,SD=null,SP=null,TF=null,MT=null,spT=0;

/* ---------------- rendering ---------------- */
let screen='home';
const root=()=>$('#th');
function nav(){const w=wrongList().length;const it=[['home','Overview'],['topics','Practice'],['flash','Flashcards'],['mock','Mock exam'],['hazard','Hazard clips'],['acts','Activities'],['review',`Mistakes${w?`<span class="cnt">${w}</span>`:''}`]];
  const top={practice:'topics',exam:'mock',result:'mock',fcard:'flash',wgo:'acts',sd:'acts',sprint:'acts',tf:'acts',match:'acts'}[screen]||screen;
  return`<nav class="th-nav" aria-label="Theory sections">${it.map(([k,l])=>`<button data-go="${k}" aria-current="${top===k}">${l}</button>`).join('')}</nav>`}
function render(s){if(s)screen=s;clearInterval(spT);const R=root();if(!R)return;let h='';
  if(screen!=='hazard')window.VFHazard?.stop?.();
  const fn=VIEWS[screen]||VIEWS.home;h=fn();R.innerHTML=nav()+h;AFTER[screen]?.();}
const AFTER={hazard(){window.VFHazard?.mount($('#hz'))}};
const VIEWS={
hazard(){return'<div id="hz"></div>'},
home(){const all=topicStats(),rd=readiness(),dueN=fcDue('all').length,wr=wrongList().length,last=S.mk.slice(-5).reverse();
  const tb=Object.entries(D.T).map(([k,[en,de]])=>{const s=topicStats(k);return`<div class="th-tbar"><div><button data-topic="${k}">${esc(en)}</button><div class="bar ok"><i style="width:${s.m/s.n*100}%"></i></div></div><span class="th-hint">${s.m}/${s.n}</span></div>`}).join('');
  return`<h2 class="th-h">Theory trainer</h2><p class="lead" style="margin:0 0 14px">Practise for the class B theory test (Theorieprüfung): 30 questions, 20 basic and 10 car-specific, worth 2 to 5 points each. You pass with at most 10 error points, and only one 5-point question may be wrong. The questions here are written for this app in the same style; use your Fahrschule app for the official catalogue too.</p>
  <div class="th-grid">
   <div class="th-card hl"><h3>Exam readiness</h3><div class="th-stat">${rd}%</div><div class="bar ok"><i style="width:${rd}%"></i></div><p class="th-hint">Counts mastered questions (answered right twice in a row) and your last three mock exams. Aim for 90% plus three passed mocks in a row.</p><button class="go" data-go="mock">Take a mock exam</button></div>
   <div class="th-card"><h3>Today</h3><p><b>${S.day===today()?S.streak:0}</b> day streak · <b>${S.daily[today()]||0}</b> answers today</p><p><b>${dueN}</b> flashcards due · <b>${wr}</b> mistakes to fix</p><div class="th-row"><button class="go" data-act="daily">Daily 10 mix</button><button data-go="flash">Flashcards</button>${wr?'<button data-act="mist">Fix mistakes</button>':''}</div></div>
   <div class="th-card"><h3>Mastered</h3><div class="th-stat">${all.m}<span style="font-size:22px;color:var(--mut)"> / ${all.n}</span></div><p class="th-hint">${all.seen} seen at least once. Junction and stopping-distance questions are also generated fresh every time.</p><button data-go="topics">Practise by topic</button></div>
  </div>
  <h3 class="th-sec">Topics</h3><div class="th-tlist">${tb}</div>
  <h3 class="th-sec">Recent mock exams</h3>${last.length?`<div class="th-list">${last.map(m=>`<div class="th-li"><div><b style="color:${m.pass?'var(--ok)':'var(--bad)'}">${m.pass?'Passed':'Failed'}</b> · ${m.ep} error points · ${m.n}/30 right<br><small>${new Date(m.d).toLocaleString()} · ${m.m} min</small></div></div>`).join('')}</div>`:'<p class="th-hint">No mock exams yet.</p>'}`},
topics(){return`<h2 class="th-h">Practise by topic</h2><p class="lead" style="margin:0 0 14px">Each session has 10 questions, starting with ones you have not seen or got wrong. Right twice in a row counts as mastered.</p>
  <div class="th-grid">${Object.entries(D.T).map(([k,[en,de]])=>{const s=topicStats(k);return`<div class="th-card"><h3>${esc(en)}</h3><div class="de">${esc(de)}</div><div class="bar ok"><i style="width:${s.m/s.n*100}%"></i></div><p class="th-hint">${s.m} of ${s.n} mastered${k==='prio'?' · plus generated junctions':''}${k==='behave'?' · plus stopping-distance sums':''}</p><div class="th-row"><button class="go" data-topic="${k}">Practise</button><button data-sheet="${k}">Key facts</button></div></div>`}).join('')}</div>
  <div id="sheet"></div>`},
practice(){const q=cur.list[cur.i];if(!q)return finishPractice();
  return`<div class="th-prog"><b>${esc(cur.title)}</b><div class="bar"><i style="width:${cur.i/cur.list.length*100}%"></i></div><span class="th-hint">${cur.i+1} / ${cur.list.length}</span></div>
  <div class="th-q" id="thq">${qHTML(q,{picked:cur.picked,checked:cur.checked})}${cur.checked?explain(q,cur.lastOk)+`<div class="th-row"><button class="go" data-act="next">${cur.i+1<cur.list.length?'Next question':'See results'} (Enter)</button></div>`:`<div class="th-row"><button class="go" data-act="check">Check answer (Enter)</button><button data-act="skip">Skip</button></div>`}</div>`},
exam(){const q=EX.qs[EX.i],n=EX.qs.length,ans=EX.ans.filter(answered).length;const el=Math.floor((Date.now()-EX.t0)/60000);
  return`<div class="th-ex-grid"><div class="th-q" id="thq"><div class="th-meta"><b style="color:var(--ink)">Question ${EX.i+1} of ${n}</b><span>${EX.i<20?'Basic material (Grundstoff)':'Class B material (Zusatzstoff)'}</span></div>${qHTML(q,{exam:true,picked:EX.ans[EX.i]})}
  <div class="th-row"><button data-act="eprev" ${EX.i?'':'disabled'}>◀ Back</button><button data-act="eflag" aria-pressed="${!!EX.fl[EX.i]}">${EX.fl[EX.i]?'Flagged':'Flag for later'}</button><button class="go" data-act="enext">${EX.i+1<n?'Next ▶':'Finish'}</button></div></div>
  <aside class="th-card"><h3>Mock exam</h3><p class="th-hint">${ans} of ${n} answered · ${el} min</p><div class="th-qnav">${EX.qs.map((_,i)=>{const done=answered(EX.ans[i]);return`<button data-qi="${i}" class="${done?'ans':''} ${EX.fl[i]?'fl':''}" aria-current="${i===EX.i}">${i+1}</button>`}).join('')}</div><button class="go" data-act="esubmit">Hand in</button><div id="econf"></div></aside></div>`},
result(){const q=EX.qs[EX.i];const byT={};EX.qs.forEach((x,i)=>{const t=byT[x.t]||(byT[x.t]={n:0,ok:0});t.n++;if(EX.res[i])t.ok++});
  return`<div class="th-big"><div class="th-res ${EX.pass?'ok':'bad'}">${EX.pass?'Passed':'Failed'}</div><p style="margin:0"><b>${EX.ep}</b> error points (max 10) · <b>${EX.f5}</b> five-point questions wrong (max 1) · ${EX.res.filter(Boolean).length} of 30 right · ${EX.pts} points in total</p>
  <p class="th-hint" style="margin:0">${EX.pass?'Nice work. Keep going until you pass three in a row.':EX.f5>=2?'Two wrong 5-point questions fail the test on their own. Practise right of way and hazard awareness.':'Look through the wrong answers below, then try the mistakes list.'}</p>
  <div class="th-row">${Object.entries(byT).map(([k,v])=>`<span class="th-pill">${esc(D.T[k][0])}: ${v.ok}/${v.n}</span>`).join('')}</div>
  <div class="th-row"><button class="go" data-act="newexam">New mock exam</button><button data-act="mist">Practise mistakes</button></div></div>
  <h3 style="margin:18px 0 8px">Review</h3><div class="th-ex-grid"><div class="th-q" id="thq">${qHTML(q,{picked:EX.ans[EX.i],checked:true})}${explain(q,EX.res[EX.i])}<div class="th-row"><button data-act="rprev" ${EX.i?'':'disabled'}>◀ Back</button><button data-act="rnext" ${EX.i+1<EX.qs.length?'':'disabled'}>Next ▶</button></div></div>
  <aside class="th-card"><h3>Questions</h3><div class="th-qnav">${EX.qs.map((_,i)=>`<button data-ri="${i}" class="${EX.res[i]?'ok':'bad'}" aria-current="${i===EX.i}">${i+1}</button>`).join('')}</div></aside></div>`},
mock(){return`<h2 class="th-h">Mock exam</h2><div class="th-big"><p style="margin:0">Like the real test: <b>30 questions</b>, 20 from the basic material and 10 car-specific. Each is worth 2 to 5 error points. You <b>fail</b> with more than 10 error points, or with two wrong 5-point questions. A question only counts as right if you tick all correct answers and no wrong one.</p><p class="th-hint" style="margin:0">There is no time limit in the real test either. You can go back, change answers and flag questions before you hand in. Results show at the end.</p><div class="th-row"><button class="go" data-act="newexam">Start mock exam</button>${EX&&!EX.done?'<button data-act="resume">Resume current exam</button>':''}</div></div>
  ${S.mk.length?`<h3 style="margin:18px 0 8px">History</h3><div class="th-list">${S.mk.slice().reverse().map(m=>`<div class="th-li"><div><b style="color:${m.pass?'var(--ok)':'var(--bad)'}">${m.pass?'Passed':'Failed'}</b> · ${m.ep} error points · ${m.n}/30 right</div><small>${new Date(m.d).toLocaleDateString()}</small></div>`).join('')}</div>`:''}`},
flash(){const decks=[['all','All cards'],['sign','Road signs'],['num','Key numbers'],['term','German terms'],['rule','Rules']];
  return`<h2 class="th-h">Flashcards</h2><p class="lead" style="margin:0 0 14px">Tap a card to turn it. Cards you know come back after longer and longer gaps (1, 2, 4, 8, 16 days); cards you miss come back today.</p>
  <div class="th-grid">${decks.map(([k,l])=>{const n=CARDS.filter(c=>k==='all'||c.d===k).length,du=fcDue(k).length,nw=fcNew(k).length;return`<div class="th-card"><h3>${l}</h3><p class="th-hint">${n} cards · ${du} due · ${nw} new</p><div class="th-row"><button class="go" data-deck="${k}">Study</button>${k==='term'?'<button data-deck="term" data-rev="1">English → German</button>':''}</div></div>`}).join('')}</div>`},
fcard(){const c=FC.list[FC.i];if(!c)return`<div class="th-big"><div class="th-res ok">Deck done</div><p style="margin:0">${FC.known} cards known this round. Come back tomorrow for the next due cards.</p><div class="th-row"><button class="go" data-go="flash">Back to decks</button><button data-act="daily">Daily 10 mix</button></div></div>`;
  const front=c.sign?`<canvas data-sign="${c.sign}" width="170" height="170"></canvas><p class="th-hint">What does this sign mean?</p>`:`<h2>${esc(FC.rev?c.b:c.f)}</h2>${c.d==='term'?`<p class="th-hint">${FC.rev?'In German?':'In English?'}</p>`:''}`;
  const back=c.sign?`<h2>${esc(c.f)}</h2><p>${esc(c.b)}</p><p class="th-hint">${esc(c.m)}</p>`:`<h2>${esc(FC.rev?c.f:c.b)}</h2><p class="th-hint">${esc(FC.rev?c.b:c.f)}</p>`;
  return`<div class="th-prog"><b>Flashcards</b><div class="bar"><i style="width:${FC.i/FC.list.length*100}%"></i></div><span class="th-hint">${FC.i+1} / ${FC.list.length}</span></div>
  <div class="th-fc ${FC.flip?'flip':''}" id="fcc"><div class="in"><div class="fa" data-act="flip" role="button" tabindex="0" aria-label="Turn card">${front}<p class="th-hint">Tap or press Space to turn</p></div><div class="fa fb" data-act="flip">${back}</div></div></div>
  <div class="th-fcb" ${FC.flip?'':'style="visibility:hidden"'}><button class="a" data-rate="a">Again (1)</button><button class="h" data-rate="h">Hard (2)</button><button class="g" data-rate="g">Knew it (3)</button></div>`},
acts(){const b=S.best;return`<h2 class="th-h">Learning activities</h2><div class="th-grid">
  <div class="th-card"><h3>Who goes first?</h3><p>A new junction every round. Tap the vehicles in the order they may drive.</p><p class="th-hint">Best streak: ${b.wgo||0}</p><button class="go" data-go="wgo">Play</button></div>
  <div class="th-card"><h3>Stopping distance</h3><p>Work out reaction, braking and stopping distances with the Fahrschule formulas.</p><p class="th-hint">Best: ${b.sd||0}/8</p><button class="go" data-go="sd">Play</button></div>
  <div class="th-card"><h3>Sign sprint</h3><p>How many of ${ALLS.length} road signs can you name in 60 seconds?</p><p class="th-hint">Best: ${b.sprint||0}</p><button class="go" data-go="sprint">Play</button></div>
  <div class="th-card"><h3>True or false</h3><p>15 quick statements taken from the question bank. Decide fast.</p><p class="th-hint">Best: ${b.tf||0}/15</p><button class="go" data-go="tf">Play</button></div>
  <div class="th-card"><h3>Term match</h3><p>Match German traffic terms with their English meaning.</p><p class="th-hint">Best time: ${b.match?b.match+' s':'–'}</p><button class="go" data-go="match">Play</button></div>
  </div>`},
review(){const wr=wrongList(),bm=POOL.filter(q=>S.bm.includes(q.id));const li=q=>{const r=realize(q);return`<div class="th-li"><div>${esc(r.q)}<br><small>${esc(D.T[r.t][0])} · ${r.p} points${S.q[q.id]?` · wrong ${S.q[q.id].w}×`:''}</small></div><button data-one="${q.id}">Try</button></div>`};
  return`<h2 class="th-h">Mistakes and saved questions</h2><div class="th-row" style="margin-bottom:12px"><button class="go" data-act="mist" ${wr.length?'':'disabled'}>Practise ${wr.length} mistakes</button><button data-act="bms" ${bm.length?'':'disabled'}>Practise ${bm.length} saved</button></div>
  <h3>Last answered wrong</h3>${wr.length?`<div class="th-list">${wr.map(li).join('')}</div>`:'<p class="th-hint">Nothing here. Questions you get wrong will show up until you answer them right.</p>'}
  <h3 style="margin-top:18px">Saved (★)</h3>${bm.length?`<div class="th-list">${bm.map(li).join('')}</div>`:'<p class="th-hint">Tap ★ Save on any question to keep it here.</p>'}`},
wgo(){if(!WG)WG={J:genJunction(),tap:[],streak:0,msg:''};const J=WG.J;
  return`<h2 class="th-h">Who goes first?</h2><div class="th-wgo"><canvas id="wgc" width="400" height="400" aria-label="Junction with vehicles"></canvas><div class="th-card">
  <p style="margin:0">${J.mode==='rvl'?'No signs, lights or police.':`Signs: ${J.pSign==='306'?'priority road (306)':'priority at the next junction (301)'} for one road, ${J.ySign==='206'?'stop (206)':'give way (205)'} for the other.`}</p>
  <ul class="th-vlist">${J.vs.map(v=>`<li><span class="tag" style="background:${v.kind==='you'?'#ffcc00':'#fff'}">${v.lab}</span>${esc(KINDW[v.kind])} ${TURNW[v.turn]}</li>`).join('')}</ul>
  <p style="margin:0">Tap the vehicles in the order they may drive. Vehicles that can drive at the same time can be tapped in any order.</p>
  <div class="th-row">${J.vs.map(v=>`<button data-wv="${v.lab}" ${WG.tap.includes(v.lab)||WG.over?'disabled':''}>${v.lab}</button>`).join('')}</div>
  <p style="margin:0"><b>Your order:</b> ${WG.tap.join(' → ')||'–'}</p><div id="wgm">${WG.msg}</div>
  <p class="th-hint">Streak: ${WG.streak} · Best: ${S.best.wgo||0}</p>${WG.over?'<button class="go" data-act="wnext">Next junction (Enter)</button>':''}</div></div>`},
sd(){if(!SD)SD={i:0,ok:0,q:genSDQ(),done:false,val:''};if(SD.i>=8)return`<div class="th-big"><div class="th-res ${SD.ok>=6?'ok':'bad'}">${SD.ok} / 8</div><p style="margin:0">Reaction distance = (speed ÷ 10) × 3. Braking distance = (speed ÷ 10)². Emergency stop: half of that. Stopping distance = reaction + braking.</p><div class="th-row"><button class="go" data-act="sdagain">Play again</button><button data-go="acts">Back</button></div></div>`;
  const q=SD.q,v=parseInt(q.q.match(/\d+/)[0]),t=v/10,re=t*3,br=q.q.includes('emergency')?t*t/2:t*t,tot=re+br,sc=100/Math.max(1,(v>=100?t*3+t*t:150));
  return`<div class="th-prog"><b>Stopping distance</b><div class="bar"><i style="width:${SD.i/8*100}%"></i></div><span class="th-hint">${SD.i+1} / 8 · ${SD.ok} right</span></div><div class="th-q" id="thq"><h2>${esc(q.q)}</h2>
  <div class="th-num"><input id="thn" inputmode="decimal" autocomplete="off" aria-label="Your answer" value="${esc(SD.val)}" ${SD.done?'disabled':''}><span class="th-hint">metres</span></div>
  ${SD.done?`${explain(q,SD.last)}<div class="th-dist" aria-label="Distance bar"><i style="width:${re*sc}%;background:#e0a800">Reaction ${re} m</i><i style="width:${br*sc}%;background:var(--bad)">Braking ${br} m</i></div><p class="th-hint">Total: ${tot} m. That is about ${Math.round(tot/4.5)} car lengths.</p><div class="th-row"><button class="go" data-act="sdnext">Next (Enter)</button></div>`:`<div class="th-row"><button class="go" data-act="sdcheck">Check (Enter)</button></div>`}</div>`},
sprint(){if(!SP)SP={on:false,score:0,miss:0,end:0,q:null};
  if(!SP.on)return`<div class="th-big"><h2 style="margin:0">Sign sprint</h2>${SP.end?`<div class="th-res ok">${SP.score} signs</div><p style="margin:0">${SP.miss} wrong. Best: ${S.best.sprint||0}.</p>`:'<p style="margin:0">Name as many signs as you can in 60 seconds. Use the number keys 1-3 or tap.</p>'}<div class="th-row"><button class="go" data-act="spgo">${SP.end?'Play again':'Start'}</button><button data-go="acts">Back</button></div></div>`;
  const left=Math.max(0,Math.ceil((SP.end-Date.now())/1000));
  return`<div class="th-prog"><span class="th-timer" id="sptm">${left}s</span><div class="bar"><i id="spbar" style="width:${left/60*100}%"></i></div><b>${SP.score} right</b></div><div class="th-q" id="thq"><canvas class="pic sm" width="400" height="400"></canvas><div class="th-opts">${SP.q.a.map((a,i)=>`<button class="th-opt" data-sp="${i}"><span class="bx">${i+1}</span><span>${esc(a.t)}</span><span class="mk"></span></button>`).join('')}</div></div>`},
tf(){if(!TF){const qs=shuf(D.Q.filter(q=>q.a&&q.a.length>=2)).slice(0,15);TF={i:0,ok:0,items:qs.map(q=>{const a=pick(q.a);return{q,a}}),ans:null}}
  if(TF.i>=TF.items.length)return`<div class="th-big"><div class="th-res ${TF.ok>=12?'ok':'bad'}">${TF.ok} / 15</div><div class="th-row"><button class="go" data-act="tfagain">Play again</button><button data-go="acts">Back</button></div></div>`;
  const it=TF.items[TF.i];
  return`<div class="th-prog"><b>True or false</b><div class="bar"><i style="width:${TF.i/15*100}%"></i></div><span class="th-hint">${TF.i+1} / 15 · ${TF.ok} right</span></div><div class="th-q" id="thq"><p class="th-hint" style="margin:0">${esc(it.q.q)}</p><h2>${esc(it.a.t)}</h2>${it.q.img?'<canvas class="pic sm" width="400" height="400"></canvas>':''}
  <div class="th-tf"><button data-tf="1" ${TF.ans!=null?'disabled':''} class="${TF.ans!=null&&it.a.ok?'go':''}">True (T)</button><button data-tf="0" ${TF.ans!=null?'disabled':''} class="${TF.ans!=null&&!it.a.ok?'go':''}">False (F)</button></div>
  ${TF.ans!=null?`<div class="th-ex ${TF.ans===it.a.ok?'ok':'bad'}"><p style="margin:0 0 4px"><b class="${TF.ans===it.a.ok?'r':'w'}">${TF.ans===it.a.ok?'Correct':'Not quite'}</b> · This statement is <b>${it.a.ok?'true':'false'}</b>.</p><p style="margin:0 0 4px">Right answer${it.q.a.filter(a=>a.ok).length>1?'s':''}: <b>${esc(it.q.a.filter(a=>a.ok).map(a=>a.t).join(' · '))}</b></p><p style="margin:0">${esc(it.q.x)}</p></div><div class="th-row"><button class="go" data-act="tfnext">Next (Enter)</button></div>`:''}</div>`},
match(){if(!MT){const ts=shuf(D.F.filter(f=>f[1]==='term')).slice(0,6);MT={pairs:ts,L:shuf(ts.map(t=>t[0])),R:shuf(ts.map(t=>t[0])),sel:null,done:[],t0:Date.now(),bad:null,miss:0}}
  const by=id=>MT.pairs.find(p=>p[0]===id);
  if(MT.done.length===MT.pairs.length){const s=Math.round((Date.now()-MT.t0)/1000);return`<div class="th-big"><div class="th-res ok">All matched in ${s} s</div><p style="margin:0">${MT.miss} wrong tries. Best: ${S.best.match||s} s.</p><div class="th-row"><button class="go" data-act="mtagain">Play again</button><button data-go="acts">Back</button></div></div>`}
  return`<h2 class="th-h">Term match</h2><p class="th-hint">Tap a German term, then its English meaning.</p><div class="th-match">${MT.L.map((id,i)=>`<button data-ml="${id}" aria-pressed="${MT.sel===id}" class="${MT.done.includes(id)?'done':''}" lang="de"><b>${esc(by(id)[2])}</b></button><button data-mr="${MT.R[i]}" class="${MT.done.includes(MT.R[i])?'done':''} ${MT.bad===MT.R[i]?'bad':''}">${esc(by(MT.R[i])[3])}</button>`).join('')}</div>`},
};
function finishPractice(){const n=cur.list.length;const h=`<div class="th-big"><div class="th-res ${cur.ok/n>=.8?'ok':'bad'}">${cur.ok} / ${n} right</div><p style="margin:0">${cur.ok===n?'Perfect round.':'Wrong answers are saved in Mistakes and come back sooner.'}</p><div class="th-row"><button class="go" data-act="again">Another round</button><button data-go="topics">Topics</button><button data-go="home">Overview</button></div></div>`;return h}
AFTER.practice=()=>{const q=cur.list[cur.i];if(q)mountPics(root(),q);$('#thn')?.focus({preventScroll:true})};
AFTER.exam=()=>{mountPics(root(),EX.qs[EX.i]);$('#thn')?.addEventListener('input',e=>{EX.ans[EX.i]=e.target.value})};
AFTER.result=()=>mountPics(root(),EX.qs[EX.i]);
AFTER.fcard=()=>{root().querySelectorAll('canvas[data-sign]').forEach(c=>paint(c,'sign:'+c.dataset.sign))};
AFTER.wgo=()=>{const c=$('#wgc');if(c)paint(c,{sp:WG.J.sp,hl:WG.hl})};
AFTER.sd=()=>$('#thn')?.focus({preventScroll:true});
AFTER.sprint=()=>{if(!SP.on)return;mountPics(root(),SP.q);spT=setInterval(()=>{const left=Math.max(0,(SP.end-Date.now())/1000);const t=$('#sptm');if(t){t.textContent=Math.ceil(left)+'s';$('#spbar').style.width=left/60*100+'%'}if(left<=0){SP.on=false;S.best.sprint=Math.max(S.best.sprint||0,SP.score);save();render()}},250)};
AFTER.tf=()=>{const it=TF.items[TF.i];if(it&&it.q.img)mountPics(root(),it.q)};
AFTER.topics=()=>{};

/* ---------------- actions ---------------- */
function check(){const q=cur.list[cur.i];if(cur.checked)return;if(!q.a)cur.picked=$('#thn').value;if(!q.a&&String(cur.picked).trim()==='')return;const ok=isRight(q,cur.picked);cur.lastOk=ok;cur.checked=true;if(ok)cur.ok++;record(q,ok);render()}
function next(){cur.i++;cur.picked=[];cur.checked=false;render()}
function sheet(t){const qs=D.Q.filter(q=>q.t===t);const facts=qs.map(q=>`<div><b>${esc(q.q)}</b><br>${esc(q.a?q.a.filter(a=>a.ok).map(a=>a.t).join(' · '):String(q.n))}<br><span class="th-hint">${esc(q.x)}</span></div>`).join('');
  $('#sheet').innerHTML=`<h3 class="th-sec">Key facts: ${esc(D.T[t][0])}</h3><div class="th-sheet">${facts}</div>`;$('#sheet').scrollIntoView({behavior:'smooth',block:'start'})}
function wgTap(lab){if(WG.over||WG.tap.includes(lab))return;const J=WG.J,i=J.vs.findIndex(v=>v.lab===lab);const blockers=J.sol.W[i].filter(w=>!WG.tap.includes(w.b.lab));
  if(blockers.length){WG.over=true;WG.streak=0;WG.hl=lab;WG.msg=`<div class="th-ex bad"><b class="w">Not yet.</b> ${esc(blockers.map(b=>b.why).join('; '))}.<br>Correct order: ${J.sol.order.map(g=>g.map(v=>v.lab).join(' + ')).join(' → ')}</div>`;touchDay();save();render();return}
  WG.tap.push(lab);if(WG.tap.length===J.vs.length){WG.over=true;WG.streak++;S.best.wgo=Math.max(S.best.wgo||0,WG.streak);touchDay();save();
    const why=J.sol.W.map((w,k)=>w.length?w.map(z=>z.why).join('; '):'').filter(Boolean);WG.msg=`<div class="th-ex ok"><b class="r">Correct!</b> ${esc(why.join('. '))}.</div>`}
  render()}
function spNew(){SP.q=genSignQ()}
function spAns(i){if(!SP.on)return;const ok=SP.q.a[i].ok;if(ok)SP.score++;else SP.miss++;record(SP.q,ok);
  const bs=root().querySelectorAll('[data-sp]');bs.forEach((b,k)=>{if(SP.q.a[k].ok)b.classList.add('ok');else if(k===i)b.classList.add('bad')});
  setTimeout(()=>{if(!SP.on)return;spNew();clearInterval(spT);render()},ok?250:700)}
function sdCheck(){const v=$('#thn').value;if(!v.trim())return;SD.val=v;SD.last=isRight(SD.q,v);if(SD.last)SD.ok++;SD.done=true;render()}

document.addEventListener('click',e=>{if(!e.target.closest('#v-theory'))return;const t=e.target.closest('button,[data-act]');if(!t)return;const d=t.dataset;
  if(d.go){if(d.go==='wgo')WG=null;if(d.go==='sd')SD=null;if(d.go==='sprint')SP=null;if(d.go==='tf')TF=null;if(d.go==='match')MT=null;render(d.go);window.scrollTo(0,0);return}
  if(d.topic){startPractice(sessionFor(d.topic),D.T[d.topic][0]);return}
  if(d.sheet){sheet(d.sheet);return}
  if(d.star){const i=S.bm.indexOf(d.star);if(i<0)S.bm.push(d.star);else S.bm.splice(i,1);save();t.setAttribute('aria-pressed',i<0);t.textContent='★ '+(i<0?'Saved':'Save');return}
  if(d.o!=null){const i=+d.o;if(screen==='practice'&&!cur.checked){const p=cur.picked;const k=p.indexOf(i);k<0?p.push(i):p.splice(k,1);render()}else if(screen==='exam'){const p=EX.ans[EX.i]||(EX.ans[EX.i]=[]);const k=p.indexOf(i);k<0?p.push(i):p.splice(k,1);render()}return}
  if(d.qi!=null){EX.i=+d.qi;render();return}
  if(d.ri!=null){EX.i=+d.ri;render();return}
  if(d.deck){startFC(d.deck,d.rev);return}
  if(d.rate){fcRate(d.rate);return}
  if(d.wv){wgTap(d.wv);return}
  if(d.sp!=null){spAns(+d.sp);return}
  if(d.tf!=null){const it=TF.items[TF.i];TF.ans=d.tf==='1';if(TF.ans===it.a.ok)TF.ok++;render();return}
  if(d.ml){MT.sel=d.ml;MT.bad=null;render();return}
  if(d.mr){if(!MT.sel)return;if(d.mr===MT.sel){MT.done.push(d.mr);MT.sel=null;MT.bad=null;if(MT.done.length===MT.pairs.length){const s=Math.round((Date.now()-MT.t0)/1000);S.best.match=Math.min(S.best.match||1e9,s);touchDay();save()}}else{MT.bad=d.mr;MT.miss++}render();return}
  if(d.one){const q=POOL.find(x=>x.id===d.one);startPractice([q],'Single question');return}
  switch(d.act){
    case 'check':check();break;case 'next':next();break;case 'skip':next();break;
    case 'again':startPractice(cur.title==='Daily mix'?dailyMix():sessionFor(cur.list[0]?.t||'behave'),cur.title);break;
    case 'daily':startPractice(dailyMix(),'Daily mix');break;
    case 'mist':{const w=shuf(wrongList()).slice(0,20);if(w.length)startPractice(w,'Mistakes');break}
    case 'bms':startPractice(shuf(POOL.filter(q=>S.bm.includes(q.id))),'Saved questions');break;
    case 'newexam':startExam();break;case 'resume':render('exam');break;
    case 'eprev':EX.i--;render();break;
    case 'enext':if(EX.i+1<EX.qs.length){EX.i++;render()}else confirmSubmit();break;
    case 'eflag':EX.fl[EX.i]=!EX.fl[EX.i];render();break;
    case 'esubmit':confirmSubmit();break;
    case 'esure':gradeExam();render('result');window.scrollTo(0,0);break;
    case 'rprev':EX.i--;render();break;case 'rnext':EX.i++;render();break;
    case 'flip':FC.flip=!FC.flip;render();break;
    case 'wnext':WG={J:genJunction(),tap:[],streak:WG.streak,msg:''};render();break;
    case 'sdcheck':sdCheck();break;
    case 'sdnext':SD.i++;SD.q=genSDQ();SD.done=false;SD.val='';if(SD.i>=8){S.best.sd=Math.max(S.best.sd||0,SD.ok);touchDay();save()}render();break;
    case 'sdagain':SD=null;render();break;
    case 'spgo':SP={on:true,score:0,miss:0,end:Date.now()+60000};spNew();render();break;
    case 'tfnext':TF.i++;TF.ans=null;if(TF.i>=15){S.best.tf=Math.max(S.best.tf||0,TF.ok);touchDay();save()}render();break;
    case 'tfagain':TF=null;render();break;case 'mtagain':MT=null;render();break;
  }
});
function confirmSubmit(){const open=EX.qs.length-EX.ans.filter(answered).length;$('#econf').innerHTML=`<div class="th-ex" style="margin-top:8px"><p style="margin:0 0 6px">${open?`${open} questions are still unanswered. `:''}Hand in now?</p><div class="th-row"><button class="go" data-act="esure">Yes, hand in</button></div></div>`}
document.addEventListener('keydown',e=>{if(location.hash.slice(1)!=='theory'||e.ctrlKey||e.metaKey||e.altKey)return;const inInput=e.target.tagName==='INPUT';
  const dig=/^Digit[1-6]$/.test(e.code)?+e.code.slice(5)-1:-1;
  if(screen==='practice'){if(e.key==='Enter'){e.preventDefault();cur.checked?next():check()}else if(dig>=0&&!inInput){const b=root().querySelector(`[data-o="${dig}"]`);b&&b.click()}}
  else if(screen==='exam'){if(dig>=0&&!inInput){const b=root().querySelector(`[data-o="${dig}"]`);b&&b.click()}else if(e.key==='ArrowRight'&&!inInput&&EX.i+1<EX.qs.length){EX.i++;render()}else if(e.key==='ArrowLeft'&&!inInput&&EX.i>0){EX.i--;render()}}
  else if(screen==='fcard'&&FC.list[FC.i]){if(e.code==='Space'||e.key==='Enter'){if(e.target.tagName==='BUTTON'&&e.key==='Enter')return;e.preventDefault();FC.flip=!FC.flip;render()}else if(FC.flip&&dig>=0&&dig<3)fcRate('ahg'[dig])}
  else if(screen==='wgo'){if(e.key==='Enter'&&WG.over){e.preventDefault();WG={J:genJunction(),tap:[],streak:WG.streak,msg:''};render()}else if(/^Key[A-D]$/.test(e.code)&&!inInput)wgTap(e.code.slice(3))}
  else if(screen==='sd'){if(e.key==='Enter'){e.preventDefault();SD.done?root().querySelector('[data-act=sdnext]')?.click():sdCheck()}}
  else if(screen==='sprint'&&SP?.on&&dig>=0&&dig<3)spAns(dig);
  else if(screen==='tf'&&TF){if(TF.ans==null&&(e.key==='t'||e.key==='f')){root().querySelector(`[data-tf="${e.key==='t'?1:0}"]`)?.click()}else if(TF.ans!=null&&e.key==='Enter'){e.preventDefault();TF.i++;TF.ans=null;if(TF.i>=15){S.best.tf=Math.max(S.best.tf||0,TF.ok);save()}render()}}
});
$('#th')?.addEventListener('click',e=>{const c=e.target.closest('#wgc');if(!c||!WG||WG.over)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*400,y=(e.clientY-r.top)/r.height*400;
  let best=null,bd=60;for(const v of WG.J.vs){const k=v.arm,L=v.kind==='truck'?64:v.kind==='bike'?26:44;const[px,py]=rotP(C0+22,C0+H+14+L/2,k);const dd=Math.hypot(px-x,py-y);if(dd<bd){bd=dd;best=v}}if(best)wgTap(best.lab)});

window.VFTheory={show(){render()},open(k){if(k==='wgo')WG=null;render(k);window.scrollTo(0,0)},stats(){const a=topicStats();return{mockToday:S.mk.filter(m=>new Date(m.d).toISOString().slice(0,10)===today()).length,rd:readiness(),m:a.m,n:a.n,seen:a.seen,due:fcDue('all').length,mocks:S.mk.length,last3:S.mk.slice(-3).map(m=>!!m.pass),today:S.daily[today()]||0,daily:Object.assign({},S.daily),streak:S.day===today()?S.streak:0}},_:{genJunction,solve,genPrioQ,genSignQ,genSDQ,POOL,ALLS,isRight,S,buildExam,conflict,waitsFor,paint,xsign}};
if(location.hash.slice(1)==='theory')render();
if(['','home'].includes(location.hash.slice(1)))V.home&&V.home();
})();
