// HUSS VALLEY Update 11 (fix): Leaderboard auto-refresh + Refresh button
(function(){
const busy=()=>{const a=document.activeElement;return (a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))||($('modal')&&!$('modal').hidden)};
const live=()=>typeof tab!='undefined'&&tab=='lb'&&$('menu')&&!$('menu').hidden;
let t=0;const soon=()=>{clearTimeout(t);t=setTimeout(()=>{if(live()&&!busy())tabGo('lb')},700)};
// refresh when the hub sends a fresh player list
const _oh=onHub;onHub=function(d){const r=_oh(d);if(d&&d.t=='who')soon();return r};
// Refresh button on the leaderboard page
const _pLb=pLb;pLb=function(P){_pLb(P);const b=E('button','','Refresh');b.style.cssText='margin:4px 0 8px';
b.onclick=()=>{b.textContent='Refreshing...';try{hubHi()}catch(e){}setTimeout(()=>{if(live())tabGo('lb')},900)};P.insertBefore(b,P.children[1]||null)};
// keep data fresh while the page is open: re-announce yourself, then redraw
setInterval(()=>{if(!live()||busy())return;try{hubHi()}catch(e){}soon()},8000);
})();
