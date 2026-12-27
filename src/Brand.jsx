import React,{useEffect,useState} from 'react';
import {defaultBrand,normalizeBrand,brandInitial} from './branding';
let current=defaultBrand;
export function getBrand(){return current}
export function publishBrand(row){current=normalizeBrand(row);document.documentElement.style.setProperty('--brand-accent',current.brand_accent);document.documentElement.style.setProperty('--brand-background',current.brand_background);document.title=current.store_name+' — '+current.tagline;window.dispatchEvent(new Event('store-brand-changed'))}
export function useBrand(){const [brand,setBrand]=useState(current);useEffect(()=>{const change=()=>setBrand(current);window.addEventListener('store-brand-changed',change);change();return()=>window.removeEventListener('store-brand-changed',change)},[]);return brand}
export function BrandName(){return useBrand().store_name}
export function BrandLogo({brand:given,compact=false}){const live=useBrand(),b=given||live;return <span className={'brand-lockup '+(compact?'compact':'')}><span className="brand-emblem" aria-hidden="true">{b.logo_url?<img src={b.logo_url} alt="" onError={e=>{e.currentTarget.hidden=true}}/>:<span>{brandInitial(b.store_name)}<i/></span>}</span><span className="brand-name">{b.store_name}</span></span>}
export function FashionBackdrop({className=''}){const b=useBrand();return <div className={'fashion-backdrop '+className} aria-hidden="true"><span>{b.store_name}</span><img className="fashion-coat" src="./garments/winter-0-front.webp" alt=""/><img className="fashion-shirt" src="./garments/shirts-0-front.webp" alt=""/><img className="fashion-shoe" src="./garments/footwear-0-front.webp" alt=""/></div>}
