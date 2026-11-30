'use strict';
const $=id=>document.getElementById(id),R_=Math.random;
let db=JSON.parse(localStorage.getItem('hv_db')||'{"users":{},"globalChat":[],"shopDisc":0}');
let me=null,G=null,L=null,net={peer:null,hc:null},srch=null,act=null,B=[],world=null;
db.set=db.set||{sens:1,q:1};const sv=()=>localStorage.setItem('hv_db',JSON.stringify(db));
const hs=s=>{let h=5381;for(const c of s)h=((h<<5)+h+c.charCodeAt(0))|0;return''+h};
const lvl=x=>Math.floor(Math.sqrt(x/50))+1,la=(a,b,t)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*t};
const sz=s=>{const[a,b]=s.split('v').map(Number);return a==1&&b==10?[10,1]:[a,b]};
const show=id=>{['auth','menu','lobby','res','shopModal','profModal','missModal','leadModal','chatModal','audioModal','streamModal','adminModal','findModal','pauseModal'].forEach(k=>$(k).hidden=k!==id);$('hud').hidden=true};
function fs(){try{const e=document.documentElement;if(!document.fullscreenElement){(e.requestFullscreen||e.webkitRequestFullscreen).call(e);}}catch(x){}}
addEventListener('click',fs);addEventListener('touchend',fs);

let ac;function beep(f){try{ac=ac||new(window.AudioContext||webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.07;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.12)}catch(e){}}
function toast(t){$('hMsg').textContent=t;setTimeout(()=>$('hMsg').textContent='',2200)}

// ---------- Auth / Profile / Menu ----------
function authGo(sg){
  const u=$('u').value.trim(),p=$('p').value,m=t=>$('aMsg').textContent=t;
  if(u.length<3||p.length<3)return m('Min 3 characters');
  if(sg){if(db.users[u])return m('Name already taken');db.users[u]={pw:hs(p),xp:0,coins:500,gems:100,diamonds:50,w:0,l:0,m:0,c:0,x:0,pfp:'👤',vip:false,prem:false,color:0x3b82f6}}
  else if(!db.users[u]||db.users[u].pw!==hs(p))return m('Wrong username or password');
  db.s=u;sv();enter(u);
}
function enter(u){me=db.users[u];me.name=u;menu();checkAdmin()}
function checkAdmin(){if(me.name==='Jerron'||me.name==='Jimuel')$('bAdminBtn').style.display='block';else $('bAdminBtn').style.display='none'}

function menu(){
  show('menu');const l=lvl(me.xp),a=50*(l-1)**2,b=50*l*l;
  $('mName').textContent=(me.pfp||'👤')+' '+me.name;$('mLv').textContent='Lv '+l;
  $('xpb').style.width=Math.min(100,(me.xp-a)/(b-a)*100)+'%';
  $('mCoin').textContent='🪙 '+me.coins;$('mGem').textContent='💎 '+me.gems;$('mDiam').textContent='🔷 '+me.diamonds;
  checkAdmin();
}
['1v1','2v2','3v3','4v4','5v5','6v6','7v7','8v8','9v9','10v10','1v10'].forEach(s=>$('size').add(new Option(s,s)));
$('bLogin').onclick=()=>authGo(0);$('bSign').onclick=()=>authGo(1);$('bOut').onclick=()=>{db.s=null;sv();show('auth')};

// Modals Setup
$('bShopBtn').onclick=()=>{renderShop();show('shopModal')};$('bCloseShop').onclick=menu;
$('bProfBtn').onclick={()=>{pNameInput.value=me.name;pfpSel.value=me.pfp||'👤';show('profModal')}};$('bCloseProf').onclick=menu;
$('bSaveProf').onclick=()=>{me.name=pNameInput.value.trim()||me.name;me.pfp=pfpSel.value;db.users[me.name]=me;db.s=me.name;sv();menu();toast('Profile updated!')};
$('bMissBtn').onclick={()=>{renderMissions();show('missModal')}};$('bCloseMiss').onclick=menu;
$('bLeadBtn').onclick={()=>{renderLeaderboard();show('leadModal')}};$('bCloseLead').onclick=menu;
$('bMenuChat').onclick={()=>{renderChat();show('chatModal')}};$('bCloseChat').onclick=menu;
$('bAudioBtn').onclick={()=>show('audioModal')};$('bCloseAudio').onclick=menu;
$('bStreamBtn').onclick={()=>{renderStream();show('streamModal')}};$('bCloseStream').onclick=menu;
$('bAdminBtn').onclick={()=>show('adminModal')};$('bCloseAdmin').onclick=menu;

// Shop items
function renderShop(){
  const items=[
    {n:'VIP Status (10k Diamonds)',type:'vip',cost:10000,cur:'diamonds'},
    {n:'Premium Pass (10k Gems)',type:'prem',cost:10000,cur:'gems'},
    {n:'Gold Skin',type:'skin',cost:1000,cur:'coins'},
    {n:'Diamond Aura',type:'aura',cost:500,cur:'gems'}
  ];
  $('shopList').innerHTML=items.map((it,i)=>{
    let disc=db.shopDisc||0, finalCost=Math.round(it.cost*(1-disc/100));
    return `<div class="row" style="margin-bottom:6px;align-items:center;background:#0c1428;padding:6px;border-radius:6px;">
      <span style="flex:2">${it.n} (${finalCost} ${it.cur})</span>
      <button class="pri sm" onclick="buyItem('${it.type}',${finalCost},'${it.cur}')">Buy</button>
    </div>`
  }).join('');
}
window.buyItem=(type,cost,cur)=>{
  if(me[cur]<cost)return toast('Not enough '+cur+'!');
  me[cur]-=cost;if(type=='vip')me.vip=true;if(type=='prem')me.prem=true;sv();menu();renderShop();toast('Purchase successful!');
};

// Missions
function renderMissions(){
  $('missList').innerHTML=`
    <p>🎯 Play 3 Matches (Reward: 200 🪙)</p>
    <p>🗡️ Catch 2 Runners (Reward: 100 💎)</p>
    <p>✨ Cross Finish Line (Reward: 50 🔷)</p>
  `;
}

// Leaderboards
function renderLeaderboard(){
  const users=Object.keys(db.users).map(k=>({n:k,xp:db.users[k].xp||0})).sort((a,b)=>b.xp-a.xp);
  $('leadList').innerHTML=users.map((u,i)=>`<div>#${i+1} ${u.n} - ${u.xp} XP</div>`).join('');
}

// Chat
function renderChat(){
  $('chatMsgs').innerHTML=(db.globalChat||[]).map(c=>`<div><b>${c.user}:</b> ${c.msg}</div>`).join('');
}
$('bSendChat').onclick=()=>{
  const m=$('chatInput').value.trim();if(!m)return;
  db.globalChat=db.globalChat||[];db.globalChat.push({user:me.name,msg:m});sv();$('chatInput').value='';renderChat();bc({t:'chat',user:me.name,msg:m});
};

// Audio Library
['trk1','trk2','trk3'].forEach((id,idx)=>$(id).onclick=()=>{beep(200+idx*150);toast('Playing Track '+(idx+1))});
$('trkOff').onclick=()=>toast('Music Stopped');

// Stream Simulator
$('bToggleStream').onclick=()=>{
  toast('Live stream started!');
  setInterval(()=>{
    const viewers=Math.floor(R_()*500)+50;
    const comments=['Gg!','Play better!','W stream','So fast!','Hello from chat'];
    const c=comments[R_*comments.length|0];
    $('streamChat').innerHTML+=`<div>Viewer${Math.floor(R_*1000)}: ${c}</div>`;
    $('streamChat').scrollTop=$('streamChat').scrollHeight;
  },3000);
};

// Admin Panel Actions
$('bAdminGive').onclick=()=>{
  const cur=$('adminCur').value,amt=+($('adminAmt').value||0);
  for(let u in db.users){db.users[u][cur]=(db.users[u][cur]||0)+amt}
  sv();menu();toast('Given '+amt+' '+cur+' to everyone!');
};
$('bAdminDisc').onclick=()=>{db.shopDisc=+($('adminDisc').value);sv();toast('Shop discount set to '+db.shopDisc+'%');};
$('bAdminVip').onclick=()=>{for(let u in db.users)db.users[u].vip=true;sv();menu();toast('VIP given to everyone!');};

// ---------- Three.js & Maps ----------
const HW=40,HL=62,ZN=52;
const rn=new THREE.WebGLRenderer({canvas:$('c'),antialias:false}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.1,320);
sc.background=new THREE.Color(0x0b1220);sc.add(new THREE.HemisphereLight(0xffffff,0x667766,.95));const sun=new THREE.DirectionalLight(0xffffff,.65);sun.position.set(30,60,20);sc.add(sun);
function rs(){rn.setPixelRatio(Math.min(devicePixelRatio||1,db.set.q==2?2:1.15));rn.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',rs);rs();

const TH=[
  {g:0x6dbb4f,s:0x8ecbf0,l:0x2f9a46,r:0x8a8d94,m:0x7f8fa6}, // Valley
  {g:0xe8eff7,s:0xbcd3e8,l:0xcfe3ef,r:0x9fb3c8,m:0xdfe9f3}, // Snow
  {g:0xe0be72,s:0xf2d9a0,l:0x8a9a3a,r:0xb08a5a,m:0xc79a62}, // Desert
  {g:0x2f5a2c,s:0x1d2b36,l:0x1f5a2c,r:0x4a4f57,m:0x26343a}, // Dark Forest
  {g:0x111827,s:0x1f2937,l:0x3b82f6,r:0x4f46e5,m:0x1e1b4b}, // Cyber Neon (+4 maps)
  {g:0x7f1d1d,s:0x450a0a,l:0xef4444,r:0x991b1b,m:0x581c87}, // Volcano Inferno
  {g:0x78350f,s:0x451a03,l:0xd97706,r:0xb45309,m:0x92400e}, // Ancient Ruins
  {g:0x0e7490,s:0x082f49,l:0x22d3ee,r:0x0369a1,m:0x164e63}, // Crystal Caves
  {g:0x0284c7,s:0xbae6fd,l:0x38bdf8,r:0x0284c7,m:0x38bdf8}  // Sky Islands
];
const lam=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})),rng=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
function tex(c){const k=document.createElement('canvas');k.width=k.height=32;const x=k.getContext('2d');x.fillStyle=c;x.fillRect(0,0,32,32);for(let i=0;i<90;i++){x.fillStyle=R_()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.07)';x.fillRect(R_()*32|0,R_()*32|0,3,3)}const t=new THREE.CanvasTexture(k);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(300,300);t.magFilter=THREE.NearestFilter;return t}

function buildMap(seed,th){
  if(world)sc.remove(world);world=new THREE.Group();sc.add(world);const T_=TH[th],r=rng(seed),d=new THREE.Object3D();B=[];
  sc.background=new THREE.Color(T_.s);sc.fog=new THREE.Fog(T_.s,70,280);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(900,900),new THREE.MeshLambertMaterial({map:tex('#'+new THREE.Color(T_.g).getHexString())}));gr.rotation.x=-Math.PI/2;gr.position.y=-.02;world.add(gr);
  const ar=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,HL*2),lam(new THREE.Color(T_.g).offsetHSL(0,0,.07)));ar.rotation.x=-Math.PI/2;ar.position.y=.03;world.add(ar);
  [-1,1].forEach(s=>{
    const c=s<0?0x3b82f6:0xf59e0b,z=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,HL-ZN),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.7}));z.rotation.x=-Math.PI/2;z.position.set(0,.06,s*(ZN+HL)/2);world.add(z);
    const ln=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,.7),new THREE.MeshBasicMaterial({color:0xffffff}));ln.rotation.x=-Math.PI/2;ln.position.set(0,.07,s*ZN);world.add(ln);
  });
  // Realistic barrier lines & flat surface setup
  for(let i=0;i<20;i++){
    const w=3+r()*4, dd=3+r()*4, h=1+r()*3;
    const x=(r()-.5)*(HW*2-8), z=(r()-.5)*(ZN*2-8);
    const geo=new THREE.BoxGeometry(w,h,dd),m=new THREE.Mesh(geo,lam(T_.r));m.position.set(x,h/2,z);world.add(m);
    B.push({x,z,w,d:dd,h});
  }
}

// ---------- Character (Rounded Corners, Real Icons / Face, Chaser/Runner Weapons) ----------
function box(w,h,d,c,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),lam(c));m.position.set(x,y,z);return m}
function label(t){const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');x.font='bold 56px sans-serif';x.textAlign='center';x.fillStyle='#fff';x.strokeStyle='#000';x.lineWidth=9;x.strokeText(t,256,66);x.fillText(t,256,66);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));s.scale.set(3.4,.64,1);s.position.y=3.5;return s}
let FT=null;function face(){if(FT)return FT;const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d');x.fillStyle='#111';[21,43].forEach(e=>{x.beginPath();x.ellipse(e,26,4,7,0,0,7);x.fill()});x.lineWidth=5;x.lineCap='round';x.strokeStyle='#111';x.beginPath();x.arc(32,33,15,.2*Math.PI,.8*Math.PI);x.stroke();return FT=new THREE.CanvasTexture(k)}
const SHG=new THREE.CircleGeometry(.75,14),SHM=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false});

function mkChar(col,name,team){
  const g=new THREE.Group(),u=g.userData,sk=0xf1c27d,P=[];g.rotation.order='YXZ';
  const torso=box(1.1,1.1,.55,col,0,1.55,0);g.add(torso);
  const head=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,.62,14),lam(sk));head.position.y=2.42;g.add(head);
  head.add(new THREE.Mesh(new THREE.CylinderGeometry(.406,.406,.62,12,1,true,Math.PI-.75,1.5),new THREE.MeshBasicMaterial({map:face(),transparent:true})));
  
  // Add weapon if Chaser (knife)
  if(team=='C'){
    const knife=box(.15,.8,.1,0xcccccc,0.4,-0.5,0.3);
    torso.add(knife);
  }

  const limb=(w,h,c,x,y,c2,sp)=>{const p=new THREE.Group();p.position.set(x,y,0);p.add(box(w,h*sp,.5,c,0,-h*sp/2,0));p.add(box(w,h*(1-sp),.5,c2,0,-h*sp-h*(1-sp)/2,0));g.add(p);P.push(p.children[0],p.children[1]);return p};
  u.lA=limb(.5,1.05,col,-.82,2.05,sk,.45);u.rA=limb(.5,1.05,col,.82,2.05,sk,.45);u.lL=limb(.52,1,0x3a4256,-.27,1,0x1f2937,.8);u.rL=limb(.52,1,0x3a4256,.27,1,0x1f2937,.8);
  u.parts=[torso,head,...P];if(name)g.add(label(name));return g;
}

const RG=[],_q=new THREE.Quaternion(),_v=new THREE.Vector3(),_a=new THREE.Vector3(),_e=new THREE.Euler();
function ragdoll(p,c){
  p.out=true;const o=p.obj;if(!o)return;if(p.sh)act.remove(p.sh);const ps=o.userData.parts,t0=ps[0];o.updateMatrixWorld(true);
  const wp=ps.map(m=>m.getWorldPosition(new THREE.Vector3())),wq=ps.map(m=>m.getWorldQuaternion(new THREE.Quaternion())),an=wp.map(w=>t0.worldToLocal(w.clone()));
  ps.forEach((m,i)=>{act.add(m);m.position.copy(wp[i]);m.quaternion.copy(wq[i]);m.userData.v=new THREE.Vector3();m.userData.w=new THREE.Vector3()});act.remove(o);p.obj=null;p.rt=t0;
  let dx=R_()-.5,dz=R_()-.5;if(c){dx=p.pos.x-c.pos.x;dz=p.pos.z-c.pos.z}const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
  t0.userData.v.set(dx*9,7,dz*9);t0.userData.w.set(-dz*6+(R_()-.5)*4,(R_()-.5)*6,dx*6+(R_()-.5)*4);RG.push({ps,an,t:0,yaw:Math.atan2(dx,dz)});
  if(G&&p.id==G.lid)toast('You were caught! Revive system ready...');else beep(220);
}
function ragStep(R,dt){
  const t0=R.ps[0],u=t0.userData;R.t+=dt;u.v.y-=28*dt;t0.position.addScaledVector(u.v,dt);const ang=u.w.length()*dt;
  if(ang>1e-5){_q.setFromAxisAngle(_v.copy(u.w).normalize(),ang);t0.quaternion.premultiply(_q)}
  if(t0.position.y<.32){t0.position.y=.32;u.v.y=Math.abs(u.v.y)*.3;u.v.x*=.65;u.v.z*=.65;u.w.multiplyScalar(.6)}
  t0.updateMatrixWorld();for(let i=1;i<R.ps.length;i++){const m=R.ps[i],v=m.userData.v;_a.copy(R.an[i]);t0.localToWorld(_a);
  v.x+=((_a.x-m.position.x)*70-v.x*9)*dt;v.y+=((_a.y-m.position.y)*70-v.y*9-14)*dt;v.z+=((_a.z-m.position.z)*70-v.z*9)*dt;m.position.addScaledVector(v,dt);
  if(m.position.y<.22){m.position.y=.22;v.y=Math.max(0,v.y)}m.quaternion.slerp(t0.quaternion,Math.min(1,dt*5))}
}

// ---------- Physics & Movement ----------
function col(p){let h=0;for(const b of B){if(b.h<=p.pos.y+.5)continue;const cx=Math.max(b.x-b.w/2,Math.min(p.pos.x,b.x+b.w/2)),cz=Math.max(b.z-b.d/2,Math.min(p.pos.z,b.z+b.d/2));let dx=p.pos.x-cx,dz=p.pos.z-cz,d=Math.hypot(dx,dz);if(d<.5){if(d<1e-4){dx=1;dz=0;d=1}p.pos.x+=dx/d*(.5-d);p.pos.z+=dz/d*(.5-d);h=1}}return h}
function gy(p){let g=0;for(const b of B)if(b.h<=p.pos.y+.5&&Math.abs(p.pos.x-b.x)<b.w/2+.3&&Math.abs(p.pos.z-b.z)<b.d/2+.3)g=Math.max(g,b.h);return g}
function mv(p,dx,dz,s,dt){p.pos.x+=dx*s*dt;p.pos.z+=dz*s*dt;const h=col(p);p.vy-=28*dt;p.pos.y+=p.vy*dt;const g=gy(p);if(p.pos.y<=g){p.pos.y=g;p.vy=0;p.gr=true}else p.gr=false;
const lz=p.team=='C'?ZN-.6:HL-.5;p.pos.x=Math.max(-HW+.5,Math.min(HW-.5,p.pos.x));p.pos.z=Math.max(-lz,Math.min(lz,p.pos.z));return h}
const steer=(p,tx,tz,dt,k)=>{p.vx+=(tx-p.vx)*Math.min(1,dt*k);p.vz+=(tz-p.vz)*Math.min(1,dt*k)};

function anim(p,dt){
  const o=p.obj;if(!o)return;const dx=p.pos.x-p.last.x,dz=p.pos.z-p.last.z,sp=Math.hypot(dx,dz)/Math.max(dt,.001);p.last.copy(p.pos);p.sp+=(sp-p.sp)*Math.min(1,dt*10);
  const u=o.userData,g=gy(p),air=p.pos.y>g+.15;p.ph+=Math.min(p.sp,14)*dt*1.35;const k=Math.min(1,p.sp/4),sw=Math.sin(p.ph)*k;
  o.position.copy(p.pos);o.rotation.y=p.yaw;
  if(air){u.lL.rotation.x=.5;u.rL.rotation.x=-.5;u.lA.rotation.x=2.5;u.rA.rotation.x=2.5}
  else if(p.sliding){u.torso?.position?.set(0,0.8,0);u.lL.rotation.x=1.2;u.rL.rotation.x=-1.2;}
  else{u.lL.rotation.x=sw;u.rL.rotation.x=-sw;u.lA.rotation.x=-sw;u.rA.rotation.x=sw}
  if(p.sh){p.sh.position.set(p.pos.x,g+.05,p.pos.z);p.sh.scale.setScalar(Math.max(.5,1-(p.pos.y-g)*.12))}
}

// ---------- Controls & Pinch Zoom & Shift Lock ----------
const T={jx:0,jy:0,j:null,l:null,jump:0,ability:0,shiftLock:false};
let cy=0,cp=.35,zt=7,dist=7,xt=0,pinchDist=0;
const jb=$('jb'),jk=$('jk');

addEventListener('touchstart',e=>{
  if(!G||G.over)return;
  if(e.touches.length==2){pinchDist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);return}
  for(const t of e.changedTouches){
    if(t.target.closest&&t.target.closest('.btn'))continue;
    if(t.clientX<innerWidth*.45){
      // Dynamic joystick stays in current position
      T.j=t.identifier;T.ox=t.clientX;T.oy=t.clientY;jb.style.cssText=`left:${T.ox-50}px;top:${T.oy-50}px;bottom:auto;opacity:1`;
    }else if(T.l==null){T.l=t.identifier;T.lx=t.clientX;T.ly=t.clientY;}
  }
},{passive:false});

addEventListener('touchmove',e=>{
  if(!G||G.over)return;e.preventDefault();
  if(e.touches.length==2){
    const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
    zt=Math.max(2,Math.min(14,zt+(pinchDist-d)*0.02));pinchDist=d;return;
  }
  const S=db.set.sens*.006;
  for(const t of e.changedTouches){
    if(t.identifier===T.j){
      let vx=t.clientX-T.ox,vy=t.clientY-T.oy,l=Math.hypot(vx,vy);
      if(l>50){vx*=50/l;vy*=50/l}T.jx=vx/50;T.jy=vy/50;jk.style.transform=`translate(${vx}px,${vy}px)`;
    }else if(t.identifier===T.l){
      cy-=(t.clientX-T.lx)*S;cp=Math.max(-.4,Math.min(1.3,cp+(t.clientY-T.ly)*S));T.lx=t.clientX;T.ly=t.clientY;
    }
  }
},{passive:false});

const te=e=>{for(const t of e.changedTouches){if(t.identifier===T.j){T.j=null;T.jx=T.jy=0;jb.style.cssText='';jk.style.transform=''}if(t.identifier===T.l)T.l=null}};
addEventListener('touchend',te);addEventListener('touchcancel',te);

const bind=(id,dn,up)=>{const e=$(id);if(!e)return;e.addEventListener('touchstart',x=>{x.preventDefault();x.stopPropagation();dn()},{passive:false});if(up){e.addEventListener('touchend',up);e.addEventListener('touchcancel',up)}};
bind('bJ',()=>T.jump=1);
bind('bD',()=>T.ability=1);
bind('bS',()=>{T.shiftLock=!T.shiftLock;toast(T.shiftLock?'Shift Lock ON':'Shift Lock OFF')});
bind('bPause',()=>show('pauseModal'));$('bResGame').onclick=()=>show(null);$('bLeaveGame').onclick=leave;
bind('bInvBtn',()=>{me.coins+=500;me.gems+=50;me.diamonds+=50;sv();menu();toast('Invite reward claimed: +500 coins, 50 gems, 50 diamonds!')});
bind('bCtsBtn',()=>show('profModal'));
bind('bX',()=>{if(performance.now()<xt)leave();else{xt=performance.now()+2000;toast('Tap ✕ again to leave')}});

// ---------- Game Loop & Abilities ----------
function startGame(cfg,host){
  if(act)sc.remove(act);act=new THREE.Group();sc.add(act);RG.length=0;buildMap(cfg.seed,cfg.theme);
  const lid=net.peer?net.peer.id:'me',pl=cfg.players,cnt={R:0,C:0},tot={R:0,C:0};pl.forEach(d=>tot[d.team]++);
  G={host,lid,players:{},cd:5,T:240,tm:0,cross:0,need:3*Math.ceil(tot.R/2),over:0,ns:0,tk:{}};
  pl.forEach(d=>{
    const t=d.team,i=cnt[t]++,n=tot[t],pos=new THREE.Vector3((n>1?i/(n-1)-.5:0)*60,0,t=='R'?-(ZN+5):-6),yw=t=='R'?Math.PI:0;
    const p={id:d.id,name:d.name,team:t,bot:d.bot,pos,tp:pos.clone(),last:pos.clone(),yaw:yw,ty:yw,vy:0,vx:0,vz:0,sp:0,gr:1,out:false,cross:0,tgt:1,catches:0,ph:0,st:100,dc:0,dd:0,sliding:false,jit:R_()};
    p.obj=mkChar(t=='R'?0x3b82f6:0xef4444,d.id===lid?null:d.name,t);act.add(p.obj);p.sh=new THREE.Mesh(SHG,SHM);p.sh.rotation.x=-Math.PI/2;act.add(p.sh);G.players[d.id]=p;
  });
  const lp=G.players[lid];cy=lp.team=='R'?Math.PI:0;cp=.35;zt=dist=7;show(null);$('hud').hidden=false;$('hMsg').textContent='';
}

function local(lp,dt){
  const frz=G.cd>0&&lp.team=='C';let f=-T.jy,r=T.jx,l=Math.hypot(f,r),dx=0,dz=0;
  if(l>.08&&!frz){if(l>1){f/=l;r/=l;l=1}dx=-Math.sin(cy)*f+Math.cos(cy)*r;dz=-Math.cos(cy)*f-Math.sin(cy)*r;lp.ty=Math.atan2(-dx,-dz)}else l=0;
  
  let sp=lp.team=='C'?8:7.5; // Faster movement
  lp.dc=Math.max(0,lp.dc-dt);
  
  // Abilities: Chaser = Catch knife dash (2.3s, range 5); Runner = Directional Dash/Slide
  if(T.ability){
    T.ability=0;
    if(lp.dc<=0&&!frz){
      lp.dc=3;lp.dd=.35;let a=dx,b=dz;if(!a&&!b){a=-Math.sin(lp.yaw);b=-Math.cos(lp.yaw)}
      const m=Math.hypot(a,b)||1;lp.ddx=a/m;lp.ddz=b/m;lp.sliding=true;setTimeout(()=>lp.sliding=false,400);beep(600);
    }
  }
  if(T.jump){T.jump=0;if(lp.gr)lp.vy=11;}

  if(lp.dd>0){lp.dd-=dt;lp.vx=lp.ddx*22;lp.vz=lp.ddz*22}else steer(lp,dx*sp,dz*sp,dt,14);
  mv(lp,lp.vx,lp.vz,1,dt);lp.yaw=la(lp.yaw,lp.ty,Math.min(1,dt*16));
}

function ai(p,dt,run,ch){
  let tx,tz,sp=7;
  if(p.team=='C'){let b=run[0];if(b){tx=b.pos.x;tz=b.pos.z}}else{tz=p.tgt?ZN+6:-ZN-6;tx=0;}
  let vx=tx-p.pos.x,vz=tz-p.pos.z,l=Math.hypot(vx,vz)||1;vx/=l;vz/=l;
  steer(p,vx*sp,vz*sp,dt,10);mv(p,p.vx,p.vz,1,dt);
  if(Math.hypot(p.vx,p.vz)>.5){p.ty=Math.atan2(-p.vx,-p.vz);p.yaw=la(p.yaw,p.ty,Math.min(1,dt*10))}
}

function rules(dt){
  const pl=Object.values(G.players),run=pl.filter(p=>p.team=='R'&&!p.out),ch=pl.filter(p=>p.team=='C');
  for(const p of pl)if(p.bot&&!p.out)ai(p,dt,run,ch);
  if(G.cd>0)return;
  for(const c of ch)for(const r of run)if(!r.out&&Math.abs(r.pos.z)<=ZN&&Math.hypot(c.pos.x-r.pos.x,c.pos.z-r.pos.z)<2.2){c.catches++;ragdoll(r,c)}
  for(const r of run)if(!r.out&&((r.tgt==1&&r.pos.z>ZN)||(r.tgt==0&&r.pos.z<-ZN))){
    r.tgt^=1;r.cross++;G.cross++;
    if(r.id==G.lid){toast('Crossed finish line! (Locked in)');beep(900)}
  }
  if(G.cross>=G.need)fin('R',1);else if(!pl.some(p=>p.team=='R'&&!p.out)||G.T<=0)fin('C',1);
}

function sendW(){if(!L)return;const ps={},st={},f=n=>+n.toFixed(2);for(const p in G.players){const pl=G.players[p];ps[pl.id]=[f(pl.pos.x),f(pl.pos.y),f(pl.pos.z),f(pl.yaw)];st[pl.id]=[pl.out?1:0,pl.cross]}bc({t:'w',ps,st,cd:G.cd,T:G.T,cr:G.cross})}
function clientData(d){if(d.t=='lobby'){show('lobby');lobbyUI(d.l,'Lobby',0,d.readyList||{})}else if(d.t=='start')startGame(d.cfg,false);else if(d.t=='end'&&G)fin(d.win,0);else if(d.t=='w'&&G&&!G.over){for(const id in d.ps){const p=G.players[id],a=d.ps[id];if(!p||id===G.lid)continue;p.tp.set(a[0],a[1],a[2]);p.ty=a[3]}G.cd=d.cd;G.T=d.T;G.cross=d.cr}}

function fin(win,send){
  if(G.over)return;G.over=1;if(send)bc({t:'end',win});const lp=G.players[G.lid],won=lp.team==win;
  me.xp+=won?100:30;me.coins+=won?50:15;me.m++;won?me.w++:me.l++;sv();beep(won?900:200);
  $('rT').textContent=won?'🏆 Victory!':'💀 Defeat';$('rX').textContent=(win=='R'?'Runners':'Chasers')+' win!';setTimeout(()=>{if(G&&G.over)show('res')},1500);
}
function leave(){if(srch)srch.c=1;try{net.peer&&net.peer.destroy()}catch(e){}net={peer:null,hc:null};L=null;G=null;if(act){sc.remove(act);act=null}RG.length=0;menu()}
$('bBack').onclick=leave;$('bLeave').onclick=leave;

const hd=new THREE.Vector3(),sm=new THREE.Vector3();let smOk=0;
function update(dt){
  for(let i=RG.length-1;i>=0;i--){ragStep(RG[i],dt);if(RG[i].t>8){RG[i].ps.forEach(m=>act.remove(m));RG.splice(i,1)}}
  if(!G){smOk=0;return}const lp=G.players[G.lid],P=Object.values(G.players);
  if(!G.over){
    G.tm+=dt;if(G.cd>0)G.cd-=dt;else G.T-=dt;if(!lp.out)local(lp,dt);if(G.host)rules(dt);
    for(const p of P)if(p.id!==G.lid&&(!G.host||!p.bot)){p.pos.lerp(p.tp,Math.min(1,dt*12));p.yaw=la(p.yaw,p.ty,Math.min(1,dt*10))}
    G.ns+=dt;if(G.ns>.09){G.ns=0;if(G.host)sendW();else if(net.hc&&net.hc.open&&!lp.out)net.hc.send({t:'s',p:[lp.pos.x,lp.pos.y,lp.pos.z],r:lp.yaw})}
  }
  for(const p of P)if(!p.out)anim(p,dt);
  if(lp.out&&lp.rt)hd.set(lp.rt.position.x,lp.rt.position.y+1,lp.rt.position.z);else hd.set(lp.pos.x,lp.pos.y+2.3,lp.pos.z);
  if(!smOk){sm.copy(hd);smOk=1}sm.lerp(hd,Math.min(1,dt*18));dist+=(zt-dist)*Math.min(1,dt*8);const c=Math.cos(cp);
  
  // Shift Lock Camera Alignment
  if(T.shiftLock){cy=lp.yaw;lp.ty=lp.yaw;}

  cam.position.set(sm.x+Math.sin(cy)*c*dist,Math.max(.4,sm.y+Math.sin(cp)*dist),sm.z+Math.cos(cy)*c*dist);
  cam.lookAt(sm.x,sm.y+.3,sm.z);cam.updateProjectionMatrix();
  
  const m=Math.max(0,Math.ceil(G.cd>0?G.cd:G.T));$('hT').textContent=G.cd>0?'Starts in '+m:Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
  $('hI').textContent=(lp.team=='R'?'🏃 Runner: cross finish':'👹 Chaser: catch')+' • '+G.cross+'/'+G.need;
  $('stam').style.width=lp.st+'%';$('bD').style.setProperty('--p',(1-lp.dc/3)*100+'%');
  
  // 100x Better Mini-map
  const ctx=$('mm').getContext('2d'),sx=60/(HW*2),sz=60/(HL*2),X=v=>(v+HW)*sx,Z=v=>(v+HL)*sz;
  ctx.clearRect(0,0,60,93);ctx.fillStyle='#3b82f644';ctx.fillRect(0,0,60,40);ctx.fillStyle='#f59e0b44';ctx.fillRect(0,50,60,43);
  for(const p of P){if(p.out)continue;ctx.fillStyle=p.id==G.lid?'#fff':p.team=='R'?'#60a5fa':'#f87171';ctx.beginPath();ctx.arc(X(p.pos.x),Z(p.pos.z),3,0,7);ctx.fill()}
}
let lt=performance.now();(function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-lt)/1000);lt=t;update(dt);rn.render(sc,cam)})(lt);

// ---------- Lobby & Multiplayer ----------
const bc=m=>{if(L&&L.cn)L.cn.forEach(c=>c.open&&c.send(m))};
function lobbyUI(names,title,host,readyMap){
  $('lT').textContent=title;
  $('lL').innerHTML=names.map(n=>`👤 ${n} ${readyMap&&readyMap[n]?'✅ Ready':''}`).join('<br>');
  if(host)$('bStart').hidden=false;
}
function newL(peer,code,find){const[a,b]=sz($('size').value);L={host:true,code,find,nR:a,nC:b,max:a+b,pref:$('role').value,theme:+$('theme').value,size:$('size').value,hu:[{id:peer?peer.id:'me',name:me.name}],ready:{[me.name]:true},cn:[],started:false}}
function lobbyHost(peer,code,find){net.peer=peer;newL(peer,code,find);peer.on('connection',c=>{c.on('open',()=>{});c.on('data',d=>hostData(c,d));c.on('close',()=>drop(c.peer))});show('lobby');hostUI()}
const hostUI=()=>lobbyUI(L.hu.map(h=>h.name),(L.find?'Online match':'Room code: '+L.code),1,L.ready);
function hostData(c,d){
  if(!L)return;
  if(d.t=='hello'&&!L.started&&L.hu.length<L.max){L.hu.push({id:c.peer,name:d.name});L.ready[d.name]=false;L.cn.push(c);hostUI();bc({t:'lobby',l:L.hu.map(h=>h.name),readyList:L.ready})}
  else if(d.t=='ready'){L.ready[d.name]=true;hostUI();bc({t:'lobby',l:L.hu.map(h=>h.name),readyList:L.ready})}
  else if(d.t=='chat'){db.globalChat=db.globalChat||[];db.globalChat.push({user:d.user,msg:d.msg});sv();renderChat()}
}
function drop(id){if(!L)return;L.hu=L.hu.filter(h=>h.id!=id);hostUI()}
function hostStart(){
  L.started=true;let pref=L.pref;if(pref=='X')pref=R_()<.5?'R':'C';const cnt={R:0,C:0},mx={R:L.nR,C:L.nC},pl=[];
  L.hu.forEach((h,i)=>{let t=i==0?pref:(cnt.R<mx.R?'R':'C');cnt[t]++;pl.push({id:h.id,name:h.name,team:t,bot:false})});
  for(const t of['R','C'])while(cnt[t]<mx[t]){cnt[t]++;pl.push({id:'b'+pl.length,name:'Bot',team:t,bot:true})}
  const cfg={players:pl,seed:R_()*1e9|0,theme:L.theme,size:L.size};bc({t:'start',cfg});startGame(cfg,true);
}
$('bReady').onclick=()=>{if(L&&!L.host){net.hc.send({t:'ready',name:me.name});toast('Ready clicked!');}else if(L&&L.host){L.ready[me.name]=true;hostUI()}};
$('bStart').onclick=()=>L&&L.host&&hostStart();

const tryHost=id=>new Promise(res=>{let dn=0;const p=new Peer(id),f=v=>{if(dn)return;dn=1;if(!v)try{p.destroy()}catch(e){}res(v)};p.on('open',()=>f(p));p.on('error',()=>f(0));setTimeout(()=>f(0),8000)});
const joinTo=id=>new Promise(res=>{let ok=0,dn=0;const pr=new Peer(),f=v=>{if(dn)return;dn=1;if(!v)try{pr.destroy()}catch(e){}res(v)};pr.on('error',()=>f(0));pr.on('open',()=>{const c=pr.connect(id);c.on('open',()=>c.send({t:'hello',name:me.name}));c.on('data',d=>{if(!ok){if(d.t=='lobby'){ok=1;net.peer=pr;net.hc=c;f(1)}}clientData(d)});c.on('close',()=>{if(ok)leave()})});setTimeout(()=>f(0),8000)});

$('bFind').onclick=async()=>{show('lobby');srch={c:0};lobbyUI([],'Searching online...',0);const sz_=$('size').value;for(let s=0;s<4;s++){const id='hvq-'+sz_+'-'+s,h=await tryHost(id);if(h){lobbyHost(h,id,1);return}if(await joinTo(id))return}};
$('bCreate').onclick=async()=>{show('lobby');const code=Math.random().toString(36).substring(2,7).toUpperCase(),h=await tryHost('hvr-'+code);h?lobbyHost(h,code,0):toast('Room error');};
$('bJoin').onclick=async()=>{const c=$('code').value.trim().toUpperCase();if(c.length<5)return;show('lobby');await joinTo('hvr-'+c)};
$('bBots').onclick=()=>{newL(null,'',0);hostStart()};

if(db.s&&db.users[db.s])enter(db.s);else show('auth');
