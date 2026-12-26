// Search and styling rules use the local or Supabase-hydrated catalog.
export const searchTerms=['hoodie','winter coat','oversized shirt','sneakers','women','olive','denim','crossbody'];
const normalize=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const synonyms={sneakers:'sneaker',trainers:'sneaker',shoes:'footwear',coats:'coat',hoodies:'hoodie',tees:'tee',pants:'trousers'};
export function findProducts(items,query='',filters={}){
 const tokens=normalize(query).split(' ').filter(Boolean).map(t=>synonyms[t]||t);
 return items.map(p=>{
 const title=normalize(p.name),type=normalize([p.kind,p.category,p.color,p.gender,p.categoryId].join(' ')),body=normalize(p.description);
 const score=tokens.reduce((sum,t)=>sum+(title.includes(t)?8:type.includes(t)?4:body.includes(t)?1:-100),0);
 return {p,score,ok:tokens.every(t=>title.includes(t)||type.includes(t)||body.includes(t))};
 }).filter(({p,ok})=>ok&&(!filters.category||p.categoryId===filters.category)&&(!filters.color||p.color.toLowerCase().includes(filters.color.toLowerCase()))&&(!filters.max||p.price<=Number(filters.max))&&(!filters.sizes||!filters.size||filters.sizes(p).includes(filters.size))).sort((a,b)=>b.score-a.score).map(({p})=>p);
}
const complements={essentials:['trousers','footwear','accessories'],winter:['shirts','trousers','footwear'],shirts:['winter','trousers','footwear'],trousers:['essentials','footwear','accessories'],footwear:['trousers','essentials','accessories'],accessories:['winter','trousers','footwear']};
export function outfitFor(p,items){
 return (complements[p.categoryId]||[]).map(category=>items.filter(q=>q.categoryId===category&&q.id!==p.id&&(q.gender==='Unisex'||p.gender==='Unisex'||q.gender===p.gender)).sort((a,b)=>Number(!!a.conceptFinish)-Number(!!b.conceptFinish)||Number(b.id.startsWith('vip-'))-Number(a.id.startsWith('vip-')))[0]).filter(Boolean);
}
// Illustrative garment measurements, never verified manufacturer measurements.
export function sizeChart(p){
 if(p.categoryId==='accessories')return {columns:['Size'],rows:[['One size']],metric:null};
 if(p.categoryId==='footwear'){const start=p.gender==='Women'?36:40;return {columns:['EU','Foot length'],rows:Array.from({length:6},(_,i)=>[String(start+i),+(22.5+(start-36)*.65+i*.65).toFixed(1)]),metric:'Foot length'};}
 if(p.categoryId==='trousers')return {columns:['Size','Waist','Inseam'],rows:[28,30,32,34,36,38].map(n=>[String(n),Math.round(n*2.54),80]),metric:'Waist'};
 const coat=p.categoryId==='winter',shirt=p.categoryId==='shirts',long=/trench|long|overcoat|wool coat/i.test(p.kind+' '+p.name),cropped=/crop/i.test(p.name);
 return {columns:['Size','Chest','Length','Sleeve'],rows:['XS','S','M','L','XL','XXL'].map((s,i)=>[s,(coat?104:shirt?96:100)+i*6,(long?104:cropped?49:coat?73:65)+i*2,(shirt?59:62)+i]),metric:'Chest'};
}
export function recommendSize(chart,measurement,fit='regular'){
 const n=Number(measurement);if(!chart.metric||!Number.isFinite(n)||n<=0)return null;
 const ease=chart.metric==='Chest'?(fit==='relaxed'?16:fit==='close'?4:9):0;
 const target=n+ease; const row=chart.rows.find(r=>Number(r[1])>=target);
 return row?.[0]||null;
}
