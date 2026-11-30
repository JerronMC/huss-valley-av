// HUSS VALLEY Update 8: Code Redeem + Admin Code Create (with Uses limit)
(function(){
const RN={c:'Coins',g:'Gems',d:'Diamonds',disc:'% discount',lv:'Levels',xp:'XP',vip:'VIP',prem:'Premium'};
const FLAG={vip:1,prem:1};
const codes=()=>{db.codes=db.codes||{};return db.codes};
const okCode=o=>o&&typeof o=='object'&&/^[A-Z0-9_-]{3,20}$/.test(String(o.code))&&o.rw&&typeof o.rw=='object'&&isAdm(String(o.by||''));
const clean=o=>{const rw={};for(const k in RN){if(o.rw[k]){rw[k]=FLAG[k]?1:Math.max(1,Math.min(k=='disc'?100:1e9,Math.floor(+o.rw[k])||0))}}
const max=Math.max(0,Math.min(1e6,Math.floor(+o.max)||0));
const rd=max?[...new Set((Array.isArray(o.rd)?o.rd:[]).map(x=>String(x).toLowerCase().slice(0,14)))].slice(0,5000):[];
return{code:String(o.code),rw,exp:+o.exp||0,msg:String(o.msg||'').slice(0,120),by:String(o.by).slice(0,14),ts:+o.ts||Date.now(),max,used:max?Math.max(Math.floor(+o.used)||0,rd.length):0,rd}};
const rwText=rw=>Object.keys(RN).filter(k=>rw[k]).map(k=>FLAG[k]?RN[k]:'+'+rw[k]+(k=='disc'?RN[k]:' '+RN[k])).join(', ');
const expText=o=>o.exp?(o.exp<Date.now()?'expired':'until '+(o.exp-Date.now()<864e5*2?new Date(o.exp).toLocaleString():new Date(o.exp).toLocaleDateString())):'never expires';
const usesText=o=>o.max?(o.used||0)+'/'+o.max+' used':'unlimited uses';
// merge usage counts (only ever goes up)
function mergeCount(e,c){if(!e.max)return 0;const rd=[...new Set([...(e.rd||[]),...(c.rd||[])])];const used=Math.max(e.used||0,c.used||0,rd.length);if(rd.length!=(e.rd||[]).length||used!=(e.used||0)){e.rd=rd;e.used=used;return 1}return 0}
let drawList8=null;
function merge(list,del,upd){let ch=0;
(list||[]).forEach(o=>{if(okCode(o)){const c=clean(o),e=codes()[c.code];if(!e){codes()[c.code]=c;ch=1}else ch|=mergeCount(e,c)}});
(upd||[]).forEach(u=>{if(u&&u.code&&codes()[u.code]){ch|=mergeCount(codes()[u.code],{rd:Array.isArray(u.rd)?u.rd.map(x=>String(x).toLowerCase().slice(0,14)):[],used:Math.floor(+u.used)||0})}});
(del||[]).forEach(k=>{if(codes()[k]){delete codes()[k];ch=1}});
if(ch){sv();if(me&&tab=='adm'&&drawList8)drawList8()}}
// ---- hub: share codes between phones ----
const seen8=new Set();
const _hubIn8=hubIn;hubIn=function(c,m){
if(m&&typeof m=='object'&&typeof m.t=='string'&&(m.t.indexOf('code')==0||m.t=='ecoreset')){
const n=String(m.n||'').slice(0,14);
if(m.t=='codeadd'&&isAdm(n)&&m.o){m.o.by=n;m.o.used=0;m.o.rd=[];if(okCode(m.o)){const o=clean(m.o);codes()[o.code]=o;sv();toAll({t:'codes',list:[o]})}}
else if(m.t=='codedel'&&isAdm(n)&&m.k){const k=String(m.k);delete codes()[k];sv();toAll({t:'codes',del:[k]})}
else if(m.t=='ecoreset'){if(n.toLowerCase()=='jerron'&&validEco(m.e)){const e=cleanEco(m.e);if(addEco(e)){sv();toAll({t:'eco',list:[e]})}}}
else if(m.t=='codesync'){(m.eco||[]).forEach(e=>{if(validEco(e))addEco(cleanEco(e))});toUser(n,{t:'eco',list:ecoEntries()});merge(m.list);toUser(n,{t:'codes',all:1,list:Object.values(codes())})}
else if(m.t=='coderd'){ // host decides who gets a limited code
const k=String(m.k||'').toUpperCase(),o=codes()[k],u=n.toLowerCase();let why='';
if(!o)why='Invalid code';else if(o.exp&&o.exp<Date.now())why='This code has expired';
else if(o.max&&(o.rd||[]).includes(u))why='You already used this code';
else if(o.max&&(o.used||0)>=o.max)why='This code has no uses left';
if(why)toUser(n,{t:'coderes',k,ok:0,why});
else{if(o.max){o.rd=o.rd||[];o.rd.push(u);o.used=(o.used||0)+1;sv();toAll({t:'codes',upd:[{code:k,used:o.used,rd:o.rd}]})}toUser(n,{t:'coderes',k,ok:1})}}
return}
const r=_hubIn8(c,m);
if(m&&typeof m=='object'&&m.t=='hi'&&hub&&c&&!c.self){const hn=String(m.n||'').slice(0,14).toLowerCase();if(hn&&!seen8.has(hn)){seen8.add(hn);setTimeout(()=>{try{toUser(hn,{t:'codes',all:1,list:Object.values(codes())});toUser(hn,{t:'eco',list:ecoEntries()})}catch(e){}},600)}}
return r};
const pend8={};let gotAll8=0;
const _onHub8=onHub;onHub=function(d){
if(d&&d.t=='codes'){if(me)merge(d.list,d.del,d.upd);if(d.all)gotAll8=Date.now();return}
if(d&&d.t=='eco'){if(me){(d.list||[]).forEach(e=>{if(validEco(e))addEco(cleanEco(e))});applyEco()}return}
if(d&&d.t=='coderes'){const f=pend8[d.k];if(f){delete pend8[d.k];f(d)}return}
return _onHub8(d)};
const sync8=()=>{try{if(me&&hubOk())hubSend({t:'codesync',list:Object.values(codes()),eco:ecoEntries()})}catch(e){}};
setInterval(sync8,20000);setTimeout(sync8,3000);
const _hubHi8=hubHi;hubHi=function(){_hubHi8();setTimeout(sync8,900)};
// ---- redeem ----
function apply8(o){const r=o.rw;
if(r.c)me.coins+=r.c;if(r.g)me.gems+=r.g;if(r.d)me.dia+=r.d;if(r.xp)me.xp+=r.xp;
if(r.lv){const t=lvl(me.xp)+r.lv;me.xp=Math.max(me.xp,50*(t-1)**2)}
if(r.disc)me.disc=Math.max(me.disc||0,r.disc);if(r.vip)me.vip=1;if(r.prem)me.prem=1}
function finish8(o,k,inp){me.rdm=me.rdm||{};if(me.rdm[k])return toast('You already used this code');
apply8(o);me.rdm[k]=1;sv();top_();if(inp)inp.value='';
modal('<h2>'+ic('gift',24)+' Code redeemed!</h2>'+(o.msg?'<p>'+esc(o.msg)+'</p>':'')+'<p><b>'+esc(rwText(o.rw))+'</b></p><button class="pri" id="mc">Awesome</button>',()=>{if(tab=='play'||tab=='shop'||tab=='pro')tabGo(tab)})}
function redeem8(raw,inp){
const k=String(raw||'').trim().toUpperCase();if(!k)return toast('Enter a code');
const go=()=>{const o=codes()[k];
if(!o)return false;
me.rdm=me.rdm||{};
if(me.rdm[k]){toast('You already used this code');return true}
if(o.exp&&o.exp<Date.now()){toast('This code has expired');return true}
if(o.max){
if((o.used||0)>=o.max){toast('This code has no uses left');return true}
if(!hubOk()){toast('Connect to the hub first (need internet)');return true}
toast('Checking code...');
const t=setTimeout(()=>{if(pend8[k]){delete pend8[k];toast('Could not reach the server, try again')}},5000);
pend8[k]=d=>{clearTimeout(t);if(d.ok)finish8(codes()[k]||o,k,inp);else toast(d.why||'Code failed')};
hubSend({t:'coderd',k});return true}
finish8(o,k,inp);return true};
if(go())return;
if(!hubOk())return toast('Not connected to the hub yet. Check your internet and try again.');
toast('Checking code...');const t0=Date.now();sync8();
const iv=setInterval(()=>{if(go()){clearInterval(iv);return}
if(gotAll8>t0||Date.now()-t0>9000){clearInterval(iv);toast(gotAll8>t0?'Invalid code (if it is brand new, the admin must be online once so you can receive it)':'The server did not answer. Try again.')}},400)}
const _pPlay8=pPlay;pPlay=function(P){_pPlay8(P);
const c=E('div','card');c.innerHTML='<h3>'+ic('gift',20)+' Code Redeem</h3><div class="row2"><input id="rc8" placeholder="Enter code" maxlength="20" autocapitalize="characters" autocomplete="off" style="flex:1;min-width:120px"><button class="pri" id="rb8">Redeem</button></div>';
P.insertBefore(c,P.children[1]);
$('rb8').onclick=()=>redeem8($('rc8').value,$('rc8'));
$('rc8').onkeydown=e=>{if(e.key=='Enter')$('rb8').click()}};
// ---- admin: Code Create ----
const _pAdm8=pAdm;pAdm=function(P){_pAdm8(P);if(!isAdm(me.name))return;
const c=E('div','card adm');
const rows=[['g','Gem',10],['d','Diamond',2],['c','Coins',1000],['disc','Discount %',20],['lv','Level',1],['xp','XP',500]];
c.innerHTML='<h3>'+ic('gift',20)+' Code Create</h3>'
+'<div class="row2"><input id="cc8" placeholder="Code: ABC123" maxlength="20" autocapitalize="characters" autocomplete="off" style="flex:1;min-width:120px"><button id="cg8">Random</button></div>'
+'<small>Rewards (tick one or more, set the amount):</small>'
+rows.map(r=>'<div class="row2"><label style="flex:1"><input type="checkbox" id="k8'+r[0]+'"> '+r[1]+'</label><input type="number" min="1" id="a8'+r[0]+'" value="'+r[2]+'" style="max-width:110px"></div>').join('')
+'<div class="row2"><label style="flex:1"><input type="checkbox" id="k8vip"> VIP</label><label style="flex:1"><input type="checkbox" id="k8prem"> Premium</label></div>'
+'<div class="row2"><label style="flex:1">Expiration <select id="ce8"><option value="0">Never</option><option value="1e3">Seconds</option><option value="6e4">Minutes</option><option value="36e5">Hours</option><option value="864e5">Days</option><option value="2592e6">Months</option><option value="31536e6">Years</option></select></label><input type="number" min="1" id="cn8" value="1" style="max-width:90px"></div>'
+'<div class="row2"><label style="flex:1">Uses (how many users can redeem)</label><input type="number" min="1" id="cu8" placeholder="Unlimited" style="max-width:110px"></div>'
+'<input id="cm8" placeholder="Message: Happy 2027!" maxlength="120">'
+'<button class="pri" id="cb8">Create</button><small id="cr8"></small><h3>Active codes</h3><div id="cl8"></div>';
P.appendChild(c);
$('cg8').onclick=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<8;i++)s+=A[Math.floor(R_()*A.length)];$('cc8').value=s};
const say=t=>{$('cr8').textContent=t};
drawList8=()=>{const L=$('cl8');if(!L)return;const a=Object.values(codes()).sort((x,y)=>y.ts-x.ts);L.innerHTML=a.length?'':'<small>No codes yet.</small>';
a.forEach(o=>{const d=E('div','row2');d.innerHTML='<div style="flex:1"><b>'+esc(o.code)+'</b><br><small>'+esc(rwText(o.rw))+' - '+usesText(o)+' - '+expText(o)+(o.msg?' - "'+esc(o.msg)+'"':'')+'</small></div><button>Delete</button>';
d.querySelector('button').onclick=()=>{delete codes()[o.code];sv();hubSend({t:'codedel',k:o.code});drawList8()};L.appendChild(d)})};
$('cb8').onclick=()=>{
const code=$('cc8').value.trim().toUpperCase();
if(!/^[A-Z0-9_-]{3,20}$/.test(code))return say('Code must be 3-20 letters/numbers.');
if(codes()[code])return say('That code already exists. Delete it first.');
const rw={};for(const r of rows){if($('k8'+r[0]).checked){const n=Math.floor(+$('a8'+r[0]).value);if(!(n>=1))return say('Enter a valid amount for '+r[1]+'.');if(r[0]=='disc'&&n>100)return say('Discount max is 100.');rw[r[0]]=n}}
if($('k8vip').checked)rw.vip=1;if($('k8prem').checked)rw.prem=1;
if(!Object.keys(rw).length)return say('Pick at least one reward.');
const unit=+$('ce8').value,cnt=Math.floor(+$('cn8').value);if(unit&&!(cnt>=1))return say('Enter a valid expiration amount.');
const uv=$('cu8').value.trim(),max=uv===''?0:Math.floor(+uv);if(uv!==''&&!(max>=1))return say('Uses must be 1 or more (or leave empty for unlimited).');
const o=clean({code,rw,exp:unit?Date.now()+unit*cnt:0,msg:$('cm8').value.trim(),by:me.name,ts:Date.now(),max,used:0,rd:[]});
codes()[code]=o;sv();hubSend({t:'codeadd',o});
say('Created '+code+' ('+rwText(rw)+', '+(max?max+' uses':'unlimited uses')+'). '+(hubOk()?'Players online get it now; others get it when they connect while someone who has the code is online.':'WARNING: you are not connected to the hub. The code is saved on this phone only and will be shared when you connect.'));
$('cc8').value='';$('cm8').value='';$('cu8').value='';drawList8()};
drawList8()};

// ================= ECONOMY RESET (Jerron only) =================
const DEFOWN=['sk0','sk1','sk2','sh0','sh1','h0','a0'];
const ecoEntries=()=>{db.eco=db.eco||[];return db.eco};
const validEco=e=>!!(e&&typeof e=='object'&&typeof e.id=='string'&&String(e.by||'').toLowerCase()=='jerron'&&typeof e.to=='string'&&e.o&&typeof e.o=='object'&&+e.at>0);
const cleanEco=e=>({id:String(e.id).slice(0,30),to:String(e.to).slice(0,14),at:+e.at,by:'Jerron',o:{cur:!!e.o.cur,xp:!!e.o.xp,role:!!e.o.role,disc:!!e.o.disc,items:!!e.o.items}});
function addEco(e){const L=ecoEntries();if(L.some(x=>x.id==e.id))return 0;L.push(e);while(L.length>50)L.shift();return 1}
// repair values that became null/NaN (JSON turns NaN into null)
function repair(u){if(!u||typeof u!='object')return;
const D={coins:500,gems:20,dia:5,xp:0,w:0,l:0,m:0,c:0,x:0,rv:0,likes:0,disc:0,streak:0};
for(const k in D){if(typeof u[k]!='number'||!isFinite(u[k])||u[k]<0)u[k]=D[k]}
['fr','fol','fers','lk'].forEach(k=>{if(!Array.isArray(u[k]))u[k]=[]});
if(!Array.isArray(u.own))u.own=DEFOWN.slice();
if(!u.up||typeof u.up!='object')u.up={sp:0,st:0,dc:0};
if(!u.av||typeof u.av!='object')u.av={sk:0,sh:0,hat:0,au:0}}
function applyOne(u,o){
if(o.cur){u.coins=500;u.gems=20;u.dia=5}
if(o.xp)u.xp=0;
if(o.role){u.vip=0;u.prem=0}
if(o.disc)u.disc=0;
if(o.items){u.own=DEFOWN.slice();u.av={sk:0,sh:0,hat:0,au:0};u.up={sp:0,st:0,dc:0};u.ttl='';u.ncol=''}
repair(u)}
function applyEco(){let mine=0;
for(const [name,u] of Object.entries(db.users||{})){repair(u);u.eD=Array.isArray(u.eD)?u.eD:[];
for(const e of ecoEntries()){if(u.eD.includes(e.id))continue;
const star=e.to=='*',hit=star?(!u.eco0||u.eco0<=e.at):e.to.toLowerCase()==name.toLowerCase();
if(!hit)continue;
applyOne(u,e.o);u.eD.push(e.id);if(u.eD.length>60)u.eD.shift();if(me&&name==me.name)mine=1}}
sv();
if(mine){try{top_();if(!$('menu').hidden&&typeof tab!='undefined')tabGo(tab)}catch(x){}toast('An admin reset your economy')}}
try{Object.values(db.users||{}).forEach(repair);sv();if(me){try{top_()}catch(x){}}}catch(e){}
setTimeout(()=>{try{applyEco()}catch(e){}},1200);
const _enter8=enter;enter=function(){try{repair(me);applyEco()}catch(e){}_enter8()};
const _pAdm9=pAdm;pAdm=function(P){_pAdm9(P);if(String(me.name).toLowerCase()!='jerron')return;
const c=E('div','card adm');
c.innerHTML='<h3>'+ic('shield',20)+' Economy Reset (Jerron only)</h3>'
+'<input id="er8" placeholder="Username (empty = everyone)" autocomplete="off">'
+'<label><input type="checkbox" id="e8c" checked> Coins, Gems, Diamonds back to 500 / 20 / 5</label>'
+'<label><input type="checkbox" id="e8x"> XP and Level back to 0</label>'
+'<label><input type="checkbox" id="e8r"> Remove VIP and Premium</label>'
+'<label><input type="checkbox" id="e8d"> Remove discount</label>'
+'<label><input type="checkbox" id="e8i"> Shop items, upgrades and look back to default</label>'
+'<button class="pri" id="e8b">Economy Reset</button><small id="e8m">Players get it when they are online. Broken (null) values are repaired automatically.</small>';
P.appendChild(c);
$('e8b').onclick=()=>{
if(String(me.name).toLowerCase()!='jerron')return toast('Only Jerron can use this');
const t=$('er8').value.trim(),o={cur:$('e8c').checked,xp:$('e8x').checked,role:$('e8r').checked,disc:$('e8d').checked,items:$('e8i').checked};
if(!Object.values(o).some(Boolean))return $('e8m').textContent='Tick at least one thing to reset.';
if(!confirm('Reset the economy for '+(t||'EVERYONE')+'? This cannot be undone.'))return;
const e={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),to:t||'*',at:Date.now(),by:'Jerron',o};
addEco(e);sv();applyEco();hubSend({t:'ecoreset',e});
$('e8m').textContent='Reset sent for '+(t||'everyone')+'.'+(hubOk()?'':' You are not connected to the hub: it will reach other players when you connect.')}};
console.log('U8 code redeem loaded');
})();
                       
