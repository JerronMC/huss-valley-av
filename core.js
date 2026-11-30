'use strict';
// ===== HUSS VALLEY v3 - core: storage, icons, audio, data =====
const $=id=>document.getElementById(id),R_=Math.random,E=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const esc=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
let db=null;try{db=JSON.parse(localStorage.getItem('hv_db')||localStorage.getItem('hv_db_bak')||'null')}catch(e){}
db=db||{users:{}};db.users=db.users||{};db.set=Object.assign({sens:1,q:1,mus:.5,sfx:.7,sl:0,track:0},db.set);db.dm=db.dm||{};
// accounts are only ever written, never auto-removed or logged out. Two copies are kept.
const sv=()=>{try{const s=JSON.stringify(db);localStorage.setItem('hv_db',s);localStorage.setItem('hv_db_bak',s)}catch(e){}};
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
const hs=s=>{let h=5381;for(const c of s)h=((h<<5)+h+c.charCodeAt(0))|0;return''+h};
const ADMINS=['jerron','jimuel'],isAdm=n=>ADMINS.includes(String(n).toLowerCase());
const fixU=u=>{const d={pw:'',xp:0,coins:500,gems:20,dia:5,w:0,l:0,m:0,c:0,x:0,rv:0,bio:'',pic:null,av:{sk:0,sh:0,hat:0,au:0},own:['sk0','sk1','sk2','sh0','sh1','h0','a0'],fr:[],disc:0,vip:0,prem:0,mis:{},mc:{},mday:'',dly:'',streak:0,refd:{},pend:null,mute:0,fol:[],fers:[],likes:0,lk:[],up:{sp:0,st:0,dc:0},ttl:'',ncol:''};for(const k in d)if(u[k]===undefined)u[k]=d[k];return u};
Object.values(db.users).forEach(fixU);
const lvl=x=>Math.floor(Math.sqrt(x/50))+1;
// ---------- icons (inline SVG, no emoji) ----------
const IC={play:'M8 5v14l11-7z',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c3 0 5 2 5 5"/>',
shop:'<path d="M5 8h14l1 13H4z"/><path d="M9 8a3 3 0 016 0"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',trophy:'<path d="M8 4h8v6a4 4 0 01-8 0z"/><path d="M8 6H4v2a4 4 0 004 4M16 6h4v2a4 4 0 01-4 4M12 14v4M8 21h8"/>',
chat:'<path d="M4 5h16v11H9l-5 4z"/>',music:'<path d="M9 18V5l10-2v13"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>',gear:'<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
pause:'<path d="M8 5v14M16 5v14" stroke-width="3.2"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',live:'<circle cx="12" cy="12" r="2"/><path d="M7 7a7 7 0 000 10M17 7a7 7 0 010 10M4 4a11 11 0 000 16M20 4a11 11 0 010 16"/>',
gem:'<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l-2 6 5 12 5-12-2-6"/>',dia:'<path d="M12 2l9 10-9 10-9-10z"/><path d="M3 12h18"/>',coin:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>',
crown:'<path d="M3 18L2 8l5 4 5-8 5 8 5-4-1 10z"/>',star:'<path d="M12 2l3 7 7 1-5.3 4.8 1.6 7.2L12 18l-6.3 4 1.6-7.2L2 10l7-1z"/>',shield:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',knife:'<path d="M4 20L16 8M16 8l4-5-1 7z"/><path d="M4 20l3-1"/>',slash:'<path d="M5 19L19 5M13 5h6v6"/>',lock:'<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',check:'<path d="M4 12l5 5L20 6"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-5-5"/>',send:'<path d="M3 11l18-8-8 18-2-8z"/>',gift:'<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M12 9v12M3 13h18M12 9c-3 0-5-1-5-3s3-2 5 3c2-5 5-5 5-3s-2 3-5 3"/>',
edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',out:'<path d="M9 4H4v16h5M16 8l4 4-4 4M20 12H9"/>',flag:'<path d="M5 21V4M5 4h13l-3 4 3 4H5"/>',med:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 3 4 3 4-3 4-3"/><path d="M9 9.5v.5M15 9.5v.5" stroke-width="2.5"/>',
vol:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8a5 5 0 010 8"/>',home:'<path d="M3 11l9-8 9 8v9h-6v-6H9v6H3z"/>',moon:'<path d="M20 14A8 8 0 019 3a9 9 0 1011 11z"/>',rain:'<path d="M7 15a5 5 0 01-1-9.8A6 6 0 0117 7a4 4 0 010 8zM8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
bio:'<circle cx="12" cy="12" r="2"/><path d="M12 3a9 9 0 017.8 4.5M12 3a9 9 0 00-7.8 4.5M4.2 16.5A9 9 0 0012 21M19.8 16.5A9 9 0 0112 21"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',cam:'<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/>',arrow:'<path d="M9 5l7 7-7 7"/>',
mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',skull:'<path d="M12 3a8 8 0 00-5 14v3h10v-3a8 8 0 00-5-14z"/><path d="M9 12v1M15 12v1" stroke-width="2.5"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" stroke-width="2.5"/>'};
const ic=(n,s)=>'<svg class="ic" viewBox="0 0 24 24" width="'+(s||20)+'" height="'+(s||20)+'" fill="'+(n=='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(IC[n][0]=='<'?IC[n]:'<path d="'+IC[n]+'"/>')+'</svg>';
// ---------- avatar data ----------
const SK=[0xf1c27d,0xffdbac,0xe0ac69,0xc68642,0x8d5524,0x6b4423,0xa8e6cf,0xcfc5ff],SH=[0x3b82f6,0xef4444,0x22c55e,0xf59e0b,0xa855f7,0xec4899,0x14b8a6,0x111827],AU=[0,0x60a5fa,0xfacc15,0xf472b6,0x4ade80,-1],HT=['None','Cap','Horns','Crown','Halo','Wizard Hat'],AUN=['None','Blue','Gold','Pink','Green','Rainbow'];
const hx=n=>'#'+(n<0?0:n).toString(16).padStart(6,'0');
function avSVG(a,s){a=a||{sk:0,sh:0,hat:0};s=s||44;const sk=hx(SK[a.sk]||SK[0]),sh=hx(SH[a.sh]||SH[0]);let hat='';
if(a.hat==1)hat='<path d="M10 14a10 7 0 0120 0z" fill="#ef4444"/><rect x="8" y="13" width="26" height="3" rx="1.5" fill="#b91c1c"/>';if(a.hat==2)hat='<path d="M11 14l-3-9 6 5zM29 14l3-9-6 5z" fill="#e5e7eb"/>';if(a.hat==3)hat='<path d="M10 14l-1-9 5 4 6-6 6 6 5-4-1 9z" fill="#facc15"/>';if(a.hat==4)hat='<ellipse cx="20" cy="5" rx="9" ry="2.6" fill="none" stroke="#fde047" stroke-width="2.2"/>';if(a.hat==5)hat='<path d="M20 -2l9 16H11z" fill="#7c3aed"/><rect x="8" y="12" width="24" height="3" rx="1.5" fill="#5b21b6"/>';
return'<svg viewBox="0 0 40 40" width="'+s+'" height="'+s+'"><rect width="40" height="40" rx="12" fill="#1e293b"/><rect x="6" y="27" width="28" height="16" rx="8" fill="'+sh+'"/><rect x="10" y="9" width="20" height="19" rx="8" fill="'+sk+'"/><circle cx="16" cy="19" r="1.8" fill="#111"/><circle cx="24" cy="19" r="1.8" fill="#111"/><path d="M16 23.5q4 3 8 0" stroke="#111" stroke-width="1.6" fill="none" stroke-linecap="round"/>'+hat+'</svg>'};
const pfp=(u,s)=>'<span class="pfp" style="width:'+(s||40)+'px;height:'+(s||40)+'px">'+(u&&u.pic?'<img src="'+u.pic+'">':avSVG(u&&u.av,s||40))+'</span>';
// ---------- shop catalogue ----------
const SHOP=[];SK.forEach((c,i)=>SHOP.push({id:'sk'+i,t:'Skin',n:'Skin '+(i+1),p:i<3?0:150*i,cu:'c',k:'sk',v:i,col:c}));SH.forEach((c,i)=>SHOP.push({id:'sh'+i,t:'Shirt',n:'Shirt '+(i+1),p:i<2?0:120*i,cu:'c',k:'sh',v:i,col:c}));
[[0,0,'c'],[1,200,'c'],[2,300,'c'],[3,25,'g'],[4,15,'g'],[5,400,'c']].forEach(([i,p,cu])=>SHOP.push({id:'h'+i,t:'Hat',n:HT[i],p,cu,k:'hat',v:i}));
[[0,0,'c'],[1,500,'c'],[2,30,'g'],[3,600,'c'],[4,40,'g'],[5,100,'d']].forEach(([i,p,cu])=>SHOP.push({id:'a'+i,t:'Aura',n:AUN[i]+' Aura',p,cu,k:'au',v:i,col:AU[i]}));
const PACKS=[{id:'pg',n:'20 Gems',d:'2000 coins',pay:{c:2000},get:{g:20}},{id:'pd',n:'10 Diamonds',d:'100 gems',pay:{g:100},get:{d:10}},{id:'pc',n:'1000 Coins',d:'10 gems',pay:{g:10},get:{c:1000}}];
const CU={c:'coin',g:'gem',d:'dia'},CK={c:'coins',g:'gems',d:'dia'};
// ---------- game modes (8) ----------
const MODES=[{id:'classic',n:'Classic Crossing',d:'Runners reach the gold finish zone. Chasers hunt.',T:240,ic:'flag'},{id:'survive',n:'Last Survivor',d:'No finish line. Outlast the clock.',T:150,nofin:1,ic:'shield'},{id:'infect',n:'Infection',d:'Caught runners turn into chasers.',T:200,infect:1,ic:'bio'},{id:'duel',n:'1v1 Duel',d:'Catch ends it instantly. Rematch swaps roles.',T:120,size:'1v1',duel:1,ic:'users'},
{id:'speed',n:'Speed Run',d:'Everything is faster. Short clock.',T:120,spd:1.3,ic:'bolt'},{id:'night',n:'Night Hunt',d:'Darkness falls. Stay sharp.',T:200,ev:'night',ic:'moon'},{id:'blood',n:'Blood Moon',d:'Red night. Chasers are faster.',T:200,ev:'blood',csp:1.1,ic:'skull'},{id:'rush',n:'Revive Rush',d:'Fast revives, long down time, team play.',T:240,rev:1.2,dn:40,ic:'med'}];
MODES.push({id:'blitz',n:'Blitz',d:'1.5x speed, 90 seconds. Chaos.',T:90,spd:1.5,ic:'bolt'},{id:'marathon',n:'Marathon',d:'Long clock, steady pace, survive.',T:360,nofin:1,spd:.95,ic:'flag'},{id:'ghost',n:'Ghost Night',d:'Dark and silent. Survive the night.',T:180,nofin:1,ev:'night',ic:'moon'},{id:'plague',n:'Plague Moon',d:'Infection under a blood moon.',T:200,infect:1,ev:'blood',csp:1.1,ic:'skull'},{id:'duel2',n:'2v2 Clash',d:'Two runners vs two chasers.',T:150,size:'2v2',ic:'users'},{id:'botfight',n:'Bot Fight',d:'Watch bots battle. You spectate.',T:150,size:'3v3',botfight:1,ic:'eye'});
const EVENTS=['none','rain','radioactive','night','blood','snow','storm'];
// ---------- missions ----------
const MIS=[{id:'m1',n:'Play 3 matches',s:'m',g:3,r:{c:150}},{id:'m2',n:'Win a match',s:'w',g:1,r:{c:200,g:2}},{id:'m3',n:'Catch 5 runners',s:'c',g:5,r:{c:200}},{id:'m4',n:'Reach the finish 3 times',s:'x',g:3,r:{c:250,g:3}},{id:'m5',n:'Revive 2 teammates',s:'rv',g:2,r:{c:200,d:2}},{id:'m6',n:'Use dash 15 times',s:'ds',g:15,r:{c:100}},{id:'m7',n:'Play 8 matches',s:'m',g:8,r:{g:8,d:3}},{id:'m8',n:'Send 5 chat messages',s:'ch',g:5,r:{c:80}}];
// ---------- audio ----------
let ac,mg,sg,musT=null,musI=-1,musEl=null;const own=[];
function A(){if(!ac){ac=new(window.AudioContext||webkitAudioContext)();mg=ac.createGain();sg=ac.createGain();mg.connect(ac.destination);sg.connect(ac.destination)}mg.gain.value=db.set.mus*.35;sg.gain.value=db.set.sfx;if(musEl)musEl.volume=db.set.mus;if(ac.state=='suspended')ac.resume();return ac}
function tone(f,t,d,ty,g,dst){const o=ac.createOscillator(),e=ac.createGain();o.type=ty;o.frequency.value=f;e.gain.setValueAtTime(g,t);e.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(e);e.connect(dst);o.start(t);o.stop(t+d+.02)}
const SF={click:[700],dash:[300,520],hit:[180,110],win:[520,660,880],lose:[300,220,160],coin:[880,1180],rev:[400,600,800],stab:[900,220],msg:[600,800]};
function sfx(n){try{A();const t=ac.currentTime;SF[n].forEach((f,i)=>tone(f,t+i*.07,.13,n=='hit'?'sawtooth':'triangle',.35,sg))}catch(e){}}
const beep=f=>sfx('click');
const TRK=[{n:'Valley Run',b:112,s:[0,2,4,7,9],r:196,w:'triangle'},{n:'Chase Beat',b:140,s:[0,3,5,7,10],r:165,w:'sawtooth'},{n:'Night Drive',b:96,s:[0,2,3,7,8],r:147,w:'sine'},{n:'Neon Sprint',b:128,s:[0,4,7,9,12],r:220,w:'square'},{n:'Chill Lobby',b:78,s:[0,2,4,7,11],r:174,w:'sine'},{n:'Final Hunt',b:152,s:[0,1,5,7,8],r:131,w:'sawtooth'}];
function musStop(){clearInterval(musT);musT=null;musI=-1;if(musEl){musEl.pause();musEl=null}}
function musPlay(i){try{A();if(i===musI&&(musT||musEl))return;musStop();if(i<0)return;musI=i;if(i>=100){musEl=new Audio(own[i-100].url);musEl.loop=true;musEl.volume=db.set.mus;musEl.play().catch(()=>{});return}
const T=TRK[i];let st=0;const sd=T.b*7+i;musT=setInterval(()=>{const t=ac.currentTime+.05,n=60/T.b/2,f=x=>T.r*Math.pow(2,x/12);if(st%2==0)tone(f(T.s[(st>>1)%5]-12),t,n*1.6,'triangle',.5,mg);if(st%4==0){const o=ac.createOscillator(),e=ac.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+.15);e.gain.setValueAtTime(.7,t);e.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(e);e.connect(mg);o.start(t);o.stop(t+.2)}
if(((st*7+sd)%5)<3)tone(f(T.s[(st*3+sd)%5]+12),t,n*.9,T.w,.16,mg);st++},60/T.b/2*1000)}catch(e){}}
// ---------- toast ----------
function toast(t){const d=E('div','toast',t);$('toasts').appendChild(d);setTimeout(()=>d.remove(),2600)}
