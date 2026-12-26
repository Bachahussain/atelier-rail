import {products,collections,productSizes} from '../src/products.js';
const q=x=>x==null?'null':"'"+String(x).replaceAll("'","''")+"'";
const lines=['-- Sample catalog. Confirm all product specifications and stock before opening checkout.'];
for(const [i,c] of collections.entries())lines.push('insert into public.categories(id,label,title,eyebrow,description,mode,sort_order) values ('+[c.id,c.label,c.title,c.eyebrow,c.description,c.mode].map(q).join(',')+','+i+') on conflict(id) do nothing;');
for(const [i,p] of products.entries()){
 if(process.argv.includes('--vip-only')&&!p.id.startsWith('vip-'))continue;
 const {id,name,categoryId,price,originalPrice,description,front,back,...details}=p;
 lines.push('insert into public.products(id,name,category_id,price_cents,compare_at_cents,description,front_url,back_url,details,published,sort_order) values ('+[q(id),q(name),q(categoryId),Math.round(price*100),originalPrice?Math.round(originalPrice*100):'null',q(description),q(front),q(back),q(JSON.stringify(details))+'::jsonb','true',p.id.startsWith('vip-')?i-1000:i].join(',')+') on conflict(id) do nothing;');
 lines.push('insert into public.product_variants(product_id,size,stock) values '+productSizes(p).map(s=>'('+q(id)+','+q(s)+',0)').join(',')+' on conflict do nothing;');
}
console.log(lines.join('\n'));
