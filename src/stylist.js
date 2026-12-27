export function recommend(products,{text='',category='',gender='All',max='',size=''}) {
 const query=text.toLowerCase(),budgetMatch=query.match(/(?:under|below|up to|max(?:imum)?)\s*\$?\s*(\d+(?:\.\d+)?)/);
 const budget=Math.min(max?Number(max):Infinity,budgetMatch?Number(budgetMatch[1]):Infinity);
 const specific=category||(/coat|jacket|winter/.test(query)?'winter':/shoe|sneaker|sandal|footwear/.test(query)?'footwear':/trouser|pants/.test(query)?'trousers':/shirt|blouse/.test(query)?'shirts':/hoodie|sweatshirt/.test(query)?'essentials':'');
 const audience=gender!=='All'?gender:/\b(women|female|ladies)\b/.test(query)?'Women':/\b(men|male)\b/.test(query)?'Men':'All';
 const tokens=query.split(/\W+/).filter(x=>x.length>2&&!['show','under','below','recommend','for','with','want','the','and','size','women','men','female','male','please','help','coat','coats','shirts','shirt','shoe','shoes','jacket','winter','sneakers','sandal','sandals','footwear','trousers','pants','hoodie','sweatshirt'].includes(x)&&!/^\d+$/.test(x));
 return products.filter(p=>(!specific||p.categoryId===specific)&&(audience==='All'||p.gender===audience||p.gender==='Unisex')&&p.price<=budget&&(!size||Number(p.stock?.[size])>0)).map(p=>({p,score:tokens.reduce((n,t)=>n+([p.name,p.color,p.description,p.kind,p.material].join(' ').toLowerCase().includes(t)?1:0),0)})).sort((a,b)=>b.score-a.score||a.p.price-b.p.price).slice(0,8).map(x=>x.p);
}
