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
const rn=new THREE.WebGLRenderer({canvas:$('c'),antialias:false,powerPreference:'low-power'}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.1,150);
sc.background=new THREE.Color(0x0b1220);sc.add(new THREE.HemisphereLight(0xffffff,0x556655,.95));const sun=new THREE.DirectionalLight(0xffffff,.6);sun.position.set(20,40,10);sc.add(sun);
function rs(){rn.setPixelRatio(Math.min(devicePixelRatio||1,db.set.q==2?2:1.1));rn.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',rs);rs();
const TH=[[0x5fa34a,0x8ecbf0],[0xeef3f8,0xbcd3e8],[0xd9b46a,0xf2d9a0],[0x2d4a2a,0x1b2a33]],lam=c=>new THREE.MeshLambertMaterial({color:c});
const rng=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
function buildMap(seed,th){if(world)sc.remove(world);world=new THREE.Group();sc.add(world);const[g,sk]=TH[th];sc.background=new THREE.Color(sk);sc.fog=new THREE.Fog(sk,30,105);
const gr=new THREE.Mesh(new THREE.PlaneGeometry(100,100),lam(g));gr.rotation.x=-Math.PI/2;world.add(gr);
[-1,1].forEach(s=>{const z=new THREE.Mesh(new THREE.PlaneGeometry(100,10),lam(s<0?0x3b82f6:0xf59e0b));z.rotation.x=-Math.PI/2;z.position.set(0,.03,s*40);world.add(z)});
B=[];const r=rng(seed),bc=[0x8a8a8a,0x9b7653,0x6b7280];
for(let i=0;i<34;i++){const x=(r()-.5)*84,z=(r()-.5)*64;
if(r()<.4){const t=new THREE.Mesh(new THREE.CylinderGeometry(.3,.4,2,6),lam(0x6b4423));t.position.set(x,1,z);const l=new THREE.Mesh(new THREE.ConeGeometry(1.6,4,6),lam(th==2?0x8a9a3a:th==1?0xdfeaf2:0x2f7a3a));l.position.set(x,4,z);world.add(t,l);B.push({x,z,w:1,d:1,h:50})}
else{const w=2+r()*4,d=2+r()*4,h=1+r()*3,b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),lam(bc[i%3]));b.position.set(x,h/2,z);world.add(b);B.push({x,z,w,d,h})}}}
// ---------- character with joints ----------
function box(w,h,d,c,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),lam(c));m.position.set(x,y,z);return m}
function label(t){const c=document.createElement('canvas');c.width=256;c.height=48;const x=c.getContext('2d');x.font='bold 30px sans-serif';x.textAlign='center';x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=5;x.strokeText(t,128,34);x.fillText(t,128,34);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));s.scale.set(3,.56,1);s.position.y=3.2;return s}
function mkChar(col,name){const g=new THREE.Group(),u=g.userData,sk=0xf1c27d,P=[];
const torso=box(1,1,.5,col,0,1.5,0),head=box(.6,.6,.6,sk,0,2.35,0);g.add(torso,head);
head.add(box(.1,.14,.02,0,-.12,.06,-.31),box(.1,.14,.02,0,.12,.06,-.31),box(.26,.05,.02,0,0,-.12,-.31));
const limb=(w,h,c,x,y)=>{const p=new THREE.Group();p.position.set(x,y,0);const m=box(w,h,.5,c,0,-h/2,0);p.add(m);g.add(p);P.push(m);return p};
u.lA=limb(.5,1,sk,-.75,2);u.rA=limb(.5,1,sk,.75,2);u.lL=limb(.48,1,0x374151,-.25,1);u.rL=limb(.48,1,0x374151,.25,1);u.parts=[torso,head,...P];
if(name)g.add(label(name));return g}
const RG=[];
function ragdoll(p){p.out=true;const o=p.obj;if(!o)return;o.userData.parts.forEach(m=>{const w=new THREE.Vector3(),q=new THREE.Quaternion();m.getWorldPosition(w);m.getWorldQuaternion(q);act.add(m);m.position.copy(w);m.quaternion.copy(q);
m.userData.v=new THREE.Vector3((R_()-.5)*7,4+R_()*4,(R_()-.5)*7);m.userData.w=new THREE.Vector3((R_()-.5)*14,0,(R_()-.5)*14);RG.push({m,t:0})});act.remove(o);p.obj=null;
if(G&&p.id==G.lid)toast('You were caught!');else beep(220)}
// ---------- physics ----------
function col(p){let h=0;for(const b of B){if(b.h<=p.pos.y+.5)continue;const cx=Math.max(b.x-b.w/2,Math.min(p.pos.x,b.x+b.w/2)),cz=Math.max(b.z-b.d/2,Math.min(p.pos.z,b.z+b.d/2));let dx=p.pos.x-cx,dz=p.pos.z-cz,d=Math.hypot(dx,dz);if(d<.5){if(d<1e-4){dx=1;dz=0;d=1}p.pos.x+=dx/d*(.5-d);p.pos.z+=dz/d*(.5-d);h=1}}return h}
function gy(p){let g=0;for(const b of B)if(b.h<=p.pos.y+.5&&Math.abs(p.pos.x-b.x)<b.w/2+.3&&Math.abs(p.pos.z-b.z)<b.d/2+.3)g=Math.max(g,b.h);return g}
function mv(p,dx,dz,s,dt){p.pos.x+=dx*s*dt;p.pos.z+=dz*s*dt;const h=col(p);p.vy-=28*dt;p.pos.y+=p.vy*dt;const g=gy(p);if(p.pos.y<=g){p.pos.y=g;p.vy=0;p.gr=true}else p.gr=false;p.pos.x=Math.max(-46,Math.min(46,p.pos.x));p.pos.z=Math.max(-46,Math.min(46,p.pos.z));return h}
function anim(p,dt){const o=p.obj;if(!o)return;o.position.copy(p.pos);o.rotation.y=p.yaw;const sp=Math.hypot(p.pos.x-p.last.x,p.pos.z-p.last.z)/Math.max(dt,.001);p.last.copy(p.pos);
const u=o.userData,air=p.pos.y>gy(p)+.12;p.ph+=Math.min(sp,14)*dt*1.5;const sw=Math.sin(p.ph)*.9*Math.min(1,sp/5);
u.lL.rotation.x=air?.5:sw;u.rL.rotation.x=air?-.5:-sw;u.lA.rotation.x=air?2.6:-sw;u.rA.rotation.x=air?2.6:sw}
// ---------- controls ----------
const T={jx:0,jy:0,j:null,l:null,spr:0,jump:0,dash:0};let cy=0,cp=.35,zt=7,dist=7;const jb=$('jb'),jk=$('jk');
addEventListener('touchstart',e=>{if(!G||G.over)return;for(const t of e.changedTouches){if(t.target.closest&&t.target.closest('.btn'))continue;
if(t.clientX<innerWidth*.45){if(T.j==null){T.j=t.identifier;T.ox=t.clientX;T.oy=t.clientY;jb.style.cssText=`display:block;left:${T.ox-50}px;top:${T.oy-50}px`}}
else if(T.l==null){T.l=t.identifier;T.lx=t.clientX;T.ly=t.clientY}}},{passive:false});
addEventListener('touchmove',e=>{if(!G||G.over)return;e.preventDefault();const S=db.set.sens*.006;for(const t of e.changedTouches){if(t.identifier===T.j){let vx=t.clientX-T.ox,vy=t.clientY-T.oy;const l=Math.hypot(vx,vy);if(l>50){vx*=50/l;vy*=50/l}T.jx=vx/50;T.jy=vy/50;jk.style.transform=`translate(${vx}px,${vy}px)`}
else if(t.identifier===T.l){cy-=(t.clientX-T.lx)*S;cp=Math.max(-1.2,Math.min(1.3,cp+(t.clientY-T.ly)*S));T.lx=t.clientX;T.ly=t.clientY}}},{passive:false});
const te=e=>{for(const t of e.changedTouches){if(t.identifier===T.j){T.j=null;T.jx=T.jy=0;jb.style.display='none';jk.style.transform=''}if(t.identifier===T.l)T.l=null}};addEventListener('touchend',te);addEventListener('touchcancel',te);
const bind=(id,dn,up)=>{const e=$(id);e.addEventListener('touchstart',x=>{x.preventDefault();x.stopPropagation();dn()},{passive:false});e.onclick=dn;if(up){e.addEventListener('touchend',up);e.addEventListener('touchcancel',up)}};
bind('bJ',()=>T.jump=1);bind('bD',()=>T.dash=1);bind('bS',()=>T.spr=1,()=>T.spr=0);bind('bZi',()=>zt=Math.max(0,zt-3.5));bind('bZo',()=>zt=Math.min(10,zt+3.5));bind('bX',()=>{if(confirm('Leave match?'))leave()});
// ---------- game ----------
function startGame(cfg,host){if(act)sc.remove(act);act=new THREE.Group();sc.add(act);RG.length=0;buildMap(cfg.seed,cfg.theme);const lid=net.peer?net.peer.id:'me',pl=cfg.players,tot={R:0,C:0},cnt={R:0,C:0};pl.forEach(d=>tot[d.team]++);
G={host,lid,players:{},cd:5,T:240,cross:0,need:3*Math.ceil(tot.R/2),over:0,ns:0};
pl.forEach(d=>{const t=d.team,i=cnt[t]++,n=tot[t],pos=new THREE.Vector3((n>1?i/(n-1)-.5:0)*70,0,t=='R'?-40:0);
const p={id:d.id,name:d.name,team:t,bot:d.bot,pos,tp:pos.clone(),last:pos.clone(),yaw:t=='R'?Math.PI:0,ty:t=='R'?Math.PI:0,vy:0,gr:1,out:false,cross:0,tgt:1,catches:0,ph:0,st:100,dc:0,dd:0,jit:R_()};
p.obj=mkChar(t=='R'?0x3b82f6:0xef4444,d.id===lid?null:d.name);act.add(p.obj);G.players[d.id]=p});
const lp=G.players[lid];cy=lp.team=='R'?Math.PI:0;cp=.35;zt=dist=7;show(null);$('hud').hidden=false;$('hMsg').textContent=''}
function local(lp,dt){const frz=G.cd>0&&lp.team=='C';let f=-T.jy,r=T.jx,l=Math.hypot(f,r),dx=0,dz=0;
if(l>.08&&!frz){if(l>1){f/=l;r/=l}dx=-Math.sin(cy)*f+Math.cos(cy)*r;dz=-Math.cos(cy)*f-Math.sin(cy)*r;lp.ty=Math.atan2(-dx,-dz)}
let sp=lp.team=='C'?7:6.5;if(T.spr&&lp.st>0&&l>.3){sp*=1.45;lp.st-=30*dt}else lp.st=Math.min(100,lp.st+14*dt);
lp.dc=Math.max(0,lp.dc-dt);if(T.dash){T.dash=0;if(lp.dc<=0&&!frz){lp.dc=4;lp.dd=.22;let a=dx,b=dz;if(!a&&!b){a=-Math.sin(lp.yaw);b=-Math.cos(lp.yaw)}const m=Math.hypot(a,b);lp.ddx=a/m;lp.ddz=b/m;beep(500)}}
if(T.jump){T.jump=0;if(lp.gr)lp.vy=10}
if(lp.dd>0){lp.dd-=dt;mv(lp,lp.ddx,lp.ddz,17,dt)}else mv(lp,dx,dz,sp,dt);lp.yaw=la(lp.yaw,lp.ty,Math.min(1,dt*14))}
function ai(p,dt,run,ch){let tx,tz,sp;if(p.team=='C'){if(G.cd>0)return;let b=null,bd=1e9;for(const r of run){const d=Math.hypot(r.pos.x-p.pos.x,r.pos.z-p.pos.z);if(d<bd){bd=d;b=r}}if(!b)return;tx=b.pos.x;tz=b.pos.z;sp=6.4+p.jit*.5}
else{tz=p.tgt?40:-40;tx=p.pos.x+Math.sin(G.T*.7+p.jit*9)*5;sp=6+p.jit*.4}
let vx=tx-p.pos.x,vz=tz-p.pos.z,l=Math.hypot(vx,vz)||1;vx/=l;vz/=l;
if(p.team=='R')for(const c of ch){const ax=p.pos.x-c.pos.x,az=p.pos.z-c.pos.z,d=Math.hypot(ax,az)||1;if(d<14){const w=(14-d)/14*2.2;vx+=ax/d*w;vz+=az/d*w}}
l=Math.hypot(vx,vz)||1;vx/=l;vz/=l;if(p.sd>0){p.sd-=dt;const t=vx;vx=-vz*p.side;vz=t*p.side}
if(mv(p,vx,vz,sp,dt)){p.hh=(p.hh||0)+dt;if(p.gr&&R_()<.1)p.vy=10;if(p.hh>.5){p.hh=0;p.sd=.8;p.side=R_()<.5?1:-1}}else p.hh=0;
p.ty=Math.atan2(-vx,-vz);p.yaw=la(p.yaw,p.ty,Math.min(1,dt*10))}
function rules(dt){const pl=Object.values(G.players),run=pl.filter(p=>p.team=='R'&&!p.out),ch=pl.filter(p=>p.team=='C');
for(const p of pl)if(p.bot&&!p.out)ai(p,dt,run,ch);
if(G.cd>0)return;
for(const c of ch)for(const r of run)if(!r.out&&Math.abs(c.pos.y-r.pos.y)<2&&Math.hypot(c.pos.x-r.pos.x,c.pos.z-r.pos.z)<1.3){c.catches++;ragdoll(r)}
for(const r of run)if(!r.out){const z=r.pos.z;if(r.tgt==1&&z>35||r.tgt==0&&z<-35){r.tgt^=1;r.cross++;G.cross++;beep(800)}}
if(G.cross>=G.need)fin('R',1);else if(!pl.some(p=>p.team=='R'&&!p.out)||G.T<=0)fin('C',1)}
function sendW(){if(!L)return;const ps={},st={},f=n=>+n.toFixed(2);for(const p of Object.values(G.players)){ps[p.id]=[f(p.pos.x),f(p.pos.y),f(p.pos.z),f(p.yaw)];st[p.id]=[p.out?1:0,p.cross,p.catches]}
bc({t:'w',ps,st,cd:G.cd,T:G.T,cr:G.cross})}
function clientData(d){if(d.t=='lobby'){show('lobby');lobbyUI(d.l,'Lobby',0)}else if(d.t=='start')startGame(d.cfg,false);
else if(d.t=='end')fin(d.win,0);else if(d.t=='w'&&G&&!G.over){for(const id in d.ps){const p=G.players[id],a=d.ps[id];if(!p||id===G.lid)continue;p.tp.set(a[0],a[1],a[2]);p.ty=a[3]}
for(const id in d.st){const p=G.players[id],s=d.st[id];if(!p)continue;if(s[0]&&!p.out)ragdoll(p);p.cross=s[1];p.catches=s[2]}G.cd=d.cd;G.T=d.T;G.cross=d.cr}}
function fin(win,send){if(G.over)return;G.over=1;if(send)bc({t:'end',win});const lp=G.players[G.lid],won=lp.team==win,xp=20+(won?50:0)+lp.catches*10+lp.cross*15,co=10+(won?40:0)+lp.catches*5+lp.cross*8;
me.xp+=xp;me.coins+=co;me.m++;won?me.w++:me.l++;me.c+=lp.catches;me.x+=lp.cross;sv();beep(won?900:200);
$('rT').textContent=won?'🏆 Victory!':'💀 Defeat';$('rX').textContent=(win=='R'?'Runners':'Chasers')+' win • +'+xp+' XP • +'+co+' coins • Catches '+lp.catches+' • Crossings '+lp.cross;setTimeout(()=>{if(G&&G.over)show('res')},1200)}
function leave(){if(srch)srch.c=1;try{net.peer&&net.peer.destroy()}catch(e){}net={peer:null,hc:null};L=null;G=null;if(act){sc.remove(act);act=null}RG.length=0;menu()}
$('bBack').onclick=leave;$('bLeave').onclick=leave;
function update(dt){
for(let i=RG.length-1;i>=0;i--){const g=RG[i],m=g.m,v=m.userData.v,w=m.userData.w;g.t+=dt;v.y-=25*dt;m.position.addScaledVector(v,dt);m.rotation.x+=w.x*dt;m.rotation.z+=w.z*dt;if(m.position.y<.3){m.position.y=.3;v.y=Math.abs(v.y)*.35;v.x*=.7;v.z*=.7;w.multiplyScalar(.6)}if(g.t>8){act.remove(m);RG.splice(i,1)}}
if(!G)return;const lp=G.players[G.lid],P=Object.values(G.players);
if(!G.over){if(G.cd>0)G.cd-=dt;else G.T-=dt;if(!lp.out)local(lp,dt);if(G.host)rules(dt);
for(const p of P)if(p.id!==G.lid&&(!G.host||!p.bot)){p.pos.lerp(p.tp,Math.min(1,dt*12));p.yaw=la(p.yaw,p.ty,Math.min(1,dt*10))}
G.ns+=dt;if(G.ns>.09){G.ns=0;if(G.host)sendW();else if(net.hc&&net.hc.open)net.hc.send({t:'s',p:[lp.pos.x,lp.pos.y,lp.pos.z],r:lp.yaw})}}
for(const p of P)if(!p.out)anim(p,dt);
dist+=(zt-dist)*Math.min(1,dt*8);const h=new THREE.Vector3(lp.pos.x,lp.pos.y+2.3,lp.pos.z),cc=Math.cos(cp);
if(dist<.6){cam.position.copy(h);cam.lookAt(h.x-Math.sin(cy)*cc,h.y-Math.sin(cp),h.z-Math.cos(cy)*cc)}
else{cam.position.set(h.x+Math.sin(cy)*cc*dist,Math.max(.3,h.y+Math.sin(cp)*dist),h.z+Math.cos(cy)*cc*dist);cam.lookAt(h.x,h.y+.3,h.z)}
if(lp.obj)lp.obj.visible=dist>=.6;
const m=Math.max(0,Math.ceil(G.cd>0?G.cd:G.T));$('hT').textContent=G.cd>0?'Starts in '+m:Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
$('hI').textContent=(lp.team=='R'?'🏃 Runner':'👹 Chaser')+' • Crossings '+G.cross+'/'+G.need+(G.cd>0&&lp.team=='C'?' • frozen':'');$('stam').style.width=lp.st+'%';
const x=$('mm').getContext('2d');x.clearRect(0,0,90,90);x.fillStyle='#3b82f655';x.fillRect(0,0,90,9);x.fillStyle='#f59e0b55';x.fillRect(0,81,90,9);
for(const p of P){if(p.out)continue;x.fillStyle=p.id==G.lid?'#fff':p.team=='R'?'#60a5fa':'#f87171';x.beginPath();x.arc((p.pos.x+46)/92*90,(p.pos.z+46)/92*90,p.id==G.lid?4:2.5,0,7);x.fill()}}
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
