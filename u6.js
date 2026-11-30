// ===== HUSS VALLEY Update 6 =====
// Fix: Shop no longer jumps to the top after buying (scroll is restored after every re-render).
const _pay6=pay;pay=function(c,ok){const P=$('pnl'),y=P.scrollTop;_pay6(c,ok);P.scrollTop=y;requestAnimationFrame(()=>{P.scrollTop=y})};
