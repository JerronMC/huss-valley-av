// HUSS VALLEY Update 12 (fix): players not visible to others (leaderboard / voice list)
(function(){
db.seen=db.seen||{};
// 1. Remember every player the server shows us, so they stay on your leaderboard even when offline
let dirty=0;
const keep=u=>{if(!u||!u.n||(me&&String(u.n).toLowerCase()==me.name.toLowerCase()))return;
db.seen[String(u.n).toLowerCase()]={n:String(u.n).slice(0,14),xp:u.xp||0,w:u.w||0,c:u.c||0,x:u.x||0,rt:u.rt||0,av:u.av,pic:u.pic||null,vip:u.vip||0,ts:Date.now()};dirty=1};
const _oh=onHub;onHub=function(d){if(d&&d.t=='who'&&Array.isArray(d.l))d.l.forEach(keep);return _oh(d)};
setInterval(()=>{if(!dirty)return;dirty=0;const k=Object.keys(db.seen);if(k.length>200)k.sort((a,b)=>db.seen[a].ts-db.seen[b].ts).slice(0,k.length-200).forEach(x=>delete db.seen[x]);sv()},4000);
const _ev=everyone;everyone=function(){const list=_ev(),have=new Set(list.map(e=>e.n.toLowerCase()));
Object.values(db.seen).forEach(s=>{if(!have.has(s.n.toLowerCase()))list.push({n:s.n,xp:s.xp,w:s.w,c:s.c,x:s.x,av:s.av,ex:s})});return list};
// 2. Voice: keep your name on the server list (it used to expire between announcements)
setInterval(()=>{if(VC.on)try{vcAnn()}catch(e){}},4000);
// 3. Server connection keep-alive
setInterval(()=>{try{if(hub&&hub.disconnected&&!hub.destroyed)hub.reconnect()}catch(e){}},5000);
setInterval(()=>{try{if(me&&!hubOk())hubStart()}catch(e){}},10000);
setInterval(()=>{try{if(me&&hubOk())hubHi()}catch(e){}},15000);
// 4. Status line so you can see if you are connected
const st=()=>'Server: '+(hub?'hosting':hubConn&&hubConn.open?'connected':'NOT connected (retrying...)')+' - '+online.length+' online';
const _pLb=pLb;pLb=function(P){_pLb(P);P.appendChild(E('small','',st()+'. Other players must be online at least once for you to see them.'))};
const _pV=pVoice;pVoice=function(P){_pV(P);P.appendChild(E('small','',st()))};
})();
