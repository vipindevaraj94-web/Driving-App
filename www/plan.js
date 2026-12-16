/* Vorfahrt: study plan. Exam countdown, daily goals and a readiness score. */
(()=>{'use strict';
const V=window.VFT;if(!V)return;
const esc=V.esc,ls=V.ls,$=s=>document.querySelector(s),DAY=864e5;
const today=()=>new Date().toISOString().slice(0,10);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const ST=Object.assign({theory:'',practical:'',tDone:false,pDone:false,mins:'auto',qs:'auto',drive:{},exams:[]},ls.get('plan',{}));
const save=()=>ls.set('plan',ST);
const VFE=window.VFE;
VFE?.on('drive',s=>{const d=today();ST.drive[d]=(ST.drive[d]||0)+s;const k=Object.keys(ST.drive).sort();while(k.length>90)delete ST.drive[k.shift()];save()});
VFE?.on('exam',e=>{ST.exams.push({d:Date.now(),pass:!!e.pass});if(ST.exams.length>20)ST.exams.shift();save()});

const daysTo=iso=>{if(!iso)return null;const t=new Date(iso+'T12:00:00'),n=new Date();n.setHours(12,0,0,0);return Math.round((t-n)/DAY)};
const fmtDate=iso=>new Date(iso+'T12:00:00').toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'long',year:'numeric'});
const TH=()=>window.VFTheory?.stats?.()||{rd:0,m:0,n:1,seen:0,due:0,mocks:0,last3:[],today:0,daily:{},mockToday:0};
const HZ=()=>window.VFHazard?.stats?.()||{n:1,seen:0,score:0,today:0,daily:{}};
function tasks(){const sc=window.__vf?.SC||[],pk=window.__pk?.PK||[];return[...sc.map(s=>s.id),...pk.map(s=>s.id),'long']}

/* ---------- readiness ---------- */
function readiness(){const t=TH(),h=HZ(),best=ls.get('best',{}),ids=tasks();
  const skills=ids.length?ids.reduce((a,id)=>a+(best[id]>0?best[id]/3:0),0)/ids.length:0;
  const passed=ids.filter(id=>best[id]>0).length;
  const sims=ST.exams.slice(-3),sim=sims.filter(e=>e.pass).length/3;
  const mins=Object.values(ST.drive).reduce((a,b)=>a+b,0)/60;
  const theory=Math.round(t.rd*.75+h.score*.25);
  const practical=Math.round((skills*.55+sim*.35+Math.min(1,mins/300)*.1)*100);
  const all=Math.round(ST.tDone?practical:ST.pDone?100:(theory+practical)/2);
  return{theory,practical,all,parts:{know:t.rd,hazard:h.score,skills:Math.round(skills*100),sim:Math.round(sim*100),mins:Math.round(mins)},passed,total:ids.length,sims}}
function verdict(kind,R){const t=TH();
  if(kind==='theory'){if(ST.tDone)return['ok','Passed. Well done!'];const l3=t.last3.length===3&&t.last3.every(Boolean);
    if(R.theory>=85&&l3)return['ok','Ready to book the theory test. You passed your last three mock exams.'];
    if(R.theory>=85)return['mid','Almost there: pass three mock exams in a row, then book.'];
    if(R.theory>=60)return['mid','Getting close. Keep up the daily questions and hazard clips.'];
    return['no','Not yet. Work through the topics first, then start mock exams.']}
  if(ST.pDone)return['ok','Passed. Enjoy your licence!'];
  const s=R.sims,l2=s.length>=2&&s.slice(-2).every(e=>e.pass);
  if(R.practical>=85&&l2)return['ok','Ready for the practical test, as far as this app can tell. Your driving instructor decides when you book it.'];
  if(R.practical>=60)return['mid','Getting close. Pass the driving test simulation twice in a row.'];
  return['no','Not yet. Pass each driving task, then try the full driving test simulation.']}

/* ---------- daily goals ---------- */
function goals(){const t=TH(),h=HZ(),dT=daysTo(ST.theory),dP=daysTo(ST.practical);const G=[];
  if(!ST.tDone){let q;if(ST.qs!=='auto')q=+ST.qs;else{const left=Math.max(0,t.n-t.m)*2.4;const days=dT!=null&&dT>0?Math.max(1,dT-3):null;q=days?clamp(Math.ceil(left/days/5)*5,30,120):40;if(t.m>=t.n*.95)q=20}
    G.push({k:'q',ico:'i-book',label:'Theory questions',have:t.today,need:q,go:'theory',btn:'Practise'});
    G.push({k:'hz',ico:'i-eye',label:'Hazard clips',have:h.today,need:h.score>=80?1:2,go:'hazard',btn:'Watch'});
    if((dT!=null&&dT<=21)||t.m>=t.n*.6)G.push({k:'mock',ico:'i-check',label:'Mock exam',have:t.mockToday,need:1,go:'mock',btn:'Start'});
    if(t.due>0)G.push({k:'fc',ico:'i-cards',label:'Flashcards due',have:0,need:t.due,go:'flash',btn:'Review',soft:1,txt:`${t.due} due`})}
  if(!ST.pDone){const m=ST.mins!=='auto'?+ST.mins:dP!=null&&dP<=30?20:dP!=null&&dP<=90?15:10;G.push({k:'drive',ico:'i-drive',label:'Driving practice',have:Math.floor((ST.drive[today()]||0)/60),need:m,unit:'min',go:'drive',btn:'Drive'})}
  return G}
const met=g=>g.soft||g.have>=g.need;
function dayLog(n=14){const t=TH(),h=HZ(),out=[];for(let i=n-1;i>=0;i--){const d=new Date(Date.now()-i*DAY).toISOString().slice(0,10);const q=t.daily[d]||0,hz=h.daily[d]||0,m=(ST.drive[d]||0)/60;out.push({d,q,hz,m,act:q+hz+m>0,good:q>=20&&(hz>0||m>=5)})}return out}
function streak(){const L=dayLog(60);let s=0;for(let i=L.length-1;i>=0;i--){if(L[i].act)s++;else if(i===L.length-1)continue;else break}return s}

/* ---------- UI ---------- */
const css=`
.pl-top{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:16px;align-items:start}
.pl-c{background:var(--card);border:1px solid var(--line);box-shadow:var(--sh);border-radius:var(--r);padding:20px;display:grid;gap:14px}
.pl-c h3{margin:0;font-size:17px}.pl-c .sub{color:var(--mut);font-size:13.5px;margin:-8px 0 0;font-weight:500}
.pl-dates{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.pl-date{border:1px solid var(--line);background:var(--card2);border-radius:var(--r);padding:14px;display:grid;gap:8px}
.pl-date label{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.pl-date .cd{font:700 34px/1 var(--font-d);font-variant-numeric:tabular-nums}.pl-date .cd small{font-size:15px;font-weight:600;color:var(--mut);letter-spacing:0;margin-left:4px}
.pl-date input[type=date]{font:inherit;font-size:15px;color:var(--ink);background:var(--card);border:1px solid var(--line2);border-radius:var(--r);min-height:42px;padding:6px 10px;width:100%;box-sizing:border-box}
.pl-date .ck{display:flex;gap:8px;align-items:center;font-size:13.5px;color:var(--mut);font-weight:500}
.pl-date .ck input{width:18px;height:18px;accent-color:var(--grn)}
.pl-g{display:grid;gap:10px}
.pl-gi{display:grid;grid-template-columns:24px minmax(0,1fr) auto;gap:14px;align-items:center;padding:12px 0;border:0;border-top:1px solid var(--line);border-radius:0;background:none}
.pl-gi .tile{display:grid;place-items:center;color:var(--mut)}.pl-gi .tile .ico{width:22px;height:22px;stroke-width:1.75}
.pl-gi.done .tile{color:var(--grn)}
.pl-gi b{display:flex;justify-content:space-between;gap:8px;font-size:14.5px}.pl-gi b span{color:var(--mut);font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.pl-gi .bar{height:3px;margin-top:8px}.pl-gi.done .bar i{background:var(--grn)}
.pl-gi button{min-height:40px;padding:6px 14px}
.pl-gi.done button{color:var(--grn)}
.pl-rd{display:grid;grid-template-columns:auto minmax(0,1fr);gap:18px;align-items:center}
.pl-ring{position:relative;width:110px;height:110px}.pl-ring svg{width:100%;height:100%;transform:rotate(-90deg)}.pl-ring circle{fill:none;stroke-width:5}.pl-ring .bg{stroke:var(--line)}.pl-ring .fg{stroke:var(--blue);stroke-linecap:butt;transition:stroke-dashoffset .6s}
.pl-ring div{position:absolute;inset:0;display:grid;place-content:center;text-align:center;font-size:11.5px;color:var(--mut);font-weight:600;line-height:1.2}.pl-ring b{font:600 30px/1 var(--font-d);color:var(--ink);display:block}
.pl-v{border-radius:var(--r);padding:10px 12px;font-size:14px;font-weight:600;line-height:1.4}.pl-v.ok{background:var(--grn-soft);color:var(--grn)}.pl-v.mid{background:var(--amb-soft);color:color-mix(in srgb,var(--amb) 70%,var(--ink))}.pl-v.no{background:var(--card2);color:var(--mut);border:1px solid var(--line)}
.pl-parts{display:grid;gap:8px}.pl-parts div{display:grid;grid-template-columns:minmax(0,1fr) 44px;gap:10px;align-items:center;font-size:13.5px;font-weight:500}.pl-parts .bar{grid-column:1/-1;height:6px;margin-top:-4px}.pl-parts span{text-align:right;font-weight:700;font-variant-numeric:tabular-nums}
.pl-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:16px}
.pl-days{display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:5px}
.pl-days div{aspect-ratio:1;border-radius:var(--r-sm);background:var(--card2);border:1px solid var(--line)}
.pl-days div.a{background:color-mix(in srgb,var(--grn) 35%,var(--card))}.pl-days div.g{background:var(--grn);border-color:var(--grn)}.pl-days div.t{outline:2px solid var(--blue);outline-offset:1px}
.pl-leg{display:flex;gap:14px;font-size:12.5px;color:var(--mut);flex-wrap:wrap}.pl-leg i{display:inline-block;width:11px;height:11px;border-radius:var(--r-sm);margin-right:5px;vertical-align:-1px;background:var(--card2);border:1px solid var(--line)}
.pl-set{display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:14px}.pl-set select{font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line2);border-radius:var(--r);min-height:40px;padding:4px 8px}
.pl-tips{margin:0;padding-left:18px;display:grid;gap:6px;font-size:14px;color:var(--mut)}
@media(max-width:900px){.pl-top,.pl-two{grid-template-columns:minmax(0,1fr)}}
@media(max-width:520px){.pl-dates{grid-template-columns:minmax(0,1fr)}.pl-rd{grid-template-columns:minmax(0,1fr);justify-items:center}}
/* home card */
.hm-plan{margin-top:20px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:16px;align-items:center;cursor:default}
.hm-plan .cdw{display:flex;gap:14px;align-items:center}
.hm-plan .cdw{align-items:flex-start}.hm-plan .cdw .tile{display:grid;place-items:center;color:var(--mut);flex:none;margin-top:2px}.hm-plan .cdw .tile .ico{width:22px;height:22px;stroke-width:1.75}
.hm-plan h3{margin:0;font-size:22px;line-height:1.1}.hm-plan .de{color:var(--mut);font-size:13.5px;font-weight:400;margin-top:2px}
.hm-plan .rows{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:0}
.hm-plan .rw{border:0;border-left:1px solid var(--line);background:none;border-radius:0;padding:4px 16px;font-size:12.5px;color:var(--mut);font-weight:400;text-align:left;min-height:0;display:block}
.hm-plan .rw b{display:block;color:var(--ink);font:600 22px/1.2 var(--font-d);font-variant-numeric:tabular-nums}.hm-plan .rw.done b{color:var(--grn)}
.hm-plan .rw:hover{background:var(--card2)}.hm-plan .rw .bar{height:3px;margin-top:6px}.hm-plan .rw.done .bar i{background:var(--grn)}
@media(max-width:760px){.hm-plan{grid-template-columns:minmax(0,1fr)}.hm-plan .rows{grid-template-columns:minmax(0,1fr)}.hm-plan .rw{border-left:0;border-top:1px solid var(--line);padding:10px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;column-gap:12px}.hm-plan .rw b{font-size:18px}.hm-plan .rw .bar{grid-column:1/-1}}
`;
const st0=document.createElement('style');st0.textContent=css;document.head.append(st0);

function cdText(iso,done){if(done)return'<span class="cd" style="color:var(--grn)">Passed</span>';const d=daysTo(iso);if(d==null)return'<span class="cd" style="color:var(--mut)">–</span>';if(d<0)return`<span class="cd" style="color:var(--mut)">${-d}<small>days ago</small></span>`;if(d===0)return'<span class="cd">Today</span>';return`<span class="cd">${d}<small>${d===1?'day':'days'} to go</small></span>`}
function ring(p,lab){const R=2*Math.PI*44;return`<div class="pl-ring" role="img" aria-label="${lab} ${p}%"><svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44" stroke-dasharray="${R}" stroke-dashoffset="${R*(1-p/100)}"/></svg><div><b>${p}%</b>${lab}</div></div>`}
function goalRow(g){const done=met(g),p=g.soft?100:clamp(g.have/g.need*100,0,100);return`<div class="pl-gi ${done&&!g.soft?'done':''}"><span class="tile"><svg class="ico" aria-hidden="true"><use href="#${g.ico}"/></svg></span><div><b>${esc(g.label)}<span>${g.txt||`${Math.min(g.have,g.need)} / ${g.need}${g.unit?' '+g.unit:''}`}</span></b>${g.soft?'':`<div class="bar"><i style="width:${p}%"></i></div>`}</div><button data-pl="${g.go}">${done&&!g.soft?'✓ Done':esc(g.btn)}</button></div>`}
function show(){const el=$('#pl');if(!el)return;const R=readiness(),G=goals(),[tv,tt]=verdict('theory',R),[pv,pt]=verdict('practical',R),L=dayLog(),sk=streak(),allMet=G.length&&G.every(met);
  el.innerHTML=`<div class="phd"><div class="eyebrow">Lernplan</div><h2>Your study plan</h2><p class="lead">Set your test dates and the app works out a daily goal. The readiness score tells you when you are ready to book.</p></div>
  <div class="pl-top">
   <div class="pl-c"><h3>Test dates</h3>
    <div class="pl-dates">
     <div class="pl-date"><label for="pl-t">Theory test</label>${cdText(ST.theory,ST.tDone)}<input type="date" id="pl-t" value="${esc(ST.theory)}" min="2026-01-01" max="2030-12-31"><span class="ck"><input type="checkbox" id="pl-td" ${ST.tDone?'checked':''}><label for="pl-td" style="all:unset;cursor:pointer">I passed the theory test</label></span></div>
     <div class="pl-date"><label for="pl-p">Practical test</label>${cdText(ST.practical,ST.pDone)}<input type="date" id="pl-p" value="${esc(ST.practical)}" min="2026-01-01" max="2030-12-31"><span class="ck"><input type="checkbox" id="pl-pd" ${ST.pDone?'checked':''}><label for="pl-pd" style="all:unset;cursor:pointer">I passed the practical test</label></span></div>
    </div>
    <p class="th-hint" style="margin:0;color:var(--mut);font-size:13px">${ST.theory?`Theory: ${esc(fmtDate(ST.theory))}. `:'No date yet? Pick a rough target, you can change it any time. '}${ST.practical?`Practical: ${esc(fmtDate(ST.practical))}.`:''}</p>
   </div>
   <div class="pl-c"><h3>Today${allMet?' · all done 🎉':''}</h3><p class="sub">${sk?`${sk} day${sk===1?'':'s'} in a row with practice.`:'Start a streak today.'}</p><div class="pl-g">${G.length?G.map(goalRow).join(''):'<p>Both tests passed. Nothing left to plan!</p>'}</div>
    <div class="pl-set"><label>Questions a day <select id="pl-qs">${['auto','20','40','60','80','100'].map(v=>`<option value="${v}" ${ST.qs===v?'selected':''}>${v==='auto'?'Auto':v}</option>`).join('')}</select></label><label>Driving minutes <select id="pl-mins">${['auto','5','10','15','20','30'].map(v=>`<option value="${v}" ${ST.mins===v?'selected':''}>${v==='auto'?'Auto':v}</option>`).join('')}</select></label></div></div>
  </div>
  <div class="pl-two">
   <div class="pl-c"><h3>Theory test readiness</h3><div class="pl-rd">${ring(R.theory,'ready')}<div class="pl-parts">
     <div>Questions mastered and mock exams<span>${R.parts.know}%</span><div class="bar ok"><i style="width:${R.parts.know}%"></i></div></div>
     <div>Hazard perception clips<span>${R.parts.hazard}%</span><div class="bar ok"><i style="width:${R.parts.hazard}%"></i></div></div></div></div>
     <div class="pl-v ${tv}">${esc(tt)}</div></div>
   <div class="pl-c"><h3>Practical test readiness</h3><div class="pl-rd">${ring(R.practical,'ready')}<div class="pl-parts">
     <div>Driving tasks passed (${R.passed}/${R.total}, stars count)<span>${R.parts.skills}%</span><div class="bar ok"><i style="width:${R.parts.skills}%"></i></div></div>
     <div>Driving test simulation (last 3)<span>${R.parts.sim}%</span><div class="bar ok"><i style="width:${R.parts.sim}%"></i></div></div>
     <div>Time behind the wheel here<span>${R.parts.mins} min</span><div class="bar ok"><i style="width:${Math.min(100,R.parts.mins/3)}%"></i></div></div></div></div>
     <div class="pl-v ${pv}">${esc(pt)}</div></div>
  </div>
  <div class="pl-two">
   <div class="pl-c"><h3>Last 14 days</h3><div class="pl-days">${L.map((d,i)=>`<div class="${d.good?'g':d.act?'a':''} ${i===L.length-1?'t':''}" title="${esc(d.d)}: ${d.q} questions, ${d.hz} clips, ${Math.round(d.m)} min driving"></div>`).join('')}</div>
    <div class="pl-leg"><span><i></i>no practice</span><span><i style="background:color-mix(in srgb,var(--grn) 35%,var(--card))"></i>some practice</span><span><i style="background:var(--grn);border-color:var(--grn)"></i>20+ questions and a clip or a drive</span></div></div>
   <div class="pl-c"><h3>How to use the plan</h3><ul class="pl-tips"><li>Little and often beats cramming: about 30 minutes a day works well.</li><li>Book the theory test when the theory score is at 85% or more and you passed three mock exams in a row.</li><li>The driving here trains rules and observation. It does not replace lessons and the mandatory special drives (Sonderfahrten) with your Fahrschule.</li><li>Your progress is saved on this device only.</li></ul></div>
  </div>`;
  const upd=()=>{save();show();window.VFT?.home?.()};
  $('#pl-t').onchange=e=>{ST.theory=e.target.value;upd()};$('#pl-p').onchange=e=>{ST.practical=e.target.value;upd()};
  $('#pl-td').onchange=e=>{ST.tDone=e.target.checked;upd()};$('#pl-pd').onchange=e=>{ST.pDone=e.target.checked;upd()};
  $('#pl-qs').onchange=e=>{ST.qs=e.target.value;upd()};$('#pl-mins').onchange=e=>{ST.mins=e.target.value;upd()}}
function go(k){if(k==='drive'||k==='theory'){location.hash=k;return}location.hash='theory';setTimeout(()=>window.VFTheory?.open(k))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pl]');if(!b||!b.closest('#pl,#hm'))return;go(b.dataset.pl)});
function homeCard(){const G=goals(),dT=ST.tDone?null:daysTo(ST.theory),dP=ST.pDone?null:daysTo(ST.practical);
  const next=dT!=null&&dT>=0?['Theory test',dT,ST.theory]:dP!=null&&dP>=0?['Practical test',dP,ST.practical]:null;
  const head=next?`<h3>${next[0]} in ${next[1]} day${next[1]===1?'':'s'}</h3><div class="de">${esc(fmtDate(next[2]))}</div>`:`<h3>Set your test date</h3><div class="de">Get a daily goal that gets you ready in time.</div>`;
  return`<div class="hm-c hm-plan"><div class="cdw"><span class="tile"><svg class="ico" aria-hidden="true"><use href="#i-cal"/></svg></span><div>${head}<div class="btns" style="margin-top:8px"><button data-h="plan">${next?'Open study plan':'Set up plan'}</button></div></div></div>
   <div class="rows">${G.filter(g=>!g.soft).map(g=>{const done=met(g),p=clamp(g.have/g.need*100,0,100);return`<button class="rw ${done?'done':''}" data-pl="${g.go}">${esc(g.label)}<b>${done?'✓ ':''}${Math.min(g.have,g.need)} / ${g.need}${g.unit?' '+g.unit:''}</b><div class="bar"><i style="width:${p}%"></i></div></button>`}).join('')}</div></div>`}
window.VFPlan={show,homeCard,readiness,goals,_:{ST,daysTo}};
if(location.hash.slice(1)==='plan')show();
if(['','home'].includes(location.hash.slice(1)))V.home&&V.home();
})();
