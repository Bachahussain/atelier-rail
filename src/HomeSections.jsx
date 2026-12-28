import React,{lazy,Suspense} from 'react';
import Rail from './Rail';
const Studio=lazy(()=>import('./Studio'));
import {collections,products,money} from './products';
import {ArrowUpRight} from 'lucide-react';
import {useBrand,useMobileViewport} from './Brand';
import {normalizeTheme,sectionsForDevice} from './storefront-theme';
export default function HomeSections({sections,onProduct,selected,revision}){
 const brand=useBrand(),mobile=useMobileViewport(),theme=normalizeTheme(brand.storefront_theme),d=theme[mobile?'mobile':'desktop'];
 return <main className={'built-home theme-density-'+d.density+' theme-heading-'+d.headings+' theme-font-'+theme.headlineFont} style={d.columns?{'--theme-columns':mobile?Math.min(d.columns,3):d.columns}:undefined}>
 {sectionsForDevice(sections,mobile).map(s=>{
 const c=collections.find(c=>c.id===s.category)||collections[0],cl='built-section section-align-'+s.align+' section-tone-'+s.tone;
 if(s.type==='rail')return <Rail key={s.id+'-'+revision} category={c?.id||'essentials'} gender="All" onProduct={onProduct} selected={selected} classic customHeading={s.heading} customText={s.text}/>;
 if(s.type==='editorial')return <Suspense key={s.id} fallback={<div className="page-loading" role="status">Preparing the studio…</div>}><Studio products={products} onProduct={onProduct} selected={selected} homeTitle={s.heading} customText={s.text}/></Suspense>;
 if(s.type==='featured')return <section key={s.id} className={cl}><p className="eyebrow">THE EDIT</p><h2>{s.heading||c?.label}</h2>{s.text&&<p>{s.text}</p>}<div className="built-products">{products.filter(p=>p.categoryId===c?.id).slice(0,6).map(p=><button key={p.id} onClick={()=>onProduct(p)}><img loading="lazy" decoding="async" src={p.front} style={{filter:p.filter}} alt={p.name}/><b>{p.name}</b><span>{money(p.price)}</span></button>)}</div></section>;
 if(s.type==='collections')return <section key={s.id} className={cl}><h2>{s.heading||'Explore collections'}</h2>{s.text&&<p>{s.text}</p>}<div className="built-categories">{collections.map(c=><a key={c.id} href={'#/collection/'+c.id}><img loading="lazy" decoding="async" src={products.find(p=>p.categoryId===c.id)?.front} alt=""/><span>{c.label}<ArrowUpRight size={17}/></span></a>)}</div></section>;
 return <section key={s.id} className={cl+' built-'+s.type+(s.image?' has-banner-image image-'+s.imagePosition:'')}>{s.image&&<img className="campaign-image" src={s.image} alt={s.imageAlt||''} loading="lazy"/>}<div className="campaign-copy"><h2>{s.heading||({story:'Made to wear.',banner:'The new collection.',concierge:'Find your signature.'})[s.type]}</h2>{s.text&&<p>{s.text}</p>}<a className="primary" href={'#/'+(s.ctaRoute||(s.type==='concierge'?'stylist':'collection/'+(c?.id||'essentials')))}>{s.ctaLabel||(s.type==='concierge'?'Meet your stylist':'Explore the collection')} <ArrowUpRight size={16}/></a></div></section>
 })}</main>
}
