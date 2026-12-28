import React from 'react';
import {BookOpen,Home,LayoutGrid,Search,ShoppingBag} from 'lucide-react';
export default function MobileNav({route,count,onSearch,onCart}){
 const items=[['Rail','#/home',Home,route==='home'],['Shop','#/collection',LayoutGrid,/^(collection|rail)/.test(route)],['Lookbook','#/lookbook',BookOpen,route==='lookbook']];
 return <nav className="mobile-bottom-nav" aria-label="Mobile navigation">{items.map(([label,href,Icon,active])=><a key={label} href={href} aria-current={active?'page':undefined}><Icon size={20}/><span>{label}</span></a>)}<button onClick={onSearch}><Search size={20}/><span>Search</span></button><button onClick={onCart} aria-label={'Bag, '+count+' items'}><span className="mobile-bag-icon"><ShoppingBag size={20}/>{count>0&&<b>{count}</b>}</span><span>Bag</span></button></nav>
}
