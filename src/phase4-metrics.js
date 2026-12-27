export function commerceMetrics(orders,products,days,now=Date.now()){
 const cutoff=now-days*86400000;
 const paid=orders.filter(o=>o.payment_status==='paid'&&o.status!=='cancelled'&&new Date(o.created_at).getTime()<=now);
 const current=paid.filter(o=>new Date(o.created_at).getTime()>=cutoff);
 const buyers=new Map();for(const o of paid)buyers.set(o.user_id,(buyers.get(o.user_id)||0)+1);
 const periodBuyers=new Set(current.map(o=>o.user_id));
 const repeat=[...periodBuyers].filter(id=>buyers.get(id)>1).length;
 const categories={},daily={};
 for(const o of current){const date=new Date(o.created_at).toISOString().slice(0,10);daily[date]=(daily[date]||0)+o.total_cents;for(const item of o.order_items||[]){const cat=products.find(p=>p.id===item.product_id)?.category_id||'Other';categories[cat]=(categories[cat]||0)+item.quantity*item.unit_price_cents}}
 return {orders:current.length,paidTotal:current.reduce((s,o)=>s+o.total_cents,0),buyers:periodBuyers.size,repeat,repeatRate:periodBuyers.size?Math.round(repeat/periodBuyers.size*100):0,categories:Object.entries(categories).sort((a,b)=>b[1]-a[1]),daily:Object.entries(daily).sort((a,b)=>a[0].localeCompare(b[0]))}
}
