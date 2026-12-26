import React,{useEffect,useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {AnimatePresence,LayoutGroup,motion,MotionConfig} from 'framer-motion';
import {Search,UserRound,ShoppingBag,X,ArrowUpRight,ArrowLeft,ArrowRight,Plus,Minus,Menu,Check,ChevronDown} from 'lucide-react';
import {products,money} from './products';
import Rail from './Rail';
import './style.css';

const sizes=['S','M','L','XL'];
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
function Header({route,count,onSearch,onCart}){
 const [menu,setMenu]=useState(false);
 useEffect(()=>setMenu(false),[route]);
 return <header className="header"><a href="#/home" className="wordmark">ATELIER<span>RAIL</span><i>®</i></a>
 <nav className={'navigation '+(menu?'mobile-open':'')} aria-label="Main navigation">{[['home','The Rail'],['collection','Collection'],['studio','Studio'],['contact','Contact']].map(([to,label])=><a key={to} href={'#/'+to} className={route===to?'active':''}>{label}</a>)}</nav>
 <div className="header-actions"><button onClick={onSearch} aria-label="Search"><Search size={18}/><span>Search</span></button><a href="#/account" aria-label="Account"><UserRound size={18}/><span>Account</span></a><button onClick={onCart} aria-label={'Cart, '+count+' items'}><ShoppingBag size={18}/><span>Cart</span><b>{count}</b></button><button className="mobile-menu" onClick={()=>setMenu(!menu)} aria-expanded={menu} aria-label="Toggle menu">{menu?<X size={20}/>:<Menu size={20}/>}</button></div></header>
}
function ProductInfo({p,onAdd,modal=false,onClose}){
 const [size,setSize]=useState('M'),[back,setBack]=useState(false),[guide,setGuide]=useState(false);
 return <div className={'product-layout '+(modal?'modal-product':'')}>
 <motion.div layoutId={modal?'garment-'+p.id:undefined} className="product-visual">
  <motion.div className="flip" animate={{rotateY:back?180:0}} transition={{duration:.65,ease:[.22,.68,.23,1]}}>
   <div className="face front"><Image p={p}/></div><div className="face back"><Image p={p} back/></div>
  </motion.div>
  <div className="visual-caption"><span>GARMENT / {p.id}</span><span>{back?'BACK VIEW':'FRONT VIEW'}</span></div>
 </motion.div>
 <motion.div className="product-info" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:.12,duration:.45}}>
 <p className="eyebrow">{p.id} / 15 <span className="sep">—</span> COLLECTION 01</p><h1>{p.name}</h1><p className="product-price">{money(p.price)}</p><p className="muted">{p.color} · Heavyweight fleece</p>
 <div className="view-switch" aria-label="Product view"><button className={!back?'selected':''} onClick={()=>setBack(false)} aria-pressed={!back}>Front</button><button className={back?'selected':''} onClick={()=>setBack(true)} aria-pressed={back}>Back</button></div>
 <div className="flex justify-between items-center"><p className="eyebrow">SELECT SIZE</p><button className="underlink" onClick={()=>setGuide(!guide)} aria-expanded={guide}>Size guide</button></div>
 {guide&&<div className="size-guide"><p>Relaxed fit. Illustrative chest widths measured flat:</p><div>S 54 cm · M 58 cm · L 62 cm · XL 66 cm</div></div>}
 <div className="sizes">{sizes.map(s=><button key={s} className={size===s?'chosen':''} onClick={()=>setSize(s)} aria-pressed={size===s}>{s}</button>)}</div>
 <button className="primary w-full" onClick={()=>onAdd(p,size)}>Add to Cart <ShoppingBag size={17}/></button>
 <p className="description">A generous silhouette, dropped shoulders and a substantial brushed fleece handfeel. Designed for everyday layering.</p>
 <details><summary>Details & care <ChevronDown size={14}/></summary><p>Concept garment: heavyweight cotton-blend fleece, ribbed cuffs and hem. Wash cold, inside out; air dry.</p></details>
 {modal?<a className="product-link" href={'#/product/'+p.id} onClick={onClose}>View product page <ArrowUpRight size={15}/></a>:<a className="product-link" href="#/collection">Back to collection <ArrowLeft size={15}/></a>}
 </motion.div></div>
}
function ProductModal({p,onClose,onAdd}){
 const ref=useRef(null);useModal(ref,onClose);
 return <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={p.name} className="product-modal" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.25}}><Close onClick={onClose}/><ProductInfo p={p} onAdd={onAdd} modal onClose={onClose}/></motion.div>
}
function Collection({onProduct}){
 const [category,setCategory]=useState('All'),[sort,setSort]=useState('featured');
 const list=products.filter(p=>category==='All'||p.category===category).sort((a,b)=>sort==='low'?a.price-b.price:sort==='high'?b.price-a.price:Number(a.id)-Number(b.id));
 return <main className="page collection"><div className="page-intro"><div><p className="eyebrow">COLLECTION 01 / 15 OBJECTS</p><h1>The everyday uniform.</h1></div><a href="#/home" className="underlink">Explore the rail <ArrowUpRight size={16}/></a></div><div className="collection-toolbar"><div className="filters">{['All','Hoodies','Sweatshirts'].map(c=><button className={category===c?'selected':''} onClick={()=>setCategory(c)} key={c}>{c}</button>)}</div><label className="sort">Sort by <select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div>
 <div className="collection-list">{list.map(p=><button key={p.id} className="collection-row" onClick={()=>onProduct(p)}><span className="eyebrow">{p.id}</span><Image p={p}/><span className="item-title">{p.name}<small>{p.color}</small></span><span>{money(p.price)}</span><ArrowUpRight size={19}/></button>)}</div></main>
}
function SearchPanel({onClose,onProduct}){
 const ref=useRef(null);useModal(ref,onClose);const [query,setQuery]=useState('');
 const matches=products.filter(p=>[p.name,p.color,p.category].join(' ').toLowerCase().includes(query.toLowerCase()));
 return <motion.div className="overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><motion.section ref={ref} role="dialog" aria-modal="true" aria-label="Search products" className="search-panel" initial={{y:-30}} animate={{y:0}} exit={{y:-30}}><Close onClick={onClose}/><h2>Find your uniform.</h2><label className="search-input"><Search size={22}/><input placeholder="Search garments, colors…" value={query} onChange={e=>setQuery(e.target.value)} autoFocus/></label><p className="eyebrow">{matches.length} RESULTS</p><div className="search-results">{matches.map(p=><button className="search-result" key={p.id} onClick={()=>{onClose();onProduct(p)}}><Image p={p}/><span>{p.name}<small>{p.color}</small></span><span>{money(p.price)}</span><ArrowUpRight size={16}/></button>)}</div></motion.section></motion.div>
}
function Cart({items,change,onClose,onCheckout}){
 const ref=useRef(null);useModal(ref,onClose);
 const total=items.reduce((s,i)=>s+i.p.price*i.qty,0);
 return <motion.div className="overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><motion.aside ref={ref} role="dialog" aria-modal="true" aria-label="Shopping cart" className="drawer" initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'spring',stiffness:240,damping:30}}><div className="drawer-head"><p className="eyebrow">YOUR SELECTION</p><h2>Bag ({items.reduce((s,i)=>s+i.qty,0)})</h2><Close onClick={onClose}/></div>
 <div className="cart-items">{items.length?items.map(i=><div className="cart-line" key={i.key}><Image p={i.p}/><div><h3>{i.p.name}</h3><p className="muted">{i.p.color} / {i.size}</p><div className="quantity"><button aria-label={'Decrease '+i.p.name} onClick={()=>change(i.key,-1)}><Minus size={14}/></button><span>{i.qty}</span><button aria-label={'Increase '+i.p.name} onClick={()=>change(i.key,1)}><Plus size={14}/></button></div></div><strong>{money(i.p.price*i.qty)}</strong></div>):<div className="empty"><ShoppingBag size={38}/><p>Your bag is empty.</p><button className="underlink" onClick={onClose}>Continue exploring</button></div>}</div>
 <div className="drawer-foot"><div className="total"><span>Subtotal</span><strong>{money(total)}</strong></div><p className="muted">Shipping and taxes calculated at checkout.</p><button className="primary w-full" disabled={!items.length} onClick={onCheckout}>Checkout <ArrowRight size={18}/></button></div></motion.aside></motion.div>
}
function Checkout({items,clear}){
 const [done,setDone]=useState(false);
 return <main className="page"><p className="eyebrow">DEMO CHECKOUT</p><h1 className="page-title">Complete your selection.</h1>{done?<div className="confirmation"><Check size={40}/><h2>Demo order created.</h2><p>No payment was processed or order transmitted.</p><a className="underlink" href="#/home">Back to the rail</a></div>:!items.length?<p>Your bag is empty. <a className="underlink" href="#/collection">Browse the collection</a></p>:<div className="checkout-layout"><form onSubmit={e=>{e.preventDefault();clear();setDone(true)}}><h2>Contact & delivery</h2><p className="muted">Demo only — no details are sent or saved.</p>{[['Email','email'],['Full name','text'],['Street address','text'],['City','text'],['Postal code','text']].map(([label,type])=><label className="field" key={label}>{label}<input required type={type} autoComplete="off"/></label>)}<button className="primary w-full" type="submit">Place demo order <ArrowRight size={17}/></button></form><div className="order-summary"><h2>Order summary</h2>{items.map(i=><div className="summary-line" key={i.key}><span>{i.p.name} · {i.size} × {i.qty}</span><span>{money(i.p.price*i.qty)}</span></div>)}<div className="total"><strong>Subtotal</strong><strong>{money(items.reduce((s,i)=>s+i.qty*i.p.price,0))}</strong></div></div></div>}</main>
}
function Studio(){return <main className="page studio"><p className="eyebrow">THE STUDIO</p><div className="studio-layout"><div><h1>Less noise.<br/>More form.</h1><p>Atelier Rail is a concept for considered streetwear. A study in familiar silhouettes, material and restraint.</p><p>Collection 01 focuses on the things we reach for every day: relaxed crews, substantial hoodies and quiet tonal colors.</p><a href="#/collection" className="underlink">Discover the collection <ArrowUpRight size={17}/></a></div><div className="studio-image"><Image p={products[2]}/><span className="eyebrow">FIELD ZIP / FOREST</span></div></div></main>}
function Contact(){const [sent,setSent]=useState(false);return <main className="page narrow"><p className="eyebrow">GET IN TOUCH</p><h1 className="page-title">We’re here.</h1><p className="muted">Questions about sizing, garments or the concept? Try the demo contact form.</p><form onSubmit={e=>{e.preventDefault();setSent(true)}} className="form-stack"><label className="field">Name<input required/></label><label className="field">Email<input type="email" required/></label><label className="field">Message<textarea required rows={5}/></label><button className="primary">Send demo message <ArrowRight size={16}/></button>{sent&&<p role="status">Message validated locally. No email was sent.</p>}</form></main>}
function Account(){const [email,setEmail]=useState(''),[show,setShow]=useState(false);return <main className="page narrow"><p className="eyebrow">YOUR ATELIER</p><h1 className="page-title">Account.</h1><p className="muted">Explore the sign-in experience. This demo has no authentication backend.</p><form className="form-stack" onSubmit={e=>{e.preventDefault();setShow(true)}}><label className="field">Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><button type="submit" className="primary">Continue <ArrowRight size={16}/></button>{show&&<p role="status">Email validated. Live sign-in is not connected.</p>}</form></main>}
function Footer(){return <footer className="site-footer"><span>ATELIER RAIL © 2026</span><a href="#/studio">About the studio</a><a href="#/contact">Contact</a><span>USD / EN</span></footer>}
function App(){
 const route=useRoute(); const [selected,setSelected]=useState(null),[panel,setPanel]=useState(null);
 const [cart,setCart]=useState(()=>{try{return JSON.parse(localStorage.getItem('atelier-bag-v1')||'[]').map(i=>({...i,p:products.find(p=>p.id===i.id)})).filter(i=>i.p&&i.qty>0)}catch{return []}});
 useEffect(()=>{try{localStorage.setItem('atelier-bag-v1',JSON.stringify(cart.map(({p,...i})=>({...i,id:p.id}))))}catch{}},[cart]);
 useEffect(()=>{setSelected(null);setPanel(null)},[route]);
 useEffect(()=>{document.body.style.overflow=selected||panel?'hidden':'';return()=>{document.body.style.overflow=''}},[selected,panel]);
 const add=(p,size)=>{const key=p.id+'-'+size;setCart(items=>items.some(i=>i.key===key)?items.map(i=>i.key===key?{...i,qty:i.qty+1}:i):[...items,{key,p,size,qty:1}]);setSelected(null);setPanel('cart')};
 const change=(key,delta)=>setCart(items=>items.map(i=>i.key===key?{...i,qty:i.qty+delta}:i).filter(i=>i.qty>0));
 const product=products.find(p=>route==='product/'+p.id);
 let page=route==='home'?<Rail onProduct={setSelected} selected={selected}/>:route==='collection'?<Collection onProduct={setSelected}/>:product?<ProductInfo key={product.id} p={product} onAdd={add}/>:route==='studio'?<Studio/>:route==='contact'?<Contact/>:route==='account'?<Account/>:route==='checkout'?<Checkout items={cart} clear={()=>setCart([])}/>:<main className="page"><h1 className="page-title">Page not found.</h1><a href="#/home">Back to the rail</a></main>;
 return <MotionConfig reducedMotion="user"><LayoutGroup><Header route={route} count={cart.reduce((s,i)=>s+i.qty,0)} onSearch={()=>setPanel('search')} onCart={()=>setPanel('cart')}/><div className="app-content" inert={selected||panel?'':undefined}>{page}</div>{route!=='home'&&<Footer/>}<AnimatePresence>{selected&&<ProductModal key={selected.id} p={selected} onClose={()=>setSelected(null)} onAdd={add}/>}</AnimatePresence><AnimatePresence>{panel==='search'&&<SearchPanel key="search" onClose={()=>setPanel(null)} onProduct={setSelected}/ >}{panel==='cart'&&<Cart key="cart" items={cart} change={change} onClose={()=>setPanel(null)} onCheckout={()=>{setPanel(null);go('checkout')}}/>}</AnimatePresence></LayoutGroup></MotionConfig>
}
createRoot(document.getElementById('root')).render(<App/>);
