'use strict';
// ===== HUSS VALLEY Update 4 add-on =====
TH.push({n:'Candy Land',g:0xf9a8d4,a:0xfbcfe8,s:0xbae6fd,b:0xa78bfa,dc:'trees'},{n:'Neon Night',g:0x1e1b4b,a:0x312e81,s:0x0f0a2a,b:0x22d3ee,dc:'crystals',dark:1});
// ---- emotes + quick chat ----
const EMO=['Wave','Dance','Cheer','Flex','Spin','Jump','Clap','Salute','Laugh','Floss'],QC=['GG','Run!','Help!','Nice!','Behind you!','Thanks'];
(()=>{const w=$('emw');w.innerHTML='';w.classList.add('emg');
EMO.forEach((n,i)=>{const b=E('button','',n);b.onclick=()=>{w.hidden=true;const lp=G&&G.players[G.lid];if(!lp||lp.k=='d')return;lp.em=2.2;lp.emk=7+i;lp.ps=7+i;matchChat(null,'*'+n.toLowerCase()+'s*')};w.appendChild(b)});
const q=E('div','qc');QC.forEach(t=>{const b=E('button','',t);b.onclick=()=>{w.hidden=true;matchChat(null,t)};q.appendChild(b)});w.appendChild(q)})();
// ---- speech bubbles above characters ----
function bubble(p,m){if(!p||!p.obj)return;if(p.bub){p.obj.remove(p.bub);p.bub.material.map.dispose();p.bub.material.dispose();p.bub=null}
const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.font='bold 38px sans-serif';const t=m.length>26?m.slice(0,25)+'...':m,w=Math.min(500,x.measureText(t).width+44);
x.fillStyle='rgba(255,255,255,.96)';x.beginPath();x.roundRect?x.roundRect(256-w/2,14,w,70,22):x.rect(256-w/2,14,w,70);x.fill();x.beginPath();x.moveTo(240,84);x.lineTo(256,110);x.lineTo(272,84);x.fill();
x.fillStyle='#0f172a';x.textAlign='center';x.textBaseline='middle';x.fillText(t,256,50);
const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));sp.scale.set(2.8,.7,1);sp.position.set(0,3.5,0);sp.renderOrder=20;p.obj.add(sp);p.bub=sp;clearTimeout(p.bt);
p.bt=setTimeout(()=>{if(p.bub===sp){p.obj.remove(sp);sp.material.map.dispose();sp.material.dispose();p.bub=null}},4500)}
const _ci=chatIn;chatIn=function(n,m){_ci(n,m);if(G)bubble(Object.values(G.players).find(q=>q.name==n),String(m))};
// ---- customize UI ----
db.set.ui=Object.assign({js:1,ja:.55,jc:'#ffffff',jx:0,jy:0,bs:1,ba:1,bc:'',bx:0,by:0,ms:1},db.set.ui);
const ust=document.head.appendChild(document.createElement('style'));
function applyUI(){const u=db.set.ui;const jb=$('jb');jb.style.transform=`translate(${u.jx}px,${u.jy}px) scale(${u.js})`;jb.style.opacity=u.ja;$('jk').style.background=u.jc;T.jr=55*u.js;
const a=document.querySelector('.acts');a.style.transformOrigin='bottom right';a.style.transform=`translate(${u.bx}px,${u.by}px) scale(${u.bs})`;a.style.opacity=u.ba;
ust.textContent=u.bc?`.acts .btn{background:${u.bc}!important}`:'';$('mmw').style.transformOrigin='top left';$('mmw').style.transform=`scale(${u.ms})`}
applyUI();
const _pSet=pSet;pSet=function(P){_pSet(P);const u=db.set.ui,c=E('div','card');
const sl=(k,n,mn,mx,st)=>`<label>${n} <input type="range" data-k="${k}" min="${mn}" max="${mx}" step="${st}" value="${u[k]}"></label>`;
c.innerHTML='<h3>Customize controls</h3>'+sl('js','Joystick size',.6,1.6,.05)+sl('ja','Joystick opacity',.2,1,.05)+'<label>Joystick color <input type="color" data-k="jc" value="'+u.jc+'"></label>'+sl('jx','Joystick left/right',-120,200,5)+sl('jy','Joystick up/down',-120,60,5)
+sl('bs','Button size',.6,1.5,.05)+sl('ba','Button opacity',.2,1,.05)+'<label>Button color <input type="color" data-k="bc" value="'+(u.bc||'#334155')+'"></label>'+sl('bx','Buttons left/right',-200,60,5)+sl('by','Buttons up/down',-120,60,5)+sl('ms','Minimap size',.6,1.6,.05)
+'<label>Bot difficulty <select id="bd"><option value="1">Easy</option><option value="2">Normal</option><option value="3">Hard</option></select></label><button id="ur">Reset layout</button>';
P.appendChild(c);$('bd').value=db.set.bd||2;$('bd').onchange=e=>{db.set.bd=+e.target.value;sv()};
c.oninput=e=>{const k=e.target.dataset.k;if(!k)return;u[k]=e.target.type=='color'?e.target.value:+e.target.value;sv();applyUI()};
$('ur').onclick=()=>{Object.assign(u,{js:1,ja:.55,jc:'#ffffff',jx:0,jy:0,bs:1,ba:1,bc:'',bx:0,by:0,ms:1});sv();applyUI();tabGo('set')}};
// ---- host list (inside Live tab) ----
TABS.find(t=>t[0]=='live')[2]='Live+Hosts';
const FL={mix:'Users+Bots',users:'Users only',bots:'Bot fight'};
const _pLive=pLive;pLive=function(P){hdr(P,'Open Hosts','users');P.appendChild(E('small','','Rooms waiting for players. Tap Join.'));
if(!hostL.length)P.appendChild(E('div','card','<small>Nobody is hosting right now. Create a room in Play.</small>'));
hostL.filter(h=>h.n!=me.name).forEach(h=>{const c=E('div','card rowl','<span class="nm"><b>'+esc(h.n)+'</b><small>'+esc(h.mode||'Match')+' - '+h.cur+'/'+h.max+' - '+(FL[h.fill]||'')+'</small></span><button class="pri">Join</button>');
c.querySelector('button').onclick=async()=>{show('lobby');srch={c:0};lobbyUI({title:'Joining...',l:[]},0);let ok=await joinTo(h.code);if(!ok)ok=await joinTo(h.code);if(!ok)lobbyUI({title:'Room full or closed. Leave and retry.',l:[]},0)};P.appendChild(c)});_pLive(P)};
setInterval(()=>{try{if(me&&L&&L.host&&!L.started&&!L.find&&net.peer)hubSend({t:'host',on:1,code:net.peer.id,mode:(MODES.find(m=>m.id==L.mode)||{}).n,cur:L.hu.length,max:L.max,fill:L.fill})}catch(e){}},5000);
setInterval(()=>{try{if(G&&net.hc&&net.hc.open)net.hc.send({t:'pg',ts:performance.now(),rtt:PING})}catch(e){}},2000);
// ---- play: players mode ----
const _pPlay=pPlay;pPlay=function(P){_pPlay(P);const c=E('div','card');c.innerHTML='<label>Players <select id="fill"><option value="mix">Users + Bots</option><option value="users">Users only</option><option value="bots">Bot Fight (you watch)</option></select></label>';
const m=P.querySelector('.modes');m?m.after(c):P.appendChild(c);$('fill').value=PS.fill||'mix';$('fill').onchange=e=>PS.fill=e.target.value};
// ---- social ----
function viewProfile(n){const e=everyone().find(x=>x.n.toLowerCase()==n.toLowerCase());if(!e)return;const u=e.u||{},x=e.ex||{},fers=u.fers?u.fers.length:(x.fers||0),fol=u.fol?u.fol.length:(x.fol||0),lk=u.likes!=null?u.likes:(x.likes||0),m=$('modal');
const fo=()=>me.fol.includes(e.n);m.hidden=false;
m.innerHTML='<div class="card"><div class="prow">'+pfp(u.av?u:{av:e.av},64)+'<div><b>'+esc(e.n)+(isAdm(e.n)?' (Admin)':'')+'</b><small>Lv '+lvl(e.xp||0)+(u.ttl?' - '+esc(u.ttl):'')+(e.on?' - online':'')+'</small><small>'+esc(u.bio||'')+'</small></div></div><div class="stats4"><span><b>'+fers+'</b>Followers</span><span><b>'+fol+'</b>Following</span><span><b>'+lk+'</b>Likes</span><span><b>'+(e.w||0)+'</b>Wins</span></div><div class="row2"><button id="vf" class="pri"></button><button id="vl"></button><button id="vd">Duel</button><button id="vr">Report</button><button id="vx">Close</button></div></div>';
const up=()=>{$('vf').textContent=fo()?'Following':'Follow';$('vl').textContent=me.lk.includes(e.n)?'Liked':'Like'};up();
const loc=db.users[e.n];
$('vf').onclick=()=>{const on=!fo();if(on)me.fol.push(e.n);else me.fol=me.fol.filter(z=>z!=e.n);if(loc){loc.fers=loc.fers||[];loc.fers=loc.fers.filter(z=>z!=me.name);if(on)loc.fers.push(me.name)}hubSend({t:'fol',to:e.n,on:on?1:0});sv();up()};
$('vl').onclick=()=>{if(me.lk.includes(e.n))return;me.lk.push(e.n);if(loc)loc.likes=(loc.likes||0)+1;hubSend({t:'lik',to:e.n});sv();up();toast('Liked')};
$('vr').onclick=()=>repForm('player',e.n);$('vd').onclick=()=>{m.hidden=true;m.innerHTML='';duel(e.n)};$('vx').onclick=()=>{m.hidden=true;m.innerHTML=''}}
const _pPpl=pPpl;pPpl=function(P){_pPpl(P);P.addEventListener('click',ev=>{const n=ev.target.closest('.nm');if(n&&n.firstChild&&n.firstChild.textContent)viewProfile(n.firstChild.textContent.trim())});P.appendChild(E('small','','Tap a name to view their profile.'))};
const TITLES=['Rookie','Speedster','Slayer','Ghost','Legend','Huss King'],TCOST=[0,800,1500,3000,6000,12000],NCOL=['#38bdf8','#f472b6','#facc15','#4ade80','#a78bfa','#fb923c'];
const _pPro=pPro;pPro=function(P){_pPro(P);const c=E('div','card');
c.innerHTML='<h3>Social</h3><div class="stats4"><span><b>'+me.fers.length+'</b>Followers</span><span><b>'+me.fol.length+'</b>Following</span><span><b>'+me.likes+'</b>Likes</span><span><b>'+me.fr.length+'</b>Friends</span></div><small>Followers: '+(me.fers.map(esc).join(', ')||'none yet')+'</small><small>Following: '+(me.fol.map(esc).join(', ')||'nobody yet')+'</small>'
+'<label>Title <select id="ttl"><option value="">None</option>'+TITLES.map((t,i)=>me.own.includes('t'+i)?'<option>'+t+'</option>':'').join('')+'</select></label>'
+'<label>Name color <select id="ncl"><option value="">Default</option>'+NCOL.map((t,i)=>me.own.includes('n'+i)?'<option value="'+t+'" style="color:'+t+'">Color '+(i+1)+'</option>':'').join('')+'</select></label>';
P.appendChild(c);$('ttl').value=me.ttl||'';$('ncl').value=me.ncol||'';$('ttl').onchange=e=>{me.ttl=e.target.value;sv()};$('ncl').onchange=e=>{me.ncol=e.target.value;sv()}};
// ---- shop: upgrades, titles, name colors ----
const _pShop=pShop;pShop=function(P){_pShop(P);
P.appendChild(E('h3','','Upgrades'));const g=E('div','grid2');
[['sp','Speed','+1.5% speed per level'],['st','Stamina','Faster stamina regen'],['dc','Cooldowns','-2% dash/attack cooldown']].forEach(([k,n,d])=>{const lv=me.up[k]||0,co=price(300*(lv+1)),c=E('div','card');c.innerHTML='<b>'+n+' Lv '+lv+'/10</b><small>'+d+'</small>'+(lv>=10?'<span class="own">Max</span>':'<button class="pri">'+cur('c',co.toLocaleString())+'</button>');const b=c.querySelector('button');if(b)b.onclick=()=>pay({c:co},()=>{me.up[k]=lv+1;toast(n+' upgraded')});g.appendChild(c)});P.appendChild(g);
P.appendChild(E('h3','','Titles'));const t=E('div','grid2');
TITLES.forEach((n,i)=>{if(!TCOST[i])return;const o=me.own.includes('t'+i),c=E('div','card');c.innerHTML='<b>'+n+'</b><small>Shows on your profile</small>'+(o?'<span class="own">Owned</span>':'<button class="pri">'+cur('c',price(TCOST[i]).toLocaleString())+'</button>');const b=c.querySelector('button');if(b)b.onclick=()=>pay({c:price(TCOST[i])},()=>{me.own.push('t'+i);me.ttl=n;toast(n+' unlocked')});t.appendChild(c)});P.appendChild(t);
P.appendChild(E('h3','','Name colors'));const n=E('div','grid2');
NCOL.forEach((k,i)=>{const o=me.own.includes('n'+i),c=E('div','card');c.innerHTML='<b style="color:'+k+'">Color '+(i+1)+'</b>'+(o?'<span class="own">Owned</span>':'<button class="pri">'+cur('c',price(1000).toLocaleString())+'</button>');const b=c.querySelector('button');if(b)b.onclick=()=>pay({c:price(1000)},()=>{me.own.push('n'+i);me.ncol=k;toast('Color unlocked')});n.appendChild(c)});P.appendChild(n)};
// ---- admin extras ----
const _pAdm=pAdm;pAdm=function(P){_pAdm(P);const c=E('div','card adm');
c.innerHTML='<h3>Quick actions</h3><small>Online '+online.length+' - Live '+liveL.length+' - Hosts '+hostL.length+' - Accounts on this phone '+Object.keys(db.users).length+'</small><div class="qa"></div><h3>Online users</h3><div class="ou"></div>';P.appendChild(c);
const run=cmd=>{$('cmd').value=cmd;$('run').click()};
['event rain','event night','event blood','event storm','event snow','event none','give everyone coin 1000','give everyone gem 5','give everyone diamond 2','discount everything 50','discount everything 0','revive all','invite everyone','announce Update 4 is live!'].forEach(k=>{const b=E('button','',k);b.onclick=()=>run(k);c.querySelector('.qa').appendChild(b)});
const ou=c.querySelector('.ou');if(!online.length)ou.innerHTML='<small>Nobody online.</small>';
online.forEach(o=>{const r=E('div','rowl','<span class="nm">'+esc(o.n)+'</span>');[['Mute','mute '+o.n],['Unmute','unmute '+o.n],['+500','give '+o.n+' coin 500'],['VIP','give vip '+o.n],['Invite','invite '+o.n]].forEach(([l,k])=>{const b=E('button','',l);b.onclick=()=>run(k);r.appendChild(b)});ou.appendChild(r)})};
