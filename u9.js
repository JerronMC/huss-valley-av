// HUSS VALLEY Update 9: voice, redeem fix, announce, rematch, backspace fix, pics, terminal, shop/modes
(function(){
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const waitFor=async(f,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(f())return 1;await sleep(150)}return 0};
db.set=Object.assign({tcs:1,mic:1,hap:1},db.set);
const hap=p=>{try{if(db.set.hap!==0&&navigator.vibrate)navigator.vibrate(p)}catch(e){}};

// ===== 1. VOICE: only your voice (echo cancel + high-pass + noise gate), level-reactive mic icon =====
const MIC={lvl:0,open:0};
const gum=navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
if(gum)navigator.mediaDevices.getUserMedia=async function(c){
if(!c||!c.audio||c.video)return gum(c);
const raw=await gum({audio:Object.assign({},c.audio===true?{}:c.audio,{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1,voiceIsolation:true,googEchoCancellation:true,googNoiseSuppression:true,googHighpassFilter:true})});
try{const x=new(window.AudioContext||webkitAudioContext)(),src=x.createMediaStreamSource(raw),hp=x.createBiquadFilter(),an=x.createAnalyser(),g=x.createGain(),dst=x.createMediaStreamDestination();
hp.type='highpass';hp.frequency.value=140;an.fftSize=512;g.gain.value=0;src.connect(hp);hp.connect(an);hp.connect(g);g.connect(dst);
const buf=new Uint8Array(an.fftSize);let floor=.012,hold=0;
const iv=setInterval(()=>{an.getByteTimeDomainData(buf);let s=0;for(const v of buf){const d=(v-128)/128;s+=d*d}const l=Math.sqrt(s/buf.length);
floor=Math.min(.06,Math.max(.008,floor*.995+Math.min(l,floor*1.5)*.005));
if(l>floor*2.6+.006)hold=Date.now()+260;MIC.open=Date.now()<hold;MIC.lvl=MIC.lvl*.6+Math.min(1,l*7)*.4;
g.gain.setTargetAtTime(MIC.open?1:0,x.currentTime,.03)},40);
const out=dst.stream,tr=out.getAudioTracks()[0],st=tr.stop.bind(tr);
tr.stop=()=>{st();clearInterval(iv);raw.getTracks().forEach(t=>t.stop());try{x.close()}catch(e){}MIC.open=0;MIC.lvl=0};
if(x.state=='suspended')x.resume();return out}catch(e){return raw}};
setInterval(()=>{const b=$('bMic');if(!b)return;const on=typeof VC!='undefined'&&VC.on&&!VC.mute;
b.style.boxShadow=on&&MIC.open?'0 0 '+(6+MIC.lvl*18)+'px #22c55e,0 0 0 2px #22c55e':'';b.style.color=on?(MIC.open?'#22c55e':''):'';b.style.opacity=typeof VC!='undefined'&&VC.on&&VC.mute?.55:1;
b.style.setProperty('--mic',db.set.mic)},90);

// ===== 2. BACKSPACE / DELETE fallback for inputs =====
function fixDel(t,key){if(!t||!/^(INPUT|TEXTAREA)$/.test(t.tagName))return;const v=t.value,s=t.selectionStart,e=t.selectionEnd;if(s==null)return;
setTimeout(()=>{if(t.value!==v)return;let a=s,b=e;if(a==b){if(key=='b')a=Math.max(0,a-1);else b=Math.min(v.length,b+1)}if(a==b)return;
t.value=v.slice(0,a)+v.slice(b);try{t.setSelectionRange(a,a)}catch(x){}t.dispatchEvent(new Event('input',{bubbles:true}))},0)}
document.addEventListener('keydown',e=>{if(e.key=='Backspace')fixDel(e.target,'b');else if(e.key=='Delete')fixDel(e.target,'d')},true);
document.addEventListener('beforeinput',e=>{if(e.inputType=='deleteContentBackward')fixDel(e.target,'b');else if(e.inputType=='deleteContentForward')fixDel(e.target,'d')},true);

// ===== 3. REDEEM: auto-connect to the hub and retry instead of giving up =====
const pend9={};let GA9=0;
const _oh=onHub;onHub=function(d){
if(d&&d.t=='coderes'&&pend9[d.k]){const f=pend9[d.k];delete pend9[d.k];f(d)}
if(d&&d.t=='codes'&&d.all)GA9=Date.now();
if(d&&d.t=='who'&&Array.isArray(d.l))d.l.forEach(u=>{if(u&&u.n)NC[u.n.toLowerCase()]=u.ncol||''});
return _oh(d)};
let busy9=0;
async function redeem9(raw,inp,btn){
const k=String(raw||'').trim().toUpperCase();if(!k)return toast('Enter a code');if(busy9)return;busy9=1;btn.disabled=true;btn.textContent='...';
const done=m=>{busy9=0;btn.disabled=false;btn.textContent='Redeem';if(m)toast(m)};
try{me.rdm=me.rdm||{};if(me.rdm[k])return done('You already used this code');
const have=()=>(db.codes||{})[k];
for(let i=0;i<5&&!hubOk();i++){if(i==0)toast('Connecting to server...');try{hubStart()}catch(e){}await sleep(2500)}
let o=have();
if(!o){if(!hubOk())return done('No connection to the server. Check your internet and try again.');
for(let i=0;i<3&&!o;i++){GA9=0;hubSend({t:'codesync',list:Object.values(db.codes||{}),eco:db.eco||[]});await waitFor(()=>GA9||have(),3500);o=have()}}
if(!o)return done('Invalid code. If it is brand new, the admin must be online once.');
if(o.exp&&o.exp<Date.now())return done('This code has expired');
if(o.max){if(!hubOk())return done('Connect to the server first');let r=null;
for(let i=0;i<3&&!r;i++){r=await new Promise(res=>{const t=setTimeout(()=>{delete pend9[k];res(null)},5000);pend9[k]=d=>{clearTimeout(t);res(d)};hubSend({t:'coderd',k})})}
if(!r)return done('Server is busy. Try again in a moment.');if(!r.ok)return done(r.why||'Code failed')}
const w=o.rw;if(w.c)me.coins+=w.c;if(w.g)me.gems+=w.g;if(w.d)me.dia+=w.d;if(w.xp)me.xp+=w.xp;
if(w.lv){const t=lvl(me.xp)+w.lv;me.xp=Math.max(me.xp,50*(t-1)**2)}
if(w.disc)me.disc=Math.max(me.disc||0,w.disc);if(w.vip)me.vip=1;if(w.prem)me.prem=1;
me.rdm[k]=1;sv();top_();if(inp)inp.value='';hap([30,40,30]);
const N={c:'Coins',g:'Gems',d:'Diamonds',disc:'% discount',lv:'Levels',xp:'XP'},tx=Object.keys(w).map(x=>x=='vip'?'VIP':x=='prem'?'Premium':'+'+w[x]+' '+N[x]).join(', ');
done();modal('<h2>'+ic('gift',24)+' Code redeemed!</h2>'+(o.msg?'<p>'+esc(o.msg)+'</p>':'')+'<p><b>'+esc(tx)+'</b></p><button class="pri" id="mc">Awesome</button>',()=>{if(tab=='play'||tab=='shop'||tab=='pro')tabGo(tab)})
}catch(e){done('Something went wrong. Try again.')}}
const _pPlay=pPlay;pPlay=function(P){_pPlay(P);const b=$('rb8'),i=$('rc8');if(b&&i){b.onclick=()=>redeem9(i.value,i,b);i.onkeydown=e=>{if(e.key=='Enter')b.click()}}};

// ===== 4. ANNOUNCE: banner with types (!w warning, !e event, !g gold), queue, sound =====
const AN=document.createElement('div');AN.id='ann9';document.body.appendChild(AN);
const aq=[];let abusy=0;
function annNext(){if(abusy||!aq.length)return;abusy=1;const a=aq.shift(),el=document.createElement('div');el.className='ann '+a.ty;
el.innerHTML='<div class="ai">'+ic(a.ty=='w'?'shield':a.ty=='e'?'star':a.ty=='g'?'crown':'flag',26)+'</div><div class="at"><small>'+esc(a.by)+' - ANNOUNCEMENT</small><b>'+esc(a.m)+'</b></div><i class="ab"></i>';
const ms=Math.min(12000,Math.max(4500,a.m.length*90));el.querySelector('.ab').style.animationDuration=ms+'ms';AN.appendChild(el);
try{sfx(a.ty=='w'?'lose':'win')}catch(e){}hap(a.ty=='w'?[80,60,80,60,80]:[60,40,60]);
setTimeout(()=>{el.classList.add('out');setTimeout(()=>{el.remove();abusy=0;annNext()},400)},ms)}
const _aa=applyAdm;applyAdm=function(C,local){
if(C&&C.c=='announce'){if(!isAdm(C.from)||(!local&&C.from==me.name))return;
let m=String(C.m||''),ty='i';const mt=m.match(/^!([weg])\s+/i);if(mt){ty=mt[1].toLowerCase();m=m.slice(mt[0].length)}
if(!m.trim())return;aq.push({m:m.slice(0,200),ty,by:C.from});annNext();try{gchat.push(['ANNOUNCE',m,1])}catch(e){}if(G)feed('ADMIN: '+esc(m));return}
return _aa(C,local)};

// ===== 5. REMATCH + NEW GAME on the result card (solo / bot matches) =====
let LAST=null;const _sg=startGame;startGame=function(cfg,host,spec){if(!L&&!spec)LAST={cfg:JSON.parse(JSON.stringify(cfg)),host,spec};return _sg(cfg,host,spec)};
(function(){const cd=$('res').querySelector('.card'),r=E('div','row2');r.id='rm9';r.innerHTML='<button class="pri" id="bRm9">Rematch</button><button id="bNg9">New game</button>';cd.insertBefore(r,$('bBack'));
$('bRm9').onclick=()=>{if(!LAST)return;$('res').hidden=true;try{startGame(LAST.cfg,LAST.host,LAST.spec)}catch(e){toast('Could not restart');leave()}};
$('bNg9').onclick=()=>{leave();setTimeout(()=>{try{tabGo('play')}catch(e){}},100)};
new MutationObserver(()=>{r.hidden=!(LAST&&!L)||$('res').hidden}).observe($('res'),{attributes:true,attributeFilter:['hidden']})})();

// ===== 6. PROFILE PICTURE + NAME COLOR visible to other users =====
const NC={};let thumb=null,thumbSrc=null;
function mkThumb(){if(!me||!me.pic||thumbSrc===me.pic)return;thumbSrc=me.pic;const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=48;c.getContext('2d').drawImage(im,0,0,48,48);thumb=c.toDataURL('image/jpeg',.6);try{hubHi()}catch(e){}};im.src=me.pic}
const _hs=hubSend;hubSend=function(m){if(m&&m.t=='hi'&&m.u&&me){mkThumb();m.u.pic=thumb||null;m.u.ncol=me.ncol||'';m.u.ttl=me.ttl||''}return _hs.apply(this,arguments)};
let pq=0;const paint=()=>{pq=0;document.querySelectorAll('.nm').forEach(e=>{const n=((e.firstChild&&e.firstChild.nodeType==3?e.firstChild.textContent:e.textContent)||'').trim().split(/\s/)[0].toLowerCase();if(!n)return;
let c=me&&n==me.name.toLowerCase()?me.ncol:NC[n];if(c===undefined){const u=Object.entries(db.users||{}).find(x=>x[0].toLowerCase()==n);c=u&&u[1].ncol}
if(c&&/^#[0-9a-f]{3,8}$/i.test(c))e.style.color=c}) };
new MutationObserver(()=>{if(!pq){pq=1;requestAnimationFrame(paint)}}).observe(document.body,{childList:true,subtree:true});

// ===== 7. ADMIN TERMINAL extras =====
const hist=[];const _ar=adminRun;adminRun=function(s){const t=String(s).trim().toLowerCase();if(!isAdm(me.name))return _ar(s);hist.push(s);
if(t=='clear'){const l=$('tl');if(l)l.innerHTML='';return 'Cleared'}
if(t=='help')return 'clear, help, history, users, codes, time, uptime + all admin commands. announce !w|!e|!g text = warning/event/gold banner';
if(t=='history')return hist.slice(-10).join(' | ');
if(t=='users')return Object.keys(db.users).join(', ');
if(t=='codes')return Object.keys(db.codes||{}).join(', ')||'none';
if(t=='time')return new Date().toLocaleString();
if(t=='uptime')return Math.round(performance.now()/1000)+'s';
return _ar(s)};

// ===== 8. SETTINGS: touch button size, mic size, haptics =====
function disp(){const s=document.documentElement.style;s.setProperty('--tcs',db.set.tcs);s.setProperty('--mic',db.set.mic)}disp();
const _pSet=pSet;pSet=function(P){_pSet(P);const c=E('div','card');c.innerHTML='<h3>'+ic('gear',20)+' Update 9</h3><label>Touch button size <input type="range" id="s9a" min=".7" max="1.5" step=".05"></label><label>Mic icon size <input type="range" id="s9b" min=".7" max="1.8" step=".05"></label><label>Vibration <input type="checkbox" id="s9c"></label>';P.appendChild(c);
$('s9a').value=db.set.tcs;$('s9b').value=db.set.mic;$('s9c').checked=db.set.hap!==0;
$('s9a').oninput=e=>{db.set.tcs=+e.target.value;disp();sv()};$('s9b').oninput=e=>{db.set.mic=+e.target.value;disp();sv()};$('s9c').onchange=e=>{db.set.hap=e.target.checked?1:0;sv();hap(40)}};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button,.btn'))hap(12)},true);

// ===== 9. MORE SHOP ITEMS + GAME MODES =====
[0xfde68a,0xfca5a5,0x86efac,0x93c5fd,0xd8b4fe,0x9ca3af,0xfb923c,0x2dd4bf].forEach((c,j)=>{const i=SK.push(c)-1;SHOP.push({id:'x9s'+j,t:'Skin',n:'Skin '+(i+1),p:600+j*150,cu:'c',k:'sk',v:i,col:c})});
[0x0ea5e9,0xdc2626,0x84cc16,0xf97316,0x8b5cf6,0xe11d48,0x0d9488,0xfafafa].forEach((c,j)=>{const i=SH.push(c)-1;SHOP.push({id:'x9h'+j,t:'Shirt',n:'Shirt '+(i+1),p:500+j*120,cu:'c',k:'sh',v:i,col:c})});
MODES.push({id:'storm9',n:'Storm Run',d:'Storm weather and a faster pace.',T:180,spd:1.15,ev:'storm',ic:'rain'},{id:'snow9',n:'Snow Chase',d:'Snowfall, steady pace, survive.',T:200,ev:'snow',nofin:1,spd:1.05,ic:'moon'},{id:'rad9',n:'Radioactive Rush',d:'Infection in a radioactive zone.',T:180,infect:1,ev:'radioactive',ic:'bio'},{id:'light9',n:'Lightning',d:'1.7x speed. 60 seconds.',T:60,spd:1.7,ic:'bolt'},{id:'endure9',n:'Endurance',d:'8 minute survival, slower pace.',T:480,nofin:1,spd:.9,ic:'shield'});
console.log('U9 loaded');
})();
