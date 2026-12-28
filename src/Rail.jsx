import {useEffect,useRef,useState,lazy,Suspense} from 'react';
import {motion} from 'framer-motion';
import {ChevronLeft,ChevronRight,MoveHorizontal,ArrowUpRight,Box,Pause,Play} from 'lucide-react';
import {collections,categoryById,byCollection,money} from './products';
import {wrap,lerp,railTransform} from './physics';
import {useBrand,useMotionFactor} from './Brand';
import {railFrameInterval,isConstrainedConnection} from './performance';
const ShoePacking=lazy(()=>import('./ShoePacking'));
export default function Rail(props){
 const items=byCollection(props.category||'essentials',props.gender||'All');
 if(!items.length)return <section className='page'><h1 className='page-title'>This collection is being curated.</h1><a href='#/collection' className='underlink'>Browse all products</a></section>;
 return <RailActive {...props}/>;
}
function RailActive({onProduct,selected,category='essentials',gender='All',classic=false,embedded=false,onCategory,onGender,onBrowse,customHeading,customText}){
 const brand=useBrand(),motionRate=useMotionFactor();
 const collection=categoryById(category), allProducts=byCollection(collection.id,gender);
 // Home keeps the original 15-piece rail, including the initial Transit Hoodie.
 const original=allProducts.filter(p=>!p.id.startsWith('vip-'));
 const products=classic&&original.length?original.slice(0,15):allProducts, floating=collection.mode==='floating';
 const stage=useRef(null), nodes=useRef([]), hovered=useRef(null), drag=useRef(null), clicked=useRef(false);
 const position=useRef(0), target=useRef(0), speed=useRef(0), width=useRef(0), step=useRef(120);
 const [focus,setFocus]=useState(products[0]); const shown=useRef(products[0].id);
 const [active,setActive]=useState(false),[packing,setPacking]=useState(null),[paused,setPaused]=useState(()=>isConstrainedConnection(navigator.connection));
 const pausedRef=useRef(false),motionRef=useRef(motionRate);
 useEffect(()=>{motionRef.current=motionRate},[motionRate]);
 useEffect(()=>{pausedRef.current=paused||Boolean(packing)||Boolean(selected)},[paused,packing,selected]);
 useEffect(()=>{
   const el=stage.current; let frame,last=0;
   const interval=railFrameInterval(navigator.connection,navigator.hardwareConcurrency);
   const limited=isConstrainedConnection(navigator.connection);
   let inView=true;const view=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting},{rootMargin:'150px'});view.observe(el); 
   // Width is measured only on resize, not each animation frame.
   const resize=()=>{width.current=el.clientWidth;step.current=Math.max(floating?110:84,Math.min(floating?235:classic?160:205,width.current/(floating?5.6:classic?8.4:6.9)),(width.current+200)/products.length);};
   resize();const observer=new ResizeObserver(resize);observer.observe(el);
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const wheel=e=>{e.preventDefault(); const movement=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY; target.current-=movement*(e.deltaMode===1?14:1)*.6;speed.current=0;};
   el.addEventListener('wheel',wheel,{passive:false});
   const tick=(time)=>{
     if(!inView||document.hidden||interval&&time-last<interval-2){if(!inView||document.hidden)last=time;frame=requestAnimationFrame(tick);return;}
     let dt=Math.min(2,(time-last)/16.667||1);last=time;
     if(!drag.current){target.current+=speed.current*dt;speed.current*=Math.pow(.94,dt);if(!reduced&&!hovered.current&&!pausedRef.current)target.current-=.35*dt*motionRef.current;}
     // Frame-rate-independent lerp: .08 at 60Hz. No React renders in the hot loop.
     const old=position.current;position.current=lerp(old,target.current,reduced?1:1-Math.pow(1-(hovered.current ? .045 : .08),dt));
     const velocity=position.current-old, span=step.current*products.length; let nearest=Infinity,center=products[0];
     nodes.current.forEach((node,i)=>{
       if(!node)return;
       const x=wrap(i*step.current+position.current+span/2,span)-span/2+width.current/2;
       const near=Math.abs(x-width.current/2);if(near<nearest){nearest=near;center=products[i];}
       // Only fetch products near the visible rail. Keep loaded images for instant revisits.
       const visible=near<=width.current/2+180;
       if(near<=width.current/2+step.current*(limited?1:2)){const img=node.querySelector('img[data-src]');if(img){img.src=img.dataset.src;img.removeAttribute('data-src')}}
       if(!visible){if(node.style.visibility!=='hidden')node.style.visibility='hidden';return;}
       const f=railTransform(x,width.current,velocity,hovered.current===products[i].id);
       if(!floating&&!classic){f.angle*=.72; f.scaleX=.42+.58*f.scaleX; f.y*=.35; f.swing+=(reduced?0:Math.sin(time/1250+i*.64)*1.1*motionRef.current);}
       // Floating objects have a wider silhouette, subtle depth and a slower roll.
       if(floating){f.angle*=.65;f.scaleX=.8+.2*f.scaleX;f.y=f.y*.35-(reduced?0:Math.sin(time/1000+i*.85)*4*motionRef.current);f.swing*=.55;}
       node.style.transform=`translate3d(${x}px,${f.y}px,0) rotateZ(${f.swing}deg) rotateY(${f.angle}deg) scale(${f.scale*f.scaleX},${f.scale})`;
       node.style.opacity=f.opacity;node.style.zIndex=String(Math.round(100-near/width.current*100));
       node.style.visibility='visible';
     });
     const display=products.find(p=>p.id===hovered.current)||center;
     if(shown.current!==display.id){shown.current=display.id;setFocus(display);}
     // Avoid unbounded numerical drift over long sessions.
     if(Math.abs(position.current)>100000){const shift=Math.trunc(position.current/span)*span;position.current-=shift;target.current-=shift;}
     frame=requestAnimationFrame(tick);
   };frame=requestAnimationFrame(tick);
   return()=>{cancelAnimationFrame(frame);observer.disconnect();view.disconnect();el.removeEventListener('wheel',wheel)};
 },[]);
 const pointerDown=e=>{if(e.button!==0)return;drag.current={id:e.pointerId,x:e.clientX,last:e.clientX,time:performance.now(),moved:false};clicked.current=false;speed.current=0;};
 const pointerMove=e=>{const d=drag.current;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.last;const now=performance.now();if(Math.abs(e.clientX-d.x)>5&&!d.moved){d.moved=true;stage.current.setPointerCapture(e.pointerId);setActive(true);hovered.current=null;}
   if(d.moved){target.current+=dx;speed.current=Math.max(-24,Math.min(24,dx/Math.max(8,now-d.time)*16.667));}d.last=e.clientX;d.time=now;};
 const pointerEnd=e=>{if(!drag.current)return;clicked.current=drag.current.moved;if(performance.now()-drag.current.time>90)speed.current=0;drag.current=null;setActive(false);if(stage.current.hasPointerCapture(e.pointerId))stage.current.releasePointerCapture(e.pointerId);};
 const shift=direction=>{target.current+=direction*step.current;speed.current=0;};
 return <section className={'rail-page '+(classic?'classic-home':embedded?'embedded-showroom':'')} aria-label={collection.label+ " interactive collection"}>
    <div className="rail-top">
    {!classic&&<nav className="category-nav" aria-label="Shop by collection">{collections.map(c=><a key={c.id} href={'#/collection/'+c.id+(gender!=='All'?'/'+gender.toLowerCase():'')} onClick={onCategory?e=>{e.preventDefault();onCategory(c.id)}:undefined} className={c.id===collection.id?'category-active':''} aria-current={c.id===collection.id?'page':undefined}>{c.label}</a>)}</nav>}
    <div className="rail-header"><p className="eyebrow">NEW COLLECTION <span className="sep">|</span> PREMIUM STREETWEAR</p><motion.h1 initial={{opacity:0,y:classic?8:18}} animate={{opacity:1,y:0}} transition={{duration:classic?.45:.65,ease:[.22,.68,.23,1]}}>{classic&&customHeading?customHeading:classic&&brand.home_title?brand.home_title:collection.title}<span>.</span></motion.h1><p className="edition">{customText|| (classic?(brand.tagline==='Objects to wear'?'COLLECTION 01 — THE EVERYDAY UNIFORM':brand.tagline.toUpperCase()):collection.eyebrow+' / '+products.length+' OBJECTS')}</p></div>
    {!classic&&<div className="gender-nav" aria-label="Filter collection by audience">{['All','Men','Women'].map(g=><a key={g} className={gender===g?'gender-active':''} href={'#/collection/'+collection.id+(g==='All'?'':'/'+g.toLowerCase())} onClick={onGender?e=>{e.preventDefault();onGender(g)}:undefined}>{g==='All'?'All styles':g}</a>)}</div>}
    </div>
    <motion.div ref={stage} initial={{opacity:0,y:classic?0:12}} animate={{opacity:1,y:0}} transition={{duration:classic?.42:.7,ease:[.22,.68,.23,1]}} className={'rail-stage '+(classic?'classic-stage ':'showroom-stage ')+(floating?'float-stage showroom-floating ':classic?'classic-hanging ':'showroom-hanging ')+(category==='trousers'?'trouser-stage ':'')+(active?'grabbing':'')} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onPointerLeave={e=>{if(!active)pointerEnd(e)}} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shift(e.key==='ArrowLeft'?1:-1)}}} tabIndex={0} aria-label="Drag, swipe, scroll or use arrow keys to browse products">
      {!classic&&<><div className="showroom-floor"/><div className="showroom-light" aria-hidden="true"/></>}{classic?<div className="rail-bar" aria-hidden="true"/>:!floating?<div className="rack-frame" aria-hidden="true"><div className="rail-bar"/><i className="rack-upright left"/><i className="rack-upright right"/><div className="rack-wood"/></div>:<div className="showroom-plinth" aria-hidden="true"/>}<div className="rail-ruler"><span>01</span><span>{String(products.length).padStart(2,"0")}</span></div>
      {products.map((p,i)=><div key={p.id} ref={el=>nodes.current[i]=el} className={'rail-item '+(p.id.startsWith('vip-')?'vip-item':'')+(['winter-4','winter-8','winter-10'].includes(p.model)?' long-item':'')}>
        <motion.button layoutId={'garment-'+p.id} className="garment-button" aria-label={p.name+', '+money(p.price)} onPointerEnter={e=>{if(e.pointerType==='mouse'&&!drag.current)hovered.current=p.id}} onPointerLeave={()=>{if(hovered.current===p.id)hovered.current=null}} onFocus={()=>{hovered.current=p.id;target.current=-i*step.current}} onBlur={()=>hovered.current=null} onClick={()=>{if(!clicked.current)onProduct(p);clicked.current=false}}>
          <img src={i===0?p.front:undefined} data-src={i===0?undefined:p.front} alt={p.name} draggable="false" fetchPriority={i===0?"high":"auto"} decoding="async" style={{filter:p.filter}}/><span className="price-tag">{money(p.price).replace('.00','')}</span>
        </motion.button>
      </div>)}
    </motion.div>
    <div className="rail-footer">
      <div className="current"><p className="eyebrow">NOW VIEWING <span>{String(products.indexOf(focus)+1).padStart(2,"0")} / {products.length}</span></p><h2>{focus.name}</h2><div>{money(focus.price)} <span className="muted">· {focus.color}</span></div></div>
      <div className="rail-controls"><div className="control-buttons"><button aria-label="Previous product" onClick={()=>shift(1)}><ChevronLeft size={18}/></button><button aria-label={paused?'Play automatic rail':'Pause automatic rail'} aria-pressed={paused} onClick={()=>setPaused(p=>!p)}>{paused?<Play size={13}/>:<Pause size={13}/>}</button><span className="position-line"><i style={{width:`${(products.indexOf(focus)+1)/products.length*100}%`}}/></span><button aria-label="Next product" onClick={()=>shift(-1)}><ChevronRight size={18}/></button></div><p><MoveHorizontal size={13}/> DRAG OR SCROLL TO EXPLORE</p></div>
      <div className="rail-description">{category==='footwear'&&<a className="footroom-rail-link underlink" href="#/footwear-studio">Visit the footwear studio <ArrowUpRight size={14}/></a>}{category==='footwear'&&<button className="pack-trigger" onClick={()=>setPacking(focus)}><Box size={16}/> 3D packing preview <ArrowUpRight size={13}/></button>}<p>{classic?'Crafted in heavyweight fleece. Cut oversized. Made to last.':collection.description}</p>{onBrowse?<button className="underlink browse-list-link" onClick={onBrowse}>Browse product list <ArrowUpRight size={15}/></button>:<a href={classic?'#/collection':'#/collection/'+collection.id}>Shop the Collection <ArrowUpRight size={15}/></a>}</div>
    </div>
    {packing&&<Suspense fallback={<div className="feature-loading" role="status"><p>Preparing packing preview…</p><button className="secondary-btn" onClick={()=>setPacking(null)}>Cancel</button></div>}><ShoePacking product={packing} onClose={()=>setPacking(null)}/></Suspense>}
 </section>;
}
