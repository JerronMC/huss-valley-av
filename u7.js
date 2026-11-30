// ===== HUSS VALLEY Update 7: bans, 70+ shop items, 16 modes, 90 admin tools, 57 settings, compact UI =====
(()=>{
const S7=()=>{db.set.x7=db.set.x7||{};return db.set.x7};
const esc7=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
// ---------------- SETTINGS DEFINITIONS (group,key,label,type,default,extra) ----------------
const COLS=[['','Blue (default)'],['#22c55e','Green'],['#ef4444','Red'],['#f59e0b','Orange'],['#a855f7','Purple'],['#ec4899','Pink'],['#14b8a6','Teal'],['#64748b','Gray']];
const ST7=[
['Display','uz','Menu size','r',.85,[.6,1.2,.05]],['Display','hudop','HUD opacity','r',1,[.3,1,.05]],['Display','bright','Brightness','r',1,[.6,1.4,.05]],['Display','contr','Contrast','r',1,[.7,1.4,.05]],['Display','sat','Saturation','r',1,[0,2,.1]],
['Display','filt','Color filter','s','none',[['none','None'],['gray','Grayscale'],['sepia','Sepia'],['hue1','Hue shift 1'],['hue2','Hue shift 2'],['hc','High contrast']]],
['Display','rad','Corner roundness','r',14,[2,26,2]],['Display','acc','Accent color','s','',COLS],['Display','mbgop','Menu background strength','r',1,[.2,1,.05]],
['Display','rm','Reduce motion','c',0],['Display','noblur','Disable blur (faster)','c',0],['Display','nobg','Stop animated menu background','c',0],['Display','cmp','Compact cards','c',0],['Display','bold','Bold text','c',0],
['Menu','gc','Shop items per row','s','0',[['0','Auto'],['3','3'],['4','4'],['5','5'],['6','6'],['7','7'],['8','8']]],['Menu','navw','Menu bar width','r',74,[50,96,4]],['Menu','nolabel','Icon-only menu bar','c',0],
['Menu','hidetoast','Hide popup notices','c',0],['Menu','showfps','Show FPS','c',0],['Menu','showclock','Show clock','c',0],['Menu','wake','Keep screen awake','c',0],['Menu','confq','Confirm before leaving a match','c',0],
['Menu','chfs','Chat text size','r',1,[.8,1.5,.1]],['Menu','chh','Chat box height','r',150,[100,260,10]],['Menu','vipn','Gold VIP names in chat','c',1],['Menu','mbtn','Hide Invite button','c',0],
['Menu','hidelv','Hide level badge','c',0],['Menu','hidecoin','Hide coins badge','c',0],['Menu','hidegem','Hide gems badge','c',0],['Menu','hidedia','Hide diamonds badge','c',0],['Menu','badges','Hide VIP/Premium/Admin tags','c',0],
['HUD','mm','Show minimap','c',1],['HUD','mmsz','Minimap size','r',1,[.6,1.5,.1]],['HUD','stam','Show stamina bar','c',1],['HUD','timer','Show timer','c',1],['HUD','info','Show match info','c',1],['HUD','hp','Show players left','c',1],
['HUD','feed','Show event feed','c',1],['HUD','bub','Show chat bubbles','c',1],['HUD','hudsc','Top HUD size','r',1,[.6,1.3,.1]],['HUD','btnlbl','Show button labels','c',1],['HUD','bem','Show emote button','c',1],['HUD','bchat','Show chat button','c',1],['HUD','bsl','Show shift-lock button','c',1],['HUD','clean','Clean screen (hide HUD extras)','c',0],
['Game','abcd','Your ability cooldown (seconds)','r',.5,[.1,10,.1]],['Game','fov','Field of view','r',70,[55,95,1]],['Game','camd','Camera distance','r',1,[.7,1.5,.1]],['Game','rsc','Render scale (lower = faster)','r',1,[.5,1.2,.1]],['Game','fogk','Fog distance','r',1,[.5,2,.1]],
['Audio','hap','Vibration feedback','c',0],['Audio','mc','Mute coin sound','c',0],['Audio','mmsg','Mute message sound','c',0],['Audio','mw','Mute win sound','c',0],['Audio','mr','Mute revive sound','c',0],['Audio','md','Mute dash sound','c',0],['Audio','mh','Mute hit sound','c',0],['Audio','mcl','Mute click sound','c',0]
];
const DEF={};ST7.forEach(x=>DEF[x[1]]=x[4]);
const V=k=>{const v=S7()[k];return v===undefined?DEF[k]:v};
const R={
uz:v=>`#menu,#lobby .lcard,#res .card,#pause .card,#modal>*,#auth .card{zoom:${v}}#res .card{max-height:${Math.round(92/v)}vh;overflow-y:auto}`,
hudop:v=>`#hud .ui,#hud .btn,#hTop,#mmw{opacity:${v}}`,
rad:v=>`.card,.item,button:not(.btn),input,select{border-radius:${v}px!important}`,
acc:v=>`button.pri,nav button.on,button.on{background:${v}!important;border-color:${v}!important}`,
mbgop:v=>`.mbg{opacity:${v}}`,rm:()=>`*,*::before,*::after{animation:none!important;transition:none!important}`,
noblur:()=>`.card,.item,.pill,button{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}`,nobg:()=>`.mbg{animation:none!important}`,
cmp:()=>`.card{padding:6px!important;gap:4px!important;margin-bottom:6px!important}h2{margin:0 0 4px}h3{margin:6px 0 3px}`,bold:()=>`body{font-weight:600}`,
gc:v=>`.grid4{grid-template-columns:repeat(${v},1fr)!important}`,navw:v=>`nav{width:${v}px}`,nolabel:()=>`nav span{display:none}`,hidetoast:()=>`#toasts{display:none}`,
chfs:v=>`.cm,#chl div,#hchat{font-size:${13*v}px}`,chh:v=>`.chbox{height:${v}px}`,vipn:()=>`.vipn{color:inherit!important}`,mbtn:()=>`#bInv{display:none}`,
hidelv:()=>`.mtop .pill:nth-last-of-type(4){display:none}`,hidecoin:()=>`.mtop .pill:nth-last-of-type(3){display:none}`,hidegem:()=>`.mtop .pill:nth-last-of-type(2){display:none}`,hidedia:()=>`.mtop .pill:nth-last-of-type(1){display:none}`,
badges:()=>`.who .vip,.who .prm,.who .adm{display:none}`,
mm:()=>`#mmw{display:none!important}`,mmsz:v=>`#mmw{transform-origin:top left;transform:scale(${v})}`,stam:()=>`#stamw{display:none}`,timer:()=>`#hT{display:none}`,info:()=>`#hI{display:none}`,hp:()=>`#hP{display:none}`,
feed:()=>`#hfeed{display:none}`,bub:()=>`#hchat{display:none}`,hudsc:v=>`#hTop{transform:scale(${v});transform-origin:top center}`,btnlbl:()=>`.acts .btn small{display:none}`,
bem:()=>`#bEm{display:none}`,bchat:()=>`#bChat{display:none}`,bsl:()=>`#bSL{display:none}`,clean:()=>`#hTop,#mmw,#hfeed,#hchat,#evb,#lvb{display:none!important}`
};
const ALWAYS=new Set(['uz']);
let st=document.createElement('style');st.id='s7';document.head.appendChild(st);
function ap7(){let c='';for(const k in R){const v=V(k);if(ALWAYS.has(k)||String(v)!=String(DEF[k]))c+=R[k](v)}
const b=+V('bright'),ct=+V('contr'),sa=+V('sat'),f=[];if(b!=1)f.push(`brightness(${b})`);if(ct!=1)f.push(`contrast(${ct})`);if(sa!=1)f.push(`saturate(${sa})`);
const fm={gray:'grayscale(1)',sepia:'sepia(1)',hue1:'hue-rotate(40deg)',hue2:'hue-rotate(180deg)',hc:'contrast(1.5) saturate(1.3)'}[V('filt')];if(fm)f.push(fm);if(f.length)c+=`canvas#c{filter:${f.join(' ')}}`;
st.textContent=c;try{rs()}catch(e){}wk()}
// FPS / clock
const fp=document.createElement('div');fp.id='x7fps';document.body.appendChild(fp);let fr=0,lt=performance.now();
(function tk(t){fr++;if(t-lt>=1000){let x='';if(V('showfps'))x+=Math.round(fr*1000/(t-lt))+' FPS';if(V('showclock'))x+=(x?'  ':'')+new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});fp.textContent=x;fp.style.display=x?'block':'none';fr=0;lt=t}requestAnimationFrame(tk)})(lt);
// wake lock
let wl=null;async function wk(){try{if(V('wake')==1&&navigator.wakeLock&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>wl=null)}else if(V('wake')!=1&&wl){wl.release();wl=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wk()});
// sound mutes + vibration
const SM={coin:'mc',msg:'mmsg',win:'mw',rev:'mr',dash:'md',hit:'mh',click:'mcl'};
const _sfx=sfx;sfx=function(n){if(SM[n]&&V(SM[n])==1)return;if(V('hap')==1&&navigator.vibrate&&['hit','stab','dash','win','rev'].includes(n)){try{navigator.vibrate(n=='win'?80:25)}catch(e){}}return _sfx(n)};
// confirm leave
const bq=$('bQuit'),bq0=bq.onclick;bq.onclick=function(e){if(V('confq')==1&&!confirm('Leave the match?'))return;return bq0&&bq0.call(this,e)};
// fog distance
const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);try{const k=+V('fogk');if(sc.fog&&k!=1){sc.fog.near*=k;sc.fog.far*=k}}catch(e){}return r};
// ---------------- SETTINGS PANEL ----------------
const _pSet=pSet;pSet=function(P){_pSet(P);const w=E('div','card');w.innerHTML='<h3>More settings ('+ST7.length+')</h3><small>Tap a group to open it. Changes apply instantly.</small>';
[...new Set(ST7.map(x=>x[0]))].forEach(g=>{const it=ST7.filter(x=>x[0]==g),d=document.createElement('details');d.className='set7';d.innerHTML='<summary>'+g+' ('+it.length+')</summary>';
it.forEach(([,k,l,t,def,ex])=>{const lb=document.createElement('label');lb.append(l+' ');let i;
if(t=='c'){i=document.createElement('input');i.type='checkbox';i.checked=V(k)==1;i.onchange=()=>{S7()[k]=i.checked?1:0;sv();ap7()}}
else if(t=='r'){i=document.createElement('input');i.type='range';i.min=ex[0];i.max=ex[1];i.step=ex[2];i.value=V(k);i.onchange=()=>{S7()[k]=+i.value;sv();ap7()}}
else{i=document.createElement('select');ex.forEach(([a,b])=>i.add(new Option(b,a)));i.value=V(k);i.onchange=()=>{S7()[k]=i.value;sv();ap7()}}
lb.append(i);d.append(lb)});w.append(d)});
const rb=E('button','sm','Reset all new settings');rb.onclick=()=>{db.set.x7={};sv();ap7();tabGo('set')};w.append(rb);P.appendChild(w)};
// ---------------- BAN SYSTEM ----------------
const BU={m:6e4,h:36e5,d:864e5,w:6048e5,mo:2592e6,y:31536e6};
const pdur=s=>{s=String(s||'').toLowerCase();if(/^(perm|permanent|forever)$/.test(s))return 0;const m=s.match(/^(\d+)(mo|m|h|d|w|y)$/);return m&&+m[1]>0?+m[1]*BU[m[2]]:null};
const fl=ms=>{if(!ms)return'Permanent';let s=Math.max(0,Math.ceil((ms-Date.now())/1e3));const d=Math.floor(s/86400);s%=86400;const h=Math.floor(s/3600);s%=3600;const m=Math.floor(s/60);return d?d+'d '+h+'h':h?h+'h '+m+'m':m?m+'m '+s%60+'s':s+'s'};
const bans=()=>{db.bans=db.bans||{};return db.bans};
const abn=n=>{const k=String(n).toLowerCase(),b=bans()[k];if(!b)return null;if(b.until&&b.until<Date.now()){delete bans()[k];sv();return null}return b};
const dev=()=>{try{const d=JSON.parse(localStorage.getItem('hv_devban')||'null');if(d&&(!d.until||d.until>Date.now()))return d;if(d)localStorage.removeItem('hv_devban')}catch(e){}return null};
const ov=document.createElement('div');ov.id='ban7';ov.hidden=true;document.body.appendChild(ov);let bt=0;
function hideB(){window.BAN8=0;ov.hidden=true;clearInterval(bt);bt=0}
function showB(b){const draw=()=>{if(b.until&&b.until<Date.now()){hideB();enf();return}ov.innerHTML='<div class="card"><h2>'+ic('shield',22)+' You are banned</h2><p>Reason: '+esc7(b.why||'No reason given')+'</p><p>Banned by: '+esc7(b.by||'Admin')+'</p><p><b>'+(b.until?'Time left: '+fl(b.until):'This ban is permanent')+'</b></p>'+(b.until?'<small>Ends '+esc7(new Date(b.until).toLocaleString())+'</small>':'')+'<div class="row2"><button id="bLogout7">Log out</button></div></div>';const lo=document.getElementById('bLogout7');if(lo)lo.onclick=()=>{try{db.s=null;sv()}catch(e){}location.reload()}};
window.BAN8=1;try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});screen.orientation.unlock()}catch(e){}draw();ov.hidden=false;if(!bt)bt=setInterval(draw,1000);try{if(typeof G!='undefined'&&G||typeof L!='undefined'&&L)leave()}catch(e){}}
function enf(){if(!me){hideB();return}const b=abn(me.name)||dev();if(b){if(!isAdm(me&&me.name))showB(b);else hideB()}else hideB()}
setInterval(enf,4000);
const _enter=enter;enter=function(){_enter();enf()};enf();
// hub resync: host re-sends bans / unbans to players who missed them
const _hubIn=hubIn;hubIn=function(c,m){_hubIn(c,m);try{if(hub&&m&&m.t=='hi'&&m.u){const n=m.u.n||m.n,b=abn(n);if(b)toUser(n,{t:'adm',c:'ban',to:b.n,until:b.until,why:b.why,from:b.by});else if(m.u.bn){const u=(db.unb||{})[String(n).toLowerCase()];if(u)toUser(n,{t:'adm',c:'unban',to:n,from:u.by})}}}catch(e){}};
const _hubSend=hubSend;hubSend=function(m){if(m&&m.t=='hi'&&m.u&&dev())m.u.bn=1;if(m&&m.t=='g'&&db.lock7&&db.lock7.chat&&me&&!isAdm(me.name)){toast('Chat is locked by an admin');return}return _hubSend(m)};
const _pay7=pay;pay=function(c,ok){if(db.lock7&&db.lock7.shop&&!isAdm(me.name))return toast('Shop is locked by an admin');return _pay7(c,ok)};
// ---------------- ADMIN COMMANDS ----------------
const N7=new Set(['ban','unban','banlist','bancheck','kick','warn','msg','popup','setcoins','setgems','setdia','take','addxp','setlevel','giveitem','giveall','maxup','resetup','resetdaily','lockshop','unlockshop','lockchat','unlockchat','clearchat','unmuteall','mutelist','whois','stats']);
const mine=C=>C.to=='everyone'||String(C.to||'').toLowerCase()==me.name.toLowerCase();
const accts=C=>Object.entries(db.users).filter(([n])=>C.to=='everyone'||n.toLowerCase()==String(C.to||'').toLowerCase()).map(x=>x[1]);
function ap7c(C,local){const c=C.c,k=String(C.to||'').toLowerCase();db.lock7=db.lock7||{};
if(c=='ban'){bans()[k]={n:C.to,until:C.until||0,why:C.why,by:C.from,at:Date.now()};if(db.unb)delete db.unb[k];if(String(me.name).toLowerCase()==k&&!isAdm(me.name)){try{localStorage.setItem('hv_devban',JSON.stringify({n:C.to,until:C.until||0,why:C.why,by:C.from}))}catch(e){}}sv();enf();return}
if(c=='unban'){delete bans()[k];db.unb=db.unb||{};db.unb[k]={at:Date.now(),by:C.from};const d=dev();if(d&&String(d.n).toLowerCase()==k)localStorage.removeItem('hv_devban');sv();enf();return}
if(c=='lockshop'||c=='unlockshop'){db.lock7.shop=c=='lockshop'?1:0;sv();return}
if(c=='lockchat'||c=='unlockchat'){db.lock7.chat=c=='lockchat'?1:0;sv();return}
if(c=='clearchat'){gchat.length=0;if(chatRedraw)try{chatRedraw()}catch(e){}return}
if(c=='unmuteall'){Object.values(db.users).forEach(u=>u.mute=0);sv();return}
if(c=='popup'){modal('<h2>'+ic('shield',22)+' Announcement</h2><p>'+esc7(C.m)+'</p><button class="pri" id="mc">OK</button>');return}
if(!mine(C)&&!['setcoins','setgems','setdia','take','addxp','setlevel','giveitem','giveall','maxup','resetup','resetdaily'].includes(c))return;
if(c=='kick'){try{if(G||L)leave()}catch(e){}modal('<h2>'+ic('shield',22)+' Removed</h2><p>'+esc7(C.from)+' removed you from the match.</p><button class="pri" id="mc">OK</button>');return}
if(c=='warn'){modal('<h2>'+ic('shield',22)+' Warning</h2><p>'+esc7(C.m)+'</p><small>From '+esc7(C.from)+'</small><button class="pri" id="mc">OK</button>');return}
if(c=='msg'){toast(C.from+': '+C.m);return}
const lu=accts(C);const f=g=>lu.forEach(g);
if(c=='setcoins')f(u=>u.coins=C.n);else if(c=='setgems')f(u=>u.gems=C.n);else if(c=='setdia')f(u=>u.dia=C.n);
else if(c=='take')f(u=>u[C.cu]=Math.max(0,u[C.cu]-C.n));else if(c=='addxp')f(u=>u.xp+=C.n);else if(c=='setlevel')f(u=>u.xp=50*(C.n-1)**2);
else if(c=='giveitem')f(u=>{if(!u.own.includes(C.k))u.own.push(C.k)});
else if(c=='giveall')f(u=>{SHOP.forEach(i=>{if(!u.own.includes(i.id))u.own.push(i.id)});TITLES.forEach((t,i)=>{if(!u.own.includes('t'+i))u.own.push('t'+i)});NCOL.forEach((t,i)=>{if(!u.own.includes('n'+i))u.own.push('n'+i)})});
else if(c=='maxup')f(u=>u.up={sp:10,st:10,dc:10});else if(c=='resetup')f(u=>u.up={sp:0,st:0,dc:0});else if(c=='resetdaily')f(u=>u.dly='');
sv();top_();if(!local&&mine(C))toast('Admin '+C.from+' updated your account')}
const _apply=applyAdm;applyAdm=function(C,local){if(N7.has(C.c)){if(!isAdm(C.from)||(!local&&C.from==me.name))return;return ap7c(C,local)}return _apply(C,local)};
function run7(a,c){const U=a[1],T=a.slice(2).join(' ');const C={t:'adm',c,to:U,from:me.name};const need=()=>!U&&'Missing target. Use a player name'+(['setcoins','setgems','setdia','addxp','setlevel','maxup','resetup','resetdaily','giveall'].includes(c)?' or everyone':'');
if(c=='banlist'){const l=Object.values(bans()).filter(b=>abn(b.n));return l.length?l.map(b=>b.n+' ('+fl(b.until)+(b.until?' left':'')+') by '+b.by+' - '+b.why).join(' ; '):'No active bans'}
if(c=='bancheck'){if(!U)return'Usage: bancheck <user>';const b=abn(U);return b?U+' is banned: '+fl(b.until)+' - '+b.why:U+' is not banned'}
if(c=='mutelist'){const l=Object.entries(db.users).filter(([n,u])=>u.mute).map(x=>x[0]);return l.length?'Muted on this phone: '+l.join(', '):'Nobody muted on this phone'}
if(c=='stats')return'Accounts here '+Object.keys(db.users).length+' - online '+online.length+' - bans '+Object.values(bans()).filter(b=>abn(b.n)).length+' - shop '+(db.lock7&&db.lock7.shop?'locked':'open')+' - chat '+(db.lock7&&db.lock7.chat?'locked':'open');
if(c=='whois'){if(!U)return'Usage: whois <user>';const e=Object.entries(db.users).find(([n])=>n.toLowerCase()==U.toLowerCase());if(!e)return U+' has no account on this phone (accounts are stored per phone)';const u=e[1];return e[0]+': Lv '+lvl(u.xp)+', coins '+u.coins+', gems '+u.gems+', dia '+u.dia+', VIP '+(u.vip?'yes':'no')+', Premium '+(u.prem?'yes':'no')+', muted '+(u.mute?'yes':'no')+', banned '+(abn(e[0])?'yes':'no')}
if(['lockshop','unlockshop','lockchat','unlockchat','clearchat','unmuteall'].includes(c)){}
else if(c=='popup'){if(!U)return'Usage: popup <text>';C.m=a.slice(1).join(' ');C.to='everyone'}
else{const e=need();if(e)return e;
if(c=='ban'){if(U=='everyone'||isAdm(U))return'You cannot ban '+(U=='everyone'?'everyone':'an admin');const d=pdur(a[2]);if(d===null)return'Usage: ban <user> <10m|2h|3d|1w|1mo|1y|perm> [reason]';C.until=d?Date.now()+d:0;C.why=a.slice(3).join(' ')||'No reason given'}
else if(c=='unban'){}
else if(c=='kick'){if(isAdm(U))return'You cannot kick an admin'}
else if(c=='warn'||c=='msg'){if(!T)return'Usage: '+c+' <user> <text>';C.m=T}
else if(['setcoins','setgems','setdia','addxp','setlevel'].includes(c)){C.n=Math.floor(+a[2]);if(isNaN(C.n)||C.n<0)return'Usage: '+c+' <user|everyone> <number>'}
else if(c=='take'){C.cu=({coin:'coins',coins:'coins',gem:'gems',gems:'gems',diamond:'dia',diamonds:'dia'})[(a[2]||'').toLowerCase()];C.n=Math.floor(+a[3]);if(!C.cu||!(C.n>0))return'Usage: take <user|everyone> <coin|gem|diamond> <n>'}
else if(c=='giveitem'){C.k=a[2];if(!SHOP.find(i=>i.id==C.k))return'Unknown item id (examples: sk5, sh4, h7, a6)'}}
ap7c(C,1);hubSend(C);return'Sent'}
const _ar=adminRun;adminRun=function(s){if(!isAdm(me.name))return'Not admin';const a=s.trim().split(/\s+/),c=a[0].toLowerCase();return N7.has(c)?run7(a,c):_ar(s)};
// ---------------- ADMIN PANEL UI ----------------
const num=n=>n>=1e6?n/1e6+'M':n>=1e3?n/1e3+'k':n;let ADMN=0;
const _pAdm=pAdm;pAdm=function(P){_pAdm(P);const run=cmd=>{$('cmd').value=cmd;$('run').click()};const tv=()=>$('t7').value.trim();
const bc=E('div','card adm');bc.innerHTML='<h3>Ban manager</h3><div class="row2"><input id="bu7" placeholder="Username" list="ol7"><input id="bn7" type="number" min="1" value="1" style="max-width:70px"><select id="bt7"><option value="m">Minutes</option><option value="h">Hours</option><option value="d" selected>Days</option><option value="w">Weeks</option><option value="mo">Months</option><option value="y">Years</option><option value="perm">Permanent</option></select></div><div class="row2"><input id="br7" placeholder="Reason"><button class="pri" id="bb7">Ban</button><button id="bub7">Unban</button></div><small>Banned players are blocked on their phone until the ban ends. Admins cannot be banned.</small><div id="bl7"></div>';P.appendChild(bc);
const dl=document.createElement('datalist');dl.id='ol7';dl.innerHTML=online.map(o=>'<option value="'+esc7(o.n)+'">').join('');bc.appendChild(dl);
const list=()=>{const l=Object.values(bans()).filter(b=>abn(b.n));$('bl7').innerHTML='<h3>Ban list ('+l.length+')</h3>'+(l.length?'':'<small>No active bans.</small>');l.forEach(b=>{const r=E('div','rowl','<span class="nm">'+esc7(b.n)+'<small>'+esc7(b.why)+' - by '+esc7(b.by)+' - '+(b.until?fl(b.until)+' left':'permanent')+'</small></span>');const u=E('button','sm','Unban');u.onclick=()=>{run('unban '+b.n);list()};r.appendChild(u);$('bl7').appendChild(r)})};list();
$('bb7').onclick=()=>{const u=$('bu7').value.trim();if(!u)return toast('Type a username');const t=$('bt7').value,n=Math.max(1,Math.floor(+$('bn7').value||1));run('ban '+u+' '+(t=='perm'?'perm':n+t)+' '+$('br7').value.trim());list()};
$('bub7').onclick=()=>{const u=$('bu7').value.trim();if(!u)return toast('Type a username');run('unban '+u);list()};
const T=E('div','card adm');T.innerHTML='<h3>Admin tools</h3><div class="row2"><input id="t7" placeholder="Target player (for player tools)" list="ol7"></div><div id="s7a"></div>';P.appendChild(T);
const sec=(name,btns,tg)=>{ADMN+=btns.length;const d=document.createElement('details');d.className='set7';d.innerHTML='<summary>'+name+' ('+btns.length+')</summary><div class="qa"></div>';btns.forEach(([l,cm])=>{const b=E('button','',l);b.onclick=()=>{if(cm.includes('{t}')){const t=tv();if(!t)return toast('Type a target player first');run(cm.replace(/\{t\}/g,t))}else run(cm)};d.querySelector('.qa').appendChild(b)});$('s7a').appendChild(d)};
ADMN=0;
sec('Coins for everyone',[100,500,1e3,5e3,1e4,5e4,1e5,1e6].map(n=>['+'+num(n),'give everyone coin '+n]));
sec('Gems for everyone',[5,10,50,100,500,1e3].map(n=>['+'+num(n),'give everyone gem '+n]));
sec('Diamonds for everyone',[1,5,10,50,100,500].map(n=>['+'+num(n),'give everyone diamond '+n]));
sec('Sales',[0,5,10,20,25,30,40,50,60,70,75,80,90,100].map(n=>[n?n+'% off':'Sale off','discount everything '+n]));
sec('Roles for everyone',[['Give VIP','give vip everyone'],['Give Premium','give premium everyone'],['Revoke VIP','revoke vip everyone'],['Revoke Premium','revoke premium everyone']]);
sec('Moderation (target)',[['Mute','mute {t}'],['Unmute','unmute {t}'],['Kick','kick {t}'],['Warn: rules','warn {t} Please follow the rules.'],['Warn: spam','warn {t} Please stop spamming.'],['Ban 10m','ban {t} 10m Rule break'],['Ban 1h','ban {t} 1h Rule break'],['Ban 1d','ban {t} 1d Rule break'],['Ban 3d','ban {t} 3d Rule break'],['Ban 7d','ban {t} 1w Rule break'],['Ban 30d','ban {t} 1mo Rule break'],['Ban 1y','ban {t} 1y Rule break'],['Ban forever','ban {t} perm Rule break'],['Unban','unban {t}'],['Ban check','bancheck {t}'],['Who is','whois {t}']]);
sec('Player tools (target)',[['+100 coins','give {t} coin 100'],['+1k coins','give {t} coin 1000'],['+10k coins','give {t} coin 10000'],['+50 gems','give {t} gem 50'],['+10 diamonds','give {t} diamond 10'],['Coins to 0','setcoins {t} 0'],['+100 XP','addxp {t} 100'],['+500 XP','addxp {t} 500'],['+1000 XP','addxp {t} 1000'],['Level 5','setlevel {t} 5'],['Level 10','setlevel {t} 10'],['Level 20','setlevel {t} 20'],['Level 50','setlevel {t} 50'],['Max upgrades','maxup {t}'],['Reset upgrades','resetup {t}'],['Reset daily','resetdaily {t}'],['Give all items','giveall {t}'],['Give VIP','give vip {t}'],['Give Premium','give premium {t}'],['Revoke VIP','revoke vip {t}'],['Revoke Premium','revoke premium {t}'],['Invite','invite {t}'],['Message hi','msg {t} Hello from the admins!']]);
sec('Server controls',[['Lock shop','lockshop'],['Unlock shop','unlockshop'],['Lock chat','lockchat'],['Unlock chat','unlockchat'],['Clear chat','clearchat'],['Unmute all','unmuteall'],['Mute list','mutelist'],['Stats','stats'],['Ban list','banlist'],['Revive all','revive all']]);
sec('Announcements',[['Update 7 live','announce Update 7 is live!'],['Event soon','announce An event is starting soon!'],['Free coins','announce Free coins for everyone!'],['Be kind','announce Please be kind in chat.'],['Maintenance','announce Maintenance soon.'],['Good luck','announce Good luck everyone!'],['Popup: rules','popup Please respect other players.'],['Popup: update','popup Update 7 is here. Enjoy!']]);
T.querySelector('h3').textContent='Admin tools ('+ADMN+' buttons)'};
// ---------------- SHOP: 70+ new items ----------------
const SKN=[0xff9aa2,0xffb7b2,0xe2f0cb,0xb5ead7,0xc7ceea,0x9be7ff,0xd4a5ff,0x7ee081,0xff6b6b,0xffd93d,0x6c757d,0x2d2d2d],SHN=[0x0ea5e9,0xf43f5e,0x84cc16,0xfb923c,0x8b5cf6,0xf472b6,0x2dd4bf,0xfafafa,0x64748b,0x7c2d12,0xfde047,0x1e3a8a];
const s0=SK.length,h0=SH.length;SKN.forEach((c,j)=>{const i=s0+j;SK.push(c);SHOP.push({id:'sk'+i,t:'Skin',n:'Skin '+(i+1),p:400+j*60,cu:'c',k:'sk',v:i,col:c})});
SHN.forEach((c,j)=>{const i=h0+j;SH.push(c);SHOP.push({id:'sh'+i,t:'Shirt',n:'Shirt '+(i+1),p:300+j*50,cu:'c',k:'sh',v:i,col:c})});
const cn=(r,h,c,x,y,z,rz)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,8),mt(c));m.position.set(x,y,z);m.rotation.z=rz||0;return m};
const cy=(r,h,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),mt(c));m.position.set(x,y,z);return m};
const NH=[
['Top Hat',500,'c','<rect x="12" y="0" width="16" height="13" fill="#111827"/><rect x="8" y="12" width="24" height="3" rx="1.5" fill="#111827"/>',h=>h.add(bx(.62,.55,.62,.05,0x111827,0,.7,0),bx(.95,.08,.95,.04,0x111827,0,.44,0))],
['Beanie',300,'c','<path d="M10 14a10 9 0 0120 0z" fill="#22c55e"/><circle cx="20" cy="3" r="2.4" fill="#fff"/>',h=>h.add(bx(.9,.3,.9,.14,0x22c55e,0,.5,0),bx(.18,.18,.18,.09,0xffffff,0,.72,0))],
['Party Hat',400,'c','<path d="M20 -2l7 16H13z" fill="#ec4899"/><circle cx="20" cy="-2" r="2" fill="#fde047"/>',h=>h.add(cn(.32,.8,0xec4899,0,.8,0))],
['Cowboy Hat',700,'c','<rect x="5" y="11" width="30" height="3" rx="1.5" fill="#92400e"/><rect x="12" y="4" width="16" height="8" rx="3" fill="#b45309"/>',h=>h.add(cy(.75,.07,0x92400e,0,.44,0),cy(.38,.32,0xb45309,0,.6,0))],
['Bunny Ears',35,'g','<rect x="12" y="-4" width="5" height="16" rx="2.5" fill="#f9a8d4"/><rect x="23" y="-4" width="5" height="16" rx="2.5" fill="#f9a8d4"/>',h=>h.add(bx(.18,.8,.14,.07,0xf9a8d4,-.22,.95,0),bx(.18,.8,.14,.07,0xf9a8d4,.22,.95,0))],
['Cat Ears',20,'g','<path d="M10 13l1-9 6 6zM30 13l-1-9-6 6z" fill="#f59e0b"/>',h=>h.add(cn(.17,.35,0xf59e0b,-.27,.6,0),cn(.17,.35,0xf59e0b,.27,.6,0))],
['Space Helmet',60,'g','<path d="M9 15a11 11 0 0122 0z" fill="#e2e8f0" opacity=".8"/><path d="M12 14a8 7 0 0116 0z" fill="#38bdf8" opacity=".6"/>',h=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.62,12,10,0,6.3,0,1.6),mt(0xcbd5e1));m.position.y=.4;h.add(m)}],
['Chef Hat',450,'c','<rect x="12" y="8" width="16" height="6" fill="#fff"/><circle cx="14" cy="6" r="5" fill="#fff"/><circle cx="26" cy="6" r="5" fill="#fff"/><circle cx="20" cy="3" r="5" fill="#fff"/>',h=>h.add(cy(.38,.3,0xffffff,0,.55,0),bx(.7,.35,.7,.17,0xffffff,0,.85,0))],
['Pirate Hat',800,'c','<path d="M4 14l6-8h20l6 8z" fill="#111827"/><circle cx="20" cy="10" r="2" fill="#e5e7eb"/>',h=>h.add(bx(1.1,.3,.8,.1,0x111827,0,.55,0),bx(.4,.25,.4,.1,0x111827,0,.8,0))],
['Viking Helmet',900,'c','<path d="M10 14a10 8 0 0120 0z" fill="#9ca3af"/><path d="M8 12l-4-8 6 4zM32 12l4-8-6 4z" fill="#fef3c7"/>',h=>h.add(cy(.45,.3,0x9ca3af,0,.5,0),cn(.12,.5,0xfef3c7,-.5,.7,0,.6),cn(.12,.5,0xfef3c7,.5,.7,0,-.6))],
['Red Halo',30,'g','<ellipse cx="20" cy="5" rx="9" ry="2.6" fill="none" stroke="#ef4444" stroke-width="2.2"/>',h=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.4,.05,6,18),bas(0xef4444));t.rotation.x=Math.PI/2;t.position.y=.78;h.add(t)}],
['Straw Hat',350,'c','<path d="M3 14l9-7h16l9 7z" fill="#fde047"/><rect x="12" y="10" width="16" height="2" fill="#dc2626"/>',h=>h.add(cy(.8,.06,0xfde047,0,.44,0),cy(.36,.25,0xfde047,0,.58,0))],
['Santa Hat',600,'c','<path d="M10 14C12 2 26 2 30 8l4 6z" fill="#dc2626"/><rect x="9" y="12" width="24" height="3" rx="1.5" fill="#fff"/><circle cx="33" cy="9" r="3" fill="#fff"/>',h=>h.add(cn(.42,.8,0xdc2626,0,.8,0),cy(.45,.1,0xffffff,0,.45,0))],
['Traffic Cone',250,'c','<path d="M20 -2l7 16H13z" fill="#f97316"/><rect x="15" y="6" width="10" height="2" fill="#fff"/>',h=>h.add(cn(.36,.85,0xf97316,0,.82,0))],
['Propeller Cap',650,'c','<path d="M10 14a10 7 0 0120 0z" fill="#3b82f6"/><rect x="8" y="2" width="24" height="2" rx="1" fill="#ef4444"/>',h=>h.add(bx(.9,.22,.9,.1,0x3b82f6,0,.5,0),bx(.1,.15,.1,.03,0x111827,0,.66,0),bx(1,.04,.14,.02,0xef4444,0,.76,0))],
['Sprout',200,'c','<path d="M20 12V6" stroke="#16a34a" stroke-width="2"/><ellipse cx="15" cy="5" rx="5" ry="3" fill="#4ade80"/><ellipse cx="25" cy="5" rx="5" ry="3" fill="#22c55e"/>',h=>h.add(bx(.06,.3,.06,.02,0x16a34a,0,.55,0),bx(.3,.06,.16,.02,0x4ade80,-.15,.72,0),bx(.3,.06,.16,.02,0x22c55e,.15,.72,0))],
['Ninja Band',500,'c','<rect x="9" y="12" width="22" height="4" fill="#111827"/><path d="M31 13l6 3-6 1z" fill="#111827"/>',h=>h.add(bx(.88,.14,.88,.04,0x111827,0,.3,0),bx(.4,.1,.1,.03,0x111827,.3,.3,.5))],
['Gem Crown',150,'d','<path d="M10 14l-1-9 5 4 6-6 6 6 5-4-1 9z" fill="#22d3ee"/>',h=>{h.add(cy(.38,.3,0x22d3ee,0,.55,0));for(let i=0;i<5;i++){const a=i/5*6.28;h.add(cn(.08,.22,0x67e8f9,Math.cos(a)*.38,.78,Math.sin(a)*.38))}}]
];
const hh=HT.length;NH.forEach((x,j)=>{HT.push(x[0]);SHOP.push({id:'h'+(hh+j),t:'Hat',n:x[0],p:x[1],cu:x[2],k:'hat',v:hh+j})});
const _av=avSVG;avSVG=function(a,s){let o=_av(a,s);if(a&&a.hat>=hh&&NH[a.hat-hh])o=o.replace('</svg>',NH[a.hat-hh][3]+'</svg>');return o};
const _mk=mkChar;mkChar=function(col,name,av,vip){const g=_mk(col,name,av,vip);try{if(av&&av.hat>=hh&&NH[av.hat-hh])NH[av.hat-hh][4](g.children[1])}catch(e){}return g};
const AN=[['Red',0xef4444,900,'c'],['Orange',0xf97316,900,'c'],['Cyan',0x22d3ee,50,'g'],['Purple',0xa855f7,50,'g'],['White',0xffffff,1200,'c'],['Teal',0x14b8a6,1200,'c'],['Lime',0x84cc16,70,'g'],['Magenta',0xd946ef,80,'g'],['Silver',0xcbd5e1,150,'d'],['Crimson',0xb91c1c,200,'d']];
const a0=AU.length;AN.forEach((x,j)=>{const i=a0+j;AUN.push(x[0]);AU.push(x[1]);SHOP.push({id:'a'+i,t:'Aura',n:x[0]+' Aura',p:x[2],cu:x[3],k:'au',v:i,col:x[1]})});
['#ef4444','#f97316','#84cc16','#14b8a6','#22d3ee','#3b82f6','#d946ef','#ffffff','#fde68a','#fca5a5'].forEach(c=>NCOL.push(c));
[['Pro',2500],['Sprinter',4000],['Hunter',5500],['Phantom',7500],['Champion',10000],['Veteran',14000],['Juker',18000],['Unstoppable',24000],['Shadow',30000],['Boss',38000],['Mythic',50000],['Immortal',75000]].forEach(x=>{TITLES.push(x[0]);TCOST.push(x[1])});
// shop filter chips
let shopF='All';const _pShop=pShop;pShop=function(P){_pShop(P);let cur='Perks';[...P.children].forEach((n,i)=>{if(i==0)return;if(n.tagName=='H3')cur=n.textContent;n.dataset.s7=cur});
const ch=E('div','chips');ch.dataset.s7='*';['All','Perks','Exchange','Upgrades','Skins','Shirts','Hats','Auras','Titles','Name colors'].forEach(n=>{const b=E('button','sm'+(n==shopF?' on':''),n);b.onclick=()=>{shopF=n;tabGo('shop')};ch.appendChild(b)});P.insertBefore(ch,P.children[1]);
if(shopF!='All')[...P.children].forEach(n=>{if(n.dataset.s7&&n.dataset.s7!='*'&&n.dataset.s7!=shopF)n.style.display='none'})};
// ---------------- 16 NEW GAME MODES ----------------
[['snowsprint','Snow Sprint','Snowy valley, quicker pace.',150,{ev:'snow',spd:1.15},'star'],['stormchase','Storm Chase','Storm weather, faster chasers.',180,{ev:'storm',cs:1.12},'rain'],['fallout','Fallout Run','Radioactive haze, long clock.',200,{ev:'radioactive'},'bio'],['raindash','Rain Dash','Slippery rain at 1.2x speed.',120,{ev:'rain',spd:1.2},'rain'],
['sudden','Sudden Death','60 seconds. Faster chasers.',60,{cs:1.2},'skull'],['slowmo','Slow Motion','0.8x speed, long and tense.',300,{spd:.8},'eye'],['fury','Chaser Fury','Chasers are 30% faster.',150,{cs:1.3,rs:1.1},'knife'],['rocket','Runner Rocket','Runners are 25% faster.',150,{rs:1.25},'bolt'],
['endless','Endless Stamina','Sprint never runs out.',180,{ist:1},'bolt'],['rescue','Team Rescue','Quick revives, long down time.',300,{rev:1,dn:60},'med'],['infblitz','Infection Blitz','Fast infection, 100 seconds.',100,{infect:1,spd:1.35},'bio'],['nightmara','Night Marathon','7 minutes of darkness.',420,{nofin:1,ev:'night',spd:.95},'moon'],
['five','5v5 Showdown','Five runners vs five chasers.',240,{size:'5v5'},'users'],['arena','3v3 Arena','Survive the arena, no finish.',150,{size:'3v3',nofin:1},'users'],['blizzard','Blizzard Survival','Last one standing in the snow.',240,{ev:'snow',nofin:1},'shield'],['kos','King of Speed','Everyone 1.4x for 75 seconds.',75,{spd:1.4},'crown']
].forEach(([id,n,d,T,o,i])=>MODES.push(Object.assign({id,n,d,T,ic:i},o)));
// ---------------- PLAY CARD ----------------
const _pPlay=pPlay;pPlay=function(P){_pPlay(P);const c=E('div','card');c.innerHTML='<h3>Update 7</h3><small>Ban system with time limits, 70+ new shop items with filters, 16 new modes, 90 admin buttons, 58 new settings, smaller menus. Open Settings to change the menu size.</small>';P.insertBefore(c,P.children[1])};
ap7();
console.log('U7 settings',ST7.length,'shop items',SHOP.length,'modes',MODES.length);
})();
