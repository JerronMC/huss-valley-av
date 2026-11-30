const PCFG={config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'turn:openrelay.metered.ca:80',username:'openrelayproject',credential:'openrelayproject'},{urls:'turn:openrelay.metered.ca:443',username:'openrelayproject',credential:'openrelayproject'},{urls:'turn:openrelay.metered.ca:443?transport=tcp',username:'openrelayproject',credential:'openrelayproject'}]}};
'use strict';
// ===== HUSS VALLEY v3 - 3D world, gameplay, match networking =====
let me=null,G=null,L=null,net={peer:null,hc:null},srch=null,act=null,world=null,dg=null,lobbyG=null,lobbyOn=false,demo=[],worldTh=0,evn='none',paused=false,sl=!!db.set.sl;
const HW=36,HL=70,ZN=54,angL=(a,b,t)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*t};
const sz=s=>{const[a,b]=s.split('v').map(Number);return a==1&&b==10?[10,1]:[a,b]};
// ---------- renderer ----------
const rn=new THREE.WebGLRenderer({canvas:$('c'),antialias:false}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.1,400);
const hemi=new THREE.HemisphereLight(0xffffff,0x667766,.95),sun=new THREE.DirectionalLight(0xffffff,.65);sun.position.set(30,60,20);sc.add(hemi,sun);
function rs(){rn.setPixelRatio(Math.min(devicePixelRatio||1,db.set.q==2?2:1.15)*((db.set.x7&&db.set.x7.rsc)||1));rn.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',rs);rs();
const TH=[{n:'Realistic Meadow',g:0x4f7a35,a:0x5e8c3f,s:0x9ec8ea,b:0xd9d4c7,dc:'trees',real:1},{n:'Valley',g:0x6dbb4f,a:0x7ccb5e,s:0x8ecbf0,b:0x9a6a36,dc:'trees'},{n:'Snow Mountain',g:0xe8eff7,a:0xf4f8fc,s:0xbcd3e8,b:0x6fa8dc,dc:'peaks'},{n:'Desert',g:0xe0be72,a:0xeacd88,s:0xf2d9a0,b:0xb08a5a,dc:'dunes'},{n:'Dark Forest',g:0x2f5a2c,a:0x38683a,s:0x1d2b36,b:0x4a4f57,dc:'trees',dark:1},
{n:'Neon City',g:0x151827,a:0x1b1f36,s:0x0a0d1f,b:0x22d3ee,dc:'towers',dark:1},{n:'Lava Field',g:0x2a1612,a:0x3a1c14,s:0x4a1a10,b:0xf97316,dc:'peaks',dark:1},{n:'Beach',g:0xf0dca0,a:0xf5e6b0,s:0x8fd4f5,b:0xffffff,dc:'palms'},{n:'Ice Arena',g:0xcdeaf5,a:0xe0f4fb,s:0xb7e3f5,b:0x7dd3fc,dc:'crystals'},{n:'Space Station',g:0x1e2433,a:0x273047,s:0x05060f,b:0x94a3b8,dc:'crystals',dark:1}];
const lam=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})),bas=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:c},o||{})),rng=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296,cs=n=>'#'+new THREE.Color(n).getHexString();
function tex(c,real){const k=document.createElement('canvas');k.width=k.height=128;const x=k.getContext('2d');x.fillStyle=cs(c);x.fillRect(0,0,128,128);
if(real){const b=new THREE.Color(c);for(let i=0;i<2600;i++){const h=b.clone().offsetHSL((R_()-.5)*.04,(R_()-.5)*.1,(R_()-.5)*.14);x.strokeStyle=cs(h.getHex());x.lineWidth=1+R_();const a=R_()*128,y=R_()*128;x.beginPath();x.moveTo(a,y);x.lineTo(a+(R_()-.5)*4,y-2-R_()*5);x.stroke()}}
else for(let i=0;i<120;i++){x.fillStyle=R_()<.5?'rgba(255,255,255,.06)':'rgba(0,0,0,.06)';x.fillRect(R_()*128|0,R_()*128|0,5,5)}
const t=new THREE.CanvasTexture(k);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(300,300);t.anisotropy=4;return t}
function arenaTex(T_){const S=5,W=HW*2*S,H=HL*2*S,k=document.createElement('canvas');k.width=W;k.height=H;const x=k.getContext('2d'),X=v=>(v+HW)*S,Z=v=>(v+HL)*S;
x.fillStyle=cs(T_.a);x.fillRect(0,0,W,H);for(let i=0;i<(T_.real?2500:500);i++){x.fillStyle=R_()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)';x.fillRect(R_()*W,R_()*H,3+R_()*10,3+R_()*10)}
x.fillStyle='rgba(59,130,246,.5)';x.fillRect(0,0,W,Z(-ZN));x.fillStyle='rgba(245,158,11,.5)';x.fillRect(0,Z(ZN),W,H-Z(ZN));
x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=3;x.setLineDash([22,18]);for(let i=1;i<6;i++){x.beginPath();x.moveTo(X(-HW+i*HW/3),Z(-ZN));x.lineTo(X(-HW+i*HW/3),Z(ZN));x.stroke()}
x.setLineDash([]);x.lineWidth=5;x.strokeStyle='#fff';x.strokeRect(6,6,W-12,H-12);[0].forEach(()=>{x.beginPath();x.moveTo(0,Z(0));x.lineTo(W,Z(0));x.lineWidth=3;x.stroke();x.beginPath();x.arc(X(0),Z(0),12*S,0,7);x.stroke()});
for(const s of[-1,1]){x.lineWidth=6;x.beginPath();x.moveTo(0,Z(s*ZN));x.lineTo(W,Z(s*ZN));x.stroke()}
const cw=S*2;for(let i=0;i<W/cw;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#111':'#fff';x.fillRect(i*cw,Z(ZN)-cw+j*cw,cw,cw)}
x.fillStyle='rgba(255,255,255,.35)';x.font='bold 54px sans-serif';x.textAlign='center';x.fillText('START',W/2,Z(-HL)+70);x.fillText('FINISH',W/2,Z(HL)-40);return new THREE.CanvasTexture(k)}
function inst(geo,mat,it){const m=new THREE.InstancedMesh(geo,mat,it.length),d=new THREE.Object3D(),c=new THREE.Color();it.forEach((q,i)=>{d.position.set(q[0],q[1],q[2]);d.scale.set(q[3],q[4],q[5]);d.updateMatrix();m.setMatrixAt(i,d.matrix);c.setHex(q[6]);m.setColorAt(i,c)});return m}
function buildMap(th){if(world)sc.remove(world);world=new THREE.Group();sc.add(world);const T_=TH[th],r=rng(7+th*13);worldTh=th;
const gr=new THREE.Mesh(new THREE.PlaneGeometry(1200,1200),new THREE.MeshLambertMaterial({map:tex(T_.g,T_.real)}));gr.rotation.x=-Math.PI/2;gr.position.y=-.03;world.add(gr);
const ar=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,HL*2),new THREE.MeshLambertMaterial({map:arenaTex(T_)}));ar.rotation.x=-Math.PI/2;ar.position.y=.02;world.add(ar);
const bm=lam(T_.b),gl=bas(T_.dark?T_.b:0xffffff);[[HW*2+1,.7,0,-HL],[HW*2+1,.7,0,HL]].forEach(q=>{const w=new THREE.Mesh(new THREE.BoxGeometry(q[0],1.3,q[1]),bm);w.position.set(q[2],.65,q[3]);world.add(w);const s=new THREE.Mesh(new THREE.BoxGeometry(q[0],.12,.9),gl);s.position.set(q[2],1.33,q[3]);world.add(s)});
[-HW,HW].forEach(x=>{const w=new THREE.Mesh(new THREE.BoxGeometry(.7,1.3,HL*2),bm);w.position.set(x,.65,0);world.add(w);const s=new THREE.Mesh(new THREE.BoxGeometry(.9,.12,HL*2),gl);s.position.set(x,1.33,0);world.add(s)});
[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(q=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.7,.8,3.4,10),bm);p.position.set(q[0]*HW,1.7,q[1]*HL);world.add(p);const o=new THREE.Mesh(new THREE.SphereGeometry(.65,10,8),bas(q[1]<0?0x3b82f6:0xf59e0b));o.position.set(q[0]*HW,3.6,q[1]*HL);world.add(o)});
const out=()=>{for(;;){const a=r()*7,d=60+r()*170,x=Math.cos(a)*d*.9,z=Math.sin(a)*d*1.25;if(Math.abs(x)>HW+9||Math.abs(z)>HL+9)return[x,z]}};let it=[];
if(T_.dc=='trees'){const tr=[],l1=[],l2=[];for(let i=0;i<110;i++){const[x,z]=out(),s=.9+r()*.9,cl=new THREE.Color(T_.dark?0x1f5a2c:0x2f9a46).offsetHSL((r()-.5)*.05,0,(r()-.5)*.1).getHex();tr.push([x,1.2*s,z,s,s,s,0x6b4423]);l1.push([x,3.7*s,z,s,s,s,cl]);l2.push([x,5.4*s,z,s,s,s,cl])}
world.add(inst(new THREE.CylinderGeometry(.3,.45,2.4,6),lam(0xffffff),tr),inst(new THREE.ConeGeometry(1.9,3.2,7),lam(0xffffff),l1),inst(new THREE.ConeGeometry(1.4,2.8,7),lam(0xffffff),l2))}
else if(T_.dc=='peaks'){for(let i=0;i<30;i++){const[x,z]=out(),h=30+r()*50;it.push([x,h/2-2,z,1+r()*.6,h/10,1+r()*.6,th==6?0x4a2a22:0xdfe9f3])}world.add(inst(new THREE.ConeGeometry(10,10,6),lam(0xffffff,{flatShading:true}),it))}
else if(T_.dc=='dunes'){for(let i=0;i<30;i++){const[x,z]=out();it.push([x,-2,z,18+r()*20,5+r()*6,18+r()*20,0xd8b066])}world.add(inst(new THREE.SphereGeometry(1,10,6),lam(0xffffff),it))}
else if(T_.dc=='towers'){for(let i=0;i<70;i++){const[x,z]=out(),h=14+r()*60;it.push([x,h/2,z,6+r()*6,h,6+r()*6,[0x1e293b,0x22d3ee,0xf0abfc,0x312e81][r()*4|0]])}world.add(inst(new THREE.BoxGeometry(1,1,1),lam(0xffffff),it))}
else if(T_.dc=='palms'){const a=[],b=[];for(let i=0;i<60;i++){const[x,z]=out();a.push([x,4,z,1,1,1,0x8a5a2b]);b.push([x,8.4,z,1,1,1,0x2fb344])}world.add(inst(new THREE.CylinderGeometry(.35,.5,8,6),lam(0xffffff),a),inst(new THREE.SphereGeometry(3,8,5),lam(0xffffff),b.map(q=>{q[4]=.35;return q})))}
else{for(let i=0;i<50;i++){const[x,z]=out(),h=8+r()*30;it.push([x,h/2,z,1+r()*1.5,h/6,1+r()*1.5,[0x7dd3fc,0xc4b5fd,0x93c5fd][r()*3|0]])}world.add(inst(new THREE.OctahedronGeometry(3),lam(0xffffff,{flatShading:true}),it))}
if(T_.dark){const p=[];for(let i=0;i<320;i++){const a=r()*6.28,e=r()*1.4+.1;p.push(Math.cos(a)*300*Math.cos(e),Math.sin(e)*300,Math.sin(a)*300*Math.cos(e))}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));world.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.6,fog:false})))}
else for(let i=0;i<10;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(18+r()*14,4,10+r()*8),bas(0xffffff,{transparent:true,opacity:.8,fog:false}));c.position.set((r()-.5)*420,95+r()*30,(r()-.5)*420);world.add(c)}
setEvent(evn)}
// ---------- weather / events ----------
const rainG=new THREE.BufferGeometry(),rp=[];for(let i=0;i<500;i++){const x=(R_()-.5)*70,y=R_()*40,z=(R_()-.5)*70;rp.push(x,y,z,x-.15,y-1.4,z)}rainG.setAttribute('position',new THREE.Float32BufferAttribute(rp,3));
const rainL=new THREE.LineSegments(rainG,new THREE.LineBasicMaterial({color:0x9ec5ff,transparent:true,opacity:.6})),snG=new THREE.BufferGeometry(),sp_=[];for(let i=0;i<500;i++)sp_.push((R_()-.5)*70,R_()*40,(R_()-.5)*70);snG.setAttribute('position',new THREE.Float32BufferAttribute(sp_,3));
const snowP=new THREE.Points(snG,new THREE.PointsMaterial({color:0xffffff,size:.35}));rainL.visible=snowP.visible=false;rainL.frustumCulled=snowP.frustumCulled=false;sc.add(rainL,snowP);
let flash=0;function setEvent(e){evn=e;const T_=TH[worldTh];let sky=T_.s,fog=80,li=T_.dark?.6:.95,hc=0xffffff;
if(e=='rain'||e=='storm'){sky=0x6b7686;fog=45;li*=.7}if(e=='radioactive'){sky=0x2e4a1c;hc=0xb6ff4a;fog=45;li*=.85}if(e=='night'){sky=0x070b1f;fog=38;li=.32}if(e=='blood'){sky=0x2a0508;hc=0xff5050;fog=42;li=.34}if(e=='snow'){sky=0xdde7f0;fog=50}
sc.background=new THREE.Color(sky);sc.fog=new THREE.Fog(sky,fog*.25,fog*3.5);hemi.intensity=li;hemi.color.setHex(hc);sun.intensity=li*.7;rainL.visible=e=='rain'||e=='storm';snowP.visible=e=='snow'||e=='radioactive';snowP.material.color.setHex(e=='radioactive'?0x9dff3a:0xffffff);
const b=$('evb');if(b){b.hidden=e=='none'||!G;b.textContent=e=='blood'?'BLOOD NIGHT':e.toUpperCase()}}
function wx(dt){if(rainL.visible){const p=rainG.attributes.position;for(let i=0;i<p.count;i+=2){let y=p.getY(i)-38*dt;if(y<0)y+=40;p.setY(i,y);p.setY(i+1,y-1.4)}p.needsUpdate=true;rainL.position.set(cam.position.x,cam.position.y-8,cam.position.z)}
if(snowP.visible){const p=snG.attributes.position,s=evn=='snow'?4:-1.5;for(let i=0;i<p.count;i++){let y=p.getY(i)-s*dt;if(y<0)y+=40;if(y>40)y-=40;p.setY(i,y)}p.needsUpdate=true;snowP.position.set(cam.position.x,cam.position.y-8,cam.position.z)}
if(evn=='storm'){if(R_()<.006)flash=.25;flash=Math.max(0,flash-dt);hemi.intensity=.6+flash*5}if(evn=='radioactive')hemi.intensity=.7+Math.sin(performance.now()/350)*.15}
// ---------- rounded character ----------
const GC={};function rb(w,h,d,r){const k=[w,h,d,r]+'';if(GC[k])return GC[k];const g=new THREE.BoxGeometry(w,h,d,8,8,8),p=g.attributes.position,v=new THREE.Vector3(),c=new THREE.Vector3(),a=w/2-r,b=h/2-r,e=d/2-r;
for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);c.set(Math.max(-a,Math.min(a,v.x)),Math.max(-b,Math.min(b,v.y)),Math.max(-e,Math.min(e,v.z)));v.sub(c);if(v.lengthSq()>1e-9)v.setLength(r);v.add(c);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return GC[k]=g}
const MC={};const mt=c=>MC[c]||(MC[c]=lam(c));
function bx(w,h,d,r,c,x,y,z){const m=new THREE.Mesh(rb(w,h,d,r),mt(c));m.position.set(x,y,z);return m}
function label(t,vip){const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');x.font='bold 54px sans-serif';x.textAlign='center';x.fillStyle=vip?'#fde047':'#fff';x.strokeStyle='#000';x.lineWidth=9;x.strokeText(t,256,66);x.fillText(t,256,66);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));s.scale.set(3.4,.64,1);s.position.y=3.7;return s}
let FT=null;function face(){if(FT)return FT;const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d');x.fillStyle='#111';[21,43].forEach(e=>{x.beginPath();x.ellipse(e,28,4,7,0,0,7);x.fill()});x.lineWidth=5;x.lineCap='round';x.strokeStyle='#111';x.beginPath();x.arc(32,36,14,.2*Math.PI,.8*Math.PI);x.stroke();return FT=new THREE.CanvasTexture(k)}
const SHG=new THREE.CircleGeometry(.8,14),SHM=bas(0,{transparent:true,opacity:.3,depthWrite:false}),FM=bas(0xffffff,{map:null,transparent:true});
function mkChar(col,name,av,vip){av=av||{sk:0,sh:0,hat:0,au:0};const g=new THREE.Group(),u=g.userData,sk=SK[av.sk]||SK[0],sh=SH[av.sh]||SH[0];g.rotation.order='YXZ';
g.add(bx(1.15,1.1,.62,.3,col,0,1.55,0));const head=bx(.82,.8,.8,.3,sk,0,2.55,0);g.add(head);const fm=new THREE.Mesh(new THREE.PlaneGeometry(.78,.78),new THREE.MeshBasicMaterial({map:face(),transparent:true}));fm.position.z=-.41;fm.rotation.y=Math.PI;head.add(fm);
const limb=(w,h,c,x,y,c2,sp)=>{const p=new THREE.Group();p.position.set(x,y,0);p.add(bx(w,h*sp+.05,.5,.2,c,0,-h*sp/2,0));p.add(bx(w,h*(1-sp)+.05,.5,.2,c2,0,-h*sp-h*(1-sp)/2,0));g.add(p);return p};
u.lA=limb(.5,1.05,sh,-.82,2.0,sk,.5);u.rA=limb(.5,1.05,sh,.82,2.0,sk,.5);u.lL=limb(.53,1,0x3a4256,-.28,1,0xf1f5f9,.8);u.rL=limb(.53,1,0x3a4256,.28,1,0xf1f5f9,.8);
const kn=new THREE.Group();kn.add(bx(.1,.8,.24,.04,0xd1d5db,0,-1.5,0),bx(.14,.28,.3,.05,0x7c2d12,0,-1.05,0));u.rA.add(kn);kn.visible=false;u.kn=kn;
const H=av.hat;if(H==1){head.add(bx(.9,.24,.9,.11,0xef4444,0,.46,0),bx(.7,.06,.5,.03,0xb91c1c,0,.37,-.6))}else if(H==2){[-1,1].forEach(s=>{const c=new THREE.Mesh(new THREE.ConeGeometry(.13,.55,8),mt(0xe5e7eb));c.position.set(s*.34,.6,0);c.rotation.z=-s*.4;head.add(c)})}
else if(H==3){const c=new THREE.Mesh(new THREE.CylinderGeometry(.34,.42,.32,5),mt(0xfacc15));c.position.y=.55;head.add(c);for(let i=0;i<5;i++){const s=new THREE.Mesh(new THREE.ConeGeometry(.08,.2,6),mt(0xfacc15)),a=i/5*6.28;s.position.set(Math.cos(a)*.38,.78,Math.sin(a)*.38);head.add(s)}}
else if(H==4){const t=new THREE.Mesh(new THREE.TorusGeometry(.4,.05,6,18),bas(0xfde047));t.rotation.x=Math.PI/2;t.position.y=.78;head.add(t)}else if(H==5){const c=new THREE.Mesh(new THREE.ConeGeometry(.5,.95,10),mt(0x7c3aed));c.position.y=.85;const b=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,.06,14),mt(0x5b21b6));b.position.y=.42;head.add(c,b)}
if(av.au){const a=new THREE.Mesh(new THREE.RingGeometry(.95,1.2,28),bas(av.au>0?(AU[av.au]):0xff0000,{side:2,transparent:true,opacity:.85}));a.rotation.x=-Math.PI/2;a.position.y=.05;g.add(a);u.au=a;u.rb=av.au<0}
if(name)g.add(label(name,vip));return g}
// ---------- poses / animation ----------
function anim(p,dt){const o=p.obj;if(!o)return;const u=o.userData,ds=Math.max(dt,.001),dx=p.pos.x-p.last.x,dz=p.pos.z-p.last.z,sp=Math.hypot(dx,dz)/ds,tm=G?G.tm:performance.now()/1000;p.last.copy(p.pos);p.sp+=(sp-p.sp)*Math.min(1,dt*10);p.ph+=Math.min(p.sp,18)*dt*1.05;
const k=Math.min(1,p.sp/4),sw=Math.sin(p.ph)*k*1.0,id=Math.sin(tm*2+p.jit*6)*.06,ps=p.fl>0?18:(p.ps||0),t=p.pt||0;let a1=0,a2=0,l1=0,l2=0,pit=0,yo=0,scy=1,tw=0;
if(p.k=='d'){pit=1.5;yo=.38;a1=.5;a2=-.3;l1=.2;l2=-.1}
else if(ps==1){pit=-.85;a1=-1.4;a2=-1.2;l1=Math.sin(p.ph*2.4);l2=-l1;yo=.05}
else if(ps==2){scy=.68;pit=-.55;a1=a2=1.1;l1=.5;l2=-.5}
else if(ps==3){pit=1.25;yo=.42;a1=-2.4;a2=-2.2;l1=.1;l2=.1}
else if(ps==4){pit=.5*(1-Math.min(1,t/.14));scy=.8+.2*Math.min(1,t/.14);a1=a2=-.6;l1=sw;l2=-sw}
else if(ps==5){const q=Math.min(1,t/.3);a2=2.9-q*2.7;a1=-.8;pit=-.25*q;tw=-.5*(1-q);l1=sw*.6;l2=-sw*.6}
else if(ps==6){a2=1.55;a1=-.7+sw*.3;pit=-.5;l1=sw*1.2;l2=-sw*1.2;yo=0}
else if(ps==7){a2=2.9+Math.sin(tm*14)*.45;a1=-sw*.5;l1=sw;l2=-sw}
else if(ps==8){yo=Math.abs(Math.sin(tm*9))*.35;a1=Math.sin(tm*9)*1.5+1;a2=-Math.sin(tm*9)*1.5+1;tw=tm*5;l1=Math.sin(tm*9)*.6;l2=-l1}
else if(ps==9){yo=Math.abs(Math.sin(tm*7))*.4;a1=a2=2.8}
else if(ps==17){const q=Math.sin(Math.min(1,t/.26)*Math.PI);tw=.9*(p.js||1)*q;pit=-.25*q;scy=1-.08*q;a1=1.3;a2=-.5;l1=sw;l2=-sw;yo=0}
else if(ps==18){const q=p.fl>0&&p.fl<.3?p.fl/.3:Math.min(1,t/.18);pit=-1.4*q;yo=.12*q;a1=a2=2.4;l1=l2=.3}
else if(ps==10){a1=a2=1.3+Math.sin(tm*8)*.15;yo=Math.abs(Math.sin(tm*4))*.08;scy=1.02}
else if(ps==11){tw=tm*12;a1=a2=2.5;yo=.05}
else if(ps==12){yo=Math.abs(Math.sin(tm*6))*.9;a1=a2=2.9;l1=-.4;l2=.4}
else if(ps==13){a1=a2=1.4+Math.sin(tm*16)*.4;pit=-.1}
else if(ps==14){a2=2.9;a1=-.2;pit=-.05}
else if(ps==15){pit=Math.sin(tm*14)*.18;a1=a2=1.0+Math.sin(tm*14)*.3;yo=Math.abs(Math.sin(tm*14))*.05}
else if(ps==16){yo=Math.abs(Math.sin(tm*10))*.1;a1=Math.sin(tm*10)*1.3+.6;a2=-Math.sin(tm*10)*1.3+.6;l1=Math.sin(tm*10)*.5;l2=-l1;tw=Math.sin(tm*5)*.5}
else if(p.k=='f'&&p.sp<1.5){a1=a2=2.6+Math.sin(tm*6+p.jit*5)*.3;yo=Math.abs(Math.sin(tm*5+p.jit*5))*.12}
else{pit=-Math.min(.4,p.sp*.032);if(p.sp>.6){l1=sw;l2=-sw;a1=-sw*1.05;a2=sw*1.05;yo=Math.abs(Math.sin(p.ph))*.09}else{a1=id;a2=-id;yo=Math.sin(tm*2+p.jit*6)*.012;scy=1+Math.sin(tm*2+p.jit*6)*.008}}
o.position.set(p.pos.x,yo,p.pos.z);o.rotation.y=p.yaw+tw;o.rotation.x=pit;o.scale.y=scy;u.lL.rotation.x=l1;u.rL.rotation.x=l2;u.lA.rotation.x=a1;u.rA.rotation.x=a2;u.kn.visible=p.team=='C';
if(u.rb&&u.au)u.au.material.color.setHSL((tm*.4)%1,1,.6);if(p.sh){p.sh.position.set(p.pos.x,.06,p.pos.z);p.sh.visible=p.k!='d'}}
// ---------- movement ----------
function mv(p,vx,vz,dt){p.pos.x+=vx*dt;p.pos.z+=vz*dt;const mx=HW-.8;p.pos.x=Math.max(-mx,Math.min(mx,p.pos.x));
if(p.team=='C')p.pos.z=Math.max(-ZN+.6,Math.min(ZN-.6,p.pos.z));else if(p.k=='f')p.pos.z=Math.max(ZN+.8,Math.min(HL-.8,p.pos.z));else p.pos.z=Math.max(-HL+.8,Math.min(HL-.8,p.pos.z))}
const steer=(p,tx,tz,dt,k)=>{p.vx+=(tx-p.vx)*Math.min(1,dt*k);p.vz+=(tz-p.vz)*Math.min(1,dt*k)};
const cmul=p=>(p.prem?.85:1)*(p.id==G.lid&&me&&me.up?1-(me.up.dc||0)*.02:1),Mo=()=>G.M;let PING=0;const hbm=()=>{let r=PING;if(L&&L.host)for(const c of L.cn)r=Math.max(r,c.rtt||0);return 1+Math.min(.1,r/1500)};const CDX=(p,b)=>p.id==G.lid&&!G.spec?((db.set.x7&&db.set.x7.abcd!=null)?+db.set.x7.abcd:.5):b*cmul(p);const BDM=()=>[.94,1,1.08][(db.set.bd||2)-1]||1;
function hit5(c,s,f){c.stn=Math.max(c.stn,s);if(f){c.fl=f;c.pt=0}c.vx*=.1;c.vz*=.1;if(G.host&&L&&!c.bot&&c.id!=G.lid){const cn=L.cn.find(x=>x.peer==c.id);if(cn&&cn.open)cn.send({t:'stun',d:s,f})}if(c.id==G.lid)CM.sh=.6}
function nearC(p,r){let b=null,bd=r;for(const c of Object.values(G.players))if(c.team=='C'&&c.k=='a'){const d=Math.hypot(c.pos.x-p.pos.x,c.pos.z-p.pos.z);if(d<bd){bd=d;b=c}}return b}
function sideDir(p){const c=nearC(p,8);let ax,az;if(c){ax=p.pos.x-c.pos.x;az=p.pos.z-c.pos.z}else{ax=Math.sin(p.yaw);az=Math.cos(p.yaw)}const l=Math.hypot(ax,az)||1,px=az/l,pz=-ax/l,s=(px*-p.pos.x>=0)?1:-1;let d={dx:px*s,dz:pz*s};
if(p.id==G.lid&&Math.abs(T.jx)>.3){const q=Math.sign(T.jx);d={dx:Math.cos(cy)*q,dz:-Math.sin(cy)*q}}p.js=d.dx*Math.cos(p.yaw)-d.dz*Math.sin(p.yaw)>=0?1:-1;return d}
function jukeFx(p){for(const c of Object.values(G.players)){if(c.team!='C'||c.k!='a')continue;const d=Math.hypot(c.pos.x-p.pos.x,c.pos.z-p.pos.z);if(d>3.2)continue;
if(c.atk>0||c.cth>0){c.atk=0;c.cth=0;c.ac=1.2;hit5(c,1.6,1.6);evt(esc(p.name)+' ankle-broke '+esc(c.name))}else if(d<2.6){c.ac=Math.max(c.ac,.8);hit5(c,.7,0);evt(esc(p.name)+' juked '+esc(c.name))}}}
function doJuke(p){p.jc=CDX(p,3.5);p.jk=.45;p.pt=0;const d=sideDir(p);p.ds={k:'juke',t:0,dx:d.dx,dz:d.dz,s:22};if(G.host)jukeFx(p);if(p.id==G.lid){sfx('dash');CM.punch=.7;if(net.hc)net.hc.send({t:'a',k:'juke'})}}
function doAnkle(p,remote){p.ak=CDX(p,9);p.jk=.45;p.pt=0;if(!remote){const d=sideDir(p);p.ds={k:'juke',t:0,dx:d.dx,dz:d.dz,s:24}}
if(G.host)for(const c of Object.values(G.players)){if(c.team!='C'||c.k!='a')continue;if(Math.hypot(c.pos.x-p.pos.x,c.pos.z-p.pos.z)<3){c.atk=0;c.cth=0;c.ac=1.2;hit5(c,2,2);evt(esc(p.name)+' ankle-broke '+esc(c.name))}}
if(p.id==G.lid){sfx('hit');CM.punch=.8;if(!remote&&net.hc)net.hc.send({t:'a',k:'ank'})}}
function doDash(p,dx,dz){p.dc=CDX(p,2.2);p.ds={k:'dash',t:0,dx,dz};p.ty=Math.atan2(-dx,-dz);if(p.id==G.lid){sfx('dash');me.mis.ds=(me.mis.ds||0)+1;CM.punch=1}}
function doAtk(p){if(p.ac>0||p.k!='a'||p.stn>0)return;p.ac=CDX(p,.7);p.atk=.3;p.pt=0;if(p.id==G.lid){sfx('stab');if(net.hc)net.hc.send({t:'a',k:'atk'})}}
function doCth(p){if(p.cc>0||p.k!='a'||p.stn>0)return;p.cc=CDX(p,6);p.cth=2.3;if(p.id==G.lid){sfx('dash');CM.punch=1;if(net.hc)net.hc.send({t:'a',k:'cth'})}}
function abil(p,dt){const d=p.ds;if(!d)return false;d.t+=dt;
if(d.k=='dash'){p.vx=d.dx*24;p.vz=d.dz*24;p.ps=1;if(d.t>.26){d.k='up';d.t=0;p.pt=0}}else if(d.k=='juke'){const s=(d.s||22)*Math.max(.15,1-d.t/.24);p.vx=d.dx*s;p.vz=d.dz*s;p.ps=17;if(d.t>.24){d.k='up';d.t=0;p.pt=0}}else{p.ps=4;if(d.t>.14)p.ds=null;return false}return true}
function tick(p,dt){for(const k of['dc','ac','cc','atk','cth','em','inv','jk','stn','jc','ak','fl'])if(p[k]>0)p[k]=Math.max(0,p[k]-dt);p.pt=(p.pt||0)+dt}
// ---------- controls ----------
const T={jx:0,jy:0,j:null,l:null,p:null,dash:0,atk:0,cth:0,spr:0};const CM={ys:0,ps:.35,sh:0,fov:70,punch:0,spin:0};let cy=0,cp=.35,zt=8,dist=8,xt=0;const jb=$('jb'),jk=$('jk');
const joy=(x,y)=>{jb.style.cssText=`left:${x-55}px;top:${y-55}px;bottom:auto`;jb.classList.add('live')};
addEventListener('touchstart',e=>{if(!G||G.over||paused)return;for(const t of e.changedTouches){if(t.target.closest&&t.target.closest('.btn,.ui,#emw,#hchat'))continue;
if(t.clientX<innerWidth*.45&&T.j==null){T.j=t.identifier;const r=jb.getBoundingClientRect();T.ox=r.left+r.width/2;T.oy=r.top+r.height/2;jb.classList.add('live')}
else if(T.l==null){T.l=t.identifier;T.lx=t.clientX;T.ly=t.clientY}else if(T.p==null){T.p=t.identifier;T.px=t.clientX;T.py=t.clientY;T.pd=Math.hypot(T.lx-T.px,T.ly-T.py)||1}}},{passive:false});
addEventListener('touchmove',e=>{if(!G||G.over||paused)return;if(e.target.closest&&e.target.closest('.scroll'))return;e.preventDefault();const S=db.set.sens*.0055;for(const t of e.changedTouches){if(t.identifier===T.j){let vx=t.clientX-T.ox,vy=t.clientY-T.oy;const l=Math.hypot(vx,vy);const JR=T.jr||55;if(l>JR){vx=vx/l*JR;vy=vy/l*JR}T.jx=vx/JR;T.jy=vy/JR;jk.style.transform=`translate(${vx*55/JR}px,${vy*55/JR}px)`}
else if(t.identifier===T.l){if(T.p==null){cy-=(t.clientX-T.lx)*S;cp=Math.max(-.3,Math.min(1.35,cp+(t.clientY-T.ly)*S))}T.lx=t.clientX;T.ly=t.clientY}else if(t.identifier===T.p){T.px=t.clientX;T.py=t.clientY}}
if(T.l!=null&&T.p!=null){const nd=Math.hypot(T.lx-T.px,T.ly-T.py)||1;zt=Math.max(.5,Math.min(18,zt*T.pd/nd));T.pd=nd}},{passive:false});
const te=e=>{for(const t of e.changedTouches){if(t.identifier===T.j){T.j=null;T.jx=T.jy=0;jk.style.transform='';jb.classList.remove('live')}if(t.identifier===T.l){T.l=null;if(T.p!=null){T.l=T.p;T.lx=T.px;T.ly=T.py;T.p=null}}if(t.identifier===T.p)T.p=null}};addEventListener('touchend',te);addEventListener('touchcancel',te);
const bind=(id,dn,up)=>{const e=$(id);e.addEventListener('touchstart',x=>{x.preventDefault();x.stopPropagation();dn()},{passive:false});e.addEventListener('click',x=>{if(!('ontouchstart' in window))dn()});if(up){e.addEventListener('touchend',up);e.addEventListener('touchcancel',up)}};
bind('bDash',()=>T.dash=1);bind('bJuke',()=>T.juke=1);bind('bAnk',()=>T.ank=1);bind('bAtk',()=>T.atk=1);bind('bCth',()=>T.cth=1);bind('bSpr',()=>T.spr=1,()=>T.spr=0);
bind('bSL',()=>{sl=!sl;db.set.sl=sl?1:0;sv();$('bSL').classList.toggle('on',sl);$('xh').hidden=!sl;toast(sl?'Shift lock on':'Shift lock off')});
bind('bPause',()=>openPause());bind('bEm',()=>{$('emw').hidden=!$('emw').hidden});
['wave','dance','cheer'].forEach((n,i)=>{$('em'+i).onclick=()=>{$('emw').hidden=true;const lp=G&&G.players[G.lid];if(!lp||lp.k=='d')return;lp.em=1.8;lp.ps=7+i;lp.emk=7+i;matchChat(null,'*'+n+'s*')}});
// ---------- game ----------
function startGame(cfg,host,spec){if(act)sc.remove(act);act=new THREE.Group();sc.add(act);lobbyShow(false);const M=MODES.find(m=>m.id==cfg.mode)||MODES[0];evn=cfg.ev&&cfg.ev!='none'?cfg.ev:(M.ev||'none');buildMap(cfg.theme);
const lid=spec?null:(net.peer?net.peer.id:'me'),pl=cfg.players,tot={R:0,C:0},cnt={R:0,C:0};pl.forEach(d=>tot[d.team]++);
G={host,lid,spec:!!spec,fid:pl[0].id,players:{},cd:6,T:M.T,tm:0,fin:0,need:Math.ceil(tot.R/2),over:0,ns:0,tk:{},M,ev:evn,chat:[],cfg,vw:0};paused=false;
pl.forEach(d=>{const t=d.team,i=cnt[t]++,n=tot[t],pos=new THREE.Vector3((n>1?i/(n-1)-.5:0)*(HW*1.5),0,t=='R'?-(ZN+9):-8),yw=t=='R'?Math.PI:0;
const p={id:d.id,name:d.name,team:t,bot:d.bot,av:d.av,prem:d.prem,pos,tp:pos.clone(),last:pos.clone(),yaw:yw,ty:yw,vx:0,vz:0,sp:0,k:'a',catches:0,rvc:0,ph:0,st:100,dc:0,ac:0,cc:0,atk:0,cth:0,em:0,inv:0,jk:0,stn:0,jc:0,ak:0,fl:0,dn:0,rv:0,ds:null,ps:0,pt:0,jit:R_(),tgt:0};
p.obj=mkChar(t=='R'?0x3b82f6:0xef4444,d.id===lid?null:d.name,d.av,d.vip);act.add(p.obj);p.sh=new THREE.Mesh(SHG,SHM);p.sh.rotation.x=-Math.PI/2;act.add(p.sh);G.players[d.id]=p});
if(!spec){const lp=G.players[lid];cy=lp.team=='R'?Math.PI:0;lp.ty=lp.yaw;$('bDash').hidden=$('bJuke').hidden=$('bAnk').hidden=lp.team!='R';$('bAtk').hidden=$('bCth').hidden=lp.team!='C'}else{cy=Math.PI;$('bDash').hidden=$('bAtk').hidden=$('bCth').hidden=$('bJuke').hidden=$('bAnk').hidden=true}
cp=.35;zt=dist=8;cam.fov=70;CM.ys=cy;CM.ps=cp;smOk=0;$('bSL').classList.toggle('on',sl);$('xh').hidden=!sl;$('hspec').hidden=!spec;$('stamw').hidden=!!spec;setEvent(evn);show(null);$('hud').hidden=false;$('hMsg').textContent='';$('hfeed').innerHTML='';$('hchat').innerHTML='';
if(dg)dg.visible=false;musPlay(db.set.track>=0?db.set.track:-1);lvbUp()}
function setTeam(p,t){p.team=t;if(p.obj)act.remove(p.obj);p.obj=mkChar(t=='R'?0x3b82f6:0xef4444,p.id===G.lid?null:p.name,p.av);act.add(p.obj)}
function feed(t){if(!G)return;const d=E('div','fd',t);$('hfeed').appendChild(d);while($('hfeed').children.length>4)$('hfeed').firstChild.remove();setTimeout(()=>d.remove(),5000)}
function evt(t){feed(t);if(G&&G.host)bc({t:'ev',m:t})}
function caught(r,c){c.catches++;sfx('hit');if(r.id==G.lid||c.id==G.lid){CM.sh=.9;}
if(G.M.infect){evt(esc(c.name)+' infected '+esc(r.name));setTeam(r,'C');r.inv=1.5;r.ds=null;r.pos.z=Math.max(-ZN+1,Math.min(ZN-1,r.pos.z))}else{r.k='d';r.dn=G.M.dn||20;r.rv=0;r.ds=null;r.vx=r.vz=0;evt(esc(c.name)+' caught '+esc(r.name));if(G.M.duel&&G.host)endM('C')}}
function ai(p,dt,pl){if(p.k!='a')return;const C=p.team=='C',run=pl.filter(q=>q.team=='R'&&q.k=='a'),ch=pl.filter(q=>q.team=='C');p.ps=p.atk>0?5:p.cth>0?6:0;
if(C&&G.cd>0)return;let tx=0,tz=0,sp=((C?8.3:8.9)+p.jit*.5)*(G.M.spd||1)*(C?(G.M.cs||1):(G.M.rs||1))*BDM()*(p.fl>0?0:p.stn>0?.3:1);if(C&&G.ev=='blood')sp*=G.M.csp||1.1;
if(C){let b=null,bs=1e9;for(const r of run){if(Math.abs(r.pos.z)>ZN+1)continue;const d=Math.hypot(r.pos.x-p.pos.x,r.pos.z-p.pos.z)+(G.tk[r.id]||0)*9;if(d<bs){bs=d;b=r}}
if(b){G.tk[b.id]=(G.tk[b.id]||0)+1;const d=Math.hypot(b.pos.x-p.pos.x,b.pos.z-p.pos.z),t=Math.min(.95,d/7);tx=b.pos.x+b.vx*t;tz=b.pos.z+b.vz*t;if(d>5){const fl=((p.jit*7|0)%3-1)*2.2;tx+=fl;}if(d<1.35)doAtk(p);else if(d>3.5&&d<9&&R_()<.025)doCth(p)}if(p.cth>0)sp=15*(G.M.spd||1)}
else{const dn=pl.find(q=>q.team=='R'&&q.k=='d'&&Math.hypot(q.pos.x-p.pos.x,q.pos.z-p.pos.z)<28&&!ch.some(c=>Math.hypot(c.pos.x-q.pos.x,c.pos.z-q.pos.z)<10));
if(p.k=='f'){tx=p.pos.x+Math.sin(G.tm+p.jit*9)*5;tz=ZN+10+Math.sin(G.tm*.5+p.jit*7)*5;sp*=.4}else if(dn){tx=dn.pos.x;tz=dn.pos.z}else if(G.M.nofin||G.M.infect){tx=Math.sin(G.tm*.3+p.jit*9)*25;tz=Math.cos(G.tm*.25+p.jit*5)*40}else{tz=ZN+10;tx=p.pos.x+Math.sin(G.tm*.6+p.jit*9)*6}}
let vx=tx-p.pos.x,vz=tz-p.pos.z,l=Math.hypot(vx,vz)||1;vx/=l;vz/=l;
if(!C){let near=99;for(const c of ch){const ax=p.pos.x-c.pos.x,az=p.pos.z-c.pos.z,d=Math.hypot(ax,az)||1;near=Math.min(near,d);if(d<18){const w=(18-d)/18*2.8;vx+=ax/d*w;vz+=az/d*w}}if(Math.abs(p.pos.x)>HW-6)vx-=Math.sign(p.pos.x)*.9;if(near<6&&p.dc<=0&&!p.ds&&R_()<.16){l=Math.hypot(vx,vz)||1;const sd=R_()<.5?1:-1;doDash(p,(vx-vz*.6*sd)/l,(vz+vx*.6*sd)/l)}else if(near<4.5&&p.jc<=0&&!p.ds&&R_()<.12){doJuke(p);if(R_()<.5)doAnkle(p)}}
l=Math.hypot(vx,vz)||1;vx/=l;vz/=l;
if(!abil(p,dt))steer(p,vx*sp,vz*sp,dt,9);mv(p,p.vx,p.vz,dt);if(Math.hypot(p.vx,p.vz)>.5&&!p.ds){p.ty=Math.atan2(-p.vx,-p.vz)}if(p.ds)p.ty=Math.atan2(-p.vx,-p.vz);p.yaw=angL(p.yaw,p.ty,Math.min(1,dt*10))}
function local(lp,dt){const dead=lp.k=='d'||lp.k=='o',frz=(G.cd>0&&lp.team=='C')||dead;let f=-T.jy,r=T.jx,l=Math.hypot(f,r),dx=0,dz=0;
if(l>.08&&!frz){if(l>1){f/=l;r/=l;l=1}dx=-Math.sin(cy)*f+Math.cos(cy)*r;dz=-Math.cos(cy)*f-Math.sin(cy)*r;if(!sl&&!lp.ds)lp.ty=Math.atan2(-dx,-dz)}else l=0;if(sl&&!frz&&!lp.ds)lp.ty=cy;
let sp=(lp.fl>0?0:lp.stn>0?.3:1)*(lp.team=='C'?9.4:9)*(G.M.spd||1)*(lp.team=='C'?(G.M.cs||1):(G.M.rs||1))*(1+((me.up&&me.up.sp)||0)*.015);if(lp.team=='C'&&G.ev=='blood')sp*=G.M.csp||1.1;const spr=T.spr&&lp.st>0&&l>.3&&!lp.ds;if(spr){sp*=1.35;lp.st-=(G.M.ist?0:24)*dt}else lp.st=Math.min(100,lp.st+(16+((me.up&&me.up.st)||0)*2)*dt);lp.spr=spr;
lp.ps=lp.atk>0?5:lp.cth>0?6:lp.em>0?lp.emk:0;
if(T.dash){T.dash=0;if(lp.team=='R'&&lp.dc<=0&&!frz&&!lp.ds){let a=dx,b=dz;if(!a&&!b){a=-Math.sin(lp.yaw);b=-Math.cos(lp.yaw)}const m=Math.hypot(a,b);doDash(lp,a/m,b/m)}}if(T.juke){T.juke=0;if(lp.team=='R'&&lp.jc<=0&&!frz&&!lp.ds)doJuke(lp)}if(T.ank){T.ank=0;if(lp.team=='R'&&lp.ak<=0&&!frz)doAnkle(lp)}
if(T.atk){T.atk=0;if(lp.team=='C'&&!frz)doAtk(lp)}if(T.cth){T.cth=0;if(lp.team=='C'&&!frz)doCth(lp)}
if(lp.em>0&&l>.3){lp.em=0}
if(!abil(lp,dt)){if(dead||frz){lp.vx=lp.vz=0}else{if(lp.cth>0)sp=15*(G.M.spd||1);steer(lp,dx*sp,dz*sp,dt,evn=='rain'||evn=='storm'?7:12)}}
mv(lp,lp.vx,lp.vz,dt);lp.yaw=angL(lp.yaw,lp.ty,Math.min(1,dt*(sl?30:14)))}
function rules(dt){const pl=Object.values(G.players),run=pl.filter(p=>p.team=='R'&&p.k=='a'),ch=pl.filter(p=>p.team=='C');G.tk={};
for(const p of pl)if(p.bot)ai(p,dt,pl);if(G.cd>0)return;
for(const c of ch){if(c.k!='a')continue;const reach=(c.cth>0?3:c.atk>0?1.5:0)*hbm()*(db.set.hb||1);if(!reach)continue;const fx=-Math.sin(c.yaw),fz=-Math.cos(c.yaw);
for(const r of run){if(r.k!='a'||r.inv>0||Math.abs(r.pos.z)>ZN+.3)continue;const ax=r.pos.x-c.pos.x,az=r.pos.z-c.pos.z,d=Math.hypot(ax,az);if(!(r.jk>0)&&d<reach&&(d<.55||(ax*fx+az*fz)/d>(c.cth>0?.5:.4)))caught(r,c)}}
const rvT=G.M.rev||2.6;for(const d of pl){if(d.team!='R'||d.k!='d')continue;d.dn-=dt;const rv=pl.find(r=>r.team=='R'&&r.k=='a'&&r!==d&&Math.hypot(r.pos.x-d.pos.x,r.pos.z-d.pos.z)<2.8);
if(rv){d.rv+=dt/rvT;d.rvr=rv}else d.rv=Math.max(0,d.rv-dt*.4);if(d.rv>=1){d.k='a';d.inv=2.5;d.rv=0;if(d.rvr){d.rvr.rvc++;if(d.rvr.id==G.lid)sfx('rev')}evt(esc(d.name)+' was revived')}else if(d.dn<=0){d.k='o';evt(esc(d.name)+' is out')}}
if(!G.M.nofin&&!G.M.infect)for(const r of run)if(r.pos.z>ZN+.4){r.k='f';r.ds=null;G.fin++;evt(esc(r.name)+' reached the finish');if(r.id==G.lid)sfx('win')}
const act_=pl.filter(p=>p.team=='R'&&(p.k=='a'||p.k=='d'));
if(G.M.nofin||G.M.infect){if(!act_.length)endM('C');else if(G.T<=0)endM('R')}else if(!act_.length||G.T<=0)endM(G.fin>=G.need?'R':'C')}
function endM(w){if(G.over)return;G.over=1;bc({t:'end',win:w});results(w)}
function results(w){const lp=G.players[G.lid];if(G.spec||!lp){$('rT').textContent=(w=='R'?'Runners':'Chasers')+' win';$('rX').textContent='Match ended';setTimeout(()=>G&&show('res'),1200);return}
const won=lp.team==w||(G.M.infect&&w=='R'&&lp.team=='R'),f=lp.k=='f'?1:0,xp=Math.round((20+(won?50:0)+lp.catches*10+f*30+lp.rvc*15)*(me.prem?1.5:1)),co=Math.round((10+(won?40:0)+lp.catches*5+f*15+lp.rvc*8)*(me.vip?1.25:1)),gm=(won?1:0)+(me.prem?1:0),dm=R_()<.08?1:0;
me.xp+=xp;me.coins+=co;me.gems+=gm;me.dia+=dm;me.m++;won?me.w++:me.l++;me.c+=lp.catches;me.x+=f;me.rv+=lp.rvc;const ms=me.mis;ms.m=(ms.m||0)+1;if(won)ms.w=(ms.w||0)+1;ms.c=(ms.c||0)+lp.catches;ms.x=(ms.x||0)+f;ms.rv=(ms.rv||0)+lp.rvc;sv();hubHi();sfx(won?'win':'lose');CM.spin=1;
$('rT').textContent=won?'Victory':'Defeat';$('rX').innerHTML=(w=='R'?'Runners':'Chasers')+' win<br>+'+xp+' XP &nbsp; +'+co+' coins'+(gm?' &nbsp; +'+gm+' gem':'')+(dm?' &nbsp; +1 diamond':'')+'<br>Catches '+lp.catches+' &nbsp; Revives '+lp.rvc;setTimeout(()=>{if(G&&G.over)show('res')},2200)}
function sendW(){if(!L)return;const ps={},st={},f=n=>+n.toFixed(2);for(const p of Object.values(G.players)){ps[p.id]=[f(p.pos.x),f(p.pos.z),f(p.yaw),(p.fl>0?18:p.ps)|0];st[p.id]=[p.k,p.team,p.catches,+p.rv.toFixed(2),Math.ceil(p.dn)]}bc({t:'w',ps,st,cd:G.cd,T:G.T,fn:G.fin,vw:L.sp.length})}
function clientData(d){if(d.t=='po'){PING=Math.round(performance.now()-d.ts);return}if(d.t=='lobby')lobbyUI(d,0);else if(d.t=='start'){startGame(d.cfg,false,d.spec)}else if(d.t=='end'&&G&&!G.over){G.over=1;results(d.win)}else if(d.t=='ev')feed(d.m);else if(d.t=='c')chatIn(d.n,d.m);
else if(d.t=='w'&&G&&!G.over){for(const id in d.ps){const p=G.players[id],a=d.ps[id];if(!p||id===G.lid)continue;p.tp.set(a[0],0,a[1]);p.ty=a[2];p.ps=a[3]}
for(const id in d.st){const p=G.players[id],s=d.st[id];if(!p)continue;if(s[1]!=p.team)setTeam(p,s[1]);if(p.k!='d'&&s[0]=='d')p.vx=p.vz=0;p.k=s[0];p.catches=s[2];p.rv=s[3];p.dn=s[4]}G.cd=d.cd;G.T=d.T;G.fin=d.fn;G.vw=d.vw}}
function leave(){if(srch)srch.c=1;if(L&&L.host)hubSend({t:'live',on:0});try{net.peer&&net.peer.destroy()}catch(e){}net.hc=null;net.peer=null;if(L&&L.live)hubSend({t:'live',on:0});L=null;G=null;paused=false;if(act){sc.remove(act);act=null}$('pause').hidden=true;lobbyShow(false);setEvent('none');initDemo();musPlay(db.set.track>=0?db.set.track:-1);menu()}
// ---------- camera ----------
const hd=new THREE.Vector3(),sm=new THREE.Vector3();let smOk=0;
function camGame(dt,lp){const kk=1-Math.exp(-dt*(T.l!=null?40:22));CM.ys=angL(CM.ys,cy,kk);CM.ps+=(cp-CM.ps)*kk;
if(lp.k=='d'||lp.k=='o'){hd.set(lp.pos.x,1,lp.pos.z)}else hd.set(lp.pos.x,2.3,lp.pos.z);if(!smOk){sm.copy(hd);smOk=1}sm.lerp(hd,1-Math.exp(-dt*16));dist+=(zt-dist)*(1-Math.exp(-dt*9));
const eff=(sl?Math.min(dist,9):dist)*(db.set.x7&&db.set.x7.camd||1),c=Math.cos(CM.ps),rx=Math.cos(CM.ys),rz=-Math.sin(CM.ys),off=sl&&eff>1?1.25:0;let shx=0,shy=0;if(CM.sh>0){CM.sh=Math.max(0,CM.sh-dt*2.4);shx=(R_()-.5)*CM.sh*.6;shy=(R_()-.5)*CM.sh*.6}
const bx_=sm.x+rx*off,bz_=sm.z+rz*off;
if(eff<.7){cam.position.set(sm.x+shx,sm.y,sm.z);cam.lookAt(sm.x-Math.sin(CM.ys)*c+shx,sm.y-Math.sin(CM.ps)+shy,sm.z-Math.cos(CM.ys)*c)}
else{cam.position.set(bx_+Math.sin(CM.ys)*c*eff+shx,Math.max(.5,sm.y+Math.sin(CM.ps)*eff+shy),bz_+Math.cos(CM.ys)*c*eff);cam.lookAt(bx_,sm.y+.3,bz_)}
CM.punch=Math.max(0,CM.punch-dt*3);const tf=(db.set.x7&&db.set.x7.fov||70)+(lp.spr?7:0)+(lp.ds?10:0)+(lp.cth>0?8:0)+Math.min(8,lp.sp*.4)+CM.punch*8;cam.fov+=(tf-cam.fov)*Math.min(1,dt*7);cam.updateProjectionMatrix();if(lp.obj)lp.obj.visible=eff>=.7}
// ---------- HUD ----------
const SV=(id,v)=>{const e=$(id);if(e._v!==v){e._v=v;e.textContent=v}};
const MW=96,MH=96,mx=$('mm').getContext('2d');$('mm').width=MW*2;$('mm').height=MH*2;
function mmDraw(lp,P){const x=mx,W=MW*2,H=MH*2,sx=W/(HW*2),sz_=H/(HL*2),X=v=>(v+HW)*sx,Z=v=>(v+HL)*sz_;x.clearRect(0,0,W,H);x.save();x.beginPath();x.roundRect?x.roundRect(0,0,W,H,8):x.rect(0,0,W,H);x.clip();
x.fillStyle='#0b1324';x.fillRect(0,0,W,H);x.fillStyle='rgba(59,130,246,.38)';x.fillRect(0,0,W,Z(-ZN));x.fillStyle='rgba(245,158,11,.42)';x.fillRect(0,Z(ZN),W,H-Z(ZN));
x.strokeStyle='rgba(255,255,255,.14)';x.lineWidth=2;x.setLineDash([8,8]);for(let i=1;i<6;i++){x.beginPath();x.moveTo(X(-HW+i*HW/3),Z(-ZN));x.lineTo(X(-HW+i*HW/3),Z(ZN));x.stroke()}x.setLineDash([]);x.beginPath();x.moveTo(0,Z(0));x.lineTo(W,Z(0));x.stroke();x.beginPath();x.arc(X(0),Z(0),12*sx,0,7);x.stroke();
x.fillStyle='#fff';const cw=8;for(let i=0;i<W/cw;i++){x.fillStyle=i%2?'#fff':'#111';x.fillRect(i*cw,Z(ZN),cw,cw/2)}x.fillStyle='rgba(255,255,255,.5)';x.font='bold 13px sans-serif';x.textAlign='center';x.fillText('FINISH',W/2,H-10);x.fillText('START',W/2,20);
const cx=X(lp.pos.x),cz=Z(lp.pos.z),ca=Math.atan2(-Math.cos(CM.ys),-Math.sin(CM.ys));x.fillStyle='rgba(255,255,255,.16)';x.beginPath();x.moveTo(cx,cz);x.arc(cx,cz,95,ca-.55,ca+.55);x.closePath();x.fill();
for(const p of P){if(p.k=='o')continue;const px=X(p.pos.x),pz=Z(p.pos.z),me_=p.id==G.lid,al=p.team==lp.team;x.save();x.translate(px,pz);
if(p.k=='d'){x.fillStyle='#dc2626';x.beginPath();x.arc(0,0,10,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.moveTo(-5,0);x.lineTo(5,0);x.moveTo(0,-5);x.lineTo(0,5);x.stroke();if(p.rv>0){x.strokeStyle='#4ade80';x.lineWidth=4;x.beginPath();x.arc(0,0,14,-1.57,-1.57+p.rv*6.28);x.stroke()}}
else if(p.k=='f'){x.fillStyle='#22c55e';x.beginPath();x.arc(0,0,8,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.moveTo(-4,0);x.lineTo(-1,3);x.lineTo(4,-3);x.stroke()}
else{x.rotate(Math.atan2(-Math.cos(p.yaw),-Math.sin(p.yaw)));x.fillStyle=me_?'#fff':p.team=='R'?'#60a5fa':'#f87171';x.strokeStyle='#000';x.lineWidth=2;const s=me_?11:8;x.beginPath();x.moveTo(s,0);x.lineTo(-s*.7,s*.75);x.lineTo(-s*.35,0);x.lineTo(-s*.7,-s*.75);x.closePath();x.fill();x.stroke();if(me_){x.rotate(-Math.atan2(-Math.cos(p.yaw),-Math.sin(p.yaw)));x.strokeStyle='rgba(255,255,255,'+(.5+.5*Math.sin(performance.now()/250))*.8+')';x.beginPath();x.arc(0,0,16+Math.sin(performance.now()/250)*2,0,7);x.stroke()}else if(al&&!p.bot){x.rotate(-Math.atan2(-Math.cos(p.yaw),-Math.sin(p.yaw)));x.fillStyle='#fff';x.font='bold 11px sans-serif';x.fillText(p.name.slice(0,5),0,-14)}}x.restore()}
x.restore();x.fillStyle='#fff';x.font='bold 13px sans-serif';x.textAlign='right';x.fillText('N',W-12,34)}
function hud(lp,P){const m=Math.max(0,Math.ceil(G.cd>0?G.cd:G.T));SV('hT',G.cd>0?'Starts in '+m:Math.floor(m/60)+':'+String(m%60).padStart(2,'0'));
const nf=G.M.nofin||G.M.infect,alive=P.filter(p=>p.team=='R'&&(p.k=='a'||p.k=='d')).length;
SV('hI',G.spec?'Spectating '+lp.name:lp.team=='R'?(lp.k=='f'?'You are safe!':lp.k=='d'?'Down - wait for a revive':nf?'Survive until the clock ends':'Reach the gold finish zone'):'Hunt the runners');
SV('hP',(nf?'Runners left '+alive:'Finished '+G.fin+'/'+G.need)+(L&&L.live?'':''));$('stam').style.width=lp.st+'%';
$('bDash').style.setProperty('--p',(1-lp.dc/Math.max(.05,CDX(lp,2.2)))*100+'%');$('bAtk').style.setProperty('--p',(1-lp.ac/Math.max(.05,CDX(lp,.7)))*100+'%');$('bCth').style.setProperty('--p',(1-lp.cc/Math.max(.05,CDX(lp,6)))*100+'%');
const rv=P.find(p=>p.k=='d'&&p.rv>0&&(p.id==G.lid||Math.hypot(p.pos.x-lp.pos.x,p.pos.z-lp.pos.z)<4));$('rvb').hidden=!rv;if(rv){$('rvi').style.width=rv.rv*100+'%';SV('rvt',rv.id==G.lid?'Being revived':'Reviving '+rv.name)}
$('dnov').hidden=lp.k!='d'||G.spec;if(lp.k=='d')SV('dnt','You are down - '+Math.ceil(lp.dn)+'s');
if(G.spec){SV('hspn',lp.name);SV('hvw',G.vw+' watching')}if(L&&L.live)SV('lvb','LIVE '+L.sp.length);mmDraw(lp,P)}
let lt=performance.now(),dT=0;
function update(dt){wx(dt);dT+=dt;if(!G){if(lobbyOn)lobbyCam(dt);else demoStep(dt);return}
const lp0=G.spec?(G.players[G.fid]||Object.values(G.players)[0]):G.players[G.lid],P=Object.values(G.players);
if(!G.over){G.tm+=dt;if(G.cd>0)G.cd-=dt;else G.T-=dt;for(const p of P)tick(p,dt);if(!G.spec&&lp0.k!='o')local(lp0,dt);if(G.host)rules(dt);
for(const p of P)if(p.id!==G.lid&&(!G.host||!p.bot)){p.pos.lerp(p.tp,Math.min(1,dt*12));p.yaw=angL(p.yaw,p.ty,Math.min(1,dt*10))}
G.ns+=dt;if(G.ns>.07){G.ns=0;if(G.host)sendW();else if(net.hc&&net.hc.open&&!G.spec)net.hc.send({t:'s',p:[+lp0.pos.x.toFixed(2),+lp0.pos.z.toFixed(2)],r:+lp0.yaw.toFixed(2),ps:lp0.ps|0})}}
for(const p of P)anim(p,dt);
if(G.over&&CM.spin>0){cy+=dt*.5}camGame(dt,lp0);hud(lp0,P);
}
function demoStep(dt){if(!dg)return;for(const d of demo){d.a+=dt*d.s;const a=d.a;d.pos.set(Math.cos(a)*d.rx,0,Math.sin(a)*d.rz);d.yaw=Math.atan2(Math.sin(a)*d.rx*d.s,Math.cos(a)*d.rz*d.s);d.yaw=Math.atan2(-(-Math.sin(a)*d.rx*d.s),-(Math.cos(a)*d.rz*d.s));d.pt+=dt;d.ps=0;const c=(dT*.35+d.o)%8;if(d.team=='R'){if(c<.22)d.ps=1;else if(c<.32)d.ps=2;else if(c<.66)d.ps=3;else if(c<.8)d.ps=4}else if(c<.3)d.ps=5;anim(d,dt)}
const a=dT*.08;cam.position.set(Math.cos(a)*62,26+Math.sin(dT*.2)*5,Math.sin(a)*78);cam.lookAt(0,3,0);cam.fov=62;cam.updateProjectionMatrix()}
function initDemo(){if(dg)sc.remove(dg);if(world&&false)return;buildMap(R_()*TH.length|0);dg=new THREE.Group();sc.add(dg);demo=[];for(let i=0;i<8;i++){const t=i<5?'R':'C',p={team:t,pos:new THREE.Vector3(),last:new THREE.Vector3(),yaw:0,sp:0,ph:0,ps:0,pt:0,k:'a',jit:R_(),a:R_()*6.28,s:(.12+R_()*.06)*(t=='C'?1.15:1),rx:10+R_()*20,rz:30+R_()*18,o:R_()*8,obj:mkChar(t=='R'?0x3b82f6:0xef4444,null,{sk:i%8,sh:(i*3)%8,hat:i%6,au:0})};p.sh=new THREE.Mesh(SHG,SHM);p.sh.rotation.x=-Math.PI/2;dg.add(p.sh);dg.add(p.obj);demo.push(p)}
setEvent('none');world.visible=true;dg.visible=true}
// ---------- lobby 3D ----------
let lbBg=null;function lobbyShow(on){lobbyOn=on;if(world)world.visible=!on;if(dg)dg.visible=!on&&!G;if(lobbyG)lobbyG.visible=on;if(on){sc.background=new THREE.Color(0x140c2b);sc.fog=new THREE.Fog(0x140c2b,30,90);hemi.intensity=.9;rainL.visible=snowP.visible=false}else if(!G)setEvent('none');if(!on)musPlay(db.set.track>=0?db.set.track:-1)}
function lobbyCam(dt){cam.position.set(Math.sin(dT*.3)*3,6.5,20);cam.lookAt(0,3,0);cam.fov=60;cam.updateProjectionMatrix();if(lobbyG)lobbyG.children.forEach(c=>{if(c.userData.pl)c.rotation.y=Math.sin(dT*1.2+c.userData.i)*.25})}
function setLobby3D(list){if(lobbyG)sc.remove(lobbyG);lobbyG=new THREE.Group();sc.add(lobbyG);const fl=new THREE.Mesh(new THREE.CylinderGeometry(15,15,.6,40),lam(0x241a4a));fl.position.y=-.3;lobbyG.add(fl);const rg=new THREE.Mesh(new THREE.TorusGeometry(14.7,.18,6,60),bas(0x8b5cf6));rg.rotation.x=Math.PI/2;lobbyG.add(rg);
const n=list.length;list.forEach((h,i)=>{const a=n>1?(i/(n-1)-.5)*1.9:0,g=new THREE.Group();g.userData={pl:1,i};const c=mkChar(i==0?0x3b82f6:0x6366f1,h.n,h.av,h.v);g.add(c);const ped=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.7,.5,20),lam(h.r?0x16a34a:0x374151));ped.position.y=.2;g.add(ped);c.position.y=.45;
const ring=new THREE.Mesh(new THREE.TorusGeometry(1.6,.07,6,24),bas(h.r?0x4ade80:0xf59e0b));ring.rotation.x=Math.PI/2;ring.position.y=.5;g.add(ring);g.position.set(Math.sin(a)*10,0,-Math.cos(a)*6);const wl=c.userData;wl.lA.rotation.x=h.r?2.8:0;g.scale.setScalar(1.15);lobbyG.add(g)});lobbyG.visible=lobbyOn}
// ---------- match networking (PeerJS, no own server) ----------
const bc=m=>{if(L&&L.cn)L.cn.forEach(c=>c.open&&c.send(m))};
function lobbyList(){return{t:'lobby',l:L.hu.map(h=>({id:h.id,n:h.name,av:h.av,r:h.r,v:h.vip})),title:(L.find?'Online match':'Room '+L.code),mode:L.mode,max:L.max,host:0}}
function hostLobbyUpdate(){const d=lobbyList();bc(d);lobbyUI(d,1);if(L.find&&!L.started&&L.hu.length>1&&L.hu.every(h=>h.r)){clearTimeout(L.ct);L.ct=setTimeout(()=>L&&!L.started&&L.hu.every(h=>h.r)&&hostStart(),2500)}}
function newL(peer,code,find){const M=MODES.find(m=>m.id==selMode)||MODES[0],s=sz(M.size||PS.size);L={host:true,code,find,nR:s[0],nC:s[1],max:s[0]+s[1],pref:PS.role,theme:+PS.theme,mode:M.id,ev:PS.ev,hu:[{id:peer?peer.id:'me',name:me.name,av:me.av,r:0,vip:me.vip}],cn:[],sp:[],started:false,live:0,fill:PS.fill||'mix'}}
function lobbyHost(peer,code,find){net.peer=peer;newL(peer,code,find);peer.on('connection',c=>{c.on('data',d=>hostData(c,d));c.on('close',()=>drop(c.peer))});show('lobby');hostLobbyUpdate()}
function hostData(c,d){if(!L)return;if(d.t=='pg'){c.rtt=+d.rtt||0;c.send({t:'po',ts:d.ts});return}if(d.t=='hello'){if(d.spec){if(L.started){L.cn.push(c);L.sp.push(c.peer);c.send({t:'start',cfg:L.cfg,spec:1})}else{c.send({t:'full'});setTimeout(()=>c.close(),400)}return}
if(L.started||L.hu.length>=L.max||L.hu.some(h=>h.id==c.peer)){c.send({t:'full'});setTimeout(()=>c.close(),400);return}L.hu.push({id:c.peer,name:String(d.name).slice(0,14),av:d.av,r:0,vip:d.vip});L.cn.push(c);hostLobbyUpdate()}
else if(d.t=='rdy'){const h=L.hu.find(h=>h.id==c.peer);if(h){h.r=d.v?1:0;hostLobbyUpdate()}}
else if(d.t=='s'&&G&&G.players[c.peer]&&G.players[c.peer].k!='d'){const p=G.players[c.peer];p.tp.set(d.p[0],0,d.p[1]);p.ty=d.r;p.ps=p.fl>0?18:d.ps|0}
else if(d.t=='a'&&G&&G.players[c.peer]){const p=G.players[c.peer];if(p.stn>0)return;if(d.k=='atk'){p.atk=.3;p.pt=0}else if(d.k=='juke'){p.jk=.45;jukeFx(p)}else if(d.k=='ank')doAnkle(p,1);else p.cth=2.3}
else if(d.t=='c'){const p=G&&G.players[c.peer],h=L.hu.find(h=>h.id==c.peer),n=p?p.name:h?h.name:'Viewer';chatIn(n,String(d.m).slice(0,80));bc({t:'c',n,m:String(d.m).slice(0,80)})}}
function drop(id){if(!L)return;L.hu=L.hu.filter(h=>h.id!=id);L.cn=L.cn.filter(c=>c.peer!=id);L.sp=L.sp.filter(s=>s!=id);if(G&&G.players[id])G.players[id].bot=true;else if(!G&&!L.started)hostLobbyUpdate()}
function hostStart(){if(!L||L.started)return;const M_=MODES.find(m=>m.id==L.mode)||{},BF=L.fill=='bots'||M_.botfight;if(L.fill=='users'&&!BF&&L.hu.length<2){toast('Users only needs 2+ players');return}L.started=true;let pref=L.pref;if(pref=='X')pref=R_()<.5?'R':'C';const cnt={R:0,C:0},mx_={R:L.nR,C:L.nC},pl=[];
L.hu.forEach((h,i)=>{let t;if(i==0)t=pref;else{const a=mx_.R-cnt.R,b=mx_.C-cnt.C;t=a>b?'R':b>a?'C':pl[0].team=='R'?'C':'R'}if(cnt[t]>=mx_[t])t=t=='R'?'C':'R';cnt[t]++;pl.push({id:h.id,name:h.name,team:t,bot:false,av:h.av,vip:h.vip})});
for(const t of['R','C'])while(cnt[t]<mx_[t]&&(L.fill!='users'||BF)){cnt[t]++;pl.push({id:'b'+pl.length,name:'Bot '+pl.length,team:t,bot:true,av:{sk:pl.length%8,sh:(pl.length*3)%8,hat:pl.length%6,au:0}})}
const cfg={players:pl,seed:R_()*1e9|0,theme:L.theme,mode:L.mode,ev:L.ev};if(BF)pl.forEach(p=>p.bot=true);L.cfg=cfg;bc({t:'start',cfg});startGame(cfg,true,BF);if(L.wantLive)goLive(1)}
const tryHost=id=>new Promise(res=>{let dn=0;const p=new Peer(id,PCFG),f=v=>{if(dn)return;dn=1;if(!v)try{p.destroy()}catch(e){}res(v)};p.on('open',()=>f(p));p.on('error',()=>f(0));setTimeout(()=>f(0),8000)});
const joinTo=(id,spec)=>new Promise(res=>{let ok=0,dn=0;const pr=new Peer(undefined,PCFG),f=v=>{if(dn)return;dn=1;if(!v)try{pr.destroy()}catch(e){}res(v)};
pr.on('error',()=>f(0));pr.on('open',()=>{const c=pr.connect(id);c.on('open',()=>c.send({t:'hello',name:me.name,av:me.av,vip:me.vip,spec}));
c.on('data',d=>{if(!ok){if(d.t=='lobby'||d.t=='start'){ok=1;net.peer=pr;net.hc=c;f(1)}else{if(d.t=='full')f(0);return}}clientData(d)});
c.on('close',()=>{if(ok&&!(G&&G.over)){toast('Host left the match');leave()}})});setTimeout(()=>f(0),16000)});
function goLive(on){if(!L||!L.host)return;if(!L.started){L.wantLive=on;return}L.live=on;hubSend({t:'live',on,code:net.peer?net.peer.id:'',mode:(MODES.find(m=>m.id==L.mode)||{}).n,sp:L.sp.length});$('lvb').hidden=!on;toast(on?'You are live':'Stream ended')}
const lvbUp=()=>{$('lvb').hidden=!(L&&L.live)};
setInterval(()=>{if(L&&L.live&&L.started)hubSend({t:'live',on:1,code:net.peer.id,mode:(MODES.find(m=>m.id==L.mode)||{}).n,sp:L.sp.length})},6000);
// ---------- in-match chat ----------
function matchChat(n,m){if(!G)return;me.mis.ch=(me.mis.ch||0)+1;if(G.host){chatIn(me.name,m);bc({t:'c',n:me.name,m})}else if(net.hc&&net.hc.open){net.hc.send({t:'c',m});chatIn(me.name,m)}else chatIn(me.name,m)}
function chatIn(n,m){if(!G)return;const d=E('div','hc','<b>'+esc(n)+'</b> '+esc(m));$('hchat').appendChild(d);while($('hchat').children.length>5)$('hchat').firstChild.remove();setTimeout(()=>d.remove(),9000);G.chat.push([n,m]);if(!$('chatp').hidden)chatLog()}
function chatLog(){$('chl').innerHTML=G.chat.slice(-30).map(c=>'<div><b>'+esc(c[0])+'</b> '+esc(c[1])+'</div>').join('');$('chl').scrollTop=1e9}
(function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-lt)/1000);lt=t;if(!paused||!G||(L&&L.cn.length))update(dt);rn.render(sc,cam)})(lt);
