'use strict';
const $=id=>document.getElementById(id),R_=Math.random;
let db=JSON.parse(localStorage.getItem('hv_db')||'{"users":{}}'),me=null,G=null,L=null,net={peer:null,hc:null},srch=null,act=null,B=[],world=null;
db.set=db.set||{sens:1,q:1};const sv=()=>localStorage.setItem('hv_db',JSON.stringify(db));
const hs=s=>{let h=5381;for(const c of s)h=((h<<5)+h+c.charCodeAt(0))|0;return''+h};
const lvl=x=>Math.floor(Math.sqrt(x/50))+1,la=(a,b,t)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*t};
const sz=s=>{const[a,b]=s.split('v').map(Number);return a==1&&b==10?[10,1]:[a,b]};
const show=id=>{['auth','menu','lobby','res'].forEach(k=>$(k).hidden=k!==id);$('hud').hidden=true};
function fs(){try{const e=document.documentElement;if(!document.fullscreenElement){const r=(e.requestFullscreen||e.webkitRequestFullscreen).call(e);r&&r.catch&&r.catch(()=>{})}screen.orientation.lock('landscape').catch(()=>{})}catch(x){}}
addEventListener('click',fs);addEventListener('touchend',fs);
let ac;function beep(f){try{ac=ac||new(window.AudioContext||webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.07;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.12)}catch(e){}}
function toast(t){$('hMsg').textContent=t;setTimeout(()=>$('hMsg').textContent='',2200)}
// ---------- auth / menu ----------
function authGo(sg){const u=$('u').value.trim(),p=$('p').value,m=t=>$('aMsg').textContent=t;if(u.length<3||p.length<3)return m('Min 3 characters');
if(sg){if(db.users[u])return m('Name already taken');db.users[u]={pw:hs(p),xp:0,coins:100,w:0,l:0,m:0,c:0,x:0}}else if(!db.users[u]||db.users[u].pw!==hs(p))return m('Wrong username or password');
db.s=u;sv();enter(u)}
function enter(u){me=db.users[u];me.name=u;menu()}
function menu(){show('menu');const l=lvl(me.xp),a=50*(l-1)**2,b=50*l*l;$('mName').textContent=me.name;$('mLv').textContent='Lv '+l;$('xpb').style.width=(me.xp-a)/(b-a)*100+'%';$('mCoin').textContent='🪙 '+me.coins;
$('stats').textContent=`Matches ${me.m} • Wins ${me.w} • Losses ${me.l} • Catches ${me.c} • Crossings ${me.x}`;$('sens').value=db.set.sens;$('qual').value=db.set.q}
['1v1','2v2','3v3','4v4','5v5','6v6','7v7','8v8','9v9','10v10','1v10'].forEach(s=>$('size').add(new Option(s,s)));
$('bLogin').onclick=()=>authGo(0);$('bSign').onclick=()=>authGo(1);$('bOut').onclick=()=>{db.s=null;sv();show('auth')};
$('sens').oninput=e=>{db.set.sens=+e.target.value;sv()};$('qual').onchange=e=>{db.set.q=+e.target.value;sv();rs()};
// ---------- three.js ----------
const HW=40,HL=62,ZN=52;
const rn=new THREE.WebGLRenderer({canvas:$('c'),antialias:false}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.1,320);
sc.background=new THREE.Color(0x0b1220);sc.add(new THREE.HemisphereLight(0xffffff,0x667766,.95));const sun=new THREE.DirectionalLight(0xffffff,.65);sun.position.set(30,60,20);sc.add(sun);
function rs(){rn.setPixelRatio(Math.min(devicePixelRatio||1,db.set.q==2?2:1.15));rn.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',rs);rs();
const TH=[{g:0x6dbb4f,s:0x8ecbf0,l:0x2f9a46,r:0x8a8d94,m:0x7f8fa6},{g:0xe8eff7,s:0xbcd3e8,l:0xcfe3ef,r:0x9fb3c8,m:0xdfe9f3},{g:0xe0be72,s:0xf2d9a0,l:0x8a9a3a,r:0xb08a5a,m:0xc79a62},{g:0x2f5a2c,s:0x1d2b36,l:0x1f5a2c,r:0x4a4f57,m:0x26343a}];
const lam=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})),rng=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
function tex(c){const k=document.createElement('canvas');k.width=k.height=32;const x=k.getContext('2d');x.fillStyle=c;x.fillRect(0,0,32,32);for(let i=0;i<90;i++){x.fillStyle=R_()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.07)';x.fillRect(R_()*32|0,R_()*32|0,3,3)}const t=new THREE.CanvasTexture(k);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(300,300);t.magFilter=THREE.NearestFilter;return t}
function buildMap(seed,th){if(world)sc.remove(world);world=new THREE.Group();sc.add(world);const T_=TH[th],r=rng(seed),d=new THREE.Object3D();B=[];
sc.background=new THREE.Color(T_.s);sc.fog=new THREE.Fog(T_.s,70,280);
const gr=new THREE.Mesh(new THREE.PlaneGeometry(900,900),new THREE.MeshLambertMaterial({map:tex('#'+new THREE.Color(T_.g).getHexString())}));gr.rotation.x=-Math.PI/2;gr.position.y=-.02;world.add(gr);
const ar=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,HL*2),lam(new THREE.Color(T_.g).offsetHSL(0,0,.07)));ar.rotation.x=-Math.PI/2;ar.position.y=.03;world.add(ar);
[-1,1].forEach(s=>{const c=s<0?0x3b82f6:0xf59e0b,z=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,HL-ZN),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.7}));z.rotation.x=-Math.PI/2;z.position.set(0,.06,s*(ZN+HL)/2);world.add(z);
const ln=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,.7),new THREE.MeshBasicMaterial({color:0xffffff}));ln.rotation.x=-Math.PI/2;ln.position.set(0,.07,s*ZN);world.add(ln);
[-HW,HW].forEach(x=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,18,8,1,true),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.3,side:THREE.DoubleSide}));p.position.set(x,9,s*ZN);world.add(p)})});
// trees (instanced) - 18 solid inside the arena, the rest is forest around it
const tp=[];for(let i=0;i<18;i++)tp.push([(r()-.5)*(HW*2-8),(r()-.5)*(ZN*2-10),1]);
for(let i=0;i<120;i++){const x=(r()-.5)*270,z=(r()-.5)*320;if(Math.abs(x)<HW+5&&Math.abs(z)<HL+5)continue;tp.push([x,z,0])}
const n=tp.length,tr=new THREE.InstancedMesh(new THREE.CylinderGeometry(.3,.45,2.4,6),lam(0x6b4423),n),l1=new THREE.InstancedMesh(new THREE.ConeGeometry(1.9,3.2,7),lam(0xffffff),n),l2=new THREE.InstancedMesh(new THREE.ConeGeometry(1.4,2.8,7),lam(0xffffff),n),cc=new THREE.Color();
tp.forEach((t,i)=>{const s=.8+r()*.7;d.scale.setScalar(s);d.position.set(t[0],1.2*s,t[1]);d.updateMatrix();tr.setMatrixAt(i,d.matrix);d.position.y=3.7*s;d.updateMatrix();l1.setMatrixAt(i,d.matrix);d.position.y=5.4*s;d.updateMatrix();l2.setMatrixAt(i,d.matrix);
cc.setHex(T_.l).offsetHSL((r()-.5)*.05,0,(r()-.5)*.1);l1.setColorAt(i,cc);l2.setColorAt(i,cc);if(t[2])B.push({x:t[0],z:t[1],w:1,d:1,h:50})});world.add(tr,l1,l2);
// rocks / crates / pillars
for(let i=0;i<32;i++){let w=2+r()*3.5,dd=2+r()*3.5,h=1+r()*2.6;const k=r();if(k<.15){w=dd=1.8;h=5}const x=(r()-.5)*(HW*2-8),z=(r()-.5)*(ZN*2-8);
const geo=new THREE.BoxGeometry(w,h,dd),m=new THREE.Mesh(geo,lam(k<.45?T_.r:k<.75?0xb07a3f:0x7d6b58));m.position.set(x,h/2,z);
m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo),new THREE.LineBasicMaterial({color:0,transparent:true,opacity:.4})));world.add(m);B.push({x,z,w,d:dd,h})}
// fence
const fp=[];for(let x=-HW;x<=HW;x+=4)fp.push([x,-HL],[x,HL]);for(let z=-HL+4;z<HL;z+=4)fp.push([-HW,z],[HW,z]);
const fn=new THREE.InstancedMesh(new THREE.BoxGeometry(.35,1.8,.35),lam(0x7a4e24),fp.length);d.scale.setScalar(1);fp.forEach((q,i)=>{d.position.set(q[0],.9,q[1]);d.updateMatrix();fn.setMatrixAt(i,d.matrix)});world.add(fn);
[[HW*2,HL,0,0],[HW*2,-HL,0,0],[.15,0,HL*2,HW],[.15,0,HL*2,-HW]].forEach((q,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(i<2?q[0]:.15,.15,i<2?.15:q[2]),lam(0x9a6a36));m.position.set(i<2?0:q[3],1.3,i<2?q[1]:0);world.add(m)});
// mountains + clouds
for(let i=0;i<22;i++){const a=i/22*Math.PI*2+r()*.2,D=175+r()*50,h=40+r()*50,rad=35+r()*30,x=Math.cos(a)*D,z=Math.sin(a)*D,m=new THREE.Mesh(new THREE.ConeGeometry(rad,h,5+(r()*3|0)),lam(T_.m,{flatShading:true}));m.position.set(x,h/2-2,z);world.add(m);
if(th==0||th==3){const c=new THREE.Mesh(new THREE.ConeGeometry(rad*.32,h*.32,6),lam(0xffffff));c.position.set(x,h*.84-2,z);world.add(c)}}
for(let i=0;i<12;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(18+r()*14,4,10+r()*8),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,fog:false}));c.position.set((r()-.5)*420,95+r()*30,(r()-.5)*420);world.add(c)}}
// ---------- character (R6-style, jointed) ----------
function box(w,h,d,c,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),lam(c));m.position.set(x,y,z);return m}
function label(t){const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');x.font='bold 56px sans-serif';x.textAlign='center';x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=9;x.strokeText(t,256,66);x.fillText(t,256,66);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));s.scale.set(3.4,.64,1);s.position.y=3.5;return s}
let FT=null;function face(){if(FT)return FT;const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d');x.fillStyle='#111';[21,43].forEach(e=>{x.beginPath();x.ellipse(e,26,4,7,0,0,7);x.fill()});x.lineWidth=5;x.lineCap='round';x.strokeStyle='#111';x.beginPath();x.arc(32,33,15,.2*Math.PI,.8*Math.PI);x.stroke();return FT=new THREE.CanvasTexture(k)}
const SHG=new THREE.CircleGeometry(.75,14),SHM=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false});
function mkChar(col,name){const g=new THREE.Group(),u=g.userData,sk=0xf1c27d,P=[];g.rotation.order='YXZ';
const torso=box(1.1,1.1,.55,col,0,1.55,0);g.add(torso);
const head=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.62,14),lam(sk));head.position.y=2.42;g.add(head);
head.add(new THREE.Mesh(new THREE.CylinderGeometry(.406,.406,.62,12,1,true,Math.PI-.75,1.5),new THREE.MeshBasicMaterial({map:face(),transparent:true})));
const limb=(w,h,c,x,y,c2,sp)=>{const p=new THREE.Group();p.position.set(x,y,0);p.add(box(w,h*sp,.5,c,0,-h*sp/2,0));p.add(box(w,h*(1-sp),.5,c2,0,-h*sp-h*(1-sp)/2,0));g.add(p);P.push(p.children[0],p.children[1]);return p};
u.lA=limb(.5,1.05,col,-.82,2.05,sk,.45);u.rA=limb(.5,1.05,col,.82,2.05,sk,.45);u.lL=limb(.52,1,0x3a4256,-.27,1,0x1f2937,.8);u.rL=limb(.52,1,0x3a4256,.27,1,0x1f2937,.8);
u.parts=[torso,head,...P];if(name)g.add(label(name));return g}
const RG=[],_q=new THREE.Quaternion(),_v=new THREE.Vector3(),_a=new THREE.Vector3(),_e=new THREE.Euler();
function ragdoll(p,c){p.out=true;const o=p.obj;if(!o)return;if(p.sh)act.remove(p.sh);const ps=o.userData.parts,t0=ps[0];o.updateMatrixWorld(true);
const wp=ps.map(m=>m.getWorldPosition(new THREE.Vector3())),wq=ps.map(m=>m.getWorldQuaternion(new THREE.Quaternion())),an=wp.map(w=>t0.worldToLocal(w.clone()));
ps.forEach((m,i)=>{act.add(m);m.position.copy(wp[i]);m.quaternion.copy(wq[i]);m.userData.v=new THREE.Vector3();m.userData.w=new THREE.Vector3()});act.remove(o);p.obj=null;p.rt=t0;
let dx=R_()-.5,dz=R_()-.5;if(c){dx=p.pos.x-c.pos.x;dz=p.pos.z-c.pos.z}const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
t0.userData.v.set(dx*9,7,dz*9);t0.userData.w.set(-dz*6+(R_()-.5)*4,(R_()-.5)*6,dx*6+(R_()-.5)*4);RG.push({ps,an,t:0,yaw:Math.atan2(dx,dz)});
if(G&&p.id==G.lid)toast('You were caught!');else beep(220)}
function ragStep(R,dt){const t0=R.ps[0],u=t0.userData;R.t+=dt;u.v.y-=28*dt;t0.position.addScaledVector(u.v,dt);const ang=u.w.length()*dt;
if(ang>1e-5){_q.setFromAxisAngle(_v.copy(u.w).normalize(),ang);t0.quaternion.premultiply(_q)}
if(t0.position.y<.32){t0.position.y=.32;u.v.y=Math.abs(u.v.y)*.3;u.v.x*=.65;u.v.z*=.65;u.w.multiplyScalar(.6)}
if(t0.position.y<.5&&Math.abs(u.v.y)<2){_q.setFromEuler(_e.set(-Math.PI/2,R.yaw,0,'YXZ'));t0.quaternion.slerp(_q,Math.min(1,dt*3))}
t0.updateMatrixWorld();for(let i=1;i<R.ps.length;i++){const m=R.ps[i],v=m.userData.v;_a.copy(R.an[i]);t0.localToWorld(_a);
v.x+=((_a.x-m.position.x)*70-v.x*9)*dt;v.y+=((_a.y-m.position.y)*70-v.y*9-14)*dt;v.z+=((_a.z-m.position.z)*70-v.z*9)*dt;m.position.addScaledVector(v,dt);
if(m.position.y<.22){m.position.y=.22;v.y=Math.max(0,v.y)}m.quaternion.slerp(t0.quaternion,Math.min(1,dt*5))}}
// ---------- physics ----------
function col(p){let h=0;for(const b of B){if(b.h<=p.pos.y+.5)continue;const cx=Math.max(b.x-b.w/2,Math.min(p.pos.x,b.x+b.w/2)),cz=Math.max(b.z-b.d/2,Math.min(p.pos.z,b.z+b.d/2));let dx=p.pos.x-cx,dz=p.pos.z-cz,d=Math.hypot(dx,dz);if(d<.5){if(d<1e-4){dx=1;dz=0;d=1}p.pos.x+=dx/d*(.5-d);p.pos.z+=dz/d*(.5-d);h=1}}return h}
function gy(p){let g=0;for(const b of B)if(b.h<=p.pos.y+.5&&Math.abs(p.pos.x-b.x)<b.w/2+.3&&Math.abs(p.pos.z-b.z)<b.d/2+.3)g=Math.max(g,b.h);return g}
function mv(p,dx,dz,s,dt){p.pos.x+=dx*s*dt;p.pos.z+=dz*s*dt;const h=col(p);p.vy-=28*dt;p.pos.y+=p.vy*dt;const g=gy(p);if(p.pos.y<=g){p.pos.y=g;p.vy=0;p.gr=true}else p.gr=false;
const lz=p.team=='C'?ZN-.6:HL-.5;p.pos.x=Math.max(-HW+.5,Math.min(HW-.5,p.pos.x));p.pos.z=Math.max(-lz,Math.min(lz,p.pos.z));return h}
const steer=(p,tx,tz,dt,k)=>{p.vx+=(tx-p.vx)*Math.min(1,dt*k);p.vz+=(tz-p.vz)*Math.min(1,dt*k)};
function anim(p,dt){const o=p.obj;if(!o)return;const dx=p.pos.x-p.last.x,dz=p.pos.z-p.last.z,sp=Math.hypot(dx,dz)/Math.max(dt,.001);p.last.copy(p.pos);p.sp+=(sp-p.sp)*Math.min(1,dt*10);p.ex+=(dx/Math.max(dt,.001)-p.ex)*.2;p.ez+=(dz/Math.max(dt,.001)-p.ez)*.2;
const u=o.userData,g=gy(p),air=p.pos.y>g+.15;p.ph+=Math.min(p.sp,14)*dt*1.35;const k=Math.min(1,p.sp/4),sw=Math.sin(p.ph)*k,id=Math.sin(G.tm*2+p.jit*6)*.05;
o.position.copy(p.pos);o.rotation.y=p.yaw;o.rotation.x=-Math.min(.35,p.sp*.03);
if(air){u.lL.rotation.x=.5;u.rL.rotation.x=-.5;u.lA.rotation.x=2.5;u.rA.rotation.x=2.5}else{u.lL.rotation.x=sw;u.rL.rotation.x=-sw;u.lA.rotation.x=-sw+id;u.rA.rotation.x=sw-id}
if(p.sh){p.sh.position.set(p.pos.x,g+.05,p.pos.z);p.sh.scale.setScalar(Math.max(.5,1-(p.pos.y-g)*.12))}}
// ---------- controls ----------
const T={jx:0,jy:0,j:null,l:null,spr:0,jump:0,dash:0};let cy=0,cp=.35,zt=7,dist=7,xt=0;const jb=$('jb'),jk=$('jk');
addEventListener('touchstart',e=>{if(!G||G.over)return;for(const t of e.changedTouches){if(t.target.closest&&t.target.closest('.btn'))continue;
if(t.clientX<innerWidth*.45){if(T.j==null){T.j=t.identifier;T.ox=t.clientX;T.oy=t.clientY;jb.style.cssText=`left:${T.ox-50}px;top:${T.oy-50}px;bottom:auto;opacity:1`}}
else if(T.l==null){T.l=t.identifier;T.lx=t.clientX;T.ly=t.clientY}}},{passive:false});
addEventListener('touchmove',e=>{if(!G||G.over)return;e.preventDefault();const S=db.set.sens*.006;for(const t of e.changedTouches){if(t.identifier===T.j){let vx=t.clientX-T.ox,vy=t.clientY-T.oy;const l=Math.hypot(vx,vy);if(l>50){vx*=50/l;vy*=50/l}T.jx=vx/50;T.jy=vy/50;jk.style.transform=`translate(${vx}px,${vy}px)`}
else if(t.identifier===T.l){cy-=(t.clientX-T.lx)*S;cp=Math.max(-.4,Math.min(1.3,cp+(t.clientY-T.ly)*S));T.lx=t.clientX;T.ly=t.clientY}}},{passive:false});
const te=e=>{for(const t of e.changedTouches){if(t.identifier===T.j){T.j=null;T.jx=T.jy=0;jb.style.cssText='';jk.style.transform=''}if(t.identifier===T.l)T.l=null}};addEventListener('touchend',te);addEventListener('touchcancel',te);
const bind=(id,dn,up)=>{const e=$(id);e.addEventListener('touchstart',x=>{x.preventDefault();x.stopPropagation();dn()},{passive:false});if(up){e.addEventListener('touchend',up);e.addEventListener('touchcancel',up)}};
bind('bJ',()=>T.jump=1);bind('bD',()=>T.dash=1);bind('bS',()=>T.spr=1,()=>T.spr=0);bind('bZi',()=>zt=Math.max(0,zt-3.5));bind('bZo',()=>zt=Math.min(10,zt+3.5));
bind('bX',()=>{if(performance.now()<xt)leave();else{xt=performance.now()+2000;toast('Tap ✕ again to leave')}});
// ---------- game ----------
function startGame(cfg,host){if(act)sc.remove(act);act=new THREE.Group();sc.add(act);RG.length=0;buildMap(cfg.seed,cfg.theme);const lid=net.peer?net.peer.id:'me',pl=cfg.players,tot={R:0,C:0},cnt={R:0,C:0};pl.forEach(d=>tot[d.team]++);
G={host,lid,players:{},cd:8,T:240,tm:0,cross:0,need:3*Math.ceil(tot.R/2),over:0,ns:0,tk:{}};
pl.forEach(d=>{const t=d.team,i=cnt[t]++,n=tot[t],pos=new THREE.Vector3((n>1?i/(n-1)-.5:0)*60,0,t=='R'?-(ZN+5):-6),yw=t=='R'?Math.PI:0;
const p={id:d.id,name:d.name,team:t,bot:d.bot,pos,tp:pos.clone(),last:pos.clone(),yaw:yw,ty:yw,vy:0,vx:0,vz:0,ex:0,ez:0,sp:0,gr:1,out:false,cross:0,tgt:1,catches:0,ph:0,st:100,dc:0,dd:0,jit:R_()};
p.obj=mkChar(t=='R'?0x3b82f6:0xef4444,d.id===lid?null:d.name);act.add(p.obj);p.sh=new THREE.Mesh(SHG,SHM);p.sh.rotation.x=-Math.PI/2;act.add(p.sh);G.players[d.id]=p});
const lp=G.players[lid];cy=lp.team=='R'?Math.PI:0;cp=.35;zt=dist=7;cam.fov=70;show(null);$('hud').hidden=false;$('hMsg').textContent=''}
function local(lp,dt){const frz=G.cd>0&&lp.team=='C';let f=-T.jy,r=T.jx,l=Math.hypot(f,r),dx=0,dz=0;
if(l>.08&&!frz){if(l>1){f/=l;r/=l;l=1}dx=-Math.sin(cy)*f+Math.cos(cy)*r;dz=-Math.cos(cy)*f-Math.sin(cy)*r;lp.ty=Math.atan2(-dx,-dz)}else l=0;
let sp=lp.team=='C'?7:6.8;const spr=T.spr&&lp.st>0&&l>.3;if(spr){sp*=1.4;lp.st-=28*dt}else lp.st=Math.min(100,lp.st+13*dt);lp.spr=spr;lp.dc=Math.max(0,lp.dc-dt);
if(T.dash){T.dash=0;if(lp.dc<=0&&!frz){lp.dc=4;lp.dd=.22;let a=dx,b=dz;if(!a&&!b){a=-Math.sin(lp.yaw);b=-Math.cos(lp.yaw)}const m=Math.hypot(a,b);lp.ddx=a/m;lp.ddz=b/m;beep(500)}}
if(T.jump){T.jump=0;if(lp.gr)lp.vy=10.5}
if(lp.dd>0){lp.dd-=dt;lp.vx=lp.ddx*18;lp.vz=lp.ddz*18}else steer(lp,dx*sp,dz*sp,dt,frz?25:11);
mv(lp,lp.vx,lp.vz,1,dt);lp.yaw=la(lp.yaw,lp.ty,Math.min(1,dt*14))}
function ai(p,dt,run,ch){let tx,tz,sp;
if(p.team=='C'){if(G.cd>0)return;let b=null,bs=1e9;for(const r of run){if(Math.abs(r.pos.z)>ZN+1)continue;const d=Math.hypot(r.pos.x-p.pos.x,r.pos.z-p.pos.z)+(G.tk[r.id]||0)*9;if(d<bs){bs=d;b=r}}
if(b){G.tk[b.id]=(G.tk[b.id]||0)+1;const d=Math.hypot(b.pos.x-p.pos.x,b.pos.z-p.pos.z),t=Math.min(.7,d/8);tx=b.pos.x+b.ex*t;tz=b.pos.z+b.ez*t}else{tx=0;tz=0}sp=6.6+p.jit*.5}
else{tz=p.tgt?ZN+6:-ZN-6;tx=p.pos.x+Math.sin(G.tm*.6+p.jit*9)*6;sp=6.5+p.jit*.5}
let vx=tx-p.pos.x,vz=tz-p.pos.z,l=Math.hypot(vx,vz)||1;vx/=l;vz/=l;
if(p.team=='R'){for(const c of ch){const ax=p.pos.x-c.pos.x,az=p.pos.z-c.pos.z,d=Math.hypot(ax,az)||1;if(d<16){const w=(16-d)/16*2.6;vx+=ax/d*w;vz+=az/d*w}}if(Math.abs(p.pos.x)>HW-5)vx-=Math.sign(p.pos.x)*.8}
l=Math.hypot(vx,vz)||1;vx/=l;vz/=l;if(p.sd>0){p.sd-=dt;const t=vx;vx=-vz*p.side;vz=t*p.side}
steer(p,vx*sp,vz*sp,dt,9);
if(mv(p,p.vx,p.vz,1,dt)){p.hh=(p.hh||0)+dt;if(p.gr&&R_()<.1)p.vy=10.5;if(p.hh>.5){p.hh=0;p.sd=.8;p.side=R_()<.5?1:-1}}else p.hh=0;
if(Math.hypot(p.vx,p.vz)>.5){p.ty=Math.atan2(-p.vx,-p.vz);p.yaw=la(p.yaw,p.ty,Math.min(1,dt*10))}}
function rules(dt){const pl=Object.values(G.players),run=pl.filter(p=>p.team=='R'&&!p.out),ch=pl.filter(p=>p.team=='C');G.tk={};
for(const p of pl)if(p.bot&&!p.out)ai(p,dt,run,ch);
if(G.cd>0)return;
for(const c of ch)for(const r of run)if(!r.out&&Math.abs(r.pos.z)<=ZN&&Math.abs(c.pos.y-r.pos.y)<1.6&&Math.hypot(c.pos.x-r.pos.x,c.pos.z-r.pos.z)<1.45){c.catches++;ragdoll(r,c)}
for(const r of run)if(!r.out&&(r.tgt==1&&r.pos.z>ZN||r.tgt==0&&r.pos.z<-ZN)){r.tgt^=1;r.cross++;G.cross++;if(r.id==G.lid){toast('Crossing complete!');beep(800)}}
if(G.cross>=G.need)fin('R',1);else if(!pl.some(p=>p.team=='R'&&!p.out)||G.T<=0)fin('C',1)}
function sendW(){if(!L)return;const ps={},st={},f=n=>+n.toFixed(2);for(const p of Object.values(G.players)){ps[p.id]=[f(p.pos.x),f(p.pos.y),f(p.pos.z),f(p.yaw)];st[p.id]=[p.out?1:0,p.cross,p.catches]}bc({t:'w',ps,st,cd:G.cd,T:G.T,cr:G.cross})}
function clientData(d){if(d.t=='lobby'){show('lobby');lobbyUI(d.l,'Lobby',0)}else if(d.t=='start')startGame(d.cfg,false);
else if(d.t=='end'&&G)fin(d.win,0);else if(d.t=='w'&&G&&!G.over){for(const id in d.ps){const p=G.players[id],a=d.ps[id];if(!p||id===G.lid)continue;p.tp.set(a[0],a[1],a[2]);p.ty=a[3]}
for(const id in d.st){const p=G.players[id],s=d.st[id];if(!p)continue;if(s[0]&&!p.out)ragdoll(p,null);p.cross=s[1];p.catches=s[2]}G.cd=d.cd;G.T=d.T;G.cross=d.cr}}
function fin(win,send){if(G.over)return;G.over=1;if(send)bc({t:'end',win});const lp=G.players[G.lid],won=lp.team==win,xp=20+(won?50:0)+lp.catches*10+lp.cross*15,co=10+(won?40:0)+lp.catches*5+lp.cross*8;
me.xp+=xp;me.coins+=co;me.m++;won?me.w++:me.l++;me.c+=lp.catches;me.x+=lp.cross;sv();beep(won?900:200);
$('rT').textContent=won?'🏆 Victory!':'💀 Defeat';$('rX').textContent=(win=='R'?'Runners':'Chasers')+' win • +'+xp+' XP • +'+co+' coins • Catches '+lp.catches+' • Crossings '+lp.cross;setTimeout(()=>{if(G&&G.over)show('res')},1500)}
function leave(){if(srch)srch.c=1;try{net.peer&&net.peer.destroy()}catch(e){}net={peer:null,hc:null};L=null;G=null;if(act){sc.remove(act);act=null}RG.length=0;menu()}
$('bBack').onclick=leave;$('bLeave').onclick=leave;
const hd=new THREE.Vector3(),sm=new THREE.Vector3();let smOk=0;
function update(dt){
for(let i=RG.length-1;i>=0;i--){ragStep(RG[i],dt);if(RG[i].t>8){RG[i].ps.forEach(m=>act.remove(m));RG.splice(i,1)}}
if(!G){smOk=0;return}const lp=G.players[G.lid],P=Object.values(G.players);
if(!G.over){G.tm+=dt;if(G.cd>0)G.cd-=dt;else G.T-=dt;if(!lp.out)local(lp,dt);if(G.host)rules(dt);
for(const p of P)if(p.id!==G.lid&&(!G.host||!p.bot)){p.pos.lerp(p.tp,Math.min(1,dt*12));p.yaw=la(p.yaw,p.ty,Math.min(1,dt*10))}
G.ns+=dt;if(G.ns>.09){G.ns=0;if(G.host)sendW();else if(net.hc&&net.hc.open&&!lp.out)net.hc.send({t:'s',p:[lp.pos.x,lp.pos.y,lp.pos.z],r:lp.yaw})}}
for(const p of P)if(!p.out)anim(p,dt);
if(lp.out&&lp.rt)hd.set(lp.rt.position.x,lp.rt.position.y+1,lp.rt.position.z);else hd.set(lp.pos.x,lp.pos.y+2.3,lp.pos.z);
if(!smOk){sm.copy(hd);smOk=1}sm.lerp(hd,Math.min(1,dt*18));dist+=(zt-dist)*Math.min(1,dt*8);const c=Math.cos(cp);
if(dist<.6){cam.position.copy(sm);cam.lookAt(sm.x-Math.sin(cy)*c,sm.y-Math.sin(cp),sm.z-Math.cos(cy)*c)}
else{cam.position.set(sm.x+Math.sin(cy)*c*dist,Math.max(.4,sm.y+Math.sin(cp)*dist),sm.z+Math.cos(cy)*c*dist);cam.lookAt(sm.x,sm.y+.3,sm.z)}
cam.fov+=((lp.spr?78:70)-cam.fov)*Math.min(1,dt*6);cam.updateProjectionMatrix();if(lp.obj)lp.obj.visible=dist>=.6;
const m=Math.max(0,Math.ceil(G.cd>0?G.cd:G.T));$('hT').textContent=G.cd>0?'Starts in '+m:Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
$('hI').textContent=(lp.team=='R'?'🏃 Runner: cross to the '+(lp.tgt?'gold':'blue')+' zone':'👹 Chaser: catch runners')+' • '+G.cross+'/'+G.need+(G.cd>0&&lp.team=='C'?' • frozen':'');
$('stam').style.width=lp.st+'%';$('bD').style.setProperty('--p',(1-lp.dc/4)*100+'%');
const x=$('mm').getContext('2d'),sx=60/(HW*2),sz=93/(HL*2),X=v=>(v+HW)*sx,Z=v=>(v+HL)*sz;x.clearRect(0,0,60,93);x.fillStyle='#3b82f666';x.fillRect(0,0,60,Z(-ZN));x.fillStyle='#f59e0b66';x.fillRect(0,Z(ZN),60,93-Z(ZN));
x.fillStyle='#9ca3af';for(const b of B)if(b.h<50)x.fillRect(X(b.x-b.w/2),Z(b.z-b.d/2),b.w*sx,b.d*sz);
for(const p of P){if(p.out)continue;x.fillStyle=p.id==G.lid?'#fff':p.team=='R'?'#60a5fa':'#f87171';x.beginPath();x.arc(X(p.pos.x),Z(p.pos.z),p.id==G.lid?3.5:2.3,0,7);x.fill()}}
let lt=performance.now();(function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-lt)/1000);lt=t;update(dt);rn.render(sc,cam)})(lt);
// ---------- lobby / multiplayer (PeerJS, no own server) ----------
const bc=m=>{if(L&&L.cn)L.cn.forEach(c=>c.open&&c.send(m))};
function lobbyUI(names,title,host){$('lT').textContent=title;$('lL').innerHTML=names.map(n=>'👤 '+n.replace(/[<>&]/g,'')).join('<br>');$('bStart').hidden=!host}
function newL(peer,code,find){const[a,b]=sz($('size').value);L={host:true,code,find,nR:a,nC:b,max:a+b,pref:$('role').value,theme:+$('theme').value,size:$('size').value,hu:[{id:peer?peer.id:'me',name:me.name}],cn:[],started:false}}
function lobbyHost(peer,code,find){net.peer=peer;newL(peer,code,find);
peer.on('connection',c=>{c.on('open',()=>{if(L&&(L.started||L.hu.length>=L.max)){c.send({t:'full'});setTimeout(()=>c.close(),400)}});c.on('data',d=>hostData(c,d));c.on('close',()=>drop(c.peer))});
show('lobby');hostUI()}
const hostUI=()=>lobbyUI(L.hu.map(h=>h.name),(L.find?'Online match':'Room code: '+L.code)+'  ('+L.hu.length+'/'+L.max+')',1);
function hostData(c,d){if(!L)return;if(d.t=='hello'&&!L.started&&L.hu.length<L.max&&!L.hu.some(h=>h.id==c.peer)){L.hu.push({id:c.peer,name:String(d.name).slice(0,14)});L.cn.push(c);hostUI();bc({t:'lobby',l:L.hu.map(h=>h.name)});if(L.find&&L.hu.length>=L.max)hostStart()}
else if(d.t=='s'&&G&&G.players[c.peer]&&!G.players[c.peer].out){const p=G.players[c.peer];p.tp.set(d.p[0],d.p[1],d.p[2]);p.ty=d.r}}
function drop(id){if(!L)return;L.hu=L.hu.filter(h=>h.id!=id);L.cn=L.cn.filter(c=>c.peer!=id);if(G&&G.players[id])G.players[id].bot=true;else if(!G&&!L.started){hostUI();bc({t:'lobby',l:L.hu.map(h=>h.name)})}}
function hostStart(){L.started=true;let pref=L.pref;if(pref=='X')pref=R_()<.5?'R':'C';const cnt={R:0,C:0},mx={R:L.nR,C:L.nC},pl=[];
L.hu.forEach((h,i)=>{let t;if(i==0)t=pref;else{const a=mx.R-cnt.R,b=mx.C-cnt.C;t=a>b?'R':b>a?'C':pl[0].team=='R'?'C':'R'}if(cnt[t]>=mx[t])t=t=='R'?'C':'R';cnt[t]++;pl.push({id:h.id,name:h.name,team:t,bot:false})});
for(const t of['R','C'])while(cnt[t]<mx[t]){cnt[t]++;pl.push({id:'b'+pl.length,name:'Bot '+pl.length,team:t,bot:true})}
const cfg={players:pl,seed:R_()*1e9|0,theme:L.theme,size:L.size};bc({t:'start',cfg});startGame(cfg,true)}
$('bStart').onclick=()=>L&&!L.started&&hostStart();
const tryHost=id=>new Promise(res=>{let dn=0;const p=new Peer(id),f=v=>{if(dn)return;dn=1;if(!v)try{p.destroy()}catch(e){}res(v)};p.on('open',()=>f(p));p.on('error',()=>f(0));setTimeout(()=>f(0),8000)});
const joinTo=id=>new Promise(res=>{let ok=0,dn=0;const pr=new Peer(),f=v=>{if(dn)return;dn=1;if(!v)try{pr.destroy()}catch(e){}res(v)};
pr.on('error',()=>f(0));pr.on('open',()=>{const c=pr.connect(id);c.on('open',()=>c.send({t:'hello',name:me.name}));
c.on('data',d=>{if(!ok){if(d.t=='lobby'){ok=1;net.peer=pr;net.hc=c;f(1)}else{if(d.t=='full')f(0);return}}clientData(d)});
c.on('close',()=>{if(ok&&!(G&&G.over)){alert('Host left the match');leave()}})});setTimeout(()=>f(0),8000)});
$('bFind').onclick=async()=>{show('lobby');srch={c:0};const s0=srch;lobbyUI([],'Searching for a real match…',0);const sz_=$('size').value;
for(let s=0;s<8;s++){if(s0.c)return;const id='hvq-'+sz_+'-'+s,h=await tryHost(id);if(s0.c){h&&h.destroy();return}if(h){lobbyHost(h,id,1);return}if(await joinTo(id))return}
if(!s0.c)lobbyUI([],'No match found. Leave and try again.',0)};
$('bCreate').onclick=async()=>{show('lobby');srch={c:0};const s0=srch;lobbyUI([],'Creating room…',0);const code=Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[R_()*32|0]).join(''),h=await tryHost('hvr-'+code);if(s0.c){h&&h.destroy();return}h?lobbyHost(h,code,0):lobbyUI([],'Could not reach server. Leave and retry.',0)};
$('bJoin').onclick=async()=>{const c=$('code').value.trim().toUpperCase();if(c.length<5)return;show('lobby');srch={c:0};const s0=srch;lobbyUI([],'Joining '+c+'…',0);if(!(await joinTo('hvr-'+c))&&!s0.c)lobbyUI([],'Room not found / full. Leave and retry.',0)};
$('bBots').onclick=()=>{newL(null,'',0);hostStart()};
// ---------- boot ----------
if(!(matchMedia('(pointer:coarse)').matches||'ontouchstart' in window))$('nomob').hidden=false;
if(db.s&&db.users[db.s])enter(db.s);else show('auth');
