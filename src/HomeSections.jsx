import React from 'react';
import Rail from './Rail';
import Studio from './Studio';
import {collections,products,money} from './products';
import {ArrowUpRight} from 'lucide-react';
export default function HomeSections({sections,onProduct,selected,revision}){
 return <main className="built-home">{sections.filter(s=>s.visible).map((s,i)=>{
 const c=collections.find(c=>c.id===s.category)||collections[0];
 if(s.type==='rail')return <Rail key={s.id+'-'+revision} category={c?.id||'essentials'} gender="All" onProduct={onProduct} selected={selected} classic customHeading={s.heading} customText={s.text}/>;
 if(s.type==='editorial')return <Studio key={s.id} products={products} onProduct={onProduct} selected={selected} homeTitle={s.heading} customText={s.text}/>;
 if(s.type==='featured')return <section key={s.id} className="built-section"><p className="eyebrow">THE EDIT</p><h2>{s.heading||c?.label}</h2>{s.text&&<p>{s.text}</p>}<div className="built-products">{products.filter(p=>p.categoryId===c?.id).slice(0,6).map(p=><button key={p.id} onClick={()=>onProduct(p)}><img src={p.front} alt={p.name}/><b>{p.name}</b><span>{money(p.price)}</span></button>)}</div></section>;
 if(s.type==='collections')return <section key={s.id} className="built-section"><h2>{s.heading||'Explore collections'}</h2>{s.text&&<p>{s.text}</p>}<div className="built-categories">{collections.map(c=><a key={c.id} href={'#/collection/'+c.id}><img src={products.find(p=>p.categoryId===c.id)?.front} alt=""/><span>{c.label}<ArrowUpRight size={17}/></span></a>)}</div></section>;
 return <section key={s.id} className={'built-section built-'+s.type}><h2>{s.heading||({story:'Made to wear.',banner:'The new collection.',concierge:'Find your signature.'})[s.type]}</h2>{s.text&&<p>{s.text}</p>}<a className="primary" href={s.type==='concierge'?'#/stylist':'#/collection/'+(c?.id||'essentials')}>{s.type==='concierge'?'Meet your stylist':'Explore the collection'} <ArrowUpRight size={16}/></a></section>
 })}</main>
}
