/* Vorfahrt: hazard perception clips (Gefahrenwahrnehmung).
   Original animated scenes, drawn on a 2D canvas with a simple 3D projection.
   No video files: every scene is a script of moving objects. */
(()=>{'use strict';
const V=window.VFT||{};
const esc=V.esc||(s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
const ls=V.ls||{get:(k,d)=>d,set(){}};
const today=()=>new Date().toISOString().slice(0,10);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;

/* ---------------- tiny 3D on a 2D canvas ---------------- */
const W=960,H=540,HZ=Math.round(H*.43),FOC=600,CH=1.25,NEAR=.4;
let g=null,cam={x:0,z:0,yaw:0},T=0,ENV=null,AMB=1;
function toCam(x,y,z){const dx=x-cam.x,dz=z-cam.z,c=Math.cos(cam.yaw),s=Math.sin(cam.yaw);return[dx*c-dz*s,y,dx*s+dz*c]}
const pr=p=>[W/2+FOC*p[0]/p[2],HZ+FOC*(CH-p[1])/p[2]];
function clipNear(P){const out=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],ia=a[2]>=NEAR,ib=b[2]>=NEAR;if(ia)out.push(a);if(ia!==ib){const t=(NEAR-a[2])/(b[2]-a[2]);out.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t),NEAR])}}return out}
const hexc={};function rgb(c){if(hexc[c])return hexc[c];let h=c.slice(1);if(h.length===3)h=h.replace(/./g,x=>x+x);return hexc[c]=[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function col(c,k=1,d=0){const a=rgb(c),f=ENV?rgb(ENV.haze):[200,210,220],m=clamp((d-25)/(ENV?.fog||260),0,.85),kk=k*AMB;return`rgb(${a.map((v,i)=>Math.round(lerp(v*kk,f[i]*(ENV?.dusk?.55:1),m))).join(',')})`}
function poly(pts,c,k=1,fog=true){let P=clipNear(pts.map(p=>toCam(p[0],p[1],p[2])));if(P.length<3)return null;let d=0;for(const p of P)d+=p[2];d/=P.length;g.beginPath();P.forEach((p,i)=>{const s=pr(p);i?g.lineTo(s[0],s[1]):g.moveTo(s[0],s[1])});g.closePath();g.fillStyle=col(c,k,fog?d:0);g.fill();return d}
function strip(x0,x1,z0,z1,c,y=0){z0=Math.max(z0,cam.z-30);z1=Math.min(z1,cam.z+520);if(z1<=z0)return;poly([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],c,1,false)}
function xstrip(z0,z1,x0,x1,c,y=0){poly([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],c,1,false)}
function dashes(x,w,on,off,z0,z1,c='#f4f4f0'){const a=Math.max(z0,Math.floor((cam.z-6)/(on+off))*(on+off)),b=Math.min(z1,cam.z+170);for(let z=a;z<b;z+=on+off)if(z+on>z0)poly([[x-w/2,.01,Math.max(z,z0)],[x+w/2,.01,Math.max(z,z0)],[x+w/2,.01,Math.min(z+on,z1)],[x-w/2,.01,Math.min(z+on,z1)]],c,1,false)}
function line(x,w,z0,z1,c='#f4f4f0'){strip(x-w/2,x+w/2,z0,z1,c,.01)}

/* a box: centre cx,cz, heading yaw (0 = +z), length l, width w, from y0 to y1 */
function box(cx,cz,yaw,l,w,y0,y1,c,deco,topc){const fx=Math.sin(yaw),fz=Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
  const P=(a,b)=>[cx+fx*a+rx*b,cz+fz*a+rz*b];const q=[P(l/2,-w/2),P(l/2,w/2),P(-l/2,w/2),P(-l/2,-w/2)];
  const F=[['front',q[0],q[1],[fx,fz]],['right',q[1],q[2],[rx,rz]],['back',q[2],q[3],[-fx,-fz]],['left',q[3],q[0],[-rx,-rz]]];
  const vis=F.filter(f=>{const mx=(f[1][0]+f[2][0])/2,mz=(f[1][1]+f[2][1])/2;return f[3][0]*(cam.x-mx)+f[3][1]*(cam.z-mz)>0});
  vis.sort((a,b)=>Math.hypot((b[1][0]+b[2][0])/2-cam.x,(b[1][1]+b[2][1])/2-cam.z)-Math.hypot((a[1][0]+a[2][0])/2-cam.x,(a[1][1]+a[2][1])/2-cam.z));
  for(const [n,A,B,nv] of vis){const lit=.72+.28*Math.max(0,nv[0]*-.5+nv[1]*-.6);const d=poly([[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]],c,lit);if(d!=null&&deco)deco(n,A,B,y0,y1,d)}
  if(CH>y1||ENV?.camY)poly(q.map(p=>[p[0],y1,p[1]]),topc||c,1.12)}
/* a rectangle on a vertical face A→B: u along, v height (0..1) */
function facet(A,B,y0,y1,u0,u1,v0,v1,c,k=1){const a=[lerp(A[0],B[0],u0),lerp(A[1],B[1],u0)],b=[lerp(A[0],B[0],u1),lerp(A[1],B[1],u1)],ya=lerp(y0,y1,v0),yb=lerp(y0,y1,v1);return poly([[a[0],ya,a[1]],[b[0],ya,b[1]],[b[0],yb,b[1]],[a[0],yb,a[1]]],c,k)}
function glow(A,B,y0,y1,u,v,r,c){if(!(ENV?.dusk))return;const p=toCam(lerp(A[0],B[0],u),lerp(y0,y1,v),lerp(A[1],B[1],u));if(p[2]<NEAR)return;const s=pr(p),R=Math.max(3,r*FOC/p[2]);const gr=g.createRadialGradient(s[0],s[1],0,s[0],s[1],R);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=gr;g.fillRect(s[0]-R,s[1]-R,2*R,2*R);g.restore()}
const blinkOn=()=>Math.floor(T*2.6)%2===0;

/* ---------------- models ---------------- */
function vehicle(o){const k=o.kind||'car',x=o.x,z=o.z,yaw=o.yaw;
  const lights=(n,A,B,y0,y1)=>{const iL=(o.ind<0||o.haz)&&blinkOn(),iR=(o.ind>0||o.haz)&&blinkOn();
    if(n==='back'){const br=o.brake;facet(A,B,y0,y1,.05,.2,.55,.82,br?'#ff2a22':'#8c1a16',br?1/AMB:1);facet(A,B,y0,y1,.8,.95,.55,.82,br?'#ff2a22':'#8c1a16',br?1/AMB:1);
      if(iR)facet(A,B,y0,y1,.02,.08,.55,.82,'#ffae1a',1/AMB);if(iL)facet(A,B,y0,y1,.92,.98,.55,.82,'#ffae1a',1/AMB);
      if(k==='car')facet(A,B,y0,y1,.38,.62,.25,.45,'#e8e8e0');
      if(br||ENV?.dusk){glow(A,B,y0,y1,.12,.7,br?.9:.5,br?'rgba(255,40,30,.75)':'rgba(255,40,30,.4)');glow(A,B,y0,y1,.88,.7,br?.9:.5,br?'rgba(255,40,30,.75)':'rgba(255,40,30,.4)')}
      if(iR)glow(A,B,y0,y1,.05,.7,.8,'rgba(255,170,30,.8)');if(iL)glow(A,B,y0,y1,.95,.7,.8,'rgba(255,170,30,.8)')}
    if(n==='front'){facet(A,B,y0,y1,.05,.24,.55,.8,ENV?.dusk?'#fffbe6':'#e6e9ee',ENV?.dusk?1/AMB:1);facet(A,B,y0,y1,.76,.95,.55,.8,ENV?.dusk?'#fffbe6':'#e6e9ee',ENV?.dusk?1/AMB:1);
      if(iL)facet(A,B,y0,y1,.0,.05,.55,.8,'#ffae1a',1/AMB);if(iR)facet(A,B,y0,y1,.95,1,.55,.8,'#ffae1a',1/AMB);
      if(ENV?.dusk){glow(A,B,y0,y1,.15,.68,1.4,'rgba(255,250,220,.85)');glow(A,B,y0,y1,.85,.68,1.4,'rgba(255,250,220,.85)')}}
    if((n==='left'||n==='right')&&k==='car'){const fw=n==='right'?.2:.8,bw=n==='right'?.8:.2;facet(A,B,y0-.12,y0+.26,fw-.08,fw+.08,0,1,'#16181b');facet(A,B,y0-.12,y0+.26,bw-.08,bw+.08,0,1,'#16181b')}};
  if(k==='car'){const L=o.l||4.35,Wd=1.8;box(x,z,yaw,L-.3,Wd-.1,.1,.34,'#1a1c20');box(x,z,yaw,L,Wd,.3,.95,o.col,lights);
    const fx=Math.sin(yaw),fz=Math.cos(yaw);box(x-fx*.3,z-fz*.3,yaw,L*.5,Wd-.3,.95,1.4,mix(o.col,'#2b3846',.8),(n,A,B,y0,y1)=>{if(n==='left'||n==='right'){facet(A,B,y0,y1,.48,.52,0,1,o.col)}},o.col);
    if(o.door){/* driver door on the left side, hinged at the front, opening towards the road (parked cars face +z) */const a=o.door,hx=x-.9,hz=z+.95,dx=-Math.sin(a),dz=-Math.cos(a);box(hx+dx*.55,hz+dz*.55,Math.atan2(dx,dz),1.1,.07,.35,1.2,o.col)}}
  else if(k==='bus'){const L=12,Wd=2.5;box(x,z,yaw,L-.6,Wd-.1,.1,.4,'#1a1c20');box(x,z,yaw,L,Wd,.35,3.05,o.col||'#eef1f3',(n,A,B,y0,y1,d)=>{lights(n,A,B,y0,y1,d);
      if(n==='left'||n==='right'){facet(A,B,y0,y1,.04,.96,.45,.86,'#26313b');facet(A,B,y0,y1,.04,.96,.2,.3,'#1f6feb')}if(n==='back')facet(A,B,y0,y1,.1,.9,.5,.9,'#26313b');if(n==='front')facet(A,B,y0,y1,.06,.94,.42,.92,'#26313b')},'#dfe3e6')}
  else if(k==='truck'){const fx=Math.sin(yaw),fz=Math.cos(yaw);box(x-fx*1.2,z-fz*1.2,yaw,10.5,2.5,.4,3.7,o.col||'#d9dde0',(n,A,B,y0,y1,d)=>{if(n==='back')lights(n,A,B,y0-.2,y0+.5,d)});box(x+fx*5.2,z+fz*5.2,yaw,2.3,2.45,.4,3.1,o.cab||'#c0392b',(n,A,B,y0,y1,d)=>{if(n==='front'){facet(A,B,y0,y1,.08,.92,.55,.92,'#26313b');lights('front',A,B,y0,y0+.6,d)}if(n==='left'||n==='right')facet(A,B,y0,y1,n==='right'?.55:.05,n==='right'?.95:.45,.55,.9,'#26313b')});box(x,z,yaw,11.6,2.3,.05,.5,'#1a1c20')}
  else if(k==='tractor'){const fx=Math.sin(yaw),fz=Math.cos(yaw);box(x+fx*.6,z+fz*.6,yaw,1.8,1.1,.5,1.5,o.col||'#2e7d32');box(x-fx*.6,z-fz*.6,yaw,1.3,1.4,1.4,2.7,'#2a3a44',null,o.col||'#2e7d32');box(x-fx*.7,z-fz*.7,yaw,1.5,2.1,0,1.5,'#18191b');box(x+fx*1.1,z+fz*1.1,yaw,.9,1.7,0,.9,'#18191b');
    if(blinkOn()){const p=toCam(x-fx*.6,2.85,z-fz*.6);if(p[2]>NEAR){const s=pr(p);g.fillStyle='#ff9d00';g.beginPath();g.arc(s[0],s[1],Math.max(2,.18*FOC/p[2]),0,7);g.fill()}}}}
function mix(a,b,t){const A=rgb(a),B=rgb(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')}
function billboard(x,z,fn){const p=toCam(x,0,z);if(p[2]<NEAR)return;const s=pr(p),k=FOC/p[2];g.save();g.translate(s[0],s[1]);fn(k,p[2]);g.restore()}
function person(o){billboard(o.x,o.z,(k,d)=>{const h=(o.h||1.75)*k,ph=Math.sin((o.walk??T*9)),side=o.side,cl=(c,m=1)=>col(c,m,d);
  const lw=Math.max(1,h*.09);g.lineCap='round';g.strokeStyle=cl(o.legs||'#2d3640');g.lineWidth=lw;
  g.beginPath();g.moveTo(0,-h*.48);g.lineTo(side?ph*h*.13:-h*.04,0);g.moveTo(0,-h*.48);g.lineTo(side?-ph*h*.13:h*.04,0);g.stroke();
  g.fillStyle=cl(o.col||'#c0392b');g.beginPath();g.roundRect(-h*.1,-h*.82,h*.2,h*.38,h*.06);g.fill();
  g.strokeStyle=cl(o.col||'#c0392b',.85);g.lineWidth=lw*.8;g.beginPath();g.moveTo(-h*.07,-h*.78);g.lineTo(side?-ph*h*.1-h*.02:-h*.13,-h*.5);g.moveTo(h*.07,-h*.78);g.lineTo(side?ph*h*.1+h*.02:h*.13,-h*.5);g.stroke();
  g.fillStyle=cl('#e0b48c');g.beginPath();g.arc(0,-h*.9,h*.075,0,7);g.fill();g.fillStyle=cl(o.hair||'#3b2a1e');g.beginPath();g.arc(0,-h*.92,h*.075,Math.PI,0);g.fill()})}
function cyclist(o){billboard(o.x,o.z,(k,d)=>{const r=.34*k,cl=(c,m=1)=>col(c,m,d);g.lineWidth=Math.max(1,.05*k);g.strokeStyle=cl('#222');
  if(o.side){g.beginPath();g.arc(-.55*k,-r,r,0,7);g.arc(.55*k,-r,r,0,7);g.stroke();g.beginPath();g.moveTo(-.55*k,-r);g.lineTo(0,-r*1.1);g.lineTo(.4*k,-r*2.6);g.stroke()}
  else{g.fillStyle=cl('#1b1b1b');g.beginPath();g.ellipse(0,-r,.035*k,r,0,0,7);g.fill();g.lineWidth=Math.max(1,.04*k);g.beginPath();g.moveTo(-.28*k,-1.02*k);g.lineTo(.28*k,-1.02*k);g.stroke();if(o.brake||ENV?.dusk){g.fillStyle='#ff3020';g.fillRect(-.05*k,-r*2.2,.1*k,.07*k)}}
  const ph=Math.sin(T*7);g.strokeStyle=cl('#1d2b3a');g.lineWidth=Math.max(1,.12*k);g.beginPath();g.moveTo(0,-1.05*k);g.lineTo(o.side?ph*.15*k:-.1*k,-.45*k);g.moveTo(0,-1.05*k);g.lineTo(o.side?-ph*.15*k:.1*k,-.45*k);g.stroke();
  g.fillStyle=cl(o.col||'#f39c12');g.beginPath();g.roundRect(-.16*k,-1.58*k,.32*k,.58*k,.08*k);g.fill();g.fillStyle=cl('#e0b48c');g.beginPath();g.arc(0,-1.7*k,.11*k,0,7);g.fill();g.fillStyle=cl('#2e86de');g.beginPath();g.arc(0,-1.74*k,.12*k,Math.PI,0);g.fill()})}
function ball(o){billboard(o.x,o.z,(k,d)=>{const r=.12*k,y=Math.abs(Math.sin(T*6))*.25*k;g.fillStyle=col('#e74c3c',1,d);g.beginPath();g.arc(0,-r-y,r,0,7);g.fill();g.fillStyle=col('#ffffff',1,d);g.beginPath();g.arc(-r*.3,-r*1.3-y,r*.35,0,7);g.fill()})}
function deer(o){billboard(o.x,o.z,(k,d)=>{const cl=c=>col(c,1,d),dir=o.dir||-1,ph=Math.sin(T*10);g.save();g.scale(dir,1);g.strokeStyle=cl('#6b4423');g.lineWidth=Math.max(1,.07*k);g.lineCap='round';
  g.beginPath();for(const [lx,s] of [[-.45,1],[-.3,-1],[.35,1],[.5,-1]]){g.moveTo(lx*k,-.8*k);g.lineTo((lx+s*ph*.12)*k,0)}g.stroke();
  g.fillStyle=cl('#8b5a2b');g.beginPath();g.ellipse(0,-.95*k,.62*k,.24*k,0,0,7);g.fill();g.beginPath();g.moveTo(.45*k,-1.05*k);g.lineTo(.75*k,-1.55*k);g.lineTo(.9*k,-1.5*k);g.lineTo(.62*k,-.9*k);g.fill();
  g.beginPath();g.ellipse(.88*k,-1.58*k,.17*k,.09*k,-.3,0,7);g.fill();g.fillStyle=cl('#efe3d0');g.beginPath();g.ellipse(-.6*k,-1.0*k,.08*k,.1*k,0,0,7);g.fill();
  if(ENV?.dusk){g.fillStyle='#fff7c0';g.beginPath();g.arc(.95*k,-1.62*k,Math.max(1.2,.035*k),0,7);g.fill()}g.restore()})}
function tree(o){billboard(o.x,o.z,(k,d)=>{const h=(o.h||8)*k,cl=(c,m=1)=>col(c,m,d);g.fillStyle=cl('#5b4330');g.fillRect(-.14*k,-h*.45,.28*k,h*.45);
  g.fillStyle=cl(o.c||'#3f6b34');g.beginPath();g.ellipse(0,-h*.66,h*(o.w||.28),h*.36,0,0,7);g.fill();g.fillStyle=cl(o.c||'#3f6b34',1.18);g.beginPath();g.ellipse(-h*.06,-h*.74,h*(o.w||.28)*.6,h*.22,0,0,7);g.fill()})}
function fir(o){billboard(o.x,o.z,(k,d)=>{const h=(o.h||14)*k,cl=(c,m=1)=>col(c,m,d);g.fillStyle=cl('#4a3626');g.fillRect(-.12*k,-h*.2,.24*k,h*.2);g.fillStyle=cl(o.c||'#2f4f36');g.beginPath();g.moveTo(0,-h);g.lineTo(h*.2,-h*.15);g.lineTo(-h*.2,-h*.15);g.closePath();g.fill()})}
function post(o){billboard(o.x,o.z,(k,d)=>{g.fillStyle=col('#f4f4f0',1,d);g.fillRect(-.06*k,-1*k,.12*k,1*k);g.fillStyle=col('#111',1,d);g.fillRect(-.06*k,-.85*k,.12*k,.22*k);if(ENV?.dusk){g.fillStyle=o.x>0?'#ff8a30':'#ffffff';g.fillRect(-.04*k,-.8*k,.08*k,.1*k)}})}
function lamp(o){billboard(o.x,o.z,(k,d)=>{g.strokeStyle=col('#5d6670',1,d);g.lineWidth=Math.max(1,.12*k);g.beginPath();g.moveTo(0,0);g.lineTo(0,-6*k);g.lineTo(o.x>0?-1.2*k:1.2*k,-6.2*k);g.stroke();if(ENV?.dusk){g.fillStyle='#ffe6a0';g.beginPath();g.arc(o.x>0?-1.2*k:1.2*k,-6.1*k,Math.max(1.5,.2*k),0,7);g.fill()}})}
function signPost(o){billboard(o.x,o.z,(k,d)=>{const s=.7*k,top=-(o.y||2.2)*k;g.fillStyle=col('#9aa3ab',1,d);g.fillRect(-.04*k,top,.08*k,-top);if(s<3)return;const f=window.VFTheory?._?.xsign||V.sign;if(!f)return;g.save();g.globalAlpha=clamp(1-(d-40)/200,.35,1);if(ENV?.dusk)g.filter='brightness(.75)';f(g,o.id,0,top-s*.45,s);g.restore()})}
function building(o){box(o.x,o.z,0,o.l,o.w,0,o.h,o.c,(n,A,B,y0,y1,d)=>{if(d>140)return;const face=(o.x>0&&n==='left')||(o.x<0&&n==='right');if(!face)return;const fl=Math.floor(o.h/3),cols=Math.max(1,Math.floor(o.l/2.8));
  for(let r=0;r<fl;r++)for(let c=0;c<cols;c++){const u=(c+.3)/cols,v=(r*3+1)/o.h;const lit=ENV?.dusk&&((r*7+c*3+Math.round(o.z))%5===0);facet(A,B,y0,y1,u,u+.45/cols,v,v+1.4/o.h,lit?'#ffd98a':'#56687a',lit?1/AMB:1)}
  if(o.door)facet(A,B,y0,y1,.45,.55,0,2.2/o.h,'#5a4636')},o.roof||'#7b4a3a')}
function hedge(o){box(o.x,o.z,0,o.l,o.w||.8,0,o.h||1.1,'#4f7a3a')}

/* ---------------- environments ---------------- */
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const FAC=['#e9dcc4','#d7c3a3','#c9d3d8','#e4cfc8','#d6d9c4','#f0e6d2','#cfd8e3','#e6d3b3'],ROOF=['#7b4a3a','#5d5f63','#8a3b2b','#4b5560'];
function townStatics(sp,R){const out=[],gaps=sp.junctions||[],free=(z,l)=>!gaps.some(j=>z+l/2>j.z-j.w/2-2&&z-l/2<j.z+j.w/2+2);
  for(const side of[1,-1]){let z=-10;while(z<420){const l=9+R()*7,h=7+R()*8;if(free(z+l/2,l)&&!(sp.noBuild||[]).some(([s,a,b])=>s===side&&z+l>a&&z<b))out.push({t:'bld',x:side>0?sp.bR+5:sp.bL-5,z:z+l/2,l,w:10,h,c:FAC[Math.floor(R()*FAC.length)],roof:ROOF[Math.floor(R()*4)],door:R()<.5});z+=l+.4+(R()<.25?3:0)}
    for(let tz=6;tz<420;tz+=16+R()*6)if(free(tz,3))out.push({t:R()<.25&&side>0?'lamp':'tree',x:side>0?sp.swR-.8:sp.swL+.8,z:tz,h:7+R()*3})}
  return out}
const ENVS={
  town:{sky:['#7fb6e6','#dceaf3'],haze:'#d4e1ea',fog:280,base:'#a9a49a'},
  land:{sky:['#78aee0','#e2eef5'],haze:'#cfdde6',fog:380,base:'#7f9a57'},
  forest:{sky:['#2c3058','#e0906a'],haze:'#6f5f78',fog:160,base:'#3f5034',dusk:1,amb:.52},
  ab:{sky:['#86b9e4','#e4eef4'],haze:'#d3dfe8',fog:420,base:'#7d9658'}};

function drawGround(C){const sp=C.sp,E=ENV;
  const sky=g.createLinearGradient(0,0,0,HZ);sky.addColorStop(0,E.sky[0]);sky.addColorStop(1,E.sky[1]);g.fillStyle=sky;g.fillRect(0,0,W,HZ+2);
  if(C.env!=='town'){g.fillStyle=col(C.env==='forest'?'#24301f':'#6d8a5e',1,400);g.beginPath();g.moveTo(0,HZ);for(let x=0;x<=W;x+=40)g.lineTo(x,HZ-10-8*Math.sin(x*.013+cam.x*.01)-6*Math.sin(x*.031));g.lineTo(W,HZ+2);g.lineTo(0,HZ+2);g.fill()}
  g.fillStyle=col(E.base,1,0);g.fillRect(0,HZ,W,H-HZ);
  const Z0=cam.z-30,Z1=cam.z+520;
  if(C.env==='town'){const J=sp.junctions||[];
    for(const j of J){xstrip(j.z-j.w/2-2.6,j.z-j.w/2,-200,200,'#bdb8ad');xstrip(j.z+j.w/2,j.z+j.w/2+2.6,-200,200,'#bdb8ad')}
    const segs=[];let a=Z0;for(const j of [...J].sort((p,q)=>p.z-q.z)){segs.push([a,j.z-j.w/2]);a=j.z+j.w/2}segs.push([a,Z1]);
    for(const [z0,z1] of segs){strip(sp.R,sp.swR,z0,z1,'#bdb8ad',.12);strip(sp.swL,sp.L,z0,z1,'#bdb8ad',.12);strip(sp.swR,sp.bR,z0,z1,'#93a36a');strip(sp.bL,sp.swL,z0,z1,'#93a36a');strip(sp.R-.15,sp.R+.05,z0,z1,'#d8d4cc',.13);strip(sp.L-.05,sp.L+.15,z0,z1,'#d8d4cc',.13)}
    for(const j of J)xstrip(j.z-j.w/2,j.z+j.w/2,-200,200,'#55595e');
    strip(sp.L,sp.R,Z0,Z1,'#55595e');if(sp.park)strip(sp.park[0],sp.park[1],Z0,Z1,'#5e6268');if(sp.bay)strip(sp.R-.05,sp.bay[2],sp.bay[0],sp.bay[1],'#5e6268');
    if(sp.center)dashes(sp.center,.12,3,6,Z0,Z1);
    for(const j of J){if(j.stop)xstrip(j.z-j.w/2-.5,j.z-j.w/2-.2,0-1.6,sp.R,'#f4f4f0',.01)}
    if(sp.zebra)for(let x=sp.L+.3;x<sp.R-.2;x+=1)poly([[x,.01,sp.zebra],[x+.5,.01,sp.zebra],[x+.5,.01,sp.zebra+4],[x,.01,sp.zebra+4]],'#f4f4f0',1,false);
    if(sp.bay)for(const z of[sp.bay[0],sp.bay[1]-6])poly([[sp.R,.01,z],[sp.bay[2],.01,z+3],[sp.bay[2],.01,z+3.25],[sp.R,.01,z+.25]],'#f4f4f0',1,false)}
  else if(C.env==='ab'){strip(-7.6,sp.L,Z0,Z1,'#6f8752');strip(-16.4,-7.6,Z0,Z1,'#55595e');strip(sp.L,sp.R,Z0,Z1,'#55595e');strip(sp.R,sp.R+2.6,Z0,Z1,'#5f6368');
    if(sp.ramp)strip(sp.R,sp.R+3.9,sp.ramp[0],sp.ramp[1],'#55595e');
    line(sp.L+.25,.3,Z0,Z1);dashes(-1.875,.15,6,12,Z0,Z1);if(sp.ramp){line(sp.R,.3,Z0,sp.ramp[0]);dashes(sp.R,.3,6,6,sp.ramp[0],sp.ramp[1]);line(sp.R,.3,sp.ramp[1],Z1)}else line(sp.R,.3,Z0,Z1);
    dashes(-11.9,.15,6,12,Z0,Z1);line(-15.9,.3,Z0,Z1);line(-8,.3,Z0,Z1);
    const rail=x=>{const z0=Math.max(Z0,cam.z-5),z1=Z1;poly([[x,.5,z0],[x,.5,z1],[x,.85,z1],[x,.85,z0]],'#b8c0c6',1,false)};rail(-6.6);rail(sp.R+(sp.ramp&&cam.z<sp.ramp[1]?4.3:2.9))}
  else{strip(sp.L-1.2,sp.R+1.2,Z0,Z1,C.env==='forest'?'#4f5a43':'#8a9a6c');strip(sp.L,sp.R,Z0,Z1,'#55595e');line(sp.L+.2,.15,Z0,Z1);line(sp.R-.2,.15,Z0,Z1);dashes(sp.center,.12,6,12,Z0,Z1)}
  if(E.dusk){const cx=W/2+40,cy=H*.74;g.save();g.globalCompositeOperation='lighter';g.translate(cx,cy);g.scale(1,.34);const gr=g.createRadialGradient(0,0,0,0,0,W*.42);gr.addColorStop(0,'rgba(255,240,200,.30)');gr.addColorStop(.55,'rgba(255,240,200,.12)');gr.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gr;g.fillRect(-W,-W,2*W,2*W);g.restore()}
  const hz=g.createLinearGradient(0,HZ-6,0,HZ+70);const hc=rgb(E.haze);hz.addColorStop(0,`rgba(${hc},.85)`);hz.addColorStop(1,`rgba(${hc},0)`);g.fillStyle=hz;g.fillRect(0,HZ-6,W,76)}

/* ---------------- motion helpers ---------------- */
function prof(keys){/* speed profile [[t,kmh]] -> z(t) */const dt=1/60,zs=[0];let z=0;const v=t=>{if(t<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(t<=keys[i][0]){const a=keys[i-1],b=keys[i];return lerp(a[1],b[1],(t-a[0])/(b[0]-a[0]))}return keys[keys.length-1][1]};for(let i=1;i<=60*40;i++){z+=v(i*dt-dt/2)/3.6*dt;zs.push(z)}const f=t=>{const i=clamp(t*60,0,zs.length-1),a=Math.floor(i);return lerp(zs[a],zs[Math.min(a+1,zs.length-1)],i-a)};f.v=v;return f}
function keyf(keys,t){if(t<=keys[0][0])return keys[0].slice(1);for(let i=1;i<keys.length;i++)if(t<=keys[i][0]){const a=keys[i-1],b=keys[i],u=(t-a[0])/(b[0]-a[0]);return a.slice(1).map((v,j)=>lerp(v,b[j+1],u))}return keys[keys.length-1].slice(1)}
const on=(rs,t)=>(rs||[]).some(([a,b])=>t>=a&&t<b);
/* object state at time t */
function objAt(o,t){let x,z,yaw=o.yaw??0;
  if(o.path){[x,z]=keyf(o.path,t);const[x2,z2]=keyf(o.path,t+.15);if(o.yaw==null&&Math.hypot(x2-x,z2-z)>.01)yaw=Math.atan2(x2-x,z2-z);else if(o.yaw==null){const[x0,z0]=keyf(o.path,t-.15);yaw=Math.hypot(x-x0,z-z0)>.01?Math.atan2(x-x0,z-z0):(o.dir<0?Math.PI:0)}}
  else{const d=o.dir||1;z=o.z0+d*o._p(t);x=o.xs?keyf(o.xs,t)[0]:o.x;if(o.xs){const xa=keyf(o.xs,t+.2)[0];yaw=(d<0?Math.PI:0)+Math.atan2((xa-x)*d,Math.max(.5,o._p.v(t)/3.6*.2))*d}else yaw=d<0?Math.PI:0}
  const moving=o.path?Math.hypot(...keyf(o.path,t+.1).map((v,i)=>v-[x,z][i]))>.02:(o._p?o._p.v(t)>.5:false);
  return{...o,x,z,yaw,brake:on(o.brk,t)||(o._p&&o._p.v(t+.1)<o._p.v(t)-.05),ind:o.indR&&on(o.indR,t)?o.indDir:0,haz:o.haz,door:o.doorAt!=null?clamp((t-o.doorAt)/.45,0,1)*1.05:null,walk:moving?t*9:0,side:o.side??(o.path?Math.abs(Math.sin(yaw))>.5:false)}}

/* ---------------- the clips ---------------- */
const TOWN30={L:-3.2,R:3.2,swR:5.6,swL:-5.6,bR:6.6,bL:-6.6,park:[1.2,3.2]};
const CLIPS=[
 {id:'ball',title:'Ball between parked cars',de:'Ball rollt auf die Fahrbahn',env:'town',dur:11,win:[4.3,5.6],
  sp:{...TOWN30,center:null},cam:[[0,30],[4.8,30],[6.4,0],[8.6,0],[10.5,18]],camX:-.9,
  objs:[...[14,21,28,35,42,49,63,70,77,91,98].map((z,i)=>({k:'car',x:2.2,z0:z,dir:1,_static:1,col:['#8e9aa6','#c0392b','#2c3e50','#d0d3d4','#16a085','#7f8c8d','#2e4a7d','#e5e0d5','#5d4037','#95a5a6','#34495e'][i]})),
   {k:'ball',path:[[0,4.4,56.5],[4.3,4.4,56.5],[5.3,1.5,56.6],[6.6,-3.1,56.8],[8,-5.2,57]]},
   {k:'person',h:1.25,col:'#f1c40f',legs:'#2e5aa7',path:[[0,4.6,55.6],[5.0,4.6,55.6],[5.6,2.6,55.6],[6.1,1.5,55.6],[6.9,1.4,55.6],[8.4,-3.4,55.8],[9.6,-5,56.4]]},
   {k:'person',h:1.7,col:'#6c5ce7',path:[[0,-4.4,30],[11,-4.4,45]]},{k:'sign',id:'274.1',x:3.9,z:6,y:2.2}],
  q:'A ball rolls out between the parked cars. What do you expect, and what do you do?',
  a:[['A child may run after the ball, so I brake and get ready to stop',1],['I sound the horn and keep my speed, the child will hear me',0],['I swerve into the other lane to pass the ball',0]],
  x:'Where a ball appears, a child is often right behind it. Children do not see the danger. Brake at once, and expect them to step out between the parked cars without looking.',ref:'§3(2a) StVO'},
 {id:'door',title:'Car door opens in front of a cyclist',de:'Dooring-Gefahr',env:'town',dur:10,win:[3.4,4.6],
  sp:{L:-4.2,R:3.6,swR:6,swL:-6.4,bR:7,bL:-7.4,park:[1.4,3.6],center:-1.4},cam:[[0,40],[3.8,40],[5.4,17],[10,17]],camX:0,camXs:[[0,0],[4.6,0],[6.4,-.9],[10,-.9]],
  objs:[...[18,26,40,47,55,65,80,87].map((z,i)=>({k:'car',x:2.5,z0:z,dir:1,_static:1,col:['#7f8c8d','#2c3e50','#bdc3c7','#8e44ad','#16a085','#c0392b','#2e4a7d','#d0d3d4'][i],doorAt:z===65?3.4:null})),
   {k:'bike',x:1.0,z0:41,dir:1,v:[[0,17],[3.4,17],[3.9,12],[6,15],[10,17]],xs:[[0,.95],[3.5,.95],[4.4,-.55],[7,-.55],[8.5,.8]],col:'#27ae60'},
   {k:'person',h:1.8,col:'#2c3e50',path:[[0,1.15,64.9],[3.6,1.15,64.9]],_vis:t=>t>3.75},
   {k:'car',x:-2.8,z0:260,dir:-1,v:[[0,45],[10,45]],col:'#f39c12'}],
  q:'What may happen next?',
  a:[['The cyclist swerves into my lane to avoid the open door',1],['The cyclist brakes hard or falls',1],['Nothing, cyclists must always ride on the pavement',0]],
  x:'A door opening next to a cyclist forces them out into the road or makes them fall. Slow down and keep enough space: when you pass a cyclist in town you need at least 1.5 m side distance.',ref:'§5(4), §14(1) StVO'},
 {id:'bus',title:'Bus at a stop with hazard lights',de:'Bus mit Warnblinklicht an der Haltestelle',env:'town',dur:11,win:[.6,2.4],
  sp:{L:-3.3,R:3.3,swR:8.6,swL:-5.7,bR:9.6,bL:-6.7,center:0,bay:[38,62,6]},cam:[[0,45],[1.8,45],[3.6,7],[11,7]],camX:1.6,
  objs:[{k:'bus',x:4.6,z0:50,dir:1,_static:1,haz:1},{k:'sign',id:'224',x:6.6,z:64,y:2.3},
   {k:'person',h:1.3,col:'#e84393',legs:'#34495e',path:[[0,5.4,57.2],[4.6,5.4,57.2],[5.6,3.4,57.4],[7.5,.2,57.4],[9.6,-4.5,57.6],[11,-6,58]]},
   {k:'person',h:1.75,col:'#0984e3',path:[[0,6.6,60],[11,6.6,72]]},{k:'person',h:1.65,col:'#636e72',path:[[0,6.9,55],[11,6.9,55.3]]},
   {k:'car',x:-1.6,z0:200,dir:-1,v:[[0,40],[3,40],[5,7],[11,7]],col:'#ecf0f1'}],
  q:'A bus is stopped at the bus stop with its hazard lights on. What applies to you?',
  a:[['I may pass only at walking speed (Schrittgeschwindigkeit)',1],['Passengers may cross the road in front of the bus, so I must be ready to stop',1],['I may pass at normal speed if I keep 2 m distance',0]],
  x:'When a bus at a stop has its hazard lights on, you may pass it only at walking speed and at a distance that keeps passengers safe, also in the oncoming direction. If needed, you must wait.',ref:'§20(4) StVO'},
 {id:'rvl',title:'Car from the right at an unmarked junction',de:'Rechts vor links',env:'town',dur:11,win:[2.2,3.8],
  sp:{L:-3.1,R:3.1,swR:5.4,swL:-5.4,bR:6.4,bL:-6.4,center:null,junctions:[{z:48,w:6.2}],noBuild:[[1,31,45]]},cam:[[0,30],[3.4,30],[4.8,11],[6.1,8],[7,0],[8.3,0],[11,16]],camX:1.4,
  objs:[{k:'car',path:[[0,24,49.5],[3,14,49.5],[7.1,4.2,49.5],[8.6,-9,49.5],[11,-28,49.5]],col:'#d35400'},{k:'hedge',x:8,z:38.5,l:12,w:1},
   {k:'car',x:-2.2,z0:24,dir:1,_static:1,col:'#7f8c8d'},{k:'tree',x:-5,z:34,h:8},{k:'tree',x:5,z:60,h:8},{k:'sign',id:'274.1',x:-4.2,z:4,y:2.2},
   {k:'person',h:1.7,col:'#00b894',path:[[0,-4.4,62],[11,-4.4,50]]}],
  q:'You come to a junction with no signs or traffic lights. Who has priority?',
  a:[['The car coming from my right has priority',1],['I must approach slowly so I can stop in time',1],['I have priority because my road is wider',0]],
  x:'With no signs, lights or police, right before left applies. Approach slowly, look right first, and let the car from the right go.',ref:'§8(1) StVO'},
 {id:'overtake',title:'Oncoming car overtakes',de:'Gegenverkehr überholt',env:'land',dur:10,win:[1.9,3.4],
  sp:{L:-3.6,R:3.6,center:0},cam:[[0,90],[3.1,90],[4.8,52],[10,60]],camX:1.8,camXs:[[0,1.8],[3.2,1.8],[4.6,2.6],[7,2.6],[9,1.8]],
  objs:[{k:'truck',x:-1.8,z0:270,dir:-1,v:[[0,78],[10,78]],cab:'#2c3e50',col:'#ecf0f1'},
   {k:'car',z0:292,dir:-1,v:[[0,82],[1.6,90],[4.5,108],[10,100]],xs:[[0,-1.8],[1.9,-1.8],[2.9,1.3],[5.2,1.0],[6.2,-1.8],[10,-1.8]],col:'#c0392b',indR:[[1.4,2.6]],indDir:-1},
   {k:'car',z0:420,dir:-1,v:[[0,80],[10,80]],x:-1.8,col:'#bdc3c7'},{k:'sign',id:'274-100',x:4.3,z:12,y:2.2}],
  q:'An oncoming car pulls out to overtake a truck. How do you react?',
  a:[['I brake and move further to the right',1],['I flash my lights and keep my speed, I have priority',0],['I stay ready to brake until the car is back in its lane',1]],
  x:'The overtaking driver misjudged the gap. Insisting on your right of way is dangerous: brake, keep right and give them room. Avoiding a crash comes first.',ref:'§1, §5(2) StVO'},
 {id:'deer',title:'Deer at dusk',de:'Wildwechsel in der Dämmerung',env:'forest',dur:10,win:[3.3,4.5],
  sp:{L:-3.3,R:3.3,center:0},cam:[[0,80],[3.7,80],[6.4,0],[10,0]],camX:1.65,
  objs:[{k:'sign',id:'142',x:4.2,z:30,y:2.2},{k:'deer',path:[[0,9,123],[3.4,6.5,123],[4.9,1.4,123],[6.2,-3,123.3],[7.6,-9,123.6]],dir:-1},{k:'deer',path:[[0,10,125],[5.5,8.2,125],[7.1,1.6,125.2],[8.6,-8,125.4]],dir:-1},
   {k:'car',x:-1.65,z0:520,dir:-1,v:[[0,70],[10,70]],col:'#95a5a6'}],
  q:'A deer crosses the road ahead at dusk. What is right?',
  a:[['Brake firmly, dip the headlights and sound the horn',1],['Expect more animals to follow the first one',1],['Swerve hard around the animal at speed',0]],
  x:'Deer often come in groups. Brake hard but keep the car straight; swerving at speed often ends against a tree. Dip the lights so the animal is not blinded, and sound the horn.',ref:'§1, §3 StVO, Zeichen 142'},
 {id:'merge',title:'Car merging onto the Autobahn',de:'Einfädeln auf der Autobahn',env:'ab',dur:9,win:[2.9,4.2],
  sp:{L:-5.7,R:1.9,ramp:[40,180]},cam:[[0,110],[4.0,110],[5.4,86],[9,95]],camX:0,
  objs:[{k:'car',z0:44,dir:1,v:[[0,72],[2.5,92],[4.4,98],[9,100]],xs:[[0,3.85],[3.6,3.85],[5.0,.2],[9,0]],col:'#16a085',indR:[[.8,5]],indDir:-1},
   {k:'car',z0:-22,dir:1,v:[[0,138],[9,138]],x:-3.75,col:'#2c3e50'},{k:'truck',z0:420,dir:1,v:[[0,85],[9,85]],x:0,col:'#e5e0d5',cab:'#2471a3'},
   {k:'car',x:-13.8,z0:380,dir:-1,v:[[0,120],[9,120]],col:'#bdc3c7'},{k:'car',x:-10,z0:600,dir:-1,v:[[0,140],[9,140]],col:'#8e44ad'}],
  q:'A car on the acceleration lane is about to run out of space. The left lane is busy. What do you do?',
  a:[['Ease off and brake a little to give the car room to merge',1],['Speed up so the car has to merge behind me',0],['Check the mirror: a car is passing on the left, so I do not change lanes',1]],
  x:'Merging traffic must give way, but you should help it in when you safely can. Here the left lane is not free, so slowing down is the safe choice.',ref:'§18(3), §1 StVO'},
 {id:'jam',title:'End of a traffic jam',de:'Stauende auf der Autobahn',env:'ab',dur:9,win:[1.4,2.7],
  sp:{L:-5.7,R:1.9},cam:[[0,120],[2.2,120],[6.6,25],[9,10]],camX:0,
  objs:[{k:'car',x:0,z0:55,dir:1,v:[[0,118],[1.4,118],[5.6,22],[7.5,0],[9,0]],col:'#7f8c8d',hazR:1},{k:'car',x:-3.75,z0:95,dir:1,v:[[0,110],[1.2,110],[5.2,15],[6.5,0],[9,0]],col:'#c0392b'},
   ...[[0,194],[-3.75,197],[0,201],[-3.75,205],[0,209],[-3.75,216],[0,218],[-3.75,222],[0,226]].map(([x,z],i)=>({k:i===3?'truck':'car',x,z0:z+(i===3?4:0),dir:1,v:[[0,5],[9,5]],col:['#ecf0f1','#2980b9','#ecf0f1','#ecf0f1','#34495e','#d35400','#95a5a6','#8e44ad','#bdc3c7'][i],haz:1})),
   {k:'car',x:-10,z0:360,dir:-1,v:[[0,120],[9,120]],col:'#bdc3c7'}],
  q:'The traffic ahead brakes hard for the end of a jam. What is right?',
  a:[['Brake early and switch on the hazard lights to warn drivers behind',1],['When the traffic stops, leave an emergency corridor (Rettungsgasse) between the left lane and the lane next to it',1],['Use the hard shoulder to get past the queue',0]],
  x:'At the end of a jam, slow down early and use your hazard lights to warn others. Once traffic is stop-and-go, form a Rettungsgasse at once: the left lane moves left, all other lanes move right.',ref:'§16(2), §11(2) StVO'}];
for(const C of CLIPS){C._cam=prof(C.cam);for(const o of C.objs)if(o.v||o._static)o._p=o._static?Object.assign(()=>0,{v:()=>0}):prof(o.v);C.statics=null}
function camAt(C,t){return{x:C.camXs?keyf(C.camXs,t)[0]:(C.camX||0),z:C._cam(t),yaw:0}}

function buildStatics(C){const R=rng(C.id.length*977+C.id.charCodeAt(0)*31),out=[];
  if(C.env==='town')for(const s of townStatics(C.sp,R))out.push(s);
  else if(C.env==='land'){for(let z=0;z<760;z+=50){out.push({t:'post',x:C.sp.R+1,z});out.push({t:'post',x:C.sp.L-1,z:z+25})}for(let i=0;i<70;i++){const side=R()<.5?-1:1;out.push({t:'tree',x:side*(9+R()*45),z:R()*760,h:7+R()*6,c:R()<.5?'#4a7a3c':'#3d6a35',w:.3})}}
  else if(C.env==='forest'){for(let z=0;z<260;z+=50){out.push({t:'post',x:C.sp.R+1,z});out.push({t:'post',x:C.sp.L-1,z:z+25})}for(let i=0;i<150;i++){const side=R()<.5?-1:1;out.push({t:'fir',x:side*(5.2+R()*30),z:R()*260,h:10+R()*9})}}
  else if(C.env==='ab'){for(let z=0;z<900;z+=50)out.push({t:'post',x:C.sp.R+3.4,z});for(let i=0;i<40;i++){const side=R()<.6?1:-1;out.push({t:'tree',x:side>0?10+R()*40:-(26+R()*40),z:R()*900,h:8+R()*6,w:.3})}}
  return out}

function drawObj(o){switch(o.t||o.k){case 'car':case 'bus':case 'truck':case 'tractor':vehicle({...o,kind:o.k});break;case 'person':person(o);break;case 'bike':cyclist(o);break;case 'ball':ball(o);break;case 'deer':deer(o);break;
  case 'tree':tree(o);break;case 'fir':fir(o);break;case 'post':post(o);break;case 'lamp':lamp(o);break;case 'sign':signPost(o);break;case 'bld':building(o);break;case 'hedge':hedge(o);break}}

function renderFrame(cv,C,t){g=cv.getContext('2d');T=t;ENV=ENVS[C.env];AMB=ENV.amb||1;if(!C.statics)C.statics=buildStatics(C);
  g.setTransform(cv.width/W,0,0,cv.height/H,0,0);cam=camAt(C,t);
  drawGround(C);
  const list=[];for(const s of C.statics){if(s.z<cam.z-20||s.z>cam.z+(C.env==='town'?300:520))continue;list.push(s)}
  for(const o0 of C.objs){if(o0._vis&&!o0._vis(t))continue;const o=o0.k==='sign'||o0.k==='hedge'||o0.k==='tree'?o0:objAt(o0,t);if(o0.hazR)o.haz=t>3.2;list.push(o)}
  for(const o of list){const p=toCam(o.x,0,o.z);o._d=p[2]+(o.t==='bld'?-o.l*.0:0)}
  list.sort((a,b)=>b._d-a._d);
  for(const o of list){if(o._d<-(o.l||5))continue;drawObj(o)}
  hood();g.setTransform(1,0,0,1,0,0)}
function hood(){const y=H-46;g.fillStyle=col('#1f5fa8',.95);g.beginPath();g.moveTo(-10,H+5);g.lineTo(-10,y+30);g.quadraticCurveTo(W/2,y-22,W+10,y+30);g.lineTo(W+10,H+5);g.fill();
  const gr=g.createLinearGradient(0,y-10,0,H);gr.addColorStop(0,'rgba(255,255,255,.18)');gr.addColorStop(.5,'rgba(255,255,255,0)');g.fillStyle=gr;g.fill();
  g.fillStyle='rgba(10,14,20,.92)';g.beginPath();g.moveTo(-10,H+5);g.lineTo(-10,H-12);g.quadraticCurveTo(W/2,H-30,W+10,H-12);g.lineTo(W+10,H+5);g.fill()}

/* ---------------- state ---------------- */
const ST=Object.assign({c:{},daily:{}},ls.get('hazard',{}));const save=()=>ls.set('hazard',ST);
function stats(){const n=CLIPS.length,seen=CLIPS.filter(c=>ST.c[c.id]).length,sum=CLIPS.reduce((a,c)=>a+((ST.c[c.id]?.best||0)/5*.5+(ST.c[c.id]?.q?.5:0)),0);return{n,seen,score:Math.round(sum/n*100),today:ST.daily[today()]||0,daily:Object.assign({},ST.daily)}}
function score(C,taps){if(taps.length>4)return{s:0,why:'Too many taps. In the test, tapping all the time scores nothing.'};const hit=taps.find(t=>t>=C.win[0]&&t<=C.win[1]+.4);if(!hit)return{s:0,why:taps.some(t=>t<C.win[0])?'Too early: tap when the danger starts to develop.':'Missed: the danger came and went without a tap.'};
  const u=clamp((hit-C.win[0])/(C.win[1]-C.win[0]),0,1);const s=Math.max(1,5-Math.floor(u*5));return{s,why:s>=4?'Quick reaction.':s>=2?'You reacted, but a little late.':'Very late reaction.'}}

/* ---------------- UI ---------------- */
const css=`
.hz-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
.hz-card{background:var(--card);border:1px solid var(--line);box-shadow:var(--sh);border-radius:var(--r);overflow:hidden;display:flex;flex-direction:column;text-align:left;padding:0;cursor:pointer;font:inherit;color:inherit}
.hz-card:hover{border-color:color-mix(in srgb,var(--blue) 45%,var(--line))}
.hz-card canvas{width:100%;aspect-ratio:16/9;display:block;background:#223}
.hz-card div{padding:12px 14px;display:grid;gap:3px}.hz-card b{font-size:15px}.hz-card small{color:var(--mut);font-weight:500}
.hz-sc{display:flex;gap:6px;align-items:center;font-size:12.5px;color:var(--mut);font-weight:600}.hz-sc i{font-style:normal;color:var(--amb);letter-spacing:1px}
.hz-play{display:grid;gap:12px;max-width:980px}
.hz-stage{position:relative;border-radius:var(--r);overflow:hidden;background:#111;box-shadow:var(--sh-lg);aspect-ratio:16/9;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.hz-stage canvas{width:100%;height:100%;display:block}
.hz-hud{position:absolute;left:12px;top:12px;display:flex;gap:8px}.hz-hud span{background:rgba(10,16,24,.62);color:#fff;border-radius:var(--r);padding:5px 10px;font-weight:700;font-size:14px;font-variant-numeric:tabular-nums;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.hz-flash{position:absolute;inset:0;border:5px solid #ffcc00;border-radius:var(--r);opacity:0;pointer-events:none;transition:opacity .25s}.hz-flash.on{opacity:1;transition:none}
.hz-cover{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px 20px;padding:16px 18px;background:var(--card);border:1px solid var(--line);border-left:3px solid var(--yel);border-radius:var(--r);color:var(--ink)}.hz-cover[hidden]{display:none}
.hz-cover h3{margin:0;font-size:20px;grid-column:1}.hz-cover p{margin:0;max-width:60ch;color:var(--mut);font-size:14.5px;grid-column:1}
.hz-cover button{grid-column:2;grid-row:1/span 2;color:var(--ink)}@media(max-width:560px){.hz-cover{grid-template-columns:minmax(0,1fr)}.hz-cover button{grid-column:1;grid-row:auto;justify-self:stretch;margin-top:8px}}.hz-cover button.go{color:#fff;background:var(--btn);border-color:var(--btn)}
.hz-tap{min-height:64px;font-size:18px;font-weight:700;letter-spacing:.02em;background:var(--red);border-color:var(--red);color:#fff;border-radius:var(--r)}
.hz-tap:disabled{opacity:.45}body.touch .hz-k{display:none}@media(pointer:coarse){.hz-k{display:none}}
.hz-tl{position:relative;height:30px;background:var(--card2);border:1px solid var(--line);border-radius:var(--r);overflow:hidden}
.hz-tl .w{position:absolute;top:0;bottom:0;background:linear-gradient(90deg,var(--grn) 0%,#9bd36b 45%,var(--amb) 100%);opacity:.55}
.hz-tl .m{position:absolute;top:3px;bottom:3px;width:4px;margin-left:-2px;border-radius:var(--r-sm);background:var(--ink)}
.hz-res{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.hz-res .big{font:700 34px/1 var(--font-d);letter-spacing:.02em;color:var(--amb)}
.hz-q{background:var(--card);border:1px solid var(--line);box-shadow:var(--sh);border-radius:var(--r);padding:20px;display:grid;gap:12px}
.hz-q h3{margin:0;font-size:19px;line-height:1.35}
.hz-o{display:flex;gap:12px;align-items:flex-start;text-align:left;font-weight:500;padding:12px 14px;border-radius:var(--r);min-height:52px;background:var(--card2)}
.hz-o .bx{color:transparent;flex:none;width:22px;height:22px;border:2px solid var(--line);border-radius:var(--r-sm);display:grid;place-items:center;background:var(--card);margin-top:1px}
.hz-o[aria-pressed=true] .bx{background:var(--blue);border-color:var(--blue);color:#fff}
.hz-o.ok{border-color:var(--grn);background:var(--grn-soft)}.hz-o.bad{border-color:var(--red);background:var(--red-soft)}
`;
const st0=document.createElement('style');st0.textContent=css;document.head.append(st0);

let host=null,raf=0,P=null,deck=null;
function stop(){cancelAnimationFrame(raf);raf=0;if(P)P.playing=false}
function mount(el){host=el;stop();P=null;menu()}
function menu(){if(!host)return;const s=stats();
  host.innerHTML=`<h2 class="th-h">Hazard perception</h2><p class="lead" style="margin:0 0 6px">Gefahrenwahrnehmung: the theory test includes short animated driving scenes. Watch each clip from the driver's seat and tap <b>Danger</b> (or press Space) the moment you would start to brake. Then answer the question about the scene. Answers can have more than one correct option.</p>
  <p class="th-hint" style="margin:0 0 16px">${s.seen} of ${s.n} clips watched · score ${s.score}% · ${s.today} today. The scenes are drawn for this app; the real test uses its own clips.</p>
  <div class="th-row" style="margin-bottom:16px"><button class="go" data-hz="all">Play all clips</button><button data-hz="weak">Practise weakest</button></div>
  <div class="hz-grid">${CLIPS.map((C,i)=>{const r=ST.c[C.id];return`<button class="hz-card" data-hzi="${i}"><canvas width="480" height="270" data-th="${i}"></canvas><div><b>${esc(C.title)}</b><small>${esc(C.de)}</small><span class="hz-sc">${r?`<i>${'★'.repeat(r.best)}${'☆'.repeat(5-r.best)}</i> ${r.q?'· question right':'· question wrong'}`:'Not watched yet'}</span></div></button>`}).join('')}</div>`;
  host.querySelectorAll('canvas[data-th]').forEach(cv=>{const C=CLIPS[+cv.dataset.th];renderFrame(cv,C,C.win[0]+.5)});
  host.onclick=e=>{const b=e.target.closest('[data-hzi],[data-hz]');if(!b)return;if(b.dataset.hzi!=null){deck=[+b.dataset.hzi];open(0)}else if(b.dataset.hz==='all'){deck=CLIPS.map((_,i)=>i).sort(()=>Math.random()-.5);open(0)}else if(b.dataset.hz==='weak'){deck=CLIPS.map((c,i)=>[i,(ST.c[c.id]?.best||0)+(ST.c[c.id]?.q?2:0)]).sort((a,b)=>a[1]-b[1]).slice(0,4).map(x=>x[0]);open(0)}}}
function open(k){stop();const C=CLIPS[deck[k]];P={C,k,t:0,taps:[],playing:false,views:0,stage:'intro',picked:new Set(),checked:false};
  host.innerHTML=`<div class="hz-play"><div class="th-prog"><b>${esc(C.title)}</b><div class="bar"><i style="width:${k/deck.length*100}%"></i></div><span class="th-hint">${k+1} / ${deck.length}</span></div>
   <div class="hz-stage" id="hzs"><canvas width="960" height="540" id="hzc"></canvas><div class="hz-hud"><span id="hzv">0 km/h</span></div><div class="hz-flash" id="hzf"></div></div>
   <div class="hz-cover" id="hzo"><h3>${esc(C.de)}</h3><p>Watch the road. Tap <b>Danger</b> as soon as you see a hazard that would make you slow down or brake.</p><button class="go" data-hz="play">▶ Play clip</button></div>
   <button class="hz-tap" id="hzt" disabled>Danger · brake<span class="hz-k"> (Space)</span></button>
   <div id="hzr"></div><div class="th-row"><button data-hz="menu">◀ All clips</button></div></div>`;
  renderFrame($id('hzc'),C,0);
  host.onclick=e=>{const b=e.target.closest('[data-hz],[data-ho]');if(!b)return;const a=b.dataset.hz;
    if(a==='play'||a==='replay')play();else if(a==='menu'){deck=null;stop();menu()}else if(a==='next'){P.k+1<deck.length?open(P.k+1):summary()}else if(a==='check')check();else if(b.dataset.ho!=null&&!P.checked){const i=+b.dataset.ho;P.picked.has(i)?P.picked.delete(i):P.picked.add(i);b.setAttribute('aria-pressed',P.picked.has(i))}};
  const tapb=$id('hzt');tapb.onpointerdown=e=>{e.preventDefault();tap()};$id('hzs').onpointerdown=e=>{if(e.target.closest('button'))return;tap()}}
const $id=id=>document.getElementById(id);
function tap(){if(!P||!P.playing)return;P.taps.push(P.t);const f=$id('hzf');f.classList.add('on');setTimeout(()=>f.classList.remove('on'),120);navigator.vibrate?.(30)}
function play(){const C=P.C;P.t=0;P.taps=[];P.playing=true;P.views++;$id('hzo').hidden=true;$id('hzt').disabled=false;let last=performance.now();
  const loop=now=>{if(!P||!P.playing||!$id('hzc')||host.closest('.view')?.hidden){raf=0;if(P)P.playing=false;return}const dt=Math.min(.05,(now-last)/1000);last=now;if(!document.hidden)P.t+=dt;renderFrame($id('hzc'),C,P.t);$id('hzv').textContent=Math.round(C._cam.v(P.t))+' km/h';
    if(P.t>=C.dur){P.playing=false;done();return}raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop)}
function done(){const C=P.C;$id('hzt').disabled=true;const first=P.views===1;const r=score(C,P.taps);if(first)P.sc=r;
  const o=$id('hzo');o.hidden=false;o.innerHTML=`<h3>${r.s?`${r.s} of 5 points`:'0 points'}</h3><p>${esc(r.why)}</p><button data-hz="replay">↻ Watch again</button>`;
  const pct=t=>clamp(t/C.dur*100,0,100);
  $id('hzr').innerHTML=`<div class="hz-res"><div><div class="big">${'★'.repeat(P.sc.s)}${'☆'.repeat(5-P.sc.s)}</div><div class="th-hint">${first?'Reaction score':'Score from your first viewing (replays are for learning)'}</div></div></div>
   <div><div class="hz-tl" title="Green: the scoring window. Bars: your taps."><span class="w" style="left:${pct(C.win[0])}%;width:${pct(C.win[1])-pct(C.win[0])}%"></span>${P.taps.map(t=>`<span class="m" style="left:${pct(t)}%"></span>`).join('')}</div><p class="th-hint" style="margin:6px 0 0">The coloured band is when the danger develops: the earlier you tap in it, the more points.</p></div>
   ${P.qDone?'':qHTML()}`;
  if(P.qDone)$id('hzr').insertAdjacentHTML('beforeend',P.qDone)}
function qHTML(){const C=P.C;return`<div class="hz-q" id="hzq"><h3>${esc(C.q)}</h3><div class="th-hint">Tick every correct answer.</div>${C.a.map(([t],i)=>`<button class="hz-o" data-ho="${i}" aria-pressed="false"><span class="bx">✓</span><span>${esc(t)}</span></button>`).join('')}<div class="th-row"><button class="go" data-hz="check">Check answer</button></div></div>`}
function check(){const C=P.C;if(P.checked)return;if(!P.picked.size)return;P.checked=true;const ok=C.a.every(([,c],i)=>!!c===P.picked.has(i));
  const q=$id('hzq');q.querySelectorAll('[data-ho]').forEach(b=>{const i=+b.dataset.ho;if(C.a[i][1])b.classList.add('ok');else if(P.picked.has(i))b.classList.add('bad')});
  q.querySelector('.th-row').outerHTML=`<div class="th-ex ${ok?'ok':'bad'}"><p style="margin:0 0 4px"><b class="${ok?'r':'w'}">${ok?'Correct.':'Not quite.'}</b> ${esc(C.x)}</p><p class="th-hint" style="margin:0">${esc(C.ref)}</p></div><div class="th-row"><button class="go" data-hz="next">${P.k+1<deck.length?'Next clip':'Finish'}</button><button data-hz="replay">↻ Watch again</button></div>`;
  P.qDone=q.outerHTML;const r=ST.c[C.id]||{best:0,q:false,n:0};r.best=Math.max(r.best,P.sc?.s||0);r.q=r.q||ok;r.last=ok;r.n++;ST.c[C.id]=r;const d=today();ST.daily[d]=(ST.daily[d]||0)+1;const k=Object.keys(ST.daily).sort();while(k.length>60)delete ST.daily[k.shift()];save();P.res=(P.res||0);
  (deck.res=deck.res||[]).push({id:C.id,s:P.sc?.s||0,ok});window.VFE?.emit('hazard',{id:C.id,s:P.sc?.s||0,ok})}
function summary(){const R=deck.res||[];const pts=R.reduce((a,r)=>a+r.s,0),ok=R.filter(r=>r.ok).length;stop();
  host.innerHTML=`<div class="th-big"><div class="th-res ${ok===R.length?'ok':'bad'}">${ok} / ${R.length} questions right</div><p style="margin:0">Reaction points: <b>${pts}</b> of ${R.length*5}.</p><p class="th-hint" style="margin:0">Look ahead, scan the edges of the road, and ask yourself what could happen next.</p><div class="th-row"><button class="go" data-hz="again">Play all again</button><button data-hz="menu">All clips</button></div></div>`;
  host.onclick=e=>{const b=e.target.closest('[data-hz]');if(!b)return;if(b.dataset.hz==='again'){deck=CLIPS.map((_,i)=>i).sort(()=>Math.random()-.5);open(0)}else{deck=null;menu()}}}
document.addEventListener('keydown',e=>{if(!P||!host||!host.isConnected)return;if(e.code==='Space'&&P.playing){e.preventDefault();tap()}});
window.VFHazard={mount,stop,stats,CLIPS,_:{renderFrame,objAt,camAt,score}};
})();
