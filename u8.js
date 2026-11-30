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
const _hubIn8=hubIn;hubIn=function(c,m){
if(m&&typeof m=='object'&&typeof m.t=='string'&&m.t.indexOf('code')==0){
const n=String(m.n||'').slice(0,14);
if(m.t=='codeadd'&&isAdm(n)&&m.o){m.o.by=n;m.o.used=0;m.o.rd=[];if(okCode(m.o)){const o=clean(m.o);codes()[o.code]=o;sv();toAll({t:'codes',list:[o]})}}
else if(m.t=='codedel'&&isAdm(n)&&m.k){const k=String(m.k);delete codes()[k];sv();toAll({t:'codes',del:[k]})}
else if(m.t=='codesync'){merge(m.list);toUser(n,{t:'codes',list:Object.values(codes())})}
else if(m.t=='coderd'){ // host decides who gets a limited code
const k=String(m.k||'').toUpperCase(),o=codes()[k],u=n.toLowerCase();let why='';
if(!o)why='Invalid code';else if(o.exp&&o.exp<Date.now())why='This code has expired';
else if(o.max&&(o.rd||[]).includes(u))why='You already used this code';
else if(o.max&&(o.used||0)>=o.max)why='This code has no uses left';
if(why)toUser(n,{t:'coderes',k,ok:0,why});
else{if(o.max){o.rd=o.rd||[];o.rd.push(u);o.used=(o.used||0)+1;sv();toAll({t:'codes',upd:[{code:k,used:o.used,rd:o.rd}]})}toUser(n,{t:'coderes',k,ok:1})}}
return}
return _hubIn8(c,m)};
const pend8={};
const _onHub8=onHub;onHub=function(d){
if(d&&d.t=='codes'){if(me)merge(d.list,d.del,d.upd);return}
if(d&&d.t=='coderes'){const f=pend8[d.k];if(f){delete pend8[d.k];f(d)}return}
return _onHub8(d)};
const sync8=()=>{try{if(me&&hubOk())hubSend({t:'codesync',list:Object.values(codes())})}catch(e){}};
setInterval(sync8,20000);setTimeout(sync8,3000);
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
toast('Checking code...');sync8();
setTimeout(()=>{if(!go())toast('Invalid code')},1500)}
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
say('Created '+code+' ('+rwText(rw)+', '+(max?max+' uses':'unlimited uses')+'). Players online get it now; others get it when they next connect.');
$('cc8').value='';$('cm8').value='';$('cu8').value='';drawList8()};
drawList8()};
console.log('U8 code redeem loaded');
})();
                                                             
