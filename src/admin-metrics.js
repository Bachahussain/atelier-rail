// Revenue is recorded against order creation day, not the payment-received date.
export const orderStates=['pending','processing','packed','shipped','delivered','cancelled'];
export const stockByProduct=variants=>variants.reduce((map,v)=>(map[v.product_id]=(map[v.product_id]||0)+v.stock,map),Object.create(null));
export function dashboardMetrics(data,days=30,now=new Date()){
 const end=new Date(now);end.setHours(0,0,0,0);end.setDate(end.getDate()+1);
 const start=new Date(end);start.setDate(start.getDate()-days);
 const buckets=Array.from({length:days},(_,i)=>{const date=new Date(start);date.setDate(date.getDate()+i);return {date,paid:0,orders:0}});
 const orders=data.orders.filter(o=>{const d=new Date(o.created_at);return d>=start&&d<end});
 const isPaid=o=>o.payment_status==='paid'&&o.status!=='cancelled';
 const paid=orders.filter(isPaid);
 const stock=stockByProduct(data.product_variants);
 const active=new Set(data.categories.filter(c=>c.active).map(c=>c.id));
 const published=data.products.filter(p=>p.published&&active.has(p.category_id));
 const low=published.map(p=>({...p,stock:stock[p.id]||0})).filter(p=>p.stock<=5).sort((a,b)=>a.stock-b.stock||a.name.localeCompare(b.name));
 const units=new Map();
 for(const o of orders.filter(o=>o.status!=='cancelled')){
  const d=new Date(o.created_at);d.setHours(0,0,0,0);
  const b=buckets.find(b=>+b.date===+d);if(b){b.orders++;if(isPaid(o))b.paid+=o.total_cents}
  for(const i of o.order_items||[]){const old=units.get(i.product_id)||{id:i.product_id,name:i.name,quantity:0};old.quantity+=i.quantity;units.set(i.product_id,old)}
 }
 return {orders,paidRevenue:paid.reduce((s,o)=>s+o.total_cents,0),outstanding:data.orders.filter(o=>o.payment_status==='unpaid'&&o.status!=='cancelled').reduce((s,o)=>s+o.total_cents,0),customers:new Set(orders.map(o=>o.user_id)).size,open:data.orders.filter(o=>['pending','processing','packed','shipped'].includes(o.status)).length,published:published.length,low,buckets,top:[...units.values()].sort((a,b)=>b.quantity-a.quantity).slice(0,5),statuses:orderStates.map(s=>({status:s,count:orders.filter(o=>o.status===s).length}))};
}
export const matchesProduct=(p,query)=>[p.name,p.id,p.category_id,p.details?.color,p.details?.kind].some(x=>String(x||'').toLowerCase().includes(query.trim().toLowerCase()));
export const matchesOrder=(o,query)=>[o.id,o.email,o.delivery?.name,o.delivery?.phone,o.tracking_number].some(x=>String(x||'').toLowerCase().includes(query.trim().toLowerCase().replace(/^#/,'')));
