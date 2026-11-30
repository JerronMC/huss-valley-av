// ===== HUSS VALLEY Update 6 =====
// Fix: Shop no longer jumps to the top after buying (scroll is restored after every re-render).
const _pPlay6=pPlay;pPlay=function(P){_pPlay6(P);const c=E('div','card');c.innerHTML='<h3>Update 6</h3><small>Fixed: Shop keeps your scroll position after buying upgrades, items, packs and perks.</small>';P.insertBefore(c,P.children[1])};
const _pay6=pay;pay=function(c,ok){const P=$('pnl'),y=P.scrollTop;_pay6(c,ok);P.scrollTop=y;requestAnimationFrame(()=>{P.scrollTop=y})};
