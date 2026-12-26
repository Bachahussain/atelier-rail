// Concept catalog items are selectable for browsing without claiming verified stock.
// The live order RPC remains authoritative; preview and unavailable items never reach it.
export function canonicalSize(p,size){
 if(p.categoryId!=='footwear')return size;
 const [system,value]=size.split(' ');
 const n=Number(value);
 return String(system==='EU'?n:system==='US'?n+(p.gender==='Women'?31:33):system==='UK'?n+(p.gender==='Women'?33:34):n);
}
export function selectionState(p,size,live){
 if(!p)return 'unavailable';
 if(!live||!p.detailsVerified)return 'preview';
 return Number(p.stock?.[canonicalSize(p,size)]||0)>0?'available':'unavailable';
}
export function cartLineState(p,size,qty,live){
 const state=selectionState(p,size,live);
 return state==='available'&&qty>Number(p.stock?.[canonicalSize(p,size)]||0)?'unavailable':state;
}
