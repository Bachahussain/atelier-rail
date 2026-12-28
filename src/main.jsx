import React,{useEffect,useState,useRef,lazy,Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import {AnimatePresence,LayoutGroup,motion,MotionConfig} from 'framer-motion';
import {Search,UserRound,ShoppingBag,X,ArrowUpRight,ArrowLeft,ArrowRight,Plus,Minus,Menu,Check,ChevronDown,Heart,Moon,Sun,ZoomIn,ZoomOut} from 'lucide-react';
import {products,money,collections,categoryById,productSizes,colorVariants} from './products';
import Rail from './Rail';
import ProductPhoto from './ProductPhoto';




import {BrandLogo,BrandName,FashionBackdrop,useBrand} from './Brand';
import {initializeStore,configured,storeError,db,canonicalSize,useSession,useStoreVersion,storeStatus,catalogReady} from './store';
import {selectionState,cartLineState} from './availability';
import {findProducts,searchTerms} from './discovery';
import {CompleteLook,SizeAssistant} from './ProductExtras';

import {canStyle} from './editorial';



import Entrance from './Entrance';
import CategoryEntrance from './CategoryEntrance';
import {categoryEntrance,categoryEntranceRoute,categoryNavigation} from './category-entrance';
import {shouldShowEntrance} from './entrance';
import {normalizeTheme,sectionsForDevice} from './storefront-theme';

import MobileNav from './MobileNav';
import {isConstrainedConnection} from './performance';
import './style.css';

// Load heavy experiences only when visitors open them, not on the entrance.
const ShoePacking=lazy(()=>import('./ShoePacking'));
const ZoomGallery=lazy(()=>import('./ZoomGallery'));
const Admin=lazy(()=>import('./Admin'));
const Studio=lazy(()=>import('./Studio'));
const Stylist=lazy(()=>import('./Stylist'));
const HomeSections=lazy(()=>import('./HomeSections'));
const FootwearStudio=lazy(()=>import('./FootwearStudio'));
const named=(load,name)=>lazy(()=>load().then(module=>({default:module[name]})));
const AuthPage=named(()=>import('./Commerce'),'AuthPage');
const RealCheckout=named(()=>import('./Commerce'),'RealCheckout');
const Reviews=named(()=>import('./Commerce'),'Reviews');
const Lookbook=named(()=>import('./Editorial'),'Lookbook');
const FittingRoom=named(()=>import('./Editorial'),'FittingRoom');
class LoadBoundary extends React.Component{
 constructor(props){super(props);this.state={failed:false}}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<section className="page-loading" role="alert"><p>This section couldn't load. Your bag is still saved.</p><button className="primary" onClick={()=>location.reload()}>Try again</button><a href="#/home" className="underlink" onClick={()=>this.setState({failed:false})}>Back to the store</a></section>:this.props.children}
}
function PageLoading(){return <section className="page-loading" role="status"><span className="page-loading-mark">V</span><p>Preparing your collection…</p></section>}
function FeatureLoading({onClose}){return <div className="feature-loading" role="status"><p>Preparing the experience…</p>{onClose&&<button className="secondary-btn" onClick={onClose}>Cancel</button>}</div>}



const getRoute=()=>location.hash.replace(/^#\/?/,'')||'home';
const go=path=>{location.hash='/'+path};
function useRoute(){const [route,setRoute]=useState(getRoute);useEffect(()=>{const update=()=>{setRoute(getRoute());window.scrollTo(0,0)};window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update)},[]);return route;}
function Image({p,back=false,...props}){return <ProductPhoto loading="lazy" decoding="async" {...props} src={back?p.back:p.front} alt={p.name+' — '+(back?'back':'front')} style={{...props.style,filter:p.filter}} draggable="false"/>}
function Close({onClick,label='Close'}){return <button className="close" onClick={onClick} aria-label={label}>{label}<X size={18}/></button>}
function useModal(ref,onClose){
 useEffect(()=>{const old=document.activeElement; 
 const timer=setTimeout(()=>ref.current?.querySelector('button,input,[href]')?.focus(),40);
 const key=e=>{if(e.key==='Escape'){e.stopPropagation();onClose();} if(e.key==='Tab'){const nodes=[...ref.current.querySelectorAll('button:not([disabled]),input:not([disabled]),select,[href],textarea')].filter(n=>n.getClientRects().length);const first=nodes[0],last=nodes.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}};
 ref.current?.addEventListener('keydown',key);const el=ref.current;
 return()=>{clearTimeout(timer);el?.removeEventListener('keydown',key);old?.focus?.()};
 },[]);
}
function Header({route,count,onSearch,onCart,theme,onTheme,wishCount}){
 const [menu,setMenu]=useState(false);const design=normalizeTheme(useBrand().storefront_theme);
 useEffect(()=>setMenu(false),[route]);
 const active=to=>to==='home'?route==='home':to==='rail/winter/women'?route.endsWith('/women'):to==='collection'?(route==='collection'||route.startsWith('rail/')||route.startsWith('collection/')&&!['collection/new','collection/sale'].includes(route))&&!route.endsWith('/women'):route===to;
 return <header className={'header header-layout-'+design.headerLayout}><a href="#/home" className="wordmark"><BrandLogo compact/></a>
 <nav className={'navigation '+(menu?'mobile-open':'')} aria-label="Main navigation">{categoryNavigation(design.nav).map(({route:to,label})=><a key={to} href={'#/'+categoryEntranceRoute(to)} className={active(to)?'active':''}>{label}</a>)}</nav>
 <div className="header-actions"><button onClick={onSearch} aria-label="Search"><Search size={18}/><span>Search</span></button><a href="#/wishlist" aria-label={'Wishlist, '+wishCount+' saved products'}><Heart size={18}/><span className="desktop-only">Wishlist</span></a><button onClick={onTheme} aria-label={theme==='dark'?'Switch to light theme':'Switch to dark theme'}>{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button><a href="#/account" aria-label="Account"><UserRound size={18}/></a><button onClick={onCart} aria-label={'Cart, '+count+' items'}><ShoppingBag size={18}/><b>{count}</b></button><button className="mobile-menu" onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-label="Toggle menu">{menu?<X size={20}/>:<Menu size={20}/>}</button></div></header>
}
function ProductInfo({p:initial,onAdd,modal=false,onClose,wishlist=[],toggleWish,onView}){
 const catalogVersion=useStoreVersion();
 const [p,setProduct]=useState(initial),[system,setSystem]=useState('EU'),[size,setSize]=useState(()=>productSizes(initial)[initial.categoryId==='footwear'?2:initial.categoryId==='accessories'?0:2]||productSizes(initial)[0]),[back,setBack]=useState(false),[guide,setGuide]=useState(false),[zoom,setZoom]=useState(false),[gallery,setGallery]=useState(false),[magnify,setMagnify]=useState(false),[packing,setPacking]=useState(false);
 const swipeRef=useRef(null);
 useEffect(()=>{if(catalogReady())setProduct(p=>products.find(q=>q.id===p.id)||p)},[catalogVersion]);
 const footwear=p.categoryId==='footwear',sizes=productSizes(p,system),variants=colorVariants(p),saved=wishlist.includes(p.id),state=selectionState(p,footwear?system+' '+size:size,catalogReady()),available=state!=='unavailable',preview=state==='preview';
 useEffect(()=>{onView?.(p)},[p.id]);
 const chooseSystem=value=>{setSize(productSizes(p,value)[Math.max(0,sizes.indexOf(size))]);setSystem(value)};
 return <div className={'product-layout '+(modal?'modal-product':'')}>
 <motion.div layoutId={modal?'garment-'+initial.id:undefined} className="product-visual" onTouchStart={e=>{if(!e.target.closest("button"))swipeRef.current=[e.touches[0].clientX,e.touches[0].clientY]}} onTouchEnd={e=>{const start=swipeRef.current;swipeRef.current=null;if(start){const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)setBack(v=>!v)}}} onTouchCancel={()=>{swipeRef.current=null}} onPointerMove={e=>{if(magnify){const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--zoom-x',((e.clientX-r.left)/r.width*100)+'%');e.currentTarget.style.setProperty('--zoom-y',((e.clientY-r.top)/r.height*100)+'%')}}} onPointerLeave={()=>setMagnify(false)}>
  <motion.div className="flip" animate={{rotateY:back?180:0,scale:zoom||magnify?1.5:1}} transition={{duration:.65,ease:[.22,.68,.23,1]}}>
   <div className="face front"><Image p={p} loading="eager" fetchPriority="high"/></div><div className="face back"><Image p={p} back loading={back?"eager":"lazy"}/></div>
  </motion.div>
  <div className="product-thumbnails"><button aria-label="Front photo" aria-pressed={!back} onClick={()=>setBack(false)}><Image p={p}/></button><button aria-label="Back photo" aria-pressed={back} onClick={()=>setBack(true)}><Image p={p} back/></button><button className="detail-thumb" aria-label="View material detail" onClick={()=>{setBack(false);setGallery('detail')}}><Image p={p}/><span>Detail</span></button></div><div className="product-zoom-controls"><button className="zoom-button" onClick={()=>setGallery(true)} aria-label="Zoom in"><ZoomIn size={18}/> <span>Zoom image</span></button><button className="secondary-btn hover-zoom" onClick={()=>{setMagnify(!magnify);setZoom(false)}} aria-pressed={magnify}>{magnify?'Exit magnifier':'Magnify'}</button></div>
  <div className="visual-caption"><span>{p.kind.toUpperCase()} / {p.id}</span><span>{back?(footwear?'REVERSE VIEW':'BACK VIEW'):(footwear?'SIDE VIEW':'FRONT VIEW')}</span></div>
 </motion.div>
 <motion.div className="product-info" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:.12,duration:.45}}>
 <p className="eyebrow">{p.gender} <span className="sep">—</span> {categoryById(p.categoryId).label} {p.isNew&&<span className="product-status">NEW</span>}{p.isSale&&<span className="product-status">SALE</span>}</p><h1>{p.name}</h1><p className="product-price">{money(p.price)} {p.originalPrice&&<del>{money(p.originalPrice)}</del>}</p><p className="muted">{p.color} · {p.kind}</p><p className="product-stock" role="status">{preview?'Catalog preview · select your size and add to bag':available?'In stock':'This size is out of stock'}</p><p className="description product-story">{p.description}</p>
 <div className="view-switch" aria-label="Product view"><button className={!back?'selected':''} onClick={()=>setBack(false)} aria-pressed={!back}>{footwear?'Side':'Front'}</button><button className={back?'selected':''} onClick={()=>setBack(true)} aria-pressed={back}>{footwear?'Reverse':'Back'}</button></div>
 {footwear&&<button className="pack-trigger product-pack" onClick={()=>setPacking(true)}>Preview 3D packing <ArrowUpRight size={14}/></button>}<p className="eyebrow">COLOR / {p.color}</p><div className="variant-list">{variants.map(v=><button key={v.id} className={'variant '+(v.id===p.id?'chosen':'')} aria-label={'Color '+v.color} aria-pressed={v.id===p.id} onClick={()=>{setProduct(v);setSize(productSizes(v,system)[Math.min(2,productSizes(v,system).length-1)])}}><Image p={v}/></button>)}</div>
 <div className="flex justify-between items-center"><p className="eyebrow">{p.categoryId==='accessories'?'FIT':'SELECT SIZE'}</p>{footwear?<div className="size-systems"><button className="underlink" onClick={()=>setGuide(true)}>Size guide</button>{['EU','US','UK'].map(s=><button key={s} className={s===system?'selected':''} aria-pressed={s===system} onClick={()=>chooseSystem(s)}>{s}</button>)}</div>:<button className="underlink" onClick={()=>setGuide(!guide)} aria-expanded={guide}>Size guide</button>}</div>
 {guide&&<SizeAssistant p={p} onClose={()=>setGuide(false)} onSelect={value=>{if(footwear){setSystem('EU');setSize(value)}else setSize(value);setGuide(false)}}/>}
 <div className="sizes">{sizes.map(s=><button key={s} className={size===s?'chosen':''} onClick={()=>setSize(s)} aria-pressed={size===s} disabled={selectionState(p,footwear?system+' '+s:s,catalogReady())==='unavailable'}>{s}</button>)}</div>
 <div className="purchase-actions"><button className="primary w-full" disabled={!available} onClick={()=>onAdd(p,footwear?system+' '+size:size)}>{available?'Add to Cart':'Sold out'} <ShoppingBag size={17}/></button><button className={'wish-button '+(saved?'saved':'')} aria-label={saved?'Remove from wishlist':'Save to wishlist'} aria-pressed={saved} onClick={()=>toggleWish(p.id)}><Heart size={22} fill={saved?'currentColor':'none'}/></button></div>{preview&&<p className="preview-selection-note">Preview bag only. No order or payment will be placed until inventory is confirmed.</p>}
 <details open><summary>Materials & fit <ChevronDown size={14}/></summary><p>{p.material}</p><p>{p.fit}</p>{!p.detailsVerified&&<p className="muted">Concept imagery and specifications; confirm actual materials before sale.</p>}</details><details><summary>Care instructions <ChevronDown size={14}/></summary><p>{p.care}</p></details><details><summary>Delivery & returns <ChevronDown size={14}/></summary><p>Delivery availability and fees are confirmed at checkout. Merchant return policy must be confirmed before accepting orders.</p></details><Suspense fallback={null}><Reviews productId={p.id}/></Suspense><details><summary>You may also like <ChevronDown size={14}/></summary><div className="related-products">{products.filter(q=>q.categoryId===p.categoryId&&q.id!==p.id&&q.model!==p.model).slice(0,3).map(q=><a key={q.id} href={'#/product/'+q.id} onClick={onClose}><Image p={q}/><span>{q.name}</span><small>{money(q.price)}</small></a>)}</div></details>
 {canStyle(p)&&<a className="product-link" href={"#/fitting-room/"+p.id} onClick={onClose}>Try in styling room <ArrowUpRight size={15}/></a>}<CompleteLook product={p} onClose={onClose}/>{modal?<a className="product-link" href={'#/product/'+p.id} onClick={onClose}>View product page <ArrowUpRight size={15}/></a>:<a className="product-link" href={'#/rail/'+p.categoryId}>Back to the rail <ArrowLeft size={15}/></a>}
 </motion.div>{!gallery&&!packing&&<div className="mobile-purchase"><div><strong>{money(p.price)}</strong><small>{footwear?system+" "+size:size} · {preview?"Preview":"Selected size"}</small></div><button className="primary" disabled={!available} onClick={()=>onAdd(p,footwear?system+" "+size:size)} aria-label="Add selected size to cart">{available?"Add to Cart":"Sold out"} <ShoppingBag size={17}/></button></div>}{gallery&&<Suspense fallback={<FeatureLoading onClose={()=>setGallery(false)}/>}><ZoomGallery p={p} back={back} detail={gallery==='detail'} onClose={()=>setGallery(false)}/></Suspense>}{packing&&<Suspense fallback={<FeatureLoading onClose={()=>setPacking(false)}/>}><ShoePacking product={p} onClose={()=>setPacking(false)}/></Suspense>}</div>
}
function ProductModal({p,onClose,...props}){
 const ref=useRef(null);useModal(ref,onClose);
 return <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={p.name} className="product-modal" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.25}}><Close onClick={onClose}/><ProductInfo p={p} {...props} modal onClose={onClose}/></motion.div>
}
function ProductList({list,onProduct,wishlist=[],toggleWish}){
 return <div className="collection-list">{list.length===0?<p className="empty-list">No products match your selection. Try another filter.</p>:list.map(p=><motion.div layout key={p.id} className="collection-line"><button className="collection-row" onClick={()=>onProduct(p)}><span className="eyebrow">{p.id}</span><Image p={p} loading="lazy"/><span className="item-title">{p.name}<small>{p.color} · {p.gender} · {p.kind} {p.isNew?' · NEW':''}</small></span><span>{money(p.price)}{p.originalPrice&&<del className="sale-price">{money(p.originalPrice)}</del>}</span><ArrowUpRight size={19}/></button><button className={'list-wish '+(wishlist.includes(p.id)?'saved':'')} onClick={()=>toggleWish(p.id)} aria-label={wishlist.includes(p.id)?'Remove '+p.name+' from wishlist':'Save '+p.name+' to wishlist'}><Heart size={18} fill={wishlist.includes(p.id)?'currentColor':'none'}/></button></motion.div>)}</div>
}
function Collection({onProduct,preset='all',initialGender='All',wishlist,toggleWish,selected,revision}){
 const [category,setCategory]=useState(preset),[gender,setGender]=useState(initialGender),[sort,setSort]=useState('featured'),[color,setColor]=useState(''),[sizeFilter,setSizeFilter]=useState(''),[max,setMax]=useState('');
 const railCategory=collections.some(c=>c.id===category)?category:'essentials';
 const listRef=useRef(null);
 const list=findProducts(products,'',{color,max,size:sizeFilter,sizes:productSizes}).filter(p=>(category==='all'||category==='new'&&p.isNew||category==='sale'&&p.isSale||p.categoryId===category)&&(gender==='All'||p.gender===gender||p.gender==='Unisex')).sort((a,b)=>sort==='low'?a.price-b.price:sort==='high'?b.price-a.price:0);
 return <main className="collection-page">{!['new','sale'].includes(category)&&<Rail key={railCategory+'-'+gender+'-'+revision} category={railCategory} gender={gender} onProduct={onProduct} selected={selected} embedded onBrowse={()=>listRef.current?.scrollIntoView({behavior:'smooth',block:'start'})}/>}<section ref={listRef} className="page collection collection-catalog"><div className="page-intro"><div><p className="eyebrow">{list.length} OBJECTS / <BrandName/></p><h1>{category==='new'?'New arrivals.':category==='sale'?'The archive sale.':gender==='Women'?'The women’s edit.':category==='all'?'Find your uniform.':categoryById(category).title+'.'}</h1></div><a href={'#/collection/'+(collections.some(c=>c.id===category)?category:'essentials')+(gender==='All'?'':'/'+gender.toLowerCase())} onClick={!['new','sale'].includes(category)?e=>{e.preventDefault();window.scrollTo({top:0,behavior:'smooth'})}:undefined} className="underlink">Explore the rail <ArrowUpRight size={16}/></a></div>
 <nav className="category-entrance-links" aria-label="Cinematic category entrances"><a href="#/entrance/men">Men <ArrowUpRight size={14}/></a><a href="#/entrance/women">Women <ArrowUpRight size={14}/></a><a href="#/entrance/footwear">Footwear <ArrowUpRight size={14}/></a></nav><div className="collection-toolbar"><div className="filters category-filters">{[['all','All'],...collections.map(c=>[c.id,c.label]),['new','New'],['sale','Sale']].map(([id,label])=><button className={category===id?'selected':''} onClick={()=>setCategory(id)} key={id}>{label}</button>)}</div></div>
 <div className="collection-toolbar secondary-toolbar"><div className="filters">{['All','Men','Women'].map(g=><button key={g} className={gender===g?'selected':''} onClick={()=>setGender(g)}>{g==='All'?'All styles':g}</button>)}</div><label className="sort">Sort by <select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div>
 <div className="discovery-filters"><label>Color <input value={color} onChange={e=>setColor(e.target.value)} placeholder="e.g. olive"/></label><label>Size <select value={sizeFilter} onChange={e=>setSizeFilter(e.target.value)}><option value="">All sizes</option>{[...new Set(products.flatMap(p=>productSizes(p)))].map(x=><option key={x}>{x}</option>)}</select></label><label>Max price <select value={max} onChange={e=>setMax(e.target.value)}><option value="">Any price</option>{[100,150,200,300,400].map(x=><option key={x} value={x}>Under ${x}</option>)}</select></label><button className="underlink" onClick={()=>{setColor('');setSizeFilter('');setMax('')}}>Clear filters</button></div><ProductList list={list} onProduct={onProduct} wishlist={wishlist} toggleWish={toggleWish}/></section></main>
}
function SavedPage({kind,ids,onProduct,wishlist,toggleWish}){
 const list=ids.map(id=>products.find(p=>p.id===id)).filter(Boolean),isWish=kind==='wishlist';
 const [sort,setSort]=useState('saved');const [category,setCategory]=useState('all');
 const visible=list.filter(p=>category==='all'||p.categoryId===category).sort((a,b)=>sort==='price-low'?a.price-b.price:sort==='price-high'?b.price-a.price:0);
 return <main className="saved-atelier"><FashionBackdrop/><header className="saved-hero"><p className="eyebrow"><BrandName/> / PERSONAL COLLECTION</p><h1>{isWish?'Pieces you love.':'Recently viewed.'}</h1><p>{isWish?'Your wishlist keeps the pieces you want to revisit, all in one place.':'A little inspiration for your next selection.'}</p><a className="underlink" href="#/collection">Explore the collection <ArrowUpRight size={16}/></a></header><section className="saved-content"><nav className="saved-tabs"><a href="#/wishlist" className={isWish?'active':''}><Heart size={17}/> Wishlist ({wishlist.length})</a><a href="#/recent" className={!isWish?'active':''}>Recently viewed</a></nav>{list.length?<><div className="saved-toolbar"><strong>{visible.length} {visible.length===1?'piece':'pieces'}</strong><label>Category <select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">All categories</option>{collections.filter(c=>list.some(p=>p.categoryId===c.id)).map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select></label><label>Sort <select value={sort} onChange={e=>setSort(e.target.value)}><option value="saved">Recently saved</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div><div className="saved-grid">{visible.map(p=><motion.article layout className="saved-product" key={p.id}><div className="saved-image"><button onClick={()=>onProduct(p)} aria-label={'View '+p.name}><Image p={p} loading="lazy"/></button><button className="saved-heart" onClick={()=>toggleWish(p.id)} aria-label={(wishlist.includes(p.id)?'Remove ':'Save ')+p.name} aria-pressed={wishlist.includes(p.id)}><Heart size={20} fill={wishlist.includes(p.id)?'currentColor':'none'}/></button></div><button className="saved-info" onClick={()=>onProduct(p)}><div><h3>{p.name}</h3><p>{p.color} · {p.kind}</p></div><strong>{money(p.price)}</strong><ArrowUpRight size={17}/></button></motion.article>)}</div>{!visible.length&&<p className="saved-empty">No pieces in this category.</p>}</>:<div className="saved-empty"><div className="saved-empty-icon"><Heart size={32}/></div><h2>{isWish?'Make it yours.':'Discover your next favorite.'}</h2><p>{isWish?'Tap the heart on a product to save it here.':'Products you explore will appear here.'}</p><a href="#/collection" className="primary">Find your favorites <ArrowUpRight size={16}/></a></div>}</section></main>
}
function SearchPanel({onClose,onProduct}){
 const ref=useRef(null);useModal(ref,onClose);const [query,setQuery]=useState(''),[category,setCategory]=useState(''),[color,setColor]=useState(''),[size,setSize]=useState(''),[max,setMax]=useState(''),[recent,setRecent]=useStored('velmora-search-v1',[]),[limit,setLimit]=useState(12);
 const matches=findProducts(products,query,{category,color,max,size,sizes:productSizes});
 const remember=q=>{const v=q.trim();if(v)setRecent(old=>[v,...old.filter(x=>x!==v)].slice(0,5))};
 const pick=p=>{remember(query||p.name);onClose();onProduct(p)};
 const options=[...new Set(products.flatMap(p=>productSizes(p)))];
 useEffect(()=>setLimit(12),[query,category,color,size,max]);
 return <motion.div className="overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><motion.section ref={ref} role="dialog" aria-modal="true" aria-label="Search products" className="search-panel discovery-search" initial={{y:-30}} animate={{y:0}} exit={{y:-30}}><Close onClick={onClose}/><p className="eyebrow"><BrandName/> / DISCOVER</p><h2>Find your uniform.</h2><form className="search-input" onSubmit={e=>{e.preventDefault();remember(query)}}><Search size={22}/><input aria-label="Search catalog" placeholder="Search products, colors, styles…" value={query} onChange={e=>setQuery(e.target.value)} autoFocus/><button type="button" aria-label="Clear search" onClick={()=>setQuery('')}><X size={18}/></button></form><div className="search-layout"><aside className="search-suggestions"><h3>{query?'Suggestions':'Explore'}</h3>{(query?searchTerms.filter(x=>x.includes(query.toLowerCase())||query.toLowerCase().includes(x)):searchTerms).slice(0,7).map(x=><button key={x} onClick={()=>{setQuery(x);remember(x)}}><Search size={13}/>{x}</button>)}{recent.length>0&&<><h3>Recent searches</h3>{recent.map(x=><button key={x} onClick={()=>setQuery(x)}>{x}</button>)}<button className="underlink" onClick={()=>setRecent([])}>Clear history</button></>}<h3>Collections</h3>{collections.slice(0,4).map(c=>{const sample=products.find(p=>p.categoryId===c.id);return <button className="search-collection" key={c.id} onClick={()=>{setCategory(c.id);setQuery('')}}>{sample&&<Image p={sample}/>}<span>{c.label}</span><ArrowUpRight size={13}/></button>})}</aside><div className="search-main"><div className="discovery-filters"><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All</option>{collections.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select></label><label>Color<input placeholder="Any color" value={color} onChange={e=>setColor(e.target.value)}/></label><label>Size<select value={size} onChange={e=>setSize(e.target.value)}><option value="">All</option>{options.map(x=><option key={x}>{x}</option>)}</select></label><label>Price<select value={max} onChange={e=>setMax(e.target.value)}><option value="">Any</option>{[100,150,200,300,400].map(x=><option key={x} value={x}>Under ${x}</option>)}</select></label></div><p className="eyebrow" role="status">{matches.length} RESULTS</p><div className="search-results">{matches.slice(0,limit).map(p=><button className="search-result" key={p.id} onClick={()=>pick(p)}><Image p={p}/><span>{p.name}<small>{p.color}</small></span><span>{money(p.price)}</span><ArrowUpRight size={16}/></button>)}{!matches.length&&<p className="muted">No matches. Try another search or remove filters.</p>}</div>{matches.length>limit&&<button className="underlink" onClick={()=>setLimit(x=>x+12)}>Show more results <ArrowUpRight size={14}/></button>}</div></div></motion.section></motion.div>
}
function Cart({items,change,onClose,onCheckout}){
 const ref=useRef(null);useModal(ref,onClose);
 const total=items.reduce((s,i)=>s+i.p.price*i.qty,0),previewBag=items.some(i=>cartLineState(products.find(p=>p.id===i.p.id),i.size,i.qty,catalogReady())!=='available');
 return <motion.div className="overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><motion.aside ref={ref} role="dialog" aria-modal="true" aria-label="Shopping cart" className="drawer" initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'spring',stiffness:240,damping:30}}><div className="drawer-head"><p className="eyebrow">YOUR SELECTION</p><h2>Bag ({items.reduce((s,i)=>s+i.qty,0)})</h2><Close onClick={onClose}/></div>
 <div className="cart-items">{items.length?items.map(i=><div className="cart-line" key={i.key}><Image p={i.p}/><div><h3>{i.p.name}</h3><p className="muted">{i.p.color} / {i.size}</p>{cartLineState(products.find(p=>p.id===i.p.id),i.size,i.qty,catalogReady())!=='available'&&<small className="bag-preview-label">Preview selection</small>}<div className="quantity"><button aria-label={'Decrease '+i.p.name} onClick={()=>change(i.key,-1)}><Minus size={14}/></button><span>{i.qty}</span><button aria-label={'Increase '+i.p.name} onClick={()=>change(i.key,1)}><Plus size={14}/></button></div></div><strong>{money(i.p.price*i.qty)}</strong></div>):<div className="empty"><ShoppingBag size={38}/><p>Your bag is empty.</p><button className="underlink" onClick={onClose}>Continue exploring</button></div>}</div>
 <div className="drawer-foot"><div className="total"><span>Subtotal</span><strong>{money(total)}</strong></div><p className="muted">{previewBag?'Preview bag — no real order or payment.':'Shipping and taxes calculated at checkout.'}</p><button className="primary w-full" disabled={!items.length} onClick={onCheckout}>{previewBag?'Preview checkout':'Checkout'} <ArrowRight size={18}/></button></div></motion.aside></motion.div>
}

function Contact(){const b=useBrand();const [sent,setSent]=useState(false);return <main className="page narrow"><p className="eyebrow">GET IN TOUCH</p><h1 className="page-title">We’re here.</h1><p className="muted">Questions about sizing, garments or the concept? Try the demo contact form.</p>{b.public_contact&&<p className="public-contact">Contact: {b.public_contact}</p>}<form onSubmit={e=>{e.preventDefault();setSent(true)}} className="form-stack"><label className="field">Name<input required/></label><label className="field">Email<input type="email" required/></label><label className="field">Message<textarea required rows={5}/></label><button className="primary">Send demo message <ArrowRight size={16}/></button>{sent&&<p role="status">Message validated locally. No email was sent.</p>}</form></main>}
function DeveloperCredit(){return <p className="developer-credit">Developed by Hussain Adil</p>}
function Footer(){const b=useBrand();const {admin}=useSession();const design=normalizeTheme(b.storefront_theme);return <footer className={'site-footer footer-layout-'+design.footerLayout}><span>{b.store_name} © 2026{b.public_contact&&<small className="public-contact">{b.public_contact}</small>}</span>{design.footer.map(({route,label})=><a key={route} href={'#/'+route}>{label}</a>)}{!design.footer.some(x=>x.route==='entrance')&&<a href="#/entrance">Replay entrance</a>}{admin&&<a href="#/admin">Store admin</a>}{b.social_instagram&&<a href={b.social_instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}{b.social_facebook&&<a href={b.social_facebook} target="_blank" rel="noopener noreferrer">Facebook</a>}<span>USD / EN</span><DeveloperCredit/></footer>}
function useStored(key,initial){
 const [value,setValue]=useState(()=>{try{return JSON.parse(localStorage.getItem(key)||'null')??initial}catch{return initial}});
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}},[key,value]);return [value,setValue]
}
function App(){
 const route=useRoute(); const brand=useBrand(); const storeVersion=useStoreVersion();
 const [introRoute,setIntroRoute]=useState(()=>shouldShowEntrance(route,performance.getEntriesByType('navigation')[0]?.type==='reload')?route:null);
 const categoryIntro=categoryEntrance(route);
 const showIntro=!!categoryIntro||route==='entrance'||introRoute===route;
 const finishIntro=destination=>{setIntroRoute(null);if(route!==destination)go(destination);}; const [selected,setSelected]=useState(null),[panel,setPanel]=useState(null),[localRevision,setRevision]=useState(0); const revision=localRevision+storeVersion;
 const {user}=useSession();
 const [guestWish,setGuestWish]=useStored('atelier-wishlist-v1',[]),[accountWish,setAccountWish]=useState([]),[recent,setRecent]=useStored('atelier-recent-v1',[]),[theme,setTheme]=useStored('atelier-theme-v1','light');
 const [cart,setCart]=useState(()=>{try{return JSON.parse(localStorage.getItem('atelier-bag-v1')||'[]').map(i=>({...i,p:products.find(p=>p.id===i.id)})).filter(i=>i.p&&i.qty>0)}catch{return []}});
 useEffect(()=>{try{localStorage.setItem('atelier-bag-v1',JSON.stringify(cart.map(({p,...i})=>({...i,id:p.id}))))}catch{}},[cart]);
 useEffect(()=>{document.documentElement.dataset.theme=theme},[theme]);
 useEffect(()=>{document.documentElement.dataset.lowData=isConstrainedConnection(navigator.connection)?'true':'false'},[]);
 // Rebind cached cart lines to fresh catalog prices/stock without clearing the bag.
 useEffect(()=>{if(catalogReady()){setCart(items=>items.map(i=>({...i,p:products.find(p=>p.id===i.p.id)||i.p})));setSelected(p=>p?products.find(q=>q.id===p.id)||p:p)}},[storeVersion]);
 useEffect(()=>{setSelected(null);setPanel(null)},[route]);
 useEffect(()=>{document.body.style.overflow=selected||panel?'hidden':'';return()=>{document.body.style.overflow=''}},[selected,panel]);
 const recordView=p=>setRecent(ids=>ids[0]===p.id?ids:[p.id,...ids.filter(id=>id!==p.id)].slice(0,16));
 const openProduct=p=>{setSelected(p);recordView(p)};
 const [wishReady,setWishReady]=useState(false);const wishlist=user?accountWish:guestWish;const [wishError,setWishError]=useState('');
 useEffect(()=>{setWishReady(false);setAccountWish([]);setWishError('');if(!user||!db)return;let alive=true;db.from('wishlist').select('product_id').eq('user_id',user.id).then(({data,error})=>{if(alive&&!error){setAccountWish(data.map(i=>i.product_id));setWishReady(true)}else if(alive&&error)setWishError('Saved pieces could not be loaded. Try refreshing.');});return()=>{alive=false}},[user?.id]);
 const wishPending=useRef(new Set());
 const toggleWish=async id=>{const had=wishlist.includes(id);if(wishPending.current.has(id))return;setWishError('');if(user&&db){if(!wishReady){setWishError('Saved pieces are still loading. Please try again.');return}wishPending.current.add(id);try{const action=had?db.from('wishlist').delete().eq('user_id',user.id).eq('product_id',id):db.from('wishlist').upsert({user_id:user.id,product_id:id});const {error}=await action;if(error)throw error;setAccountWish(ids=>ids.includes(id)?ids.filter(i=>i!==id):[id,...ids])}catch(e){setWishError('Cannot update saved pieces right now. Please try again.')}finally{wishPending.current.delete(id)}}else setGuestWish(ids=>ids.includes(id)?ids.filter(i=>i!==id):[id,...ids])};
 const add=(p,size)=>{if(selectionState(p,size,catalogReady())==='unavailable')return;const key=p.id+'-'+size;setCart(items=>items.some(i=>i.key===key)?items.map(i=>i.key===key?{...i,qty:i.qty+1}:i):[...items,{key,p,size,qty:1}]);setSelected(null);setPanel('cart')};
 const change=(key,delta)=>setCart(items=>items.map(i=>i.key===key?{...i,qty:i.qty+delta}:i).filter(i=>i.qty>0));
 const parts=route.split('/'), product=products.find(p=>route==='product/'+p.id), isRail=route==='home', gender=parts[2]==='women'?'Women':parts[2]==='men'?'Men':'All';
 const shared={wishlist,toggleWish,onView:recordView,onAdd:add};
 const showFooter=!isRail||brand.home_sections?.length>1||brand.storefront_theme?.footerOnHome;
 let page=isRail?brand.home_sections?.some(s=>s.visible)?<HomeSections sections={brand.home_sections} onProduct={openProduct} selected={selected} revision={revision}/>:brand.home_layout==='editorial'?<Studio homeTitle={brand.home_title} products={products} onProduct={openProduct} selected={selected}/>:<Rail key={'home-'+revision+'-'+brand.home_category} category={collections.some(c=>c.id===brand.home_category)?brand.home_category:'essentials'} gender='All' onProduct={openProduct} selected={selected} classic/>:['collection','rail'].includes(parts[0])?<Collection key={route} preset={parts[1]||'all'} initialGender={gender} onProduct={openProduct} selected={selected} revision={revision} {...shared}/>:route==='lookbook'?<Lookbook products={products} onProduct={openProduct}/>:parts[0]==='fitting-room'?<FittingRoom key={route} products={products} productId={parts[1]} onProduct={openProduct}/>:product?<ProductInfo key={product.id} p={product} {...shared}/>:route==='wishlist'||route==='recent'?<SavedPage kind={route} ids={route==='wishlist'?wishlist:recent} onProduct={openProduct} {...shared}/>:route==='footwear-studio'?<FootwearStudio products={products} onProduct={openProduct} selected={selected}/>:route==='studio'?<Studio products={products} onProduct={openProduct} selected={selected}/>:route==='stylist'?<Stylist products={products} onProduct={openProduct}/>:route==='contact'?<Contact/>:route==='account'?<AuthPage/>:route==='checkout'?<RealCheckout items={cart} clear={()=>setCart([])}/>:route==='admin'?<Admin onCatalogChange={()=>setRevision(x=>x+1)}/>:<main className="page"><h1 className="page-title">Page not found.</h1><a href="#/home">Back to the rail</a></main>;
 return <MotionConfig reducedMotion={isConstrainedConnection(navigator.connection)?"always":"user"}><AnimatePresence onExitComplete={()=>document.querySelector(".header .wordmark")?.focus({preventScroll:true})}>{showIntro&&(categoryIntro?<CategoryEntrance key={'category-'+categoryIntro.id} category={categoryIntro} onEnter={finishIntro}/>:<Entrance key="cinematic-entrance" onEnter={finishIntro}/>)}</AnimatePresence>{!showIntro&&<LayoutGroup>{route!=='admin'&&<Header route={route} count={cart.reduce((s,i)=>s+i.qty,0)} wishCount={wishlist.length} theme={theme} onTheme={()=>setTheme(t=>t==='light'?'dark':'light')} onSearch={()=>setPanel('search')} onCart={()=>setPanel('cart')}/>}{route!=='admin'&&brand.announcement&&<div className="store-announcement">{brand.announcement}</div>}<div className="app-content" inert={selected||panel?'':undefined}>{storeError&&<p className="notice">{storeError}</p>}{wishError&&<p role="status" className="notice">{wishError}</p>}{['account','admin','checkout'].includes(route)&&storeStatus==='connecting'?<PageLoading/>:<LoadBoundary key={route}><Suspense fallback={<PageLoading/>}>{page}</Suspense></LoadBoundary>}</div>{route!=='admin'&&(showFooter?<Footer/>:<div className="home-developer-credit"><DeveloperCredit/></div>)}{!selected&&!panel&&!product&&!["checkout","admin"].includes(route)&&<MobileNav route={route} count={cart.reduce((s,i)=>s+i.qty,0)} onSearch={()=>setPanel("search")} onCart={()=>setPanel("cart")}/>}<AnimatePresence>{selected&&<ProductModal key={selected.id} p={selected} onClose={()=>setSelected(null)} {...shared}/>}</AnimatePresence><AnimatePresence>{panel==='search'&&<SearchPanel key="search" onClose={()=>setPanel(null)} onProduct={openProduct}/ >}{panel==='cart'&&<Cart key="cart" items={cart} change={change} onClose={()=>setPanel(null)} onCheckout={()=>{setPanel(null);go('checkout')}}/>}</AnimatePresence></LayoutGroup>}</MotionConfig>
}
const authReturn=new URLSearchParams(location.search).has('code')||new URLSearchParams(location.search).has('recovery')||/^(#access_token=|#error=|#error_code=)/.test(location.hash);
const root=createRoot(document.getElementById('root'));
function mount(){root.render(<LoadBoundary><App/></LoadBoundary>)}
if(authReturn){
 initializeStore().finally(()=>{const recovery=new URLSearchParams(location.search).has('recovery');history.replaceState({},'',location.pathname+(recovery?'?recovery=1':'')+'#/account');mount()});
}else{
 mount();
 // Network-bound live catalog and account work never blocks the storefront.
 const start=()=>initializeStore();
 // Let the welcome photograph and first paint take priority over network setup.
 if('requestIdleCallback' in window)window.requestIdleCallback(start,{timeout:1000});
 else setTimeout(start,80);
}
