'use strict';
// ===== HUSS VALLEY Update 6 base (from Update 5): reports, voice chat, duel results, extras =====
db.inbox=db.inbox||[];
const RK={player:'Player report',bug:'Bug report',idea:'Suggestion'};
const RR={player:['Cheating or exploiting','Harassment or bad language','Inappropriate name or profile','Spamming','Team griefing','Other'],bug:['Crash or freeze','Lag or connection','Controls or UI','Gameplay glitch','Voice chat','Other'],idea:['New game mode','New map','UI or controls','Shop or items','Other']};
const isJ=()=>me&&me.name.toLowerCase()=='jerron';
// ---------- reports (delivered to Jerron, queued until he is online) ----------
function repFlush(){if(!me||!me.ob||!me.ob.length||!hubOk())return;me.ob.forEach(p=>hubSend(Object.assign({},p)))}
setInterval(repFlush,15000);
function inboxAdd(d){if(db.inbox.some(r=>r.id==d.id))return;db.inbox.unshift({id:d.id,kind:d.kind,from:String(d.from).slice(0,14),target:String(d.target||'').slice(0,14),reason:String(d.reason||'').slice(0,40),text:String(d.text||'').slice(0,300),info:String(d.info||'').slice(0,160),ev:String(d.ev||'').slice(0,400),ts:d.ts,done:0});if(db.inbox.length>200)db.inbox.length=200;sv()}
const _oh=onHub;onHub=function(d){
if(d&&d.t=='rep'){if(isJ()){inboxAdd(d);toast('New '+(RK[d.kind]||'report')+' from '+d.from);sfx('msg');hubSend({t:'rack',to:d.from,id:d.id})}return}
if(d&&d.t=='rack'){if(String(d.from).toLowerCase()=='jerron'&&me&&me.ob&&me.ob.some(p=>p.id==d.id)){me.ob=me.ob.filter(p=>p.id!=d.id);sv();toast('Delivered to Jerron')}return}
_oh(d)};
function repForm(kind,target){const m=$('modal');m.hidden=false;kind=kind||'bug';
const pl=[...new Set([...(G?Object.values(G.players).filter(p=>!p.bot&&p.name!=me.name).map(p=>p.name):[]),...online.map(o=>o.n).filter(n=>n!=me.name)])];
m.innerHTML='<div class="card rep"><h2>Send to Jerron</h2><label>Type <select id="rk">'+Object.keys(RK).map(k=>'<option value="'+k+'">'+RK[k]+'</option>').join('')+'</select></label><label id="rtw">Player <input id="rt" list="rtl" maxlength="14" placeholder="Username"><datalist id="rtl">'+pl.map(n=>'<option value="'+esc(n)+'">').join('')+'</datalist></label><label>Reason <select id="rr"></select></label><label>Details <textarea id="rx" rows="4" maxlength="300" placeholder="Describe it..."></textarea></label><div class="row2"><button id="rs" class="pri">Send</button><button id="rc">Cancel</button></div></div>';
const fill=()=>{const k=$('rk').value;$('rr').innerHTML=RR[k].map(x=>'<option>'+x+'</option>').join('');$('rtw').hidden=k!='player'};
$('rk').value=kind;fill();$('rk').onchange=fill;if(target)$('rt').value=target;
const close=()=>{m.hidden=true;m.innerHTML=''};$('rc').onclick=close;
$('rs').onclick=()=>{const k=$('rk').value,t=$('rt').value.trim(),x=$('rx').value.trim();me.ob=me.ob||[];
if(Date.now()-(me.rlast||0)<30000)return toast('Wait 30s between reports');
if(k=='player'&&(!t||t.toLowerCase()==me.name.toLowerCase()))return toast('Enter another player name');
if(k!='player'&&x.length<5)return toast('Add a few details');
if(me.ob.length>=8)return toast('Too many pending reports');
const p={t:'rep',to:'Jerron',id:Date.now().toString(36)+R_().toString(36).slice(2,6),kind:k,target:k=='player'?t:'',reason:$('rr').value,text:x,ts:Date.now(),
info:'U5 | '+navigator.userAgent.slice(0,70)+' | '+(G?G.M.n:'menu')+' | ping '+PING,ev:k=='player'&&G?G.chat.slice(-6).map(c=>c[0]+': '+c[1]).join(' / '):''};
me.rlast=Date.now();if(isJ()){p.from=me.name;inboxAdd(p);toast('Saved to your inbox')}else{me.ob.push(p);repFlush();toast('Report sent. It will reach Jerron when he is online.')}sv();close()}}
function pRep(P){hdr(P,'Report & Feedback','chat');const c=E('div','card');c.innerHTML='<small>Everything here goes to admin Jerron.</small><div class="qa"><button id="r1" class="pri">Report player</button><button id="r2">Report bug</button><button id="r3">Suggest update</button></div><small>Pending delivery: '+((me.ob||[]).length)+'</small>';P.appendChild(c);
$('r1').onclick=()=>repForm('player');$('r2').onclick=()=>repForm('bug');$('r3').onclick=()=>repForm('idea')}
const pb=E('button','','Report player');pb.onclick=()=>repForm('player');document.querySelector('#pause .row2').appendChild(pb);
const _pAdm5=pAdm;pAdm=function(P){_pAdm5(P);if(!isJ())return;const open=db.inbox.filter(r=>!r.done),c=E('div','card adm');
c.innerHTML='<h3>Inbox from players ('+open.length+' open)</h3>'+(db.inbox.length?'':'<small>No reports yet.</small>');
db.inbox.slice(0,30).forEach(r=>{const d=E('div','ri','<b>'+esc(RK[r.kind]||r.kind)+'</b> from '+esc(r.from)+(r.target?' about <b>'+esc(r.target)+'</b>':'')+(r.done?' (done)':'')+'<small>'+esc(r.reason)+' - '+new Date(r.ts).toLocaleString()+'</small><small>'+esc(r.text)+'</small>'+(r.ev?'<small>Chat: '+esc(r.ev)+'</small>':'')+'<small>'+esc(r.info)+'</small><div class="qa"></div>'),q=d.querySelector('.qa');
const add=(l,f)=>{const b=E('button','',l);b.onclick=f;q.appendChild(b)};
add(r.done?'Reopen':'Done',()=>{r.done=r.done?0:1;sv();tabGo('adm')});add('Thank',()=>{hubSend({t:'dm',to:r.from,m:'Thanks for your report. We are looking into it.'});toast('Sent')});
if(r.target)add('Mute '+r.target,()=>{$('cmd').value='mute '+r.target;$('run').click()});add('Delete',()=>{db.inbox=db.inbox.filter(z=>z!=r);sv();tabGo('adm')});c.appendChild(d)});P.appendChild(c)};
// ---------- voice chat (WebRTC mesh over PeerJS) ----------
const VC={on:0,mute:0,vol:1,stream:null,peer:null,id:null,room:'',calls:new Map(),starting:0};
const vcRoom=()=>{try{if(net.hc&&net.hc.open)return net.hc.peer;if(L&&L.host&&net.peer)return net.peer.id}catch(e){}return'menu'};
const vcAnn=()=>{if(VC.on&&VC.id)hubSend({t:'vc',on:1,id:VC.id,room:VC.room=vcRoom()})};
function vcUI(){const b=$('bMic');if(b){b.classList.toggle('on',!!VC.on&&!VC.mute);b.classList.toggle('mut',!!VC.on&&!!VC.mute)}const j=$('vj');if(j){j.textContent=VC.on?'Leave voice':'Join voice';$('vm').textContent=VC.mute?'Unmute mic':'Mute mic'}vcList()}
function vcList(){const l=$('vl');if(!l)return;const rm=VC.on?VC.room:'menu',ps=vcL.filter(e=>e.room==rm);l.innerHTML=ps.length?ps.map(e=>'<div class="rowl"><span class="nm">'+esc(e.n)+(e.id==VC.id?' (you)':'')+'</span></div>').join(''):'<small>Nobody in this voice room yet.</small>'}
setInterval(vcList,4000);
function vcHook(call){VC.calls.set(call.peer,call);call.on('stream',s=>{let a=document.getElementById('va-'+call.peer);if(!a){a=document.createElement('audio');a.id='va-'+call.peer;a.autoplay=true;a.setAttribute('playsinline','');document.body.appendChild(a)}a.srcObject=s;a.volume=VC.vol;a.play&&a.play().catch(()=>{})});call.on('close',()=>vcDrop(call.peer));call.on('error',()=>vcDrop(call.peer))}
function vcDrop(id){const c=VC.calls.get(id);VC.calls.delete(id);try{c&&c.close()}catch(e){}const a=document.getElementById('va-'+id);if(a)a.remove()}
async function vcStart(){if(VC.on||VC.starting)return;if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia))return toast('Mic not supported here');if(typeof Peer=='undefined')return toast('No connection');VC.starting=1;
try{VC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){VC.starting=0;return toast('Mic permission denied')}
const p=VC.peer=new Peer(undefined,PCFG);p.on('open',id=>{VC.id=id;VC.on=1;VC.starting=0;VC.mute=0;vcAnn();vcUI();toast('Voice on')});p.on('call',c=>{if(!VC.on)return c.close();c.answer(VC.stream);vcHook(c)});p.on('error',()=>{});
setTimeout(()=>{if(!VC.on&&VC.starting){VC.starting=0;vcStop();toast('Voice could not connect')}},12000)}
function vcStop(){const was=VC.on;VC.on=0;VC.starting=0;[...VC.calls.keys()].forEach(vcDrop);try{VC.stream&&VC.stream.getTracks().forEach(t=>t.stop())}catch(e){}VC.stream=null;try{VC.peer&&VC.peer.destroy()}catch(e){}VC.peer=null;VC.id=null;if(was){hubSend({t:'vc',on:0});toast('Voice off')}vcUI()}
function vcMute(){if(!VC.on)return;VC.mute=VC.mute?0:1;VC.stream.getAudioTracks().forEach(t=>t.enabled=!VC.mute);vcUI();toast(VC.mute?'Mic muted':'Mic on')}
setInterval(()=>{if(!VC.on)return;if(VC.room!=vcRoom()||Date.now()%15000<3000)vcAnn();const rm=VC.room,ps=vcL.filter(e=>e.room==rm&&e.id!=VC.id).slice(0,7),ids=new Set(ps.map(e=>e.id));
ps.forEach(e=>{if(!VC.calls.has(e.id)&&VC.id<e.id&&VC.stream)try{vcHook(VC.peer.call(e.id,VC.stream))}catch(x){}});[...VC.calls.keys()].forEach(id=>{if(!ids.has(id))vcDrop(id)})},3000);
function pVoice(P){hdr(P,'Voice Chat','live');const c=E('div','card');c.innerHTML='<small>Join to talk with everyone in the menu room. When you enter a lobby or match you automatically talk with that room. Use headphones to avoid echo.</small><div class="row2"><button id="vj" class="pri"></button><button id="vm"></button></div><label>Volume <input type="range" id="vv" min="0" max="1" step=".05"></label>';P.appendChild(c);P.appendChild(E('h3','','In this room'));P.appendChild(E('div','card','<div id="vl"></div>'));
$('vv').value=VC.vol;$('vv').oninput=e=>{VC.vol=+e.target.value;document.querySelectorAll('audio[id^=va-]').forEach(a=>a.volume=VC.vol)};$('vj').onclick=()=>VC.on?vcStop():vcStart();$('vm').onclick=vcMute;vcUI()}
TABS.push(['rep','chat','Report'],['vc','live','Voice']);
const mb=E('button','btn sq');mb.id='bMic';mb.innerHTML=ic('live',20);document.querySelector('.topr').appendChild(mb);
let mlp=0,mlg=0;bind('bMic',()=>{mlg=0;mlp=setTimeout(()=>{mlg=1;vcStop()},700)},()=>{clearTimeout(mlp);if(mlg)return;VC.on?vcMute():vcStart()});
// ---------- duel: result, rematch, series, progress ----------
const DS={sc:{},rm:new Set(),hrm:0};
const dx=E('div','card');dx.id='duelx';dx.hidden=true;(()=>{const cd=$('res').querySelector('.card');cd.insertBefore(dx,$('bBack'))})();
const _res=results;results=function(w){_res(w);try{post5(w)}catch(e){console.log(e)}};
function post5(w){const M=G.M,lp=G.players[G.lid];
if(lp&&!G.spec){me.hist=me.hist||[];me.hist.unshift({m:M.n,r:lp.team==w?'W':'L',t:Date.now(),tm:Math.round(G.tm)});me.hist.length=Math.min(me.hist.length,15);sv()}
dx.hidden=!M.duel;if(!M.duel)return;
const pw=Object.values(G.players).find(p=>p.team==w),won=lp&&lp.team==w,tm=Math.round(G.tm),ca=Object.values(G.players).reduce((a,p)=>a+p.catches,0);
DS.sc[pw?pw.name:'?']=(DS.sc[pw?pw.name:'?']||0)+1;let el='';
if(lp&&!G.spec){me.dw=me.dw||0;me.dl=me.dl||0;me.elo=me.elo||1000;if(won){me.dw++;me.elo+=12}else{me.dl++;me.elo=Math.max(0,me.elo-12)}el='Duel rating '+me.elo+' ('+(won?'+12':'-12')+') - Duels '+me.dw+'W '+me.dl+'L';sv()}
const X=me.xp,Lv=lvl(X),b0=50*(Lv-1)**2,b1=50*Lv*Lv,pc=Math.max(0,Math.min(100,(X-b0)/(b1-b0)*100)),ns=Object.entries(DS.sc).map(([n,v])=>esc(n)+' '+v).join(' - ');
dx.innerHTML='<h3>Duel result</h3><div class="stats4"><span><b>'+esc(pw?pw.name:'?')+'</b>Winner</span><span><b>'+tm+'s</b>'+(w=='C'?'Caught at':'Time')+'</span><span><b>'+ca+'</b>Catches</span><span><b>'+(w=='R'?'Escaped':'Caught')+'</b>Runner</span></div><small>Series: '+ns+'</small><small>Level '+Lv+' - '+Math.round(X-b0)+'/'+(b1-b0)+' XP</small><div class="xp"><i style="width:'+pc+'%"></i></div><small>'+el+'</small>'+(G.spec?'':'<div class="row2"><button id="dRm" class="pri">Rematch</button><button id="dNew">New duel</button></div><small id="dSt"></small>');
if(G.spec)return;
$('dRm').onclick=()=>{if(L&&L.host){DS.hrm=1;dcheck()}else if(net.hc&&net.hc.open){net.hc.send({t:'rm'});$('dSt').textContent='Waiting for host...'}};
$('dNew').onclick=()=>{leave();selMode='duel';tabGo('play')}}
function dcheck(){if(!L||!L.host||!G||!G.M.duel)return;const s=$('dSt');if(DS.hrm&&L.hu.slice(1).every(h=>DS.rm.has(h.id)))doRematch();else if(s)s.textContent=DS.hrm?'Waiting for opponent...':(DS.rm.size?'Opponent wants a rematch':'')}
function doRematch(){DS.rm.clear();DS.hrm=0;L.started=false;if(L.pref=='R')L.pref='C';else if(L.pref=='C')L.pref='R';hostStart()}
const _hd=hostData;hostData=function(c,d){if(d&&d.t=='rm'&&L){DS.rm.add(c.peer);const h=L.hu.find(h=>h.id==c.peer);toast((h?h.name:'Opponent')+' wants a rematch');bc({t:'rmq'});dcheck();return}_hd(c,d)};
const _cd=clientData;clientData=function(d){if(d&&d.t=='rmq'){toast('Opponent wants a rematch');const s=$('dSt');if(s)s.textContent='Opponent wants a rematch';return}_cd(d)};
const _lv=leave;leave=function(){DS.sc={};DS.rm.clear();DS.hrm=0;_lv()};
// ---------- invite friends from any lobby ----------
const bi=E('button','','Invite');bi.hidden=true;$('lobby').querySelector('.row2').insertBefore(bi,$('bLeave'));
setInterval(()=>{bi.hidden=!(L&&L.host&&!L.started&&net.peer&&!$('lobby').hidden)},600);
bi.onclick=()=>{const m=$('modal');m.hidden=false;const names=[...new Set([...me.fr,...online.map(o=>o.n)])].filter(n=>n!=me.name),on=n=>online.some(o=>o.n==n);
m.innerHTML='<div class="card"><h2>Invite to your room</h2>'+(names.length?'':'<small>No friends or players online.</small>')+names.slice(0,20).map(n=>'<div class="rowl"><span class="nm">'+esc(n)+(on(n)?' <i class="dot"></i>':'')+'</span><button class="pri" data-n="'+esc(n)+'">Invite</button></div>').join('')+'<button id="ix">Close</button></div>';
m.onclick=ev=>{const b=ev.target.closest('button[data-n]');if(b){hubSend({t:'inv',to:b.dataset.n,code:net.peer.id});b.textContent='Sent'}if(ev.target.id=='ix'){m.hidden=true;m.innerHTML=''}}};
// ---------- Update 5 extras: changelog, duel friends, achievements, history ----------
const _pPlay5=pPlay;pPlay=function(P){_pPlay5(P);const c=E('div','card');c.innerHTML='<h3>Update 5</h3><small>Report and suggestion system, voice chat, duel results with rematch, invites from any lobby, achievements and match history.</small>';P.insertBefore(c,P.children[1]);
const f=[...new Set([...me.fr,...online.map(o=>o.n)])].filter(n=>n!=me.name).slice(0,6),d=E('div','card');d.innerHTML='<h3>Duel a friend</h3>'+(f.length?'':'<small>Add friends from People to duel them.</small>');
f.forEach(n=>{const r=E('div','rowl','<span class="nm">'+esc(n)+(online.some(o=>o.n==n)?' <i class="dot"></i>':'')+'</span><button class="pri">Invite</button>');r.querySelector('button').onclick=()=>duel(n);d.appendChild(r)});P.appendChild(d)};
const ACH=[['First win',m=>m.w>=1],['10 wins',m=>m.w>=10],['50 wins',m=>m.w>=50],['Catcher (25)',m=>m.c>=25],['Finisher (10)',m=>m.x>=10],['Medic (10)',m=>m.rv>=10],['Veteran (100 matches)',m=>m.m>=100],['Duelist (5 duel wins)',m=>(m.dw||0)>=5],['Popular (5 followers)',m=>m.fers.length>=5],['Collector (15 items)',m=>m.own.length>=15]];
const _pPro5=pPro;pPro=function(P){_pPro5(P);const c=E('div','card');c.innerHTML='<h3>Duels</h3><small>Rating '+(me.elo||1000)+' - '+(me.dw||0)+'W '+(me.dl||0)+'L</small><h3>Achievements</h3><div class="ach">'+ACH.map(a=>'<span class="'+(a[1](me)?'ok':'')+'">'+(a[1](me)?'Done: ':'')+a[0]+'</span>').join('')+'</div><h3>Recent matches</h3>'+((me.hist||[]).length?me.hist.slice(0,8).map(h=>'<small>'+h.r+' - '+esc(h.m)+' - '+h.tm+'s</small>').join(''):'<small>No matches yet.</small>');P.appendChild(c)};

// ---------- Update 5.1: stun from host, hitbox slider ----------
const _cd2=clientData;clientData=function(d){if(d&&d.t=='stun'){const lp=G&&G.players[G.lid];if(lp){lp.stn=d.d;lp.fl=d.f||0;lp.pt=0;lp.atk=0;lp.cth=0}return}_cd2(d)};
const _pSet5=pSet;pSet=function(P){_pSet5(P);const c=E('div','card');c.innerHTML='<h3>Hitbox size (host decides)</h3><label>Catch/attack range <input type="range" id="hbs" min=".4" max="1.5" step=".05"></label><small id="hbv"></small>';P.appendChild(c);const f=()=>$('hbv').textContent=Math.round((db.set.hb||1)*100)+'% (smaller = harder to get caught)';$('hbs').value=db.set.hb||1;f();$('hbs').oninput=e=>{db.set.hb=+e.target.value;sv();f()}};
