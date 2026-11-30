// HUSS VALLEY Update 10: Speed Record, figures, faces, hats, bot designs, UI themes, maps, modes, cosmetics
(function(){
const C10={};const cnt=(k,n)=>{C10[k]=(C10[k]||0)+n};
const fmt=t=>{t=Math.max(0,+t||0);const m=Math.floor(t/60),s=t-m*60;return (m?m+':'+(s<10?'0':''):'')+s.toFixed(2)};
const hex=(h,s,l)=>{s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12,c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(255*c).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)};
const hx3=s=>parseInt(s.slice(1),16);

// ===== 1. SPEED RECORD =====
MODES.push({id:'record',n:'Speed Record',d:'Solo time trial. Run to the finish as fast as you can. Best time goes on the leaderboard.',T:300,rec:1,ic:'flag'});cnt('modes',1);
const _rules=rules;rules=function(dt){if(G&&G.M&&G.M.rec&&!G.over&&G.cd<=0){const lp=G.players[G.lid];if(lp&&lp.k=='a')G.rt=(G.rt||0)+dt}return _rules(dt)};
const startRecord=()=>{newL(null,'',0);L.hu[0].r=1;L.mode='record';L.nR=1;L.nC=0;L.pref='R';L.ev='none';L.max=1;L.fill='mix';hostStart()};
const _pPlay=pPlay;pPlay=function(P){_pPlay(P);if(selMode!='record')return;const b=$('bFind')&&$('bFind').parentNode;if(!b)return;
b.innerHTML='<button id="bRec" class="pri">'+ic('flag')+' Start Speed Record</button><small style="flex-basis:100%">Your best: <b>'+(me.rt?fmt(me.rt):'none yet')+'</b> &nbsp; Runs: '+(me.rtn||0)+'</small>';$('bRec').onclick=startRecord;
const sz=$('size');if(sz){sz.disabled=true}const rl=$('role');if(rl)rl.disabled=true;const ev=$('ev');if(ev)ev.disabled=true};
const tm=document.createElement('div');tm.id='rec10';tm.hidden=true;document.body.appendChild(tm);
setInterval(()=>{if(!(G&&G.M&&G.M.rec&&!G.over)){tm.hidden=true;return}tm.hidden=false;tm.innerHTML=G.cd>0?'<small>GET READY</small><b>'+Math.ceil(G.cd)+'</b>':'<small>SPEED RECORD'+(me.rt?' &middot; PB '+fmt(me.rt):'')+'</small><b>'+fmt(G.rt||0)+'</b>'},50);
const confetti=()=>{const w=document.createElement('div');w.className='cf10';for(let i=0;i<40;i++){const d=document.createElement('i');d.style.cssText='left:'+Math.random()*100+'%;background:hsl('+Math.random()*360+',90%,60%);animation-delay:'+Math.random()*.8+'s;animation-duration:'+(1.6+Math.random()*1.4)+'s';w.appendChild(d)}document.body.appendChild(w);setTimeout(()=>w.remove(),3600)};
const _results=results;results=function(w){const g=G,lp=g&&g.players[g.lid],rec=g&&g.M&&g.M.rec&&lp&&!g.spec;_results(w);if(!rec)return;
const ok=lp.k=='f',t=g.rt||0;me.rtn=(me.rtn||0)+1;let pb=0;
if(ok&&t>0&&(!me.rt||t<me.rt)){me.rt=+t.toFixed(2);pb=1;me.rth=(me.rth||[]).concat([{t:me.rt,d:Date.now()}]).slice(-5)}
sv();try{hubHi()}catch(e){}
const rank=ok?lbRows().findIndex(r=>r.n.toLowerCase()==me.name.toLowerCase())+1:0;
$('rT').textContent=!ok?'Time is up':pb?'New Record!':'Finished';
$('rX').innerHTML=(ok?'Your time<br><b style="font-size:34px;color:#fde047">'+fmt(t)+'</b><br>':'You did not reach the finish<br>')+'Best '+(me.rt?fmt(me.rt):'none')+(rank?' &nbsp; Leaderboard #'+rank:'')+(pb?'<br>New personal best!':'')+'<br><small>The normal rewards were added too.</small>';
if(pb){confetti();try{sfx('win')}catch(e){}}};
(function(){const cd=$('res').querySelector('.card'),r=document.createElement('div');r.className='row2';r.innerHTML='<button class="pri" id="bRt10">Retry</button>';cd.insertBefore(r,$('bBack'));
$('bRt10').onclick=()=>{if(!G||!G.cfg)return;const c=G.cfg;$('res').hidden=true;try{startGame(c,true,false)}catch(e){leave()}};
new MutationObserver(()=>{r.hidden=!(G&&G.M&&G.M.rec)||$('res').hidden}).observe($('res'),{attributes:true,attributeFilter:['hidden']})})();
const _hs=hubSend;hubSend=function(m){if(m&&m.t=='hi'&&m.u&&me)m.u.rt=me.rt||0;return _hs.apply(this,arguments)};
function lbRows(){const m={};everyone().forEach(e=>{const rt=(e.u&&e.u.rt)||(e.ex&&e.ex.rt)||0;if(rt>0)m[e.n.toLowerCase()]={n:e.n,u:e.u,e,rt}});if(me&&me.rt>0)m[me.name.toLowerCase()]={n:me.name,u:me,e:{n:me.name,av:me.av,on:1},rt:me.rt};return Object.values(m).sort((a,b)=>a.rt-b.rt)}
const _pLb=pLb;pLb=function(P){
if(lbK!='rec'){_pLb(P);const t=P.querySelector('.tabs');if(t){const b=E('button','','Speed Record');b.onclick=()=>{lbK='rec';tabGo('lb')};t.appendChild(b)}return}
hdr(P,'Leaderboards','trophy');const t=E('div','tabs');[['xp','Level'],['w','Wins'],['c','Catches'],['x','Finishes'],['rec','Speed Record']].forEach(([k,n])=>{const b=E('button',k==lbK?'on':'',n);b.onclick=()=>{lbK=k;tabGo('lb')};t.appendChild(b)});P.appendChild(t);
const rows=lbRows();P.appendChild(E('small','','Your best: '+(me.rt?fmt(me.rt):'none yet')));if(!rows.length)P.appendChild(E('small','','No times yet. Play Speed Record in the Play tab.'));
rows.slice(0,50).forEach((r,i)=>P.appendChild(E('div','card rowl','<b class="rk">'+(i<3?['1st','2nd','3rd'][i]:i+1)+'</b>'+pfp(r.u||{av:r.e.av,pic:r.e.ex&&r.e.ex.pic},34)+'<span class="nm">'+esc(r.n)+(r.e.on?' <i class="dot"></i>':'')+'</span><b style="color:'+(i==0?'#fde047':'inherit')+'">'+fmt(r.rt)+'</b>')));
P.appendChild(E('small','','Fastest finish time per player. Shows accounts on this device and players online.'))};

// ===== 2. NEW FIGURES, FACES, HATS (3D) =====
const FIG=['Default','Chibi','Bulky','Slim','Robot','Giant Head','Long Arms','Knight','Alien'],FACE=['Default','Happy','Cool','Angry','Sleepy','Surprised','Robot','Wink','Cat'];
const faceCache={};
function faceTex(i){if(faceCache[i])return faceCache[i];const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d');x.fillStyle=x.strokeStyle='#111';x.lineWidth=4;x.lineCap='round';
const eye=(a,b,rx,ry)=>{x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fill()};
if(i==1){eye(21,26,4,7);eye(43,26,4,7);x.beginPath();x.arc(32,34,16,.1*Math.PI,.9*Math.PI);x.fill()}
else if(i==2){x.fillRect(10,20,20,11);x.fillRect(34,20,20,11);x.fillRect(30,23,4,3);x.beginPath();x.arc(32,40,10,.2*Math.PI,.8*Math.PI);x.stroke()}
else if(i==3){eye(21,30,4,5);eye(43,30,4,5);x.beginPath();x.moveTo(11,20);x.lineTo(28,27);x.moveTo(53,20);x.lineTo(36,27);x.stroke();x.beginPath();x.arc(32,50,12,1.15*Math.PI,1.85*Math.PI);x.stroke()}
else if(i==4){x.beginPath();x.moveTo(15,28);x.lineTo(27,28);x.moveTo(37,28);x.lineTo(49,28);x.stroke();eye(32,44,5,3);x.font='bold 12px sans-serif';x.fillText('z',48,16)}
else if(i==5){eye(21,26,6,8);eye(43,26,6,8);x.beginPath();x.ellipse(32,46,6,9,0,0,7);x.stroke()}
else if(i==6){x.fillStyle='#22d3ee';x.fillRect(12,20,16,12);x.fillRect(36,20,16,12);x.fillStyle='#111';x.fillRect(16,42,32,6);x.fillStyle='#22d3ee';[20,28,36,44].forEach(a=>x.fillRect(a-1,43,2,4))}
else if(i==7){eye(21,28,4,7);x.beginPath();x.moveTo(37,28);x.lineTo(49,28);x.stroke();x.beginPath();x.arc(32,38,13,.15*Math.PI,.85*Math.PI);x.stroke()}
else if(i==8){eye(21,28,4,6);eye(43,28,4,6);x.fillStyle='#f472b6';x.beginPath();x.moveTo(29,38);x.lineTo(35,38);x.lineTo(32,42);x.fill();x.fillStyle='#111';x.beginPath();x.moveTo(32,42);x.quadraticCurveTo(26,50,20,44);x.moveTo(32,42);x.quadraticCurveTo(38,50,44,44);x.stroke();[[4,32,16,34],[4,40,16,38],[60,32,48,34],[60,40,48,38]].forEach(l=>{x.beginPath();x.moveTo(l[0],l[1]);x.lineTo(l[2],l[3]);x.stroke()})}
return faceCache[i]=new THREE.CanvasTexture(k)}
const ge=(g,c,o)=>new THREE.Mesh(g,new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.5},o||{})));
const HATS=[
['Top Hat',900,'c',(P,B)=>{P(B.cy(.3,.3,.55),0x111111,0,.7,0);P(B.cy(.55,.55,.07),0x111111,0,.42,0);P(B.cy(.31,.31,.1),0xdc2626,0,.52,0)}],
['Chef Hat',700,'c',(P,B)=>{P(B.cy(.4,.34,.5),0xffffff,0,.7,0);P(B.sp(.42),0xffffff,0,1,0)}],
['Pirate Hat',1100,'c',(P,B)=>{P(B.bx(1.1,.22,.7),0x111827,0,.5,0);P(B.bx(.6,.3,.6),0x111827,0,.7,0);P(B.sp(.09),0xffffff,0,.66,-.32)}],
['Viking Helmet',1400,'c',(P,B)=>{P(B.sp(.48),0x9ca3af,0,.3,0);[-1,1].forEach(s=>P(B.co(.12,.5),0xf5f5f4,s*.5,.62,0,0,-s*.5))}],
['Antenna Ball',600,'c',(P,B)=>{P(B.cy(.03,.03,.5),0x9ca3af,0,.65,0);P(B.sp(.12),0xef4444,0,.95,0)}],
['Propeller Cap',800,'c',(P,B)=>{P(B.sp(.45),0x2563eb,0,.3,0);P(B.bx(1,.04,.12),0xfacc15,0,.8,0);P(B.cy(.04,.04,.14),0x9ca3af,0,.72,0)}],
['Cowboy Hat',1200,'c',(P,B)=>{P(B.cy(.8,.8,.06),0x92400e,0,.42,0);P(B.cy(.34,.4,.3),0x92400e,0,.6,0);P(B.cy(.41,.41,.07),0x451a03,0,.5,0)}],
['Beanie',500,'c',(P,B)=>{P(B.sp(.47),0x7c3aed,0,.3,0);P(B.sp(.1),0xffffff,0,.8,0)}],
['Party Hat',650,'c',(P,B)=>{P(B.co(.3,.7),0xec4899,0,.75,0);P(B.sp(.08),0xfde047,0,1.12,0)}],
['Santa Hat',1000,'c',(P,B)=>{P(B.co(.42,.8),0xdc2626,0,.7,0,0,.3);P(B.sp(.1),0xffffff,.24,1.1,0);P(B.cy(.45,.45,.12),0xffffff,0,.42,0)}],
['Ninja Band',900,'c',(P,B)=>{P(B.cy(.43,.43,.2),0x111111,0,.2,0);P(B.bx(.1,.4,.06),0x111111,.15,.1,.42,0,.2);P(B.bx(.1,.4,.06),0x111111,.3,0,.42,0,-.3)}],
['Headphones',1300,'c',(P,B)=>{const t=P(B.to(.45,.07),0x1f2937,0,.15,0);t.rotation.set(0,0,0);[-1,1].forEach(s=>P(B.cy(.16,.16,.14),0x374151,s*.46,0,0,0,Math.PI/2))}],
['Sunglasses',1000,'c',(P,B)=>{P(B.bx(.74,.16,.06),0x0a0a0a,0,.05,-.43);P(B.bx(.78,.04,.06),0x0a0a0a,0,.13,-.43)}],
['Bunny Ears',1500,'c',(P,B)=>{[-1,1].forEach(s=>{P(B.cy(.1,.1,.65),0xffffff,s*.2,.95,0);P(B.cy(.05,.05,.5),0xf9a8d4,s*.2,.95,-.07)})}],
['Cat Ears',1100,'c',(P,B)=>{[-1,1].forEach(s=>P(B.co(.18,.32,4),0x6b7280,s*.3,.55,0))}],
['Unicorn Horn',20,'g',(P,B)=>{P(B.co(.1,.65),0xfacc15,0,.85,0);P(B.sp(.15),0xf472b6,0,.46,0)}],
['Traffic Cone',1600,'c',(P,B)=>{P(B.co(.4,.9),0xf97316,0,.85,0);P(B.cy(.2,.26,.12),0xffffff,0,.85,0)}],
['Mohawk',1300,'c',(P,B)=>{P(B.bx(.12,.38,.85),0xef4444,0,.55,0);P(B.bx(.1,.25,.6),0xf97316,0,.78,0)}],
['Afro',1700,'c',(P,B)=>{P(B.sp(.7),0x3b2a1a,0,.3,.14)}],
['Samurai Helm',25,'g',(P,B)=>{P(B.cy(.5,.5,.3),0x7f1d1d,0,.45,0);[-1,1].forEach(s=>P(B.co(.06,.6),0xfacc15,s*.24,.8,-.2,0,-s*.4));P(B.bx(.9,.1,.5),0x111111,0,.32,-.2)}],
['Space Helmet',35,'g',(P,B)=>{const m=()=>new THREE.MeshLambertMaterial({color:0x9bd8ff,transparent:true,opacity:.28});P(B.sp(.72),0,0,.1,0,0,0,m)}],
['Pumpkin',900,'c',(P,B)=>{const p=P(B.sp(.4),0xea580c,0,.65,0);p.scale.y=.8;P(B.cy(.05,.05,.18),0x16a34a,0,.95,0)}],
['Flower Crown',1400,'c',(P,B)=>{P(B.to(.43,.05),0x16a34a,0,.42,0).rotation.x=Math.PI/2;for(let i=0;i<6;i++){const a=i/6*6.28;P(B.sp(.1),[0xf472b6,0xfde047,0xffffff][i%3],Math.cos(a)*.43,.45,Math.sin(a)*.43)}}],
['Bandana',500,'c',(P,B)=>{P(B.cy(.43,.43,.16),0xdc2626,0,.3,0);P(B.bx(.2,.2,.12),0xdc2626,0,.3,.45)}],
['Graduation Cap',2000,'c',(P,B)=>{P(B.bx(.95,.07,.95),0x111111,0,.55,0);P(B.cy(.3,.3,.18),0x111111,0,.45,0);P(B.cy(.02,.02,.4),0xfacc15,.4,.38,.4)}],
['Pilot Goggles',1500,'c',(P,B)=>{P(B.cy(.45,.45,.18),0x78350f,0,.35,0);[-1,1].forEach(s=>P(B.to(.15,.04),0x9ca3af,s*.2,.45,-.4))}],
['Eye Patch',700,'c',(P,B)=>{P(B.bx(.3,.28,.04),0x0a0a0a,.2,.05,-.42);P(B.bx(.9,.05,.04),0x0a0a0a,0,.2,-.42,0,.2)}],
['Rubber Duck',1800,'c',(P,B)=>{P(B.sp(.35),0xfacc15,0,.75,0);P(B.bx(.2,.08,.26),0xf97316,0,.72,-.3)}],
['Ice Crown',45,'g',(P,B)=>{for(let i=0;i<6;i++){const a=i/6*6.28;P(B.co(.1,.4,5),0x7dd3fc,Math.cos(a)*.38,.62,Math.sin(a)*.38)}P(B.cy(.4,.4,.14),0xbae6fd,0,.45,0)}],
['Jester Hat',1900,'c',(P,B)=>{P(B.co(.18,.65),0x7c3aed,-.28,.75,0,0,.6);P(B.co(.18,.65),0xfacc15,.28,.75,0,0,-.6);P(B.sp(.08),0xfacc15,-.55,1.05,0);P(B.sp(.08),0x7c3aed,.55,1.05,0)}]];
const B={cy:(a,b,h,s)=>new THREE.CylinderGeometry(a,b,h,s||14),sp:r=>new THREE.SphereGeometry(r,14,10),bx:(w,h,d)=>new THREE.BoxGeometry(w,h,d),co:(r,h,s)=>new THREE.ConeGeometry(r,h,s||10),to:(r,t)=>new THREE.TorusGeometry(r,t,8,18)};
const hh0=HT.length;HATS.forEach((h,j)=>{HT.push(h[0]);SHOP.push({id:'h'+(hh0+j),t:'Hat',n:h[0],p:h[1],cu:h[2],k:'hat',v:hh0+j})});cnt('hats',HATS.length);
const FP=[0,1200,1600,1000,40,1800,1400,2200,2600],FQ=['c','c','c','c','g','c','c','c','c'],CP=[0,600,900,800,500,700,30,900,1300];
FIG.forEach((n,i)=>SHOP.push({id:'fg'+i,t:'Figure',n:n+(i?' Figure':' (default)'),p:FP[i],cu:FQ[i],k:'fg',v:i}));cnt('figures',FIG.length-1);
FACE.forEach((n,i)=>SHOP.push({id:'fc'+i,t:'Face',n:n+' Face',p:CP[i],cu:i==6?'g':'c',k:'fc',v:i}));cnt('faces',FACE.length-1);
const _mk=mkChar;mkChar=function(col,name,av,vip){const g=_mk(col,name,av,vip);try{if(!av)return g;
const body=g.children[0],head=g.children[1],u=g.userData,fm=head.children[0];
if(av.hat>=hh0&&HATS[av.hat-hh0]){const P=(geo,c,x,y,z,rx,rz,m)=>{const s=new THREE.Mesh(geo,m?m():new THREE.MeshLambertMaterial({color:c}));s.position.set(x,y,z);if(rx)s.rotation.x=rx;if(rz)s.rotation.z=rz;head.add(s);return s};HATS[av.hat-hh0][3](P,B)}
if(av.fc&&fm&&fm.material)fm.material.map=faceTex(av.fc);
const fg=av.fg|0,A=[u.lA,u.rA],Lg=[u.lL,u.rL],paint=(o,c,mo)=>o.traverse(m=>{if(m.isMesh)m.material=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.4},mo||{}))});
if(fg==1){head.scale.setScalar(1.45);head.position.y=2.25;body.position.y=1.45;A.forEach(a=>{a.scale.setScalar(.85);a.position.y=1.85});Lg.forEach(l=>{l.scale.setScalar(.85);l.position.y=.88})}
else if(fg==2){body.scale.set(1.3,1.05,1.25);A.forEach((a,i)=>{a.position.x=(i?1:-1)*1.08;a.scale.set(1.25,1,1.25)});Lg.forEach(l=>l.scale.x=1.2)}
else if(fg==3){body.scale.set(.78,1,.8);A.forEach((a,i)=>{a.position.x=(i?1:-1)*.66;a.scale.x=.75});Lg.forEach(l=>l.scale.x=.75)}
else if(fg==4){paint(body,0x9ca3af,{metalness:.8});paint(head,0xcbd5e1,{metalness:.8});A.concat(Lg).forEach(l=>paint(l,0x6b7280,{metalness:.8}));fm.material.map=faceTex(av.fc||6);const an=ge(B.cy(.03,.03,.45),0x9ca3af);an.position.y=.62;const bl=ge(B.sp(.1),0xef4444,{emissive:0xef4444});bl.position.y=.9;head.add(an,bl)}
else if(fg==5){head.scale.setScalar(1.8);head.position.y=2.95;body.scale.set(.9,.9,.9);body.position.y=1.4}
else if(fg==6){A.forEach(a=>a.scale.y=1.4)}
else if(fg==7){paint(body,0x94a3b8,{metalness:.7});paint(head,0x94a3b8,{metalness:.7});A.forEach((a,i)=>{const s=ge(B.sp(.38),0x64748b,{metalness:.7});s.position.set(0,.05,0);a.add(s)});const v=ge(B.bx(.7,.1,.06),0x0f172a);v.position.set(0,.08,-.42);head.add(v);const pl=ge(B.co(.1,.4),0xdc2626);pl.position.y=.65;head.add(pl)}
else if(fg==8){paint(head,0x86efac);head.scale.set(1.15,1.3,1);head.position.y=2.65;[-1,1].forEach(s=>{const a=ge(B.cy(.02,.02,.4),0x16a34a),b=ge(B.sp(.07),0xa3e635,{emissive:0x65a30d});a.position.set(s*.22,.65,0);a.rotation.z=-s*.3;b.position.set(s*.32,.88,0);head.add(a,b)})}
}catch(e){}return g};

// ===== 3. BOT DESIGNS (same on every phone: chosen from the bot's number) =====
const BN=['Axel','Blaze','Cinder','Dash','Echo','Flux','Gizmo','Havoc','Iris','Jolt','Kuma','Luna','Mako','Nova','Onyx','Pixel','Quill','Rex','Spark','Turbo','Umbra','Vex','Wisp','Xeno','Yeti','Zap','Bolt','Comet','Drift','Ember','Frost','Glitch','Hawk','Ion','Jinx','Kilo','Lynx','Moth','Nitro','Orbit'];
const _sg=startGame;startGame=function(cfg,host,spec){try{let n=0;(cfg.players||[]).forEach((p,i)=>{if(!p.bot||p.d10)return;const k=n++,s=(i*7+k*13+3)%40;p.name=BN[s]+(k>=40?k:'');p.d10=1;
p.av={sk:(i*5+k)%SK.length,sh:(i*3+k*2)%SH.length,hat:(k*11+i)%(HT.length),au:k%3==0?(1+k)%AU.length:0,fg:(k*3+i)%FIG.length,fc:(k+i*2)%FACE.length}})}catch(e){}
return _sg(cfg,host,spec)};cnt('bot names',BN.length);

// ===== 4. COSMETICS: skins, shirts, name colors, titles, quick chat =====
const SKN=[['Peach',0xfdd9b5],['Cocoa',0x7a4a2b],['Ivory',0xfff3e0],['Rose',0xf8b4b4],['Sand',0xd9b382],['Olive',0x9aa86b],['Slate',0x8b95a7],['Mint',0xb5ead7],['Lilac',0xdcc6ff],['Sky',0xa5d8ff],['Sun',0xffe58a],['Coral',0xff9f8a],['Ash',0xc7c7cc],['Clay',0xb5654a],['Ink',0x3b3b58],['Ghost',0xf5f5ff]];
SKN.forEach((x,j)=>{const i=SK.push(x[1])-1;SHOP.push({id:'y10s'+j,t:'Skin',n:x[0]+' Skin',p:700+j*60,cu:'c',k:'sk',v:i,col:x[1]})});cnt('skins',SKN.length);
const SHN=[['Navy',0x1e3a8a],['Maroon',0x7f1d1d],['Forest',0x14532d],['Gold',0xca8a04],['Plum',0x6b21a8],['Hot Pink',0xdb2777],['Aqua',0x0891b2],['Charcoal',0x1f2937],['Orange',0xea580c],['Lime',0x65a30d],['Sky',0x38bdf8],['Cream',0xfef3c7],['Rust',0x9a3412],['Teal',0x0f766e],['Indigo',0x4338ca],['Snow',0xf8fafc]];
SHN.forEach((x,j)=>{const i=SH.push(x[1])-1;SHOP.push({id:'y10h'+j,t:'Shirt',n:x[0]+' Shirt',p:550+j*50,cu:'c',k:'sh',v:i,col:x[1]})});cnt('shirts',SHN.length);
for(let i=0;i<72;i++)NCOL.push(hex(i*5,i%2?90:75,i%2?66:52));cnt('name colors',72);
const TT=['Rocket','Nimble','Blaze','Comet','Falcon','Cheetah','Viper','Rogue','Ace','Titan','Warden','Nomad','Ranger','Bandit','Striker','Gladiator','Oracle','Reaper','Sentinel','Maverick','Ronin','Wraith','Valkyrie','Paladin','Drifter','Tempest','Enigma','Overlord','Cyclone','Jaguar','Raven','Cobra','Spartan','Samurai','Pioneer','Vanguard','Zenith','Apex','Nebula','Eclipse','Inferno','Glacier','Thunder','Vortex','Phoenix','Dragon','Kraken','Specter','Monarch','Legion','Rapid','Swift','Lightning','Record Holder','Time Lord','Clutch','Flawless','Daredevil','Champion II','Hall of Fame'];
TT.forEach((t,i)=>{TITLES.push(t);TCOST.push(3000+i*1500)});cnt('titles',TT.length);
const QN=['On my way!','Split up','Cover me','Watch out!','Good game','Rematch?','Too easy','Nice dodge','Wait for me','Go go go','Over here','I got this','Oops','Well played'];
QN.forEach(q=>QC.push(q));cnt('quick chat',QN.length);

// ===== 5. MAPS and MODES =====
const MP=[['Autumn Trail',0x8b5a2b,0xa86a30,0xf3c892,0x7c4a1e,'trees'],['Volcano Rim',0x3b2a2a,0x4a3030,0x7a2e1a,0xdc2626,'peaks',1],['Frozen Lake',0xcfe8f5,0xe3f3fb,0xa8d4ea,0x5aa9d6,'peaks'],['Toxic Swamp',0x3f5f2a,0x4f7a32,0x6b8f3a,0x84cc16,'trees',1],['Sakura Park',0xf5c6d6,0xf9d8e4,0xfde4ec,0xb06a82,'trees'],['Red Canyon',0xc2562f,0xd2693d,0xf0a875,0x8b3a1d,'dunes'],['Deep Reef',0x0e4a6b,0x14607f,0x072c46,0x22d3ee,'crystals',1],['Cyber Grid',0x0b0b1e,0x14143a,0x050514,0xe879f9,'crystals',1],['Moon Base',0x9ca3af,0xb4bac4,0x05060f,0xe5e7eb,'peaks',1],['Jungle',0x1f6b2a,0x2a8236,0x6dbb8a,0x6b4423,'trees'],['Savanna',0xc9b458,0xd8c46a,0xf2dfa0,0x8a6d2f,'dunes'],['Haunted Hollow',0x2a2a3a,0x353548,0x14142a,0xf97316,'trees',1],['Lava Fields',0x2b1a1a,0x3a2020,0x5a1a10,0xfb923c,'dunes',1],['Pastel Dream',0xc7d2fe,0xddd6fe,0xfbcfe8,0xa5b4fc,'crystals'],['Gold Rush',0xd4a72c,0xe0b63a,0xfde68a,0x92400e,'dunes']];
MP.forEach(m=>TH.push({n:m[0],g:m[1],a:m[2],s:m[3],b:m[4],dc:m[5],dark:m[6]||0}));cnt('maps',MP.length);
const MM=[{id:'frost10',n:'Frost Bite',d:'Snowfall and slightly faster chasers.',T:150,ev:'snow',csp:1.1,ic:'moon'},{id:'thunder10',n:'Thunder Hunt',d:'A storm rolls in. Chasers are quick.',T:180,ev:'storm',csp:1.1,ic:'bolt'},{id:'slow10',n:'Slow Burn',d:'Slow pace, long clock, survive.',T:300,nofin:1,spd:.8,ic:'shield'},{id:'rage10',n:'Chaser Rage',d:'Chasers are 25% faster.',T:180,csp:1.25,ic:'skull'}];
MM.forEach(m=>MODES.push(m));cnt('modes',MM.length);

// ===== 6. UI THEMES + corner style (Settings > Update 10) =====
const UT=[['Midnight','#0b1220','rgba(17,26,46,.86)','#3b82f6','#f59e0b','#e8edf7','#94a3b8'],['Ocean','#06222b','rgba(8,47,60,.88)','#06b6d4','#fbbf24','#e0f7ff','#7dc3d6'],['Sunset','#2a1020','rgba(60,22,44,.88)','#f97316','#fde047','#ffeede','#e0a3b8'],['Forest','#0b1f14','rgba(18,48,30,.88)','#22c55e','#facc15','#e6ffee','#8fc7a0'],['Crimson','#1c0a0a','rgba(48,16,16,.88)','#ef4444','#fbbf24','#ffecec','#d49a9a'],['Violet','#140b26','rgba(34,20,64,.88)','#8b5cf6','#f0abfc','#f1eaff','#b4a3dd'],['Mono','#0a0a0a','rgba(28,28,28,.9)','#e5e5e5','#ffffff','#fafafa','#a3a3a3'],['Gold','#1a1405','rgba(44,34,10,.9)','#eab308','#fde68a','#fff7d6','#c9b36a'],['Mint','#07201c','rgba(12,52,46,.88)','#2dd4bf','#a7f3d0','#e4fff9','#86c9bd'],['Rose','#240b18','rgba(60,18,40,.88)','#ec4899','#fda4af','#ffe8f2','#d79ab6'],['Slate','#0f172a','rgba(30,41,59,.9)','#64748b','#cbd5e1','#f1f5f9','#94a3b8'],['Neon','#05020f','rgba(16,8,40,.9)','#22d3ee','#e879f9','#f0f0ff','#9a8fd0'],['Light','#e7edf7','rgba(255,255,255,.92)','#2563eb','#d97706','#0f172a','#475569']];cnt('UI themes',UT.length-1);
const RD={0:'',1:'4px',2:'14px',3:'24px'};
function skin10(){const r=document.documentElement.style,t=UT[db.set.ut|0]||UT[0];['--bg','--card','--ac','--gd','--tx','--mu'].forEach((k,i)=>r.setProperty(k,t[i+1]));
let s=document.getElementById('rd10');if(!s){s=document.createElement('style');s.id='rd10';document.head.appendChild(s)}const v=RD[db.set.rd|0];s.textContent=v?'button,.card,input,select,.mode,.toast{border-radius:'+v+'!important}':''}
skin10();
const _pSet=pSet;pSet=function(P){_pSet(P);const c=E('div','card');c.innerHTML='<h3>'+ic('gear',20)+' Update 10 look</h3><label>Theme <select id="s10a"></select></label><label>Corners <select id="s10b"><option value="0">Default</option><option value="1">Sharp</option><option value="2">Soft</option><option value="3">Pill</option></select></label>';P.appendChild(c);
UT.forEach((t,i)=>$('s10a').add(new Option(t[0],i)));$('s10a').value=db.set.ut|0;$('s10b').value=db.set.rd|0;
$('s10a').onchange=e=>{db.set.ut=+e.target.value;sv();skin10()};$('s10b').onchange=e=>{db.set.rd=+e.target.value;sv();skin10()}};
console.log('U10 loaded',JSON.stringify(C10),Object.values(C10).reduce((a,b)=>a+b,0)+' items');
})();
