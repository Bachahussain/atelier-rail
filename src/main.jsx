import React,{useEffect,useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {AnimatePresence,LayoutGroup,motion,MotionConfig} from 'framer-motion';
import {Search,UserRound,ShoppingBag,X,ArrowUpRight,ArrowLeft,ArrowRight,Plus,Minus,Menu,Check,ChevronDown,Heart,Moon,Sun,ZoomIn,ZoomOut} from 'lucide-react';
import {products,money,collections,categoryById,productSizes,colorVariants} from './products';
import Rail from './Rail';
import ShoePacking from './ShoePacking';
import ZoomGallery from './ZoomGallery';
import {AuthPage,RealCheckout,Reviews} from './Commerce';
import Admin from './Admin';
import {initializeStore,configured,storeError,db,canonicalSize,useSession} from './store';
import {selectionState,cartLineState} from './availability';
import './style.css';


const getRoute=()=>location.hash.replace(/^#\/?/,'')||'home';
const go=path=>{location.hash='/'+path};
function useRoute(){const [route,setRoute]=useState(getRoute);useEffect(()=>{const update=()=>{setRoute(getRoute());window.scrollTo(0,0)};window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update)},[]);return route;}
function Image({p,back=false,...props}){return <img {...props} src={back?p.back:p.front} alt={p.name+' — '+(back?'back':'front')} style={{...props.style,filter:p.filter}} draggable="false"/>}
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
 const [menu,setMenu]=useState(false);
 useEffect(()=>setMenu(false),[route]);
 const active=to=>to==='home'?route==='home':to==='rail/winter/women'?route.endsWith('/women'):to==='collection'?(route==='collection'||route.startsWith('rail/')||route.startsWith('collection/')&&!['collection/new','collection/sale'].includes(route))&&!route.endsWith('/women'):route===to;
 return <header className="header"><a href="#/home" className="wordmark">ATELIER<span>RAIL</span><i>®</i></a>
 <nav className={'navigation '+(menu?'mobile-open':'')} aria-label="Main navigation">{[['home','The Rail'],['collection','Collections'],['rail/winter/women','Women'],['collection/new','New'],['collection/sale','Sale'],['studio','Studio']].map(([to,label])=><a key={to} href={'#/'+to} className={active(to)?'active':''}>{label}</a>)}</nav>
 <div className="header-actions"><button onClick={onSearch} aria-label="Search"><Search size={18}/><span>Search</span></button><a href="#/wishlist" aria-label={'Wishlist, '+wishCount+' saved products'}><Heart size={18}/><span className="desktop-only">Wishlist</span></a><button onClick={onTheme} aria-label={theme==='dark'?'Switch to light theme':'Switch to dark theme'}>{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button><a href="#/account" aria-label="Account"><UserRound size={18}/></a><button onClick={onCart} aria-label={'Cart, '+count+' items'}><ShoppingBag size={18}/><b>{count}</b></button><button className="mobile-menu" onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-label="Toggle menu">{menu?<X size={20}/>:<Menu size={20}/>}</button></div></header>
}
function ProductInfo({p:initial,onAdd,modal=false,onClose,wishlist=[],toggleWish,onView}){
 const [p,setProduct]=useState(initial),[system,setSystem]=useState('EU'),[size,setSize]=useState(()=>productSizes(initial)[initial.categoryId==='footwear'?2:initial.categoryId==='accessories'?0:2]||productSizes(initial)[0]),[back,setBack]=useState(false),[guide,setGuide]=useState(false),[zoom,setZoom]=useState(false),[gallery,setGallery]=useState(false),[magnify,setMagnify]=useState(false),[packing,setPacking]=useState(false);
 const footwear=p.categoryId==='footwear',sizes=productSizes(p,system),variants=colorVariants(p),saved=wishlist.includes(p.id),state=selectionState(p,footwear?system+' '+size:size,configured()&&!storeError),available=state!=='unavailable',preview=state==='preview';
 useEffect(()=>{onView?.(p)},[p.id]);
 const chooseSystem=value=>{setSize(productSizes(p,value)[Math.max(0,sizes.indexOf(size))]);setSystem(value)};
 return <div className={'product-layout '+(modal?'modal-product':'')}>
 <motion.div layoutId={modal?'garment-'+initial.id:undefined} className="product-visual" onPointerMove={e=>{if(magnify){const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--zoom-x',((e.clientX-r.left)/r.width*100)+'%');e.currentTarget.style.setProperty('--zoom-y',((e.clientY-r.top)/r.height*100)+'%')}}} onPointerLeave={()=>setMagnify(false)}>
  <motion.div className="flip" animate={{rotateY:back?180:0,scale:zoom||magnify?1.5:1}} transition={{duration:.65,ease:[.22,.68,.23,1]}}>
   <div className="face front"><Image p={p}/></div><div className="face back"><Image p={p} back/></div>
  </motion.div>
  <div className="product-zoom-controls"><button className="zoom-button" onClick={()=>setGallery(true)} aria-label="Zoom in"><ZoomIn size={18}/> <span>Zoom image</span></button><button className="secondary-btn hover-zoom" onClick={()=>{setMagnify(!magnify);setZoom(false)}} aria-pressed={magnify}>{magnify?'Exit magnifier':'Magnify'}</button></div>
  <div className="visual-caption"><span>{p.kind.toUpperCase()} / {p.id}</span><span>{back?(footwear?'REVERSE VIEW':'BACK VIEW'):(footwear?'SIDE VIEW':'FRONT VIEW')}</span></div>
 </motion.div>
 <motion.div className="product-info" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:.12,duration:.45}}>
 <p className="eyebrow">{p.gender} <span className="sep">—</span> {categoryById(p.categoryId).label} {p.isNew&&<span className="product-status">NEW</span>}{p.isSale&&<span className="product-status">SALE</span>}</p><h1>{p.name}</h1><p className="product-price">{money(p.price)} {p.originalPrice&&<del>{money(p.originalPrice)}</del>}</p><p className="muted">{p.color} · {p.kind}</p><p className="product-stock" role="status">{preview?'Catalog preview · select your size and add to bag':available?'In stock':'This size is out of stock'}</p><p className="description product-story">{p.description}</p>
 <div className="view-switch" aria-label="Product view"><button className={!back?'selected':''} onClick={()=>setBack(false)} aria-pressed={!back}>{footwear?'Side':'Front'}</button><button className={back?'selected':''} onClick={()=>setBack(true)} aria-pressed={back}>{footwear?'Reverse':'Back'}</button></div>
 {footwear&&<button className="pack-trigger product-pack" onClick={()=>setPacking(true)}>Preview 3D packing <ArrowUpRight size={14}/></button>}<p className="eyebrow">COLOR / {p.color}</p><div className="variant-list">{variants.map(v=><button key={v.id} className={'variant '+(v.id===p.id?'chosen':'')} aria-label={'Color '+v.color} aria-pressed={v.id===p.id} onClick={()=>{setProduct(v);setSize(productSizes(v,system)[Math.min(2,productSizes(v,system).length-1)])}}><Image p={v}/></button>)}</div>
 <div className="flex justify-between items-center"><p className="eyebrow">{p.categoryId==='accessories'?'FIT':'SELECT SIZE'}</p>{footwear?<div className="size-systems">{['EU','US','UK'].map(s=><button key={s} className={s===system?'selected':''} aria-pressed={s===system} onClick={()=>chooseSystem(s)}>{s}</button>)}</div>:<button className="underlink" onClick={()=>setGuide(!guide)} aria-expanded={guide}>Size guide</button>}</div>
 {guide&&<div className="size-guide"><p>Concept collection sizes are illustrative. Check exact garment measurements before purchasing.</p></div>}
 <div className="sizes">{sizes.map(s=><button key={s} className={size===s?'chosen':''} onClick={()=>setSize(s)} aria-pressed={size===s} disabled={selectionState(p,footwear?system+' '+s:s,configured()&&!storeError)==='unavailable'}>{s}</button>)}</div>
 <div className="purchase-actions"><button className="primary w-full" disabled={!available} onClick={()=>onAdd(p,footwear?system+' '+size:size)}>{available?'Add to Cart':'Sold out'} <ShoppingBag size={17}/></button><button className={'wish-button '+(saved?'saved':'')} aria-label={saved?'Remove from wishlist':'Save to wishlist'} aria-pressed={saved} onClick={()=>toggleWish(p.id)}><Heart size={22} fill={saved?'currentColor':'none'}/></button></div>{preview&&<p className="preview-selection-note">Preview bag only. No order or payment will be placed until inventory is confirmed.</p>}
 <details open><summary>Materials & fit <ChevronDown size={14}/></summary><p>{p.material}</p><p>{p.fit}</p>{!p.detailsVerified&&<p className="muted">Concept imagery and specifications; confirm actual materials before sale.</p>}</details><details><summary>Care instructions <ChevronDown size={14}/></summary><p>{p.care}</p></details><details><summary>Delivery & returns <ChevronDown size={14}/></summary><p>Delivery availability and fees are confirmed at checkout. Merchant return policy must be confirmed before accepting orders.</p></details><Reviews productId={p.id}/><details><summary>You may also like <ChevronDown size={14}/></summary><div className="related-products">{products.filter(q=>q.categoryId===p.categoryId&&q.id!==p.id&&q.model!==p.model).slice(0,3).map(q=><a key={q.id} href={'#/product/'+q.id} onClick={onClose}><Image p={q}/><span>{q.name}</span><small>{money(q.price)}</small></a>)}</div></details>
 {modal?<a className="product-link" href={'#/product/'+p.id} onClick={onClose}>View product page <ArrowUpRight size={15}/></a>:<a className="product-link" href={'#/rail/'+p.categoryId}>Back to the rail <ArrowLeft size={15}/></a>}
 </motion.div>{gallery&&<ZoomGallery p={p} back={back} onClose={()=>setGallery(false)}/ >}{packing&&<ShoePacking product={p} onClose={()=>setPacking(false)}/>}</div>
}
function ProductModal({p,onClose,...props}){
 const ref=useRef(null);useModal(ref,onClose);
 return <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={p.name} className="product-modal" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.25}}><Close onClick={onClose}/><ProductInfo p={p} {...props} modal onClose={onClose}/></motion.div>
}
function ProductList({list,onProduct,wishlist=[],toggleWish}){
 return <div className="collection-list">{list.length===0?<p className="empty-list">No products match your selection. Try another filter.</p>:list.map(p=><motion.div layout key={p.id} className="collection-line"><button className="collection-row" onClick={()=>onProduct(p)}><span className="eyebrow">{p.id}</span><Image p={p} loading="lazy"/><span className="item-title">{p.name}<small>{p.color} · {p.gender} · {p.kind} {p.isNew?' · NEW':''}</small></span><span>{money(p.price)}{p.originalPrice&&<del className="sale-price">{money(p.originalPrice)}</del>}</span><ArrowUpRight size={19}/></button><button className={'list-wish '+(wishlist.includes(p.id)?'saved':'')} onClick={()=>toggleWish(p.id)} aria-label={wishlist.includes(p.id)?'Remove '+p.name+' from wishlist':'Save '+p.name+' to wishlist'}><Heart size={18} fill={wishlist.includes(p.id)?'currentColor':'none'}/></button></motion.div>)}</div>
}
function Collection({onProduct,preset='all',initialGender='All',wishlist,toggleWish,selected,revision}){
 const [category,setCategory]=useState(preset),[gender,setGender]=useState(initialGender),[sort,setSort]=useState('featured');
 const railCategory=collections.some(c=>c.id===category)?category:'essentials';
 const listRef=useRef(null);
 const list=products.filter(p=>(category==='all'||category==='new'&&p.isNew||category==='sale'&&p.isSale||p.categoryId===category)&&(gender==='All'||p.gender===gender||p.gender==='Unisex')).sort((a,b)=>sort==='low'?a.price-b.price:sort==='high'?b.price-a.price:0);
 return <main className="collection-page">{!['new','sale'].includes(category)&&<Rail key={railCategory+'-'+gender+'-'+revision} category={railCategory} gender={gender} onProduct={onProduct} selected={selected} embedded onBrowse={()=>listRef.current?.scrollIntoView({behavior:'smooth',block:'start'})}/>}<section ref={listRef} className="page collection collection-catalog"><div className="page-intro"><div><p className="eyebrow">{list.length} OBJECTS / ATELIER RAIL</p><h1>{category==='new'?'New arrivals.':category==='sale'?'The archive sale.':gender==='Women'?'The women’s edit.':category==='all'?'Find your uniform.':categoryById(category).title+'.'}</h1></div><a href={'#/collection/'+(collections.some(c=>c.id===category)?category:'essentials')+(gender==='All'?'':'/'+gender.toLowerCase())} onClick={!['new','sale'].includes(category)?e=>{e.preventDefault();window.scrollTo({top:0,behavior:'smooth'})}:undefined} className="underlink">Explore the rail <ArrowUpRight size={16}/></a></div>
 <div className="collection-toolbar"><div className="filters category-filters">{[['all','All'],...collections.map(c=>[c.id,c.label]),['new','New'],['sale','Sale']].map(([id,label])=><button className={category===id?'selected':''} onClick={()=>setCategory(id)} key={id}>{label}</button>)}</div></div>
 <div className="collection-toolbar secondary-toolbar"><div className="filters">{['All','Men','Women'].map(g=><button key={g} className={gender===g?'selected':''} onClick={()=>setGender(g)}>{g==='All'?'All styles':g}</button>)}</div><label className="sort">Sort by <select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div>
 <ProductList list={list} onProduct={onProduct} wishlist={wishlist} toggleWish={toggleWish}/></section></main>
}
function SavedPage({kind,ids,onProduct,wishlist,toggleWish}){
 const list=ids.map(id=>products.find(p=>p.id===id)).filter(Boolean);
 return <main className="page collection"><div className="page-intro"><div><p className="eyebrow">{list.length} OBJECTS</p><h1>{kind==='wishlist'?'Your wishlist.':'Recently viewed.'}</h1></div><a className="underlink" href="#/collection">Browse all products <ArrowUpRight size={16}/></a></div><ProductList list={list} onProduct={onProduct} wishlist={wishlist} toggleWish={toggleWish}/><div className="saved-nav"><a href="#/wishlist" className="underlink">Wishlist</a><a href="#/recent" className="underlink">Recently viewed</a></div></main>
}
function SearchPanel({onClose,onProduct}){
 const ref=useRef(null);useModal(ref,onClose);const [query,setQuery]=useState('');
 const matches=products.filter(p=>[p.name,p.color,p.category,p.gender,p.kind,p.description].join(' ').toLowerCase().includes(query.toLowerCase()));
 return <motion.div className="overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><motion.section ref={ref} role="dialog" aria-modal="true" aria-label="Search products" className="search-panel" initial={{y:-30}} animate={{y:0}} exit={{y:-30}}><Close onClick={onClose}/><h2>Find your uniform.</h2><label className="search-input"><Search size={22}/><input placeholder="Search products, colors, styles…" value={query} onChange={e=>setQuery(e.target.value)} autoFocus/></label><p className="eyebrow">{matches.length} RESULTS</p><div className="search-results">{matches.map(p=><button className="search-result" key={p.id} onClick={()=>{onClose();onProduct(p)}}><Image p={p}/><span>{p.name}<small>{p.color}</small></span><span>{money(p.price)}</span><ArrowUpRight size={16}/></button>)}</div></motion.section></motion.div>
}
function Cart({items,change,onClose,onCheckout}){
 const ref=useRef(null);useModal(ref,onClose);
 const total=items.reduce((s,i)=>s+i.p.price*i.qty,0),previewBag=items.some(i=>cartLineState(products.find(p=>p.id===i.p.id),i.size,i.qty,configured()&&!storeError)!=='available');
 return <motion.div className="overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><motion.aside ref={ref} role="dialog" aria-modal="true" aria-label="Shopping cart" className="drawer" initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'spring',stiffness:240,damping:30}}><div className="drawer-head"><p className="eyebrow">YOUR SELECTION</p><h2>Bag ({items.reduce((s,i)=>s+i.qty,0)})</h2><Close onClick={onClose}/></div>
 <div className="cart-items">{items.length?items.map(i=><div className="cart-line" key={i.key}><Image p={i.p}/><div><h3>{i.p.name}</h3><p className="muted">{i.p.color} / {i.size}</p>{cartLineState(products.find(p=>p.id===i.p.id),i.size,i.qty,configured()&&!storeError)!=='available'&&<small className="bag-preview-label">Preview selection</small>}<div className="quantity"><button aria-label={'Decrease '+i.p.name} onClick={()=>change(i.key,-1)}><Minus size={14}/></button><span>{i.qty}</span><button aria-label={'Increase '+i.p.name} onClick={()=>change(i.key,1)}><Plus size={14}/></button></div></div><strong>{money(i.p.price*i.qty)}</strong></div>):<div className="empty"><ShoppingBag size={38}/><p>Your bag is empty.</p><button className="underlink" onClick={onClose}>Continue exploring</button></div>}</div>
 <div className="drawer-foot"><div className="total"><span>Subtotal</span><strong>{money(total)}</strong></div><p className="muted">{previewBag?'Preview bag — no real order or payment.':'Shipping and taxes calculated at checkout.'}</p><button className="primary w-full" disabled={!items.length} onClick={onCheckout}>{previewBag?'Preview checkout':'Checkout'} <ArrowRight size={18}/></button></div></motion.aside></motion.div>
}
function Studio(){return <main className="page studio"><p className="eyebrow">THE STUDIO</p><div className="studio-layout"><div><h1>Less noise.<br/>More form.</h1><p>Atelier Rail is a concept for considered streetwear. A study in familiar silhouettes, material and restraint.</p><p>Collection 01 focuses on the things we reach for every day: relaxed crews, substantial hoodies and quiet tonal colors.</p><a href="#/collection" className="underlink">Discover the collection <ArrowUpRight size={17}/></a></div><div className="studio-image">{products[2]&&<Image p={products[2]}/>}<span className="eyebrow">FIELD ZIP / FOREST</span></div></div></main>}
function Contact(){const [sent,setSent]=useState(false);return <main className="page narrow"><p className="eyebrow">GET IN TOUCH</p><h1 className="page-title">We’re here.</h1><p className="muted">Questions about sizing, garments or the concept? Try the demo contact form.</p><form onSubmit={e=>{e.preventDefault();setSent(true)}} className="form-stack"><label className="field">Name<input required/></label><label className="field">Email<input type="email" required/></label><label className="field">Message<textarea required rows={5}/></label><button className="primary">Send demo message <ArrowRight size={16}/></button>{sent&&<p role="status">Message validated locally. No email was sent.</p>}</form></main>}
function Footer(){return <footer className="site-footer"><span>ATELIER RAIL © 2026</span><a href="#/studio">About the studio</a><a href="#/contact">Contact</a><a href="#/recent">Recently viewed</a><a href="#/wishlist">Wishlist</a><a href="#/admin">Store admin</a><span>USD / EN</span></footer>}
function useStored(key,initial){
 const [value,setValue]=useState(()=>{try{return JSON.parse(localStorage.getItem(key)||'null')??initial}catch{return initial}});
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}},[key,value]);return [value,setValue]
}
function App(){
 const route=useRoute(); const [selected,setSelected]=useState(null),[panel,setPanel]=useState(null),[revision,setRevision]=useState(0);
 const {user}=useSession();
 const [wishlist,setWishlist]=useStored('atelier-wishlist-v1',[]),[recent,setRecent]=useStored('atelier-recent-v1',[]),[theme,setTheme]=useStored('atelier-theme-v1','light');
 const [cart,setCart]=useState(()=>{try{return JSON.parse(localStorage.getItem('atelier-bag-v1')||'[]').map(i=>({...i,p:products.find(p=>p.id===i.id)})).filter(i=>i.p&&i.qty>0)}catch{return []}});
 useEffect(()=>{try{localStorage.setItem('atelier-bag-v1',JSON.stringify(cart.map(({p,...i})=>({...i,id:p.id}))))}catch{}},[cart]);
 useEffect(()=>{document.documentElement.dataset.theme=theme},[theme]);
 useEffect(()=>{setSelected(null);setPanel(null)},[route]);
 useEffect(()=>{document.body.style.overflow=selected||panel?'hidden':'';return()=>{document.body.style.overflow=''}},[selected,panel]);
 const recordView=p=>setRecent(ids=>ids[0]===p.id?ids:[p.id,...ids.filter(id=>id!==p.id)].slice(0,16));
 const openProduct=p=>{setSelected(p);recordView(p)};
 const [wishReady,setWishReady]=useState(false);
 useEffect(()=>{setWishReady(false);if(!user||!db)return;let alive=true;db.from('wishlist').select('product_id').eq('user_id',user.id).then(({data,error})=>{if(alive&&!error){setWishlist(data.map(i=>i.product_id));setWishReady(true)}});return()=>{alive=false}},[user?.id]);
 const toggleWish=async id=>{const had=wishlist.includes(id);if(user&&db){if(!wishReady)return;const action=had?db.from('wishlist').delete().eq('user_id',user.id).eq('product_id',id):db.from('wishlist').upsert({user_id:user.id,product_id:id});const {error}=await action;if(error)return}setWishlist(ids=>ids.includes(id)?ids.filter(i=>i!==id):[id,...ids])};
 const add=(p,size)=>{if(selectionState(p,size,configured()&&!storeError)==='unavailable')return;const key=p.id+'-'+size;setCart(items=>items.some(i=>i.key===key)?items.map(i=>i.key===key?{...i,qty:i.qty+1}:i):[...items,{key,p,size,qty:1}]);setSelected(null);setPanel('cart')};
 const change=(key,delta)=>setCart(items=>items.map(i=>i.key===key?{...i,qty:i.qty+delta}:i).filter(i=>i.qty>0));
 const parts=route.split('/'), product=products.find(p=>route==='product/'+p.id), isRail=route==='home', gender=parts[2]==='women'?'Women':parts[2]==='men'?'Men':'All';
 const shared={wishlist,toggleWish,onView:recordView,onAdd:add};
 let page=isRail?<Rail key={'home-'+revision} category='essentials' gender='All' onProduct={openProduct} selected={selected} classic/>:['collection','rail'].includes(parts[0])?<Collection key={route} preset={parts[1]||'all'} initialGender={gender} onProduct={openProduct} selected={selected} revision={revision} {...shared}/>:product?<ProductInfo key={product.id} p={product} {...shared}/>:route==='wishlist'||route==='recent'?<SavedPage kind={route} ids={route==='wishlist'?wishlist:recent} onProduct={openProduct} {...shared}/>:route==='studio'?<Studio/>:route==='contact'?<Contact/>:route==='account'?<AuthPage/>:route==='checkout'?<RealCheckout items={cart} clear={()=>setCart([])}/>:route==='admin'?<Admin onCatalogChange={()=>setRevision(x=>x+1)}/>:<main className="page"><h1 className="page-title">Page not found.</h1><a href="#/home">Back to the rail</a></main>;
 return <MotionConfig reducedMotion="user"><LayoutGroup><Header route={route} count={cart.reduce((s,i)=>s+i.qty,0)} wishCount={wishlist.length} theme={theme} onTheme={()=>setTheme(t=>t==='light'?'dark':'light')} onSearch={()=>setPanel('search')} onCart={()=>setPanel('cart')}/><div className="app-content" inert={selected||panel?'':undefined}>{storeError&&<p className="notice">{storeError}</p>}{page}</div>{!isRail&&<Footer/>}<AnimatePresence>{selected&&<ProductModal key={selected.id} p={selected} onClose={()=>setSelected(null)} {...shared}/>}</AnimatePresence><AnimatePresence>{panel==='search'&&<SearchPanel key="search" onClose={()=>setPanel(null)} onProduct={openProduct}/ >}{panel==='cart'&&<Cart key="cart" items={cart} change={change} onClose={()=>setPanel(null)} onCheckout={()=>{setPanel(null);go('checkout')}}/>}</AnimatePresence></LayoutGroup></MotionConfig>
}
initializeStore().finally(()=>{if(new URLSearchParams(location.search).has('recovery'))location.hash='/account';createRoot(document.getElementById('root')).render(<App/>)});
